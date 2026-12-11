import { ComponentProps, Fragment, MouseEvent as ReactMouseEvent, ReactNode, RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import AddButton from "../../controls/AddButton.tsx";
import { fontsReady } from "../../../hooks/fontsReady.ts";
import { isPhone } from "../../../hooks/useVerticalLayout.ts";
import { type TileLink, type ItemMark } from "./SectionTileTypes.ts";
import { PAGE_STATUS_WORDS } from "../../../framework/engine/status/PageStatus";
import { incompleteTitle, TILE_DIVIDER, drawnTitle, plainTitle, brokenLines, boldWords, scaleOrigin } from "./SectionTileGeometry.tsx";

/**
 * What a tile or a box shows: its title, centred, and -- while the section holds nothing yet --
 * a small "+" under the title (decorative; the button is described as "No items yet").
 */
/**
 * THE PAGE'S TILES MEASURE AGAIN, ONCE A FRAME: a tile whose title or list changed what the others follow (one title size, one spacing, the title alone) says so
 * here; however many say it in a frame, every tile hears it once, in the next frame (each telling it apart had every tile measure again once for each of them).
 */
let unifyFrame = 0;

/**
 * A WORD'S WIDTH IN AN ELEMENT'S TYPE, MEASURED OFF THE PAGE (owner, 2026-12-02 10:15 UTC+2, "Check how it could be optimised the best!"): a span added to the
 * title and taken away again changed the page's elements, and every rule of the stylesheet that asks what an element holds (`:has()`) was checked again --
 * the whole page restyled each time a title measured. The word is drawn on a canvas in the element's font, letter spacing and capitals instead (the same
 * width to a hundredth of a pixel, measured at 412, 1366 and 1920 wide).
 */
let wordCanvas: CanvasRenderingContext2D | null | undefined;
function wordWidth(element: HTMLElement, word: string): number {
    if (wordCanvas === undefined) {
        wordCanvas = typeof document === "undefined" ? null : document.createElement("canvas").getContext?.("2d") ?? null;
    }
    const style = getComputedStyle(element);
    if (!wordCanvas) {
        return 0;
    }
    wordCanvas.font = style.font || [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
    wordCanvas.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    const shown = style.textTransform === "uppercase" ? word.toUpperCase() : style.textTransform === "lowercase" ? word.toLowerCase() : word;
    return wordCanvas.measureText(shown).width;
}

/** How far a dialog tile's list may run into the tile's bottom padding: its letters stay over 12px clear (AI 9 s4, "Four listed items"; owner, 2026-12-11). */
const DIALOG_LIST_INTO_PADDING = 2;

/**
 * A MEASURED VALUE WRITTEN ONLY WHERE IT CHANGES (owner, 2026-12-02 07:58 UTC+2: "when opening a tile, many parts flicker"): every write to an element's style
 * makes the browser work out the page's styles again, and the tiles measure many times as a screen settles, mostly to the same values.
 */

export function writeIfChanged(element: HTMLElement, property: string, value: string): void {
    if (element.style.getPropertyValue(property) !== value) {
        element.style.setProperty(property, value);
    }
}
/**
 * WHAT THE LISTS OF A PAGE OR DIALOG SAY, READ ONCE A FRAME (owner, 2026-12-02 21:26 UTC+2: "the app seems to lag, when click on, or be in the inventory"): each
 * list reads what every other list of its page or dialog says -- the spacing it allows, whether it is short of room, whether it is shown -- to know whether it
 * must measure again; the Inventory's seventy lists, each reading the seventy at each measure, asked some ten thousand questions as it opened. The answer is
 * kept until a list's word changes, or the frame ends.
 */
/**
 * THE TITLES MEASURED AGAIN TOGETHER (owner, 2026-12-02 21:26 UTC+2: "the app seems to lag, when click on, or be in the inventory"). Once the type's fonts are
 * known loaded, every title of a page or a card measures itself again, its lists now in place; each, measuring and then writing, made the browser lay the whole
 * page out again before the next could read -- seventy times as the Inventory opened. They measure one after another and write after the last has read: the
 * same values, the page laid out once.
 */
let titleWrites: (() => void)[] | null = null;
const titlesToMeasure = new Set<() => void>();
function measureTitleAgain(apply: () => void): () => void {
    titlesToMeasure.add(apply);
    if (titlesToMeasure.size === 1) {
        void fontsReady().then(() => {
            const titles = [...titlesToMeasure];
            titlesToMeasure.clear();
            titleWrites = [];
            try {
                titles.forEach(each => each());
            } finally {
                const writes = titleWrites;
                titleWrites = null;
                writes.forEach(write => write());
            }
        });
    }
    return () => titlesToMeasure.delete(apply);
}
function writeTitle(write: () => void): void {
    if (titleWrites) {
        titleWrites.push(write);
    } else {
        write();
    }
}

/**
 * THE LISTS MEASURED TOGETHER (owner, 2026-12-03 13:14 UTC+2: "Opening inventory takes some time ... just fix it!"). Each list read what its measure depends on,
 * measured, and read again, one list after another: every read after the list before it had written made the browser lay the page out again, some four hundred
 * times as the Inventory's seventy lists opened. A list now asks to be measured; the lists asked in one go (as a dialog is drawn, as their sizes change, as the
 * page's titles take one size) read what they depend on together, measure, read their result together, and only then tell the page. Asked as a dialog is drawn,
 * they measure before it is first shown.
 */
type ListMeasure = { joined: boolean; read: () => string; prepare: (inputs: string) => boolean; run: () => void; settle: () => void; finish: () => void };
const listsToMeasure = new Set<ListMeasure>();
let listsNextFrame = false;
function measureLists(): void {
    const asked = [...listsToMeasure];
    listsToMeasure.clear();
    // (A list that takes part in its page's one spacing and one rule reads what the lists measured before it say: these measure one after another, as they
    // always have, and the rest together.)
    asked.filter(list => list.joined).forEach(list => {
        if (list.prepare(list.read())) {
            list.run();
            list.settle();
            list.finish();
        }
    });
    const lists = asked.filter(list => !list.joined);
    const inputs = lists.map(list => list.read());
    const measured = lists.filter((list, at) => list.prepare(inputs[at]));
    // (A card tile's list sets its height once every list has measured: listWrites.)
    listWrites = [];
    try {
        measured.forEach(list => list.run());
    } finally {
        const writes = listWrites;
        listWrites = null;
        writes.forEach(write => write());
    }
    measured.forEach(list => list.settle());
    measured.forEach(list => list.finish());
}
let listWrites: (() => void)[] | null = null;
function measureList(list: ListMeasure, when: "soon" | "next frame"): void {
    listsToMeasure.add(list);
    if (when === "soon") {
        measureSoon();
    } else if (when === "next frame" && !listsNextFrame) {
        listsNextFrame = true;
        window.requestAnimationFrame(() => {
            listsNextFrame = false;
            measureLists();
        });
    }
}
/**
 * THE TITLES' FIRST MEASURE, TOGETHER (owner, 2026-12-03 13:14 UTC+2: "Opening inventory takes some time"). A title drawn measures the width of its lines and
 * whether a word of it is wider than its tile, clearing and setting its width to do so: seventy titles one after another made the browser lay the page out
 * three times each. The titles drawn at the same time now clear together, read together, and set their widths together; each then finishes its measure with
 * what was read, their bands written once the last has read. Then the lists measure (measureLists), and the page is shown.
 */
type TitleFirst = { clear: () => void; read: () => void; loosen: () => void; readOver: () => void; restore: () => void; apply: () => void };
const titlesToMeasureFirst = new Set<TitleFirst>();
function measureTitleSoon(title: TitleFirst): () => void {
    titlesToMeasureFirst.add(title);
    measureSoon();
    return () => titlesToMeasureFirst.delete(title);
}
let soon = false;
function measureSoon(): void {
    if (soon) {
        return;
    }
    soon = true;
    queueMicrotask(() => {
        soon = false;
        const titles = [...titlesToMeasureFirst];
        titlesToMeasureFirst.clear();
        if (titles.length > 0) {
            titles.forEach(title => title.clear());
            titles.forEach(title => title.read());
            titles.forEach(title => title.loosen());
            titles.forEach(title => title.readOver());
            titles.forEach(title => title.restore());
            titleWrites = [];
            try {
                titles.forEach(title => title.apply());
            } finally {
                const writes = titleWrites;
                titleWrites = null;
                writes.forEach(write => write());
            }
        }
        measureLists();
    });
}
// (One watcher of the lists' sizes, so the lists that change size together measure together.)
const listResized = new WeakMap<Element, () => void>();
let listSizes: ResizeObserver | null = null;
function watchListSize(target: Element, resized: () => void): () => void {
    listSizes ??= new ResizeObserver(entries => entries.forEach(entry => listResized.get(entry.target)?.()));
    listResized.set(target, resized);
    listSizes.observe(target);
    return () => {
        listSizes?.unobserve(target);
        listResized.delete(target);
    };
}

let scopeVersion = 0;
const scopeSaying = new WeakMap<Element, { version: number; frame: number | null; says: string }>();
function scopeChanged(): void {
    scopeVersion += 1;
}
function scopeSaid(scope: Element): string {
    // (The frame's time: one value for all the work of a frame, a new one at the next.)
    const frame = typeof document !== "undefined" && document.timeline ? Number(document.timeline.currentTime ?? NaN) : NaN;
    const kept = scopeSaying.get(scope);
    if (kept && kept.version === scopeVersion && kept.frame === frame && !Number.isNaN(frame)) {
        return kept.says;
    }
    const says = Array.from(scope.querySelectorAll<HTMLElement>(".section-tile-list")).map(other => (other.getAttribute("data-air-allows") ?? "") + (other.hasAttribute("data-room-short") ? "s" : "") + (other.getClientRects().length > 0 ? "" : "h")).join(",");
    scopeSaying.set(scope, { version: scopeVersion, frame, says });
    return says;
}
/**
 * EACH TILE'S TITLE, MEASURED AGAIN WHEN ITS LIST CHANGES ITS PLACE (owner, 2026-12-03 02:53 UTC+2: "When I click on the Business tile ... I think still can spot a
 * flicker"). A list that finds no room puts its title on the tile's middle; the title, measured a moment before, drew its band to its old place for one frame and
 * then grew it. The list now asks its own tile's title to measure again at once, before the page is drawn.
 */
const titleMeasures = new WeakMap<HTMLElement, () => void>();
function measureTitleIn(slot: HTMLElement): void {
    const tile = slot.querySelector<HTMLElement>(":scope > .section-tile");
    const measure = tile ? titleMeasures.get(tile) : undefined;
    measure?.();
}

export function announceTitlesUnified(): void {
    if (typeof window === "undefined" || unifyFrame !== 0) {
        return;
    }
    unifyFrame = window.requestAnimationFrame(() => {
        unifyFrame = 0;
        window.dispatchEvent(new Event("tile-titles-unified"));
    });
}

/**
 * A SYMBOL IN ITS CARD'S HUE (owner, 2026-11-26 21:32 UTC+2: "Make a rule, and fix it on the root of all the icons, that they take the hue of their cards"; Interface 11,
 * section 8.1): every symbol on a tile -- a Capability's, a System's, a Resource's -- is drawn as a mask of its file over its card's ink (colors.css, .symbol-mark), never
 * as a picture in a colour of its own. Its words are said by the title or the line beside it, so the symbol itself is hidden from assistive technology.
 */
export function SymbolMark({ src, className }: { src: string; className: string }) {
    return <span className={"symbol-mark " + className} style={{ "--symbol": "url(\"" + src + "\")" } as React.CSSProperties} aria-hidden="true" />;
}

export function TileFace({ title, empty, items, glyph = true, alerts, marks, icon, mark, symbol }: { title: string; empty?: boolean; items?: readonly string[]; glyph?: boolean; alerts?: readonly (readonly string[] | undefined)[]; marks?: readonly (ItemMark | undefined)[]; /** A symbol before the title, on its line. */ icon?: string; /** A symbol under the title's words, above its rule. */ mark?: string; /** A symbol that stands for the title where a dialog's titles do not fit (TileTitle, data-title-symbols): a Resource category's. */ symbol?: string }) {
    return (
        <>
            {/* (A title with a forced break is drawn on its lines: the one title that is allowed two.) */}
            {/* (Its words in a span of their own (.section-tile-title-lines): on a page's Master Tile they are the clamped lines, centred in the title's band of two
                lines' room; anywhere else the span draws nothing of its own (display: contents). Owner, 2026-12-09, round 3.) */}
            {title.includes("\n")
                ? <TileTitle className="section-tile-title-broken"><span className="section-tile-title-lines">{brokenLines(title).map((part, at) => <Fragment key={at}>{at > 0 && <br />}{drawnTitle(part)}</Fragment>)}</span></TileTitle>
                : <TileTitle>{icon && <SymbolMark src={icon} className="section-tile-title-icon" />}{mark ? <span className="section-tile-title-words">{drawnTitle(plainTitle(title))}</span> : symbol ? <span className="section-tile-title-named">{drawnTitle(plainTitle(title))}</span> : <span className="section-tile-title-lines">{drawnTitle(plainTitle(title))}</span>}{mark && <SymbolMark src={mark} className="section-tile-title-mark" />}{symbol && <SymbolMark src={symbol} className="section-tile-title-symbol" />}</TileTitle>}
            {empty && (
                <>
                    {/* (A tile that has the "+" box does not draw this glyph as well.) */}
                    {glyph && <span className="section-tile-empty" aria-hidden="true">+</span>}
                    <span className="section-tile-empty-note">No items yet</span>
                </>
            )}
            {!empty && items && items.length > 0 && <TileList items={items} alerts={alerts} marks={marks} />}
        </>
    );
}

/**
 * THE LONG TITLE'S SLIDE: a title cut by an ellipsis slides to the left under the pointer (over its tile) to show its whole name, and slides back when the pointer
 * leaves. The title keeps its box -- its size, its place and its rule do not change, only what the box shows (its scroll). It slides whatever the motion setting (it moves only under the pointer, and is the one way to read the cut name).
 */
export function useTitleSlide(ref: RefObject<HTMLElement | null>) {
    useEffect(() => {
        // (A numbered title slides its TEXT: the order number stays where it stands and the text goes behind it.)
        const node = ref.current?.querySelector<HTMLElement>(".section-tile-title-text") ?? ref.current;
        // (A title one types in -- a frame's name -- is its own host.)
        const host = node?.closest<HTMLElement>(".section-tile-slot") ?? node?.closest<HTMLElement>("button, .section-tile") ?? (node instanceof HTMLInputElement ? node : null);
        if (!node || !host || typeof requestAnimationFrame === "undefined") {
            return;
        }
        let frame = 0;
        // (While it slides the title shows its text to the very end: the ellipsis is off, and comes back when the title is home.)
        const slideTo = (target: number) => {
            cancelAnimationFrame(frame);
            const from = node.scrollLeft;
            const distance = Math.abs(target - from);
            if (distance < 1) {
                if (target === 0) {
                    node.style.textOverflow = "";
                }
                return;
            }
            // (About 100px a second, at least a third of a second and at most a second and a half; the way back is quicker.)
            const duration = Math.min(1500, Math.max(target === 0 ? 220 : 350, distance * (target === 0 ? 4 : 10)));
            const began = performance.now();
            const step = (now: number) => {
                const t = Math.min(1, (now - began) / duration);
                node.scrollLeft = from + (target - from) * (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
                if (t < 1) {
                    frame = requestAnimationFrame(step);
                } else if (target === 0) {
                    node.style.textOverflow = "";
                }
            };
            frame = requestAnimationFrame(step);
        };
        const enter = () => {
            // (A title being typed in stays where the cursor puts it.)
            if (node === document.activeElement) {
                return;
            }
            const room = node.scrollWidth - node.clientWidth;
            if (room > 1) {
                node.style.textOverflow = "clip";
                // (The distance is measured now, so a resize or a font change is always counted: the last letter ends at the title's right edge.)
                slideTo(Math.ceil(node.scrollWidth - node.clientWidth));
            }
        };
        const leave = () => {
            if (node !== document.activeElement) {
                slideTo(0);
            }
        };
        host.addEventListener("pointerenter", enter);
        host.addEventListener("pointerleave", leave);
        // (Left after typing, it goes home: the start of the name and its ellipsis.)
        const home = () => slideTo(0);
        node.addEventListener("blur", home);
        return () => {
            cancelAnimationFrame(frame);
            host.removeEventListener("pointerenter", enter);
            host.removeEventListener("pointerleave", leave);
            node.removeEventListener("blur", home);
            node.scrollLeft = 0;
            node.style.textOverflow = "";
        };
    }, [ref]);
}

/** What a title's measure depends on that a render can change without resizing its tile: its own words and the classes round it. */
function titleSignature(node: HTMLElement, tile: HTMLElement): string {
    return node.className + "|" + tile.className + "|" + (tile.closest(".section-tile-dialog")?.className ?? "") + "|" + node.innerHTML;
}

/**
 * A TILE'S TITLE (docs/11-ai/09-layout-rules.md, "Tile anatomy"): its last line stands on the line one third
 * down the square, so a long title grows upward. The room above that line holds three lines of the title
 * size at the usual tile; where a title does not fit it (a narrow tile, a long word), it drops to the small
 * size of the type scale -- that title only -- so its first line stays 12px or more from the square's top.
 */
export function TileTitle({ children, className }: { children: ReactNode; className?: string }) {
    const title = useRef<HTMLSpanElement | null>(null);
    useTitleSlide(title);
    // (MEASURED WHEN WHAT IT MEASURES CHANGES, NOT AT EVERY RENDER: a page renders again at every key typed in one of its cards, and every title measuring itself
    // then -- each measure a fresh layout of the page -- made typing and opening a dialog slow on a phone. It measures when it is drawn, when its own words or classes
    // change (`drawn`, below), when its tile changes size, when the type's font or a picture in it loads, and when the page's titles take one size.)
    const drawn = useRef<{ signature: string; apply: () => void } | null>(null);
    useLayoutEffect(() => {
        const node = title.current;
        const tile = node?.closest<HTMLElement>(".section-tile");
        // (Not before its first measure, which every title drawn together takes at once: measureTitlesSoon.)
        if (!node || !tile || !drawn.current || drawn.current.signature === "") {
            return;
        }
        if (titleSignature(node, tile) !== drawn.current.signature) {
            drawn.current.apply();
        }
    });
    useLayoutEffect(() => {
        const node = title.current;
        const tile = node?.closest<HTMLElement>(".section-tile");
        if (!node || !tile) {
            return;
        }
        // EVERY TITLE AT ONE PLACE (layout rules section 8, "Tile anatomy"): it wraps to three lines at most, growing upward; a longer one is cut with an ellipsis and its full text
        // is the tooltip. The list under it starts the same distance under the rule on every tile of a size.
        // (MEASURED ONCE FOR WHAT IT DEPENDS ON (owner, 2026-12-02 07:58 UTC+2: "the app is lagging; when opening a tile, many parts flicker"): a title's width and
        // its need of the small size depend on its words, its classes, its tile's width and the page's one title size. Measuring them clears the title's width and
        // style and sets them again -- a fresh layout of the page each time --, and a title was asked to measure up to six times as a dialog opened (drawn, two
        // frames later, the fonts, the page's titles taking one size, its tile resized), every time on the same inputs. Where they are the same as at the last
        // measure, the last answer stands and the title is not touched.)
        let measured: { key: string; needs: boolean } | null = null;
        // (The band alone, measured again where the title has moved -- titleMeasures --, or with the rest of the title, its list's lift written with it.)
        const drawBand = (writeLift?: () => void) => {
            // (THE TITLE'S BAND (owner, 2026-11-30 07:54 UTC+2, round 13: "add coloured bands on tiles and card title parts, from side to side, and for top till the
            // end of the title"; "The last change is a general change"): from the tile's top to the title's line, the tile's whole width -- 01-tiles-and-dialog.css.)
            {
                const tileBox = tile.getBoundingClientRect();
                const scale = tile.offsetHeight > 0 ? tileBox.height / tile.offsetHeight : 1;
                // (The band covers the title's words alone: a symbol under them stands on the tile's body -- owner, 2026-11-30 16:48 UTC+2, round 14, "The bands should cover only the titles".)
                const words = node.querySelector<HTMLElement>(":scope > .section-tile-title-named");
                const wordsBox = words && words.getClientRects().length > 0 ? words.getBoundingClientRect() : null;
                // (A DIALOG'S TILE WITH NO SYMBOL UNDER ITS WORDS: the band is the title's own box, two rows high in every tile of the dialog, the words centred in it
                // -- one band height, equal gaps over and under (owner, 2026-12-10: "Should have specific width to fit 2 rows, plus the top and down margins"); it
                // followed the words, a title of one row drawing a shorter band than one of two.)
                const mark = node.querySelector<HTMLElement>(":scope > .section-tile-title-symbol");
                const markShown = !!mark && mark.getBoundingClientRect().height > 0;
                const twoRows = !!words && !markShown && !tile.classList.contains("card-tile") && !!tile.closest(".section-tile-dialog:not([data-title-symbols])");
                const foot = wordsBox && !twoRows ? wordsBox.bottom + (parseFloat(getComputedStyle(node).paddingBottom) || 0) : node.getBoundingClientRect().bottom;
                // (Measured where the title stands of itself: the shift a row gives it (alignTitleRows) is taken off.)
                const shift = (parseFloat(tile.style.getPropertyValue("--tile-title-shift")) || 0) + (parseFloat(tile.style.getPropertyValue("--tile-title-push")) || 0);
                const own = Math.round((foot - tileBox.top) / (scale || 1) - shift);
                // (A TILE THAT IS ITS TITLE ALONE -- the Roadmap, Inventory, Completed: its band would be most of it -- stays one colour, no band and no line (owner,
                // 2026-11-30 20:31 UTC+2, round 15: "should have a single colour, without any dividing line. As they were before"). A bar, at least twice as wide as it is tall: a
                // square tile of a phone that shows its title alone keeps its band -- round 16, "the single line titles have no colour band!".)
                // (The Roadmap's diagram tile holds nothing but its title on every screen: it is one colour whatever its shape -- on an upright phone it stands beside
                // Start and End, less than twice as wide as tall, and its band covered two thirds of it over an empty strip; owner, 2026-12-01 18:58 UTC+2, round 23.)
                const alone = (tile.classList.contains("section-tile-diagram") || tile.offsetWidth >= 2 * tile.offsetHeight) && own * 2 >= tile.offsetHeight;
                // (Written once every title measuring with it has read: measureTitleAgain.)
                writeTitle(() => {
                    if (tile.dataset.ownBand !== String(own)) {
                        tile.dataset.ownBand = String(own);
                    }
                    writeLift?.();
                    if (tile.hasAttribute("data-title-alone") !== alone) {
                        tile.toggleAttribute("data-title-alone", alone);
                    }
                    writeIfChanged(tile, "--tile-title-band", own + shift + "px");
                    askTitleRows(tile.closest<HTMLElement>(".section-tiles"));
                });
            }

        };
        // (A TITLE THAT WRAPS IS AS WIDE AS ITS LONGEST LINE: the width it takes, read from its lines as they stand at the tile's width; none for a title of one line.)
        // (A dialog's title over its symbol stands across the tile, its words centred: never fitted to its widest line.)
        const overSymbol = () => !!node.querySelector(":scope > .section-tile-title-symbol") && !!tile.closest(".section-tile-dialog[data-symbol-layout]");
        const fittedWidth = (): string | null => {
            if (overSymbol()) {
                return null;
            }
            const range = document.createRange();
            // (A title with a symbol under it measures its words alone: TileFace's `mark`.)
            range.selectNodeContents(node.querySelector(".section-tile-title-words") ?? node);
            // (A line is every box that shares its height: the symbol before a title sits a little lower than its words, on the same line.)
            const lines: { top: number; bottom: number; left: number; right: number }[] = [];
            // (The symbol under the words is not a line of them: the rule runs under the words' width.)
            const mark = node.querySelector(".section-tile-title-mark")?.getBoundingClientRect();
            for (const rect of Array.from(range.getClientRects?.() ?? [])) {
                if (rect.width < 0.5 || (mark && rect.top >= mark.top - 0.5 && rect.bottom <= mark.bottom + 0.5)) {
                    continue;
                }
                const line = lines.find(other => rect.top < other.bottom && rect.bottom > other.top);
                if (line) {
                    Object.assign(line, { top: Math.min(line.top, rect.top), bottom: Math.max(line.bottom, rect.bottom), left: Math.min(line.left, rect.left), right: Math.max(line.right, rect.right) });
                } else {
                    lines.push({ top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right });
                }
            }
            if (lines.length > 1) {
                const style = getComputedStyle(node);
                const widest = Math.max(...lines.map(line => line.right - line.left));
                return Math.ceil(widest + (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)) + "px";
            }
            return null;
        };
        // (What the first measure reads, read with every title drawn at the same time: measureTitlesSoon.)
        let first: { width: string | null; shown: boolean; over: boolean } | null = null;
        const apply = () => {
            const slotNode = tile.closest<HTMLElement>(".section-tile-slot");
            const cardNode = node.closest(".section-tiles-quad") ? tile.closest<HTMLElement>(".conversation-card") : null;
            const key = [tile.clientWidth, tile.clientHeight > 0, node.className, tile.className, tile.closest(".section-tile-dialog")?.className ?? "", cardNode?.hasAttribute("data-titles-small") ?? "", node.innerHTML, slotNode?.querySelector(".section-tile-list")?.children.length ?? 0].join("|");
            const fresh = measured === null || measured.key !== key;
            // (A TITLE THAT WRAPS IS AS WIDE AS ITS LONGEST LINE (layout rules section 8, "Tile anatomy"; 2026-11-20): its rule then runs under its words, as a
            // title broken by hand does, never across the whole tile.)
            if (fresh) {
                tile.removeAttribute("data-title-small");
                slotNode?.removeAttribute("data-title-small");
            }
            const fitWidth = () => {
            // (Worked out with the other titles drawn at the same time, the first time: measureTitlesSoon.)
            // (The dialog may have taken its titles' symbols since, from a title measured before this one: then it stands across.)
            if (first) {
                node.style.width = overSymbol() ? "" : first.width ?? "";
                return;
            }
            node.style.width = "";
            const width = fittedWidth();
            if (width) {
                node.style.width = width;
            }
            };
            if (fresh) {
                fitWidth();
            }
            // (A MASTER TILE'S TITLE TOO LONG FOR THE ROOM ABOVE ITS LINE DROPS TO THE SMALL SIZE, THAT TITLE ONLY (layout rules section 8, "Tile anatomy": its first line at
            // least 12px from the square's top; 2026-11-20, "BREAK-EVEN & SUSTAINABILITY" at 1366 and 768): the tile and its slot take data-title-small, and it is measured again.)
            // (A WORD WIDER THAN THE TILE takes the small size too: a word is never cut at a letter ("RESOURCE / S"), now that the title keeps the window's size on
            // every tile -- the responsive layout approved, 2026-11-23 23:21 UTC+2, section 4.2. Laid out with its words whole, it runs past its own width.)
            const wordTooWide = (): boolean => {
                if (first) {
                    return first.over;
                }
                const width = node.style.width;
                node.style.width = "";
                node.style.overflowWrap = "normal";
                node.style.wordBreak = "normal";
                // (A Master Tile's words stand in their clamped span (.section-tile-title-lines, round 3), a dialog tile's beside its symbol in theirs
                // (.section-tile-title-named), which hide what runs past them: the span is measured too.)
                const lines = node.querySelector<HTMLElement>(":scope > :is(.section-tile-title-lines, .section-tile-title-named)");
                const over = node.scrollWidth > node.clientWidth + 1 || (!!lines && lines.scrollWidth > lines.clientWidth + 1);
                node.style.overflowWrap = "";
                node.style.wordBreak = "";
                node.style.width = width;
                return over;
            };
            // (A DIALOG TILE'S WORDS CUT AFTER THEIR TWO ROWS ("1. AI WORKFLOW...", "TRADE & HOSPITALIT..."; owner, 2026-12-10: "The title on the tiles (in dialogue
            // card) is not fully presented"): its clamped span hides a third row, so the title takes the small size too, every title of the dialog with it. A card
            // tile keeps its rule; read at the title's own size, before the small size is set.)
            const rowsCut = (): boolean => {
                if (tile.classList.contains("card-tile") || !tile.closest(".section-tile-dialog") || tile.hasAttribute("data-title-small")) {
                    return false;
                }
                const words = node.querySelector<HTMLElement>(":scope > :is(.section-tile-title-lines, .section-tile-title-named)");
                return !!words && words.scrollHeight > words.clientHeight + 2;
            };
            // (A DIALOG TILE'S FOUR LISTED ITEMS (owner, 2026-12-10: "In these tiles there is space for 4 listed items"; AI 9 s4, "Four listed items, beside the
            // '+'", and s8, a dialog's small tiles, "so four lines of the list fit above the tile's foot"): a tile listing four items or more whose fourth line does
            // not fit between its list's top and the tile's padding at the body size -- Social Media's in a 197px Channels & Journey tile, 95px for 104 -- takes
            // the small size, every tile of the dialog with it. Read at the body size, before the small size is set.)
            const listCut = (): boolean => {
                if (tile.classList.contains("card-tile") || !tile.closest(".section-tile-dialog") || tile.hasAttribute("data-title-small")) {
                    return false;
                }
                const list = (slotNode ?? tile).querySelector<HTMLElement>(".section-tile-list");
                if (!list || list.children.length < 4) {
                    return false;
                }
                const line = parseFloat(getComputedStyle(list).lineHeight) || 0;
                // (The list's room from the title's band -- 12px under it (AI 9 s8) -- to the tile's padding: the list itself may not stand there yet.)
                const room = tile.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(tile).paddingBottom) || 0) - tile.clientTop - node.getBoundingClientRect().bottom - 12 + DIALOG_LIST_INTO_PADDING;
                return line > 0 && room < 4 * line - 0.5;
            };
            // (A tile not shown -- another Segment's chapter, behind the carousel -- measures nothing and needs nothing: it never makes the page's titles small.)
            const shown = first ? first.shown : tile.getBoundingClientRect().width > 0;
            // (EVERY TILE TITLE ONE SIZE (owner, 2026-11-24 04:54 UTC+2: "All the tiles' titles should have the same size!"): a master tile's title keeps the size
            // and wraps onto its lines; only a word wider than the tile -- never cut at a letter -- takes the small size, and then every title of the page.)
            const quadTile = !!node.closest(".section-tiles-quad");
            // (The same on every page of a window: the longest word of the app's master tile titles, RELATIONSHIP (Customer's Relationship), measured in this title's
            // type against the tile's width -- where it would not stand whole, every master tile takes the small size, whatever its own words.)
            const longestTooWide = (): boolean => {
                const width = wordWidth(node, "Relationship");
                const style = getComputedStyle(tile);
                return width > tile.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0) + 0.5;
            };
            const needs = fresh || !measured
                ? shown && (quadTile ? wordTooWide() || longestTooWide() : node.getBoundingClientRect().top - tile.getBoundingClientRect().top < 12 + tile.clientTop || node.scrollHeight > node.clientHeight + 1 || wordTooWide() || rowsCut() || listCut())
                : measured.needs;
            first = null;
            // (ONE TITLE SIZE ON A PAGE (owner, 2026-11-24 03:14 UTC+2: "Be consistent, use only the same size and style for the text per titles"): where one master tile's
            // title needs the small size, every master tile's title of the page takes it; the others are told to measure again.)
            const quad = !!node.closest(".section-tiles-quad");
            const card = quad ? tile.closest<HTMLElement>(".conversation-card") : null;
            // (A DIALOG'S TILES THE SAME WAY (owner, 2026-12-10: "The title on the tiles (in dialogue card) is not fully presented"): a word wider than its tile --
            // "INFRASTRUCTURE" in a Resources tile 146 to 186px wide -- takes the small size, and every tile title of the dialog with it (one size in a dialog, walk
            // row "dialog-tile-titles-one-size"). A card tile -- a floating card's own tile, its title as typed -- keeps its rule (section 9, "Tile title").)
            const dialogNode = !quad && !tile.classList.contains("card-tile") ? tile.closest<HTMLElement>(".section-tile-dialog") : null;
            // (Its own need changed: the page's other titles measure again, so a need that has gone -- measured while the tiles were still taking their size -- never
            // keeps the page small.)
            if ((quad || dialogNode) && tile.hasAttribute("data-title-needs-small") !== needs) {
                tile.toggleAttribute("data-title-needs-small", needs);
                announceTitlesUnified();
            }
            const small = quad
                ? (card ? card.querySelector(".section-tiles-quad .section-tile[data-title-needs-small]") !== null : needs)
                : !!dialogNode && dialogNode.querySelector(".section-tile:not(.card-tile)[data-title-needs-small]") !== null;
            if (small && (fresh || !tile.hasAttribute("data-title-small"))) {
                tile.setAttribute("data-title-small", "");
                slotNode?.setAttribute("data-title-small", "");
                fitWidth();
            } else if (!small && !fresh && tile.hasAttribute("data-title-small")) {
                tile.removeAttribute("data-title-small");
                slotNode?.removeAttribute("data-title-small");
                fitWidth();
            }
            // (A dialog tile's word still wider than its tile at the small size breaks inside the square, at the end of its row (AI 9 s8, "Tile anatomy"), so the title
            // keeps its two rows whole: "DIGITAL INFRA / STRUCTURE" in a 146px tile at 1366 x 768, never "INFRASTRUCT..." under an ellipsis.)
            if (dialogNode) {
                const breaks = small && wordTooWide();
                if (tile.hasAttribute("data-title-breaks") !== breaks) {
                    tile.toggleAttribute("data-title-breaks", breaks);
                }
                // (A TITLE OF WORDS STILL MORE THAN TWO ROWS AT THE SMALL SIZE ("TRADE & / HOSPITALITY / GROWTH" in a 185px tile at 1440 x 900; owner, 2026-12-10:
                // "The title on the tiles (in dialogue card) is not fully presented"): a third row makes the band that much taller, as a Master Tile's (AI 9 s8,
                // "Tile anatomy"), every band of the dialog with it -- one height (01-tiles-and-dialog.css). Read from the words' whole height, whatever rows show.)
                const words = node.querySelector<HTMLElement>(":scope > :is(.section-tile-title-lines, .section-tile-title-named)");
                const wordsLine = words ? parseFloat(getComputedStyle(words).lineHeight) || 0 : 0;
                const three = small && !tile.classList.contains("card-tile") && !!words && wordsLine > 0 && words.scrollHeight > 2 * wordsLine + 2;
                if (tile.hasAttribute("data-title-three") !== three) {
                    tile.toggleAttribute("data-title-three", three);
                    announceTitlesUnified();
                }
            }
            // (The key read after the size is settled: the next measure on the same inputs finds it.)
            measured = { key: [tile.clientWidth, tile.clientHeight > 0, node.className, tile.className, tile.closest(".section-tile-dialog")?.className ?? "", cardNode?.hasAttribute("data-titles-small") ?? "", node.innerHTML, slotNode?.querySelector(".section-tile-list")?.children.length ?? 0].join("|"), needs };
            if (card && card.hasAttribute("data-titles-small") !== small) {
                card.toggleAttribute("data-titles-small", small);
                announceTitlesUnified();
            }
            // (ONE TITLE SIZE ON A PAGE (owner, 2026-11-24 03:14 UTC+2: "Be consistent, use only the same size and style for the text per titles"): where one master tile's
            // title takes the small size, every master tile's title of the page does (the page's data-titles-small, 01-tiles-and-dialog.css); the others are told to
            // measure again.)

            // The distance from the title's rule to the foot of the title's row: the list under it comes up by that (or goes down, a title of two lines).
            const row = parseFloat(getComputedStyle(tile).gridTemplateRows.split(" ")[0]) || 0;
            const standing = String(row > 0 ? Math.round((row - (node.offsetTop + node.offsetHeight + tile.clientTop)) * 10) / 10 : parseFloat(getComputedStyle(node).marginBottom) || 0) + "px";
            // The list stands exactly one gap (12px) under the rule: what the layout leaves over is taken off (not while the tile is scaled by the pointer).
            // (WORKED OUT FIRST, WRITTEN ONCE (owner, 2026-12-02 07:58 UTC+2, "many parts flicker"): the list moves up by the lift, pixel for pixel, so where it would
            // stand under the standing lift is read from where it stands under the present one; the tile and its slot take the one value, and only where it changes.)
            const slot = tile.closest<HTMLElement>(".section-tile-slot");
            const list = slot?.querySelector<HTMLElement>(".section-tile-list");
            const box = tile.getBoundingClientRect();
            let lift = standing;
            if (slot && list && Math.abs(box.height - tile.offsetHeight) < 0.5) {
                const present = parseFloat(getComputedStyle(list).getPropertyValue("--tile-lift")) || 0;
                // (Less the list's own centring in its room: TileList's --list-centre.)
                const extra = list.getBoundingClientRect().top + present - parseFloat(standing) - node.getBoundingClientRect().bottom - 12 - (parseFloat(list.style.getPropertyValue("--list-centre")) || 0);
                if (Math.abs(extra) > 0.2 && Math.abs(extra) < 6) {
                    lift = String(Math.round((parseFloat(standing) + extra) * 10) / 10) + "px";
                }
            }
            // (Written after the band is read, below: the lift moves the list alone, and a value written before a read makes the browser lay the page out again.)
            const writeLift = () => {
                for (const target of [tile, slot]) {
                    if (target && target.style.getPropertyValue("--tile-lift") !== lift) {
                        target.style.setProperty("--tile-lift", lift);
                    }
                }
            };
            // (A DIALOG'S TITLES AS THEIR SYMBOLS WHERE THEY DO NOT FIT (owner, 2026-11-24 10:12 UTC+2, the Resources dialog at 1366 x 640: "the used could read only 4
            // letters. Here, place 2 columns, instead of 3, and also replace their titles with their symbols and add tooltips"): a title with a symbol measures its
            // words against a third of the dialog's grid -- three across --; where one does not fit, the dialog takes two across and every such title shows its
            // symbol, its name in the tooltip.)
            const named = node.querySelector<HTMLElement>(":scope > .section-tile-title-named");
            const dialog = named ? tile.closest<HTMLElement>(".section-tile-dialog") : null;
            if (named && dialog) {
                const width = named.getBoundingClientRect().width;
                if (width > 0) {
                    node.setAttribute("data-words-width", String(Math.ceil(width)));
                }
                // (The grid the tiles stand in, its width the dialog's whichever the number across.)
                const box = tile.closest<HTMLElement>(".section-tiles");
                const style = getComputedStyle(tile);
                const three = box && box.clientWidth > 0 ? (box.clientWidth - 2 * 12) / 3 - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0) : Infinity;
                // (WHERE A DIALOG'S TILES ARE TOO SMALL FOR TEXT (owner, 2026-11-25: "When in a dialogue card, the tiles are too small to use text, so we place symbols,
                // keep 3 tiles per row"): a tile under 180px a side (a tablet in portrait three across), beside a phone's; a larger tile keeps its cut title sliding under the pointer.)
                // (And on every touch screen, whatever the tile's size (owner, 2026-11-26 17:04 UTC+2, the touch proposal): a cut title slides only under a pointer,
                // so a finger reads its whole title, over its symbol.)
                // (Since the owner's go of 2026-12-09 15:11 UTC+2 (a tablet held sideways is a laptop; the pointer changes behaviour only): the tile's size and the
                // phone decide, not the input; a tablet's larger tile keeps its cut title as a laptop's, sliding under a pointer.)
                const small = isPhone() || (typeof window.matchMedia === "function" && window.matchMedia("(min-width: 601px)").matches && tile.getBoundingClientRect().width < 180);
                const cut = small && parseFloat(node.getAttribute("data-words-width") ?? "0") > three + 0.5;
                if (tile.hasAttribute("data-title-cut") !== cut) {
                    tile.toggleAttribute("data-title-cut", cut);
                }
                const symbols = dialog.querySelector(".section-tile[data-title-cut]") !== null;
                if (dialog.hasAttribute("data-title-symbols") !== symbols) {
                    dialog.toggleAttribute("data-title-symbols", symbols);
                    announceTitlesUnified();
                }
                // (A SYMBOL WITH ITS TITLE, OR ALONE (owner, 2026-11-26 16:02 UTC+2, on the dialog tile prototypes: "If a tile has: An add button, icon, and title,
                // then the title should be above the icon. The icon should be centered and have a side (horizontal gap 12px with the add button. If there is only an
                // Icon and an add button, then place the icon in the middle of the tile"): the symbol centred across, at one size, 48px (Material's display size for a
                // symbol; the touch proposal, owner, 2026-11-26 17:04 UTC+2), and 12px clear of the "+" beside it; where a tile leaves it under 44px, the symbol stands
                // alone, its name in the tooltip.)
                let layout: "named" | "alone" | null = null;
                if (symbols) {
                    const plus = tile.parentElement?.querySelector<HTMLElement>(":scope > .section-tile-plus");
                    const side = tile.getBoundingClientRect().width;
                    if (plus && side > 0) {
                        const outer = tile.getBoundingClientRect();
                        const box = plus.getBoundingClientRect();
                        const proper = 48;
                        const across = side - 2 * (outer.right - box.left + 12);
                        layout = across >= 44 ? "named" : "alone";
                        // (Alone: in the middle across, and down in the room above the "+", 12px clear of it: the tile's true middle would meet the "+".)
                        const above = box.top - outer.top - 2 * 12;
                        const size = Math.floor(layout === "named" ? Math.min(proper, across) : Math.min(proper, above));
                        writeIfChanged(dialog, "--title-symbol-size", String(size) + "px");
                        writeIfChanged(dialog, "--title-symbol-room", String(Math.floor(box.top - outer.top - 12)) + "px");
                    }
                }
                if (dialog.getAttribute("data-symbol-layout") !== layout) {
                    if (layout) {
                        dialog.setAttribute("data-symbol-layout", layout);
                    } else {
                        dialog.removeAttribute("data-symbol-layout");
                    }
                }
                if (layout === "alone") {
                    if (tile.getAttribute("data-tip") !== (named.textContent ?? "")) {
                        tile.setAttribute("data-tip", named.textContent ?? "");
                    }
                    tile.setAttribute("data-tip-named", "");
                } else {
                    tile.removeAttribute("data-tip");
                    tile.removeAttribute("data-tip-named");
                }
            }
            drawBand(writeLift);

            // (A title with a forced break says itself on one line: a space where its lines meet.)
            const said = [...node.childNodes].map(part => part.nodeName === "BR" ? " " : part.textContent ?? "").join("");
            if (node.title !== said) {
                node.title = said;
            }
            if (drawn.current) {
                drawn.current.signature = titleSignature(node, tile);
            }
        };
        drawn.current = { signature: "", apply };
        const bandAgain = () => drawBand();
        titleMeasures.set(tile, bandAgain);
        // (Measured first with every title drawn at the same time, before the page is shown: measureTitlesSoon.)
        let live = true;
        const unaskedFirst = measureTitleSoon({
            clear: () => {
                tile.removeAttribute("data-title-small");
                tile.closest<HTMLElement>(".section-tile-slot")?.removeAttribute("data-title-small");
                node.style.width = "";
            },
            read: () => {
                first = { width: fittedWidth(), shown: tile.getBoundingClientRect().width > 0, over: false };
            },
            loosen: () => {
                node.style.overflowWrap = "normal";
                node.style.wordBreak = "normal";
            },
            readOver: () => {
                if (first) {
                    // (And its clamped span of words, which hides what runs past it: wordTooWide.)
                    const lines = node.querySelector<HTMLElement>(":scope > :is(.section-tile-title-lines, .section-tile-title-named)");
                    first.over = node.scrollWidth > node.clientWidth + 1 || (!!lines && lines.scrollWidth > lines.clientWidth + 1);
                }
            },
            restore: () => {
                node.style.overflowWrap = "";
                node.style.wordBreak = "";
                if (first?.width) {
                    node.style.width = first.width;
                }
            },
            apply: () => {
                if (live) {
                    apply();
                }
                first = null;
            }
        });
        // (And once more when the page has settled -- its lists centred and lined up a frame later --, so the lift is measured on the layout that stays: the dev
        // server and the built app, which finish loading at different moments, end on one value (owner, 2026-11-30: "update between the server dev and built app").)
        let settle = 0;
        settle = window.requestAnimationFrame(() => { settle = window.requestAnimationFrame(apply); });
        // (A symbol in the title takes its height when its picture has loaded: measured again then, so the list stands under it.)
        const pictures = Array.from(node.querySelectorAll("img")).filter(picture => !picture.complete);
        pictures.forEach(picture => picture.addEventListener("load", apply));
        // (And when the type's own font has loaded: its words are wider than the fallback's and may take a line more.)
        // (Every title of the page together: measureTitleAgain.)
        const unasked = measureTitleAgain(() => { if (live) apply(); });
        document.fonts?.addEventListener?.("loadingdone", apply);
        window.addEventListener("tile-titles-unified", apply);
        const forget = () => {
            live = false;
            unasked();
            unaskedFirst();
            if (titleMeasures.get(tile) === bandAgain) {
                titleMeasures.delete(tile);
            }
            window.cancelAnimationFrame(settle);
            drawn.current = null;
            window.removeEventListener("tile-titles-unified", apply);
            pictures.forEach(picture => picture.removeEventListener("load", apply));
            document.fonts?.removeEventListener?.("loadingdone", apply);
        };
        if (typeof ResizeObserver === "undefined") {
            return forget;
        }
        const observer = new ResizeObserver(apply);
        observer.observe(tile);
        return () => {
            forget();
            observer.disconnect();
        };
    }, []);
    const numbered = typeof children === "string" ? /^(\d+\.)\s([\s\S]*)$/.exec(children) : null;
    return (
        <span ref={title} className={"section-tile-title" + (className ? " " + className : "")}>
            {numbered ? <><span className="section-tile-title-number">{numbered[1] + " "}</span><span className="section-tile-title-text">{numbered[2]}</span></> : children}
        </span>
    );
}

