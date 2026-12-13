import BackButton from "../../controls/BackButton.tsx";
import NavArrow from "../../controls/NavArrow.tsx";
import { CSSProperties, RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type CarouselStep } from "./SectionTileTypes.ts";
import { arrowLevel } from "./SectionTileGeometry.tsx";
import { type RailSlot, slotMargin, useRailSlot } from "../rails/useRailSlot.ts";
import { isPhone, railsInBand } from "../../../hooks/useVerticalLayout.ts";

/** Where a layer's Back stands on its title's line: an upright phone and a phone held sideways (back-button.css, the same words). */
export const LAYER_TOP_BACK_QUERY = "(max-width: 600px) and (orientation: portrait), (orientation: landscape) and (max-height: 479px)";
import { createPortal } from "react-dom";
import { fitBackWord } from "../../controls/backWord";

/** The carousel arrow's box: the page arrow's (24 x 44), 10% larger. */
const CAROUSEL_ARROW_WIDTH = 24;

/** The least side of the squeezed Inventory and Completed tiles under the page's two cards. */
export const SQUEEZED_ROW_MIN = 56;


/** How far under the top of a page column's frame every floating card starts (the height of the column's title and its gap): all cards start at one level. */
export const CARD_LEVEL = 62;


/** The space between a carousel arrow and the card or dialog it stands beside. */
export const CAROUSEL_ARROW_GAP = 12;


/**
 * THE CAROUSEL ARROWS: a "‹" at the left and a "›" at the right of the card (or the opened section) that was opened last, which go to the previous or the next one of
 * the same list, in the list's own order and round its ends. They are measured from the box they flank and stand over the page, so they take no room in it.
 * (Alt + the left or right arrow does the same from the keyboard.)
 */
/** The ground, the edge and the ink of the card or dialog a carousel stands beside: its rail's tab takes them (the page tab's rule, on every layer). */
/** A colour with an alpha under 1 (a caption's dark pill, a card's inner light): never a layer's ground. */
function translucentColour(colour: string): boolean {
    return /\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(colour);
}


/** What marks a completed activity's card. */
export const COMPLETED_CARD = ".business-capability-activity-completed";

/** A layer that is the Completed's (its dialog, or a completed card in it): grey, and so is what stands with it. */
const completedLayer = (node: HTMLElement | null | undefined): boolean => !!node && (node.matches(".section-tile-dialog-completed") || !!node.querySelector(COMPLETED_CARD));


function tabColours(node: HTMLElement): { bg: string; edge: string; ink: string } | null {
    const opaque = (colour: string) => colour !== "" && colour !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(colour);
    // The layer's own ground: the first element, from the layer inward (a few levels), that has an opaque background and is as wide as a card -- a dialog's panel, a card's box.
    // (A floating card is searched inside its own body: its caption and the tooltips are no ground.)
    let level: HTMLElement[] = [node.querySelector<HTMLElement>(".floating-card-body") ?? node];
    let ground: HTMLElement | null = null;
    for (let depth = 0; depth < 14 && !ground && level.length > 0; depth += 1) {
        ground = level.find(candidate => opaque(getComputedStyle(candidate).backgroundColor) && !translucentColour(getComputedStyle(candidate).backgroundColor) && candidate.getBoundingClientRect().width >= 200) ?? null;
        level = level.flatMap(candidate => [...candidate.children].filter((child): child is HTMLElement => child instanceof HTMLElement));
    }
    if (!ground) {
        return null;
    }
    const style = getComputedStyle(ground);
    // A completed card is grey, and so is what stands with it (the tab, its bullets, the arrows): the Completed line, whatever hue the tile gives its neighbours.
    if (completedLayer(node)) {
        const root = getComputedStyle(document.documentElement);
        return { bg: style.backgroundColor, edge: root.getPropertyValue("--line-rule").trim() || style.borderTopColor, ink: root.getPropertyValue("--text-completed-ink").trim() || style.color };
    }
    // (A hairline that is a translucent light -- a card's inner light -- is no colour to draw a tab or its bullets in: the layer's own line accent is, as a dialog's tab has it.)
    const translucent = /\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(style.borderTopColor);
    return { bg: style.backgroundColor, edge: opaque(style.borderTopColor) && !translucent && parseFloat(style.borderTopWidth) > 0 ? style.borderTopColor : "hsl(var(--strategy-theme-hue, 0) var(--theme-line-accent))", ink: style.color };
}


/** Where a layer's page tab starts: 12px under the top of the frame it is attached to (a floating card's own frame, never the box name above it; a dialog's panel). */
const TAB_DROP = 12;


/**
 * Where the frame stands with every scroll that moves it undone: the layers it stands in scrolled to their tops, and the window scrolled to its top where the frame moves with the page (the dialogs are
 * placed from the page's own heading, so they do). It is the same number wherever the user has scrolled to, so a tab placed from it stays where it is while the dialog scrolls under it.
 * `sample` remembers the last measure: if the window has scrolled since and the frame did not move with it, the frame is fixed to the window and the window's scroll is not undone.
 * Only the scroll SINCE THE LAYER OPENED is undone (`y0`, the first measure's): a dialog opened from a page already scrolled (a stacked page under 1200px) has its
 * tab 12px under its top as it opens (layout rules section 10, "One rail for every layer"; 2026-11-20, 768).
 */
