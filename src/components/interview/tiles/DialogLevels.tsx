import { createContext, ReactNode, useContext, useLayoutEffect, useRef } from "react";
import InfoNote, { InfoPoint, InfoText } from "../fields/InfoNote.tsx";
import TextLink from "../fields/TextLink.tsx";
import { type TileAdd, type CrumbNote, type DialogRail, type FloatingItem } from "./SectionTileTypes.ts";
import { drawnTitle } from "./SectionTileGeometry.tsx";

/**
 * THE FOCUS COMES BACK to the control that opened a dialog or a floating card -- so the keyboard continues from where it was.
 * The focus is restored QUIETLY, however the opener was opened (a mouse click or Enter): no ring on the opener (`data-focus-quiet`) until the
 * next key is used or the focus moves on (the owner's rule, 2026-10-14: the ring does not exist after Escape or Back). `pointer` is kept for
 * the callers; it no longer changes the result.
 */
export function restoreFocus(target: HTMLElement | null, pointer: boolean) {
    if (!target || !target.isConnected) {
        return;
    }
    void pointer;
    {
        target.setAttribute("data-focus-quiet", "");
        const release = () => {
            target.removeAttribute("data-focus-quiet");
            target.removeEventListener("blur", release);
            window.removeEventListener("keydown", release, true);
        };
        target.addEventListener("blur", release);
        window.addEventListener("keydown", release, true);
    }
    target.focus({ preventScroll: true });
}


/** Where the pointer last was (the page tiles settle only until it really moves). */
let lastPointer = { x: -1, y: -1 };

let pointerTracked = false;

let releaseSettled: (() => void) | null = null;


/**
 * THE DEFAULT PAGE AGAIN, after a dialog or a floating card closes (Escape, Back, a click outside): no tile is grown, though the pointer
 * may be resting on one -- the grow waits (`data-tiles-settled` on the root, section-tiles.css) until the pointer really moves.
 */
export function settlePage() {
    const root = document.documentElement;
    releaseSettled?.();
    const at = { ...lastPointer };
    root.setAttribute("data-tiles-settled", "");
    const release = () => {
        root.removeAttribute("data-tiles-settled");
        window.removeEventListener("pointermove", onMove, true);
        releaseSettled = null;
    };
    const onMove = (event: PointerEvent) => {
        if (Math.hypot(event.clientX - at.x, event.clientY - at.y) > 3) {
            release();
        }
    };
    window.addEventListener("pointermove", onMove, true);
    releaseSettled = release;
}


/** Tracks the pointer for settlePage (once, for the whole page). */
export function trackPointer() {
    if (pointerTracked || typeof window === "undefined") {
        return;
    }
    pointerTracked = true;
    window.addEventListener("pointermove", (event) => { lastPointer = { x: event.clientX, y: event.clientY }; }, true);
}


/**
 * A view INSIDE a dialog that Back and Escape leave first (the Founders'
 * closed boxes, once one is open: its card replaces the grid): the content
 * registers the way back while it is shown; the dialog's Back button and
 * Escape take it before closing the dialog.
 */
export interface InnerBackApi {
    /** Registers (or, with a null back, clears) the way back of the view at `depth`. */
    set: (depth: number, back: (() => void) | null, subtitle?: string, note?: CrumbNote) => void;
    /** A function the dialog calls when it is CLOSED (a card still blank is removed). */
    onClose: (fn: () => void) => () => void;
    /** The side of the tile that opened the dialog, in px (0 where unknown): a box never exceeds it. */
    tileSize: number;
    /** Registers (or clears) what the carousel arrows do first while an inner view is open: it steps within the dialog and says whether it did. */
    setStep: (depth: number, step: ((direction: 1 | -1) => boolean) | null, rail?: DialogRail | null) => void;
}


export const InnerBackContext = createContext<InnerBackApi | null>(null);


/** How deep in the dialog's inner views a component stands (0 = the dialog's own content). */
const InnerDepthContext = createContext(0);


/** What is drawn inside an inner view (a subcategory, a card): one level deeper than the view that shows it. */
export function InnerLevel({ children }: { children: ReactNode }) {
    const depth = useContext(InnerDepthContext);
    return <InnerDepthContext.Provider value={depth + 1}>{children}</InnerDepthContext.Provider>;
}


/**
 * `subtitle` names the inner view (a subcategory, a card); the dialog's accessible
 * name is then "<section> › <subtitle>" (nested views joined in order).
 * Views nest: the one drawn inside another registers one level deeper (InnerLevel), and Back
 * and Escape take the deepest one first.
 */
export function useDialogInnerBack(back: (() => void) | null, subtitle?: string, note?: CrumbNote) {
    const context = useContext(InnerBackContext);
    const depth = useContext(InnerDepthContext);
    // (The way back is read when it is taken, so a new function on every render does not register the view again.)
    const latest = useRef(back);
    latest.current = back;
    const active = back !== null;
    // (The note is data compared by value: the caller builds it afresh on every render.)
    const noteKey = note ? note.label + "\u0000" + JSON.stringify(note.points) + "\u0000" + (note.aside ?? "") : "";
    const noted = useRef(note);
    noted.current = note;
    useLayoutEffect(() => {
        context?.set(depth, active ? () => latest.current?.() : null, subtitle, noted.current);
        return () => context?.set(depth, null);
    }, [context, depth, active, subtitle, noteKey]);
}