/**
 * WHAT A SECTION INCLUDES, under its tile's title (docs/11-ai/09-layout-rules.md, "Tile anatomy"): a
 * bulleted list in small muted text, one line per item cut by an ellipsis; it holds every item and scrolls
 * (a thin themed scrollbar) where they are more than the room under the title. On a page tile the items that lead
 * somewhere are real controls (`links`: a button each, underlined under the pointer and the focus, opening
 * that card alone or the section on that subcategory); the list of a tile
 * without links is decoration -- it says again what the tile's accessible name says -- and hidden from
 * assistive technology.
 */
/**
 * ONE ALIGNMENT FOR THE LISTS OF A GRID OF TILES (owner, 2026-11-20 21:01 UTC+2: "the listed items are not centered aligned, or at least they do not follow the
 * same alignment"; layout rules section 8, "Tile anatomy"): each list is a block centred under its title; the lists of one DIALOG grid (never a page's master tiles)
 * share ONE width, the longest item of any of them (scrolled-away items too), so their bullets or names start at one point in every tile (owner, 21:31).
 * Text (plain or centred lines, a column page's text) and two-column lists keep their own width. Each TileList asks for its grid; one pass a frame.
 */
/**
 * THE TITLES OF A ROW END ON ONE LINE (owner, 2026-11-30 16:37 UTC+2, round 14: "On tiles, use the same width, and align the titles to the lower row"): in each row
 * of a grid of tiles, a shorter title moves down so that every title's last line, and the band's foot, stand where the longest title's do
 * (--tile-title-shift on the title; one band height, --tile-title-band, for the row).
 */
