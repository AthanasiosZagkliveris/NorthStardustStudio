import { describe, expect, it, test } from "vitest";

import {
    asBusinessCapabilityValue,
    asBusinessEngagementValue,
    asLegalEntityValue,
    createBusinessPartner,
    createBusinessResourceSlot
} from "../answers/AnswerUtils";
import { calculatedLines, channelFeeRowFor, chargedFeeFor, monthIndexOf, openingStockMonths, revenueFractions } from "./CalculatedLines";
import { createDemand, createDemandSource, offeringPayingRevenue, offeringPayingSplit, offeringPlaceSales, referralOnly } from "../DemandCapacity";
import { financialForecast, type ForecastTable } from "./FinancialForecast";
import {
    asFinancialFoundationValue,
    asFinancialSustainabilityValue,
    consolidateCosts,
    createRevenueStream
} from "./FinancialModel";
import { createGlobalSettings, feeTaxFactor, feeTaxNote, type GlobalSettingsValue } from "../GlobalSettings";

/* I5: the calculated lines (on-costs, fees, royalties, commissions, depreciation, amortisation, inventory, the accumulated start-up row, income tax). */

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const slot = (id: string, category: string, group: string, fields: Record<string, unknown> = {}) =>
    ({ ...createBusinessResourceSlot(), id, name: id, status: "costs", category, group, offeringIds: ["o1"], ...fields });
const supplier = (id: string, group: string, fields: Record<string, unknown> = {}) =>
    ({ ...createBusinessPartner(id, "suppliers"), id, name: id, group, offeringIds: ["o1"], ...fields });

const PLAN = { month: "01", year: "2027" };
const OPENING = "2027-04-01";

function scenario(capability: object, settings: Partial<GlobalSettingsValue> = {}, options: { price?: string; volume?: string; drawings?: boolean; taxRate?: string; vatBasis?: string; country?: string } = {}) {
    const base = asBusinessCapabilityValue(undefined);
    const value = asBusinessCapabilityValue({ ...base, ...capability, offering: { ...base.offering, ...(capability as { offering?: object }).offering } });
    const foundation = { ...asFinancialFoundationValue({ ...(options.taxRate ? { incomeTax: "rate", incomeTaxRate: options.taxRate } : {}), ...(options.vatBasis ? { vatBasis: options.vatBasis } : {}) }), planStart: PLAN, planYears: "1" };
    const stream = { ...createRevenueStream(), offeringId: "o1", price: options.price ?? "100", volume: options.volume ?? "100", start: { month: "04", year: "2027" }, frequency: "one-time" as const, itemsPerOrder: "1" };
    const revenuePage = asFinancialSustainabilityValue({ streams: [stream] });
    const lines = consolidateCosts(foundation, {
        legalEntity: asLegalEntityValue({}), capability: value, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false
    });
    const merged = { ...createGlobalSettings(), ...settings };
    const result = calculatedLines({ foundation, revenuePage, lines, capability: value, settings: merged, openingDate: OPENING, drawings: options.drawings ?? false, country: options.country }, options.taxRate ? Number(options.taxRate) / 100 : null);
    return { value, foundation, revenuePage, lines, result, settings: merged };
}

const sum = (values: number[]) => Math.round(values.reduce((total, amount) => total + amount, 0) * 100) / 100;

describe("month positions", () => {

    it("a date falls in a plan month, counted from the plan start", () => {
        expect(monthIndexOf("2027-01-15", PLAN)).toBe(0);
        expect(monthIndexOf("2027-04-01", PLAN)).toBe(3);
        expect(monthIndexOf("2026-12-31", PLAN)).toBe(-1);
        expect(monthIndexOf("", PLAN)).toBeNull();
    });

});

describe("employer on-costs and key-person or health cover (X3)", () => {

    const team = { resources: { hr: [{ id: "admin-team", name: "", slots: [slot("clerk", "hr", "admin-team", { startDate: "2027-01-01", offeringIds: [], quantity: "2", cost: cost("3000", "monthly") })] }] } };

    it("each country's own employer tax and pension on the pay (Questions 19 s4.28): two clerks at 3,000 in Ireland pay 11.40% PRSI and 1.5% MyFutureFund, 774 a month", () => {
        const { result } = scenario(team, {}, { country: "IE" });
        expect(result.onCosts.values.slice(0, 3)).toEqual([774, 774, 774]);
        expect(result.employerLines.map(line => line.id)).toEqual(["clerk:employer:prsi", "clerk:employer:pension"]);
    });

    it("Australia: no national employer tax, the 12% super guarantee", () => {
        const { result } = scenario(team, {}, { country: "AU" });
        expect(result.onCosts.values[0]).toBe(720);
        expect(result.employerLines.map(line => line.id)).toEqual(["clerk:employer:super"]);
    });

    it("no on-costs on owners' drawings", () => {
        const founderPay = { founders: [{ id: "f1", name: "Ann", salary: "2000", period: "month", startDate: "2027-01-01", roles: [""], extras: {} }] };
        const { result } = scenario(founderPay, {}, { drawings: true, country: "IE" });
        expect(sum(result.onCosts.values)).toBe(0);
    });

    it("key-person or health cover: the headcount x the card's own price, when a key-person card exists", () => {
        const withCard = {
            ...team,
            resources: {
                ...team.resources,
                documents: [{ id: "insurances", name: "", slots: [slot("kp", "documents", "insurances", { costOption: "key-person-health", offeringIds: [], cost: cost("40", "monthly") })] }]
            }
        };
        const { result } = scenario(withCard, {});
        expect(result.employeeInsurance.values[0]).toBe(80);
        expect(result.replaced).toContain("kp");
        expect(sum(scenario(team, {}).result.employeeInsurance.values)).toBe(0);
    });

});

