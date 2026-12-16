import { describe, expect, it } from "vitest";

import { aimCard, ARROW_FROM_CORNER, ARROW_REACH, ARROW_SIZE, type Box, type CardSide } from "./tourPointer";

/** Where the arrow's centre stands on screen, and the card's edge it stands on. */
function arrowCentre(side: CardSide, aimed: ReturnType<typeof aimCard>) {
    return side === "left" || side === "right" ? aimed.top + aimed.arrow + ARROW_SIZE / 2 : aimed.left + aimed.arrow + ARROW_SIZE / 2;
}

const centreOf = (side: CardSide, part: Box) => side === "left" || side === "right" ? part.y + part.h / 2 : part.x + part.w / 2;

/** The tour's stops as they stand on each screen (Interface 11, sections 4, 5 and 8). */
const STOPS: { name: string; side: CardSide; part: Box; spot: { left: number; top: number }; card: { w: number; h: number }; view: { w: number; h: number } }[] = [
    // (Laptop, the Menu's Search: the card to the left of the open Menu, held under the header -- the owner's screenshot, 2026-12-16.)
    { name: "laptop, Menu's Search", side: "left", part: { x: 524, y: 56, w: 176, h: 40 }, spot: { left: 188, top: 67 }, card: { w: 320, h: 276 }, view: { w: 1440, h: 900 } },
    { name: "laptop, Menu's Notes", side: "left", part: { x: 524, y: 96, w: 176, h: 40 }, spot: { left: 188, top: 67 }, card: { w: 320, h: 276 }, view: { w: 1440, h: 900 } },
    { name: "laptop, Menu's Calendar", side: "left", part: { x: 524, y: 136, w: 176, h: 40 }, spot: { left: 188, top: 67 }, card: { w: 320, h: 276 }, view: { w: 1440, h: 900 } },
    { name: "laptop, Menu's Appearance", side: "left", part: { x: 524, y: 216, w: 176, h: 180 }, spot: { left: 188, top: 168 }, card: { w: 320, h: 260 }, view: { w: 1440, h: 900 } },
    { name: "laptop, the header's Menu", side: "below", part: { x: 1180, y: 8, w: 104, h: 40 }, spot: { left: 928, top: 60 }, card: { w: 320, h: 240 }, view: { w: 1440, h: 900 } },
    { name: "laptop, the header's Workbook, near the window's edge", side: "below", part: { x: 1300, y: 8, w: 124, h: 40 }, spot: { left: 1104, top: 60 }, card: { w: 320, h: 240 }, view: { w: 1440, h: 900 } },
    { name: "laptop, the Systems beside the title band's edge", side: "right", part: { x: 300, y: 300, w: 200, h: 200 }, spot: { left: 512, top: 350 }, card: { w: 320, h: 284 }, view: { w: 1440, h: 900 } },
    { name: "laptop, a part low on the screen", side: "left", part: { x: 900, y: 820, w: 120, h: 40 }, spot: { left: 568, top: 584 }, card: { w: 320, h: 300 }, view: { w: 1440, h: 900 } },
    { name: "phone, under a Menu option", side: "below", part: { x: 200, y: 120, w: 196, h: 44 }, spot: { left: 16, top: 400 }, card: { w: 380, h: 260 }, view: { w: 412, h: 915 } },
    { name: "phone, over a part low down", side: "above", part: { x: 300, y: 800, w: 96, h: 44 }, spot: { left: 16, top: 520 }, card: { w: 380, h: 260 }, view: { w: 412, h: 915 } },
    { name: "phone, a part at its very left", side: "below", part: { x: 4, y: 60, w: 30, h: 30 }, spot: { left: 16, top: 110 }, card: { w: 380, h: 260 }, view: { w: 412, h: 915 } }
];

const BAND = 52;

describe("the tour card's arrow (Interface 11 s8: its 12px arrow points at the part)", () => {

    for (const stop of STOPS) {
        it(stop.name + ": level with the part's centre where it can be, on a straight edge, in one colour", () => {
            const aimed = aimCard(stop.side, stop.part, stop.spot, stop.card, BAND, stop.view);
            const along = aimed.arrow + ARROW_SIZE / 2;
            const length = stop.side === "left" || stop.side === "right" ? stop.card.h : stop.card.w;
            // (Clear of the round corners: the arrow stays on the card.)
            expect(along).toBeGreaterThanOrEqual(ARROW_FROM_CORNER);
            expect(along).toBeLessThanOrEqual(length - ARROW_FROM_CORNER);
            // (At the part's centre, unless the part sits closer to the window's edge than the card's corner can reach.)
            const centre = centreOf(stop.side, stop.part);
            const reachable = centre >= 16 + ARROW_FROM_CORNER && centre <= (stop.side === "left" || stop.side === "right" ? stop.view.h : stop.view.w) - 16 - ARROW_FROM_CORNER;
            if (reachable) {
                expect(Math.abs(arrowCentre(stop.side, aimed) - centre)).toBeLessThanOrEqual(1);
            }
            // (Never astride the title band's lower edge; its colour follows the part it stands on.)
            if (stop.side === "left" || stop.side === "right") {
                expect(Math.abs(along - BAND)).toBeGreaterThanOrEqual(ARROW_REACH - 0.5);
                expect(aimed.onTitle).toBe(along < BAND);
            } else {
                expect(aimed.onTitle).toBe(stop.side === "below");
            }
            // (The card stays inside the window and keeps its gap to the part.)
            expect(aimed.left).toBeGreaterThanOrEqual(16);
            expect(aimed.left + stop.card.w).toBeLessThanOrEqual(stop.view.w - 16);
            expect(aimed.top).toBeGreaterThanOrEqual(16);
            expect(aimed.top + stop.card.h).toBeLessThanOrEqual(stop.view.h - 16);
            if (stop.side === "left" || stop.side === "right") {
                expect(aimed.left).toBe(stop.spot.left);
            } else {
                expect(aimed.top).toBe(stop.spot.top);
            }
        });
    }

    it("the owner's case: the Menu's Search, its card held under the header, has the arrow on the title band at Search's centre", () => {
        const part = { x: 524, y: 56, w: 176, h: 40 };
        const aimed = aimCard("left", part, { left: 188, top: 67 }, { w: 320, h: 276 }, BAND, { w: 1440, h: 900 });
        expect(aimed.top).toBeLessThan(67);
        expect(aimed.top + aimed.arrow + ARROW_SIZE / 2).toBe(76);
        expect(aimed.onTitle).toBe(true);
    });
});
