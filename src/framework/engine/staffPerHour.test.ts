import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue, asLegalEntityValue } from "./answers/AnswerUtils";
import { asFinancialFoundationValue, consolidateCosts } from "./financial/FinancialModel";

/* A STAFF CARD PAID PER HOUR (Business System 6 s5.3): its pay an hour times its Working Hours a month, a monthly pay line, never a cost for each item sold. */

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const PLAN = { month: "03", year: "2027" };

const linesFor = (slot: Record<string, unknown>, where: "offering" | "infrastructure") => {
    const base = asBusinessCapabilityValue(undefined);
    const card = { id: "packer", name: "Packer", status: "costs", category: "hr", startDate: "2027-03-01", offeringIds: ["o1"], ...slot };
    const capability = asBusinessCapabilityValue(where === "offering"
        ? { ...base, offering: { ...base.offering, resources: [{ ...base.offering.resources[0], ...card, group: "delivery-team" }] } }
        : { ...base, resources: { "business-people": [{ id: "admin-team", name: "", slots: [{ ...card, group: "admin-team", offeringIds: [] }] }] } });
    const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
    return consolidateCosts(foundation, { legalEntity: asLegalEntityValue({ organisation: { country: "GB" } }), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "GBP", foundersLinked: false });
};

describe("a Staff card paid per hour", () => {

    it("costs its pay an hour times its Working Hours each month, the same as that pay typed Monthly", () => {
        // (A packer at a Swansea plant nursery: £10.85 an hour for 86:40 hours a month = £940.37 a month.)
        const hourly = linesFor({ hoursAvailable: "86.67", cost: cost("10.85", "per-unit", "hour") }, "offering").find(line => line.id === "packer")!;
        expect(hourly.frequency).toBe("monthly");
        expect(hourly.behaviour).toBe("fixed");
        expect(hourly.amount).toBeCloseTo(940.37, 2);
        const monthly = linesFor({ hoursAvailable: "86.67", cost: cost("940.37", "monthly") }, "offering").find(line => line.id === "packer")!;
        expect(hourly.frequency).toBe(monthly.frequency);
        expect(hourly.behaviour).toBe(monthly.behaviour);
    });

    it("counts every person on the card", () => {
        const two = linesFor({ hoursAvailable: "100", quantity: "2", cost: cost("12.71", "per-unit", "hour") }, "offering").find(line => line.id === "packer")!;
        expect(two.amount).toBeCloseTo(2542, 2);
    });

    it("does the same on an Admin Team card", () => {
        const admin = linesFor({ hoursAvailable: "40", cost: cost("13", "per-unit", "hour") }, "infrastructure").find(line => line.id === "packer")!;
        expect(admin.frequency).toBe("monthly");
        expect(admin.amount).toBe(520);
    });

});

describe("a Staff card paid by the week or the year (Questions 19 s4.27)", () => {

    it("costs a week's pay x 52 / 12 each month", () => {
        // (A bakery assistant in Wexford: EUR 520 a week = EUR 2,253.33 a month.)
        const weekly = linesFor({ hoursAvailable: "", cost: cost("520", "weekly") }, "offering").find(line => line.id === "packer")!;
        expect(weekly.frequency).toBe("monthly");
        expect(weekly.behaviour).toBe("fixed");
        expect(weekly.amount).toBeCloseTo(2253.33, 2);
    });

    it("costs a year's pay / 12 each month, never once a year", () => {
        // (A bookings coordinator: GBP 27,600 a year = GBP 2,300 a month.)
        const yearly = linesFor({ hoursAvailable: "150", cost: cost("27600", "annually") }, "infrastructure").find(line => line.id === "packer")!;
        expect(yearly.frequency).toBe("monthly");
        expect(yearly.amount).toBe(2300);
    });

    it("counts every person on the card", () => {
        const two = linesFor({ quantity: "2", cost: cost("600", "weekly") }, "offering").find(line => line.id === "packer")!;
        expect(two.amount).toBeCloseTo(5200, 2);
    });

});