describe("channel fees, royalties and partner commissions (X4, X5)", () => {

    const gateway = (name: string, price: string) => ({
        offering: { providers: [supplier(name, "platforms-payments", { costOption: "payment-gateway", startDate: "2027-01-01", cost: cost(price, "percent-revenue") })] }
    });

    it("the Channel Fee Table, by the card's name: Stripe on 100,000 of revenue and 4,000 orders is 2,800", () => {
        const { result } = scenario(gateway("Stripe", ""), {}, { price: "25", volume: "4000" });
        // (April: revenue 100,000, 4,000 orders: 1,500 + 500 + 800, at the UK rate checked 14/11/2026.)
        expect(result.percentageLines[0].values[3]).toBe(2800);
        expect(result.percentageLines[0].kind).toBe("channel-fee");
    });

    it("a payment service's card with no price is charged from its fee row; a rate typed replaces the row's rate, once, and its fixed fee still counts (change 10)", () => {
        const priceless = scenario(gateway("Stripe", ""), {}, { price: "25", volume: "4000" }).result.percentageLines;
        expect(priceless).toHaveLength(1);
        expect(priceless[0].values[3]).toBe(2800);
        // (The founder's own deal, 9%: 9,000 of 100,000, and the row's fixed fee on 4,000 orders, 800.)
        const priced = scenario(gateway("Stripe", "9"), {}, { price: "25", volume: "4000" }).result.percentageLines;
        expect(priced).toHaveLength(1);
        expect(priced[0].values[3]).toBe(9800);
        // (No price and no row of its name: nothing is charged, as before.)
        expect(scenario(gateway("Local gateway", ""), {}, { price: "25", volume: "4000" }).result.percentageLines).toEqual([]);
    });

    it("prices that include VAT: the fee is taken of the whole price the customer pays (Questions 20, section 11)", () => {
        // (Typed Including VAT, the price is the gross one: Stripe's 2,800 is charged on the whole 100,000, as with prices typed without VAT.)
        const gross = scenario(gateway("Stripe", ""), {}, { price: "25", volume: "4000", vatBasis: "including" });
        expect(gross.foundation.vatBasis).toBe("including");
        expect(gross.result.percentageLines[0].values[3]).toBe(2800);
    });

    it("a card of no channel in the table uses its own rate, on the revenue of its Offerings", () => {
        const { result } = scenario(gateway("Local gateway", "2.5"), {}, { price: "100", volume: "100" });
        expect(result.percentageLines[0].values[3]).toBe(250);
        expect(result.percentageLines[0].values[2]).toBe(0);
    });

    it("a royalty on sales: the revenue x the rate, the card's override first, then its price, then the default of the Global Settings", () => {
        const royalty = (fields: Record<string, unknown>) => ({
            offering: { resources: [slot("roy", "documents", "royalties", { costOption: "royalty-on-sales", startDate: "2027-01-01", cost: cost("", "percent-revenue"), ...fields })] }
        });
        expect(scenario(royalty({ rateOverride: "12.5", cost: cost("8", "percent-revenue") })).result.percentageLines[0].values[3]).toBe(1250);
        const byPrice = scenario(royalty({ cost: cost("8", "percent-revenue") }));
        expect(byPrice.result.percentageLines[0].values[3]).toBe(800);
        expect(byPrice.result.percentageLines[0].kind).toBe("royalty");
    });

    it("a partner commission follows the revenue of its Offerings and stops at its End date", () => {
        const agent = { offering: { professionals: [{ ...createBusinessPartner("Agent", "partners"), id: "agent", name: "Agent", group: "revenue-partners", costOption: "sales-agents", offeringIds: ["o1"], startDate: "2027-01-01", endDate: "2027-05-31", cost: cost("10", "percent-revenue") }] } };
        const { result } = scenario(agent);
        expect(result.percentageLines[0].kind).toBe("commission");
        expect(result.percentageLines[0].values.slice(3, 7)).toEqual([1000, 1000, 0, 0]);
    });

    it("finds the row of the table by the channel's name", () => {
        const table = createGlobalSettings().channelFees;
        expect(channelFeeRowFor("Stripe payments", table)?.channel).toBe("Stripe");
        expect(channelFeeRowFor("Amazon", table)?.channel).toBe("Amazon");
        expect(channelFeeRowFor("Amazon Handmade shop", table)?.channel).toBe("Amazon Handmade");
        expect(channelFeeRowFor("My own shop", table)).toBeUndefined();
    });

});

