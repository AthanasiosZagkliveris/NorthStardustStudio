import { fontsReady } from "../../../hooks/fontsReady.ts";
/*
    HOW THE TILES MEASURE, ONCE A FRAME (split out of TileParts.tsx, 2026-12-13): the titles and the lists of every tile on a page ask to be measured
    here, and are measured and written together in the next frame, so a page restyles once however many tiles change. Used by TileTitle.tsx and TileList.tsx.
*/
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
export function wordWidth(element: HTMLElement, word: string): number {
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

/** How far a dialog tile's list may run into the tile's bottom padding: its letters stay over 12px clear (Design 2 s4, "Four listed items"; owner, 2026-12-11). */
export const DIALOG_LIST_INTO_PADDING = 2;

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
export function measureTitleAgain(apply: () => void): () => void {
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
export function writeTitle(write: () => void): void {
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
export type ListMeasure = { joined: boolean; read: () => string; prepare: (inputs: string) => boolean; run: () => void; settle: () => void; finish: () => void };
export const listsToMeasure = new Set<ListMeasure>();
let listsNextFrame = false;
export function measureLists(): void {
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
export let listWrites: (() => void)[] | null = null;
export function measureList(list: ListMeasure, when: "soon" | "next frame"): void {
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
export function measureTitleSoon(title: TitleFirst): () => void {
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
export function watchListSize(target: Element, resized: () => void): () => void {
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
export function scopeChanged(): void {
    scopeVersion += 1;
}
export function scopeSaid(scope: Element): string {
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
export const titleMeasures = new WeakMap<HTMLElement, () => void>();
export function measureTitleIn(slot: HTMLElement): void {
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