/**
 * The carousel arrows of a dialog whose content has sections of its own (the Registrations' three): while one is open, the arrows go to the next or the previous of
 * THEM first; at their end (the handler says it did nothing) they go on to the neighbouring tile of the page.
 */
export function useDialogInnerStep(step: ((direction: 1 | -1) => boolean) | null, rail?: DialogRail | null) {
    const context = useContext(InnerBackContext);
    const depth = useContext(InnerDepthContext);
    const latest = useRef(step);
    latest.current = step;
    const latestRail = useRef(rail);
    latestRail.current = rail;
    const active = step !== null;
    // (The rail is data compared by value: its tiles' ids and names, and the one lit.)
    const railKey = rail ? rail.current + "|" + rail.items.map(item => item.id + ":" + item.label).join("|") : "";
    useLayoutEffect(() => {
        const shown = latestRail.current;
        context?.setStep(depth, active ? (direction) => latest.current?.(direction) ?? false : null, active && shown ? { items: shown.items, current: shown.current, go: (id) => latestRail.current?.go(id) } : null);
        return () => context?.setStep(depth, null, null);
    }, [context, depth, active, railKey]);
}


/** One step down in a dialog's header: the name of the view shown ("Software", a card's name) and the "i" note it carries. */
export interface Crumb {
    name: string;
    note?: CrumbNote;
    /** How deep its view stands, and the way back to it (the views opened after it close). */
    depth?: number;
    go?: () => void;
}


export const CrumbsContext = createContext<readonly Crumb[] | null>(null);

/** The way back to the dialog's own content, from its title in the header (the views opened inside it close). */
export const CrumbRootContext = createContext<(() => void) | null>(null);

/** One part of the path a dialog shows before its own title: a dialog it was opened from, or a view open in that dialog ("Sales Forecast" before
 *  "Homeware Collection"), and the way back to it (the dialogs opened after it close). */
interface PathPart {
    name: string;
    go?: () => void;
}

/** THE PATH BEFORE A DIALOG'S TITLE (Design 2, "The dialog header"): what a dialog opened inside another dialog shows before its own title. Empty at the first level. */
export const DialogLeadContext = createContext<readonly PathPart[]>([]);

/** The whole path of the dialog a component stands in (its lead, its title, its open views): what a dialog opened inside it shows before its own title. */
export const DialogPathContext = createContext<readonly PathPart[]>([]);


/** What a box inside a dialog calls to open a card it made floating (TileDialog's `onOpenCard`). */
// (`siblings`: the cards of the box it was opened from, the ones its arrows and rail go through; layout-rules section 10, "Carousel arrows".)
export const OpenCardContext = createContext<((id: string, caption: string | undefined, remover: TileAdd | undefined, pointer: boolean, fresh: boolean, siblings?: readonly string[]) => void) | null>(null);


/** The subcategory box a dialog opens on, if its tile was opened from a list item that names one. */
/**
 * THE CARD A CARD IS OPENED UNDER: a card a founder's responsibility leads to (a legal expense, drawn by another editor) opens
 * BELOW the founder's card, the two stacked as every pair is -- the page that holds the open card gives it here (live, as it
 * draws it) and what to do when the pair is closed.
 */
export const StackUnderContext = createContext<{ item: FloatingItem; clear: () => void } | null>(null);

export const InitialBoxContext = createContext<string | null>(null);


/**
 * A DIALOG'S TITLE (docs/08-design/02-layout-rules.md, "The dialog header"): the section's heading, and -- on the SAME
 * line -- each view shown inside it after a slash: "6. Digital Infrastructure / Software", "Utilities / Electricity /
 * Studio electricity". The title keeps the title style; the slash (8px either side) and the names are the same size, regular,
 * muted; the "i" note stands after the last name (the nearest one that has a note), and a long header cuts the names with an
 * ellipsis (the full name is the tooltip). Outside a dialog, or with nothing opened in it, it is the plain heading.
 */
export function DialogHeading({ title, info, noteSize, band, stacked, fold, lead, rail, level, children }: {
    title: string;
    info?: InfoPoint[];
    noteSize?: "standard" | "wide" | "double";
    /** THE TITLE BAND PART (owner, 2026-12-05: "define the modular parts from the existed ... dialogue and floated cards"): the heading draws its own head row,
        the one element a dialog's title band (src/styles/cards/title-band.css) is laid on (`data-part="dialog-title"`); `stacked`: a purpose pair's column head,
        a Section band on a phone (section-band.css); `children`: what stands on the title's row after it (a view's choice). */
    band?: boolean;
    stacked?: boolean;
    /** A head that folds its group (its fold arrow, `lead`, before the words). */
    fold?: boolean;
    lead?: ReactNode;
    /** The dialog rail's stop this head is (`data-rail`), and its heading level where the row is the page's heading (the Workbook). */
    rail?: string;
    level?: number;
    children?: ReactNode;
}) {
    const words = <HeadingWords title={title} info={info} noteSize={noteSize} />;
    if (!band) {
        return words;
    }
    return (
        <div
            className={"business-engagement-section-head" + (stacked ? " section-band-stacked" : "") + (fold ? " fold-group-head" : "")}
            data-part="dialog-title"
            data-rail={rail}
            role={level ? "heading" : undefined}
            aria-level={level}
        >
            {lead}
            {words}
            {children}
            <HeadingAside />
        </div>
    );
}