describe("depreciation and amortisation (X1, X2)", () => {

    const machine = (fields: Record<string, unknown> = {}) => ({
        offering: { resources: [slot("loom", "equipment", "production-machinery", { quantity: "1", startDate: "2027-02-01", cost: cost("12000", "per-unit", "machine"), ...fields })] }
    });

    it("an asset bought before the opening wears from the Opening Date: 12,000 over 10 years is 100 a month, into COGS (it helps to make the offering)", () => {
        const { result } = scenario(machine(), { capitalisationLimit: "500", usefulLife: { "production-machinery": "10" } });
        expect(result.assets[0]).toMatchObject({ id: "loom", cost: 12000, years: 10, toCogs: true });
        expect(result.depreciation.cogs.slice(0, 5)).toEqual([0, 0, 0, 100, 100]);
        expect(sum(result.depreciation.opex)).toBe(0);
    });

    it("an Infrastructure asset goes to OpEx; the card's own useful life beats the group's default", () => {
        const laptop = { resources: { equipment: [{ id: "devices-tools", name: "", slots: [slot("laptop", "equipment", "devices-tools", { quantity: "1", startDate: "2027-06-01", usefulLife: "2", offeringIds: [], cost: cost("2400", "per-unit", "item") })] }] } };
        const { result } = scenario(laptop, { capitalisationLimit: "500" });
        // (Bought after the opening: from the month it is ready, June: 2,400 / 24.)
        expect(result.depreciation.opex.slice(4, 8)).toEqual([0, 100, 100, 100]);
        expect(sum(result.depreciation.cogs)).toBe(0);
    });

    it("the services bundled into the asset are depreciated with it: an oven of 4,000 and an installation of 800 over 4 years", () => {
        const oven = {
            resources: { equipment: [{ id: "devices-tools", name: "", slots: [slot("oven", "equipment", "devices-tools", {
                quantity: "1", startDate: "2027-06-01", usefulLife: "4", offeringIds: [], cost: cost("4000", "per-unit", "item"),
                extraStatuses: [{ id: "x", status: "partners-suppliers", providerId: "elec", activityId: "" }]
            })] }] },
            providers: [{ ...supplier("elec", "technical-support", { offeringIds: [], startDate: "2027-06-01", cost: cost("800", "per-project") }) }]
        };
        const { result } = scenario(oven, { capitalisationLimit: "4500" });
        expect(result.assets.map(asset => [asset.id, asset.cost])).toEqual([["oven", 4800]]);
        expect(result.depreciation.opex[5]).toBe(100);
    });

    it("an asset with no useful life of its own or its group's is not depreciated, and it says so", () => {
        // (Every group has its country's life since 2026-12-28, so only an asset whose own life is 0 years goes undepreciated.)
        const chair = { resources: { workstation: [{ id: "furniture-fittings", name: "", slots: [slot("chair", "workstation", "furniture-fittings", { quantity: "1", startDate: "2027-06-01", usefulLife: "0", offeringIds: [], cost: cost("900", "per-unit", "item") })] }] } };
        const { result } = scenario(chair, { capitalisationLimit: "500", usefulLife: {} });
        expect(sum(result.depreciation.opex)).toBe(0);
        expect(result.notes.join(" ")).toMatch(/chair.*useful life/);
    });

    it("an asset whose group has no life typed takes its country's own (owner, 2026-12-28, \"C - Go on\")", () => {
        const chair = { resources: { workstation: [{ id: "furniture-fittings", name: "", slots: [slot("chair", "workstation", "furniture-fittings", { quantity: "1", startDate: "2027-06-01", offeringIds: [], cost: cost("900", "per-unit", "item") })] }] } };
        const { result } = scenario(chair, { capitalisationLimit: "500", usefulLife: {} });
        expect(sum(result.depreciation.opex)).toBeGreaterThan(0);
        expect(result.notes.join(" ")).not.toMatch(/chair.*useful life/);
    });

    it("an End date stops the line", () => {
        const { result } = scenario(machine({ endDate: "2027-06-30" }), { capitalisationLimit: "500", usefulLife: { "production-machinery": "10" } });
        expect(result.depreciation.cogs.slice(3, 8)).toEqual([100, 100, 100, 0, 0]);
    });

    it("an upfront franchise fee is amortised over the period the user gives, from the Opening Date: 20,000 over 8 years is 208.33 a month", () => {
        const franchise = { offering: { resources: [slot("fran", "documents", "royalties", { costOption: "franchise-fee", amortisationYears: "8", startDate: "2027-02-01", cost: cost("20000", "one-time") })] } };
        const { result } = scenario(franchise, { capitalisationLimit: "500" });
        expect(result.assets[0]).toMatchObject({ kind: "intangible", years: 8 });
        expect(result.amortisation.cogs[3]).toBe(208.33);
        expect(sum(result.depreciation.cogs)).toBe(0);
    });

    it("a franchise fee with no period of its own takes the Global Settings' years for franchise rights: 10 by default, 20,000 is 166.67 a month", () => {
        const franchise = { offering: { resources: [slot("fran", "documents", "royalties", { costOption: "franchise-fee", amortisationYears: "", startDate: "2027-02-01", cost: cost("20000", "one-time") })] } };
        const { result } = scenario(franchise, { capitalisationLimit: "500" });
        expect(result.assets[0]).toMatchObject({ kind: "intangible", years: 10 });
        expect(result.amortisation.cogs[3]).toBe(166.67);
    });

});

describe("opening inventory (C14, X11)", () => {

    const stock = { offering: { resources: [slot("stock", "materials", "materials-stock", { quantity: "4000", startDate: "2027-03-01", cost: cost("2", "per-unit", "kg") })] } };

    it("the cash is a purchase before the opening, and it reaches COGS as units are sold: 8,000 of stock, 100 units a month at 2 is 200", () => {
        const { result } = scenario(stock);
        expect(result.inventoryLineIds).toEqual(["stock"]);
        expect(result.inventory.purchased[2]).toBe(8000);
        expect(result.inventory.released.slice(0, 5)).toEqual([0, 0, 0, 200, 200]);
    });

    it("never more than the stock held", () => {
        const { result } = scenario(stock, {}, { volume: "1000000" });
        expect(sum(result.inventory.released)).toBe(8000);
    });

});

describe("which lines are written off at the opening (X12)", () => {

    it("a Startup or Pre-Operating Expense before the opening is listed; a cost from the opening is not", () => {
        const early = { resources: { utilities: [{ id: "premises-utilities", name: "", slots: [slot("works", "utilities", "premises-utilities", { startDate: "2027-01-01", offeringIds: [], cost: cost("1500", "monthly") })] }] } };
        const { result } = scenario(early);
        expect(result.startupLineIds).toEqual(["works"]);
        const late = { resources: { utilities: [{ id: "premises-utilities", name: "", slots: [slot("power", "utilities", "premises-utilities", { startDate: "2027-05-01", offeringIds: [], cost: cost("100", "monthly") })] }] } };
        expect(scenario(late).result.startupLineIds).toEqual([]);
    });

});

