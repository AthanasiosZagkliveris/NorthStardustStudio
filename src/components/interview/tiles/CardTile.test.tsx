import { afterEach, describe, expect, it } from "vitest";

import { pageTileSide } from "./CardTile.tsx";

// (A page of Segments keeps the others' chapters hidden: the dialog of a second Segment's Offering measured the first, hidden, tile and took the 215px fallback,
// two a row on a laptop instead of three (owner, 2026-12-10 13:02 UTC+2, Bespoke Commissions: "why only 2, why the Bespoke commision has larger tiles?").)
describe("pageTileSide", () => {
    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("measures the first master tile shown, not a hidden Segment's", () => {
        document.body.innerHTML = '<div class="answer-columns business-capability">'
            + '<div data-segment-hidden><div class="section-tile-slot"><div class="section-tile" id="hidden"></div></div></div>'
            + '<div><div class="section-tile-slot"><div class="section-tile" id="shown"></div></div></div></div>';
        Object.defineProperty(document.getElementById("hidden")!, "offsetWidth", { value: 0 });
        Object.defineProperty(document.getElementById("shown")!, "offsetWidth", { value: 196 });
        expect(pageTileSide()).toBe(196);
    });
});
