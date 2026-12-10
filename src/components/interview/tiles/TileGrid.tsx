import { CSSProperties, ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";

import { isPhone, useSidewaysTablet, useVerticalAcross } from "../../../hooks/useVerticalLayout.ts";

import { TILE_GAP, pageTileSide, useTilesAcross } from "./CardTile.tsx";

/**
 * THE TILE GRID of a dialog or page view (a section's tiles, a category's, a group's, a picture's boxes): the page's own tile size, as many across as fit, the tiles growing inwards (`inwardOrigin`). It draws the grid's box and gives its tiles the number across; the tiles are `children`, a function of it. `threeAcross` sizes the tiles to the card they stand in: three across, however wide it is (the Strategy cards' Goals, Objectives and Metrics), the tile a third of the width less the two gaps. `columns` is for a grid whose boxes keep their places: while the window has room for all those columns, they are the number across (`placed`); with less room the boxes follow one another.
 */
export default function TileGrid({ label, className, columns, threeAcross = false, bare = false, fill = false, children }: {
    label: string;
    /** Added to the grid's outer `card-boxes` box. */
    className?: string;
    columns?: number;
    threeAcross?: boolean;
    /** Only the grid's own box, with no `card-boxes` box round it and the columns left to the stylesheet (the Inventory's grid, in its own scroll). */
    bare?: boolean;
    /** The tiles, as many across as fit at the page's size, grow to fill the row to its last pixel (the Inventory: its last tile 12px before the bar; owner, 2026-11-10). */
    fill?: boolean;
    children: (grid: { across: number; placed: boolean }) => ReactNode;
}) {
    const grid = useRef<HTMLDivElement | null>(null);
    const pageSide = useMemo(pageTileSide, []);
    const fitting = useTilesAcross(grid, pageSide);
    const [fitSide, setFitSide] = useState<number | null>(null);
    // (THE VERTICAL LAYOUT (owner, 2026-11-22 09:58 UTC+2: "Two a row on tablet, one on phone"): where the page's chapters stack, a dialog's tiles and boxes stand two a row,
    // one on a phone, each the share of the grid's width; the Strategy cards' three across and the Inventory's own grid keep theirs. Layout rules section 23.)
    const vertical = useVerticalAcross();
    // (TWO A ROW IN EVERY DIALOG ON A PHONE (owner, 2026-11-28 19:19 UTC+2, phone round 6, point 3: "On mobiles, when dialogue cards include tiles, place 2 per row"): the
    // Strategic Period's Themes too, whose three across cut every title on a 390px phone; elsewhere they keep their three.)
    const phoneTwo = !bare && vertical === 2 && isPhone();
    // (TWO A ROW IN A DIALOG ON A TABLET HELD SIDEWAYS (owner, 2026-12-09 18:18 UTC+2: "in dialogue cards, there should be 2 columns (not 3)"): a dialog's grid only,
    // as the stylesheet's (07-floating-cards-and-page-layout.css); a grid on a page, the Strategy cards' three across and the Inventory keep theirs.)
    const sideways = useSidewaysTablet();
    const [inDialog, setInDialog] = useState(false);
    useLayoutEffect(() => {
        setInDialog(!!grid.current && grid.current.closest(".section-tile-dialog") !== null);
    }, []);
    const tabletTwo = sideways && inDialog && !threeAcross && !bare && !fill ? 2 : 0;
    const verticalAcross = tabletTwo || ((!threeAcross || phoneTwo) && !bare && vertical > 0 ? vertical : 0);
    // (A DIALOG ON A TOUCH SCREEN KEEPS THREE ACROSS, FILLING ITS WIDTH (owner, 2026-11-26 17:04 UTC+2, the touch proposal; "keep 3 tiles per row", 2026-11-25): where the
    // page's tiles are too small for their names (under 180px, a tablet in landscape), the dialog takes at least 640px (dialogFrame) and its three tiles share it,
    // so a finger reads every title.)
    const [touchThree, setTouchThree] = useState(false);
    useLayoutEffect(() => {
        const node = grid.current;
        setTouchThree(!!node && !threeAcross && !bare && !fill && !verticalAcross && pageSide < 180 && node.closest(".section-tile-dialog") !== null);
    }, [threeAcross, bare, fill, verticalAcross, pageSide]);
    const three = (threeAcross && !phoneTwo) || touchThree;
    useLayoutEffect(() => {
        const node = grid.current;
        if (!(three || fill || verticalAcross) || !node) {
            return;
        }
        const measure = () => {
            if (verticalAcross) {
                // (The box round the grid sets the width: the grid itself is as wide as its tiles.)
                const width = (node.parentElement ?? node).clientWidth;
                setFitSide(Math.max(72, (width - (verticalAcross - 1) * TILE_GAP) / verticalAcross - 0.01));
            } else if (fill) {
                // (The grid's own width to the fraction of a pixel: clientWidth rounds up, and the row of six then came 0.2px too wide, so the stylesheet's auto-fill
                // laid five, a tile's room empty at the row's end -- owner, 2026-11-26 20:39 UTC+2, the Inventory at 1440 x 900.)
                const width = node.getBoundingClientRect().width || node.clientWidth;
                const across = Math.max(1, Math.floor((width + TILE_GAP) / (pageSide + TILE_GAP)));
                setFitSide(Math.floor(((width - (across - 1) * TILE_GAP) / across) * 100) / 100 - 0.01);
            } else {
                setFitSide(Math.max(72, Math.floor((node.clientWidth - 2 * TILE_GAP) / 3)));
            }
        };
        measure();
        if (typeof ResizeObserver === "undefined") {
            return;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [three, fill, pageSide, verticalAcross]);
    const side = (three || fill || verticalAcross) && fitSide ? fitSide : pageSide;
    const placed = !three && !verticalAcross && columns !== undefined && fitting >= columns;
    const across = three ? 3 : verticalAcross ? verticalAcross : placed ? columns : fitting;
    const box = (
        <div
            ref={grid}
            className="section-tiles card-tile-grid"
            role="group"
            aria-label={label}
            style={(bare ? { "--section-tile-size": side + "px" } : { "--section-tile-size": side + "px", gridTemplateColumns: "repeat(" + across + ", " + side + "px)", maxWidth: "none" }) as unknown as CSSProperties}
        >
            {children({ across, placed })}
        </div>
    );
    return bare ? box : <div className={"card-boxes" + (className ? " " + className : "")}>{box}</div>;
}