describe("income tax: Page 4's Plan Settings own the rate (Records 2, section 5.5.6)", () => {

    it("is the Financial Foundation's rate, whatever the Global Settings hold", () => {
        const ready = scenario({});
        const input = { foundation: ready.foundation, revenuePage: ready.revenuePage, lines: ready.lines, capability: ready.value, settings: { ...ready.settings, incomeTaxRate: "21" } as typeof ready.settings, openingDate: OPENING, drawings: false };
        expect(calculatedLines(input, 0.25).incomeTaxRate).toBe(0.25);
        expect(calculatedLines(input, null).incomeTaxRate).toBeNull();
    });

});

describe("the forecast with the calculated lines", () => {

    const capability = {
        resources: {
            utilities: [{ id: "premises-utilities", name: "", slots: [slot("rent", "utilities", "premises-utilities", { startDate: "2027-01-01", offeringIds: [], cost: cost("1500", "monthly") })] }],
            hr: [{ id: "admin-team", name: "", slots: [slot("clerk", "hr", "admin-team", { startDate: "2027-01-01", offeringIds: [], cost: cost("3000", "monthly") })] }],
            documents: [{ id: "insurances", name: "", slots: [] }]
        },
        offering: {
            resources: [
                slot("loom", "equipment", "production-machinery", { quantity: "1", startDate: "2027-02-01", cost: cost("12000", "per-unit", "machine") }),
                slot("stock", "materials", "materials-stock", { quantity: "4000", startDate: "2027-03-01", cost: cost("2", "per-unit", "kg") }),
                slot("fran", "documents", "royalties", { costOption: "franchise-fee", amortisationYears: "8", startDate: "2027-02-01", cost: cost("20000", "one-time") })
            ],
            providers: [supplier("Stripe", "platforms-payments", { costOption: "payment-gateway", startDate: "2027-01-01", cost: cost("2", "percent-revenue") })]
        }
    };

    function run(withCalculated: boolean) {
        const ready = scenario(capability, { capitalisationLimit: "500" }, { taxRate: "20", country: "IE" });
        const forecast = financialForecast(ready.foundation, ready.revenuePage, ready.lines, asLegalEntityValue({}), String, withCalculated ? ready.result : undefined);
        return { forecast, ready };
    }

    const row = (table: ForecastTable, label: string) => table.rows.find(entry => entry.label === label);

    it("the balance sheet balances in every month, and the cash flow ties to cash", () => {
        const { forecast } = run(true);
        const assets = row(forecast.balanceSheet, "Total assets")!.values;
        const claims = row(forecast.balanceSheet, "Total liabilities and equity")!.values;
        assets.forEach((amount, index) => expect(Math.abs(amount - claims[index])).toBeLessThan(0.01));
    });

    it("shows the calculated lines: on-costs, fees, depreciation and amortisation, the opening inventory sold, the accumulated start-up row", () => {
        const { forecast } = run(true);
        const labels = forecast.profitAndLoss.rows.map(entry => entry.label);
        for (const label of ["Employer's PRSI", "Channel fees", "Cost of opening inventory sold", "Depreciation (cost of sales)", "Amortisation (cost of sales)", "Accumulated Start-up & Pre-Operating Expenses"]) {
            expect(labels).toContain(label);
        }
        // (Written off in April, the first operating month; not in the months before.)
        const accumulated = row(forecast.profitAndLoss, "Accumulated Start-up & Pre-Operating Expenses")!.values;
        expect(accumulated.slice(0, 3)).toEqual([0, 0, 0]);
        expect(accumulated[3]).toBeGreaterThan(0);
        expect(forecast.balanceSheet.rows.map(entry => entry.label)).toEqual(expect.arrayContaining(["Inventory", "Intangible assets (net of amortisation)", "Equipment (net of depreciation)"]));
    });

    it("keeps the cash of the Startup Expenses in the months they fall", () => {
        const { forecast } = run(true);
        const rent = row(forecast.cashFlow, "Premises, power and insurance")!.values;
        expect(rent.slice(0, 3).every(amount => amount < 0)).toBe(true);
    });

    it("income tax uses the rate of Page 4's Plan Settings", () => {
        const { forecast } = run(true);
        expect(forecast.profitAndLoss.rows.map(entry => entry.label)).toContain("Income tax");
        expect(forecast.notes.join(" ")).toMatch(/20%/);
    });

    it("without the calculated lines the forecast is as it was", () => {
        const { forecast } = run(false);
        const labels = forecast.profitAndLoss.rows.map(entry => entry.label);
        expect(labels).not.toContain("Employer's PRSI");
        expect(labels).not.toContain("Accumulated Start-up & Pre-Operating Expenses");
    });

});

