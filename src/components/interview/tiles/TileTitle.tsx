import { ReactNode, RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { isPhone } from "../../../hooks/useVerticalLayout.ts";
import { wordWidth, writeIfChanged, measureTitleAgain, writeTitle, measureTitleSoon, titleMeasures, announceTitlesUnified } from "./tileMeasure.ts";
/**
 * A SYMBOL IN ITS CARD'S HUE (owner, 2026-11-26 21:32 UTC+2: "Make a rule, and fix it on the root of all the icons, that they take the hue of their cards"; Interface 10,
 * section 8.1): every symbol on a tile -- a Capability's, a System's, a Resource's -- is drawn as a mask of its file over its card's ink (colors.css, .symbol-mark), never
 * as a picture in a colour of its own. Its words are said by the title or the line beside it, so the symbol itself is hidden from assistive technology.
 */
export function SymbolMark({ src, className }: { src: string; className: string }) {
    return <span className={"symbol-mark " + className} style={{ "--symbol": "url(\"" + src + "\")" } as React.CSSProperties} aria-hidden="true" />;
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

/**
 * A CLAMPED TITLE CUTS ITS OWN WORDS (owner, 2026-12-27 10:48 UTC+2, "1 and 5 tile title have different alignment, why?"; Design 2 s8, "Tile anatomy"): the
 * browser's line clamp centres its last line first and puts the "…" after it, so a cut line leans right by the "…", and a line that reaches the edge clips it
 * ("Needle.."). Where the words run past their lines, the title keeps as many whole words as fit with a "…" after them, the "…" inside the centred line. The
 * whole words stay in data-full (the title's tooltip and the next measure); a single word too long for a line keeps the browser's own cut.
 */
const WORDS_SPAN = ":scope > :is(.section-tile-title-lines, .section-tile-title-named)";
function restoreWords(words: HTMLElement | null) {
    if (!words || !words.hasAttribute("data-full")) {
        return;
    }
    // (React may have written new words since: those stand, and the old ones are forgotten.)
    if (words.textContent === words.getAttribute("data-cut")) {
        words.textContent = words.getAttribute("data-full");
    }
    words.removeAttribute("data-full");
    words.removeAttribute("data-cut");
}
function cutWords(words: HTMLElement | null) {
    if (!words || words.children.length > 0 || words.clientHeight === 0) {
        return;
    }
    // (Its rows and its width both: a whole word with the "…" after it can run past the row while the rows still fit, and the line then leans off its
    // centre; nightly issue 799, sepia at 1366, "4. Confirmation…".)
    const fits = () => words.scrollHeight <= words.clientHeight + 1 && words.scrollWidth <= words.clientWidth + 1;
    if (fits()) {
        return;
    }
    const full = words.textContent ?? "";
    const parts = full.split(" ");
    const cutAt = (count: number) => parts.slice(0, count).join(" ").replace(/[\s,;:&–-]+$/, "") + "\u2026";
    let low = 0;
    let high = parts.length - 1;
    while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        words.textContent = cutAt(middle);
        if (fits()) {
            low = middle;
        } else {
            high = middle - 1;
        }
    }
    if (low === 0) {
        words.textContent = full;
        return;
    }
    const cut = cutAt(low);
    words.textContent = cut;
    words.setAttribute("data-full", full);
    words.setAttribute("data-cut", cut);
}

/** What a title's measure depends on that a render can change without resizing its tile: its own words and the classes round it. */
function titleSignature(node: HTMLElement, tile: HTMLElement): string {
    return node.className + "|" + tile.className + "|" + (tile.closest(".section-tile-dialog")?.className ?? "") + "|" + node.innerHTML;
}

/**
 * A TILE'S TITLE (docs/08-design/02-layout-rules.md, "Tile anatomy"): its last line stands on the line one third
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
            // (Its whole words back before anything is measured: cutWords, at the end.)
            restoreWords(node.querySelector<HTMLElement>(WORDS_SPAN));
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
                ? shown && (quadTile ? wordTooWide() || longestTooWide() : node.getBoundingClientRect().top - tile.getBoundingClientRect().top < 12 + tile.clientTop || node.scrollHeight > node.clientHeight + 1 || wordTooWide() || rowsCut())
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
            // (A dialog tile's word still wider than its tile at the small size breaks inside the square, at the end of its row (Design 2 s8, "Tile anatomy"), so the title
            // keeps its two rows whole: "DIGITAL INFRA / STRUCTURE" in a 146px tile at 1366 x 768, never "INFRASTRUCT..." under an ellipsis.)
            if (dialogNode) {
                const breaks = small && wordTooWide();
                if (tile.hasAttribute("data-title-breaks") !== breaks) {
                    tile.toggleAttribute("data-title-breaks", breaks);
                }
                // (A TITLE OF WORDS STILL MORE THAN TWO ROWS AT THE SMALL SIZE ("TRADE & / HOSPITALITY / GROWTH" in a 185px tile at 1440 x 900; owner, 2026-12-10:
                // "The title on the tiles (in dialogue card) is not fully presented"): a third row makes the band that much taller, as a Master Tile's (Design 2 s8,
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
            cutWords(node.querySelector<HTMLElement>(WORDS_SPAN));
            drawBand(writeLift);

            // (A title with a forced break says itself on one line: a space where its lines meet; a cut title its whole words.)
            const said = [...node.childNodes].map(part => part.nodeName === "BR" ? " " : (part instanceof HTMLElement ? part.getAttribute("data-full") : null) ?? part.textContent ?? "").join("");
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
 * WHAT A SECTION INCLUDES, under its tile's title (docs/08-design/02-layout-rules.md, "Tile anatomy"): a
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
