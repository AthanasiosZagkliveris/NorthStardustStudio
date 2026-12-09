import BackButton from "../../controls/BackButton.tsx";
import { CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CardRecordService } from "../../../services/CardRecordService.ts";
import { noteMomentText } from "../../notepad/Notepad.tsx";
import { createPortal } from "react-dom";
import { consumeKey } from "../fields/consumeKey.ts";
import InfoNote, { InfoText } from "../fields/InfoNote.tsx";
import { type SectionTile, type TileAdd, type CrumbNote, type CarouselStep, type FloatingItem, type DialogRail } from "./SectionTileTypes.ts";
import { dialogFrame, emptyHalfCentre } from "./SectionTileGeometry.tsx";
import { paintCardEnd, useCardEndGround } from "./cardEndGround.ts";
import { settlePage, InnerBackContext, CrumbsContext, CrumbRootContext, OpenCardContext, InitialBoxContext, type InnerBackApi, type Crumb } from "./DialogLevels.tsx";
import { CARD_LEVEL, CarouselArrows, LAYER_TOP_BACK_QUERY } from "./CarouselArrows.tsx";
import { isPhone } from "../../../hooks/useVerticalLayout.ts";
import { WelcomeService } from "../../../services/WelcomeService.ts";

/** The controls Tab reaches inside a layer, in order: shown, enabled, not taken out of the order. */
function tabStops(layer: HTMLElement): HTMLElement[] {
    const candidates = layer.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, summary, [tabindex], [contenteditable=true]");
    return Array.from(candidates).filter(element =>
        element.tabIndex >= 0
        && !(element as HTMLButtonElement).disabled
        && !element.closest("[inert], [hidden], [aria-hidden=true]")
        && element.getClientRects().length > 0
        && getComputedStyle(element).visibility !== "hidden");
}

/** The record time of a card, under it, as a note's ("Recorded 17/10/2026 14:13"). */
function FloatingRecord({ id }: { id: string }) {
    // (Reading the time writes it the first time, so it is read after the render, never in it.)
    const [at, setAt] = useState(0);
    useEffect(() => setAt(CardRecordService.recordedAt(id)), [id]);
    return at > 0 ? <p className="floating-card-recorded">{"Recorded " + noteMomentText(at)}</p> : null;
}


/**
 * The Escape that is typed in the app header (the Notes panel, the reading-version menu, Search) belongs to what is open there: the layers of the page leave it
 * alone and the next Escape, once nothing is open in the header, closes them.
 */
function headerOwnsEscape(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement | null;
    return !!target?.closest?.(".app-header") && !!document.querySelector(".app-header .notepad-panel, .app-header .theme-switch-list, .app-header .search-overlay, .app-header [aria-expanded=\"true\"]");
}


/**
 * ASKS THE PAGE'S TILES TO OPEN SOMETHING: a card of a tile (`card`, floating) or a section inside a tile's dialog (`tile` and `box`). A card that is linked to another
 * (a Legal expense to its registration, a registration to its expense) says so with this; the tiles that hold it answer.
 */
export const OPEN_EVENT = "section-tiles:open";


/** Closes every dialog and floating card of the page tiles (a card opened from another one, the parent and its child, starts afresh). */
export const CLOSE_TILES_EVENT = "section-tiles:close";


/**
 * FLOATING CARDS (docs/ai/09-layout-rules.md, "Floating cards"): one card alone -- a founder's, a resource's, an activity's, a
 * partner's, the Workspace form -- or a PAIR stacked (a parent card above its child), over the dimmed page (inert), each with its box
 * name centred above it (the caption, on the backdrop, outside the card), a drop shadow, and a Back button under the stack. Escape,
 * Back and a click on the dimmed space close it. It stands centred over its anchor: the card of the page it belongs to
 * (Infrastructure's or Offering's Capability's) or, the Workspace, the group of tiles; vertically on the middle of the part of the
 * anchor in view between the page heading's underline and the footer, or on the middle of that band where the stack is taller than
 * that part of the anchor.
 */
