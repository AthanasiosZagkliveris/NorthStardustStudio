import { CSSProperties, ReactNode, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Tile from "./Tile.tsx";
import { freshCards } from "../cards/freshCards.ts";
import { cardNameOf } from "../cards/cardNames.ts";
import { type SectionTile, type TileLink, type TileAdd, type OpenRequest, type FloatingCentre, type FloatingOpen } from "./SectionTileTypes.ts";
import { masterSide, measureAgainNextFrame, setTilesPage, setTilesPageWidth, fitHeading, unifyHeadings, cardsFloatOnly, revealSection, sectionAnchor, otherColumn, acrossFrom, gridColumns, tailPlacement, tileName, plainTitle, CHANNEL_TILE_HUE } from "./SectionTileGeometry.tsx";
import { restoreFocus, trackPointer, OpenCardContext, InitialBoxContext, StackUnderContext } from "./DialogLevels.tsx";
import { TileFace, TileLinks, TilePlus, useTileAim } from "./TileParts.tsx";
import { FloatingCards, TileDialog } from "./FloatingCards.tsx";
import { OPEN_EVENT } from "./SectionTileTypes.ts";
import { footerBandHeight, isPhone, masterAcross, useMasterAcross, verticalAcross } from "../../../hooks/useVerticalLayout.ts";

export * from "./SectionTileTypes.ts";
export * from "./SectionTileGeometry.tsx";
export * from "./DialogLevels.tsx";
export * from "./TileParts.tsx";
export * from "./CarouselArrows.tsx";
export * from "./FloatingCards.tsx";

/**
 * A GRID OF SECTION TILES, each opening its section in a dialog.
 *
 * A tile is a square button with the section's name centred. Pressing
 * it opens the section's own content in a dialog at the centre of the
 * screen, the page behind it dimmed and inert; Escape, the Back button
 * (lower left) or a click on the dimmed space outside it closes it, and the page is as it was: the scroll position
 * is the page's own (nothing scrolls), the focus returns to the tile, and
 * the folds are kept (they live above, in the editor). Which tile is open
 * is view-only state, never saved; only one dialog is open at a time.
 */
export default function SectionTiles({

    tiles,

    hue,

    label,

    blank,

    incomplete,

    small = false,

    trailing,

    cardsOnly = false

}: {

    /** No tiles are drawn: only their dialogs and floating cards, called for from elsewhere (a legal card on 3. Infrastructure & Capability). */
    cardsOnly?: boolean;

    /** Something that stands in the grid after the last tile, as a tile does (the Strategic Period's "Add Card"). */
    trailing?: ReactNode;

    /** The tiles keep the page's small size, whatever their number (four are not drawn as the 2 x 2 of large tiles). */
    small?: boolean;

    tiles: readonly SectionTile[];
    /**
     * The cards that lack a required answer, by id, with what each lacks (CardCompleteness.ts): in a tile's list its line is red, flashing and FIRST, and the tile
     * has the red flashing glow while it holds one.
     */
    incomplete?: ReadonlyMap<string, readonly string[]>;
    /**
     * Who knows, as of NOW, whether a card is still completely blank and takes it away: asked when a floating card made a moment ago is closed (the
     * adds a tile or a box carries were drawn before the card existed, and cannot see it).
     */
    blank?: Pick<TileAdd, "isBlank" | "onRemove">;
    /** The hue of the card the tiles sit in: the dialog is drawn in it. */
    hue: number;
    /** What the tiles are, for assistive technology: "Resources". */
    label: string;

}) {

    const [openId, setOpenId] = useState<string | null>(null);
    // The subcategory the dialog opens on (a list item of "Utilities" that names one), if any.
    const [openBox, setOpenBox] = useState<string | null>(null);
    const [floating, setFloating] = useState<FloatingOpen | null>(null);

    // (A card just made and still open is not flagged: freshCards.ts.)
    useSyncExternalStore(freshCards.subscribe, freshCards.snapshot);
    const shownIncomplete = incomplete ? new Map([...incomplete].filter(([id]) => !freshCards.has(id))) : undefined;

    // A card made a moment ago and still open carries no error indicator (freshCards.ts).
    const freshId = floating?.fresh ? floating.id : null;
    useEffect(() => {
        if (!freshId) {
            return;
        }
        freshCards.add(freshId);
        return () => freshCards.remove(freshId);
    }, [freshId]);
    const opener = useRef<HTMLElement | null>(null);
    // Whether what is open was opened with the pointer (a mouse click) or the keyboard: the focus comes back to its opener
    // with a visible ring only after the keyboard.
    const openedByPointer = useRef(false);

    // THE FOUR TILES OF A PAGE CARD (2 x 2) are as large as the card's width allows, but never so large that the card and the footer do not both stand in the
    // window: the side is also held to what the window's height leaves under the card's title (measured at the page's top).
    const quadBox = useRef<HTMLDivElement | null>(null);
    // (Two large tiles stand side by side, in one row of the same squares. MASTER TILES NEVER CHANGE THEIR SIZES, AND LAYOUT (owner, 2026-11-09; layout rules, section 23):
    // three large tiles are the 2 x 2 of four, its fourth place empty, so a chapter of three has the tiles of a chapter of four in the same window.)
    const threeLarge = tiles.length === 3 && tiles.every(tile => tile.large);
    const big = !small && (tiles.length === 4 || threeLarge || (tiles.length > 0 && tiles.length <= 2 && tiles.every(tile => tile.large)));
    // (The side is the 2 x 2's in every case, so one or two large tiles are the size of four in the same window.)
    const bigRows = 2;
    // (In the vertical layout from 880px wide, the master tiles stand in one row of four: masterAcross, layout rules section 23.)
    const across = useMasterAcross();
    // (A PHONE TURNED SIDEWAYS (Records 2, section 5.14; owner, 2026-11-27 02:09 to 04:31 UTC+2, and 23:54: "why the sideways follow this layout"): each chapter
    // its 2 x 2, two chapters side by side -- the page's master tiles in 2 rows of 4 --, the side set by the window's height: what the header, the 12px above and
    // below and the 12px between the rows leave, halved.)
    const sideways = across === 4;
    const rowOfFour = big && across === 4 && !sideways;
    useLayoutEffect(() => {
        const box = quadBox.current;
        if (!box || !big) {
            return;
        }
        const fit = () => {
            // (Measured at the page's FIRST chapter: where the chapters stand one under another (768px), a lower chapter has its tiles the first's size, not the
            // 150px minimum the window leaves under it -- every master tile of a page has one side; layout check, 2026-11-14.)
            // (the first chapter SHOWN: a chapter hidden by the carousel stands at no place and has no width)
            const first = Array.from(box.closest(".conversation-card")?.querySelectorAll<HTMLElement>(".section-tiles-quad") ?? []).find(quad => quad.getClientRects().length > 0 && quad.clientWidth > 0) ?? box;
            const top = first.getBoundingClientRect().top + window.scrollY;
            const footer = footerBandHeight();
            // (the footer and its 12px, the card's 12px padding, the gap between the two rows)
            // (The Inventory and Completed row stands in the footer's band and takes no room above it, so the chapters and their tiles are the same size on every page of a window.)
            // (The grid keeps its 12px gap above the Inventory and Completed row, which has no height of its own: every page keeps it, so the tiles are one size on every page.)
            const reserved = 12;
            // THE VERTICAL LAYOUT, IN THREE STEPS (owner, 2026-11-22 18:58 and 19:37 UTC+2: "the Chapter frame, and the master Tiles, should shrink or grow
            // proportionally. The chapter frame should always hug (having a specific gap) the master tiles"; "Build 1-3 for Vertical Lay out"; layout rules section 23):
            // 1. a phone (600px and under): the 2 x 2 fills the width; 2. up to 879px: the 2 x 2 grows with the width up to its desktop size (--quad-cap);
            // 3. from 880px: the four in one row (masterAcross), up to the same size. The page scrolls there, so the window's height holds them to nothing; the frame
            // HUGS them, its own padding round them, centred under the page title (hugChapter).
            const vertical = verticalAcross() > 0;
            const hug = chapterOf(box);
            let side: number;
            if (vertical) {
                const row = sideways ? 2 : masterAcross();
                // (A tablet's tiles never outgrow a laptop's: 260px at the most in the stacked layout -- owner, 2026-11-23 23:21 UTC+2, the responsive layout
                // approved, section 4.3.)
                const cap = Math.min(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--quad-cap")) || 330, 260);
                // (The room the frame may take: the page title's underline, where every frame starts and ends; what the frame adds round its tiles, measured unhugged.)
                if (hug) {
                    hug.style.width = "";
                    hug.style.maxWidth = "";
                    hug.style.marginInline = "";
                    // (A window turned from side by side to stacked -- a tablet to a phone's size, a rotation -- drops the two columns set for the chapters side by
                    // side, below; else the chapters kept them and ran past the window.)
                    box.closest(".conversation-card")?.querySelectorAll<HTMLElement>("[data-hug-pair]").forEach(pair => {
                        pair.style.gridTemplateColumns = "";
                        pair.removeAttribute("data-hug-pair");
                    });
                }
                // (The room is the window's -- 1400px at most, its gutters taken off --, never the page's own width, which follows the chapter here too.)
                const gutterValue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-gutter"));
                const room = Math.min(1400, document.documentElement.clientWidth - 2 * (Number.isFinite(gutterValue) ? gutterValue : 16));
                // (A frame that holds two groups -- a Segment's chapter -- is measured round one of them: its part, never the whole frame, or each fit widened the next.)
                const pairFrame = sideways && hug !== null && hug.querySelectorAll(".section-tiles-quad").length > 1;
                const holder = pairFrame ? box.closest<HTMLElement>(".business-foundation-input") ?? box.parentElement : hug;
                const extra = holder && box.getBoundingClientRect().width > 0 ? holder.getBoundingClientRect().width - box.getBoundingClientRect().width : 26;
                const fill = Math.floor(((room > 0 ? room - extra : box.clientWidth) - (row - 1) * 12) / row);
                side = Math.max(isPhone() ? fill : Math.min(fill, cap), 72);
                // (Sideways: by the height under the tiles' top, never wider than half the room each chapter has.)
                const chapters = sideways ? Math.min(2, Array.from(box.closest(".conversation-card")?.querySelectorAll<HTMLElement>(".section-tiles-quad") ?? []).filter(quad => quad.getClientRects().length > 0).length || 1) : 1;
                if (sideways) {
                    // (From where the first chapter's tiles start -- under the header, or under a heading the chapter keeps, a Segment's name -- to 12px above the
                    // window's foot, the 12px between the rows taken off.)
                    const high = Math.floor((window.innerHeight - top - 12 - 12 - 1) / 2);
                    const wide = Math.floor(((room - extra * chapters) / chapters - 12) / 2);
                    side = Math.max(Math.min(high, wide), 72);
                }
                // (The chapter and the page keep the width's side: the smaller tiles below stand centred in it, the chapter's title on its line.)
                const span = side;
                // (ONE SIDE ON EVERY PAGE OF A PHONE TOO (owner, 2026-11-27 14:24 UTC+2: "Why tiles have different size per page?"; layout rules, section 23,
                // "Master Tiles never change their sizes"): the width's side on every page. A page of two chapters showed both at once from 2026-11-26 20:26, its
                // tiles shrunk to fit them (115px on Infrastructure & Capability beside the other pages' 160px); it now scrolls to its second chapter.)
                // (THE PAGE AS WIDE AS ITS CHAPTER ON A TABLET OR A PHONE TOO (owner, 2026-11-24 00:56 UTC+2, his lines at the chapter's edges: "The arrows should start
                // exactly after the page limits"): the title's rule and the footer's arrows take the chapter's edges.)
                setTilesPageWidth(box.closest<HTMLElement>(".conversation-page"), chapters * (row * span + (row - 1) * 12 + extra));
                box.style.setProperty("--quad-across", String(row));
                if (hug && box.getBoundingClientRect().width > 0) {
                    // (A width of its own: centred by its auto margins, a frame would otherwise shrink round tiles that measure their frame, to nothing.)
                    hug.style.setProperty("width", Math.ceil((pairFrame ? chapters : 1) * (row * span + (row - 1) * 12 + extra)) + "px", "important");
                    hug.style.maxWidth = "100%";
                    hug.style.marginInline = "auto";
                }
            } else {
                const tall = Math.floor((window.innerHeight - top - footer - 12 - 12 - 12 - reserved) / bigRows);
                box.style.removeProperty("--quad-across");
                // (THE CHAPTER HUGS ITS TILES ON A WIDE SCREEN TOO (owner, 2026-11-22 20:38 UTC+2, option A: "Pick A"): the tiles as large as the window's height
                // lets both rows stand above the footer, and no larger than their chapter's column allows; the frame its own padding round them, centred in its
                // column, so what is spare is margin outside the frames.)
                if (hug) {
                    hug.style.width = "";
                    hug.style.maxWidth = "";
                    hug.style.marginInline = "";
                    box.closest(".conversation-card")?.querySelectorAll<HTMLElement>("[data-hug-pair]").forEach(row => {
                        row.style.gridTemplateColumns = "";
                        row.style.justifyContent = "";
                        row.removeAttribute("data-hug-pair");
                    });
                }
                const column = hug ? hug.getBoundingClientRect().width : 0;
                const extra = hug && box.getBoundingClientRect().width > 0 ? column - box.getBoundingClientRect().width : 26;
                const fill = column > 0 ? Math.floor((column - extra - 12) / 2) : tall;
                // (ONE SIDE ON EVERY PAGE (owner, 2026-11-23 19:48 UTC+2: "Can we be consistent and use the same sizes?"): never larger than masterSide, the side
                // the window gives every page's master tiles, so a page with one rail or none has the tiles of a page with two.)
                const master = masterSide();
                side = Math.min(tall, fill, master ?? Infinity);
                // (The page as wide as its tiles: tilesPageWidth.)
                setTilesPage(box.closest<HTMLElement>(".conversation-page"), master);
                // (THE FRAMES ON THE PAGE'S BORDERS (owner, 2026-11-23 16:19 UTC+2: "Fix the layout of all the pages to follow the proper borders"): two chapters side
                // by side fill their columns, the outer edges on the page title's rule and 12px between them, their tiles centred inside; a chapter standing alone
                // -- one page of one chapter, or the one chapter of two shown at a time -- hugs its tiles at the LEFT, in the left half (owner, 2026-11-23 18:07
                // UTC+2: "I said align to the left!").)
                const own = hug?.getBoundingClientRect();
                const beside = hug && own ? [...new Set(Array.from(box.closest(".conversation-card")?.querySelectorAll<HTMLElement>(".section-tiles-quad") ?? []).map(quad => chapterOf(quad)))]
                    .filter((frame): frame is HTMLElement => !!frame && frame !== hug && frame.getClientRects().length > 0 && frame.offsetWidth > 0 && Math.abs(frame.getBoundingClientRect().top - own.top) < 2) : [];
                // (A chapter that holds two groups side by side -- a Segment's chapter on Foundation & Engagement -- is two chapters in one frame: it fills the page
                // between its rails as two chapters do, never hugs (owner, 2026-11-23 19:41 and 19:45 UTC+2: "Fix the errors"; "the chapter frames / tiles are not
                // properly placed. Check with the other pages and fix it properly").)
                const pair = hug ? hug.querySelectorAll(".section-tiles-quad").length > 1 : false;
                if (hug && box.getBoundingClientRect().width > 0 && side >= 120 && beside.length === 0 && !pair) {
                    hug.style.setProperty("width", Math.ceil(2 * side + 12 + extra) + "px", "important");
                    hug.style.maxWidth = "100%";
                    // (WHERE A FIRST CHAPTER STANDS (owner, 2026-12-09, round 3: page titles start on the first chapter card's edge; Design 2 s13, "A page of one
                    // chapter ... stands at the left"): while chapters stand side by side, a chapter alone stands where the first of two centred chapters would,
                    // its left edge under the title's words, as the Brand System's first chapter -- the Strategy System's stood 41px left of its title.)
                    const area = hug.parentElement;
                    const sideBySide = typeof window.matchMedia !== "function" || !window.matchMedia("(max-width: 900px), (orientation: portrait), (max-height: 639px)").matches;
                    const room = area ? area.clientWidth - (parseFloat(getComputedStyle(area).paddingLeft) || 0) - (parseFloat(getComputedStyle(area).paddingRight) || 0) : 0;
                    const lead = sideBySide ? Math.max(0, Math.floor((room - 2 * Math.ceil(2 * side + 12 + extra) - 12) / 2)) : 0;
                    hug.style.marginInline = lead + "px auto";
                }
                // (TWO CHAPTERS HUG THEIR TILES TOO (owner, 2026-11-23 20:12 UTC+2: "The chapter's side gaps seems larger that its top down. If you hug the Master Tiles
                // properly, maybe the right arrow, could fit in the page"): two chapters side by side, or a Segment's two groups, stand at the page's left, each its
                // padding round its tiles on all four sides, 12px apart; what the page leaves over is at their right, where the right arrow stands.)
                if (hug && box.getBoundingClientRect().width > 0 && side >= 120 && (beside.length > 0 || pair)) {
                    const part = pair ? box.closest<HTMLElement>(".segment-chapter-part") ?? box.parentElement : hug;
                    const round = part ? part.getBoundingClientRect().width - box.getBoundingClientRect().width : 26;
                    const both = 2 * Math.ceil(2 * side + 12 + round) + 12;
                    if (pair) {
                        hug.style.setProperty("width", both + "px", "important");
                        hug.style.maxWidth = "100%";
                        // (Centred in its row: "align them in the center", 2026-12-02.)
                        hug.style.marginInline = "auto";
                    } else {
                        // (The grid that holds both chapters: its two columns take the chapters' width, and a third takes what is left, so what spans the row -- the
                        // Inventory and Completed row -- stays where it stood.)
                        // (The grid's item that holds the chapter, measured by its margin box -- a column that reaches past its track by a negative margin takes no
                        // more of it; a box drawn as its contents, a display: contents page, is no item.)
                        const marginBox = (node: HTMLElement): number => {
                            const style = getComputedStyle(node);
                            return node.getBoundingClientRect().width + (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
                        };
                        let outer: HTMLElement = hug;
                        let row = hug.parentElement;
                        while (row && !row.contains(beside[0])) {
                            if (row.getBoundingClientRect().width > 0) {
                                outer = row;
                            }
                            row = row.parentElement;
                        }
                        const around = marginBox(outer) - hug.getBoundingClientRect().width;
                        if (row && getComputedStyle(row).display === "grid") {
                            const one = Math.ceil(2 * side + 12 + round + around);
                            row.setAttribute("data-hug-pair", "");
                            // (THE TWO CHAPTERS ON THE PAGE'S MIDDLE (owner, 2026-12-02 21:49 UTC+2, a laptop's Identity System: "align them in the center"): the two
                            // columns alone, centred in the row under the title; the Inventory and Completed row spans them.)
                            row.style.gridTemplateColumns = one + "px " + one + "px";
                            row.style.justifyContent = "center";
                        }
                    }
                }
            }
            if (hug) {
                railsBesideFrames(box);
                // (Its heading on one line over the tiles it hugs: fitHeading.)
                hug.querySelectorAll<HTMLElement>(":scope .answer-column-label, :scope .tiles-frame-head .field-group-title").forEach(heading => {
                    if (heading.closest(".section-tile-dialog") === null) {
                        fitHeading(heading);
                    }
                });
                unifyHeadings(box.closest<HTMLElement>(".conversation-card"));
            }
            box.style.setProperty("--quad-max-side", Math.max(side, vertical ? 72 : 120) + "px");
            // (ONE TILE WIDTH ON EVERY PAGE AND DIALOG (owner, 2026-11-30 16:37 UTC+2, round 14: "On tiles, use the same width"): the page's side is the dialogs' too, read from the root by 09-segment-frame-and-dialogs.css.)
            document.documentElement.style.setProperty("--page-tile-side", Math.max(side, vertical ? 72 : 120) + "px");
            // The type of the four tiles from the type scale by their size: 24px titles and 18px lists from 250px a side, else 18px and 14px.
            // (EVERY CHAPTER HAS THE SAME TYPE (owner, 2026-11-19 22:47 UTC+2, the Segment chapters): the width is the first chapter's, the one shown, so a chapter
            // measured while hidden -- 0px wide -- takes the same size as the first, and measures again when it is shown.)
            const width = first.clientWidth > 0 ? first.clientWidth : box.clientWidth;
            if (width <= 0) {
                return;
            }
            const actual = vertical ? side : Math.min((width - 12) / 2, Math.max(side, 150));
            // (THE TWO ROWS ARE 12px APART AT EVERY WINDOW HEIGHT (layout rules sections 9 and 23, the probe; owner, 2026-11-20 21:01, the conflict between the two rules resolved for 12px
            // at 21:07 UTC+2): no narrowing with the height -- the side above already keeps the 12px.)
            box.style.removeProperty("--space-card");
            // (The page arrows stand level with the gap between the tile rows: they measure again now that the tiles have their size.)
            window.requestAnimationFrame(() => window.dispatchEvent(new Event("tiles-fit")));
            if (actual >= 250) {
                box.setAttribute("data-large", "");
            } else {
                box.removeAttribute("data-large");
            }
        };
        fit();
        window.addEventListener("resize", fit);
        // (A chapter shown after the page opened -- the carousel's next Segment -- gets its width then: it fits again.)
        const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => fit());
        watch?.observe(box);
        return () => {
            window.removeEventListener("resize", fit);
            watch?.disconnect();
            // (The next page sets its own frames' span, or has none: its rail then stands beside the page's width.)
            box.closest<HTMLElement>(".conversation-page")?.style.removeProperty("--rail-frame-span");
            box.closest<HTMLElement>(".conversation-page")?.style.removeProperty("--rail-frame-shift");
            setTilesPage(box.closest<HTMLElement>(".conversation-page"), null);
        };
    }, [big, bigRows, across]);

    const open = tiles.find(tile => tile.id === openId) ?? null;
    const openRef = useRef(open);
    openRef.current = open;

    // A tile whose dialog has been left, and which holds nothing the user wrote, is taken away (an empty card is not kept).
    const lastOpenId = useRef<string | null>(null);
    useEffect(() => {
        const was = lastOpenId.current;
        lastOpenId.current = openId;
        if (was !== null && was !== openId) {
            latest.current.find(tile => tile.id === was)?.discardIfBlank?.();
        }
    }, [openId]);
    // (Left with the layer under it too: Escape closes every layer at once, and these tiles go with their dialog still open -- the Strategic Period's Themes. A blank
    // Theme stayed at each "+", nine of them, then the page failed; layout check, 2026-11-21.)
    useEffect(() => () => {
        const was = lastOpenId.current;
        lastOpenId.current = null;
        if (was !== null) {
            latest.current.find(tile => tile.id === was)?.discardIfBlank?.();
        }
    }, []);

    // The shape counts every tile but the tail one (if any), which is placed beside the last of them.
    const others = tiles.filter(tile => !tile.tail);
    const shape = rowOfFour ? 4 : big && threeLarge ? 2 : gridColumns(others.length);
    const placement = others.length < tiles.length ? tailPlacement(others.length, shape) : null;
    const columns = placement ? placement.columns : shape;
    const rows = placement ? Math.max(placement.row, Math.ceil(others.length / shape)) : Math.ceil(others.length / shape);

    // Focus goes back to the tile that opened the dialog.
    const wasOpen = useRef(false);
    useLayoutEffect(() => {
        if (open) {
            wasOpen.current = true;
        } else if (wasOpen.current) {
            wasOpen.current = false;
            restoreFocus(opener.current, openedByPointer.current);
        }
    }, [open]);

    const latest = useRef(tiles);
    latest.current = tiles;

    useEffect(() => { trackPointer(); }, []);

    const openDialog = (tile: SectionTile, from: HTMLElement | null, box: string | null = null, pointer = false) => {
        tile.opening?.();
        // (Its card wholly in view first, where the window can show it whole: a lower chapter half under the window's foot (768px, the chapters one under
        // another) is scrolled up, so the dialog covers the whole card -- dialogFrame covers only what the window shows; layout check, 2026-11-14.)
        if (from) {
            revealSection(from);
        }
        opener.current = from;
        openedByPointer.current = pointer;
        setOpenBox(box);
        setOpenId(tile.id);
    };

    /* A floating card: THAT card alone, centred (FloatingCard). `centre` says over what: the page's card area, the card of the
       page the tile stands in (a card just added), or the tile's group (the Workspace). */
    const openFloating = (tile: SectionTile, id: string, from: HTMLElement, centre: FloatingCentre, fresh = false, pointer = false, linked = false, alone = false, under = false) => {
        tile.opening?.();
        openedByPointer.current = pointer;
        // The column of the page the tile stands in (Infrastructure's card or Offering's Capability's), or -- the Workspace -- its tile group.
        const anchor = centre === "group"
            ? from.closest<HTMLElement>(".section-tiles-box")
            // (A tile inside a dialog -- a channel of the Channels dialog, a category of a section -- opens its card on the half of the page it is NOT in, as a box's
            // card does (acrossFrom); a tile on the page, over the other column.)
            : acrossFrom(from) ?? otherColumn(sectionAnchor(from));
        setFloating({ tileId: tile.id, id, opener: from, anchor, fresh, linked, alone, under });
    };

    /** What pressing a tile opens: its card (a tile of one), a new blank card (a tile of none), or its dialog. */
    const openTile = (tile: SectionTile, from: HTMLElement, pointer: boolean) => {
        if (tile.press) {
            tile.press();
            return;
        }
        if (tile.direct && tile.cardFor) {
            openFloating(tile, tile.direct, from, "group", false, pointer);
        } else if (cardsFloatOnly(tile) && (!tile.view || tile.lone) && tile.holds && tile.holds.length === 1) {
            // A tile connected with exactly ONE card opens that card, floating (a view's too, where it would show that card alone: `lone`).
            openFloating(tile, tile.holds[0], from, "column", false, pointer);
        } else if (cardsFloatOnly(tile) && !tile.view && tile.holds && tile.holds.length === 0 && tile.add) {
            // A tile with none: one blank card is made and opened (taken away again if left blank).
            openFloating(tile, tile.add.onAdd(), from, "column", true, pointer);
        } else {
            openDialog(tile, from, null, pointer);
        }
    };

    // The dialog this set of tiles stands in was opened on one of them (a link or a "+" of the tile above it names it): that one opens at once.
    const initialBox = useContext(InitialBoxContext);
    const stackUnder = useContext(StackUnderContext);
    const initialOpened = useRef(false);
    // (Until it has opened, the dialog these tiles stand in is not shown: the card asked for is the first thing seen.)
    const [initialPending, setInitialPending] = useState(initialBox !== null);
    useEffect(() => {
        const timer = window.setTimeout(() => setInitialPending(false), 800);
        return () => window.clearTimeout(timer);
    }, []);
    useEffect(() => {
        if (initialOpened.current || !initialBox) {
            return;
        }
        const found = latest.current.find(tile => tile.id === initialBox);
        if (found) {
            initialOpened.current = true;
            // (After the dialog it stands in has taken its place and size.)
            window.setTimeout(() => {
                // (From its own tile, as if pressed: the dialog takes its place and size from it.)
                const from = document.querySelector<HTMLElement>(`.section-tile[data-tile="${CSS.escape(found.id)}"]`) ?? opener.current ?? document.body;
                openTile(found, from, false);
                setInitialPending(false);
            }, 0);
        }
    });

    // A card or a section asked for from another card (OPEN_EVENT).
    useEffect(() => {
        const answer = (event: Event) => {
            const request = (event as CustomEvent<OpenRequest>).detail;
            const found = request.anchor
                ? latest.current.find(tile => (tile.anchor ?? "").split(" ").includes(request.anchor!))
                : latest.current.find(tile => tile.id === request.tile) ?? latest.current.find(tile => !!request.card && tile.holds?.includes(request.card));
            if (!found) {
                return;
            }
            // (Where the tiles are not drawn, the card is called from the page's first column: it opens over the second.)
            const from = opener.current ?? (cardsOnly ? document.querySelector<HTMLElement>(".answer-columns.business-capability > .business-foundation-card") : null) ?? document.body;
            if (request.card && found.cardFor) {
                // (Over the other column of the tile that holds it, where it stands on the page: at the one level of every card.)
                openFloating(found, request.card, document.querySelector<HTMLElement>(`.section-tile[data-tile="${CSS.escape(found.id)}"]`) ?? from, "column", request.fresh === true, false, request.alone !== true && request.under !== true, request.alone === true, request.under === true);
            } else if (request.box || request.anchor) {
                setFloating(null);
                // (From its own tile where it stands on screen: the dialog takes its place and size from it, not from the page.)
                openDialog(found, document.querySelector<HTMLElement>(`.section-tile[data-tile="${CSS.escape(found.id)}"]`) ?? from, request.box);
            }
        };
        document.addEventListener(OPEN_EVENT, answer);
        return () => document.removeEventListener(OPEN_EVENT, answer);
    });

    const closeFloating = () => {
        const current = floating;
        setFloating(null);
        if (!current) {
            return;
        }
        const tile = latest.current.find(candidate => candidate.id === current.tileId);
        // A card added by the "+" and left completely blank is removed again.
        const remover = blank ?? current.remover ?? tile?.add;
        if (current.fresh && remover?.isBlank(current.id)) {
            remover.onRemove([current.id]);
        }
        // (The focus goes back once the page is no longer inert: after this render. Where a dialog is still open under the card, it is the dialog's.)
        refocus.current = openRef.current ? null : current.opener;
    };
    const refocus = useRef<HTMLElement | null>(null);
    useEffect(() => {
        if (!floating && refocus.current) {
            restoreFocus(refocus.current, openedByPointer.current);
            refocus.current = null;
        }
    }, [floating]);

    const floatingTile = floating ? tiles.find(tile => tile.id === floating.tileId) ?? null : null;
    const floatingCard = floating && floatingTile?.cardFor ? floatingTile.cardFor(floating.id) : null;

    // The button last pressed, kept so that a card opened from a dialog's box knows which box it was.
    const lastPressed = useRef<HTMLElement | null>(null);
    useEffect(() => {
        const press = (event: MouseEvent) => {
            lastPressed.current = (event.target as HTMLElement | null)?.closest?.<HTMLElement>("button, [role=button]") ?? null;
        };
        document.addEventListener("click", press, true);
        return () => document.removeEventListener("click", press, true);
    }, []);

    // THE TILE THAT OPENED A CARD stands out while the card is open: a steady halo in the card's tint (the incomplete card's glow, not flashing), and a link
    // that opened it is bold.
    const openerHue = floatingTile?.channel || (floating && floatingTile?.isChannelCard?.(floating.id)) ? CHANNEL_TILE_HUE : hue;
    const openerEl = floating?.pressed?.isConnected ? floating.pressed : floating?.opener ?? null;
    const floatingId = floating?.id ?? null;
    useEffect(() => {
        if (!openerEl || !openerEl.isConnected) {
            return;
        }
        // The tile or box that holds the card now open (it follows the card when the arrows step to another): found by the card's id; else the control that opened it.
        // (A founder's card is held as "founder-" and its id; its box and its line are named by the id alone.)
        const keys = floatingId ? [floatingId, floatingId.replace(/^founder-/, "")].map(id => CSS.escape(id)) : [];
        const find = (build: (key: string) => string) => keys.map(key => document.querySelector<HTMLElement>(build(key))).find(element => !!element) ?? null;
        const box = find(key => `[data-card-box="${key}"]`);
        const block = find(key => `.section-tile [data-card="${key}"]`);
        // The line of a tile's list that opens this card: the underline moves with the card as the arrows step.
        // (A line inside a card tile first -- a tile shared by several cards --, then a line of a master tile's list.)
        const lines = keys.flatMap(key => [...document.querySelectorAll<HTMLElement>(`.section-tile-link[data-link="${key}"]`)]);
        const cardBoxOf = (element: HTMLElement) => element.closest(".section-tile-slot")?.querySelector<HTMLElement>("[data-card-box]") ?? null;
        const line = lines.find(element => !!cardBoxOf(element)) ?? lines[0] ?? null;
        const own = openerEl.closest<HTMLElement>(".section-tile") ?? openerEl.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile") ?? null;
        // (A card that shares its tile with others -- one subchannel, several Offerings' cards -- is found by its line: the tile holding the line is haloed.)
        const tile = box ?? (line ? cardBoxOf(line) : null) ?? line?.closest(".section-tile-slot")?.querySelector<HTMLElement>(".section-tile") ?? own;
        const marked = [tile, block].filter((element): element is HTMLElement => !!element);
        marked.forEach(element => {
            element.setAttribute("data-opener-tile", "");
            element.style.setProperty("--opener-hue", String(openerHue));
        });
        // (The line is marked where no box holds the card, or where the line stands inside the box: a tile shared by several cards.)
        const link = box ? (line && cardBoxOf(line) === box ? line : null) : line ?? openerEl;
        link?.setAttribute("data-opener", "");
        // THE ROWS OF A TABLE THAT HOLD THE CARD (data-card-row: a Journey Stage's subchannel; owner, 2026-11-16 23:58 and 2026-11-17 00:16, "the whole row should be
        // highlighted"): the row framed whole, edge to edge, in the links' blue -- every cell of it but one that spans other cards' rows too (a channel of several
        // subchannels) --, and followed by the dialog.
        const rows = keys.flatMap(key => [...document.querySelectorAll<HTMLElement>(`[data-card-row="${key}"]`)]);
        const cells = rows.flatMap(row => {
            const own = [...row.children].filter((cell): cell is HTMLElement => cell instanceof HTMLElement && !((cell as HTMLTableCellElement).rowSpan > 1));
            own.forEach((cell, at) => cell.setAttribute("data-opener-cell", [at === 0 ? "first" : "", at === own.length - 1 ? "last" : ""].filter(Boolean).join(" ") || "middle"));
            return own;
        });
        // THE DIALOG FOLLOWS THE ARROWS (owner, 2026-11-16 19:18): the marked tile scrolls into view behind the card, smoothly, the least it can; at once where motion is reduced.
        const reduced = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // (Inside a layer only: the page under an open layer never scrolls (layout rules section 10, "Scrolling is global") -- a page tile behind the card stays where
        // it is, so the card keeps standing on its row; 2026-11-20, a stacked page at 768 slid under its card.)
        const follow = cells[0] ?? tile ?? block ?? line;
        if (follow?.closest(".section-tile-overlay, .floating-card-host")) {
            // (A TABLE'S FRAMED ROW stands in the middle of the view, the same level row after row, so the eye never goes to the window's top or foot: owner,
            // 2026-11-20 18:35 UTC+2, "I want the indicator frame to stay within a level range". A tile is brought in the least it can.)
            follow.scrollIntoView?.({ block: cells[0] ? "center" : "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
        }
        return () => {
            marked.forEach(element => {
                element.removeAttribute("data-opener-tile");
                element.style.removeProperty("--opener-hue");
            });
            link?.removeAttribute("data-opener");
            cells.forEach(cell => cell.removeAttribute("data-opener-cell"));
        };
    }, [openerEl, openerHue, floatingId]);

    // THE CAROUSEL: the arrows beside the layer opened last. A floating card goes through the cards of its tile (or of its box, where it was opened from one); a
    // dialog goes through the tiles of the section, the ones that have something to open (a tile of none would make a blank card).
    // (The box is the one it was opened from, where that box told it its cards -- a group inside a category, Equipment / Production Machinery: the owner's bug,
    // 2026-11-19, the arrows went on into Devices & Tools while the dialog stayed on Production Machinery.)
    const openedBox = floating?.siblings && floating.siblings.includes(floating.id) ? floating.siblings : undefined;
    const boxCards = floating && floatingTile ? openedBox ?? Object.values(floatingTile.boxHolds ?? {}).find(ids => ids.includes(floating.id)) : undefined;
    const siblingCards = floating && floatingTile ? (boxCards ?? floatingTile.holds ?? []) : [];
    const goFloating = (nextId: string) => {
        if (!floating || siblingCards.length < 2) {
            return;
        }
        // (A card made a moment ago and left blank is taken away, as on closing it.)
        const remover = blank ?? floating.remover ?? floatingTile?.add;
        if (floating.fresh && remover?.isBlank(floating.id)) {
            remover.onRemove([floating.id]);
        }
        setFloating({ ...floating, id: nextId, fresh: false, linked: false });
    };
    const stepFloating = (direction: 1 | -1) => {
        if (!floating || siblingCards.length < 2) {
            return;
        }
        const at = siblingCards.findIndex(item => item === floating.id || item === "founder-" + floating.id);
        goFloating(siblingCards[(at + direction + siblingCards.length) % siblingCards.length]);
    };
    // (A card's bullet says its place: the tile's own name for its cards, and its number.)
    // (A card's bullet says its NAME, as its name cell holds it -- the tile's own name for it, or the line of the tile that opens it -- and, while it has none, its group and number.)
    const cardName = (id: string): string => {
        const named = floatingTile?.nameFor?.(id)?.trim() || cardNameOf(id);
        if (named) {
            return named;
        }
        const at = floatingTile?.links?.findIndex(link => !!link && "card" in link && link.card === id) ?? -1;
        const line = at >= 0 ? floatingTile?.items?.[at] : undefined;
        return line ? plainTitle(line).replace(/\*\*/g, "").trim() : "";
    };
    // (Never "Card 2": a card with no name of its own takes the line of the tile that lists it, in the tile's order; else its group's name.)
    const lineAt = (at: number): string => {
        const line = floatingTile?.items && floatingTile.items.length === siblingCards.length ? floatingTile.items[at] : undefined;
        return line ? plainTitle(line).replace(/\*\*/g, "").trim() : "";
    };
    const floatingItems = siblingCards.map((id, at) => ({ id, missing: !!shownIncomplete?.has(id) || !!shownIncomplete?.has(id.replace(/^founder-/, "")), label: cardName(id) || cardName(id.replace(/^founder-/, "")) || lineAt(at) || (floatingTile?.groupFor?.(id) ?? floatingTile?.group ?? floatingTile?.title ?? "") }));
    const floatingAt = floating ? siblingCards.findIndex(item => item === floating.id || item === "founder-" + floating.id) : -1;
    const steppable = tiles.filter(tile => !(cardsFloatOnly(tile) && !tile.view && tile.holds && tile.holds.length === 0 && tile.add) && !tile.direct);
    const goDialog = (next: SectionTile) => {
        const from = opener.current ?? document.body;
        setOpenId(null);
        openTile(next, from, openedByPointer.current);
    };
    const stepDialog = (direction: 1 | -1) => {
        if (!open || steppable.length < 2) {
            return;
        }
        const at = steppable.findIndex(tile => tile.id === open.id);
        goDialog(steppable[(at + direction + steppable.length) % steppable.length]);
    };

    // The card is gone (its x was pressed) after it was shown: nothing floats any more.
    const shown = useRef<string | null>(null);
    useEffect(() => {
        const key = floating ? floating.tileId + ":" + floating.id : null;
        if (key !== null && floatingCard) {
            shown.current = key;
        } else if (key !== null && shown.current === key) {
            shown.current = null;
            setFloating(null);
        } else if (key === null) {
            shown.current = null;
        }
    }, [floating, floatingCard]);

    return (
        <>

            {/* The box is the size container the tiles measure (a third of its width, less
                the gaps); the group inside is the grid. */}
            {!cardsOnly && (
            <div ref={quadBox} className={"section-tiles-box" + (big ? " section-tiles-quad" : "") + (small ? " section-tiles-small" : "")}>
            <div
                className="section-tiles"
                data-initial-pending={initialPending ? "" : undefined}
                role="group"
                aria-label={label}
                style={{ "--tile-columns": columns } as CSSProperties}
            >
                {tiles.map(tile => {
                    const at = tile.tail && placement
                        ? { row: placement.row - 1, column: placement.column - 1 }
                        : { row: Math.floor(others.indexOf(tile) / shape), column: others.indexOf(tile) % shape };
                    return (
                        <TileSlot
                            key={tile.id}
                            tile={tile}
                            incomplete={shownIncomplete}
                            at={at}
                            columns={columns}
                            rows={rows}
                            style={{
                                ...(tile.channel ? { "--strategy-theme-hue": CHANNEL_TILE_HUE } : tile.hue !== undefined ? { "--strategy-theme-hue": tile.hue } : {}),
                                ...(tile.colour ? { "--tile-colour": tile.colour } : {}),
                                // (With a tail tile every tile is placed by hand: the tail's cell may be the shape's extra column.)
                                ...(placement ? { gridRow: at.row + 1, gridColumn: at.column + 1 } : {})
                            } as CSSProperties}
                            onOpen={(from, pointer) => openTile(tile, from, pointer)}
                            onLink={(link, from, pointer) => {
                                if ("go" in link) {
                                    link.go();
                                } else if ("box" in link) {
                                    openDialog(tile, from, link.box, pointer);
                                } else {
                                    openFloating(tile, link.card, from, "column", false, pointer);
                                }
                            }}
                            onAdd={(from, pointer) => {
                                if (tile.add && tile.cardFor) {
                                    openFloating(tile, tile.add.onAdd(), from, "column", true, pointer);
                                } else if (tile.add && tile.addOpensDialog) {
                                    openDialog(tile, from, tile.add.onAdd(), pointer);
                                }
                            }}
                        />
                    );
                })}
                {trailing}
            </div>
            </div>
            )}

            {open && (
                <TileDialog
                    key={open.id}
                    tile={open}
                    opener={opener.current}
                    initialBox={openBox}
                    hue={open.channel ? CHANNEL_TILE_HUE : open.hue ?? hue}
                    step={steppable.length > 1 && steppable.some(tile => tile.id === open.id) ? { what: "section", previous: () => stepDialog(-1), next: () => stepDialog(1), items: steppable.map(tile => ({ id: tile.id, label: tile.title })), current: steppable.findIndex(tile => tile.id === open.id), go: (id: string) => { const target = steppable.find(tile => tile.id === id); if (target && target.id !== open.id) { goDialog(target); } } } : undefined}
                    onClose={() => setOpenId(null)}
                    onOpenCard={cardsFloatOnly(open) ? (id, caption, remover, pointer, fresh, siblings) => {
                        // A card chosen in the dialog's grid (or made by a box's "+"): the dialog closes and the card floats on its section part,
                        // under the box's name (the tile's where none is given).
                        // (The dialog STAYS under the card: Back returns to it, as to the view the card was opened from; Escape closes every layer.)
                        const from = opener.current ?? document.body;
                        openedByPointer.current = pointer;
                        open.opening?.();
                        setFloating({ tileId: open.id, id, opener: from, pressed: lastPressed.current, anchor: acrossFrom(lastPressed.current) ?? otherColumn(sectionAnchor(from)), fresh, caption, remover, siblings });
                    } : null}
                />
            )}

            {floating && floatingTile && floatingCard && (
                // (A card chosen on a floating card -- an Objective on its Goal's card -- takes its place: the tile that holds both answers.)
                <OpenCardContext.Provider value={(id, caption, remover, pointer, fresh) => {
                    openedByPointer.current = pointer;
                    setFloating(current => current ? { ...current, id, caption, remover, fresh, linked: true } : current);
                }}>
                <FloatingCards
                    key={floating.tileId + ":" + floating.id}
                    anchor={floating.anchor}
                    fresh={floating.fresh}
                    pair={floating.under && stackUnder !== null}
                    hue={floatingTile.channel || floatingTile.isChannelCard?.(floating.id) ? CHANNEL_TILE_HUE : floatingTile.hueFor?.(floating.id) ?? hue}
                    incomplete={!!shownIncomplete?.has(floating.id)}
                    label={floatingTile.title}
                    attrs={{ "data-floating": floating.tileId, "data-card-id": floating.id, ...(floating.under && stackUnder ? { "data-pair": stackUnder.item.key } : {}) }}
                    step={!floating.fresh && !floating.alone && !floating.under && floatingTile.id !== "overview" && floatingTile.id !== "completed" && siblingCards.length > 1 && siblingCards.some(item => item === floating.id || item === "founder-" + floating.id) ? { what: "card", previous: () => stepFloating(-1), next: () => stepFloating(1), items: floatingItems, current: floatingAt, go: (id: string) => { if (id !== floating.id) { goFloating(id); } } } : undefined}
                    cards={(() => {
                        // (A requirement and the expense it made are drawn together only where a LINK was pressed -- the tile's link, a card's link symbol; opened by its own tile or box, a card is alone.)
                        const pair = floating.linked ? floatingTile.pairOf?.(floating.id) : null;
                        // (A tile marked `bareCards`: a card opened from its own dialog carries no box name above it -- the dialog's heading already says it, with its "i"; owner, 2026-11-12 17:33.)
                        const repeats = (caption: string) => !!floatingTile.bareCards && openId === floatingTile.id && caption === (floatingTile.groupFor?.(floating.id) ?? floatingTile.group ?? floatingTile.title);
                        // (A card floating over its own open dialog leaves out the dialog's "i": the dialog's heading already carries it (Interface 9 s3.7).)
                        const noteOf = (id: string) => {
                            const note = floatingTile.noteFor?.(id) ?? floatingTile.note;
                            return openId === floatingTile.id && note === floatingTile.note ? undefined : note;
                        };
                        const one = (id: string, caption: string, node: ReactNode) => ({ key: id, caption: repeats(caption) ? "" : caption, kind: floatingTile.kindFor?.(id) ?? floatingTile.cardKind ?? "card" as const, node, note: noteOf(id) });
                        if (floating.under && stackUnder) {
                            return [stackUnder.item, one(floating.id, floatingTile.captionFor?.(floating.id) ?? floating.caption ?? floatingTile.groupFor?.(floating.id) ?? floatingTile.group ?? floatingTile.title, floatingCard)];
                        }
                        if (pair) {
                            const parent = floatingTile.cardFor?.(pair.parent.id);
                            const child = floatingTile.cardFor?.(pair.child.id);
                            if (parent && child) {
                                return [one(pair.parent.id, pair.parent.caption, parent), one(pair.child.id, pair.child.caption, child)];
                            }
                        }
                        return [one(floating.id, floatingTile.captionFor?.(floating.id) ?? floating.caption ?? floatingTile.groupFor?.(floating.id) ?? floatingTile.group ?? floatingTile.title, floatingCard)];
                    })()}
                    onClose={() => { closeFloating(); if (floating.under) { stackUnder?.clear(); } }}
                />
                </OpenCardContext.Provider>
            )}

        </>
    );

}

/**
 * A PAGE TILE (docs/08-design/02-layout-rules.md, "Tile anatomy" and "Reactions"): the tile's own button (title, the "+" of an empty
 * section), the list of what it includes as real controls laid over it, and -- on the tiles that take new cards -- a "+"
 * box at the lower right. They stand in one slot, the grid item, which is what scales on hover and focus: 150%, the other
 * tiles staying where they are, from the corner (or edge) that keeps it inside its card.
 */
/** The chapter frame a page's master tiles stand in, which hugs them in the vertical layout: a Segment's chapter (its title band and its two groups), else the card. */
/**
 * THE PAGE'S RAILS STAND BESIDE ITS FRAMES (owner, 2026-11-22 21:23 UTC+2: "What's happened to the rails?"): the chapters hug their tiles, so the page tab
 * stands against the outermost frame, not against the page's width, and shows its names where the room beside that frame holds them (BulletRail). The span is
 * the width, centred on the window, that the frames take: --rail-frame-span on the page (bullet-rail.css); a page with no hugging frame keeps --card-width.
 */
function railsBesideFrames(box: HTMLElement): void {
    const page = box.closest<HTMLElement>(".conversation-page");
    const frames = [...new Set(Array.from(box.closest(".conversation-card")?.querySelectorAll<HTMLElement>(".section-tiles-quad") ?? []).map(quad => chapterOf(quad)).filter((frame): frame is HTMLElement => !!frame && frame.getClientRects().length > 0))];
    if (!page || frames.length === 0) {
        return;
    }
    const middle = window.innerWidth / 2;
    const reach = Math.max(...frames.map(frame => {
        const r = frame.getBoundingClientRect();
        return Math.max(middle - r.left, r.right - middle);
    }));
    // (THE RIGHT RAIL ON THE CHAPTER'S RIGHT EDGE (owner, 2026-11-23 20:41 UTC+2: "The upper right page tag should be attached to the chapter"): how far the frames
    // end before the rail's room at the title rule's right end, read by bullet-rail.css.)
    // (Where the title stands in the header its rule is hidden: the page's card gives the same ends -- owner, 2026-11-26, "Why there is gap between the chapter card
    // and the tag?", the 1366 x 640 laptop.)
    const drawnRule = document.querySelector<HTMLElement>(".interview-header .interview-divider")?.getBoundingClientRect();
    const rule = drawnRule && drawnRule.width > 0 ? drawnRule : page.querySelector<HTMLElement>(".conversation-card")?.getBoundingClientRect();
    const insetValue = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-inset"));
    const inset = Number.isFinite(insetValue) ? insetValue : 54;
    const end = Math.max(...frames.map(frame => frame.getBoundingClientRect().right));
    const shift = rule ? Math.max(0, Math.round(rule.right - inset - end)) + "px" : "0px";
    if (page.style.getPropertyValue("--rail-frame-shift") !== shift) {
        page.style.setProperty("--rail-frame-shift", shift);
    }
    const span = Math.ceil(2 * reach) + "px";
    if (page.style.getPropertyValue("--rail-frame-span") !== span) {
        page.style.setProperty("--rail-frame-span", span);
        // (The rail measures its room again: its names show where they now fit.)
        measureAgainNextFrame();
    }
}

function chapterOf(box: HTMLElement): HTMLElement | null {
    return box.closest<HTMLElement>(".segment-chapter") ?? box.closest<HTMLElement>(".business-foundation-card");
}

function TileSlot({
    tile, at, columns, rows, style, onOpen, onLink, onAdd, incomplete
}: {
    tile: SectionTile;
    incomplete?: ReadonlyMap<string, readonly string[]>;
    /** Its cell in the group (0 based). */
    at: { row: number; column: number };
    columns: number;
    rows: number;
    style: CSSProperties;
    onOpen: (from: HTMLElement, pointer: boolean) => void;
    onLink: (link: TileLink, from: HTMLElement, pointer: boolean) => void;
    onAdd: (from: HTMLElement, pointer: boolean) => void;
}) {
    // Where it scales from (see useTileAim): the corner, edge or centre of its place in the group.
    const { slot, aimHandlers } = useTileAim(at, columns, rows);

    // The lines that hold an incomplete card go FIRST (the order of the links follows), each with what is missing.
    const baseItems = !tile.empty && tile.items && tile.items.length > 0 ? tile.items : null;
    const missingOf = (link: TileLink | undefined): readonly string[] | undefined => {
        if (!link || !incomplete) {
            return undefined;
        }
        if ("card" in link) {
            return incomplete.get(link.card);
        }
        if (!("box" in link)) {
            return undefined;
        }
        const inside = (tile.boxHolds?.[link.box] ?? []).filter(id => incomplete.has(id));
        return inside.length > 0 ? inside.flatMap(id => incomplete.get(id) ?? []) : undefined;
    };
    const missingAt = (index: number) => tile.itemAlerts?.[index] ?? missingOf(tile.links?.[index]);
    const order = baseItems ? baseItems.map((_, index) => index).sort((one, other) => Number(!!missingAt(other)) - Number(!!missingAt(one)) || one - other) : [];
    const items = baseItems ? order.map(index => baseItems[index]) : null;
    const orderedLinks = baseItems && tile.links ? order.map(index => tile.links![index]) : tile.links;
    const alerts = baseItems ? order.map(index => missingAt(index)) : undefined;
    const marks = baseItems && tile.itemMarks ? order.map(index => tile.itemMarks![index]) : undefined;
    // (A card the tile holds that is not on a line of it -- one with no name yet -- lights the tile all the same.)
    const held = [...(tile.holds ?? []), ...Object.values(tile.boxHolds ?? {}).flat()];
    const anyAlert = (!!alerts && alerts.some(entry => !!entry)) || (!!incomplete && held.some(id => incomplete.has(id)));

    return (
        <Tile
            ref={slot}
            frame={{
                className: "section-tile-slot" + (tile.diagram ? " section-tile-slot-diagram" : "") + (tile.inactive ? " section-tile-slot-empty" : "") + ((tile.add && (tile.cardFor || tile.addOpensDialog)) || tile.plus ? " section-tile-slot-plus" : "") + (tile.sentence ? " section-tile-slot-sentence" : "") + (anyAlert ? " card-tile-incomplete" : ""),
                style,
                "data-column": at.column,
                "data-row": at.row,
                ...aimHandlers
            }}
            face={<TileFace title={tile.title} empty={tile.empty} glyph={!(tile.add && tile.cardFor)} icon={tile.titleIcon} mark={tile.titleMark} />}
            picture={tile.picture ? <span className="section-tile-picture" aria-hidden="true">{tile.picture}</span> : undefined}
            className={"section-tile" + (tile.diagram ? " section-tile-diagram" : "") + (tile.inactive ? " section-tile-inactive" : "") + (tile.channel ? " section-tile-channel" : "") + (tile.completed ? " section-tile-completed" : "")}
                data-tile={tile.id}
                data-field-section={tile.section}
                data-anchor={tile.anchor}
                data-rail={tile.rail}
                data-also={tile.also && tile.also.length > 0 ? tile.also.join(" ") : undefined}
                data-holds={tile.holds && tile.holds.length > 0 ? tile.holds.join(" ") : undefined}
                aria-haspopup="dialog"
                aria-label={tileName(tile.title, tile.empty ? [] : tile.items)}
                data-tail={tile.tail ? "" : undefined}
                onClick={(event) => {
                    // A block of the tile's picture (a colour, an image, a typeface) that names its card opens that card.
                    const hit = (event.target as HTMLElement).closest<HTMLElement>("[data-card]");
                    if (hit?.dataset.card && tile.cardFor) {
                        onLink({ card: hit.dataset.card }, hit, event.detail > 0);
                        return;
                    }
                    onOpen(event.currentTarget, event.detail > 0);
                }}
            >
            {items && (
                <TileLinks
                        items={items}
                        links={orderedLinks}
                        alerts={alerts}
                        marks={marks}
                        title={tile.title}
                        onLink={onLink}
                        onPlain={(event) => {
                            // (Text that scrolls is under the pointer, not the tile's button: a press on it is a press on the tile.)
                            const button = (event.currentTarget as HTMLElement).closest(".section-tile-slot")?.querySelector<HTMLElement>(":scope > .section-tile");
                            if (button) {
                                onOpen(button, event.detail > 0);
                            }
                        }}
                    />
            )}
            {tile.add && (tile.cardFor || tile.addOpensDialog) && (
                <TilePlus
                    what={tile.add.label}
                    title={tile.title}
                    disabled={tile.add.disabled}
                    onClick={(event) => onAdd(event.currentTarget, event.detail > 0)}
                />
            )}
            {tile.plus && (
                <TilePlus
                    what="Subchannel"
                    title={tile.title}
                    onClick={(event) => { tile.plus?.(); if (!tile.press) { onOpen(event.currentTarget.parentElement?.querySelector<HTMLElement>(":scope > .section-tile") ?? event.currentTarget, event.detail > 0); } }}
                />
            )}
        </Tile>
    );
}
