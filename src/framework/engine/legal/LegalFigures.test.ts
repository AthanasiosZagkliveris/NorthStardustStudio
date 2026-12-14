import { describe, expect, it } from "vitest";
import { LEGAL_FIGURES, figureExpectedOn, figureOn, figuresDue, legalFigure, minimumWageOn, nextReview, type LegalFigure } from "./LegalFigures.ts";

/* THE FIGURES THE LAW SETS (Research 25, section 5). */
describe("the figures register", () => {

    it("keeps every row sourced, checked and its values in date order", () => {
        for (const figure of LEGAL_FIGURES) {
            expect(figure.source.url).toMatch(/^https:\/\//);
            expect(figure.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(figure.values.length).toBeGreaterThan(0);
            const days = figure.values.map(entry => entry.from);
            expect([...days].sort()).toEqual(days);
            expect(new Set(days).size).toBe(days.length);
        }
        const keys = LEGAL_FIGURES.map(figure => figure.id + "/" + figure.country);
        expect(new Set(keys).size).toBe(keys.length);
    });

    it("gives the value in force on a day, with when it started and when the next starts", () => {
        expect(figureOn("minimum-wage", "GB", "2026-12-14")).toEqual({
            value: { "21+": 12.71, "18-20": 10.85, "under-18": 8, apprentice: 8 }, from: "2026-04-01", until: "2027-04-01"
        });
        expect(figureOn("minimum-wage", "GB", "2027-03-31")?.from).toBe("2026-04-01");
        expect(figureOn("minimum-wage", "GB", "2027-04-01")?.until).toBeNull();
        expect(figureOn("minimum-wage", "GB", "2020-01-01")).toBeNull();
        expect(figureOn("minimum-wage", "XX", "2026-12-14")).toBeNull();
        expect(legalFigure("minimum-wage", "XX")).toBeUndefined();
    });

    it("gives the minimum wage by age and apprenticeship (gov.uk)", () => {
        expect(minimumWageOn("GB", "2026-06-01", 30)).toBe(12.71);
        expect(minimumWageOn("GB", "2026-06-01", 20)).toBe(10.85);
        expect(minimumWageOn("GB", "2026-06-01", 17)).toBe(8);
        expect(minimumWageOn("GB", "2027-06-01", 25)).toBe(13.21);
        expect(minimumWageOn("GB", "2026-06-01", 18, { firstYear: false })).toBe(8);
        expect(minimumWageOn("GB", "2026-06-01", 25, { firstYear: true })).toBe(8);
        expect(minimumWageOn("GB", "2026-06-01", 25, { firstYear: false })).toBe(12.71);
        expect(minimumWageOn("US", "2026-06-01", 25)).toBeNull();
    });

    it("projects a figure past its last published value by the average of its last three rises, marked expected", () => {
        expect(figureExpectedOn("minimum-wage", "GB", "2027-06-01")).toMatchObject({ from: "2027-04-01", expected: false });
        expect(figureExpectedOn("minimum-wage", "GB", "2028-03-31")).toMatchObject({ from: "2027-04-01", expected: false });
        const rise = (12.21 / 11.44 + 12.71 / 12.21 + 13.21 / 12.71) / 3;
        const in2028 = figureExpectedOn<Record<string, number>>("minimum-wage", "GB", "2028-04-01");
        expect(in2028).toMatchObject({ from: "2028-04-01", expected: true });
        expect(in2028?.value["21+"]).toBe(Math.round(13.21 * rise * 100) / 100);
        expect(figureExpectedOn<Record<string, number>>("minimum-wage", "GB", "2029-05-01")?.value["21+"]).toBe(Math.round(13.21 * rise ** 2 * 100) / 100);
        expect(minimumWageOn("GB", "2028-06-01", 30)).toBe(in2028?.value["21+"]);
        expect(figureExpectedOn("minimum-wage", "GB", "2020-01-01")).toBeNull();
    });

    it("dates the next review and lists the rows due", () => {
        const row = (checked: string, review: LegalFigure["review"]): LegalFigure => ({ ...LEGAL_FIGURES[0], checked, review });
        expect(nextReview(row("2026-12-14", { yearlyOn: "12-01" }))).toBe("2027-12-01");
        expect(nextReview(row("2026-11-19", { yearlyOn: "12-01" }))).toBe("2026-12-01");
        expect(nextReview(row("2026-11-19", { months: 6 }))).toBe("2027-05-19");
        const due = row("2026-11-19", { yearlyOn: "12-01" });
        expect(figuresDue("2026-12-14", [due, row("2026-12-14", { months: 12 })])).toEqual([due]);
        expect(figuresDue("2026-12-14")).toEqual([]);
    });
});
