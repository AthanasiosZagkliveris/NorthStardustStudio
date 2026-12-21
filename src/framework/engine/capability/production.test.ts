import { describe, expect, it } from "vitest";
import { asProduction, madeBeforeOpening, openingStock, productionDateFaults, productionMakes, salesBeyondStock } from "./production.ts";
import type { BusinessActivityValue, BusinessResourceSlotValue } from "./types.ts";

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

describe("Opening stock (the opening stock plan, C1, C1b and C2)", () => {
    const production = (hours: string, rateUnits: string, rateHours: string) => ({ unitId: "unit", hours, rateUnits, rateHours, inputs: [] as string[] });
    const oneOff = (startDate: string, endDate: string, made: ReturnType<typeof production>) => ({ timing: "one-off" as const, frequency: "", startDate, endDate, production: made });
    it("counts a one-off's runs ready by the opening: Lumen's first throws, 10 to 31 March, are all 12 ready on 1 April", () => {
        const first = oneOff("2025-03-10", "2025-03-31", production("80", "1", "12"));
        expect(madeBeforeOpening(first, { quantity: "2" }, "2025-04-01", 0.4)).toBe(12);
        // (The same card ending on the opening day: its last runs are not ready.)
        expect(madeBeforeOpening(oneOff("2025-03-12", "2025-04-01", production("80", "1", "12")), { quantity: "2" }, "2025-04-01", 0.4)).toBe(10);
    });
    it("waits the Delivery card's Calendar Time: hot sauce that matures 4 weeks counts from runs 6 weeks before, not 2", () => {
        const kitchen = { quantity: "1" };
        expect(madeBeforeOpening(oneOff("2026-04-20", "2026-04-20", production("8", "120", "8")), kitchen, "2026-06-01", 4)).toBe(120);
        expect(madeBeforeOpening(oneOff("2026-05-18", "2026-05-18", production("8", "120", "8")), kitchen, "2026-06-01", 4)).toBe(0);
    });
    it("counts a routine card started before the opening at its rate over the days before it, and nothing from a card that starts at the opening", () => {
        const weekly = { timing: "routine" as const, frequency: "weekly", startDate: "2025-03-01", endDate: "", production: production("36", "1", "12") };
        const made = madeBeforeOpening(weekly, { quantity: "2" }, "2025-04-01", 0);
        expect(made).toBeGreaterThanOrEqual(26);
        expect(made).toBeLessThanOrEqual(27);
        expect(madeBeforeOpening({ ...weekly, startDate: "2025-04-01" }, { quantity: "2" }, "2025-04-01", 0)).toBe(0);
    });

    const slot = (id: string, group: string, quantity: string, startDate: string, offeringIds: string[]) =>
        ({ id, group, quantity, startDate, offeringIds } as unknown as BusinessResourceSlotValue);
    const card = (offeringIds: string[], startDate: string, endDate: string) =>
        ({ category: "production", offeringIds, ...oneOff(startDate, endDate, production("80", "1", "12")) } as unknown as BusinessActivityValue);
    it("gives each Physical product its stock: made by its Production cards, or bought in as the fewest sales its stock cards serve", () => {
        const capability = {
            offering: {
                activities: [card(["throws"], "2025-03-10", "2025-03-31")],
                resources: [
                    { ...slot("unit", "production-machinery", "2", "2025-03-10", ["throws"]) },
                    // (Yarn a Production card uses is not stock of its own.)
                    slot("yarn", "materials-stock", "9", "2025-03-10", ["throws"]),
                    slot("coats", "materials-stock", "120", "2025-03-20", ["raincoats"]),
                    slot("boxes", "materials-stock", "100", "2025-03-20", ["raincoats"]),
                    slot("late", "materials-stock", "50", "2025-04-02", ["mugs"]),
                    slot("kits", "materials-stock", "30", "2025-03-20", ["classes"])
                ]
            },
            delivery: { throws: { duration: "0.4", needs: { yarn: "0.75" } } }
        };
        expect(openingStock(capability, new Set(["throws", "raincoats", "mugs"]), "2025-04-01")).toEqual({ throws: 12, raincoats: 100 });
        // (A Service's kits are never stock; without an Opening Date nothing is counted.)
        expect(openingStock(capability, new Set<string>(), "2025-04-01")).toEqual({});
        expect(openingStock(capability, new Set(["throws"]), "")).toEqual({});
    });
    it("serves the first sales from the stock and carries the rest", () => {
        expect(salesBeyondStock([0, 18.88, 18.88, 18.88], 12)).toEqual([0, 6.88, 18.88, 18.88]);
        expect(salesBeyondStock([5, 5, 5], 12)).toEqual([0, 0, 3]);
        expect(salesBeyondStock([5, 5], 0)).toEqual([5, 5]);
    });
});

describe("Dates that cannot work (the opening stock plan, C7)", () => {
    const slot = (id: string, name: string, group: string, startDate: string, extra: object = {}) =>
        ({ id, name, group, startDate, quantity: "1", offeringIds: ["throws"], providerId: "", ...extra } as unknown as BusinessResourceSlotValue);
    const weave = (startDate: string) => ({ id: "weave", name: "Weave the first throws", category: "production", offeringIds: ["throws"], startDate, endDate: "2025-03-31",
        timing: "one-off", production: { unitId: "looms", hours: "80", rateUnits: "1", rateHours: "12", inputs: ["yarn"] } } as unknown as BusinessActivityValue);
    const capability = (startDate: string, yarn: BusinessResourceSlotValue, leadWeeks = "") => ({
        offering: { activities: [weave(startDate)], resources: [slot("looms", "Floor looms", "production-machinery", "2025-03-10"), yarn], providers: [] },
        providers: [{ id: "mill", name: "Yarn mill", leadWeeks }],
        resources: { workspace: [{ slots: [slot("studio", "Studio", "", "2025-03-01")] }] }
    });
    it("finds a Production card that starts before its Unit, its Inputs or the workspace", () => {
        expect(productionDateFaults(capability("2025-03-10", slot("yarn", "Yarn", "materials-stock", "2025-03-10")), "2025-04-01")).toEqual([]);
        const early = productionDateFaults(capability("2025-03-05", slot("yarn", "Yarn", "materials-stock", "2025-03-10")), "2025-04-01");
        expect(early).toEqual([{ id: "weave", text: "“Weave the first throws” starts on 05/03/2025, before “Floor looms” (10/03/2025) and “Yarn” (10/03/2025) start: change the dates." }]);
        expect(productionDateFaults(capability("2025-02-20", slot("yarn", "Yarn", "materials-stock", "2025-02-20")), "2025-04-01").map(fault => fault.text))
            .toEqual(["“Weave the first throws” starts on 20/02/2025, before “Floor looms” (10/03/2025) and “Studio” (01/03/2025) start: change the dates."]);
    });
    it("finds stock that its supplier's lead time has arrive after the work that uses it", () => {
        const ordered = slot("yarn", "Yarn", "materials-stock", "2025-03-01", { providerId: "mill" });
        expect(productionDateFaults(capability("2025-03-10", ordered, "1"), "2025-04-01")).toEqual([]);
        expect(productionDateFaults(capability("2025-03-10", ordered, "3"), "2025-04-01")).toEqual([{ id: "yarn",
            text: "“Yarn” arrives about 12 days after “Weave the first throws” starts, with “Yarn mill”'s lead time of 3 weeks: order it earlier." }]);
    });
});