export function FloatingCards({
    cards, anchor, fresh = false, pair = false, hue, label, attrs, step, onClose, incomplete = false
}: {
    cards: FloatingItem[];
    /** The arrows beside the card that go to the previous or the next card of its list (none where it stands alone). */
    step?: CarouselStep;
    anchor: HTMLElement | null;
    fresh?: boolean;
    /** A pair opened from a card (it is not closed by the opening of itself). */
    pair?: boolean;
    hue: number;
    label: string;
    attrs?: Record<string, string>;
    /** The card lacks an answer: its frame says so (as its tile does). */
    incomplete?: boolean;
    onClose: () => void;
}) {
    const overlay = useRef<HTMLDivElement | null>(null);
    const panel = useRef<HTMLDivElement | null>(null);
    // (Each card's end takes its last band's colour: cardEndGround.ts.)
    useCardEndGround(panel);
    const [place, setPlace] = useState<{ left: number; top: number; band: number } | null>(null);
    // THE SHADE OF THE CHAPTER BEHIND: the frame the card stands over (its anchor), as it stands, with its own corners.
    const [shade, setShade] = useState<{ left: number; top: number; width: number; height: number; radius: string } | null>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    const anchorRef = useRef(anchor);
    anchorRef.current = anchor;
    useEffect(() => () => settlePage(), []);

    useLayoutEffect(() => {
        const node = panel.current;
        if (!node) {
            return;
        }
        // THE SHADE of what a floating card stands over, once, and only where nothing shades it already:
        //  1. the card stands over a CHAPTER (no dialog): the chapter's frame is shaded, with the chapter's own corners;
        //  2. the card stands over a dialog that is not a chapter (the Inventory, the Completed): its TILES are shaded, with the corners of the dialog;
        //  3. the card stands over a chapter beside a dialog of a category: that chapter is already shaded by the dialog's own shade -- the card adds none.
        // It is measured again whenever the page or a box scrolls or the window changes, so it stays where the chapter is.
        const measureShade = () => {
            const dialogs = [...document.querySelectorAll<HTMLElement>(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")];
            const dialog = dialogs[dialogs.length - 1];
            let under: HTMLElement | null = null;
            let area: HTMLElement | null = null;
            if (!dialog) {
                under = anchorRef.current;
                area = under;
            } else if (dialog.dataset.tile === "overview" || dialog.dataset.tile === "completed") {
                under = dialog;
                area = dialog.querySelector<HTMLElement>(".card-tile-grid, .card-boxes, .section-tiles");
            } else if (node) {
                // (A CARD STANDING OVER ITS OWN DIALOG -- a phone's or a narrow window's, where it cannot stand beside it -- shades that dialog, as a card over a chapter
                // shades the chapter: nothing else shades what lies under it (owner, 2026-11-22 20:47 UTC+2, a phone: "On floated cards, do not forget the background
                // shadow").)
                const card = node.getBoundingClientRect();
                const box = dialog.getBoundingClientRect();
                if (card.left < box.right && card.right > box.left && card.top < box.bottom && card.bottom > box.top) {
                    under = dialog;
                    area = dialog;
                }
            }
            // (A CARD OPENED FROM A DIALOG of a category stands over a chapter the dialog's own dim already shades: it adds none -- shaded once, only where nothing
            // shades it already (owner, 2026-11-18 22:05 UTC+2: "When the background has already shadow, and open a floated card, does not need an extra shade").)
            let frame = under?.getBoundingClientRect();
            let box = area?.getBoundingClientRect();
            let radius = under ? getComputedStyle(under).borderRadius : "0px";
            // (Where the card stands over TILES -- the Inventory, the Completed -- the shade is the tiles it covers, whole, as one block; with no tile behind it, the card and 12px round it.)
            if (dialog && under === dialog && node && (dialog.dataset.tile === "overview" || dialog.dataset.tile === "completed")) {
                const card = node.getBoundingClientRect();
                const covered = [...dialog.querySelectorAll<HTMLElement>(".card-tile, .section-tile, .card-box")].map(tile => tile.getBoundingClientRect())
                    .filter(tile => tile.width > 0 && tile.left < card.right && tile.right > card.left && tile.top < card.bottom && tile.bottom > card.top);
                const dialogBox = dialog.getBoundingClientRect();
                // (The tiles behind the card, whole, as far as the dialog shows them; with none behind it, the card and 12px round it, as far as the window shows.)
                const sides = covered.length > 0
                    ? {
                        left: Math.max(dialogBox.left, Math.min(...covered.map(tile => tile.left))),
                        right: Math.min(dialogBox.right, Math.max(...covered.map(tile => tile.right))),
                        top: Math.max(dialogBox.top, Math.min(...covered.map(tile => tile.top))),
                        bottom: Math.min(dialogBox.bottom, Math.max(...covered.map(tile => tile.bottom)))
                    }
                    : { left: Math.max(0, card.left - 12), right: Math.min(window.innerWidth, card.right + 12), top: card.top - 12, bottom: Math.min(window.innerHeight, card.bottom + 12) };
                const shape = { ...sides, width: sides.right - sides.left, height: sides.bottom - sides.top, x: sides.left, y: sides.top, toJSON: () => ({}) } as DOMRect;
                box = shape;
                frame = shape;
                radius = getComputedStyle(under).borderRadius === "0px" ? "12px" : getComputedStyle(under).borderRadius;
            }
            const header = document.querySelector<HTMLElement>(".app-header")?.getBoundingClientRect().bottom ?? 0;
            const left = box && frame ? Math.max(box.left, frame.left) : 0;
            const right = box && frame ? Math.min(box.right, frame.right) : 0;
            const top = box && frame ? Math.max(box.top, frame.top, header) : 0;
            const bottom = box && frame ? Math.min(box.bottom, frame.bottom, window.innerHeight) : 0;
            const next = under && right - left > 0 && bottom - top > 0 ? { left, top, width: right - left, height: bottom - top, radius } : null;
            setShade(previous => previous && next && previous.left === next.left && previous.top === next.top && previous.width === next.width && previous.height === next.height ? previous : next);
        };
        const position = () => {
            const width = node.offsetWidth;
            const frame = dialogFrame();
            // (Only the app header and the page title under it cut a floating card: the title stays in place while the page scrolls, so the card stands under its
            // underline, never over it; owner, 2026-11-11: "the page title, should always stay in place".)
            const header = document.querySelector<HTMLElement>(".app-header")?.getBoundingClientRect().bottom;
            const underline = document.querySelector<HTMLElement>(".interview-divider")?.getBoundingClientRect().bottom;
            // (On a phone the page title under the header is covered while a card is open: the header alone cuts the card -- "A phone shows one layer at a time".)
            const phone = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
            const bandTop = phone && header !== undefined ? header : header !== undefined || underline !== undefined ? Math.max(header ?? 0, underline ?? 0) : (frame ? frame.top : 0);
            // (Only the header cuts a card: it runs to the window's bottom, never to the footer.)
            const bandBottom = window.innerHeight - 8;
            const where = anchorRef.current;
            // Across: centred over the anchor (the page's column, or the Workspace's group of tiles).
            // (A card opened from a dialog of a page's ONE chapter stands in the empty half beside it, the next chapter's place, clear of the dialog: emptyHalfCentre.)
            const fromDialog = !!document.querySelector(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog");
            const beside = where && fromDialog ? emptyHalfCentre(where) : null;
            const centreX = beside ?? (where ? where.getBoundingClientRect().left + where.getBoundingClientRect().width / 2 : window.innerWidth / 2);
            // Down: the TOP of the first card stands on the top of the first row of tiles of the page's column as the page rests (scrolled up) --
            // that row's top now, plus how far the column's body is scrolled. Its box name stands above that line; a taller stack extends
            // downward and scrolls inside the host (the Back button stays in view at its foot).
            const row = where?.querySelector<HTMLElement>(".section-tile-slot") ?? null;
            const body = node.querySelector<HTMLElement>(".floating-card-body");
            // (Its place in the host's own layout, not its place on the screen: the host may be scrolled.)
            const bodyOffset = body ? body.offsetTop - (body.offsetParent === node ? 0 : (body.offsetParent as HTMLElement | null)?.offsetTop ?? 0) : 0;
            let top: number;
            if (where && body) {
                // EVERY card starts at one level: the first row of tiles of its column (a Workspace group's too) where that stands under the column's title, else where it would stand -- the frame's top plus the height of the title, whatever the column holds (a table, a dialog over it).
                const frameTop = where.getBoundingClientRect().top;
                const rowTop = row ? row.getBoundingClientRect().top : null;
                top = (rowTop !== null && rowTop - frameTop >= 0 && rowTop - frameTop <= 120 ? rowTop : frameTop + CARD_LEVEL) - bodyOffset;
                // (Its box name stands above that line, over the chapter's heading, on every page alike: owner, 2026-11-19 13:45 UTC+2, "This is the proper layout
                // for the floated cards"; the 2026-11-14 move that kept the name clear of a frame's title is retired -- layout rules section 8.)
            } else {
                top = bandTop + (bandBottom - bandTop - Math.min(node.scrollHeight, bandBottom - bandTop)) / 2;
            }
            // (Where the first row is out of view -- the cards stacked under 1100px, the page scrolled -- the stack stands at the top of the band instead:
            // under the page heading's underline, never below the point where 200px of it would still show.)
            top = Math.min(Math.max(top, bandTop + 8), Math.max(bandTop + 8, bandBottom - 200));
            // (ON A PHONE THE CARD STANDS ALONE UNDER THE HEADER (owner, 2026-11-26 18:12 UTC+2: "Work on the mobile version ... This is how the other apps look
            // like?"): the page under it is covered (07-floating-cards-and-page-layout.css, "A phone shows one layer at a time"), so the card starts 12px under the
            // app header, as a phone app's full-screen card does.)
            if (phone) {
                top = (header ?? 0) + 12;
            }
            const left = Math.max(8, Math.min(centreX - width / 2, window.innerWidth - 8 - width));
            measureShade();
            setPlace(previous => previous && Math.abs(previous.band - bandTop) < 0.5 && Math.abs(previous.left - left) < 0.5 && Math.abs(previous.top - top) < 0.5 ? previous : { left, top, band: bandTop });
        };
        // (A CARD AS LONG AS ITS FIELDS (owner, 2026-11-26 18:01 UTC+2: "I meant that it should not be cut, but continue after the screen's end. The floated cards,
        // should have specific size (12 px) as margins"; it replaces the morning's reading, every card down to the window's foot): a card ends 12px under its last
        // field, and one longer than the window runs on past its foot, the window scrolling it -- never cut.)
        const fullLength = () => {
            const items = node.querySelectorAll<HTMLElement>(".floating-card-item");
            const last = items[items.length - 1];
            const body = last?.querySelector<HTMLElement>(":scope > .floating-card-body > :first-child") ?? last?.querySelector<HTMLElement>(":scope > .floating-card-body");
            if (body && body.style.minHeight) {
                body.style.minHeight = "";
            }
            const card = last?.querySelector<HTMLElement>(":scope > .floating-card-body");
            // (THE LOWER EDGES ON ONE LEVEL (owner, 2026-12-03, Revenue Streams: "The cards, lower part's level."; layout rules section 8): a card opened beside a
            // dialog ends where the dialog ends -- a shorter one runs down to it, its end in its last band's colour, and a longer one scrolls no further than
            // the point where its foot stands on the dialog's; its "Recorded" note under it, in the room under the dialog. Laptop and tablet only: on a phone,
            // upright or sideways, the card is the screen and nothing stands beside it.)
            const layer = node.parentElement;
            const dialog = document.querySelector<HTMLElement>(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog");
            const phoneLayer = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
            node.style.removeProperty("padding-bottom");
            delete node.dataset.level;
            if (card && body && layer && dialog && !phoneLayer) {
                const sheet = dialog.getBoundingClientRect();
                const host = node.getBoundingClientRect();
                // (A dialog that runs past the window's foot scrolls in its own layer: there is no foot in view to stand level with.)
                // (What stands under the card -- its "Recorded" note and the gap over it -- must fit under the dialog's foot, 8px clear of the window's: where it
                // does not, the card keeps its own length, wholly in the window.)
                const under = host.bottom - (parseFloat(getComputedStyle(node).paddingBottom) || 0) - card.getBoundingClientRect().bottom;
                const view = layer.getBoundingClientRect();
                const room = Math.round(view.bottom - sheet.bottom - under);
                const beside = host.width > 0 && sheet.bottom <= window.innerHeight && room >= 8 && (host.left >= sheet.right - 1 || host.right <= sheet.left + 1);
                if (beside) {
                    // (Its own end is the level: the quarter of the window a tall card's stack keeps under its end (useScrollRules.ts) is not kept here.)
                    node.dataset.level = "";
                    node.removeAttribute("data-reserve");
                    const end = card.getBoundingClientRect();
                    // (Where the dialog ends, in the layer's own scrolled content.)
                    const shortBy = sheet.bottom - (end.bottom + layer.scrollTop);
                    if (shortBy > 0.5) {
                        body.style.minHeight = body.getBoundingClientRect().height + shortBy + "px";
                    }
                    node.style.paddingBottom = room + "px";
                }
            }
            // (Its end in its last band's colour, as every card's: cardEndGround.ts.)
            if (card) {
                paintCardEnd(card);
            }
        };
        const settle = () => { fullLength(); window.requestAnimationFrame(fullLength); };
        position();
        settle();
        window.addEventListener("resize", position);
        window.addEventListener("resize", settle);
        window.addEventListener("scroll", measureShade, true);
        if (typeof ResizeObserver === "undefined") {
            return () => {
                window.removeEventListener("resize", position);
                window.removeEventListener("resize", settle);
                window.removeEventListener("scroll", measureShade, true);
            };
        }
        const later = window.setTimeout(settle, 400);
        const observer = new ResizeObserver(() => { position(); settle(); });
        observer.observe(node);
        return () => {
            window.clearTimeout(later);
            window.removeEventListener("resize", position);
            window.removeEventListener("resize", settle);
            window.removeEventListener("scroll", measureShade, true);
            observer.disconnect();
        };
    }, []);

    // A new card takes the focus in its name; any other the stack itself, so Escape reaches it.
    // (Once it is placed and shown: a hidden element cannot take the focus.)
    const focused = useRef(false);
    useEffect(() => {
        if (!place || focused.current) {
            return;
        }
        focused.current = true;
        // (A stack taller than the band between the heading and the footer scrolls inside: it always opens at its top, the name of the first card in view.)
        if (panel.current) {
            panel.current.scrollTop = 0;
        }
        const field = fresh ? panel.current?.querySelector<HTMLElement>("textarea.card-name-input") : null;
        (field ?? panel.current)?.focus({ preventScroll: true });
    }, [place, fresh]);

    // The tiles area behind a card stays USABLE (the scrim is only a tint: it takes no clicks). A press anywhere OUTSIDE the card closes it -- on empty space that
    // is the whole effect (back to the view it was opened from); on a tile the press goes on to open that tile in its place. Only the topmost card answers.
    useEffect(() => {
        function onPress(event: MouseEvent) {
            const target = event.target as HTMLElement | null;
            const overlays = document.querySelectorAll(".floating-overlay");
            if (!target || overlays[overlays.length - 1] !== overlay.current) {
                return;
            }
            if (overlay.current?.contains(target) || target.closest("[role=listbox], [role=menu], .app-header")) {
                return;
            }
            closeRef.current();
        }
        document.addEventListener("mousedown", onPress);
        return () => document.removeEventListener("mousedown", onPress);
    }, []);

    // THE KEYBOARD STAYS IN THE TOPMOST CARD (WCAG 2.4.3 and the dialog pattern of aria-modal; the standards report, group A 1): Tab from its last control comes
    // back to its first, Shift+Tab from its first to its last. The page behind stays live for the pointer (a press on a tile opens it, above), never for Tab.
    useEffect(() => {
        function onTab(event: KeyboardEvent) {
            const layer = overlay.current;
            const overlays = document.querySelectorAll(".floating-overlay");
            if (event.key !== "Tab" || event.defaultPrevented || !layer || overlays[overlays.length - 1] !== layer) {
                return;
            }
            const stops = tabStops(layer);
            if (stops.length === 0) {
                return;
            }
            const active = document.activeElement as HTMLElement | null;
            // (A popup of the card's own, drawn outside it -- a list, a menu, a calendar -- and the live app header keep their own Tab.)
            if (active && !layer.contains(active) && active.closest("[role=listbox], [role=menu], .date-cell-popup, [role=dialog]:not(.section-tile-dialog), .app-header")) {
                return;
            }
            const at = active ? stops.indexOf(active) : -1;
            if (at === -1 || (event.shiftKey && at === 0) || (!event.shiftKey && at === stops.length - 1)) {
                event.preventDefault();
                (event.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
            }
        }
        document.addEventListener("keydown", onTab);
        return () => document.removeEventListener("keydown", onTab);
    }, []);

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "Escape" || event.defaultPrevented || headerOwnsEscape(event)) {
                return;
            }
            consumeKey(event);
            const popup = openPopup(panel.current);
            if (popup) {
                popup.click();
                return;
            }
            // ESCAPE leaves every layer at once (the cards, the dialogs under them): back to the page.
            document.dispatchEvent(new CustomEvent(CLOSE_TILES_EVENT));
        }
        const onCloseAll = () => {
            closeRef.current();
        };
        document.addEventListener("keydown", onKeyDown);
        document.addEventListener(CLOSE_TILES_EVENT, onCloseAll);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.removeEventListener(CLOSE_TILES_EVENT, onCloseAll);
        };
    }, [pair]);

    // (A PHONE HELD SIDEWAYS TOO (owner, 2026-12-02: "Back outside the card"): a floating card held sideways had no Back of its own, and the page's Back stood over
    // its fields; as upright, its Back stands on its title's line -- the same query the layers' Back reads, LAYER_TOP_BACK_QUERY.)
    const phoneLayer = isPhone() || (typeof window !== "undefined" && window.matchMedia?.(LAYER_TOP_BACK_QUERY).matches === true);
    return createPortal(
        <div
            ref={overlay}
            className={"section-tile-overlay floating-overlay business-foundation business-engagement business-capability"}
            // (A carousel where it steps through cards, and on a phone always: there it holds the card's Back, so it is the topmost layer's.)
            data-carousel={step || phoneLayer ? "" : undefined}
            // (The overlay starts under the app header and scrolls: the header is the only edge that cuts a card.)
            style={place ? { top: place.band } : undefined}
        >
            {/* The chapter behind the card is shaded, the size and shape of its frame, and frozen: a press on it closes the card and does nothing else. */}
            {shade && <div className="floating-chapter-shade" aria-hidden="true" style={{ left: shade.left, top: shade.top, width: shade.width, height: shade.height, borderRadius: shade.radius }} onMouseDown={() => closeRef.current()} />}
            {/* (A FLOATING CARD'S BACK ON A PHONE (owner, 2026-11-28 19:54 UTC+2, phone round 7, point 11: "there is no back buttom!"): as a dialog's, at the
                card's top left (CarouselArrows, LayerTopBack); a card alone, with no arrows, has it too.) */}
            {place && (step || phoneLayer) && <CarouselArrows target={panel} step={step ?? { what: "card", previous: () => undefined, next: () => undefined, items: [] }} hue={hue} back={phoneLayer ? () => closeRef.current() : undefined} />}
            <div
                ref={panel}
                className={"floating-card-host floating-card-" + cards[0].kind}
                data-incomplete={incomplete ? "" : undefined}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                tabIndex={-1}
                {...attrs}
                style={{
                    "--strategy-theme-hue": hue,
                    "--floating-hue": hue,
                    left: place ? place.left : 0,
                    top: place ? place.top - place.band : 0,
                    visibility: place ? "visible" : "hidden"
                } as CSSProperties}
            >
                <div className="floating-card-stack">
                    {cards.map(card => (
                        <div className="floating-card-item" key={card.key} data-kind={card.kind} style={card.hue !== undefined ? { "--strategy-theme-hue": card.hue, "--floating-hue": card.hue } as CSSProperties : undefined}>
                            {card.caption !== "" && (
                                <div className="floating-card-caption" data-part="layer-title">
                                    <InfoText text={card.caption}>
                                        {card.note && card.note.length > 0 && <InfoNote label={card.caption} points={card.note} fullList />}
                                    </InfoText>
                                </div>
                            )}
                            <div className={"floating-card-body floating-card-" + card.kind + (card.kind === "card" ? " card-box-open" : "")}>{card.node}</div>
                            <FloatingRecord id={card.key} />
                        </div>
                    ))}
                </div>
            </div>
        </div>,
        document.body
    );
}


