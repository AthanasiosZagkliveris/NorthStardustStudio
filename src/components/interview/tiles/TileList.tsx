import { ComponentProps, Fragment, MouseEvent as ReactMouseEvent, useLayoutEffect, useRef, useState } from "react";
import { type TileLink, type ItemMark } from "./SectionTileTypes.ts";
import { PAGE_STATUS_WORDS } from "../../../framework/engine/status/PageStatus";
import { incompleteTitle, TILE_DIVIDER, plainTitle, brokenLines, boldWords } from "./SectionTileGeometry.tsx";
import { DIALOG_LIST_INTO_PADDING, type ListMeasure, listsToMeasure, listWrites, measureList, watchListSize, scopeChanged, scopeSaid, measureTitleIn, announceTitlesUnified } from "./tileMeasure.ts";
import { SymbolMark } from "./TileTitle.tsx";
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
            // (A card tile's circles (its marks, at its foot) keep their own room: the list ends 4px above them, Design 2 s9 "Card tiles".)
            const circles = node.closest(".card-tile-slot")?.querySelector<HTMLElement>(":scope > .card-tile-symbols") ?? null;
            const foot = circles && circles.getClientRects().length > 0 ? Math.min(tileFoot - 12, circles.getBoundingClientRect().top - 4) : tileFoot - 12;
            // (A DIALOG TILE'S FOURTH ITEM (owner, 2026-12-11: "Try to fit 4 listed items in the tiles"; Design 2 s4, "Four listed items, beside the '+'"): its list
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
                            marks?.[position]?.made ? "section-tile-list-made" : "",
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
