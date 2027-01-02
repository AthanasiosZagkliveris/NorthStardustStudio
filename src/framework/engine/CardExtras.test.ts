import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue, asLegalEntityValue, createBusinessPartner, sendingShown } from "./answers/AnswerUtils";
import { calculatedLines } from "./financial/CalculatedLines";
import { financialForecast } from "./financial/FinancialForecast";
import { asFinancialFoundationValue, asFinancialSustainabilityValue, consolidateCosts, createRevenueStream } from "./financial/FinancialModel";
import { createGlobalSettings } from "./GlobalSettings";

/* X6, X7, P1: the extras that are a rate or a floor become lines or a purchase rule: customs duty and other duties on the goods, a person's commission, a minimum order. */

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const PLAN = { month: "01", year: "2027" };

function producer(fields: Record<string, unknown> = {}) {
    return { ...createBusinessPartner("Wool mill", "suppliers"), id: "mill", name: "Wool mill", group: "producers-wholesalers", offeringIds: ["o1"], startDate: "2027-01-01", cost: cost("2", "per-unit", "kg"), ...fields };
}

function consolidated(partner: object, extra: object = {}) {
    const base = asBusinessCapabilityValue(undefined);
    const capability = asBusinessCapabilityValue({ ...base, ...extra, offering: { ...base.offering, ...(extra as { offering?: object }).offering, providers: [partner] } });
    const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
    const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
    return { capability, foundation, lines };
}

describe("duties on import (percent of cost)", () => {

    it("are lines of the goods' own kind: the card's price times the rate, per unit like the goods", () => {
        const { lines } = consolidated(producer({ extras: { "import-duty": "7" }, imported: true }));
        const duty = lines.find(line => line.id === "mill:import-duty")!;
        expect(duty.amount).toBe(0.14);
        expect(duty.frequency).toBe("per-unit");
        expect(lines.find(line => line.id === "mill")!.amount).toBe(2);
    });

    // (Change 4, owner's go 2027-01-02 17:40 UTC+2: a saved Customs duty and Other duties read as one Duties on import, their sum, so the cost is the same.)
    it("a saved customs duty and other duties read as one duty on import, their sum", () => {
        const { lines } = consolidated(producer({ extras: { "customs-duty": "5", "other-duties": "2" } }));
        expect(lines.find(line => line.id === "mill:import-duty")!.amount).toBe(0.14);
        expect(lines.some(line => line.id === "mill:customs-duty" || line.id === "mill:other-duties")).toBe(false);
    });

    it("clearance and handling stays one line per shipment", () => {
        const { lines } = consolidated(producer({ extras: { "clearance-handling": "40" } }));
        const clearance = lines.find(line => line.id === "mill:clearance-handling")!;
        expect(clearance.amount).toBe(40);
        expect(clearance.frequency).toBe("per-project");
    });

    // (M1, owner's go 2026-12-28 13:24 UTC+2: the maker's charge for each order it sends to your customers.)
    it("Sending to customers is a cost of each order, shown where the maker sends an Offering it serves or a figure is typed", () => {
        const { lines } = consolidated(producer({ extras: { "sending-to-customers": "4.5" } }));
        const sending = lines.find(line => line.id === "mill:sending-to-customers")!;
        expect(sending.amount).toBe(4.5);
        expect(sending.frequency).toBe("per-order");
        expect(sending.offeringIds).toEqual(["o1"]);
        expect(sendingShown({ offeringIds: ["o1"], extras: {} }, new Set(["o1"]))).toBe(true);
        expect(sendingShown({ offeringIds: ["o1"], extras: {} }, new Set(["o2"]))).toBe(false);
        expect(sendingShown({ offeringIds: ["o1"], extras: { "sending-to-customers": "4.5" } }, new Set())).toBe(true);
    });

    it("an extra not ticked (no figure) adds nothing", () => {
        const { lines } = consolidated(producer({ extras: { "import-duty": "" } }));
        expect(lines.some(line => line.id === "mill:import-duty")).toBe(false);
    });

});

describe("a person's commission (percent of revenue)", () => {

    it("is a calculated line of the revenue it follows, not a fixed cost", () => {
        const base = asBusinessCapabilityValue(undefined);
        const slot = {
            id: "seller", name: "Seller", status: "costs", category: "hr", group: "delivery-team", offeringIds: ["o1"], startDate: "2027-01-01",
            cost: cost("1000", "monthly"), extras: { commission: "3" }
        };
        const capability = asBusinessCapabilityValue({ ...base, offering: { ...base.offering, resources: [{ ...base.offering.resources[0], ...slot }] } });
        const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
        const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
        const commission = lines.find(line => line.id === "seller:commission");
        expect(commission?.frequency).toBe("usage-based");
        expect(commission?.billing).toBe("percentage");
        expect(commission?.amount).toBe(3);
    });

});