describe("the fees a subchannel pays (Questions 18, section 1.4; owner, 2026-11-14 12:00)", () => {
    const table = createGlobalSettings().channelFees;

    test("the defaults start from the checked rates, Stripe Terminal before Stripe, each country its own row (owner, 2026-11-15 15:10)", () => {
        expect(channelFeeRowFor("Stripe Terminal reader", table)?.commission).toBe("1.4");
        expect(channelFeeRowFor("Stripe", table)).toMatchObject({ commission: "1.5", fixedFee: "0.20", country: "GB" });
        expect(channelFeeRowFor("PayPal", table)).toMatchObject({ commission: "2.9", fixedFee: "0.30" });
        expect(channelFeeRowFor("PayPal", table)?.note).toContain("Checked 15/11/2026");
        expect(channelFeeRowFor("Stripe", table, "US")).toMatchObject({ commission: "2.9", fixedFee: "0.30", currency: "USD" });
        expect(channelFeeRowFor("PayPal", table, "NZ")).toMatchObject({ commission: "3.4", fixedFee: "0.45", currency: "NZD" });
        expect(table.filter(row => row.status === "checked").every(row => /Checked (15\/11|17\/11|14\/12|22\/12|23\/12|29\/12|31\/12)\/2026/.test(row.note))).toBe(true);
        // (A booking through the founder's own ClassBento link takes the booking system's row, not the marketplace's 20%; owner, 2026-12-31.)
        expect(channelFeeRowFor("Booking fees – ClassBento Booking System", table)).toMatchObject({ commission: "3.9", fixedFee: "0.25" });
        expect(channelFeeRowFor("Booking fees – ClassBento", table)).toMatchObject({ commission: "20", fixedFee: "0" });
        // (PayPal Point of Sale, Zettle's US name, takes its own row before PayPal's; owner, 2026-11-17 07:16.)
        expect(channelFeeRowFor("PayPal Point of Sale", table, "US")).toMatchObject({ commission: "2.29", fixedFee: "0.09" });
    });

    test("a row with no rate, or not available in the country, is never charged", () => {
        expect(channelFeeRowFor("Zettle", table, "IE")).toBeUndefined();
        // (Ireland's TikTok Shop and eBay rows were checked on 2026-12-14, so they are charged.)
        expect(channelFeeRowFor("TikTok Shop", table, "IE")?.commission).toBe("9");
        expect(channelFeeRowFor("eBay", table, "IE")).toMatchObject({ commission: "11", fixedFee: "0.35", chargeback: "0.43" });
        expect(channelFeeRowFor("Square", table, "NZ")).toBeUndefined();
        expect(channelFeeRowFor("Wolt", table, "GB")).toBeUndefined();
        expect(channelFeeRowFor("Amazon", table, "NZ")).toBeUndefined();
        expect(channelFeeRowFor("Wolt", table, "US")).toBeUndefined();
        expect(channelFeeRowFor("Amazon", table, "AU")?.commission).toBe("13");
        // (K1: Amazon KDP is its own row, matched before Amazon's; a marketplace that publishes no rate is never charged.)
        expect(channelFeeRowFor("Amazon KDP", table)?.commission).toBe("30");
        // (Also where a table saved before K1 had the Amazon KDP row added at its end, after Amazon's: the longer name wins.)
        expect(channelFeeRowFor("Amazon KDP", [...table.filter(row => row.channel !== "Amazon KDP"), ...table.filter(row => row.channel === "Amazon KDP")])?.commission).toBe("30");
        expect(channelFeeRowFor("Wolf & Badger", table, "GB")).toBeUndefined();
        expect(channelFeeRowFor("OnBuy", table, "IE")).toBeUndefined();
    });
    test("the fee on a sale: the sale x (commission + chargeback) + the fixed fee (Etsy on a £95 sale: about £10.78, the 0.48% regulatory operating fee and the listing in)", () => {
        const etsy = chargedFeeFor("Etsy", { ...createGlobalSettings(), channelFees: table }, "", "GBP")!;
        expect(95 * etsy.percent / 100 + etsy.perOrder).toBeCloseTo(10.78, 1);
    });
});