const rowsToAlign = new Set<HTMLElement>();
let rowsFrame = 0;
function alignTitleRows(grid: HTMLElement) {
    const shownTiles = [...grid.querySelectorAll<HTMLElement>(":scope > .section-tile-slot > .section-tile")].filter(tile => tile.dataset.ownBand !== undefined && tile.getClientRects().length > 0);
    // (A TITLE ON THE TILE'S MIDDLE STANDS OUT OF ITS ROW (owner, 2026-12-02, "check if there is further space for improvement"): its band reaches down to where
    // the title stands, the middle, so the row read it as a title of two lines more and pushed its neighbours' titles and lists down by as much; a pushed list
    // lost its room and showed its title alone, and its neighbour then came back to the top -- the Registrations & Expenses dialog on a phone did this without end.
    // Such a title keeps its own band, unshifted and unpushed.)
    const centred = (tile: HTMLElement) => (tile.parentElement as HTMLElement).matches("[data-list-no-room], [data-title-alone]");
    for (const tile of shownTiles.filter(centred)) {
        if ((parseFloat(tile.style.getPropertyValue("--tile-title-push")) || 0) !== 0) {
            announceTitlesUnified();
        }
        writeIfChanged(tile, "--tile-title-shift", "0px");
        writeIfChanged(tile, "--tile-title-push", "0px");
        writeIfChanged(tile, "--tile-title-band", (Number(tile.dataset.ownBand) || 0) + "px");
    }
    const tiles = shownTiles.filter(tile => !centred(tile));
    const rows = new Map<number, HTMLElement[]>();
    for (const tile of tiles) {
        const top = Math.round((tile.parentElement as HTMLElement).offsetTop / 4);
        rows.set(top, [...(rows.get(top) ?? []), tile]);
    }
    // (Only a row of titles alone -- the phone's tiles, a dialog's small ones: a title over a list keeps its place, its list starting 12px under its line; the
    // layout check, round 14.)
    // (Anything drawn under the title -- a list, swatches, symbols, pictures; not the "+" -- keeps the title in its place: round 16, the Colours title stood on its
    // swatches.)
    // (Where the first thing under a tile's title stands, from the tile's top -- Infinity where nothing does.)
    const contentTop = (tile: HTMLElement) => {
        const title = tile.querySelector<HTMLElement>(":scope > .section-tile-title");
        const foot = title ? title.getBoundingClientRect().bottom : tile.getBoundingClientRect().top;
        const scale = tile.offsetHeight > 0 ? tile.getBoundingClientRect().height / tile.offsetHeight : 1;
        // (The cheapest questions first -- a part with parts of its own, inside the title, not drawn, above the title's foot --, its style asked last, of what is left:
        // the same parts, read in a fraction of the time -- owner, 2026-12-03, "Tapping and working on the inventory, seem to lag".)
        const tops = [...(tile.parentElement as HTMLElement).querySelectorAll<HTMLElement>("*")].filter(part => {
            if (part.children.length > 0 || part.closest(".section-tile-title, .plus-box, .section-tile-add") || part.getClientRects().length === 0) {
                return false;
            }
            const box = part.getBoundingClientRect();
            return box.width > 0 && box.height > 0 && box.top >= foot - 1 && getComputedStyle(part).visibility !== "hidden";
        // (Less the push already given, which moved the list down with the title: measured where it stands unpushed, a pass never reads its own push as room and
        // swaps to the moved title over an unmoved list -- the layout check at 1920 wide, the Identity page's tiles, round 24.)
        }).map(part => (part.getBoundingClientRect().top - tile.getBoundingClientRect().top) / (scale || 1) - (parseFloat(tile.style.getPropertyValue("--tile-title-push")) || 0));
        return tops.length > 0 ? Math.min(...tops) : Infinity;
    };
    // (EVERY ROW READ, THEN EVERY ROW WRITTEN (owner, 2026-12-03, the Inventory's lag): a row's writes move nothing in another row, and a write before the next
    // row's reads made the browser lay the page out again for each row.)
    const writes: (() => void)[] = [];
    for (const row of rows.values()) {
        // (A row's titles end on one line, and its bands with them, wherever that leaves the content under every title its 12px (owner, 2026-12-01 18:58 UTC+2,
        // round 23, "Check also the other tiles": a one-line Theme's band stood shorter than its two-line neighbour's over lists on one line). Where a longer band
        // would come nearer a list than 12px, each title keeps its own place (round 14).)
        const highest = Math.max(...row.map(tile => Number(tile.dataset.ownBand) || 0));
        const shift = (tile: HTMLElement) => highest - (Number(tile.dataset.ownBand) || 0);
        // (A tile whose list is not drawn yet counts as having one: the row aligns only where every tile's content is measured and clear of the longer band, or where no tile has any.)
        const tops = row.map(contentTop);
        const aligned = tops.every(top => top === Infinity) || tops.every(top => Number.isFinite(top) && top >= highest + 12);
        // (Where a list follows each title, a shorter title is pushed down in the tile's flow and its list with it, so the row's bands are one height and every
        // list keeps its 12px under its band (owner, 2026-12-01 21:42 UTC+2, round 24: "Make sure the bands and gaps are the same across all tiles"; a one-line
        // supplier's band stood shorter than its two-line neighbour's).)
        const pushed = !aligned && tops.every(top => Number.isFinite(top));
        writes.push(() => row.forEach(tile => {
            // (A push moves the title's foot, from which the list's lift is measured: where it changes, the titles measure again, so a list never keeps the lift of
            // the row before -- the layout check, a page opened at 1280 then drawn at 1920, Revenue Streams' list 1px under its band; round 24.)
            const push = (pushed ? shift(tile) : 0) + "px";
            if (tile.style.getPropertyValue("--tile-title-push") !== push) {
                announceTitlesUnified();
            }
            writeIfChanged(tile, "--tile-title-shift", (aligned ? shift(tile) : 0) + "px");
            writeIfChanged(tile, "--tile-title-push", push);
            writeIfChanged(tile, "--tile-title-band", (aligned || pushed ? highest : Number(tile.dataset.ownBand) || 0) + "px");
        }));
    }
    writes.forEach(write => write());
}
function askTitleRows(grid: HTMLElement | null | undefined) {
    if (!grid || typeof window === "undefined") {
        return;
    }
    rowsToAlign.add(grid);
    if (rowsFrame === 0) {
        rowsFrame = window.requestAnimationFrame(() => {
            rowsFrame = 0;
            const grids = [...rowsToAlign];
            rowsToAlign.clear();
            grids.filter(each => each.isConnected).forEach(alignTitleRows);
        });
    }
}

