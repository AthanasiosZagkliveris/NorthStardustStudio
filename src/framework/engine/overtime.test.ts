import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue, asLegalEntityValue } from "./answers/AnswerUtils";
import { asFinancialFoundationValue, consolidateCosts } from "./financial/FinancialModel";
import { overtimeOf } from "./legal/LegalFigures";

/* A STAFF CARD'S OVERTIME (holidays 9; Questions 19 s4.20): Working Hours past the country's overtime week, each such hour paid at the law's rate. */

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const PLAN = { month: "01", year: "2027" };

describe("the hours past the law's week", () => {

    it("cost half as much again in the US past 40 hours a week, and in Ontario past 44", () => {
        // (200 hours a month = 46.15 a week: 6.15 over 40, 26.67 hours a month, each $10 more at $20 an hour.)
        const us = overtimeOf(cost("20", "per-unit", "hour"), "200", "US", "2027-01-01")!;
        expect(us.limit).toBe(40);
        expect(us.weekly).toBeCloseTo(46.15, 2);
        expect(us.overMonth).toBeCloseTo(26.67, 2);
        expect(us.extra).toBe(266.67);
        // (A monthly salary over the same hours: its rate an hour is the salary over them, $4,000 / 200 = $20.)
        expect(overtimeOf(cost("4000", "monthly"), "200", "US", "2027-01-01")!.extra).toBe(266.67);
        const ontario = overtimeOf(cost("20", "per-unit", "hour"), "200", "CA", "2027-01-01")!;
        expect(ontario.limit).toBe(44);
        expect(ontario.extra).toBe(Math.round((200 * 12 / 52 - 44) * 52 / 12 * 10 * 100) / 100);
    });

    it("adds nothing within the week, where the law sets no rate, or where the pay an hour is not known", () => {
        expect(overtimeOf(cost("20", "per-unit", "hour"), "160", "US", "2027-01-01")).toBeNull();
        expect(overtimeOf(cost("20", "per-unit", "hour"), "200", "GB", "2027-01-01")).toBeNull();
        expect(overtimeOf(cost("20", "per-unit", "hour"), "", "US", "2027-01-01")).toBeNull();
        expect(overtimeOf(cost("", "monthly"), "200", "US", "2027-01-01")).toBeNull();
    });

    it("is a monthly line of the Staff card's own, which the employer's on-costs read as pay", () => {
        const base = asBusinessCapabilityValue(undefined);
        const slot = {
            id: "tech", name: "Technician", status: "costs", category: "hr", group: "delivery-team", offeringIds: ["o1"], startDate: "2027-01-01",
            hoursAvailable: "200", cost: cost("4000", "monthly")
        };
        const capability = asBusinessCapabilityValue({ ...base, offering: { ...base.offering, resources: [{ ...base.offering.resources[0], ...slot }] } });
        const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
        const legalEntity = asLegalEntityValue({ organisation: { country: "US" } });
        const lines = consolidateCosts(foundation, { legalEntity, capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "USD", foundersLinked: false });
        const overtime = lines.find(line => line.id === "tech:overtime");
        expect(overtime?.name).toBe("Technician: overtime");
        expect(overtime?.amount).toBe(266.67);
        expect(overtime?.frequency).toBe("monthly");
        expect(overtime?.groupId).toBe("delivery-team");
        expect(overtime?.startDate).toBe("2027-01-01");
        // (In Great Britain the same card has no overtime line.)
        const gb = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({ organisation: { country: "GB" } }), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "GBP", foundersLinked: false });
        expect(gb.some(line => line.id === "tech:overtime")).toBe(false);
    });

});

describe("the week by the place where the business works (the law by place proposal P2 and P3)", () => {

    it("reads the province's week first, the country's after", () => {
        // (200 hours a month = 46.15 a week: British Columbia's week is 40, Nova Scotia's 48, Ontario's (the country's row) 44.)
        expect(overtimeOf(cost("20", "per-unit", "hour"), "200", "CA", "2027-01-01", "BC")!.limit).toBe(40);
        expect(overtimeOf(cost("20", "per-unit", "hour"), "200", "CA", "2027-01-01", "NS")).toBeNull();
        expect(overtimeOf(cost("20", "per-unit", "hour"), "200", "CA", "2027-01-01", "ON")!.limit).toBe(44);
        expect(overtimeOf(cost("20", "per-unit", "hour"), "200", "US", "2027-01-01", "CA")!.limit).toBe(40);
    });

    it("pays New Brunswick's overtime at 1.5 times the minimum wage, so a pay above that adds nothing", () => {
        expect(overtimeOf(cost("40", "per-unit", "hour"), "200", "CA", "2027-01-01", "NB")!.extra).toBe(0);
        const low = overtimeOf(cost("16", "per-unit", "hour"), "200", "CA", "2027-01-01", "NB")!;
        expect(low.extra).toBeGreaterThan(0);
        expect(low.limit).toBe(44);
    });
});