export function titleTopOf(node: HTMLElement, sample?: { current: { y: number; y0: number; top: number; withPage: boolean } | null }): number {
    const frame = node.querySelector<HTMLElement>(".floating-card-body") ?? node;
    let scrolled = 0;
    for (let element: HTMLElement | null = frame.parentElement; element && element !== document.documentElement; element = element.parentElement) {
        scrolled += element.scrollTop;
    }
    const top = frame.getBoundingClientRect().top;
    const previous = sample?.current;
    let withPage = previous?.withPage ?? true;
    if (previous && Math.abs(window.scrollY - previous.y) > 1) {
        withPage = Math.abs((top - previous.top) + (window.scrollY - previous.y)) < 2;
    }
    const y0 = previous?.y0 ?? (sample ? window.scrollY : 0);
    if (sample) {
        sample.current = { y: window.scrollY, y0, top, withPage };
    }
    return top + scrolled + (withPage ? window.scrollY - y0 : 0) + TAB_DROP;
}


/**
 * A LAYER'S BACK AT ITS TOP (an upright phone): the Back, and the mark on its layer that the layer holds one (`data-top-back`, back-button.css), which gives the
 * layer its top row. A mark the stylesheet files by its attribute: `:has(> .layer-top-back)` was tried on every element of the page at every restyle.
 */
function LayerTopBack({ layer, onClick }: { layer: HTMLElement; onClick: () => void }) {
    useLayoutEffect(() => {
        layer.setAttribute("data-top-back", "");
        // (THE ARROW BESIDE THE LAYER'S TITLE (owner, 2026-11-28 23:33 UTC+2, phone round 8: "on mobiles, use only the symbol to the BACK button (hide the word), place
        // the page/card's title next to the arrow, and align them properly to the page"): the layer's first title is marked (`data-top-title`, indented past the arrow in
        // back-button.css) and its line measured into the layer (`--top-title-y`, `--top-title-h`), so the arrow stands on the title's line, centred on it.)
        // (A dialog whose own name is drawn on a phone -- Mission & Vision, its columns' titles now section bands -- has that name as its title.)
        const shownName = layer.querySelector<HTMLElement>(":scope > .section-tile-dialog-name");
        const title = (shownName && shownName.offsetHeight > 4 ? shownName : null) ?? layer.querySelector<HTMLElement>(":scope .floating-card-caption, :scope .business-foundation-subhead, :scope .field-group-title, :scope .strategy-box-head, :scope .capability-overview-count");
        if (!title) {
            return () => layer.removeAttribute("data-top-back");
        }
        title.setAttribute("data-top-title", "");
        const measure = () => {
            // (MEASURED WHERE THE TITLE STANDS AT REST, NOT WHERE IT IS STUCK (owner, 2026-12-02 15:25 to 15:27 UTC+2, his phone: a card scrolled, the Back gone and the
            // title's band low with words showing over it, the fourth report of "their header, should stay in place"): the title row is sticky on an upright phone, and a
            // measure run while the layer was scrolled -- a box growing as one types, the phone's bars coming and going, a font arriving -- read the stuck row's place as
            // its own, so the Back was set a scroll's length down (off the screen) and the band's ground carried up by as much. The row is measured unstuck, at once,
            // before the browser draws; checkStuckTitle (run.mjs) scrolls a layer, resizes the window and checks the Back is still on the title's line.)
            const stuck = title.closest<HTMLElement>(".business-engagement-section-head, .capability-overview-bar, .strategy-box-head, .floating-card-caption, .section-tile-dialog-name") ?? title;
            const was = stuck.style.getPropertyValue("position");
            const wasPriority = stuck.style.getPropertyPriority("position");
            stuck.style.setProperty("position", "static", "important");
            const box = layer.getBoundingClientRect();
            // (A card's head as the title: its first row as drawn -- the number and the name, or, where the head wraps on a phone, its kind ("Theme") above the
            // name -- not the line under it.)
            const rows = title.matches(".strategy-box-head") ? [...title.children].filter((child) => child.getClientRects().length > 0) : [];
            // (The kind's word where the head has one (a Theme's THEME): its buttons may stand 2px over it (07-strategy.css), and the arrow follows the words.)
            const kind = rows.find((child) => child.matches(".strategy-head-kind")) ?? null;
            const first = kind ?? rows.reduce<Element | null>((top, child) => (top && top.getBoundingClientRect().top <= child.getBoundingClientRect().top ? top : child), null);
            // (A title that is words -- a dialog's name, a card's caption --: the first line of its words, not its box, which holds the 12px over the line under it, so the
            // arrow stood that much low (owner, 2026-11-30 07:23 UTC+2, phone round 13, Mission & Vision: "Fix the alignment").)
            const wordsLine = (): DOMRect | null => {
                const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
                while (walker.nextNode()) {
                    const node = walker.currentNode;
                    if (!node.textContent?.trim() || node.parentElement?.closest(".info-note, button")) {
                        continue;
                    }
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    const rect = [...range.getClientRects()].find((each) => each.height > 0);
                    if (rect) {
                        return rect;
                    }
                }
                return null;
            };
            const line = first ? first.getBoundingClientRect() : (wordsLine() ?? title.getBoundingClientRect());
            layer.style.setProperty("--top-title-y", Math.round(line.top - box.top + layer.scrollTop) + "px");
            layer.style.setProperty("--top-title-h", Math.round(line.height) + "px");
            // (THE TITLE'S BAND (owner, 2026-11-30 07:54 and 07:55 UTC+2, round 13: "add coloured bands on tiles and card title parts, from side to side, and for top
            // till the end of the title"; "general"): the title row's own ground, carried up to the layer's top by the room over it -- back-button.css paints it.)
            const head = title.closest<HTMLElement>(".business-engagement-section-head, .capability-overview-bar, .strategy-box-head") ?? title;
            layer.style.setProperty("--top-head-y", Math.max(0, Math.round(head.getBoundingClientRect().top - box.top + layer.scrollTop)) + "px");
            // (THE PHONE RAIL HELD SIDEWAYS STARTS UNDER THE TITLE'S BAND (owner, 2026-12-08, option 1: the upright rail at the layer's right, "▲" level with the
            // first card under the band): the band's foot as the layer stands unscrolled, in the window -- the rail's stylesheet (12-page-tabs-and-channel-card.css)
            // reads it only on a phone held sideways.)
            let scrolled = 0;
            for (let element: HTMLElement | null = layer.parentElement; element && element !== document.documentElement; element = element.parentElement) {
                scrolled += element.scrollTop;
            }
            document.documentElement.style.setProperty("--layer-rail-top", Math.round(box.top + scrolled + head.getBoundingClientRect().bottom - box.top + layer.scrollTop) + "px");
            if (was) {
                stuck.style.setProperty("position", was, wasPriority);
            } else {
                stuck.style.removeProperty("position");
            }
        };
        measure();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        observer?.observe(title);
        observer?.observe(layer);
        return () => {
            observer?.disconnect();
            layer.removeAttribute("data-top-back");
            title.removeAttribute("data-top-title");
            layer.style.removeProperty("--top-title-y");
            layer.style.removeProperty("--top-title-h");
            layer.style.removeProperty("--top-head-y");
            document.documentElement.style.removeProperty("--layer-rail-top");
        };
    }, [layer]);
    return <BackButton className="back-link layer-top-back" onClick={onClick} />;
}