const gridsToAlign = new Set<HTMLElement>();
let alignFrame = 0;
function alignGridLists(grid: HTMLElement) {
    const lists = Array.from(grid.querySelectorAll<HTMLElement>(":scope > * .section-tile-list")).filter(list =>
        list.children.length > 0
        && !list.classList.contains("section-tile-list-pairs")
        && !list.querySelector(".section-tile-list-plain, .section-tile-list-centre")
        && (!list.closest(".column-tiles-page") || list.querySelector(".section-tile-list-bullet, .section-tile-divider") !== null));
    grid.style.removeProperty("--tile-list-width");
    grid.querySelectorAll(".section-tile-list[data-shared-width]").forEach(list => list.removeAttribute("data-shared-width"));
    const widest = Math.max(0, ...lists.map(list => list.getBoundingClientRect().width));
    if (lists.length > 1 && widest > 0) {
        grid.style.setProperty("--tile-list-width", Math.ceil(widest) + "px");
        lists.forEach(list => list.setAttribute("data-shared-width", ""));
    }
}
function askToAlign(grid: HTMLElement | null | undefined) {
    if (!grid || typeof window === "undefined") {
        return;
    }
    gridsToAlign.add(grid);
    if (alignFrame === 0) {
        alignFrame = window.requestAnimationFrame(() => {
            alignFrame = 0;
            const grids = [...gridsToAlign];
            gridsToAlign.clear();
            grids.filter(each => each.isConnected).forEach(alignGridLists);
        });
    }
}
if (typeof window !== "undefined") {
    // (A new window width changes the tiles' side and the type: every grid on screen lines up again.)
    window.addEventListener("resize", () => document.querySelectorAll<HTMLElement>(".section-tile-dialog :is(.section-tile-slot, .card-tile-slot)").forEach(slot => askToAlign(slot.parentElement)));
}

