import { describe, expect, it } from "vitest";
import { asProduction, productionMakes } from "./production.ts";

describe("Production on an activity card (Questions 19 s4.24)", () => {
    const routine = (frequency: string) => ({ timing: "routine" as const, frequency });
    it("makes whole runs only, times the Rate's units and the Unit's Qty", () => {
        const printer = { ...routine("daily"), production: { unitId: "p", hours: "20", rateUnits: "1", rateHours: "4", inputs: [] } };
        expect(productionMakes(printer, { quantity: "1" })).toEqual({ runs: 5, perPeriod: 5, perMonth: 108.33 });
        // (Austin: 20 hours, 12 in 6 hours, is 3 whole runs, 36; never 40.)
        const resin = { ...routine("daily"), production: { unitId: "r", hours: "20", rateUnits: "12", rateHours: "6", inputs: [] } };
        expect(productionMakes(resin, { quantity: "1" })?.perPeriod).toBe(36);
        // (Ten of the Unit make ten times as many.)
        expect(productionMakes(printer, { quantity: "10" })?.perPeriod).toBe(50);
        // (25 minutes is 0.42: 6 hours make 14.)
        const router = { ...routine("daily"), production: { unitId: "c", hours: "6", rateUnits: "1", rateHours: "0.42", inputs: [] } };
        expect(productionMakes(router, { quantity: "1" })?.perPeriod).toBe(14);
    });
    it("gives a one-off its whole period and no month", () => {
        const looms = { timing: "one-off" as const, frequency: "", production: { unitId: "l", hours: "80", rateUnits: "1", rateHours: "12", inputs: [] } };
        expect(productionMakes(looms, { quantity: "2" })).toEqual({ runs: 6, perPeriod: 12, perMonth: null });
    });
    it("makes nothing while the Unit, its Hrs or the Rate are missing", () => {
        expect(productionMakes({ ...routine("weekly"), production: { unitId: "", hours: "8", rateUnits: "30", rateHours: "1", inputs: [] } }, { quantity: "1" })).toBeNull();
        expect(productionMakes({ ...routine("weekly"), production: { unitId: "u", hours: "8", rateUnits: "", rateHours: "1", inputs: [] } }, { quantity: "1" })).toBeNull();
        expect(productionMakes({ ...routine("weekly") }, { quantity: "1" })).toBeNull();
    });
    it("reads a saved section, keeping numbers only and each input once", () => {
        expect(asProduction({ unitId: "u", hours: "8", rateUnits: "x", rateHours: 2, inputs: ["a", "a", "", "b"] }))
            .toEqual({ unitId: "u", hours: "8", rateUnits: "", rateHours: "2", inputs: ["a", "", "b"] });
        expect(asProduction(undefined)).toBeUndefined();
    });
});