/**
 * THE BACK BEFORE A DIALOG'S TITLE, FOR A DIALOG WITH NO CAROUSEL (owner, 2026-12-10: the Roadmap kept "◀ BACK" at its foot, "keep the app consistent!"; Design 2,
 * "The Back stands before the title"): where the layer has a title band, its Back is the arrow alone at the band's start, as CarouselArrows places it for a
 * dialog in a list; the foot's Back hides while it is there (12-page-tabs-and-channel-card.css). An upright phone or tablet and a phone held sideways keep their
 * own Back at the layer's top, as CarouselArrows does. walk row "dialog-title-back".
 */
export function DialogTitleBack({ target, back, firstLevel = true }: { target: RefObject<HTMLElement | null>; back: () => void; /** The first level of a dialog: a view opened inside it, or a dialog opened inside another, has no Back beside its title (Design 2, "The dialog header"). */ firstLevel?: boolean }) {
    const [layer, setLayer] = useState<HTMLElement | null>(null);
    useLayoutEffect(() => {
        if (target.current !== layer) {
            setLayer(target.current);
        }
    });
    const [phoneBack, setPhoneBack] = useState(() => typeof window !== "undefined" && window.matchMedia?.(LAYER_TOP_BACK_QUERY).matches === true);
    useEffect(() => {
        const query = typeof window === "undefined" ? undefined : window.matchMedia?.(LAYER_TOP_BACK_QUERY);
        if (!query) {
            return;
        }
        const changed = () => setPhoneBack(query.matches);
        changed();
        query.addEventListener?.("change", changed);
        return () => query.removeEventListener?.("change", changed);
    }, []);
    const topBack = typeof window !== "undefined" && railsInBand() && window.innerWidth > 600 && window.matchMedia?.("(orientation: portrait)").matches === true;
    const head = !phoneBack && !topBack && layer ? layer.querySelector<HTMLElement>('[data-part~="dialog-title"], [data-title-back]') : null;
    // (A head that is a card's head (a Strategy Theme's, data-title-back) writes no path: its Back stays, the one way back drawn.)
    return head && (firstLevel || head.hasAttribute("data-title-back")) ? createPortal(<BackButton className="back-link dialog-title-back" onClick={back} aria-label="Back" />, head) : null;
}

