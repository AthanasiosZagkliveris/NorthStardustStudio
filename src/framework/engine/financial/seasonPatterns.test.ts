import { describe, expect, it } from "vitest";
import { seasonPatternCells, seasonPatternOf, SEASON_PATTERNS } from "./seasonPatterns.ts";
import { workVolumes } from "../DemandCapacity.ts";

describe("usual months by kind of business (S1)", () => {
    it("reads the activity code in the country's scheme", () => {
        expect(seasonPatternOf("GB", "13921")?.id).toBe("home");
        expect(seasonPatternOf("GB", "47910")?.id).toBe("online");
        expect(seasonPatternOf("GB", "47190")?.id).toBe("general");
        expect(seasonPatternOf("US", "448140")?.id).toBe("clothing");
        expect(seasonPatternOf("US", "722511")?.id).toBe("food-service");
        expect(seasonPatternOf("AU", "4512")?.id).toBe("food-service");
        expect(seasonPatternOf("US", "541512")).toBeNull();
        expect(seasonPatternOf("GB", "")).toBeNull();
    });

    it("gives every pattern twelve months", () => {
        SEASON_PATTERNS.forEach(pattern => expect(pattern.factors).toHaveLength(12));
    });

    it("moves weather-led months six months south of the equator, never Christmas-led ones", () => {
        const garden = SEASON_PATTERNS.find(pattern => pattern.id === "garden")!;
        const clothing = SEASON_PATTERNS.find(pattern => pattern.id === "clothing")!;
        expect(seasonPatternCells(garden, "GB")[4]).toBe("113");
        expect(seasonPatternCells(garden, "NZ")[10]).toBe("113");
        expect(seasonPatternCells(clothing, "AU")[11]).toBe("156");
    });
});

describe("the month the work is done (S5)", () => {
    it("levels made-ahead work over the year, keeping only what no earlier month can make", () => {
        const sold = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 50];
        const { work, kept } = workVolumes(sold, { madeAhead: true });
        expect(work.every(units => Math.abs(units - 160 / 12) < 1e-9)).toBe(true);
        expect(kept.every(units => units === 0)).toBe(true);
    });

    it("keeps a busy first month's work in that month", () => {
        const { work, kept } = workVolumes([40, 10, 10, 10], { madeAhead: true });
        expect(work[0]).toBe(40);
        expect(kept[0]).toBe(22.5);
        expect(work.reduce((sum, units) => sum + units, 0)).toBe(70);
    });

    it("makes nothing before the first sale", () => {
        const { work } = workVolumes([0, 0, 12, 12], { madeAhead: true });
        expect(work.slice(0, 2)).toEqual([0, 0]);
        expect(work[2]).toBe(12);
    });

    it("spreads a sale's work over its Calendar Time", () => {
        const { work } = workVolumes([9, 0, 0, 0], { weeks: 13 });
        expect(work).toEqual([3, 3, 3, 0]);
        expect(workVolumes([9, 0], { weeks: 13 }).work).toEqual([3, 6]);
        expect(workVolumes([9, 0], { weeks: 2 }).work).toEqual([9, 0]);
    });
});