describe("the minimum order (X6)", () => {

    function run(minimum: string, demand: number) {
        const { capability, foundation, lines } = consolidated(producer({ extras: { "minimum-order": minimum } }));
        // (300 units a month, from month 1.)
        const streams = [{ ...createRevenueStream(), id: "s", offeringId: "o1", price: "100", volume: String(demand), start: { month: "01", year: "2027" }, frequency: "monthly" as const, itemsPerOrder: "1" }];
        const revenuePage = asFinancialSustainabilityValue({ streams });
        const calculated = calculatedLines({ foundation, revenuePage, lines, capability, settings: createGlobalSettings(), openingDate: "2027-01-01", drawings: false });
        const forecast = financialForecast(foundation, revenuePage, lines, asLegalEntityValue({}), String, calculated);
        return forecast.profitAndLoss.rows.find(row => row.label === "Cost of sales (variable costs)")!.values.slice(0, 4);
    }

    it("without a minimum the cost follows the units sold", () => {
        expect(run("", 300)).toEqual([600, 600, 600, 600]);
    });

    it("buys the minimum when a purchase is needed, carries the excess, and buys nothing while stock covers the demand", () => {
        // Minimum 500 at 2: month 1 buys 500 (1,000), carries 200; month 2 needs 100 from the market, buys 500 (1,000), carries 400; month 3 is met from stock (0); month 4 buys again.
        expect(run("500", 300)).toEqual([1000, 1000, 0, 1000]);
    });

});

// (S1, owner's go 2026-12-28 13:24 UTC+2: when a supplier is paid.)
describe("when a supplier is paid (S1)", () => {

    function run(fields: Record<string, unknown>) {
        const { capability, foundation, lines } = consolidated(producer(fields));
        const streams = [{ ...createRevenueStream(), id: "s", offeringId: "o1", price: "100", volume: "300", start: { month: "01", year: "2027" }, frequency: "monthly" as const, itemsPerOrder: "1" }];
        const revenuePage = asFinancialSustainabilityValue({ streams });
        const calculated = calculatedLines({ foundation, revenuePage, lines, capability, settings: createGlobalSettings(), openingDate: "2027-01-01", drawings: false });
        return financialForecast(foundation, revenuePage, lines, asLegalEntityValue({}), String, calculated);
    }
    const row = (forecast: ReturnType<typeof run>, table: "profitAndLoss" | "balanceSheet" | "cashFlow", label: string) => forecast[table].rows.find(entry => entry.label === label);

    it("30 days after delivery pays each month's materials a month later, owed meanwhile, and the balance sheet still balances", () => {
        const on = run({});
        const later = run({ paid: "after-30" });
        expect(row(on, "cashFlow", "Variable costs of sales")!.values.slice(0, 3)).toEqual([-600, -600, -600]);
        expect(row(later, "cashFlow", "Variable costs of sales")!.values.slice(0, 3).map(amount => amount + 0)).toEqual([0, -600, -600]);
        // The cost stays where it falls.
        expect(row(later, "profitAndLoss", "Cost of sales (variable costs)")!.values.slice(0, 3)).toEqual([600, 600, 600]);
        expect(row(later, "balanceSheet", "Payments due to suppliers")!.values.slice(0, 2)).toEqual([600, 600]);
        const assets = row(later, "balanceSheet", "Total assets")!.values;
        const claims = row(later, "balanceSheet", "Total liabilities and equity")!.values;
        assets.forEach((amount, index) => expect(amount).toBeCloseTo(claims[index], 2));
    });

    it("14 days after pays part in the next month; On order pays its Weeks to deliver ahead, a prepaid cost meanwhile", () => {
        const fortnight = row(run({ paid: "after-14" }), "cashFlow", "Variable costs of sales")!.values.slice(0, 2);
        expect(fortnight[0]).toBeCloseTo(-320, 2);
        expect(fortnight[1]).toBeCloseTo(-600, 2);
        const ahead = run({ paid: "order", leadWeeks: "4" });
        expect(row(ahead, "balanceSheet", "Prepaid expenses")!.values[0]).toBeGreaterThan(0);
        const assets = row(ahead, "balanceSheet", "Total assets")!.values;
        const claims = row(ahead, "balanceSheet", "Total liabilities and equity")!.values;
        assets.forEach((amount, index) => expect(amount).toBeCloseTo(claims[index], 2));
    });

});