export function CarouselArrows({ target, step, hue, back, firstLevel = true, side: fixedSide }: { target: RefObject<HTMLElement | null>; step: CarouselStep; hue: number; back?: () => void; /** The first level of a dialog (DialogTitleBack): deeper, the path is the way back and no Back stands beside the title. */ firstLevel?: boolean; /** The tab's side where the layer is as wide as the page (the Workbook's panel: at the left, as a System page's page tab). */ side?: "left" | "right" }) {
    const [at, setAt] = useState<{ left: number; right: number; top: number; edge: number; leftEdge: number; side: "left" | "right"; titleTop: number; tab: { bg: string; edge: string; ink: string } | null } | null>(null);

    // The tab's colours follow the reading mode (light, sepia, dark, auto) while the layer stays open: measured again when it changes.
    const [modeCount, setModeCount] = useState(0);
    useEffect(() => {
        const again = () => window.requestAnimationFrame(() => window.requestAnimationFrame(() => setModeCount(count => count + 1)));
        const observer = new MutationObserver(again);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
        const query = window.matchMedia?.("(prefers-color-scheme: dark)");
        query?.addEventListener?.("change", again);
        return () => {
            observer.disconnect();
            query?.removeEventListener?.("change", again);
        };
    }, []);

    const tabCache = useRef<{ key: string; value: ReturnType<typeof tabColours> } | null>(null);
    const measureTick = useRef(0);
    const restSample = useRef<{ y: number; y0: number; top: number; withPage: boolean } | null>(null);
    // (The room the bullets make round the arrow, as last placed: useRailSlot, below.)
    const railSlot = useRef<RailSlot | null>(null);
    // (The tab's last places: a place that alternates with another is settled -- below.)
    const recentTops = useRef<number[]>([]);

    useLayoutEffect(() => {
        const node = target.current;
        if (!node) {
            return;
        }
        const box = node.getBoundingClientRect();
        // (At the page arrows' own level; the arrows never leave the window.)
        const top = arrowLevel() ?? window.innerHeight / 2;
        const left = Math.max(4, box.left - CAROUSEL_ARROW_GAP - CAROUSEL_ARROW_WIDTH);
        const right = Math.max(4, window.innerWidth - box.right - CAROUSEL_ARROW_GAP - CAROUSEL_ARROW_WIDTH);
        // (The tab's colours walk the layer's boxes and read their styles: kept until the layer is resized, the reading mode changes or the layer is another, not read again at every render -- typing in a card renders it at every key.)
        const key = (completedLayer(node) ? "done:" : "") + modeCount + ":" + measureTick.current + ":" + Math.round(box.width) + ":" + node.className;
        if (tabCache.current?.key !== key) {
            tabCache.current = { key, value: tabColours(node) };
        }
        const tab = tabCache.current.value;
        // (The tab is level with the top of the layer as it stands unscrolled, and always in view; scrolling the layer does not move it.)
        const headerBottom = Math.max(0, document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 0);
        // (Never so low that the tab's own bullets and Back do not fit above the window's foot -- a lower chapter's dialog at 768px squeezed its Back under its
        // last bullet; layout check, 2026-11-14: its whole height, 12px clear, kept in the window where the window has it.)
        // (Its natural height: the bullets' list may be squeezed by the height it was given, so its own full height is counted.)
        const railList = railRef.current?.querySelector<HTMLElement>(".bullet-rail-list");
        // (Less the room the bullets make round the arrow: where that room falls depends on where the tab stands, so counting it moved the tab, which moved the room, a pixel
        // at a time, until React stopped -- a tab of nine Themes at 1366 x 768, layout check 2026-11-21. Measured without it, the height is the same wherever the tab stands;
        // a tab the arrow then makes taller than the window allows scrolls, its Back in view, as any capped tab.)
        const madeRound = railSlot.current ? railSlot.current.shift + railSlot.current.extra : 0;
        const railHeight = railRef.current ? Math.max(0, railRef.current.scrollHeight + (railList ? Math.max(0, railList.scrollHeight - railList.clientHeight) : 0) - madeRound) : 0;
        // (In a window too short for the tab -- a phone turned to landscape, 390px tall -- the tab's height and its place moved each other a few pixels at a time until
        // React stopped (the Handbook at 844 x 390, 2026-11-24): its place is a whole pixel, and a move under 2px is no move.)
        const placed = Math.round(Math.max(headerBottom + 12, Math.min(titleTopOf(node, restSample), window.innerHeight - Math.max(160, railHeight + 12))));
        // (A place that comes back after one other -- the tab's height and its place each moving the other, back and forth -- settles on the higher of the two.)
        const seen = recentTops.current;
        const titleTop = seen.length >= 2 && seen[seen.length - 2] === placed && seen[seen.length - 1] !== placed ? Math.min(placed, seen[seen.length - 1]) : placed;
        recentTops.current = [...seen.slice(-3), titleTop];
        // (The tab stands on the side of the layer that is nearer its end of the page: a layer in the left half has it at its left, one in the right half at its right.)
        // (A layer as wide as the page -- the Capabilities' dialog, the Workbook's panel -- has its tab at the left, as a System page's page tab: at the right it was
        // squeezed between the layer and the window's edge; owner, 2026-11-22 21:00 UTC+2, "their rails".)
        const pageWide = box.width > window.innerWidth * 0.7;
        const side: "left" | "right" = fixedSide ?? (pageWide || box.left + box.width / 2 < window.innerWidth / 2 ? "left" : "right");
        setAt(previous => previous && Math.abs(previous.left - left) < 0.5 && Math.abs(previous.right - right) < 0.5 && Math.abs(previous.top - top) < 0.5 && Math.abs(previous.titleTop - titleTop) < 2 && previous.side === side && Math.abs(previous.leftEdge - box.left) < 0.5 && previous.tab?.bg === tab?.bg && previous.tab?.edge === tab?.edge && previous.tab?.ink === tab?.ink ? previous : { left, right, top, edge: box.right, leftEdge: box.left, side, titleTop, tab });
    });

    // (Measured again whenever the box or the window changes size.)
    const [, measureAgain] = useState(0);
    useEffect(() => {
        const node = target.current;
        const again = () => {
            measureTick.current += 1;
            measureAgain(count => count + 1);
        };
        window.addEventListener("resize", again);
        // (A layer that moves without changing its size while it settles after growing from its tile is measured again for a moment, so the tab takes its place at the top of its layer and then stays there: scrolling does not move it.)
        const moved = () => measureAgain(count => count + 1);
        let frames = 0;
        let frame = 0;
        // (Drawn again only in a frame where the layer, the arrows' level or the window's scroll has moved: a layer that has settled draws nothing more.)
        let placeSeen = "";
        const settle = () => {
            const box = node?.getBoundingClientRect();
            const place = box ? [box.left, box.top, box.width, box.height, arrowLevel() ?? -1, window.scrollY].map(value => Math.round(value * 2)).join(" ") : "";
            if (place !== placeSeen) {
                placeSeen = place;
                moved();
            }
            frames += 1;
            if (frames < 40) {
                frame = window.requestAnimationFrame(settle);
            }
        };
        frame = window.requestAnimationFrame(settle);
        const observer = typeof ResizeObserver === "undefined" || !node ? null : new ResizeObserver(again);
        if (node) {
            observer?.observe(node);
        }
        return () => {
            window.removeEventListener("resize", again);
            window.cancelAnimationFrame(frame);
            observer?.disconnect();
        };
    }, [target]);

    const stepRef = useRef(step);
    stepRef.current = step;
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) {
                return;
            }
            // (The arrow keys alone, where nothing else uses them: not in a field, a picker, a list or a menu.)
            const inside = event.target instanceof Element ? event.target : null;
            if (!event.altKey && inside?.closest("input, textarea, select, [contenteditable=true], [role=listbox], [role=menu], [role=slider], .option-picker, .date-cell, .month-picker")) {
                return;
            }
            // (Only the topmost layer answers.)
            const layers = document.querySelectorAll("[data-carousel]");
            if (layers[layers.length - 1]?.contains(target.current)) {
                event.preventDefault();
                (event.key === "ArrowLeft" ? stepRef.current.previous : stepRef.current.next)();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [target]);

    // Only the topmost layer shows its arrows and rail: the one under it stands at the same place, and its bullets would overlap the top one's.
    const [topmost, setTopmost] = useState(true);
    // A DIALOG UNDER A FLOATING CARD SHOWS NEITHER ITS ARROWS NOR ITS RAIL (owner, 2026-11-17 00:22, "Hide it"): only the layer opened last has them, whether or not the
    // card has cards beside it; the dialog's rail and arrows come back when the card closes.
    const [covered, setCovered] = useState(false);
    useEffect(() => {
        const check = () => {
            const layers = document.querySelectorAll("[data-carousel]");
            setTopmost(layers.length === 0 || !!layers[layers.length - 1]?.contains(target.current));
            setCovered(!!document.querySelector(".floating-overlay") && !target.current?.closest(".floating-overlay"));
        };
        check();
        const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(check);
        // (A layer added, or a layer that becomes a carousel after it is drawn -- its data-carousel set once its step is known: the new Theme of a Strategic Period's "+"
        // was one, and the layer under it kept its arrows under the new one's when the page was busy; layout check, 2026-11-21.)
        observer?.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-carousel"] });
        return () => observer?.disconnect();
    }, [target]);

    // THE ARROWS NEVER MOVE and THE TAB'S LIST FLOWS ROUND THE ARROW (docs/08-design/02-layout-rules.md, section 10, "Page tab"; owner, 2026-11-09: "If the bullets are a lot,
    // they should continue after the arrow"): both arrows stand at the middle of the layer; where the tab stands under an arrow, its lines run in order at their own
    // pitch and the arrow takes exactly one line's place among them -- the line that would reach it continues right after it, one line's gap on each side -- the list
    // set down by less than one pitch (`shift`) so that the gaps above and below the arrow are the list's own.
    const railRef = useRef<HTMLElement | null>(null);
    // (The tab measured again whenever it, or the window, changes size: names arriving, fonts loading, the layer moving.)
    const [, setRailSize] = useState(0);
    const itemCount = step.items?.length ?? 0;
    // Whether the tab's bullets do not fit the height the window leaves it (they then scroll, with the Back in view).
    const [capped, setCapped] = useState(false);
    useLayoutEffect(() => {
        // (Measured from the bullets' own positions and the height the tab was given, never from the list's scrolling box, so that scrolling it does not change the answer.)
        const rail = railRef.current;
        const list = rail?.querySelector<HTMLElement>(".bullet-rail-list");
        const first = list?.firstElementChild;
        const last = list?.lastElementChild;
        const given = rail ? parseFloat(rail.style.maxHeight) : NaN;
        let next = false;
        if (rail && first && last && Number.isFinite(given)) {
            const back = rail.querySelector<HTMLElement>(".carousel-rail-back");
            const content = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
            next = content > given - 24 - (back ? back.offsetHeight + 12 : 0) + 1;
        }
        setCapped(current => current === next ? current : next);
        // (MORE BULLETS THAN THE PHONE RAIL'S ROOM (layout rules section 4, "The phone rail"): the list scrolls, its bullets from its start at their least gap --
        // spread evenly, the first ones stood past its start, out of reach; `data-overflow`, 12-page-tabs-and-channel-card.css.)
        if (list) {
            // (What the bullets need at their least gap against the room the list has -- read from their slots, not from its scroll size, which a list drawn
            // before its room was set reads as more than it is.)
            const style = getComputedStyle(list);
            const down = style.flexDirection.startsWith("column");
            const slots = [...list.children].reduce((sum, child) => sum + (down ? (child as HTMLElement).offsetHeight : (child as HTMLElement).offsetWidth), 0);
            const pad = down ? parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) : parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
            const over = slots + 15 * Math.max(0, list.children.length - 1) + pad > (down ? list.clientHeight : list.clientWidth) + 1;
            if (over !== list.hasAttribute("data-overflow")) {
                list.toggleAttribute("data-overflow", over);
            }
        }
    });
    useEffect(() => {
        const rail = railRef.current;
        const again = () => setRailSize(count => count + 1);
        window.addEventListener("resize", again);
        const observer = typeof ResizeObserver === "undefined" || !rail ? null : new ResizeObserver(again);
        if (rail) {
            observer?.observe(rail);
        }
        return () => {
            window.removeEventListener("resize", again);
            observer?.disconnect();
        };
    }, [at?.edge, at?.tab, topmost]);
    const arrowsTop = at?.top ?? 0;
    // NAMES BY THE ROOM ONLY (owner, 2026-11-18 20:13 UTC+2: "Floated cards - Rails, only with dots and tooltips. Dialogue and Chapters - Rails with dots and names
    // (full size) only when screen size permits"): a floating card's rail (it steps through cards) has its dots and tooltips alone; a dialog's (it steps through
    // sections) shows its names, whole, where the room beside its layer holds the named tab (--rail-tab-named-width, bullet-rail.css), else its dots alone. No caller sets it.
    const room = at ? (at.tab ? (at.side === "left" ? at.leftEdge : window.innerWidth - at.edge) : (at.side === "left" ? at.left : at.right)) : 0;
    const namedWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-tab-named-width")) || 220;
    // (EACH RAIL HUGS ITS OWN NAMES (owner, 2026-12-09 11:30 UTC+2, his choice "Each rail hugs its names", after "Why are the tags so large with empty space?";
    // 11:31, "the tag's width should not effect from the hovering over text with change"): the named tab is as wide as its own longest name lit -- every name
    // measured as the lit one is drawn, so neither lighting a name nor the pointer over one changes the width --, its dot, gap and padding; it replaces the one
    // shared width of 2026-11-18. The names show where the room beside the layer holds that width.)
    const labels = step.what === "section" ? (step.items ?? []).map(item => item.label) : [];
    const labelsKey = labels.join("\n");
    const [ownWidth, setOwnWidth] = useState<{ key: string; width: number } | null>(null);
    useLayoutEffect(() => {
        if (!labels.length || typeof document === "undefined") {
            return;
        }
        const width = measureNamedTab(labels, at?.side === "left", railRef.current?.parentElement ?? document.body);
        setOwnWidth(current => current && current.key === labelsKey && Math.abs(current.width - width) < 0.5 ? current : { key: labelsKey, width });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [labelsKey, at?.side]);
    const ownNamed = ownWidth && ownWidth.key === labelsKey && ownWidth.width > 0 ? ownWidth.width : namedWidth;
    const named = step.what === "section" && room >= ownNamed;

    // (THE ARROWS IN THE RAIL (owner, 2026-12-09: "place the carousel rail arrows in the rail, as they are in the Theme card"): where a dialog's tab stands beside it
    // (not where the rails stand in the footer's band: a phone, upright or sideways, and a touch screen), its previous arrow stands at the tab's top and its next at its foot, as a card's tag
    // has them (CardNav); the dots no longer make room for an arrow beside the layer. Design 2, "Carousel arrows".)
    const armsInRail = !!at?.tab && !!step.go && !!step.items && step.items.length > 1 && !isPhone() && !railsInBand();
    // (The one placement of every rail: useRailSlot, shared with the page's rails.)
    const slot = useRailSlot(railRef, () => at ? { left: at.side === "left" ? at.left : window.innerWidth - at.right - CAROUSEL_ARROW_WIDTH, right: (at.side === "left" ? at.left : window.innerWidth - at.right - CAROUSEL_ARROW_WIDTH) + CAROUSEL_ARROW_WIDTH, top: at.top - 22, bottom: at.top + 22 } : null, !!at?.tab && !covered && !isPhone() && !armsInRail);
    railSlot.current = slot;
    // (Its word where the room left of the layer holds it, else its arrow alone -- as the page's: AppFooter.)
    useLayoutEffect(() => {
        const back = target.current?.querySelector<HTMLElement>(":scope > .page-top-back");
        if (!back) {
            return;
        }
        fitBackWord(back, "page-top-back-short", 12);
    });

    // (THE LAYER THE BACK STANDS IN, HELD AS STATE (owner, 2026-12-03 13:11 UTC+2, his phone's Resources: "Where is the arrow and the voloured band! Already I have
    // told you about this bug!!!"): read from the ref at render, a layer not yet attached when these arrows first drew -- a slow phone -- or drawn anew under them
    // kept no Back and no title band until something else drew them again; the layer is taken once it is there, and again whenever it changes, and the phone's
    // query is listened to, not read once.)
    const [layer, setLayer] = useState<HTMLElement | null>(null);
    useLayoutEffect(() => {
        if (target.current !== layer) {
            setLayer(target.current);
        }
    });
    const [phoneBack, setPhoneBack] = useState(() => typeof window !== "undefined" && window.matchMedia?.(LAYER_TOP_BACK_QUERY).matches === true);
    useEffect(() => {
        const query = typeof window === "undefined" ? undefined : window.matchMedia?.(LAYER_TOP_BACK_QUERY);
        if (!query) {
            return;
        }
        const changed = () => setPhoneBack(query.matches);
        changed();
        query.addEventListener?.("change", changed);
        return () => query.removeEventListener?.("change", changed);
    }, []);

    if (!at || !topmost || covered) {
        return null;
    }
    // (Upright and wider than a phone: the Back at the layer's top, not in the band beside the arrow.)
    const topBack = typeof window !== "undefined" && railsInBand() && window.innerWidth > 600 && window.matchMedia?.("(orientation: portrait)").matches === true;
    // (AN UPRIGHT PHONE: the layer's Back in a light row of its own at the layer's top, left (owner, 2026-11-27 01:54 UTC+2, option 3: "just to indicate you where
    // the arrow should be"; 16:35: "Back arrow position", a card's Back squeezed against its ◁ in the footer band); back-button.css, .layer-top-back.)
    // (Held sideways too (owner, 2026-12-02: "Back outside the card"): the layer's Back on its title's line, as upright; back-button.css reads the same query.)

    // (ONE CARD OR ONE PAGE HAS NO ARROWS (owner, 2026-11-27 16:38 UTC+2, the general rule after his Foundation page: a list of one has nowhere to go); its Back stays.)
    const alone = !!step.items && step.items.length <= 1;
    // (THE BACK BESIDE THE DIALOG'S TITLE (owner, 2026-12-09: "Next to the resources add a (back) arrow, and remove the back arrow from the rail"): where the layer
    // has a title band, its Back is the arrow alone at the band's start, before the title, as a phone's layer has it (back-button.css, .dialog-title-back); the tab
    // keeps the Back only for a layer with no title band. A Strategy Theme's head is its dialog's title band (data-title-back; owner, 2026-12-09, the ◀ circled
    // under the tab's ▼ and the Theme head made as a Goal's), so its Back stands before its kind's word.)
    // (Whatever the layer's list: one card or many, its Back stands before its title wherever it has a title band (owner, 2026-12-10, the Roadmap's BACK at its
    // foot: "keep the app consistent!"; DialogTitleBack for a layer with no carousel).)
    const titleHead = !phoneBack && !topBack && layer ? layer.querySelector<HTMLElement>('[data-part~="dialog-title"], [data-title-back]') : null;
    return (
        <>
            {titleHead && back && (firstLevel || titleHead.hasAttribute("data-title-back")) && createPortal(<BackButton className="back-link dialog-title-back" onClick={back} aria-label="Back" />, titleHead)}
            {!alone && !armsInRail && <NavArrow
                // (Standing in the tab's list, the arrow takes the tab's edge colour as its fill, as it did before the list ran on round it; owner, 2026-11-10: "The
                // carousel arrow in the card tag, fill colour used to be like its wire".)
                className={"page-arrow carousel-arrow" + (slot && at.tab && at.side === "left" ? " carousel-arrow-on-tab" : "")}
                data-completed={completedLayer(target.current) ? "" : undefined}
                direction="previous"
                label={"Previous " + step.what}
                title={"Previous " + step.what + " (←)"}
                style={{ left: at.left, top: arrowsTop, "--strategy-theme-hue": hue, ...(at.tab ? { "--tab-edge": at.tab.edge } : {}) } as CSSProperties}
                onClick={step.previous}
            />}
            {!alone && !armsInRail && <NavArrow
                className={"page-arrow carousel-arrow" + (slot && at.tab && at.side === "right" ? " carousel-arrow-on-tab" : "")}
                data-completed={completedLayer(target.current) ? "" : undefined}
                direction="next"
                label={"Next " + step.what}
                title={"Next " + step.what + " (→)"}
                style={{ right: at.right, top: arrowsTop, "--strategy-theme-hue": hue, ...(at.tab ? { "--tab-edge": at.tab.edge } : {}) } as CSSProperties}
                onClick={step.next}
            />}
            {step.items && step.items.length > 1 && step.go && (
                // The rail under the arrows (the right one's): a bullet for each of the list, this one's lit; its name beside it where the window has the room for the named tab, else in a tooltip (`named`).
                <nav
                    ref={railRef}
                    className={"carousel-rail" + (named ? " carousel-rail-named" : "") + (at.tab ? " carousel-rail-tab" : "") + (at.tab && capped ? " carousel-rail-capped" : "") + (at.tab && at.side === "left" ? " carousel-rail-tab-left" : "")}
                    aria-label={"Go to a " + step.what}
                    // (A tab stands behind its layer, 1px under the layer's edge, so no gap opens between them: the layer's own edge is what shows where they meet; owner, 2026-11-11.)
                    style={{ ...(at.tab && at.side === "left" ? { right: window.innerWidth - at.leftEdge - 1 } : { left: at.tab ? at.edge - 1 : at.edge }), top: at.tab ? at.titleTop : at.top + 36, ...(at.tab ? { maxHeight: Math.max(120, window.innerHeight - at.titleTop - 12) } : {}), "--rail-label-room": Math.max(0, (at.tab ? (at.side === "left" ? at.leftEdge : window.innerWidth - at.edge) - 25 : at.right) - 8 - (at.tab ? 0 : 24)) + "px", "--strategy-theme-hue": hue, ...(at.tab ? { "--tab-bg": at.tab.bg, "--tab-edge": at.tab.edge, "--tab-ink": at.tab.ink } : {}), ...(named ? { "--rail-own-named-width": Math.ceil(ownNamed) + "px" } : {}) } as unknown as CSSProperties}
                >
                    {armsInRail && <NavArrow className="page-arrow carousel-rail-arrow" direction="previous" label={"Previous " + step.what} title={"Previous " + step.what + " (←)"} onClick={step.previous} />}
                    <ol className="bullet-rail-list">
                        {step.items.map((item, position) => (
                            <li key={item.id} style={slotMargin(slot, position) > 0 ? { marginTop: slotMargin(slot, position) } : undefined}>
                                <button
                                    type="button"
                                    className={"bullet-rail-item" + (position === step.current ? " active" : "")}
                                    aria-current={position === step.current ? "true" : undefined}
                                    aria-label={item.label + (item.missing ? " (something is missing)" : "")}
                                    data-missing={item.missing ? "" : undefined}
                                    onClick={() => step.go?.(item.id)}
                                >
                                    <span className="bullet-rail-dot status-shape" aria-hidden="true" />
                                    {/* A name beside its dot where the tab shows names; else the app's one tooltip (TitleTooltips: its name, aria-label), drawn over every
                                        layer -- a tip drawn in the tab stood behind the dialog, as the tab does (owner, 2026-11-18 22:05 UTC+2: "Tooltips are behind the cards"). */}
                                    {named && <span className="strategy-card-nav-tip" aria-hidden="true">{item.label}</span>}
                                </button>
                            </li>
                        ))}
                    </ol>
                    {armsInRail && <NavArrow className="page-arrow carousel-rail-arrow" direction="next" label={"Next " + step.what} title={"Next " + step.what + " (→)"} onClick={step.next} />}
                    {/* The way back stands in the tab, after the last option (the dialog's own foot no longer has it while the tab does), where the layer has no title band to hold it. */}
                    {back && !topBack && !phoneBack && !titleHead && (
                        <BackButton className="carousel-rail-back" style={slot && slot.index === itemCount && slot.extra > 0 ? { marginTop: 12 + slot.extra } : undefined} onClick={back} aria-label="Back" />
                    )}
                </nav>
            )}
            {/* (A TABLET IN PORTRAIT: the layer's Back at its top, left of it, as the page's (owner, 2026-11-25: "The back arrow should not be next to the
                navigation arrow. Place it on the top part of the page to align to the top card's edge"; back-button.css, .page-top-back).) */}
            {back && firstLevel && topBack && target.current && createPortal(<BackButton className="back-link page-top-back" onClick={back} />, target.current)}
            {back && phoneBack && layer && createPortal(<LayerTopBack layer={layer} onClick={back} />, layer)}
        </>
    );
}

