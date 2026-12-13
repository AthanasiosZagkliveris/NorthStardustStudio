import { Fragment, MouseEvent as ReactMouseEvent, useRef } from "react";
import AddButton from "../../controls/AddButton.tsx";
import { type ItemMark } from "./SectionTileTypes.ts";
import { drawnTitle, plainTitle, brokenLines, scaleOrigin } from "./SectionTileGeometry.tsx";
import { SymbolMark, TileTitle } from "./TileTitle.tsx";
import { TileList } from "./TileList.tsx";
/*
    THE PARTS OF A TILE, in three files by job (2026-12-13, the tidy-up: "easier for anyone to opening the app's folder to locate the information"):
    tileMeasure.ts measures titles and lists once a frame, TileTitle.tsx draws the title (and its symbol), TileList.tsx the list under it. This file
    keeps the face that puts title and list together (TileFace), the "+" and the arrow keys' aim, and names them all, so every import stays as it was.
*/
export { writeIfChanged, announceTitlesUnified } from "./tileMeasure.ts";
export { SymbolMark, useTitleSlide, TileTitle } from "./TileTitle.tsx";
export { TileList, TileLinks } from "./TileList.tsx";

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
