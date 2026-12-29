import { describe, expect, it } from "vitest";
import { fundingYouCanApplyFor, loanConditions, loanSchemeOf, tradingMonthsAt, type SchemeFacts } from "./fundingSchemes.ts";

const lumen: SchemeFacts = { country: "GB", legalForm: "Private Company Limited by Shares (Ltd)", tradingMonths: 0, people: 3, firstYearRevenue: 90000 };

describe("funding you can apply for (Questions 20 s27)", () => {
    it("opens the UK schemes to a new company limited by shares, each with what the app cannot tell", () => {
        const results = fundingYouCanApplyFor(lumen);
        expect(results.map(result => [result.id, result.standing])).toEqual([["gb-start-up-loan", "open"], ["gb-seis", "open"], ["gb-eis", "open"]]);
        expect(results[0].checks).toContain("Each borrower passes a credit check");
    });

    it("says what to change: a sole trader is not open to SEIS, an older trade is past it", () => {
        const seis = fundingYouCanApplyFor({ ...lumen, legalForm: "Sole Trader", tradingMonths: 40 }).find(result => result.id === "gb-seis");
        expect(seis?.standing).toBe("not-yet");
        expect(seis?.changes).toEqual(["Form a company limited by shares", "Only for a trade under 3 years old"]);
    });

    it("a US sole proprietor can ask the SBA but must form a company for Regulation Crowdfunding", () => {
        const results = fundingYouCanApplyFor({ ...lumen, country: "US", legalForm: "Sole Proprietorship" });
        expect(results.map(result => [result.id, result.standing])).toEqual([["us-sba-microloan", "open"], ["us-reg-cf", "not-yet"]]);
        // Seven years at most: the SBA's Microloans page, read 2026-12-28, as 13 CFR 120.707(b) sets it (an older copy of the page said six).
        expect(results[0].gives).toBe("Loan up to $50,000, repaid within 7 years");
    });

    it("Ireland's microfinance counts people and turnover; Australia lists nothing", () => {
        expect(fundingYouCanApplyFor({ ...lumen, country: "IE", people: 12 })[0].changes).toEqual(["Fewer than 10 people"]);
        expect(fundingYouCanApplyFor({ ...lumen, country: "AU" })).toEqual([]);
    });

    it("counts the months traded at the plan's first month", () => {
        expect(tradingMonthsAt("2023-04-01", { month: "04", year: "2025" })).toBe(24);
        expect(tradingMonthsAt("2025-06-01", { month: "04", year: "2025" })).toBe(0);
        expect(tradingMonthsAt("", { month: "04", year: "2025" })).toBe(0);
    });
});

describe("a loan card's conditions under its scheme (Questions 20 s27.1)", () => {
    const money = (amount: number) => "£" + amount.toLocaleString("en-GB");
    const card = (over: Partial<{ name: string; amount: string; fees: string }>, loan: Partial<Parameters<typeof loanConditions>[0]["loan"]> = {}) => ({
        name: "Start Up Loan", type: "business-loan", amount: "25000", fees: "", ...over,
        loan: { rate: "6", interestType: "fixed", start: { month: "04", year: "2025" }, repaymentStart: { month: "05", year: "2025" }, frequency: "monthly", payments: "60", method: "annuity", ...loan }
    });
    const standings = (found: ReturnType<typeof loanConditions>) => found?.conditions.map(condition => [condition.label, condition.standing]);

    it("finds the scheme by the card's name in its own country only", () => {
        expect(loanSchemeOf("Start Up Loans", "GB")?.id).toBe("gb-start-up-loan");
        expect(loanSchemeOf("Start Up Loan", "IE")).toBeUndefined();
        expect(loanSchemeOf("Bank loan", "GB")).toBeUndefined();
        expect(loanConditions(card({}, {}), "GB", money)).not.toBeNull();
        expect(loanConditions({ ...card({}), type: "grant" }, "GB", money)).toBeNull();
    });

    it("reads the Start Up Loan's fixed rate on the day the loan starts: 6% before 6 April 2026, 7.5% from it", () => {
        expect(standings(loanConditions(card({}), "GB", money))).toEqual([["Amount", "met"], ["Term", "met"], ["Rate", "met"], ["Fees", "met"]]);
        const later = loanConditions(card({}, { start: { month: "05", year: "2026" } }), "GB", money);
        expect(later?.conditions.find(condition => condition.label === "Rate")).toEqual({ label: "Rate", text: "7.5% fixed for the loan's life, the rate on the day it is applied for", standing: "not-met" });
        expect(standings(loanConditions(card({}, { rate: "7.5", start: { month: "05", year: "2026" } }), "GB", money))?.[2]).toEqual(["Rate", "met"]);
    });

    it("says what does not fit: over the limit, too long, variable, a fee", () => {
        const found = loanConditions(card({ amount: "30000", fees: "100" }, { payments: "84", interestType: "variable" }), "GB", money);
        expect(standings(found)).toEqual([["Amount", "not-met"], ["Term", "not-met"], ["Rate", "not-met"], ["Fees", "not-met"]]);
    });

    it("leaves a lender's rate to check unless it is in the SBA's range, and asks for Futurpreneur's year of interest only and 1% fee", () => {
        const sba = loanConditions({ ...card({ name: "SBA Microloan", amount: "15000" }, { rate: "8", payments: "36" }) }, "US", money);
        expect(standings(sba)).toEqual([["Amount", "met"], ["Term", "met"], ["Rate", "met"]]);
        const futur = loanConditions(card({ name: "Futurpreneur loan", amount: "20000", fees: "200" }, { interestType: "variable", repaymentStart: { month: "05", year: "2026" }, payments: "48", method: "equal-principal" }), "CA", money);
        expect(standings(futur)).toEqual([["Amount", "met"], ["Term", "met"], ["Rate", "check"], ["Interest only", "met"], ["Repayment", "met"], ["Fees", "met"]]);
    });
});
