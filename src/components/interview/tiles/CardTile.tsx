import EyeButton from "../../controls/EyeButton.tsx";
import { CSSProperties, RefObject, useLayoutEffect, useRef, useState } from "react";
import Tile from "./Tile.tsx";
import { stableCardHue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { CHANNEL_TILE_HUE, TileFace, TileLinks, incompleteTitle, type ItemMark } from "./SectionTiles.tsx";
import { TilePlus } from "./TileParts.tsx";
import { useAboveTip } from "../../controls/Tooltip.tsx";
import type { FloorLink, FloorTone } from "./capabilityFloor.ts";
import { rememberCardName } from "../cards/cardNames.ts";

/*
    THE CARD TILE: the ONE tile a card is shown as wherever cards are shown as tiles -- the Inventory overlay and every grid of cards in a dialog
    (Resources, Activities, Partners, Providers, a category's, a channel's, the Completed activities). A page tile's make (TileFace: the name, its rule,
    a list of lines), 215px, in the colour of the section it stands in; the lines say where it belongs, its status and its cost; a small coloured circle
    for each link; the page tile's hover (lift, glow, transition) grown to 110% INWARDS (from the side of the grid it stands on). One component, one
    stylesheet (card-tile.css): a change here changes every place at once.
*/

export const SYMBOLS: Record<FloorLink["type"], string> = {
    activity: "Activity",
    partner: "Partner",
    provider: "Supplier",
    resource: "Resource",
    expense: "Expense",
    registration: "Registration"
};

/** The hue a tile keeps from the section it stands in on the page (a legal expense has none: the Legal Entity's neutral ground). */
export function toneHue(tone: FloorTone): number {
    return tone === "offering" ? stableCardHue("offering-capability") : tone === "channel" ? CHANNEL_TILE_HUE : stableCardHue("infrastructure");
}

/** The side of a tile on the page itself. */
export function pageTileSide(): number {
    // (The first master tile SHOWN: a page of Segments keeps the others' chapters hidden (data-segment-hidden), whose tiles measure 0 -- the dialog of a second
    // Segment's Offering then took the 215px fallback, two a row on a laptop instead of three; owner, 2026-12-10 13:02 UTC+2, Bespoke Commissions: "why only 2, why
    // the Bespoke commision has larger tiles?".)
    const tile = [...document.querySelectorAll<HTMLElement>(".answer-columns.business-capability .section-tile-slot > .section-tile")].find(node => node.offsetWidth > 0);
    // (The four tiles of a page card are scaled up to fill it, two by two: the tile of every dialog is the one a card of three across would have.)
    const quad = tile?.closest<HTMLElement>(".section-tiles-quad");
    if (quad && quad.clientWidth > 0) {
        return Math.floor((quad.clientWidth - 2 * 12) / 3 - 0.01);
    }
    return tile && tile.offsetWidth > 0 ? tile.offsetWidth : 215;
}

/** The gap between tiles (--space-card). */
export const TILE_GAP = 12;

/** How many tiles stand across a grid as wide as `ref` (as many as fit at the page's size and gap). */
export function useTilesAcross(ref: RefObject<HTMLElement | null>, side: number): number {
    const [across, setAcross] = useState(1);
    // (Watched while it is the same grid at the same side: a render of the page -- each key typed on it -- neither measures it again nor watches it anew.)
    const watched = useRef<{ node: HTMLElement; side: number; observer: ResizeObserver | null } | null>(null);
    useLayoutEffect(() => {
        const node = ref.current;
        if (watched.current && watched.current.node === node && watched.current.side === side) {
            return;
        }
        watched.current?.observer?.disconnect();
        watched.current = null;
        if (!node) {
            return;
        }
        const measure = () => setAcross(Math.max(1, Math.floor((node.clientWidth + TILE_GAP + 2) / (side + TILE_GAP))));
        measure();
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        observer?.observe(node);
        watched.current = { node, side, observer };
    });
    useLayoutEffect(() => () => {
        watched.current?.observer?.disconnect();
        watched.current = null;
    }, []);
    return across;
}

/** The transform-origin that makes a tile grow INWARDS: toward the middle of the grid it stands in. */
export function inwardOrigin(index: number, count: number, across: number): string {
    const column = index % across;
    const lastRow = Math.floor((count - 1) / across);
    const row = Math.floor(index / across);
    return (across <= 1 ? "50%" : column === 0 ? "0%" : column === across - 1 ? "100%" : "50%") + " " +
        (lastRow === 0 ? "50%" : row === 0 ? "0%" : row === lastRow ? "100%" : "50%");
}

/** A tile's circles: one per link. With `onFocus` they are buttons (a press shows only what the tile is connected to). */
export function Dots({ id, name, links, focusId, onFocus }: {
    id: string;
    name: string;
    links: readonly FloorLink[];
    focusId?: string | null;
    onFocus?: () => void;
}) {
    if (links.length === 0) {
        return null;
    }
    return (
        <span className="card-tile-symbols">
            {links.map(link => <Dot key={link.type + link.id} link={link} id={id} name={name} focusId={focusId} onFocus={onFocus} />)}
        </span>
    );
}

/** One circle: its tooltip stands above it (the app's tooltip), not wherever the browser puts a title. */
function Dot({ link, id, name, focusId, onFocus }: { link: FloorLink; id: string; name: string; focusId?: string | null; onFocus?: () => void }) {
    const text = SYMBOLS[link.type] + ": " + link.name;
    const button = useAboveTip<HTMLButtonElement>(text + ". Click to show only what " + name + " is connected to");
    const plain = useAboveTip<HTMLSpanElement>(text);
    return onFocus
        ? (
            <>
                <button
                    type="button"
                    {...button.props}
                    className={"card-tile-symbol card-tile-symbol-" + link.type}
                    aria-pressed={focusId === id}
                    aria-label={text + ", show only what " + name + " is connected to"}
                    onClick={onFocus}
                />
                {button.node}
            </>
        )
        : (
            <>
                <span
                    {...plain.props}
                    className={"card-tile-symbol card-tile-symbol-" + link.type}
                    role="img"
                    aria-label={text}
                />
                {plain.node}
            </>
        );
}

export interface CardTileProps {
    /** The card's id (the tile's `data-anchor`). */
    id: string;
    name: string;
    /** What an unnamed card is called. */
    unnamed?: string;
    /** The card's number in its list, said before its name where it has one. */
    number?: number;
    /** Which of its lines are LINKS (each opens what it names), and what a press on one does. */
    linkedLines?: readonly boolean[];
    onLine?: (index: number, pointer: boolean) => void;
    /** The card each linked line opens, by line: the line is then named by that card's id (`data-link`), so the card's carousel finds it (owner, 2026-11-16 19:18). */
    lineCards?: readonly (string | undefined)[];
    /** What the tile lists under its name. */
    lines: readonly string[];
    /** The mark of each line (a plain line has no bullet). */
    marks?: readonly (ItemMark | undefined)[];
    links?: readonly FloorLink[];
    tone: FloorTone;
    /** A hue of its own, over its tone's: an activity card an Offering made. */
    hue?: number;

    /** Keeps the hue of the card the tile stands in (see CardBox.own). */
    own?: boolean;

    /** Its lines are centred, with no bullets. */
    centred?: boolean;
    /** A finished card (a completed activity): the grey of everything completed. */
    inactive?: boolean;
    /** Not used yet (a subchannel the category offers): half transparent, as every tile with no card in it. */
    faded?: boolean;
    /** What the card lacks, when it is incomplete (CardCompleteness.ts): the tile glows red, flashing, and says so in its tooltip. */
    missing?: readonly string[];
    /** The tile's accessible name. */
    label: string;
    /** Pressing the tile. Without it the tile is only shown (a legal expense). */
    onOpen?: (pointer: boolean) => void;
    /** Where it grows from on hover (inwardOrigin). */
    origin?: string;
    /** A press on one of its circles. */
    focusId?: string | null;
    onFocus?: () => void;
    /** Its title where it differs from the tile's tooltip. */
    title?: string;
    /** A "+" box at its lower right, as a page tile has one (TilePlus): what it adds, and the add. */
    plus?: { what: string; onAdd: () => void; disabled?: boolean };
    /** The eye at its lower right, in the "+" box's place (an Offering's): whether its card is switched off, and the switch (EyeButton). */
    eye?: { label: string; off: boolean; onToggle: () => void; disabled?: boolean; title?: string };
}

export default function CardTile({ id, name, unnamed = "", number, linkedLines, onLine, lineCards, lines, marks, links = [], tone, hue, own, centred, inactive, faded, missing, label, onOpen, origin, focusId, onFocus, title, plus, eye }: CardTileProps) {
    const shown = name.trim() || unnamed;
    rememberCardName(id, shown);
    const style = { ...(tone === "legal" || own ? {} : { "--strategy-theme-hue": hue ?? toneHue(tone) }), transformOrigin: origin } as CSSProperties;
    const className = "section-tile card-tile" +
        (tone === "channel" ? " section-tile-channel" : "") +
        (tone === "legal" ? " card-tile-legal" : "") +
        (centred ? " card-tile-centred" : "") +
        (inactive ? " section-tile-completed" : "");
    const linked = !!linkedLines && !!onLine && linkedLines.some(Boolean);
    // (A tile with linked lines draws its list in a layer of its own over the tile, as a page tile does: a line is a control, the tile's button cannot hold it.)
    const face = <TileFace title={(number !== undefined ? number + ". " : "") + shown} items={linked ? undefined : lines} marks={marks} />;
    return (
        <Tile
            as={onOpen ? "button" : "div"}
            frame={{
            className: "section-tile-slot card-tile-slot" + (faded ? " section-tile-slot-empty" : "") + (plus || eye ? " section-tile-slot-plus" : "") + (missing && missing.length > 0 ? " card-tile-incomplete" : ""),
            style
            }}
            face={face}
            className={className}
            data-own={onOpen && own ? "" : undefined}
            data-anchor={id}
            data-card-box={id}
            data-opens={onOpen ? "" : undefined}
            role={onOpen ? undefined : "group"}
            aria-label={label}
            aria-description={onOpen && missing && missing.length > 0 ? incompleteTitle(missing) : undefined}
            title={(title ?? shown) + (missing && missing.length > 0 ? ". " + incompleteTitle(missing) : "")}
            onClick={onOpen ? (event) => onOpen(event.detail > 0) : undefined}
        >
            <Dots id={id} name={shown} links={links} focusId={focusId} onFocus={onFocus} />
            {linked && (
                <TileLinks
                        items={lines}
                        marks={marks}
                        links={lines.map((_, at) => linkedLines?.[at] ? { card: lineCards?.[at] ?? String(at) } : undefined)}
                        title={shown}
                        onLink={(link, _from, pointer) => {
                            const card = (link as { card: string }).card;
                            const at = lineCards ? lineCards.indexOf(card) : -1;
                            onLine?.(at >= 0 ? at : Number(card), pointer);
                        }}
                        onPlain={(event) => { (event.currentTarget as HTMLElement).closest(".section-tile-slot")?.querySelector<HTMLElement>(":scope > .section-tile")?.click(); }}
                    />
            )}
            {plus && <TilePlus what={plus.what} title={shown} disabled={plus.disabled} onClick={() => plus.onAdd()} />}
            {eye && <EyeButton className="section-tile-plus" off={eye.off} disabled={eye.disabled} aria-label={eye.label} title={eye.title ?? eye.label} onClick={(event) => { event.stopPropagation(); eye.onToggle(); }} />}
        </Tile>
    );
}
