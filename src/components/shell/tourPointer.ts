/*
    THE TOUR CARD'S ARROW (Interface 11, section 8, "Its 12px arrow points at the part"). One shared part for every stop, on every screen: the card moves along the
    side it stands on until its arrow can stand level with the part's centre, on a straight stretch of the card's edge, never in a rounded corner (where it would
    float apart from the card) and never astride the title band's lower edge (where it would take two colours). The arrow takes the colour of the part of the
    card it stands on: the title band's, or the card's ground.
*/

export interface Box { x: number; y: number; w: number; h: number }

export type CardSide = "left" | "right" | "below" | "above";

/** The arrow: a 12px square turned 45 degrees, half of it inside the card. */
export const ARROW_SIZE = 12;
/** Half its diagonal, rounded up: how far it reaches either way from its centre along the edge. */
export const ARROW_REACH = Math.ceil(ARROW_SIZE * Math.SQRT2 / 2);
/** The card's round corner (--radius-lg). */
export const CARD_CORNER = 8;
/** The nearest the arrow's centre stands to the card's corner: the corner, then the arrow's reach, clear of it. */
export const ARROW_FROM_CORNER = CARD_CORNER + ARROW_REACH + 1;
/** The room kept round the card inside the window (place's 16px). */
const EDGE = 16;

export interface Aimed {
    left: number;
    top: number;
    /** Where the arrow's box starts along the card's edge (its centre less half its size). */
    arrow: number;
    /** The arrow stands on the title band (it takes the band's colour). */
    onTitle: boolean;
}

/**
 * The card's place and its arrow, for a card placed at `spot` on `side` of `part`: `card` is its size, `band` its title band's height, `view` the window.
 * The card moves along its side only, so the gap to the part stays as placed.
 */
export function aimCard(side: CardSide, part: Box, spot: { left: number; top: number }, card: { w: number; h: number }, band: number, view: { w: number; h: number }): Aimed {
    const across = side === "left" || side === "right";
    const centre = across ? part.y + part.h / 2 : part.x + part.w / 2;
    const length = across ? card.h : card.w;
    const room = across ? view.h : view.w;
    let start = across ? spot.top : spot.left;
    // (Far enough along that the arrow clears both corners at the part's centre.)
    start = Math.min(start, centre - ARROW_FROM_CORNER);
    start = Math.max(start, centre + ARROW_FROM_CORNER - length);
    // (Beside the title band, the arrow stands wholly on it or wholly under it: the nearer of the two.)
    if (across) {
        const along = centre - start;
        if (Math.abs(along - band) < ARROW_REACH) {
            const onBand = centre - (band - ARROW_REACH);
            const underBand = centre - (band + ARROW_REACH);
            const fits = (value: number) => value <= centre - ARROW_FROM_CORNER && value >= centre + ARROW_FROM_CORNER - length;
            const choices = [onBand, underBand].filter(fits).sort((a, b) => Math.abs(a - start) - Math.abs(b - start));
            start = choices[0] ?? start;
        }
    }
    // (Inside the window; where the window wins, the arrow keeps clear of the corners and points as near the centre as it can.)
    start = Math.round(Math.max(EDGE, Math.min(room - length - EDGE, start)));
    const along = Math.max(ARROW_FROM_CORNER, Math.min(length - ARROW_FROM_CORNER, centre - start));
    const onTitle = side === "below" || (across && along < band);
    return {
        left: across ? Math.round(spot.left) : start,
        top: across ? start : Math.round(spot.top),
        arrow: Math.round(along - ARROW_SIZE / 2),
        onTitle
    };
}