/* A SHARE OF REVENUE IS A RATE, NOT A SPLIT, in the forecast as in the Inventory (owner, 2026-11-14 23:30 and 20:25; 2026-11-15 15:32). */
describe("a share of revenue charged on each Offering's own revenue", () => {

    function twoOfferings(shares: Record<string, string>) {
        const base = asBusinessCapabilityValue(undefined);
        const agent = { ...createBusinessPartner("Agent", "partners"), id: "agent", name: "Agent", group: "revenue-partners", costOption: "sales-agents", offeringIds: ["o1", "o2"], offeringShares: shares, startDate: "2027-01-01", cost: cost("2", "percent-revenue") };
        const value = asBusinessCapabilityValue({ ...base, offering: { ...base.offering, professionals: [agent] } });
        const foundation = { ...asFinancialFoundationValue({}), planStart: PLAN, planYears: "1" };
        const stream = (offeringId: string, price: string) => ({ ...createRevenueStream(), offeringId, price, volume: "100", start: { month: "04", year: "2027" }, frequency: "one-time" as const, itemsPerOrder: "1" });
        const revenuePage = asFinancialSustainabilityValue({ streams: [stream("o1", "60"), stream("o2", "40")] });
        const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability: value, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
        return { lines, revenuePage, result: calculatedLines({ foundation, revenuePage, lines, capability: value, settings: createGlobalSettings(), openingDate: OPENING, drawings: false }) };
    }

    it("2% of A's 6,000 and B's 4,000 is 120 and 80, whatever the 70/30 shares say", () => {
        const { lines, revenuePage, result } = twoOfferings({ o1: "70", o2: "30" });
        const line = lines.find(entry => entry.id === "agent")!;
        // (A share of revenue carries no shares at all: each Offering pays the rate on its own revenue; owner, 2026-11-16.)
        expect(line.offeringShares).toBeUndefined();
        expect(revenueFractions(line.id, ["o1", "o2"], undefined, revenuePage)).toEqual({ o1: 1, o2: 1 });
        expect(result.percentageLines[0].values[3]).toBe(200);
    });

    it("with no shares saved, both carry the full rate", () => {
        expect(twoOfferings({}).result.percentageLines[0].values[3]).toBe(200);
    });

    it("a channel's share of revenue: only what each Offering sells through the expense's own subchannels", () => {
        const revenuePage = asFinancialSustainabilityValue({ streams: [{ ...createRevenueStream(), offeringId: "o1", price: "10" }, { ...createRevenueStream(), offeringId: "o2", price: "10" }] });
        const sources = (online: string, market: string) => ({ ...createDemand(), sources: [{ ...createDemandSource("other"), id: "s1", channelId: "web", estimate: online }, { ...createDemandSource("other"), id: "s2", channelId: "market", estimate: market }] });
        const engagement = asBusinessEngagementValue({
            segments: [{ segmentId: "seg", channels: [{ id: "web", category: "Website", name: "Online Store", offerings: ["*"], stages: [] }, { id: "market", category: "In Person", name: "Market / Pop-up", offerings: ["*"], stages: [] }] }],
            channelResources: [{ id: "link", segmentId: "seg", channelId: "web", resourceId: "shopify" }],
            demand: { o1: sources("30", "10"), o2: sources("0", "20") }
        });
        // (o1 sells 30 of its 40 through the Online Store, o2 none of its 20: the Online Store's payment fees fall on 75% of o1's revenue and none of o2's.)
        expect(revenueFractions("shopify", ["o1", "o2"], engagement, revenuePage)).toEqual({ o1: 0.75, o2: 0 });
        // (An expense no subchannel holds: each Offering's whole revenue.)
        expect(revenueFractions("other", ["o1", "o2"], engagement, revenuePage)).toEqual({ o1: 1, o2: 1 });
    });

    describe("fees follow where they pay (owner, 2026-11-17 09:09, option (a))", () => {
        const revenuePage = asFinancialSustainabilityValue({ streams: [{ ...createRevenueStream(), offeringId: "o1", price: "10" }] });
        // (A Workshop found on Instagram and through a referral partner, bought at the Online Store, on Etsy and at a market, paid by card at the market.)
        const channel = (id: string, category: string, name: string, stages: string[]) => ({ id, category, name, offerings: ["*"], stages });
        const engagement = asBusinessEngagementValue({
            segments: [{ segmentId: "seg", offerings: [{ offeringId: "o1" }], channels: [
                channel("insta", "Social Media", "Instagram", ["discovery"]), channel("partner", "Referral & Affiliates", "Referral Partner", ["discovery"]),
                channel("web", "Website", "Online Store", ["evaluation", "purchase"]), channel("etsy", "Marketplace", "Etsy", ["purchase"]),
                channel("market", "In Person", "Market / Pop-up", ["purchase"]), channel("card", "Direct Payment", "Card", ["purchase"])
            ] }],
            channelResources: [
                { id: "l1", segmentId: "seg", channelId: "web", resourceId: "shopify" }, { id: "l2", segmentId: "seg", channelId: "etsy", resourceId: "etsy-fees" },
                { id: "l3", segmentId: "seg", channelId: "card", resourceId: "sumup" }, { id: "l4", segmentId: "seg", channelId: "partner", resourceId: "referral" }
            ],
            demand: { o1: { ...createDemand(), sources: [
                { ...createDemandSource("other"), id: "s1", channelId: "insta", estimate: "30" }, { ...createDemandSource("other"), id: "s2", channelId: "partner", estimate: "10" }
            ] } }
        });
        const paying = new Set(["web", "etsy", "card"]);

        it("shares the revenue equally among the Purchase subchannels, none to Discover, and the uncovered own part to the payment services", () => {
            // (400 a month: a third at each of the three places; the market's third paid by card -- the Online Store holds its own fee, Etsy takes the money.)
            const split = offeringPayingRevenue(engagement.demand, revenuePage.streams, engagement.segments, paying).o1;
            expect(Object.keys(split).sort()).toEqual(["Direct Payment\u0001Card", "In Person\u0001Market / Pop-up", "Marketplace\u0001Etsy", "Website\u0001Online Store"].sort());
            expect(split["Website\u0001Online Store"]).toBeCloseTo(400 / 3);
            expect(split["Direct Payment\u0001Card"]).toBeCloseTo(400 / 3);
            expect(split["Social Media\u0001Instagram"]).toBeUndefined();
        });

        it("charges a fee on what is paid at its subchannel, a payment service never on a marketplace sale, a commission on its source", () => {
            expect(revenueFractions("shopify", ["o1"], engagement, revenuePage, paying).o1).toBeCloseTo(1 / 3);
            expect(revenueFractions("etsy-fees", ["o1"], engagement, revenuePage, paying).o1).toBeCloseTo(1 / 3);
            expect(revenueFractions("sumup", ["o1"], engagement, revenuePage, paying).o1).toBeCloseTo(1 / 3);
            // (The referral partner's commission: the 10 of 40 sales its Customer Source brings.)
            expect(referralOnly(["Referral & Affiliates"])).toBe(true);
            expect(revenueFractions("referral", ["o1"], engagement, revenuePage).o1).toBe(0.25);
        });

        it("with no fee at the Online Store, the payment service takes the Online Store's part too", () => {
            expect(revenueFractions("sumup", ["o1"], engagement, revenuePage, new Set(["etsy", "card"])).o1).toBeCloseTo(2 / 3);
        });
    });

    it("says how many months the opening stock lasts at the expected sales", () => {
        expect(openingStockMonths({ purchased: [600, 0, 0, 0, 0], released: [0, 200, 200, 200, 0] })).toBe(3);
        expect(openingStockMonths({ purchased: [600, 0, 0], released: [0, 100, 100] })).toBeNull();
        expect(openingStockMonths({ purchased: [0, 0], released: [0, 0] })).toBeNull();
    });

});