/**
 * THE TILE'S CONTENT ON ITS MIDLINE (owner, 2026-11-24 03:14 and 04:24 UTC+2: "place the tile's content ... in the centre of the Tile"; "The blue lines are the mid
 * points"): how far down a list (or a grid of symbols) of this height moves so its middle stands on its tile's middle -- the same line on every tile of a row,
 * whatever its title's lines --, held inside its room (from 12px under the title's rule to the room's foot).
 */
function centresOnMidline(node: HTMLElement): boolean {
    // (Every tile's list -- a page's, a dialog's, the Capabilities' -- but a System's on its Capability's page, whose kind and list stand together: workspace.css.)
    // (Owner, 2026-11-24 04:28 UTC+2: "Check where it is possible and give them space".)
    return node.closest(".capability-system-body") === null;
}

function onMidline(node: HTMLElement, height: number, room: number): number {
    const tile = node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile");
    if (!tile) {
        return 0;
    }
    const box = tile.getBoundingClientRect();
    const top = node.getBoundingClientRect().top;
    const wanted = (box.top + box.bottom) / 2 - height / 2 - top;
    return Math.floor(Math.max(0, Math.min(wanted, room - height)));
}

export function TileList({
    items: given, links: givenLinks, alerts: givenAlerts, marks: givenMarks, onLink, onPlain
}: {
    items: readonly string[];
    /** For each line, how it is drawn: faded (empty), teal (the Channel), a second teal bullet (it holds a channel's cards). */
    marks?: readonly (ItemMark | undefined)[];
    links?: readonly (TileLink | undefined)[];
    /** For each line, what an incomplete card behind it lacks (the line is then red, flashing). */
    alerts?: readonly (readonly string[] | undefined)[];
    title?: string;
    onLink?: (link: TileLink, from: HTMLElement, pointer: boolean) => void;
    /** A press on a list that has no links (text): what it does. */
    onPlain?: (event: ReactMouseEvent<HTMLUListElement>) => void;
}) {
    // ONE FACE FOR EVERY TILE (owner, 2026-11-18 22:56 UTC+2: "fix the listed items on the financial tiles, to follow the other tiles"): a list of names and figures
    // stands in two columns while every figure is one word (a count, a sum, a percent: Channels & Journey, Costs); where a figure has words ("10 a month", "£11,204 a
    // month", "Jun 2027"), each name has its figure under it in bold and a line between one and the next, as Sales Forecast's -- the same on every page.
    const figureWords = (item: string) => {
        const figure = item.includes("\u0001") ? item.split("\u0001")[1] : "";
        return /^\*\*[^*]*[ \u00a0][^*]*\*\*$/.test(figure);
    };
    const stacking = given.some(figureWords);
    const items: string[] = [];
    const links: (TileLink | undefined)[] = [];
    const alerts: (readonly string[] | undefined)[] = [];
    const marks: (ItemMark | undefined)[] = [];
    given.forEach((item, at) => {
        if (stacking && item.includes("\u0001")) {
            if (items.length > 0 && items[items.length - 1] !== TILE_DIVIDER) {
                items.push(TILE_DIVIDER);
                links.push(undefined);
                alerts.push(undefined);
                marks.push(undefined);
            }
            const [name, figure] = item.split("\u0001");
            items.push(name + (figure ? "\n" + figure : ""));
        } else {
            items.push(item);
        }
        links.push(givenLinks?.[at]);
        alerts.push(givenAlerts?.[at]);
        marks.push(givenMarks?.[at]);
    });
    const list = useRef<HTMLUListElement | null>(null);
    // (Its grid's lists share one width: see askToAlign.)
    useLayoutEffect(() => {
        // (Only in a DIALOG's grid: a page's master tiles keep each list centred on the tile's centre line at its own width; owner, 2026-11-20 21:28 and 21:32 UTC+2.)
        const slot = list.current?.closest<HTMLElement>(".section-tile-slot, .card-tile-slot");
        if (slot?.closest(".section-tile-dialog")) {
            askToAlign(slot.parentElement);
        }
    });
    // The list holds EVERY item and scrolls when they do not all fit under the title (and above the "+" box): a thin themed scrollbar, the wheel scrolls it
    // (not the card behind, until its end), the keyboard walks the links and scrolls them into view. Marked while it scrolls (its layer then takes the wheel).
    const [scrolls, setScrolls] = useState(false);
    // (Measured when what it draws changes -- its lines, their marks and alerts, which are links --, never at every render of its page: TileTitle's `drawn`.)
    const drawnKey = JSON.stringify([items, marks, alerts, onLink && links ? links.map(link => !link ? 0 : "card" in link ? "c" + link.card : "box" in link ? "b" + link.box : 1) : null]);
    useLayoutEffect(() => {
        const node = list.current;
        if (!node) {
            return;
        }
        // HEIGHT DECIDES, NOT LENGTH: on a page tile the list is as tall as the whole items that fit in the room under the title (the layer's second row, less the
        // list's own top margin): it ends at the foot of the last item that fits entirely, so no line is ever cut in half; the rest scrolls.
        const layer = node.parentElement?.classList.contains("section-tile-links-layer") ? node.parentElement : null;
        // (A TITLE ALONE HAS ITS RULE ON THE TILE'S MIDDLE (owner, 2026-11-24 10:12 UTC+2: "When the master tiles have only their titles ..., make sure the title's
        // underline pass through the middle of the tile").)
        const titleOnMiddle = (slot: HTMLElement | null = node.closest<HTMLElement>(".section-tile-slot")) => {
            const tile = slot?.querySelector<HTMLElement>(".section-tile");
            const title = tile?.querySelector<HTMLElement>(".section-tile-title");
            if (!slot || !tile || !title) {
                return;
            }
            // (Measured where it stands, less the offset it already has -- the title's translate --, and written only where it changes: clearing it to measure
            // drew every title-alone tile of the screen twice each time a tile of it measured; owner, 2026-12-02 07:58 UTC+2, "when opening a tile, many parts
            // flicker".)
            const box = tile.getBoundingClientRect();
            const placed = getComputedStyle(title).translate;
            const by = placed && placed !== "none" ? parseFloat(placed.split(" ")[1] ?? "0") || 0 : 0;
            const seen = title.getBoundingClientRect();
            const words = { top: seen.top - by, bottom: seen.bottom - by };
            // (An Inventory or Completed rectangle has no rule: its words stand on the middle.)
            const line = slot.closest(".section-tiles-completed") ? (words.top + words.bottom) / 2 : words.bottom;
            // (NEVER ABOVE THE TILE'S TOP (owner, 2026-11-27 14:07 UTC+2, a phone turned sideways: "Check the tiles'layout"): a title taller than half the tile -- a
            // Capability's name on two lines with its symbol, in a 131px tile -- stood half above it; its top stays 12px inside the tile, its rule as near the middle as
            // that leaves.)
            const centre = Math.round(Math.max((box.top + box.bottom) / 2 - line, box.top + 12 - words.top)) + "px";
            if (slot.style.getPropertyValue("--title-centre") !== centre) {
                slot.style.setProperty("--title-centre", centre);
                // (The title moved: its band follows it at once -- titleMeasures.)
                measureTitleIn(slot);
            }
        };
        // (ONE RULE FOR EVERY TILE OF A SCREEN (owner, 2026-11-24 10:12 UTC+2: "cannot have in the same screen size, some cells only with their titles, others with a
        // few symbols, and other with names. The rule should cover them all"): a tile short of room -- its title alone, or a grid of symbols missing rows -- says so,
        // and where one tile of the page (or of the dialog) is short, every tile there shows its title alone.)
        const scopeOfList = (list: Element) => list.closest(".section-tile-dialog, .conversation-card, .capability-tiles");
        const oneRule = () => {
            // (The Inventory and Completed rectangles are buttons of the page, not its master tiles: they keep their own look.)
            if (!layer || !centresOnMidline(node) || node.closest(".section-tiles-completed")) {
                return;
            }
            const short = noRoom || (node.hasAttribute("data-symbols") && Number(node.getAttribute("data-symbol-rows") ?? "3") < 3);
            if (node.hasAttribute("data-room-short") !== short) {
                node.toggleAttribute("data-room-short", short);
                scopeChanged();
                announceTitlesUnified();
            }
            const scope = scopeOfList(node);
            const any = !!scope && Array.from(scope.querySelectorAll<HTMLElement>(".section-tile-list[data-room-short]"))
                .some(other => scopeOfList(other) === scope && (other.closest(".section-tile-slot")?.getClientRects().length ?? 0) > 0);
            // (AN EMPTY TILE OF THE SAME SCREEN TOO (owner, 2026-11-25 15:51 UTC+2, the phone's Resources dialog: Vehicles' title at the top, its neighbours' on the
            // middle): a tile with no list follows its neighbours, its title on the middle where theirs are, at the top where theirs are.)
            if (scope) {
                for (const slot of Array.from(scope.querySelectorAll<HTMLElement>(".section-tile-slot"))) {
                    if (slot.querySelector(".section-tile-list") || scopeOfList(slot) !== scope) {
                        continue;
                    }
                    slot.toggleAttribute("data-title-alone", any);
                    if (any) {
                        titleOnMiddle(slot);
                    } else {
                        slot.style.removeProperty("--title-centre");
                    }
                }
            }
            if (any) {
                noRoom = true;
                node.removeAttribute("data-symbols");
                node.style.removeProperty("translate");
                node.style.removeProperty("--list-centre");
                node.style.removeProperty("--list-air");
                titleOnMiddle();
            }
        };
        // (DECIDED FIRST, MARKED ONCE (owner, 2026-12-02 10:15 UTC+2, "Check how it could be optimised the best!"): a list with no room was unmarked to measure and
        // marked again, and the stylesheet asks which tiles hold such a list (`:has(... [data-no-room])`): each time, the browser checked every tile and the page
        // up to its body, and restyled the whole page -- twenty times as Resources opened on a phone. The mark only hides the list, its size unchanged, so the
        // list is measured with it as it stands; whether it has room is decided, and the mark changed only where the answer did.)
        let noRoom = false;
        const snap = () => {
            noRoom = false;
            snapOwn();
            oneRule();
            if (node.hasAttribute("data-no-room") !== noRoom) {
                node.toggleAttribute("data-no-room", noRoom);
                scopeChanged();
            }
            const slot = layer ? node.closest<HTMLElement>(".section-tile-slot") : null;
            if (slot && slot.hasAttribute("data-list-no-room") !== noRoom) {
                slot.toggleAttribute("data-list-no-room", noRoom);
                measureTitleIn(slot);
            }
            if (slot && !noRoom && slot.style.getPropertyValue("--title-centre") !== "") {
                slot.style.removeProperty("--title-centre");
            }
        };
        // (A LINE BESIDE THE "+" ENDS 12PX CLEAR OF IT (owner, 2026-12-09, item 12: "Check the in-tile blocks. The + button intersects with them"; owner,
        // 2026-11-24 01:59 UTC+2, the symbols' "+" clearance): the line is cut by its ellipsis 12px before the "+" box, in every tile with a "+", a card tile's
        // in a dialog too.)
        const clearPlus = (plusBox: HTMLElement | null, room: number) => {
            (Array.from(node.children) as HTMLElement[]).forEach(item => item.style.removeProperty("padding-right"));
            if (!plusBox) {
                return;
            }
            const box = plusBox.getBoundingClientRect();
            const top = node.getBoundingClientRect().top;
            // (A list as wide as its words grows with a line's padding, up to its room, and so moves the end of every line beside the "+", the ones cut before it
            // too: every line is read again, and its padding grows by what is still over, until no line is over (nightly layout check, 2026-12-10: "Lawyer" cut at
            // 38px, then "Launch web design" cut at 43px widened the list by 5px, and "Lawyer" ended 11px from the "+", Quillfield's Suppliers at 1366).)
            for (let round = 0; round < 4; round += 1) {
                let grew = false;
                for (const item of Array.from(node.children) as HTMLElement[]) {
                    const line = item.getBoundingClientRect();
                    // (In the list's own pixels: a dialog still opening, or a tile grown on hover, is drawn scaled.)
                    const scale = line.width > 0 ? item.offsetWidth / line.width : 1;
                    const padding = parseFloat(item.style.paddingRight) || 0;
                    const still = (line.right - box.left) * scale + 12 - padding;
                    if (line.bottom > box.top && line.top < box.bottom && line.top - top < room && still > 0.5) {
                        item.style.paddingRight = Math.ceil(padding + still) + "px";
                        grew = true;
                    }
                }
                if (!grew) {
                    break;
                }
            }
        };
        const snapOwn = () => {
            if (!layer) {
                // (A LIST WITH NO LINKS LAYER -- a card tile's in a dialog -- ends at a whole item too, inside the room its tile gives it: at 768 a card tile 1px smaller
                // cut its last line by a pixel; layout rules section 9, "A tile's lines"; 2026-11-20.)
                node.style.height = "";
                clearPlus(node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile-plus, .plus-box") ?? null, node.clientHeight);
                const room = node.clientHeight;
                if (room <= 0 || node.scrollHeight <= room) {
                    return;
                }
                let fit = 0;
                for (const child of Array.from(node.children) as HTMLElement[]) {
                    const bottom = child.offsetTop - (child.offsetParent === node ? 0 : node.offsetTop) + child.offsetHeight;
                    if (bottom <= room + 0.5) {
                        fit = bottom;
                    } else {
                        break;
                    }
                }
                if (fit > 0) {
                    const height = fit + "px";
                    if (listWrites) {
                        listWrites.push(() => {
                            node.style.height = height;
                        });
                    } else {
                        node.style.height = height;
                    }
                }
                return;
            }
            // (Measured from the list's own place: its centring, below, taken back first.)
            node.style.removeProperty("--list-centre");
            node.style.removeProperty("--list-air");
            const rows = getComputedStyle(layer).gridTemplateRows.split(" ").map(parseFloat);
            // (The list may run 5px past the layer's second row, as far as the top of the "+" box and never under it, and ends 4px under its last line so a
            // descender (g, y, p) is never cut.)
            const rowRoom = rows.length > 1 && Number.isFinite(rows[1]) ? rows[1] - (parseFloat(getComputedStyle(node).marginTop) || 0) + 5 : 0;
            if (rowRoom <= 0) {
                // (No room at all under the title: the list is not shown -- the title alone, as below.)
                noRoom = true;
                return;
            }
            // (FOUR LISTED ITEMS, NOT ONLY THREE (owner, 2026-12-09, item 12: "Tiles should be able to carry 4 listed items, not only 3"; the tile stays square):
            // a text list runs down to the tile's padding beside the "+", as the symbol grid below does, and a line that stands beside the "+" ends 12px clear of
            // it (owner, 2026-11-24 01:59 UTC+2, the symbols' "+" clearance), cut by its ellipsis.)
            const plusBox = node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile-plus, .plus-box") ?? null;
            const tileFoot = (node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile") ?? layer).getBoundingClientRect().bottom;
            // (A card tile's circles (its marks, at its foot) keep their own room: the list ends 4px above them, AI 9 s9 "Card tiles".)
            const circles = node.closest(".card-tile-slot")?.querySelector<HTMLElement>(":scope > .card-tile-symbols") ?? null;
            const foot = circles && circles.getClientRects().length > 0 ? Math.min(tileFoot - 12, circles.getBoundingClientRect().top - 4) : tileFoot - 12;
            // (A DIALOG TILE'S FOURTH ITEM (owner, 2026-12-11: "Try to fit 4 listed items in the tiles"; AI 9 s4, "Four listed items, beside the '+'"): its list
            // runs to 2px inside the tile's padding, its last row's letters still over 12px clear of the edge, its underline inside its 24px row, so no 4px under
            // it -- four 24px rows in a 197px Channels & Journey tile (94px to the padding), never three.)
            const dialogList = !!node.closest(".section-tile-dialog") && !node.closest(".card-tile-slot");
            const room = dialogList ? Math.max(rowRoom, Math.floor(tileFoot - 12 + DIALOG_LIST_INTO_PADDING - node.getBoundingClientRect().top) + 4)
                : plusBox ? Math.max(rowRoom, Math.floor(foot - node.getBoundingClientRect().top)) : rowRoom;
            node.style.height = "auto";
            node.style.maxHeight = "none";
            node.removeAttribute("data-symbols");
            node.style.removeProperty("translate");
            node.querySelectorAll<HTMLElement>("[data-symbol-off]").forEach(line => line.removeAttribute("data-symbol-off"));
            node.querySelectorAll<HTMLElement>("[data-symbol-tip]").forEach(link => {
                link.removeAttribute("data-symbol-tip");
                link.removeAttribute("data-tip");
            });
            // (A paragraph clamped on an earlier measure is measured whole again.)
            node.querySelectorAll<HTMLElement>("[data-clamped]").forEach(line => {
                line.removeAttribute("data-clamped");
                line.style.removeProperty("-webkit-line-clamp");
            });
            const lineHeight = parseFloat(getComputedStyle(node).lineHeight) || 0;
            const column = !!node.closest(".column-tiles-page") && lineHeight > 0;
            let fit = 0;
            let last: HTMLElement | null = null;
            let clamped = false;
            for (const child of Array.from(node.children) as HTMLElement[]) {
                // (Its bottom within the LIST: the list is not the child's offset parent, so the list's own place in the layer is taken away -- else every line looked that much lower and the list was cut a line short.)
                // (An item drawn as its contents -- a pair's row, its name and its figure in the list's two columns -- is measured by its parts.)
                const parts = child.getClientRects().length > 0 && child.offsetHeight > 0 ? [child] : Array.from(child.children) as HTMLElement[];
                const bottom = parts.length > 0 ? Math.max(...parts.map(part => part.getBoundingClientRect().bottom)) - node.getBoundingClientRect().top + node.scrollTop : 0;
                // (With the 4px kept under the last line for its underline, inside the room: a list of 24px rows never reaches the tile's + box.)
                if (bottom + 4 <= room + 0.5) {
                    fit = bottom;
                    last = child;
                } else {
                    // (A PARAGRAPH ENDS AT A WHOLE LINE, WITH AN ELLIPSIS (owner, 2026-11-23 20:06 UTC+2, "do you see anything off?": Mission & Vision, Philosophy &
                    // Manifesto, the Brand's text tiles showed half a line): a column tile's item of one text line takes the whole lines the room holds, its last
                    // one ending in "…" (line-clamp); an item of a name and what is said of it stays whole or goes.)
                    const lines = child.querySelectorAll<HTMLElement>(":scope .section-tile-list-line");
                    const top = child.offsetTop - (child.offsetParent === node ? 0 : node.offsetTop);
                    const whole = column && lines.length === 1 ? Math.floor((room - 4 - top) / lineHeight) : 0;
                    if (whole >= 1) {
                        lines[0].setAttribute("data-clamped", "");
                        lines[0].style.setProperty("-webkit-line-clamp", String(whole));
                        fit = top + whole * lineHeight;
                        last = child;
                        clamped = true;
                    }
                    break;
                }
            }
            // (A list never ends on its own divider: the line under the last whole item goes with the item that did not fit.)
            if (last && last.matches(".section-tile-divider") && last.previousElementSibling) {
                const before = last.previousElementSibling as HTMLElement;
                fit = before.offsetTop - (before.offsetParent === node ? 0 : node.offsetTop) + before.offsetHeight;
            }
            // (A column page's tile of text -- ONE item, a paragraph -- ends at a whole LINE; a list of items there ends at a whole item, so a name never stands
            // without what is said of it and no line is cut through: owner, 2026-11-23 19:41 UTC+2, "Fix the errors", the Strategic Period's and Customer's
            // Relationship's lists.)
            const byLines = column && node.children.length <= 1 && !clamped;
            const whole = byLines
                ? Math.floor(room / lineHeight) * lineHeight
                : Array.from(node.children).length > 0 && fit > 0 ? fit : room;
            node.style.height = Math.min(byLines ? whole : whole + 4, room) + "px";
            // (TOO LITTLE ROOM SHOWS THE TITLE ALONE (owner, 2026-11-23 21:49 UTC+2: "If there is not enough space for listed items or text on the Tiles, then hide it,
            // and keep only the Tile's title, and symbol"): a list or a text cut to less than two lines is not shown; the tile keeps its title and its symbol, and
            // its whole text is in its dialog and its tooltip.)
            // (SYMBOLS WHERE THE NAMES DO NOT FIT (owner, 2026-11-23 23:21 UTC+2, the responsive layout approved, section 4.4): a list cut short whose every line has its
            // symbol -- a Resources tile's categories -- shows the symbols in a grid in the room, each named in its tooltip; a grid that does not fit either goes, as
            // below.)
            const lines = Array.from(node.children) as HTMLElement[];
            // (ALWAYS, NOT ONLY WHERE THE NAMES RUN SHORT (owner, 2026-12-08 09:47 UTC+2, Quillfield's Offering's Capability: "???", its Resources tile listing seven
            // names beside Infrastructure's symbols on the same page): a list whose every line has its symbol is the symbol grid wherever it stands, so a Resources
            // tile looks one way in every Organisation, whatever number of categories it holds.)
            if (lines.length > 0 && lines.every(line => line.querySelector(".section-tile-list-fallback"))) {
                // (As many whole rows of symbols as the room holds -- the tile opens on all of them; under one row, the title alone, as below.)
                // (32px symbols 16px apart where three rows of them fit, else 24px ones 12px apart: owner, 2026-11-24 01:59 UTC+2, "when there is space, make the icons
                // 32 px and spread them out more".)
                const width = node.clientWidth;
                // (Their room runs down to the tile's padding, beside the "+": a row that would meet it moves left, below.)
                const tileBottom = (node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile") ?? layer).getBoundingClientRect().bottom;
                const symbolRoom = Math.max(room, Math.floor(tileBottom - 12 - node.getBoundingClientRect().top));
                const large = symbolRoom >= 3 * 32 + 2 * 16 && width >= 3 * 32 + 2 * 16;
                const symbol = large ? 32 : 24;
                const gap = large ? 16 : 12;
                const rowsFit = Math.min(3, Math.floor((symbolRoom + gap) / (symbol + gap)));
                if (rowsFit >= 1) {
                    node.setAttribute("data-symbols", large ? "large" : "");
                    node.setAttribute("data-symbol-rows", String(rowsFit));
                    node.style.height = (rowsFit * (symbol + gap) - gap) + "px";
                    if (centresOnMidline(node)) {
                        const shift = onMidline(node, rowsFit * (symbol + gap) - gap, Math.min(room, symbolRoom));
                        if (shift > 0) {
                            node.style.setProperty("--list-centre", shift + "px");
                        }
                    }
                    // (The rows the room does not hold are not drawn: the grid stands open for a symbol's growth, so nothing may hang under it.)
                    lines.forEach((line, at) => line.toggleAttribute("data-symbol-off", at >= rowsFit * 3));
                    // (Each symbol says its name in the app's tooltip: its words are read, not drawn, so the tip says them.)
                    lines.forEach(line => {
                        const link = line.querySelector<HTMLElement>(".section-tile-link") ?? line;
                        const name = line.getAttribute("data-tip") ?? line.getAttribute("title") ?? line.textContent?.trim() ?? "";
                        link.setAttribute("data-tip", name);
                        link.setAttribute("data-symbol-tip", "");
                    });
                    // (Clear of the tile's "+" by 12px: where the grid's last row would reach it, every symbol moves left alike -- owner, 2026-11-24 01:59 UTC+2.)
                    const plus = node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile-plus, .plus-box");
                    const shown = lines.filter(line => !line.hasAttribute("data-symbol-off")).map(line => line.getBoundingClientRect()).filter(box => box.width > 0);
                    if (plus && shown.length > 0) {
                        const box = plus.getBoundingClientRect();
                        const right = Math.max(...shown.map(item => item.right));
                        const bottom = Math.max(...shown.map(item => item.bottom));
                        const over = right - (box.left - 12);
                        if (bottom > box.top && over > 0) {
                            node.style.translate = -Math.ceil(over) + "px 0";
                        }
                    }
                    return;
                }
            }
            const shownHeight = node.clientHeight;
            const cut = node.scrollHeight > shownHeight + 1 || clamped;
            const line = lineHeight > 0 ? lineHeight : parseFloat(getComputedStyle(node).lineHeight) || 24;
            // (Nor is a list whose first item does not fit whole and cannot end at a line: a name with what is said of it, cut under the name.)
            // (Three lines at the least since 2026-11-24 01:59 UTC+2 -- "when there is not much space ... let the tiles show only their titles".)
            if ((cut && shownHeight < 3 * line - 1) || (!byLines && !clamped && fit === 0 && node.children.length > 0)) {
                noRoom = true;
                // (The title alone stands in the tile's middle: the offset from where it stands.)
                const slot = node.closest<HTMLElement>(".section-tile-slot");
                const tile = slot?.querySelector<HTMLElement>(".section-tile");
                const title = tile?.querySelector<HTMLElement>(".section-tile-title");
                if (slot && tile && title && centresOnMidline(node)) {
                    titleOnMiddle();
                }
            }
            // (A MASTER TILE'S LIST IN THE MIDDLE OF ITS ROOM (owner, 2026-11-24 03:14 UTC+2: "Generally place the tile's content (listed items, icons etc.) in the centre of
            // the Tile, and give some space, specially when there is enough"): what the room leaves is shared above and below it.)
            if (centresOnMidline(node) && !noRoom) {
                // (Room to spare spreads the lines: up to 8px between two, where the whole list then still stands with room above and below.)
                // (ONE SPACING ON A PAGE (owner, 2026-11-24 05:16 UTC+2, his Identity page: lists side by side spaced unevenly, the Organisation's address cut): each
                // list says the most it allows -- 0 where it is full --, and every list of the page, or of the dialog, takes the least of them; a one-line list asks
                // nothing.)
                const items = Array.from(node.children).filter(child => !child.matches(".section-tile-divider")).length;
                const gaps = Math.max(1, node.children.length - 1);
                const free = room - 5 - node.getBoundingClientRect().height;
                const allows = items > 1 ? (cut ? 0 : Math.max(0, Math.min(8, Math.floor(free / (gaps + 3))))) : 8;
                const before = node.getAttribute("data-air-allows");
                node.setAttribute("data-air-allows", String(allows));
                if (before !== String(allows)) {
                    scopeChanged();
                    announceTitlesUnified();
                }
                const scopeOf = (list: Element) => list.closest(".section-tile-dialog, .conversation-card, .capability-tiles");
                const scope = scopeOf(node);
                const others = scope
                    ? Array.from(scope.querySelectorAll<HTMLElement>(".section-tile-list[data-air-allows]"))
                        .filter(other => other.getClientRects().length > 0 && scopeOf(other) === scope)
                        .map(other => parseFloat(other.getAttribute("data-air-allows") ?? "8"))
                    : [];
                const air = items > 1 && !cut ? Math.min(allows, ...others) : 0;
                if (air >= 2) {
                    const height = node.getBoundingClientRect().height;
                    node.style.setProperty("--list-air", air + "px");
                    node.style.height = (height + air * (node.children.length - 1)) + "px";
                    // (Never a line lost to the spacing: where it would cut the list, it is taken back.)
                    if (node.scrollHeight > node.clientHeight + 1) {
                        node.style.removeProperty("--list-air");
                        node.style.height = height + "px";
                    }
                }
                const shift = onMidline(node, node.getBoundingClientRect().height, room - 5);
                if (shift > 0) {
                    node.style.setProperty("--list-centre", shift + "px");
                }
            }
            // (Read where the lines stand last, their spacing and centring set: a line spread down beside the "+" is cut clear of it too.)
            clearPlus(plusBox, room);

        };
        // (WHAT FOLLOWS A LIST'S MEASURE IS MEASURED AGAIN WITH IT: its title's lift reads where the list stands, and a dialog's lists share one width -- so where a
        // measure moves or resizes the list, the titles measure again and the dialog's grid lines its lists up again. A few rounds at most, while they settle.)
        let settling = 0;
        // (MEASURED ONCE FOR WHAT IT DEPENDS ON (owner, 2026-12-02 07:58 UTC+2: "the app is lagging; when opening a tile, many parts flicker"): a list's measure
        // takes back its height, spacing and centring and sets them again, and every list of the screen was asked to each time any tile of it measured. What the
        // answer depends on -- the room its layer gives it, its width and margin, its tile's height, whether it is shown, and what the other lists of its page or
        // dialog say (one spacing, the title alone) -- is read after each measure; where it is the same when asked again, the list is left as it stands.)
        const scopeSays = () => {
            const scope = scopeOfList(node);
            return scope ? scopeSaid(scope) : "";
        };
        // (What the other lists say counts only for a list that takes part in its screen's one spacing and one rule -- a list in a tile's links layer, on its
        // midline; a card tile's list, as the Inventory's seventy, takes part in neither.)
        const joined = !!layer && centresOnMidline(node);
        const inputs = () => [
            layer ? getComputedStyle(layer).gridTemplateRows : node.parentElement?.clientHeight ?? 0,
            layer?.clientWidth ?? 0,
            node.clientWidth,
            getComputedStyle(node).marginTop,
            node.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile")?.clientHeight ?? 0,
            node.getClientRects().length,
            joined ? scopeSays() : ""
        ].join("|");
        let measuredOn = "";
        scopeChanged();
        // (Measured with the other lists asked at the same time: measureLists. What it depends on is read, the list measured where that changed, its scrolling
        // and inputs read again once every list has measured, and then the page told.)
        let shape = "";
        let scrollsNow = false;
        const measurer: ListMeasure = {
            joined,
            read: inputs,
            prepare: now => {
                if (now === measuredOn) {
                    return false;
                }
                shape = node.style.cssText;
                // (A card tile's list is measured at its own height: cleared together, before any list measures.)
                if (!layer) {
                    node.style.height = "";
                }
                return true;
            },
            run: snap,
            settle: () => {
                scrollsNow = node.scrollHeight > node.clientHeight + 1;
                measuredOn = inputs();
            },
            finish: () => {
                setScrolls(scrollsNow);
                if (node.style.cssText !== shape && settling < 6) {
                    settling += 1;
                    announceTitlesUnified();
                    const slot = node.closest<HTMLElement>(".section-tile-slot, .card-tile-slot");
                    if (slot?.closest(".section-tile-dialog")) {
                        askToAlign(slot.parentElement);
                    }
                }
            }
        };
        measureList(measurer, "soon");
        if (typeof ResizeObserver === "undefined") {
            return () => {
                listsToMeasure.delete(measurer);
            };
        }
        // (A new size is a new round of settling.)
        const unwatch = watchListSize(layer ?? node, () => {
            settling = 0;
            measureList(measurer, "soon");
        });
        // (And the list's own width where it stands in a layer: a dialog's lists take one width after they measure, and a line beside the "+" is cut by that
        // width -- item 12, 2026-12-09.)
        const unwatchOwn = layer ? watchListSize(node, () => measureList(measurer, "soon")) : () => undefined;
        // (Measured again when the page's titles take one size: TileTitle.)
        const again = () => measureList(measurer, "next frame");
        window.addEventListener("tile-titles-unified", again);
        return () => {
            scopeChanged();
            listsToMeasure.delete(measurer);
            unwatch();
            unwatchOwn();
            window.removeEventListener("tile-titles-unified", again);
        };
    }, [drawnKey]);
    const shown = items;
    // (A list of plain lines repeats what the tile's own name and its dialog say, so it is hidden from screen readers -- and so never a Tab stop either, even where
    // it scrolls: a hidden control that takes the focus is the WCAG 4.1.2 failure the standards report found, group A 2. A list of links is read and reached.)
    const live = !!onLink && !!links && links.some(link => link !== undefined);
    return (
        <ul className={"section-tile-list" + (shown.some(item => item.includes("\u0001")) ? " section-tile-list-pairs" : "")} ref={list} onClick={!live ? onPlain : undefined} aria-hidden={live ? undefined : "true"} data-scrolls={scrolls ? "" : undefined} tabIndex={!live ? -1 : scrolls ? 0 : undefined}>
            {shown.map((item, position) => {
                if (item === TILE_DIVIDER) {
                    return <li key={position} className="section-tile-divider" aria-hidden="true" />;
                }
                const link = live ? links?.[position] : undefined;
                // (A space between the lines, which are blocks: the item reads as one phrase to the text and to assistive technology.)
                if (item.includes("\u0001")) {
                    // Two parts set in two columns (a name and its share): the second column starts where every line's does.
                    const [left, right] = item.split("\u0001");
                    return (
                        <li key={position} title={plainTitle(item)}>
                            {/* (A line of two columns that names a card or a box is a link by its name, as every other line of a tile's list: owner, 2026-11-14 11:15.) */}
                            <span className="section-tile-pair-left">{link && onLink
                                ? <button type="button" className="section-tile-link" data-link={"card" in link ? link.card : "box" in link ? link.box : undefined} onClick={(event) => onLink(link, event.currentTarget, event.detail > 0)}>{boldWords(left)}</button>
                                : boldWords(left)}</span>
                            <span className="section-tile-pair-right">{boldWords(right)}</span>
                        </li>
                    );
                }
                const symbol = marks?.[position]?.icon;
                const status = marks?.[position]?.status;
                const fallback = marks?.[position]?.symbol;
                const drawn = <>{fallback && <SymbolMark src={fallback} className="section-tile-list-fallback" />}{status && <span className="status-shape section-tile-list-shape" data-status={status} aria-hidden="true" />}{symbol && <SymbolMark src={symbol} className="section-tile-list-symbol" />}{brokenLines(item).map((part, at, parts) => <Fragment key={at}><span className="section-tile-list-line">{boldWords(part)}</span>{at < parts.length - 1 && " "}</Fragment>)}</>;
                return (
                    <li
                        key={position}
                        className={[
                            alerts?.[position] ? "section-tile-list-alert" : "",
                            marks?.[position]?.empty ? "section-tile-list-empty" : "",
                            marks?.[position]?.teal ? "section-tile-list-teal" : "",
                            marks?.[position]?.channel ? "section-tile-list-channel" : "",
                            marks?.[position]?.bullet ? "section-tile-list-bullet" : "",
                            marks?.[position]?.centre ? "section-tile-list-centre" : "",
                            marks?.[position]?.plain ? "section-tile-list-plain" : "",
                            marks?.[position]?.rule ? "section-tile-list-rule" : "",
                            marks?.[position]?.icon ? "section-tile-list-icon" : "",
                            marks?.[position]?.status ? "section-tile-list-status" : ""
                        ].filter(Boolean).join(" ") || undefined}
                        title={alerts?.[position] ? plainTitle(item).replace(/\*\*/g, "") + ": " + incompleteTitle(alerts[position]!) : (marks?.[position]?.tip ?? plainTitle(item).replace(/\*\*/g, "")) + (marks?.[position]?.status ?", " + PAGE_STATUS_WORDS[marks[position]!.status!] : "")}
                    >
                        {link && onLink
                            ? (
                                <button
                                    type="button"
                                    className="section-tile-link"
                                    data-link={"card" in link ? link.card : "box" in link ? link.box : undefined}
                                    onClick={(event) => onLink(link, event.currentTarget, event.detail > 0)}
                                >
                                    {drawn}
                                </button>
                            )
                            : drawn}
                    </li>
                );
            })}
        </ul>
    );
}

/**
 * THE LINKS LAYER OF A TILE: the list of what the tile includes, as real controls laid over the tile (the same props as `TileList`). Every tile that lists its cards or lines draws it here.
 */
export function TileLinks(props: ComponentProps<typeof TileList>) {
    return (
        <div className="section-tile-links-layer">
            <TileList {...props} />
        </div>
    );
}

/**
 * THE "+" OF A TILE: the add box at its lower right, named "Add <what> to <the tile's title>".
 */
export function TilePlus({ what, title, disabled, onClick }: { what: string; title: string; disabled?: boolean; onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void }) {
    return (
        <AddButton shape="box" className="section-tile-plus"
            aria-label={"Add " + what.charAt(0).toUpperCase() + what.slice(1) + " to " + plainTitle(title)}
            disabled={disabled}
            onClick={onClick}
        />
    );
}

/**
 * WHERE A PAGE TILE SCALES FROM, set once for each stay of the pointer: its place in the group (`at`, of `columns` by `rows`) says the corner, edge or centre, moved to fit where the card is too narrow. Put `slot` on the tile's slot and spread `aimHandlers` on it.
 */
export function useTileAim(at: { row: number; column: number }, columns: number, rows: number) {
    const slot = useRef<HTMLDivElement | null>(null);
    // Whether the pointer has been on the tile since it came: its origin is set ONCE for that stay, never again while the pointer is on it.
    const pointed = useRef(false);

    /* THE POINT IT SCALES FROM, set once when the pointer arrives: the corner, edge or centre of its place in the group; moved
       to fit if the card is too narrow. It is measured as the tile RESTS -- its scale and its transition off for the moment --
       and never again while the pointer stays: a press on a list item moves the focus, and measuring then (the tile already
       at 150%, the transition's first frame still the scaled one) took the grown tile for its size, set another origin and
       slid the tile under the pointer between the press and the release, so the click never landed. */
    const aim = () => {
        const node = slot.current;
        if (!node || pointed.current) {
            return;
        }
        pointed.current = true;
        const transform = node.style.transform;
        const transition = node.style.transition;
        node.style.transition = "none";
        node.style.transform = "none";
        const box = node.getBoundingClientRect();
        node.style.transform = transform;
        node.style.transition = transition;
        const room = (node.closest<HTMLElement>(".card-scroll") ?? node.closest<HTMLElement>(".section-tiles-box"))?.getBoundingClientRect();
        node.style.transformOrigin = scaleOrigin(box, room ?? null, at, columns, rows);
    };

    return { slot, aimHandlers: { onPointerEnter: aim, onPointerMove: aim, onPointerLeave: () => { pointed.current = false; }, onPointerCancel: () => { pointed.current = false; } } };
}
