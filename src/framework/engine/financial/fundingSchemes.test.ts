import { describe, expect, it } from "vitest";
import { fundingYouCanApplyFor, tradingMonthsAt, type SchemeFacts } from "./fundingSchemes.ts";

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
