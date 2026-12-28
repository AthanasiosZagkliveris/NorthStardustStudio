import { describe, expect, test } from "vitest";
import { asFinancialFoundationValue, createFundingSource, loanCover, matchFunding } from "./FinancialModel.ts";

/*
    WHAT FUNDERS CHECK, THE LOAN'S REPAYMENTS (Questions 20 s21): a year at a time from the break even month, the business's own cash against every loan's
    repayments that year; the years before repay from the money raised.
*/

/** A plan from Jan 2025 for 3 years, with one interest-free loan of £12,000 repaid at £1,000 a month through 2026. */
function plan(status = "received") {
    return asFinancialFoundationValue({
        planStart: { month: "01", year: "2025" },
        planYears: "3",
        funding: [{
            ...createFundingSource("external"), type: "bank-loan", status, amount: "12000",
            loan: { rate: "", interestType: "", start: { month: "12", year: "2025" }, repaymentStart: { month: "01", year: "2026" }, frequency: "monthly", payments: "12", method: "annuity" }
        }]
    });
}

/** 36 months: `surplus` a month (revenue less costs) from `from` (1-based) on, a loss of 500 before. */
const months = (surplus: number, from: number) => Array.from({ length: 36 }, (_, index) => index + 1 >= from
    ? { revenue: 2000 + surplus, costs: 2000 }
    : { revenue: 1500, costs: 2000 });

describe("the loan's repayments, from the business's own cash", () => {

    test("covered: a year at a time from break even, each year's own cash pays its repayments", () => {
        expect(loanCover(plan(), months(1200, 7), 7)).toEqual({ year: null, span: "", short: 0, noBreakEven: false });
    });

    test("short: the year names its months and how much it falls short", () => {
        // (Jul 2025 to Jun 2026: 12 x 800 = 9,600 of own cash against 6,000 of repayments, then 9,600 against 6,000: covered. At 400 a month the first
        // year has 4,800 against 6,000.)
        expect(loanCover(plan(), months(800, 7), 7)?.year).toBeNull();
        expect(loanCover(plan(), months(400, 7), 7)).toEqual({ year: 1, span: "Jul 2025 \u2013 Jun 2026", short: 1200, noBreakEven: false });
    });

    test("the months before break even are not asked: the money raised repays them", () => {
        // (Break even in month 18, Jun 2026: the 5,000 repaid from Jan to May 2026 is the money raised's; from Jun 2026 to May 2027, 12 x 500 = 6,000 against 7,000 is short.)
        expect(loanCover(plan(), months(1000, 18), 18)?.year).toBeNull();
        expect(loanCover(plan(), months(500, 18), 18)).toEqual({ year: 1, span: "Jun 2026 \u2013 May 2027", short: 1000, noBreakEven: false });
    });

    test("the equipment's wear is no cash: its depreciation is added back to the business's own cash (IAS 7 para 20(b))", () => {
        // (At 400 a month the first year is 1,200 short; the same costs, 100 a month of them depreciation, leave 500 a month of cash: 6,000, covered.)
        const worn = months(400, 7).map((month, index) => index + 1 >= 7 ? { ...month, nonCash: 100 } : month);
        expect(loanCover(plan(), months(400, 7), 7)?.short).toBe(1200);
        expect(loanCover(plan(), worn, 7)).toEqual({ year: null, span: "", short: 0, noBreakEven: false });
    });

    test("no break even in the plan: not covered", () => {
        expect(loanCover(plan(), months(0, 99), null)?.noBreakEven).toBe(true);
    });

    test("a loan still asked for counts too; no loan, no check", () => {
        expect(loanCover(plan("planned"), months(400, 7), 7)?.year).toBe(1);
        expect(loanCover(asFinancialFoundationValue({ planStart: { month: "01", year: "2025" }, planYears: "3", funding: [] }), months(800, 7), 7)).toBeNull();
    });

});

describe("match funding: a grant's share of the costs leaves the rest to the business", () => {

    const source = (type: string, amount: string, share = "") => ({ ...createFundingSource("external"), type, amount, share, status: "approved" as const });
    const START = { month: "01", year: "2025" };

    test("a grant paying 70% of the costs: the other 30% against the other money", () => {
        // (£7,000 at 70% leaves £3,000; £2,000 of capital and a £500 loan.)
        expect(matchFunding([source("grant", "7000", "70"), source("founder-capital", "2000"), source("bank-loan", "500")], START)).toEqual({ needed: 3000, found: 2500 });
    });

    test("in kind is not money; a grant paying all of them asks nothing", () => {
        expect(matchFunding([source("grant", "7000", "70"), source("in-kind", "5000")], START)).toEqual({ needed: 3000, found: 0 });
        expect(matchFunding([source("grant", "7000"), source("grant", "7000", "100")], START)).toBeNull();
    });

});
