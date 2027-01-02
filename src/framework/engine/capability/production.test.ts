import { describe, expect, it } from "vitest";
import { asMachine, asProduction, bookedHours, floorFit, productionFlags, productionLimit, emptyMachine, madeBeforeOpening, productionDateFaults, productionLanes, productionMakes, productionUses, salesBeyondStock, productionAllowed, productionMakesText, productionRateText } from "./production.ts";
import { openingStock } from "./openingStock.ts";
import type { BusinessActivityValue, BusinessResourceSlotValue } from "./types.ts";

describe("Production on an activity card (Questions 19 s4.24)", () => {
    const routine = (frequency: string) => ({ timing: "routine" as const, frequency });
    it("offers the section on a Production card, and of the cards an Offering makes on Make the products only (owner, 2026-12-27)", () => {
        expect(productionAllowed({ category: "production" })).toBe(true);
        expect(productionAllowed({ category: "marketing" })).toBe(false);
        expect(productionAllowed({ category: "production", offeringActivity: "make:o-1" })).toBe(true);
        for (const made of ["stock", "build", "update", "write", "design", "prepare", "sessions"]) {
            expect(productionAllowed({ category: "production", offeringActivity: made + ":o-1" })).toBe(false);
        }
    });
    it("makes whole runs only on a machine's Hrs, times the Rate's units and the Unit's Qty", () => {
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
            delivery: { throws: { calendarDays: "3", needs: { yarn: "0.75" } } }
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
    const capability = (startDate: string, yarn: BusinessResourceSlotValue, leadDays = "") => ({
        offering: { activities: [weave(startDate)], resources: [slot("looms", "Floor looms", "production-machinery", "2025-03-10"), yarn], providers: [] },
        providers: [{ id: "mill", name: "Yarn mill", leadDays }],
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
        expect(productionDateFaults(capability("2025-03-10", ordered, "7"), "2025-04-01")).toEqual([]);
        expect(productionDateFaults(capability("2025-03-10", ordered, "21"), "2025-04-01")).toEqual([{ id: "yarn",
            text: "“Yarn” arrives about 12 days after “Weave the first throws” starts, with “Yarn mill”'s lead time of 21 days: order it earlier." }]);
    });
    it("reads the supplier a second status names beside the stock card's cost, as the stock orders do", () => {
        const beside = slot("yarn", "Yarn", "materials-stock", "2025-03-01", { status: "costs", extraStatuses: [{ status: "partners-suppliers", providerId: "mill" }] });
        expect(productionDateFaults(capability("2025-03-10", beside, "21"), "2025-04-01").map(fault => fault.id)).toEqual(["yarn"]);
    });
});

describe("Machines on Production cards (the production plan, rules 5 to 11)", () => {
    const machine = (patch: Partial<NonNullable<BusinessResourceSlotValue["machine"]>>) => ({ ...emptyMachine(), ...patch });
    const kiln = { id: "kiln", quantity: "2", machine: machine({ powered: true, works: "self" as const, rated: true, rates: { mugs: { units: "80", time: "12", per: "hrs" as const } }, uses: [{ id: "gas", amount: "2" }, { id: "elec", amount: "0.2" }] }) };
    const vent = { id: "vent", quantity: "1", machine: machine({ powered: true, works: "self" as const, uses: [{ id: "elec", amount: "0.07" }] }) };
    const card = (production: Record<string, unknown>, patch: Record<string, unknown> = {}) => ({
        timing: "routine" as const, frequency: "weekly", startDate: "2025-04-01", endDate: "", offeringIds: ["mugs"],
        production: { unitId: "kiln", hours: "24", rateUnits: "", rateHours: "", inputs: [], ...production }, ...patch
    });
    it("reads the rate from the machine's card and runs the Unit's Hrs on each of its Qty, never more than its card holds; helpers add nothing", () => {
        expect(productionMakes(card({}), kiln)?.perPeriod).toBe(160);
        // (Both kilns, 24 Hrs each (owner, 2026-12-22: "place a Qty in front of the cell"): four runs, 320 mugs; the vent makes none.)
        expect(productionMakes(card({ qty: "2", more: [{ id: "vent", hours: "", linked: true }] }), kiln)?.perPeriod).toBe(320);
        // (5 typed, 2 on the card: never above what the machine card holds.)
        expect(productionMakes(card({ qty: "5" }), kiln)?.perPeriod).toBe(320);
        // (A saved second row of the same Unit, as cards held it until then, reads as a Qty of 2.)
        expect(asProduction({ unitId: "kiln", hours: "24", more: [{ id: "kiln", hours: "12" }, { id: "vent", hours: "", linked: true }] })).toMatchObject({ qty: "2", more: [{ id: "vent", hours: "", linked: true }] });
    });
    it("gives a hand machine its people's hours over the run (part-made work carries over), a crew's over the crew, and a machine that needs no one a steady flow", () => {
        const looms = { id: "looms", quantity: "2", machine: machine({ works: "one" as const, rated: true, rates: { mugs: { units: "1", time: "12", per: "hrs" as const } } }) };
        const weave = card({ unitId: "looms", hours: "" }, { performerIds: ["maya", "oliver"], hours: { maya: "36", oliver: "28" } });
        // (64 hours by hand at 1 in 12: 5.33 a week, the part-made throw carried over; never 3 + 2 whole throws.)
        expect(productionMakes(weave, looms)?.perPeriod).toBe(5.33);
        const ironer = { id: "ironer", quantity: "1", machine: machine({ works: "crew" as const, crew: "2", rated: true, rates: { mugs: { units: "60", time: "1", per: "hrs" as const } } }) };
        expect(productionMakes(card({ unitId: "ironer", hours: "" }, { performerIds: ["a", "b"], hours: { a: "10", b: "10" } }), ironer)?.perPeriod).toBe(600);
        // (Crocks: 300 in 60 Months, busy the whole week: 300 x 168 / 43,800 = 1.15 a week.)
        const crocks = { id: "crocks", quantity: "1", machine: machine({ works: "self" as const, rated: true, rates: { mugs: { units: "300", time: "60", per: "months" as const } } }) };
        expect(productionMakes(card({ unitId: "crocks", hours: "" }), crocks)?.perPeriod).toBe(1.15);
    });
    it("adds up what every Unit row uses an hour, over its Hrs, with a linked helper's Hrs following the first row", () => {
        const uses = productionUses(card({ more: [{ id: "vent", hours: "", linked: true }] }), [kiln, vent]);
        expect(uses).toEqual({ gas: { hourly: 2, amount: 48 }, elec: { hourly: 0.27, amount: 6.48 } });
    });
    it("gives each of the Unit's Qty a Taskbook lane: the second kiln is <id>#2, a linked helper none", () => {
        const lanes = productionLanes({ unitId: "kiln", hours: "24", rateUnits: "", rateHours: "", inputs: [], qty: "2", more: [{ id: "vent", hours: "", linked: true }] }, [kiln, vent]);
        expect(lanes.map(lane => lane.lane)).toEqual(["kiln", "kiln#2"]);
    });
    it("gives a space no Hrs and a steady flow from its typed rate", () => {
        const room = { id: "room", quantity: "1", group: "workshop-storage" };
        // (A drying room: 600 bars in 1,008 Hrs (6 weeks), busy the whole week: 100 a week.)
        expect(productionMakes(card({ unitId: "room", hours: "", rateUnits: "600", rateHours: "1008" }), room)?.perPeriod).toBe(100);
    });
    it("limits an Offering by its slowest card, and books a machine's hours across its cards", () => {
        const resources = [{ ...kiln, name: "Gas kiln" }, { id: "bisque", name: "Bisque kiln", quantity: "1", machine: machine({ powered: true, works: "self" as const, rated: true, rates: { mugs: { units: "40", time: "12", per: "hrs" as const } } }) }];
        const glaze = { id: "a1", completed: false, ...card({}) };
        const bisque = { id: "a2", completed: false, ...card({ unitId: "bisque" }) };
        const capability = { offering: { activities: [glaze, bisque], resources } } as unknown as Parameters<typeof productionLimit>[0];
        // (Glaze 160 a week, bisque 80 a week: the bisque kiln limits the mugs.)
        expect(productionLimit(capability, "mugs")?.name).toBe("Bisque kiln");
        expect(bookedHours(capability, "kiln")).toEqual({ booked: 104, of: 1460 });
    });
    it("flags in the Taskbook: Team hours outside the runs, a short crew, too many sharing, mixed runs and too many at hand machines", () => {
        const block = (activityId: string, personId: string, start: string, end: string) => ({ date: "2027-01-04", activityId, personId, start, end });
        const firing = { id: "f", ...card({}), performerIds: ["maya"], hours: { maya: "2" } };
        const named = [{ ...kiln, name: "Gas kiln" }];
        expect(productionFlags(firing, [firing], named, [block("f", "kiln", "09:00", "17:00"), block("f", "maya", "08:00", "09:00")])[0]).toMatch(/^Team hours placed outside the Gas kiln's runs/);
        expect(productionFlags(firing, [firing], named, [block("f", "kiln", "09:00", "17:00"), block("f", "maya", "09:00", "10:00")])).toEqual([]);
        const ironer = { id: "ironer", name: "Ironer", quantity: "1", machine: machine({ works: "crew" as const, crew: "3" }) };
        const ironing = { id: "i", ...card({ unitId: "ironer", hours: "" }), performerIds: ["a", "b"], hours: { a: "10", b: "10" } };
        expect(productionFlags(ironing, [ironing], [ironer], [])).toEqual(["The Ironer takes a crew of 3: the Team has 2"]);
        const looms = { id: "looms", name: "Looms", quantity: "1", machine: machine({ works: "one" as const }) };
        const weave = { id: "w", ...card({ unitId: "looms", hours: "" }), performerIds: ["a", "b"], hours: { a: "10", b: "10" } };
        expect(productionFlags(weave, [weave], [looms], [block("w", "a", "09:00", "12:00"), block("w", "b", "10:00", "11:00")])).toEqual(["2 people at the Looms at once: it has 1"]);
    });
    it("measures the machines' floor, with a quarter more for walkways, against the spaces' floor", () => {
        const kilns = { ...kiln, machine: { ...kiln.machine, floor: "1.8" } };
        const capability = { resources: { workspace: [{ slots: [{ group: "premises", floorArea: "45" }] }] }, offering: { resources: [kilns, { group: "workshop-storage", quantity: "1", floorArea: "5" }] } } as unknown as Parameters<typeof floorFit>[0];
        expect(floorFit(capability)).toEqual({ machines: 4.5, area: 50 });
    });
    it("reads a saved machine, keeping only known answers", () => {
        expect(asMachine({ powered: true, works: "crew", crew: "2", mixed: "maybe", rates: { o: { units: "3", time: "x", per: "years" } } }))
            .toEqual({ ...emptyMachine(), powered: true, works: "crew", crew: "2", rates: { o: { units: "3", time: "", per: "hrs" } } });
    });
});

describe("the lines under a Production card's Unit (owner, 2026-12-27: \"It is a hand loom\")", () => {
    const loom = { machine: { ...emptyMachine(), powered: false, works: "one" as const } };
    it("a hand machine says a person makes it, with no hourly rate and no Offering name", () => {
        expect(productionRateText("Second-hand floor looms", loom, { units: 1, hours: 12 }, "12 Hrs")).toBe("Second-hand floor looms: one person makes 1 in 12 Hrs at it.");
        expect(productionRateText("Tufting frame", { machine: { ...loom.machine, works: "crew" as const, crew: "2" } }, { units: 1, hours: 30 }, "30 Hrs")).toBe("Tufting frame: a crew of 2 makes 1 in 30 Hrs at it.");
    });
    it("a machine that runs keeps its output and hourly rate", () => {
        expect(productionRateText("Gas kiln", { machine: { ...emptyMachine(), powered: true, works: "self" as const } }, { units: 80, hours: 12 }, "12 Hrs")).toBe("Gas kiln: 80 in 12 Hrs, about 6.67 an hour.");
    });
    it("the month is in whole units, as Capacity & Delivery counts them", () => {
        // (Lumen: Maya 38:30 and Oliver 29:30 a week at 1 throw in 12 hours: 68 hours make 5.67 throws a week, a part-woven throw finished the week after,
        // 24.55 a month: 24, not 25 and not the 21 of whole throws a person a week.)
        const card = { timing: "routine" as const, frequency: "weekly", performerIds: ["maya", "oliver"], hours: { maya: "38.5", oliver: "29.5" }, offeringIds: ["throws"], production: { ...asProduction({}), unitId: "loom" } };
        const unit = { id: "loom", quantity: "2", machine: { ...loom.machine, rated: true, rates: { throws: { units: "1", time: "12", per: "hrs" as const } } } };
        expect(productionMakesText(card as never, unit, "throws")).toBe("Makes 5.67 throws a week, about 24 a month.");
    });
});