/**
 * The control of a popup of the dialog's own (a list, an "i") that is open: it
 * takes Escape first.
 */
function openPopup(dialog: HTMLElement | null): HTMLElement | null {
    return dialog?.querySelector<HTMLElement>('[aria-haspopup][aria-expanded="true"]') ?? null;
}


export function TileDialog({

    tile,

    hue,

    opener,

    initialBox,

    onClose: close,

    onOpenCard,

    step

}: {

    tile: SectionTile;
    /** The arrows beside the dialog: the previous or the next tile of the section. */
    step?: CarouselStep;
    /** The subcategory box the dialog opens on (a list item that named one). */
    initialBox: string | null;
    hue: number;
    /** The tile that opened the dialog: a box inside never exceeds its side. */
    opener: HTMLElement | null;
    onClose: () => void;
    /** A card chosen inside (a card box pressed, a subcategory box that holds one card, a "+" box): it is opened floating, outside the dialog. Null for a tile that keeps its cards in the dialog. */
    onOpenCard: ((id: string, caption: string | undefined, remover: TileAdd | undefined, pointer: boolean, fresh: boolean, siblings?: readonly string[]) => void) | null;

}) {

    // Closing first lets what is inside tidy up (a card left completely blank is removed).
    const closing = useRef(new Set<() => void>());
    const closeRef = useRef(close);
    closeRef.current = close;
    const onClose = () => {
        closing.current.forEach(fn => fn());
        closeRef.current();
    };
    const [tileSize] = useState(() => opener?.getBoundingClientRect().width ?? 0);

    const panel = useRef<HTMLDivElement | null>(null);
    const nameId = useId();
    // (The dialog's end takes its last band's colour: cardEndGround.ts.)
    useCardEndGround(panel);

    // The square between the heading's underline and the footer; measured on opening and
    // whenever the window changes size.
    // (Measured when first drawn, not after: the text boxes inside size themselves to the
    // width they are first laid out at.)
    const [square, setSquare] = useState<{ width: number; height: number; top: number; left?: number } | null>(() => dialogFrame(opener));
    useLayoutEffect(() => {
        const onResize = () => setSquare(dialogFrame(opener));
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    // The way back inside the dialog's content, if it has one shown (useDialogInnerBack).
    const innerBack = useRef<(() => void) | null>(null);
    const [subtitle, setSubtitle] = useState<string | undefined>(undefined);
    const [crumbs, setCrumbs] = useState<readonly Crumb[]>([]);
    const levels = useRef<({ back: () => void; name?: string; note?: CrumbNote } | null)[]>([]);
    const innerStep = useRef<((direction: 1 | -1) => boolean) | null>(null);
    const stepLevels = useRef<(((direction: 1 | -1) => boolean) | null)[]>([]);
    const railLevels = useRef<(DialogRail | null)[]>([]);
    const [innerRail, setInnerRail] = useState<DialogRail | null>(null);
    // (THE FIRST TILE'S HINT (Interface 12, section 6): once on a device, above the first tile's questions; seen as it shows, gone with the first answer.)
    const [firstHint, setFirstHint] = useState(() => WelcomeService.mustShow("tile-hint"));
    useEffect(() => {
        if (!firstHint) {
            return;
        }
        WelcomeService.markSeen("tile-hint");
        const node = panel.current;
        const answered = () => setFirstHint(false);
        node?.addEventListener("input", answered);
        node?.addEventListener("change", answered);
        return () => {
            node?.removeEventListener("input", answered);
            node?.removeEventListener("change", answered);
        };
        // (Set up once, as the dialog opens.)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // (Back to the view at `depth` (-1: the dialog's own content): every view opened after it closes, the deepest first.)
    const goTo = (depth: number) => {
        for (let at = levels.current.length - 1; at > depth; at--) {
            levels.current[at]?.back();
        }
    };
    const goRoot = useRef(() => goTo(-1));
    const innerContext = useRef<InnerBackApi>({
        set: (depth, back, name, note) => {
            levels.current[depth] = back ? { back, name, note } : null;
            const shown = levels.current.filter((level): level is { back: () => void; name?: string; note?: CrumbNote } => level !== null);
            innerBack.current = shown.length > 0 ? shown[shown.length - 1].back : null;
            const named = levels.current
                .map((level, depth) => (level && !!level.name && level.name.trim().length > 0 ? { ...level, depth } : null))
                .filter((level): level is { back: () => void; name?: string; note?: CrumbNote; depth: number } => level !== null);
            setSubtitle(named.length > 0 ? named.map(level => level.name).join(", ") : undefined);
            // (Kept as it was where nothing changed: a view registers again on every render, and a new array each time would loop.)
            // (Each earlier part of the header goes back to its view: the views opened after it close, the deepest first -- owner, 2026-12-09.)
            setCrumbs(previous => previous.length === named.length && previous.every((crumb, at) => crumb.name === named[at].name && crumb.depth === named[at].depth && JSON.stringify(crumb.note) === JSON.stringify(named[at].note))
                ? previous
                : named.map(level => ({ name: level.name as string, note: level.note, depth: level.depth, go: () => goTo(level.depth) })));
        },
        onClose: (fn) => {
            closing.current.add(fn);
            return () => { closing.current.delete(fn); };
        },
        tileSize,
        // (Each inner view registers its own way of stepping at its depth; the deepest one answers the arrows.)
        setStep: (depth, next, rail) => {
            stepLevels.current[depth] = next;
            railLevels.current[depth] = next ? rail ?? null : null;
            const shown = stepLevels.current.filter((level): level is (direction: 1 | -1) => boolean => level !== null && level !== undefined);
            innerStep.current = shown.length > 0 ? shown[shown.length - 1] : null;
            // (The deepest level that has a rail of its own answers.)
            const rails = railLevels.current.filter((level): level is DialogRail => level !== null && level !== undefined);
            const deepest = rails.length > 0 ? rails[rails.length - 1] : null;
            setInnerRail(previous => (previous === null && deepest === null) || (previous && deepest && previous.current === deepest.current && previous.items.length === deepest.items.length && previous.items.every((item, at) => item.id === deepest.items[at].id && item.label === deepest.items[at].label))
                ? previous
                : deepest);
        }
    });
    const back = () => (innerBack.current ? innerBack.current() : onClose());

    // A press that starts on the dimmed backdrop and ends on it closes the dialog; one that
    // starts inside the dialog (a text drag) and ends outside never does.
    const pressedBackdrop = useRef(false);

    // Opened with the keyboard on the dialog itself, so Escape reaches it.
    useLayoutEffect(() => {
        panel.current?.focus({ preventScroll: true });
    }, []);

    // (Closed, the page is the default page: no tile grown under a resting pointer.)
    useEffect(() => () => settlePage(), []);

    // The page behind is inert while the dialog is open.
    const host = useRef<HTMLDivElement | null>(null);
    useLayoutEffect(() => {
        const inerted: Element[] = [];
        // (The app header -- its Menu and the Workbook -- stays live: a box around it is entered, and only what is beside it made inert.)
        const header = document.querySelector(".app-header");
        const quiet = (parent: Element) => {
            for (const child of Array.from(parent.children)) {
                if (child === host.current || child === header || child.hasAttribute("inert")) {
                    continue;
                }
                if (header && child.contains(header)) {
                    quiet(child);
                    continue;
                }
                child.setAttribute("inert", "");
                inerted.push(child);
            }
        };
        quiet(document.body);
        return () => inerted.forEach(child => child.removeAttribute("inert"));
    }, []);

    // Another card is opened from a card (the parent and its child): this dialog gives way (a blank card is removed, as on closing).
    const closeAll = useRef(onClose);
    closeAll.current = onClose;
    useEffect(() => {
        const handler = () => closeAll.current();
        document.addEventListener(CLOSE_TILES_EVENT, handler);
        return () => document.removeEventListener(CLOSE_TILES_EVENT, handler);
    }, []);

    // Escape closes the dialog, and only it: the key goes no further (it
    // is the page's Back otherwise; see consumeKey). A popup open inside
    // takes its own Escape first (one that has focus answers it itself and
    // the key never gets here); for one that has not, this closes the popup,
    // not the dialog.
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "Escape" || event.defaultPrevented || headerOwnsEscape(event)) {
                return;
            }
            // (A card floating over this dialog takes the key: it closes every layer.)
            if (document.querySelector(".floating-overlay")) {
                return;
            }
            consumeKey(event);
            const popup = openPopup(panel.current);
            if (popup) {
                popup.click();
                return;
            }
            // ESCAPE closes the dialog whatever view of it is open (group, category, section): back to the page.
            onClose();
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
        // onClose is a fresh function each render; closing is all it does.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return createPortal(
        <div
            ref={host}
            className={"section-tile-overlay business-foundation business-engagement business-capability" + (square ? " section-tile-overlay-measured" : "") + (square?.left !== undefined ? " section-tile-overlay-placed" : "") + (tile.wide ? " section-tile-overlay-wide" : "")}
            data-carousel={step ? "" : undefined}
            style={square ? { "--section-dialog-width": square.width + "px", "--section-dialog-height": square.height + "px", "--section-dialog-top": square.top + "px", ...(square.left !== undefined ? { "--section-dialog-left": square.left + "px" } : {}) } as CSSProperties : undefined}
            // (A press on the empty space with a card floating over this dialog closes the card only: the card answers it.)
            onMouseDown={(event) => { pressedBackdrop.current = event.target === event.currentTarget && !document.querySelector(".floating-overlay"); }}
            onClick={(event) => {
                if (event.target === event.currentTarget && pressedBackdrop.current) {
                    back();
                }
                pressedBackdrop.current = false;
            }}
        >
            <div
                ref={panel}
                className={"section-tile-dialog business-foundation-input business-foundation-card" + (tile.channel ? " section-tile-dialog-channel" : "") + (tile.completed ? " section-tile-dialog-completed" : "")}
                role="dialog"
                data-tile={tile.id}
                aria-modal="true"
                aria-labelledby={nameId}
                tabIndex={-1}
                style={{ "--strategy-theme-hue": hue } as CSSProperties}
            >

                <span id={nameId} className="section-tile-dialog-name" data-part="layer-title">{subtitle ? tile.title + ", " + subtitle : tile.title}</span>

                <div className="section-tile-dialog-body">
                    {firstHint && (
                        <div className="first-time-hint">
                            <p className="business-foundation-empty">Choose the options that fit, or type your own. The <strong>i</strong> explains each question.</p>
                        </div>
                    )}
                    <InnerBackContext.Provider value={innerContext.current}>
                        <CrumbsContext.Provider value={crumbs}>
                            <CrumbRootContext.Provider value={goRoot.current}>
                            <InitialBoxContext.Provider value={initialBox}>
                                <OpenCardContext.Provider value={onOpenCard}>
                                    {tile.content()}
                                </OpenCardContext.Provider>
                            </InitialBoxContext.Provider>
                            </CrumbRootContext.Provider>
                        </CrumbsContext.Provider>
                    </InnerBackContext.Provider>
                </div>

                <div className="section-tile-dialog-foot">
                    <BackButton className="section-tile-back" onClick={back} />
                </div>

            </div>

            {step && <CarouselArrows target={panel} step={{ ...step, ...(innerRail ? { items: innerRail.items, current: innerRail.current, go: innerRail.go } : {}), previous: () => { if (!innerStep.current?.(-1)) { step.previous(); } }, next: () => { if (!innerStep.current?.(1)) { step.next(); } } }} hue={hue} back={back} />}
        </div>,
        document.body
    );

}