/** THE NAMED TAB'S OWN WIDTH (layout rules section 10, "Names whole"; owner, 2026-12-09, "Each rail hugs its names"): a tab drawn out of sight with every name
 *  lit, as the lit one is drawn (the bold shadow and tracking), each beside its dot; its width as its content asks, padding included. */
function measureNamedTab(labels: string[], left: boolean, host: HTMLElement): number {
    const nav = document.createElement("nav");
    nav.className = "carousel-rail carousel-rail-tab carousel-rail-named" + (left ? " carousel-rail-tab-left" : "");
    nav.setAttribute("aria-hidden", "true");
    nav.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;width:max-content;max-width:none;max-height:none;";
    const list = document.createElement("ol");
    list.className = "bullet-rail-list";
    for (const label of labels) {
        const li = document.createElement("li");
        // (A button, as the tab's own items: a span took another font.)
        const item = document.createElement("button");
        item.type = "button";
        item.tabIndex = -1;
        item.className = "bullet-rail-item active";
        const dot = document.createElement("span");
        dot.className = "bullet-rail-dot status-shape";
        const tip = document.createElement("span");
        tip.className = "strategy-card-nav-tip";
        tip.textContent = label;
        item.append(dot, tip);
        li.append(item);
        list.append(li);
    }
    nav.append(list);
    // (Drawn where the tab is, so it inherits what the tab does; 2px over what it measures, so a name's last part of a pixel is never cut by the rounding of
    // its letters where it is drawn for real (the layout check found "Partners & Suppliers" 1px short at 1920).)
    host.append(nav);
    const width = nav.getBoundingClientRect().width;
    nav.remove();
    // (Nothing laid out -- no width at all -- keeps the shared width: 0 here.)
    return width > 0 ? Math.ceil(width) + 2 : 0;
}
