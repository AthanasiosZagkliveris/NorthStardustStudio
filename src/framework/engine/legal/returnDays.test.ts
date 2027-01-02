import { describe, expect, it } from "vitest";
import { nextReturnDue, returnKindOfRule, type ReturnFacts } from "./returnDays.ts";

const TODAY = "2027-01-02";
const facts = (over: Partial<ReturnFacts>): ReturnFacts => ({ country: "GB", legalForm: "Private Company Limited by Shares", founders: 1, registered: "", yearEnd: "", vat: { registered: false, start: "" }, ...over });
const day = (kind: Parameters<typeof nextReturnDue>[0], over: Partial<ReturnFacts>) => nextReturnDue(kind, facts(over), TODAY)?.date ?? null;

describe("the days the returns are due (the bookkeeping proposal, change 4)", () => {
    // Lumen & Loom: registered 3 Feb 2025, first year end 28 Feb 2026, VAT from 1 Apr 2025.
    const lumen: Partial<ReturnFacts> = { registered: "2025-02-03", yearEnd: "2026-02-28", vat: { registered: true, start: "2025-04-01" } };

    it("gives a UK company its VAT, accounts, tax return and tax days, counting months as the law does", () => {
        const vat = nextReturnDue("vat", facts(lumen), TODAY)!;
        expect([vat.date, vat.periodEnd]).toEqual(["2027-02-07", "2026-12-31"]);
        expect(day("accounts", lumen)).toBe("2027-11-30");
        expect(day("company-tax-return", lumen)).toBe("2027-02-28");
        expect(day("company-tax-paid", lumen)).toBe("2027-12-01");
        expect(nextReturnDue("accounts", facts(lumen), TODAY)!.rule).toBe("9 months after the year end (the first accounts 21 months after registering)");
    });

    it("gives a UK company's first accounts 21 months after registering where the first period runs over a year", () => {
        expect(day("accounts", { registered: "2026-03-10", yearEnd: "2027-03-31" })).toBe("2027-12-10");
    });

    it("gives a sole trader the individual return of the country's tax year, and a company none", () => {
        const sole = { legalForm: "Sole Trader" };
        expect(day("individual-return", { ...sole, country: "GB" })).toBe("2027-01-31");
        expect(day("individual-return", { ...sole, country: "IE" })).toBe("2027-10-31");
        expect(day("individual-return", { legalForm: "Sole Proprietorship", country: "US" })).toBe("2027-04-15");
        expect(day("individual-return", { legalForm: "Sole Proprietorship", country: "CA" })).toBe("2027-06-15");
        expect(day("individual-return", { ...sole, country: "AU" })).toBe("2027-10-31");
        expect(day("individual-return", { ...sole, country: "NZ" })).toBe("2027-07-07");
        expect(day("individual-return", lumen)).toBeNull();
    });

    it("gives each country's company return from its Year End", () => {
        const december = { yearEnd: "2026-12-31" };
        expect(day("company-return", { ...december, country: "IE", legalForm: "Private Company Limited by Shares (LTD)" })).toBe("2027-09-23");
        expect(day("company-return", { ...december, country: "US", legalForm: "C Corporation" })).toBe("2027-04-15");
        expect(day("company-return", { ...december, country: "US", legalForm: "S Corporation" })).toBe("2027-03-15");
        expect(day("company-return", { ...december, country: "CA", legalForm: "Corporation (federal)" })).toBe("2027-06-30");
        expect(day("company-return", { yearEnd: "2026-06-30", country: "AU", legalForm: "Proprietary Limited Company (Pty Ltd)" })).toBe("2027-02-28");
        expect(day("company-return", { yearEnd: "2026-03-31", country: "NZ", legalForm: "Limited Company" })).toBe("2027-07-07");
    });

    it("shows no day the register does not hold, nor one without a Year End", () => {
        expect(day("company-return", { yearEnd: "2026-12-31", country: "AU", legalForm: "Proprietary Limited Company (Pty Ltd)" })).toBeNull();
        expect(day("company-return", { country: "IE", legalForm: "Private Company Limited by Shares (LTD)" })).toBeNull();
        expect(day("vat", { country: "US", legalForm: "Sole Proprietorship", vat: { registered: true, start: "2026-01-01" } })).toBeNull();
        expect(day("vat", { ...lumen, vat: { registered: false, start: "2025-04-01" } })).toBeNull();
    });

    it("gives a US partnership or an LLC with several members the partnership return", () => {
        expect(day("partnership-return", { country: "US", legalForm: "Limited Liability Company (LLC)", founders: 2 })).toBe("2027-03-15");
        expect(day("partnership-return", { country: "US", legalForm: "Limited Liability Company (LLC)", founders: 1 })).toBeNull();
        expect(day("individual-return", { country: "US", legalForm: "Limited Liability Company (LLC)", founders: 1 })).toBe("2027-04-15");
    });

    it("gives each country's VAT or GST day", () => {
        expect(day("vat", { country: "IE", legalForm: "Sole Trader", vat: { registered: true, start: "2025-06-01" } })).toBe("2027-01-19");
        expect(day("vat", { country: "AU", legalForm: "Sole Trader", vat: { registered: true, start: "2026-07-01" } })).toBe("2027-02-28");
        expect(nextReturnDue("vat", facts({ country: "NZ", legalForm: "Sole Trader", vat: { registered: true, start: "2026-10-01" } }), TODAY)).toMatchObject({ date: "2027-01-15", periodEnd: "2026-11-30" });
        expect(day("vat", { country: "CA", legalForm: "Corporation (federal)", yearEnd: "2026-12-31", vat: { registered: true, start: "2026-01-01" } })).toBe("2027-03-31");
        expect(day("vat", { country: "CA", legalForm: "Sole Proprietorship", vat: { registered: true, start: "2026-01-01" } })).toBe("2027-06-15");
    });

    it("names the return each rule's card stands for", () => {
        expect(["GB3", "GB6", "IE6", "US12", "NZ6", "GB2"].map(returnKindOfRule)).toEqual(["accounts", "company-tax-return", "company-return", "partnership-return", "individual-return", ""]);
    });
});
