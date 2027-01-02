import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { newOpeningHours } from "./openingHours.ts";
import { madeBeforeOpening } from "./production.ts";
import { madeByTheOpening, openingStock, openingStockReady } from "./openingStock.ts";
import type { PlacementSlot } from "./taskbookPlan.ts";
import type { BusinessActivityValue, BusinessCapabilityValue, BusinessResourceSlotValue } from "./types.ts";

/* THE OPENING STOCK FROM THE TASKBOOK'S HOURS (Questions 19 s4.25; owner, 2026-12-27, "Proposal: opening stock counted from the Taskbook's hours" H1 to H3),
   worked through the proposal's scenarios. Since 2026-12-28 a weekly Make the products card fills each maker's weekday opening hours (09:00 to 17:00 here,
   8 hours a day; Questions 19 s4.35), so the hours typed on these cards no longer set the Taskbook's. */

const base = asBusinessCapabilityValue({}).offering.activities[0];
const week = (person: string, hours: string, days = ["mon", "tue", "wed", "thu", "fri"]): PlacementSlot[] =>
    days.map(day => ({ id: person + "-" + day, day, hours, times: "1", start: "09:00" } as PlacementSlot));
const loom = (quantity: string, works = "one"): BusinessResourceSlotValue =>
    ({ id: "unit", group: "production-machinery", quantity, startDate: "2025-01-01", offeringIds: ["made"], machine: { powered: false, uses: [], works, crew: "", upTo: "", mixed: "", rated: true, rates: { made: { units: "1", time: "", per: "hrs" } }, floor: "" } } as unknown as BusinessResourceSlotValue);
const make = (startDate: string, hours: Record<string, string>, runHours: string, placements?: Record<string, PlacementSlot[]>): BusinessActivityValue => ({
    ...base, id: "make", name: "Make the products", category: "production", timing: "routine", frequency: "weekly", startDate, endDate: "", completed: false,
    offeringIds: ["made"], performerIds: Object.keys(hours), hours,
    production: { unitId: "unit", hours: "", rateUnits: "1", rateHours: runHours, inputs: [], qty: "" },
    ...(placements ? { placements: Object.fromEntries(Object.entries(placements).map(([person, slots]) => [person, { slots }])) } : {})
} as BusinessActivityValue);
const business = (card: BusinessActivityValue, unit: BusinessResourceSlotValue, runHours: string, extra: Partial<BusinessCapabilityValue> = {}) => {
    const empty = asBusinessCapabilityValue({});
    const rated = { ...unit, machine: { ...unit.machine!, rates: { made: { units: "1", time: runHours, per: "hrs" as const } } } };
    return {
        ...empty, openingHours: newOpeningHours(),
        founders: card.performerIds.map(id => ({ ...empty.founders[0], id, name: id, datesAway: [] })),
        offering: { ...empty.offering, activities: [card], resources: [rated] },
        ...extra
    } as BusinessCapabilityValue;
};

describe("the opening stock from the Taskbook's hours", () => {

    it("adds up two founders' hours: Aoife and Cian fill their opening hours, 10 hours a bag, 3 to 28 February 2025 with St Brigid's Day closed, make 30 bags", () => {
        const card = make("2025-02-03", { aoife: "32", cian: "18" }, "10", { aoife: week("aoife", "6.4"), cian: week("cian", "3.6") });
        const capability = business(card, loom("2"), "10");
        const place = { holidays: new Set(["2025-02-03"]), rule: null };
        // (The card's own count reads its typed 32 and 18 hours: 18; the Taskbook lays 19 days of 16 hours, 304 hours, 30 bags.)
        expect(madeBeforeOpening(card, capability.offering.resources[0], "2025-03-01", 0, capability.openingHours)).toBe(18);
        expect(openingStock(capability, new Set(["made"]), "2025-03-01", place)).toEqual({ made: 30 });
    });

    it("lowers the stock for leave and public holidays: Tama's weekdays, 8 hours a bike, a day off on 4 July and Matariki take 8 hours, 22 bikes, 23 without the holiday", () => {
        const card = make("2025-06-03", { tama: "32" }, "8", { tama: week("tama", "8", ["tue", "wed", "thu", "fri"]) });
        const capability = business(card, loom("1"), "8");
        capability.founders[0].datesAway = [{ id: "photos", from: "2025-07-04", to: "", kind: "holiday" }];
        expect(openingStock(capability, new Set(["made"]), "2025-07-05", { holidays: new Set(["2025-06-20"]), rule: null })).toEqual({ made: 22 });
        expect(openingStock(capability, new Set(["made"]), "2025-07-05", { holidays: new Set(), rule: null })).toEqual({ made: 23 });
    });

    it("counts a unit still finishing as stock from the day it is ready: Jake's boards cure for a week, 9 on the opening day and 3 after it", () => {
        const card = make("2025-03-03", { jake: "35" }, "16", { jake: week("jake", "7") });
        const capability = { ...business(card, loom("1"), "16"), delivery: { made: { calendarDays: "10" } } } as unknown as BusinessCapabilityValue;
        const ready = openingStockReady(capability, new Set(["made"]), "2025-04-05", { holidays: new Set(), rule: null });
        expect(ready).toEqual({ made: { made: true, ready: [{ units: 9, from: "2025-04-05" }, { units: 1, from: "2025-04-06" }, { units: 1, from: "2025-04-10" }, { units: 1, from: "2025-04-12" }] } });
        expect(openingStock(capability, new Set(["made"]), "2025-04-05")).toEqual({ made: 12 });
    });

    it("leaves a unit partly made at the opening out: 256 hours at 12 a throw are 21 throws, the 22nd is finished after the opening", () => {
        const card = make("2025-03-10", { maya: "38.5", oliver: "28.6667" }, "12", { maya: week("maya", "7.7"), oliver: week("oliver", "5.73334") });
        const capability = business(card, loom("2"), "12");
        // (16 days of 16 hours are 256: 21 whole throws, 4 hours of the 22nd.)
        expect(madeByTheOpening(capability, card, "2025-04-01", 0)).toEqual([{ units: 21, from: "2025-04-01" }]);
    });

    it("never counts more under way at once than the Units: three people on one loom weave no faster than its busiest weaver", () => {
        const card = make("2025-03-03", { a: "35", b: "35", c: "35" }, "10", { a: week("a", "7"), b: week("b", "7"), c: week("c", "7") });
        // (5 days of 8 hours on one loom: 40 hours, 4 runs, where the three together would have 120.)
        expect(openingStock(business(card, loom("1"), "10"), new Set(["made"]), "2025-03-08")).toEqual({ made: 4 });
    });

    it("lays a card with no rows of its own in the opening hours too: two founders, 20 days of 8 hours each, 32 bags", () => {
        const card = make("2025-03-03", { aoife: "32", cian: "18" }, "10");
        expect(openingStock(business(card, loom("2"), "10"), new Set(["made"]), "2025-03-29")).toEqual({ made: 32 });
    });
});
