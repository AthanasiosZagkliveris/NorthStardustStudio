import { describe, expect, test } from "vitest";
import { createRevenueStream } from "./revenueStored.ts";
import { streamVolumes } from "./revenue.ts";

// An ongoing Offering's build-up follows the clients who stay (Questions 20, 15.1; owner, 2026-12-28).
describe("an ongoing Offering's build-up", () => {
    const start = { month: "01", year: "2027" };
    const retainer = { ...createRevenueStream(), volume: "5", development: "gradual" as const, initialVolume: "0.5", rampMonths: "22", start };
    test("clients add up as joining less the share cancelling: 0.5 a month, 10% leaving, 2.34 in month 6, never the straight line's 1.57", () => {
        const volumes = streamVolumes({ ...retainer, leaving: 0.1 }, start);
        expect(volumes[0]).toBeCloseTo(0.5, 6);
        expect(volumes[1]).toBeCloseTo(0.95, 6);
        expect(volumes[5]).toBeCloseTo(2.34, 2);
        expect(volumes[21]).toBeCloseTo(4.51, 2);
        expect(streamVolumes(retainer, start)[5]).toBeCloseTo(1.57, 2);
    });
});

describe("repeat purchases", () => {
    const start = { month: "04", year: "2025" };
    const throws = { ...createRevenueStream(), volume: "18", development: "steady" as const, start };
    test("none in the first month, a twelfth more each month, the full level from month 13: 18 a month with a quarter repeat start at 13.5", () => {
        const volumes = streamVolumes({ ...throws, repeatShare: 0.25 }, start);
        expect(volumes[0]).toBeCloseTo(13.5, 6);
        expect(volumes[6]).toBeCloseTo(15.75, 6);
        expect(volumes[12]).toBeCloseTo(18, 6);
        expect(volumes[20]).toBeCloseTo(18, 6);
        expect(streamVolumes(throws, start)[0]).toBe(18);
    });
});
