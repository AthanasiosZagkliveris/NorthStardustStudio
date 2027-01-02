import { describe, expect, it } from "vitest";
import { lawsYearEnd, yearEndApplies, yearEndOf } from "./yearEnd.ts";
import { SOURCES } from "../Sources.ts";

/* THE YEAR END (the bookkeeping proposal, change 3; yearEnd.ts). */

const company = (country: string, date: string, yearEnd = "", legalForm = "Private Company Limited by Shares (Ltd)") => ({ organisation: { country, legalForm }, formation: { date, yearEnd } });

describe("a company's first year end", () => {
    it("is asked of a company, not of a sole trader, a partnership or an LLC", () => {
        expect(yearEndApplies("Private Company Limited by Shares (Ltd)")).toBe(true);
        expect(yearEndApplies("Proprietary Limited Company (Pty Ltd)")).toBe(true);
        expect(yearEndApplies("Sole Proprietorship")).toBe(false);
        expect(yearEndApplies("Limited Liability Company (LLC)")).toBe(false);
    });

    it("is filled with the law's default where the law sets one", () => {
        // (Lumen & Loom, registered on 3 February 2025: the last day of the month of its first anniversary.)
        expect(lawsYearEnd("GB", "2025-02-03")).toEqual({ date: "2026-02-28", source: SOURCES.ukFirstAccountingReferenceDate });
        expect(lawsYearEnd("NZ", "2026-05-10")?.date).toBe("2027-03-31");
        expect(lawsYearEnd("NZ", "2026-02-10")?.date).toBe("2026-03-31");
        expect(lawsYearEnd("AU", "2026-08-01")?.date).toBe("2027-06-30");
        expect(lawsYearEnd("IE", "2026-08-01")).toBeNull();
        expect(lawsYearEnd("GB", "")).toBeNull();
    });

    it("takes the day typed over the law's, and is empty where the company chooses and has not typed it", () => {
        expect(yearEndOf(company("GB", "2025-02-03"))).toBe("2026-02-28");
        expect(yearEndOf(company("GB", "2025-02-03", "2026-03-31"))).toBe("2026-03-31");
        expect(yearEndOf(company("CA", "2026-04-01"))).toBe("");
        expect(yearEndOf(company("CA", "2026-04-01", "2027-03-31"))).toBe("2027-03-31");
        expect(yearEndOf(company("US", "2026-04-01", "", "Sole Proprietorship"))).toBe("");
    });
});