/** THE DATES OF THE VIEW SHOWN (an Activities category's "FROM 01/04/2025"), after the count on the title band, in its style: never over the view's tiles. */
function HeadingAside() {
    const crumbs = useContext(CrumbsContext);
    const aside = crumbs && crumbs.length > 0 ? crumbs[crumbs.length - 1].note?.aside : undefined;
    return aside ? <span className="dialog-heading-count dialog-heading-aside">{aside}</span> : null;
}


/** The heading's words: the dialogs it was opened from, the title, the views opened after it, its "i". */
function HeadingWords({ title, info, noteSize }: { title: string; info?: InfoPoint[]; noteSize?: "standard" | "wide" | "double" }) {
    const crumbs = useContext(CrumbsContext);
    const goRoot = useContext(CrumbRootContext);
    const lead = useContext(DialogLeadContext);
    if ((!crumbs || crumbs.length === 0) && lead.length === 0) {
        return info
            ? (
                <span className="business-foundation-label-info">
                    <span className="field-group-title business-foundation-subhead">
                        <InfoText text={drawnTitle(title)}>
                            <InfoNote label={title} points={info} fullList size={noteSize} />
                        </InfoText>
                    </span>
                </span>
            )
            : <span className="field-group-title business-foundation-subhead">{drawnTitle(title)}</span>;
    }
    const views = crumbs ?? [];
    // (EACH "i" ONCE, ON THE PART IT EXPLAINS (owner, 2026-12-16: "No need to repeat the same information. Check where is the best place for each information.";
    // Interface 9 s3.7): the "i" stands after the part shown now only when that part has its own; a view opened inside the dialog with none (a category of
    // Activities) shows no "i", since the dialog's or an earlier view's is one step back on the same row.)
    const note = views.length > 0 ? views[views.length - 1].note ?? null : (info ? { label: title, points: info } : null);
    const trailing = note && note.points.length > 0 ? <InfoNote label={note.label} points={note.points} fullList size={noteSize} /> : null;
    // (THE PATH, ON ONE ROW (owner, 2026-12-11: "All the dialogue titles, should be in the same row. The last (current) one has to be fully visible by default.
    // Hovering on another, would make that one fully visible. The last (current) one should covered as the last option."; Design 2, "The dialog header"): the
    // dialogs this one was opened from (DialogLeadContext), its title, and the views opened inside it, each after a slash. The part shown now is bold and whole;
    // the parts before it are regular links back to their views (owner, 2026-12-09), and they shorten with "..." first where the row is too short.)
    const parts: { name: string; go?: () => void; kind: "lead" | "title" | "view" }[] = [
        ...lead.map(part => ({ name: drawnTitle(part.name), go: part.go, kind: "lead" as const })),
        { name: drawnTitle(title), go: views.length > 0 ? goRoot ?? undefined : undefined, kind: "title" as const },
        ...views.map(crumb => ({ name: crumb.name, go: crumb.go, kind: "view" as const }))
    ];
    const last = parts.length - 1;
    return (
        <span className="business-foundation-label-info dialog-heading">
            <span className="field-group-title business-foundation-subhead dialog-heading-line">
                {parts.map((part, at) => (
                    // (The slash and its name are one part; the "i" stands in the last part, after the name shown now.)
                    <span key={at} className={"dialog-heading-part dialog-heading-part-" + part.kind + (at === last ? " dialog-heading-part-current" : "")}>
                        {at > 0 && <span className={"dialog-heading-slash" + (at > 1 ? " dialog-heading-slash-trail" : "")} aria-hidden="true">/</span>}
                        {at < last && part.go
                            ? <TextLink className={(part.kind === "title" ? "dialog-heading-title" : "dialog-heading-sub") + " dialog-heading-crumb"} title={part.name} onClick={part.go}>{part.name}</TextLink>
                            : <span className={(part.kind === "title" ? "dialog-heading-title" : "dialog-heading-sub") + (at === last ? " dialog-heading-current" : "")} title={part.name} aria-current={at === last ? "location" : undefined}>{part.name}</span>}
                        {at === last && trailing}
                    </span>
                ))}
            </span>
        </span>
    );
}


/** THE OVERALL NUMBER OF ACTIVE CARDS next to a dialog's title (Activities): "ACTIVE 11". */
export function ActiveCount({ overall }: { overall: number }) {
    return <span className="dialog-heading-count" aria-live="polite">{"Active " + overall}</span>;
}
