import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import type { BusinessActivityValue, BusinessCapabilityValue, BusinessPartnerValue, BusinessResourceSlotValue } from "../capability/types.ts";
import { newOpeningHours } from "../capability/openingHours.ts";
import { staffWeeks, taskbookCosts } from "./taskbookCosts.ts";
import { contractOf } from "../legal/Contracts.ts";

/* WHAT THE TASKBOOK'S HOURS COST (the organisation planner, section 7; owner, 2026-12-19, U1 and U2). 1 March 2027 is a Monday. */

const empty = asBusinessCapabilityValue({});
const base = empty.offering.activities[0];
const activity = (id: string, person: string, patch: Partial<BusinessActivityValue>): BusinessActivityValue => ({
    ...base, id, name: id, performerIds: [person], timing: "routine", frequency: "daily", startDate: "2027-01-01", endDate: "", completed: false, hours: { [person]: "5" }, ...patch
});
const staff = (patch: Partial<BusinessResourceSlotValue> = {}) => ({
    id: "staff-1", name: "Shop assistant", category: "hr", group: "delivery-team", status: "hire", offeringIds: [], datesAway: [],
    cost: { price: "1000", frequency: "monthly", frequencyOther: "", unit: "", currency: "" }, hoursAvailable: "86.67", ...patch
}) as unknown as BusinessResourceSlotValue;
const capabilityWith = (patch: Partial<BusinessCapabilityValue>, offering: Partial<BusinessCapabilityValue["offering"]> = {}): BusinessCapabilityValue => ({
    ...empty, openingHours: newOpeningHours(), ...patch, offering: { ...empty.offering, activities: [], resources: [], ...offering }
});
const none = new Set<string>();

describe("the Taskbook's costs", () => {

    it("costs nothing with no staff and no added Hrs (both examples)", () => {
        const capability = capabilityWith({}, { activities: [activity("emails", "founder-1", {})] });
        expect(taskbookCosts(capability, "GB", none, "2027-03-01", "2027-03-31")).toEqual([]);
    });

    it("pays a staff week's hours past the card's Working Hours at the hourly pay", () => {
        // (86.67 Hrs a month on the card = 20.00 a week, 25 placed: 5.00 Hrs at £1,000 / 86.67 = £11.54 an hour.)
        const capability = capabilityWith({}, { resources: [staff()], activities: [activity("shop", "staff-1", {})] });
        const lines = taskbookCosts(capability, "GB", none, "2027-03-01", "2027-03-07");
        expect(lines.map(line => [line.id, line.month, line.kind, line.amount])).toEqual([["staff-1:taskbook-extra", "2027-03", "staff-extra", 57.68]]);
    });

    it("adds nothing for a week within the card's Working Hours", () => {
        const capability = capabilityWith({}, { resources: [staff()], activities: [activity("shop", "staff-1", { hours: { "staff-1": "4" } })] });
        expect(taskbookCosts(capability, "GB", none, "2027-03-01", "2027-03-07")).toEqual([]);
    });

    it("costs nothing for a partner's or a supplier's Hrs: they are not in the Taskbook, their card holds their cost (owner, 2026-12-21)", () => {
        const supplier = { ...empty.offering.providers[0], id: "sup", name: "Photographer", category: "suppliers", offeringIds: [], cost: { price: "40", frequency: "per-unit", frequencyOther: "", unit: "hour", currency: "" } } as unknown as BusinessPartnerValue;
        const shoot = activity("shoot", "sup", { frequency: "weekly", hours: { sup: "2" }, placements: { sup: { slots: [{ id: "a", day: "wed", hours: "2", times: "1", start: "10:00" }] } } });
        const change = { id: "c", section: "events" as const, activityId: "shoot", personId: "sup", date: "2027-03-03", hours: "5", start: "10:00", basis: 2 };
        const capability = capabilityWith({ taskbookChanges: [change] }, { providers: [supplier], activities: [shoot] });
        expect(taskbookCosts(capability, "GB", none, "2027-03-01", "2027-03-07").map(line => [line.id, line.amount])).toEqual([]);
        const partner = { ...supplier, category: "partners" } as BusinessPartnerValue;
        expect(taskbookCosts({ ...capability, offering: { ...capability.offering, providers: [partner] } }, "GB", none, "2027-03-01", "2027-03-07")).toEqual([]);
    });
    it("gives a Staff card's planned hours week by week, and the contract they make (Questions 19 s4.28)", () => {
        // (A Mackay ice-cream van's server: 5 Hrs every day; then the same work done by 11 April, 6 weeks of the 13.)
        const every = capabilityWith({}, { resources: [staff()], activities: [activity("van", "staff-1", {})] });
        const weeks = staffWeeks(every, "staff-1", "AU", none, "2027-03-01", "2027-05-30");
        expect(weeks).toHaveLength(13);
        expect(new Set(weeks).size).toBe(1);
        expect(contractOf("", weeks)).toBe("permanent");
        const ending = capabilityWith({}, { resources: [staff()], activities: [activity("van", "staff-1", { endDate: "2027-04-11", completed: true })] });
        expect(contractOf("", staffWeeks(ending, "staff-1", "AU", none, "2027-03-01", "2027-05-30"))).toBe("irregular");
        expect(staffWeeks(every, "nobody", "AU", none, "2027-03-01", "2027-05-30")).toEqual([]);
    });
});

describe("overtime by the place where the business works (the law by place proposal P2 and P3)", () => {
    // (A Sacramento meal-prep cook: four 10-hour days a week, 40 hours, the card's own week, at $20 an hour. No breaks are passed, so only the shifts count.)
    const days = (["mon", "tue", "wed", "thu"] as const).map((day, at) => ({ id: "d" + at, day, hours: "10", times: "1", start: "07:00" }));
    const cook = staff({ id: "cook", name: "Cook", hoursAvailable: "173.3333", cost: { price: "3466.666", frequency: "monthly", frequencyOther: "", unit: "", currency: "" } });
    const shifts = activity("prep", "cook", { frequency: "weekly", hours: { cook: "40" }, placements: { cook: { slots: days } } });
    const capability = capabilityWith({}, { resources: [cook], activities: [shifts] });

    it("pays California's daily overtime on the hours past 8 a day, which the federal week leaves out", () => {
        const week = (place: string) => taskbookCosts(capability, "US", none, "2027-03-01", "2027-03-07", "", place);
        expect(week("")).toEqual([]);
        // (2 hours past 8 on each of 4 days: 8 hours at half the $20 again, $80.)
        expect(week("CA").map(line => [line.id, line.amount])).toEqual([["cook:taskbook-extra", 80]]);
        // (Colorado counts a day past 12 hours only: none.)
        expect(week("CO")).toEqual([]);
    });

    it("pays British Columbia's daily overtime, and Ontario's (the country's row) none within its 44-hour week", () => {
        expect(taskbookCosts(capability, "CA", none, "2027-03-01", "2027-03-07", "", "BC").map(line => line.amount)).toEqual([80]);
        expect(taskbookCosts(capability, "CA", none, "2027-03-01", "2027-03-07", "", "ON")).toEqual([]);
    });
});
