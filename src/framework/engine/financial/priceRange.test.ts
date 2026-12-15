import { describe, expect, it } from "vitest";
import { raisedPrice, priceRange } from "./priceRange.ts";

const row = (over: Partial<Parameters<typeof priceRange>[0]> = {}) => ({ offeringId: "a", price: 100, sales: 20, direct: 30, hours: 2, ownMonthly: 0, full: 60, contribution: 70, ...over });

describe("priceRange", () => {
    it("never suggests under the full cost, and counts the sustainable price at the expected sales", () => {
        // (Shared running costs £1,000, one Offering taking all the hours used: £1,000 ÷ 20 sales + £30 = £80.)
        const one = row();
        const range = priceRange(one, [one], 1000, 100, { low: 50, high: 140 }, "lower");
        expect(range.sustainable).toBe(80);
        expect(range.low).toBe(80);
        expect(range.high).toBe(80);
        expect(range.salesNeeded).toBeCloseTo(1000 / 70);
    });

    it("takes the market's third for the position, and fully booked hours move it up", () => {
        const one = row({ sales: 100, hours: 1 });
        expect(priceRange(one, [one], 1000, 200, { low: 60, high: 150 }, "middle")).toMatchObject({ low: 90, high: 120, hoursShort: 0 });
        expect(priceRange(one, [one], 1000, 100, { low: 60, high: 150 }, "middle")).toMatchObject({ low: 120, high: 150 });
        expect(priceRange(one, [one], 1000, 80, { low: 60, high: 150 }, "middle").hoursShort).toBe(20);
    });

    it("says when the sustainable price is above what the market pays", () => {
        const one = row({ sales: 5 });
        const range = priceRange(one, [one], 1000, null, { low: 50, high: 140 }, "middle");
        expect(range.sustainable).toBe(230);
        expect(range.aboveMarket).toBe(true);
    });
});

describe("a price never under its full cost (Questions 20 s12.5)", () => {
    it("a price under the floor is raised to it, to the penny above; at or over it, it stands", () => {
        expect(raisedPrice("180", 220.903)).toBe("220.91");
        expect(raisedPrice("1,200", 1300)).toBe("1300.00");
        expect(raisedPrice("225", 220.9)).toBeNull();
        expect(raisedPrice("220.90", 220.9)).toBeNull();
        expect(raisedPrice("", 220.9)).toBeNull();
        expect(raisedPrice("180", null)).toBeNull();
    });
});
