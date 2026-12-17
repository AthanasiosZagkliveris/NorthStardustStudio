import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue, asLegalEntityValue, createBusinessResourceSlot } from "./answers/AnswerUtils";
import { capabilityCardDates, legalEntityCardDates, recurringPaymentDates } from "./cards/CalendarCardDates";
import { asFinancialFoundationValue, consolidateCosts, costSchedule, moneyFormatter } from "./financial/FinancialModel";

/* A card's Start date places its cost in a month of the cash flow; its End date stops a recurring cost (cost model, section 2). */

const cost = (price: string, frequency: string) => ({ price, frequency, frequencyOther: "", unit: "", currency: "" });
const PLAN = { month: "01", year: "2027" };

function schedule(fields: Record<string, unknown>) {
    const base = asBusinessCapabilityValue(undefined);
    const slot = { ...createBusinessResourceSlot(), id: "s", name: "Thing", status: "costs", ...fields };
    const capability = asBusinessCapabilityValue({ ...base, resources: { digital: [{ id: "software-web", name: "", slots: [slot] }] } });
    const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
    const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
    return costSchedule(lines.find(line => line.id === "s")!, PLAN);
}

describe("a card's dates in the cash flow", () => {

    it("a monthly cost runs from the month of its Start date", () => {
        const months = schedule({ cost: cost("30", "monthly"), startDate: "2027-04-10" });
        expect(months.slice(0, 6)).toEqual([0, 0, 0, 30, 30, 30]);
    });

    it("a cost every two years falls in its first month, then 24 months on (Questions 10, decision 2)", () => {
        const months = schedule({ cost: cost("90", "biennially"), startDate: "2027-03-01" });
        expect(months.slice(0, 30).map((amount, at) => amount > 0 ? at : -1).filter(at => at >= 0)).toEqual([2, 26]);
        expect(months[2]).toBe(90);
    });

    it("an End date stops it in that month", () => {
        const months = schedule({ cost: cost("30", "monthly"), startDate: "2027-02-01", endDate: "2027-05-31" });
        expect(months.slice(0, 7)).toEqual([0, 30, 30, 30, 30, 0, 0]);
    });

    it("a one-time cost falls in the month of its Start date", () => {
        const months = schedule({ cost: cost("200", "one-time"), startDate: "2027-03-15" });
        expect(months.slice(0, 4)).toEqual([0, 0, 200, 0]);
    });

    it("an annual cost recurs from its month", () => {
        const months = schedule({ cost: cost("120", "annually"), startDate: "2027-02-20" });
        expect(months[1]).toBe(120);
        expect(months[13]).toBe(120);
        expect(months[0]).toBe(0);
    });

});

describe("a cost that comes again on the Calendar (owner, 2026-12-16: \"Why the monthly expenses are not shown on the calendar?\"; \"I wanted to see the scheduled expenses on the calendar\")", () => {

    it("a monthly price falls due each month on its Start's day, the month's last day where shorter, until its End", () => {
        expect(recurringPaymentDates("2026-01-31", "2026-05-15", "monthly", "2026-12-16"))
            .toEqual(["2026-01-31", "2026-02-28", "2026-03-31", "2026-04-30"]);
    });

    it("keeps to last year to three years on, and a one-off or per-unit price has no payments of its own", () => {
        const yearly = recurringPaymentDates("2020-03-02", "", "annually", "2026-12-16");
        expect(yearly[0]).toBe("2025-03-02");
        expect(yearly[yearly.length - 1]).toBe("2029-03-02");
        expect(recurringPaymentDates("2026-04-01", "", "one-time", "2026-12-16")).toEqual([]);
        expect(recurringPaymentDates("2026-04-01", "", "per-unit", "2026-12-16")).toEqual([]);
    });

    it("a resource and a partner with a monthly price, and a yearly legal fee, put a payment on each date", () => {
        const slot = { ...createBusinessResourceSlot(), id: "r", name: "Broadband", status: "costs", cost: cost("38", "monthly"), startDate: "2026-11-01" };
        const capability = asBusinessCapabilityValue({ ...asBusinessCapabilityValue(undefined), resources: { utilities: [{ id: "premises-utilities", name: "", slots: [slot] }] } });
        const payments = capabilityCardDates(capability, [], "2026-12-16").filter(entry => entry.kind === "payment" && entry.card === "r");
        expect(payments.slice(0, 2).map(entry => [entry.date, entry.label])).toEqual([["2026-11-01", "Payment due"], ["2026-12-01", "Payment due"]]);
        expect(new Set(payments.map(entry => entry.key)).size).toBe(payments.length);
        const priced = capabilityCardDates(capability, [], "2026-12-16", moneyFormatter("GBP")).filter(entry => entry.kind === "payment" && entry.card === "r");
        expect(priced[0].label).toBe("Payment due £38");
        const landlord = { id: "l", category: "suppliers", group: "property-vehicles-facilities", name: "Landlord", startDate: "2026-12-01", cost: cost("1250", "monthly"), extras: { "service-charge": "180" }, offeringIds: [] };
        const rented = capabilityCardDates(asBusinessCapabilityValue({ ...asBusinessCapabilityValue(undefined), providers: [landlord] }), [], "2026-12-16", moneyFormatter("GBP"))
            .filter(entry => entry.card === "l" && entry.kind === "payment" && entry.date === "2026-12-01").map(entry => entry.label);
        expect(rented).toEqual(["Payment due £1,250", "Service charge due £180"]);
        const legal = legalEntityCardDates(asLegalEntityValue({ expenses: [{ id: "e", name: "Confirmation statement", date: "2026-03-02", frequency: "Annually", cost: "50" }] }), "2026-12-16");
        expect(legal.map(entry => entry.date)).toEqual(["2026-03-02", "2027-03-02", "2028-03-02", "2029-03-02"]);
    });
});