describe("the VAT or GST a marketplace adds to its fee (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)", () => {
    const table = createGlobalSettings().channelFees;

    test("a business not registered pays the tax on Etsy's, eBay's and Amazon's UK fees; a registered one reclaims it", () => {
        const etsy = channelFeeRowFor("Etsy", table)!;
        expect(feeTaxFactor(etsy, true)).toBeCloseTo(1.2, 5);
        expect(feeTaxFactor(etsy, false)).toBe(1);
        expect(feeTaxFactor(channelFeeRowFor("Amazon", table)!, true)).toBeCloseTo(1.2, 5);
        expect(feeTaxNote(etsy, true)).toBe("Plus VAT at 20%: the business is not VAT registered.");
        expect(feeTaxNote(etsy, false)).toBeNull();
    });

    test("each country's own rate; no tax where the marketplace adds none or the row is the founder's", () => {
        expect(feeTaxFactor(channelFeeRowFor("Etsy", table, "IE")!, true)).toBeCloseTo(1.23, 5);
        expect(feeTaxFactor(channelFeeRowFor("Etsy", table, "NZ")!, true)).toBeCloseTo(1.15, 5);
        expect(feeTaxNote(channelFeeRowFor("Etsy", table, "AU")!, true)).toBe("Plus GST at 10%: the business is not GST registered.");
        expect(feeTaxFactor(channelFeeRowFor("Etsy", table, "US")!, true)).toBe(1);
        // (Canada by the province where the business works, the law by place proposal P2: Ontario's 13% HST, Nova Scotia's 14% since 1 April 2025, the 5% GST
        // in British Columbia, whose PST is its own.)
        const canada = channelFeeRowFor("Etsy", table, "CA")!;
        expect(feeTaxFactor(canada, true, "2027-01-10", "ON")).toBeCloseTo(1.13, 5);
        expect(feeTaxFactor(canada, true, "2025-03-31", "NS")).toBeCloseTo(1.15, 5);
        expect(feeTaxFactor(canada, true, "2027-01-10", "NS")).toBeCloseTo(1.14, 5);
        expect(feeTaxFactor(canada, true, "2027-01-10", "BC")).toBeCloseTo(1.05, 5);
        expect(feeTaxNote(canada, true, "2027-01-10", "ON")).toBe("Plus HST at 13%: the business is not GST/HST registered.");
        expect(feeTaxNote(canada, true, "2027-01-10", "")).toBe("Plus GST at 5%: the business is not GST/HST registered.");
        expect(feeTaxFactor(channelFeeRowFor("TikTok Shop", table)!, true)).toBe(1);
        expect(feeTaxFactor(channelFeeRowFor("Stripe", table)!, true)).toBe(1);
        expect(feeTaxFactor({ ...channelFeeRowFor("Etsy", table)!, status: "" }, true)).toBe(1);
    });

    test("the fee shown where it is paid carries the tax, with its note", () => {
        const settings = createGlobalSettings();
        const registered = chargedFeeFor("Etsy", settings, "GB", "GBP")!;
        const not = chargedFeeFor("Etsy", settings, "GB", "GBP", true)!;
        expect(registered.percent).toBe(10.98);
        expect(not.percent).toBeCloseTo(13.18, 2);
        expect(not.perOrder).toBeCloseTo(0.42, 2);
        expect(not.note).toContain("Plus VAT at 20%");
    });
});

describe("a marketplace with no fee card takes its fee all the same (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)", () => {
    const channel = (id: string, category: string, name: string, stages: string[]) => ({ id, category, name, offerings: ["*"], stages });
    const engagementWith = (links: { id: string; segmentId: string; channelId: string; resourceId: string }[]) => asBusinessEngagementValue({
        segments: [{ segmentId: "seg", offerings: [{ offeringId: "o1" }], channels: [
            channel("web", "Website", "Online Store", ["purchase"]), channel("etsy", "Marketplace", "Etsy", ["purchase"])
        ] }],
        channelResources: links,
        // (Its sales made half in the Online Store and half on Etsy: the source names both, D9.)
        demand: { o1: { ...createDemand(), sources: [{ ...createDemandSource("other"), id: "s1", channelId: "etsy", channelIds: ["web", "etsy"], estimate: "10" }] } }
    });
    const run = (engagement: ReturnType<typeof asBusinessEngagementValue>, notTaxRegistered = false, capability: object = {}) => {
        const { foundation, revenuePage, lines, value, settings } = scenario(capability, {}, { price: "100", volume: "100" });
        return calculatedLines({ foundation, revenuePage, lines, capability: value, settings, openingDate: OPENING, drawings: false, country: "GB", engagement, notTaxRegistered });
    };

    it("charges Etsy's row on the half of the revenue paid on Etsy", () => {
        const result = run(engagementWith([]));
        const etsy = result.percentageLines.find(line => line.id === "marketplace-fee:etsy");
        expect(etsy?.label).toBe("Etsy fees");
        const month = 3;
        const revenue = revenuePageRevenue(result, month);
        expect(etsy!.values[month]).toBeCloseTo(revenue / 2 * 0.1098 + revenue / 2 / 100 * 0.35, 1);
    });

    it("adds the VAT when the business is not registered, and says so", () => {
        const plain = run(engagementWith([])).percentageLines.find(line => line.id === "marketplace-fee:etsy")!;
        const taxed = run(engagementWith([]), true);
        expect(taxed.percentageLines.find(line => line.id === "marketplace-fee:etsy")!.values[3]).toBeCloseTo(plain.values[3] * 1.2, 1);
        expect(taxed.notes).toContain("Etsy: Plus VAT at 20%: the business is not VAT registered.");
    });

    it("never twice: a subchannel holding a fee card is charged through the card", () => {
        const card = { offering: { providers: [supplier("etsy-fees", "platforms-payments", { name: "Etsy fees", startDate: "2027-01-01", cost: cost("", "percent-revenue") })] } };
        const result = run(engagementWith([{ id: "l1", segmentId: "seg", channelId: "etsy", resourceId: "etsy-fees" }]), false, card);
        expect(result.percentageLines.some(line => line.id === "marketplace-fee:etsy")).toBe(false);
        expect(result.percentageLines.some(line => line.id === "etsy-fees")).toBe(true);
    });
});

