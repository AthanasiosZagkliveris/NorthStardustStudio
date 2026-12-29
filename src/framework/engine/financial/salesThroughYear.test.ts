import { describe, expect, test } from "vitest";
import { createRevenueStream } from "./revenueStored.ts";
import { monthlyPrice, sentShare, streamVariableCost, streamVolumes } from "./revenue.ts";
import { shoppingMonths, shoppingMonthsLine } from "./shoppingMonths.ts";
import { demandResult, wholeUp } from "../DemandCapacity.ts";
import { fallsOn } from "./costs.ts";
import type { BusinessCapabilityValue } from "../capability/types.ts";

// The sales forecast through the year (Questions 18 s3, M1, G1, S1, U1; owner, 2026-12-29 01:01 to 01:15 UTC+2).
describe("the year's shopping months (M1)", () => {
    test("GB and US read their official series, the twelve factors average one; the four other countries stay level", () => {
        for (const country of ["GB", "US"]) {
            const factors = shoppingMonths(country)!;
            expect(factors).toHaveLength(12);
            expect(factors.reduce((sum, value) => sum + value, 0)).toBeCloseTo(12, 9);
        }
        const gb = shoppingMonths("GB")!;
        expect(gb[10]).toBeGreaterThan(1.2);
        expect(gb[5]).toBeLessThan(0.95);
        for (const country of ["IE", "CA", "AU", "NZ"]) {
            expect(shoppingMonths(country)).toBeNull();
            expect(shoppingMonthsLine(country)).toContain("not in Tiles yet");
        }
    });
    test("a level year keeps its total, and an event's own sales come once on top", () => {
        const start = { month: "04", year: "2026" };
        const throws = { ...createRevenueStream(), volume: "15", development: "steady" as const, start, months: shoppingMonths("GB")!,
            dated: [{ month: { month: "11", year: "2026" }, volume: 24 }] };
        const volumes = streamVolumes(throws, start);
        expect(volumes.slice(0, 12).reduce((sum, value) => sum + value, 0)).toBeCloseTo(15 * 12 + 24, 6);
        expect(volumes[7]).toBeCloseTo(15 * shoppingMonths("GB")![10] + 24, 6);
        expect(volumes[2]).toBeLessThan(15);
    });
});

describe("growth a year by place (G1)", () => {
    test("each place grows by its own rate: 12 a month at 15% and 4 at 10% reach 13.8 and 4.4 after a year", () => {
        const start = { month: "04", year: "2026" };
        const throws = { ...createRevenueStream(), volume: "16", development: "steady" as const, start, growth: [{ share: 12, rate: 0.15 }, { share: 4, rate: 0.1 }] };
        const volumes = streamVolumes(throws, start);
        expect(volumes[0]).toBeCloseTo(16, 6);
        expect(volumes[12]).toBeCloseTo(12 * 1.15 + 4 * 1.1, 6);
        expect(streamVolumes({ ...throws, growth: undefined }, start)[12]).toBe(16);
    });
});

describe("posting only on what is sent (S1)", () => {
    const stream = { ...createRevenueStream(), offeringId: "throw", price: "300", deliveryCharge: "5", volume: "10" };
    const inputs = { fixed: 0, timeline: [], parts: [], variableByOffering: { throw: 60 }, perOrderByOffering: { throw: 7 }, sendingByOffering: { throw: 6 }, caveats: [] };
    test("a sale handed over in the studio or at a fair pays no delivery charge and no courier", () => {
        expect(monthlyPrice(stream)).toBe(305);
        expect(monthlyPrice({ ...stream, sent: 0.6 })).toBeCloseTo(303, 6);
        expect(streamVariableCost(stream, inputs)).toBeCloseTo(67, 6);
        expect(streamVariableCost({ ...stream, sent: 0.6 }, inputs)).toBeCloseTo(60 + 1 + 6 * 0.6, 6);
        expect(sentShare({ ...stream, sent: 1.4 })).toBe(1);
    });
    test("a resource ticked on the posting card falls on the units sent, one on a studio or fair card on those handed over, one on both on every unit", () => {
        const activity = (id: string, channelActivity: string, resources: string[]) => ({ id, channelActivity, resources: resources.map(resource => ({ id: resource, units: "" })) });
        const capability = {
            activities: [{ id: "operational", name: "", activities: [activity("shop", "A4", ["bag", "tissue"])] }],
            offering: { activities: [activity("post", "A7", ["box", "tissue"]), activity("fair", "A5", ["bag"]), activity("weave", "", ["yarn"])] }
        } as unknown as Pick<BusinessCapabilityValue, "activities" | "offering">;
        const falls = fallsOn(capability);
        expect(falls.get("box")).toBe("sent");
        expect(falls.get("bag")).toBe("handed");
        expect(falls.has("tissue")).toBe(false);
        expect(falls.has("yarn")).toBe(false);
        const split = { ...inputs, fallingByOffering: { throw: { sentUnit: 1, handedUnit: 0.3, handedOrder: 0 } } };
        // (60 a unit holds the box's 1 and the bag's 0.3: at 60% sent the box costs 0.6, the bag 0.12.)
        expect(streamVariableCost({ ...stream, sent: 0.6 }, split)).toBeCloseTo(60 - 1.3 + 0.6 + 0.12 + 1 + 6 * 0.6, 6);
    });
});

describe("whole units, rounded up (U1)", () => {
    test("shown rounded up, the money on the exact figure", () => {
        expect(wholeUp(16.88)).toBe(17);
        expect(wholeUp(13.8)).toBe(14);
        expect(wholeUp(17)).toBe(17);
        expect(wholeUp(17.001)).toBe(17);
        const result = demandResult({ recurring: false, cancel: "", channelIds: [], assumptions: "",
            sources: [{ id: "a", type: "marketplace", calculate: true, estimate: "", inputs: { visitors: "211", buy: "8" }, basis: "", channelId: "" }] } as never);
        expect(result.expected).toBeCloseTo(16.88, 6);
        expect(result.whole).toBe(17);
    });
});