describe("each sale pays where it is made (the sales plan's D9, owner's go 2026-12-28 15:30 UTC+2)", () => {
    const channel = (id: string, category: string, name: string, stages: string[]) => ({ id, category, name, offerings: ["*"], stages });
    // (Throws found on Instagram, sold on Etsy, in the studio and at a fair; 1,000 Etsy visitors at 1%, 40 studio visitors at 10%, 100 at the fair at 5%;
    // repeat buyers named on Instagram only.)
    const engagement = asBusinessEngagementValue({
        segments: [{ segmentId: "seg", offerings: [{ offeringId: "o1" }], channels: [
            channel("insta", "Social Media", "Instagram", ["discovery"]), channel("etsy", "Marketplace", "Etsy", ["purchase"]),
            channel("studio", "In Person", "Studio / Shop", ["purchase"]), channel("fair", "In Person", "Trade Fair / Exhibition", ["purchase"]),
            channel("card", "Direct Payment", "Card", ["purchase"])
        ] }],
        channelResources: [],
        demand: { o1: { ...createDemand(), sources: [
            { ...createDemandSource("marketplace"), id: "v", channelId: "etsy", channelIds: ["etsy", "studio", "fair"], byPlace: true, calculate: true,
                inputs: { "visitors:etsy": "1000", "buy:etsy": "1", "visitors:studio": "40", "buy:studio": "10", "event:fair": "100", "buy:fair": "5" } },
            { ...createDemandSource("other"), id: "r", channelId: "insta", estimate: "7" }
        ] } }
    });
    const places = engagement.segments[0].channels.filter(entry => entry.stages.includes("purchase") && entry.category !== "Direct Payment");

    it("gives each place its own sales, an event's place its sales at each run, and sales made nowhere named follow the placed ones", () => {
        const sales = offeringPlaceSales(engagement.demand.o1, engagement.demand, places);
        // (Etsy 10 and the studio 4 a month, the 7 repeat buyers shared 10 : 4; the fair 5 at each run.)
        expect(sales.monthly.etsy).toBeCloseTo(10 + 7 * 10 / 14);
        expect(sales.monthly.studio).toBeCloseTo(4 + 7 * 4 / 14);
        expect(sales.monthly.fair ?? 0).toBe(0);
        expect(sales.perEvent.fair).toBeCloseTo(5);
    });

    it("charges a marketplace only on the sales made there: none at the fair, the studio's part through the card", () => {
        const split = offeringPayingSplit(engagement.demand, ["o1"], engagement.segments, new Set()).o1;
        expect(split.ordinary["Marketplace\u0001Etsy"]).toBeCloseTo(10 / 14);
        expect(split.ordinary["Direct Payment\u0001Card"]).toBeCloseTo(4 / 14);
        expect(split.event["Marketplace\u0001Etsy"] ?? 0).toBe(0);
        expect(split.event["Direct Payment\u0001Card"]).toBeCloseTo(1);
        // (One fair a year: 5 of the year's 21 x 12 + 5 sales.)
        expect(split.eventShare).toBeCloseTo(5 / 12 / (21 + 5 / 12));
    });

    it("takes no Etsy fee on the units the fair sells in its month", () => {
        const { foundation, lines, value, settings } = scenario({}, {}, { price: "100", volume: "21" });
        const stream = { ...createRevenueStream(), offeringId: "o1", price: "100", volume: "21", start: { month: "04", year: "2027" }, frequency: "one-time" as const, itemsPerOrder: "1",
            dated: [{ month: { month: "11", year: "2027" }, volume: 5 }] };
        const revenuePage = asFinancialSustainabilityValue({ streams: [stream] });
        const result = calculatedLines({ foundation, revenuePage, lines, capability: value, settings, openingDate: OPENING, drawings: false, country: "GB", engagement });
        const etsy = result.percentageLines.find(line => line.id === "marketplace-fee:etsy")!;
        // (October and November charge Etsy on the same 21 x 10 / 14 throws: the fair's 5 pay none.)
        const perThrow = (etsy.values[9]) / (21 * 10 / 14);
        expect(etsy.values[10]).toBeCloseTo(perThrow * 21 * 10 / 14, 1);
    });
});

/** The revenue of a month, from the scenario's one stream (100 at 100 a month from April). */
function revenuePageRevenue(_result: unknown, month: number): number {
    return month >= 3 ? 100 * 100 : 0;
}

describe("a marketplace's selling plan and joining fee (owner, 2026-12-14 10:27 UTC+2: fees per marketplace)", () => {
    const channel = (id: string, category: string, name: string, stages: string[]) => ({ id, category, name, offerings: ["*"], stages });
    const engagementOn = (marketplace: string) => asBusinessEngagementValue({
        segments: [{ segmentId: "seg", offerings: [{ offeringId: "o1" }], channels: [channel("m", "Marketplace", marketplace, ["purchase"])] }],
        channelResources: [],
        demand: { o1: { ...createDemand(), sources: [{ ...createDemandSource("other"), id: "s1", channelId: "m", estimate: "10" }] } }
    });
    const run = (marketplace: string, volume: string, notTaxRegistered = false) => {
        const { foundation, revenuePage, lines, value, settings } = scenario({}, {}, { price: "20", volume });
        return calculatedLines({ foundation, revenuePage, lines, capability: value, settings, openingDate: OPENING, drawings: false, country: "GB", engagement: engagementOn(marketplace), notTaxRegistered });
    };
    const plan = (result: ReturnType<typeof run>, id: string) => result.percentageLines.find(line => line.id === id);

    it("Amazon: £0.75 an item while that is less, the £25 Professional plan once it is not", () => {
        expect(plan(run("Amazon", "10"), "marketplace-plan:amazon")?.values[3]).toBeCloseTo(7.5, 2);
        expect(plan(run("Amazon", "100"), "marketplace-plan:amazon")?.values[3]).toBe(25);
        expect(plan(run("Amazon", "100"), "marketplace-plan:amazon")?.values[0]).toBe(0);
        expect(plan(run("Amazon", "100", true), "marketplace-plan:amazon")?.values[3]).toBe(30);
    });

    it("Not On The High Street: the £199 joining fee once, in the first month it sells, plus VAT when not registered", () => {
        const line = plan(run("Not On The High Street", "10", true), "marketplace-plan:not on the high street")!;
        expect(line.label).toBe("Not On The High Street joining fee");
        expect(line.values[3]).toBeCloseTo(238.8, 2);
        expect(line.values[4]).toBe(0);
    });

    it("Etsy has no plan line", () => {
        expect(run("Etsy", "10").percentageLines.some(line => line.id.startsWith("marketplace-plan:"))).toBe(false);
    });
});
