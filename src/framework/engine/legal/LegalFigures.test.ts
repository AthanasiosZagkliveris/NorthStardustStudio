import { describe, expect, it, vi } from "vitest";
// (The register as written: the day the nightly refresh last read each row, figuresChecked.ts, moves every night, and is tested in figuresChecked.test.ts.)
vi.mock("./figuresChecked.ts", () => ({ FIGURES_CHECKED: {} }));
import { LEGAL_FIGURES, figureExpectedOn, figureNote, figureOn, figuresDue, hourlyPayOf, leastTimeOffWeeks, legalFigure, minimumWageOn, minimumWageRange, payAgainstMinimum, nextReview, type LegalFigure } from "./LegalFigures.ts";
import { isAcceptedUrl } from "../Sources.ts";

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
            value: { "21": 12.71, "18": 10.85, "16": 8, apprentice: 8 }, from: "2026-04-01", until: "2027-04-01"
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
        expect(minimumWageOn("GB", "2026-06-01", 18, { apprentice: { firstYear: false } })).toBe(8);
        expect(minimumWageOn("GB", "2026-06-01", 25, { apprentice: { firstYear: true } })).toBe(8);
        expect(minimumWageOn("GB", "2026-06-01", 25, { apprentice: { firstYear: false } })).toBe(12.71);
        expect(minimumWageOn("GB", "2026-06-01", 15)).toBeNull();
        expect(minimumWageOn("XX", "2026-06-01", 25)).toBeNull();
    });

    it("holds a Staff card's pay to the lowest legal rate and warns under the adult rate (owner, 2026-12-14)", () => {
        expect(minimumWageRange("GB", "2026-06-01")).toEqual({ lowest: 8, adult: 12.71 });
        expect(minimumWageRange("NZ", "2026-06-01")?.lowest).toBeLessThan(minimumWageRange("NZ", "2026-06-01")!.adult);
        expect(minimumWageRange("XX", "2026-06-01")).toBeNull();
        const gb = minimumWageRange("GB", "2026-06-01");
        expect(payAgainstMinimum(7.5, gb)).toBe("below");
        expect(payAgainstMinimum(8, gb)).toBe("under-adult");
        expect(payAgainstMinimum(12.705, gb)).toBe("ok");
        expect(payAgainstMinimum(15, gb)).toBe("ok");
        expect(payAgainstMinimum(null, gb)).toBe("ok");
        expect(hourlyPayOf({ price: "12", frequency: "per-unit", unit: "hour" })).toBe(12);
        expect(hourlyPayOf({ price: "1,600", frequency: "monthly", unit: "" }, "160")).toBe(10);
        expect(hourlyPayOf({ price: "1600", frequency: "monthly", unit: "" })).toBeNull();
        expect(hourlyPayOf({ price: "", frequency: "per-unit", unit: "hour" })).toBeNull();
    });

    it("gives the minimum wage in each of the six countries, a US state's beside the federal one", () => {
        expect(minimumWageOn("IE", "2026-06-01", 19)).toBe(12.74);
        expect(minimumWageOn("IE", "2027-01-01", 30)).toBe(14.94);
        expect(minimumWageOn("IE", "2026-06-01", 17)).toBe(9.91);
        expect(minimumWageOn("NZ", "2026-06-01", 30)).toBe(23.95);
        expect(minimumWageOn("AU", "2026-07-01", 30)).toBe(26.44);
        expect(minimumWageOn("AU", "2026-06-30", 30)).toBe(24.95);
        expect(minimumWageOn("CA", "2026-06-01", 30)).toBe(18.15);
        expect(minimumWageOn("CA", "2026-11-01", 30, { region: "ON" })).toBe(17.95);
        expect(minimumWageOn("CA", "2026-11-01", 30, { region: "AB" })).toBe(15);
        expect(minimumWageOn("CA", "2027-04-01", 30, { region: "PE" })).toBe(17.6);
        expect(["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"].every(code => legalFigure("minimum-wage", "CA-" + code))).toBe(true);
        expect(minimumWageOn("US", "2026-08-01", 30)).toBe(7.25);
        expect(minimumWageOn("US", "2026-08-01", 30, { region: "CA" })).toBe(16.9);
        expect(minimumWageOn("US", "2026-08-01", 30, { region: "GA" })).toBe(7.25);
        expect(minimumWageOn("US", "2027-01-01", 30, { region: "MI" })).toBe(15);
        // (Irish bands are the full rate's 90%, 80% and 70%, to the cent.)
        for (const entry of legalFigure("minimum-wage", "IE")!.values as unknown as readonly { value: Record<string, number> }[]) {
            expect(entry.value["19"]).toBe(Math.round(entry.value["20"] * 90) / 100);
            expect(entry.value["18"]).toBe(Math.round(entry.value["20"] * 80) / 100);
            expect(entry.value["0"]).toBe(Math.round(entry.value["20"] * 70) / 100);
        }
    });

    it("projects a figure past its last published value by the average of its last three rises, marked expected", () => {
        expect(figureExpectedOn("minimum-wage", "GB", "2027-06-01")).toMatchObject({ from: "2027-04-01", expected: false });
        expect(figureExpectedOn("minimum-wage", "GB", "2028-03-31")).toMatchObject({ from: "2027-04-01", expected: false });
        const rise = (12.21 / 11.44 + 12.71 / 12.21 + 13.21 / 12.71) / 3;
        const in2028 = figureExpectedOn<Record<string, number>>("minimum-wage", "GB", "2028-04-01");
        expect(in2028).toMatchObject({ from: "2028-04-01", expected: true });
        expect(in2028?.value["21"]).toBe(Math.round(13.21 * rise * 100) / 100);
        expect(figureExpectedOn<Record<string, number>>("minimum-wage", "GB", "2029-05-01")?.value["21"]).toBe(Math.round(13.21 * rise ** 2 * 100) / 100);
        expect(minimumWageOn("GB", "2028-06-01", 30)).toBe(in2028?.value["21"]);
        expect(figureExpectedOn("minimum-wage", "GB", "2020-01-01")).toBeNull();
    });

    it("projects by the law's formula with the official inflation forecast before the trend, and by an official estimate before both", () => {
        // (Canada Labour Code s178.1: up by the year before's price rise, rounded up to 5 cents; the Bank of Canada's forecast 2.9%, 3.1%, 2.2%.)
        expect(figureExpectedOn("minimum-wage", "CA", "2027-04-01")).toMatchObject({ value: { "0": 18.7 }, from: "2027-04-01", expected: true, basis: "formula" });
        expect(figureExpectedOn("minimum-wage", "CA", "2028-04-01")).toMatchObject({ value: { "0": 19.3 }, basis: "formula" });
        expect(figureExpectedOn("minimum-wage", "CA", "2029-04-01")).toMatchObject({ value: { "0": 19.75 }, basis: "formula" });
        // (No forecast for 2029: the trend takes over, and the value is labelled by its weakest step.)
        expect(figureExpectedOn("minimum-wage", "CA", "2030-04-01")).toMatchObject({ value: { "0": Math.round(19.75 * (18.15 / 17.75) * 100) / 100 }, basis: "trend" });
        expect(figureNote("minimum-wage", "CA", "2027-06-01", () => "")).toBe("Expected from 1 Apr 2027. The law's yearly rise by consumer prices, with the Bank of Canada's forecast. Checked 14 Dec 2026.");
        expect(figureExpectedOn("minimum-wage", "GB", "2028-04-01")?.basis).toBe("trend");
        expect(figureExpectedOn("minimum-wage", "GB", "2026-12-14")?.basis).toBe("published");

        const gb = legalFigure("minimum-wage", "GB")! as unknown as { values: { from: string; value: Record<string, number>; estimate?: unknown }[] };
        const estimate = { from: "2028-04-01", value: { "21": 13.6, "18": 11.6, "16": 8.55, apprentice: 8.55 }, estimate: { source: { publisher: "Low Pay Commission" } } };
        gb.values.push(estimate);
        try {
            expect(figureOn("minimum-wage", "GB", "2028-06-01")?.from).toBe("2027-04-01");
            expect(figureExpectedOn("minimum-wage", "GB", "2028-06-01")).toMatchObject({ value: estimate.value, basis: "estimate" });
            expect(figureNote("minimum-wage", "GB", "2028-06-01", () => "")).toBe("Expected from 1 Apr 2028. The Low Pay Commission's estimate. Checked 14 Dec 2026.");
            expect(figureExpectedOn("minimum-wage", "GB", "2029-06-01")?.basis).toBe("trend");
        } finally {
            gb.values.pop();
        }
    });

    it("holds the consumption-tax registration thresholds of the five countries that have one", () => {
        expect(figureOn("consumption-tax-threshold", "GB", "2026-12-14")?.value).toEqual({ "0": 90000 });
        expect(figureOn("consumption-tax-threshold", "IE", "2026-12-14")?.value).toEqual({ services: 42500, goods: 85000 });
        expect(["CA", "AU", "NZ"].map(country => figureOn<Record<string, number>>("consumption-tax-threshold", country, "2026-12-14")?.value["0"])).toEqual([30000, 75000, 60000]);
        expect(figureOn("consumption-tax-threshold", "US", "2026-12-14")).toBeNull();
        // (The standard rate, for the tax a marketplace adds to its fee: owner, 2026-12-14 10:27 UTC+2.)
        expect(["GB", "IE", "CA", "AU", "NZ"].map(country => figureOn<number>("consumption-tax-rate", country, "2026-12-14")?.value)).toEqual([20, 23, 5, 10, 15]);
        expect(figureOn("consumption-tax-rate", "US", "2026-12-14")).toBeNull();
    });

    it("says in the \"i\" when a value started, the next one, and when it was checked", () => {
        const adult = (bands: Record<string, number>) => "£" + bands["21"].toFixed(2);
        expect(figureNote("minimum-wage", "GB", "2026-12-14", adult)).toBe("In force from 1 Apr 2026. From 1 Apr 2027: £13.21. Checked 14 Dec 2026.");
        expect(figureNote("minimum-wage", "GB", "2027-06-01", adult)).toBe("In force from 1 Apr 2027. Checked 14 Dec 2026.");
        expect(figureNote("minimum-wage", "GB", "2028-06-01", adult)).toBe("Expected from 1 Apr 2028. The average of the last 3 rises. Checked 14 Dec 2026.");
        expect(figureNote("company-fees", "GB", "2026-12-14", () => "")).toBe("In force on 19 Nov 2026. Checked 19 Nov 2026.");
        expect(figureNote("minimum-wage", "XX", "2026-12-14", () => "")).toBe("");
    });

    it("holds the company registry fees and the Universal Credit standard allowance", () => {
        expect(figureOn("company-fees", "GB", "2026-12-14")?.value).toEqual({ formation: 100, annual: 50 });
        expect(figureOn("company-fees", "NZ", "2026-12-14")?.value).toEqual({ formation: 136.55, annual: 57.2 });
        expect(figureOn<Record<string, number>>("uc-standard-allowance", "GB", "2026-12-14")?.value["single-25"]).toBe(424.9);
    });

    it("clears a row once it is read again: never due on the day it is checked, on any day of the year (no repeat loop)", () => {
        for (const figure of LEGAL_FIGURES) {
            for (let month = 1; month <= 12; month++) {
                for (const date of [1, 15, 28, 31]) {
                    const day = new Date(2027, month - 1, date);
                    if (day.getMonth() !== month - 1) {
                        continue;
                    }
                    const checked = day.getFullYear() + "-" + String(month).padStart(2, "0") + "-" + String(date).padStart(2, "0");
                    expect(nextReview({ ...figure, checked }) > checked).toBe(true);
                    expect(figuresDue(checked, [{ ...figure, checked }])).toEqual([]);
                }
            }
        }
    });

    it("names, for each part of a value read on another page, a key the row holds and an accepted page (the US youth wage, Fact Sheet #32)", () => {
        const others = LEGAL_FIGURES.filter(figure => figure.alsoFrom);
        expect(others.map(figure => figure.id + "|" + figure.country)).toContain("minimum-wage|US");
        for (const figure of others) {
            for (const key of figure.alsoFrom!.keys) {
                expect(figure.values.some(entry => key in (entry.value as object)), figure.id + " " + key).toBe(true);
            }
            expect(isAcceptedUrl(figure.alsoFrom!.source.url), figure.alsoFrom!.source.url).toBe(true);
        }
    });

    it("dates the next review and lists the rows due", () => {
        const row = (checked: string, review: LegalFigure["review"]): LegalFigure => ({ ...LEGAL_FIGURES[0], values: [{ from: "2020-01-01", value: 1 }], checked, review });
        expect(nextReview(row("2026-12-14", { yearlyOn: "12-01" }))).toBe("2027-12-01");
        expect(nextReview(row("2026-11-19", { yearlyOn: "12-01" }))).toBe("2026-12-01");
        expect(nextReview(row("2026-11-19", { months: 6 }))).toBe("2027-05-19");
        expect(nextReview(row("2026-08-31", { months: 6 }))).toBe("2027-02-28");
        expect(nextReview(row("2027-08-31", { months: 6 }))).toBe("2028-02-29");
        const due = row("2026-11-19", { yearlyOn: "12-01" });
        expect(figuresDue("2026-12-14", [due, row("2026-12-14", { months: 12 })])).toEqual([due]);
        expect(figuresDue("2026-12-14")).toEqual([]);
    });

    it("dates a row's review on its next value's start where that comes sooner (owner, 2026-12-27: check a law on the day it changes)", () => {
        // (A Moncton bakery's minimum wage row, checked in December, with a new value from 1 April: read on 1 April, not a year on.)
        const row: LegalFigure = { ...LEGAL_FIGURES[0], checked: "2026-12-27", review: { months: 12 }, values: [{ from: "2026-04-01", value: 15 }, { from: "2027-04-01", value: 15.5 }] };
        expect(nextReview(row)).toBe("2027-04-01");
        expect(figuresDue("2027-03-31", [row])).toEqual([]);
        expect(figuresDue("2027-04-01", [row])).toEqual([row]);
        // (Read on that day, it goes back to its period: no loop.)
        expect(nextReview({ ...row, checked: "2027-04-01" })).toBe("2028-04-01");
        // (A value started before the last check changes nothing.)
        expect(nextReview({ ...row, values: [{ from: "2026-04-01", value: 15 }] })).toBe("2027-12-27");
    });
});

describe("the activity-code editions (Research 25 L1 to L5)", () => {
    it("holds, for every list the app ships, the edition that list is built from, never projected", async () => {
        const lists = import.meta.glob("../../../data/classifications/*.json", { eager: true, import: "default" }) as Record<string, { country: string; edition: string }>;
        expect(Object.keys(lists).length).toBe(7);
        for (const list of Object.values(lists)) {
            const row = figureOn<string>("activity-codes", list.country, "2026-12-14");
            expect(row, list.country).not.toBeNull();
            expect(list.edition.includes(row!.value) || row!.value.includes(list.edition), list.country + ": " + row!.value + " / " + list.edition).toBe(true);
            expect(figureExpectedOn("activity-codes", list.country, "2030-01-01")?.expected).toBe(false);
        }
    });
});

/* THE LEAST PAID LEAVE (the time budget, T2; Questions 19 s4.8). */
describe("the least paid leave a year", () => {
    it("holds each country's weeks, the US none, and reads the first value for a day before the register's", () => {
        expect(leastTimeOffWeeks("GB", "2027-01-01")).toBe(5.6);
        expect(leastTimeOffWeeks("IE", "2027-01-01")).toBe(4);
        expect(leastTimeOffWeeks("US", "2027-01-01")).toBe(0);
        expect(leastTimeOffWeeks("CA", "2027-01-01")).toBe(2);
        expect(leastTimeOffWeeks("AU", "2027-01-01")).toBe(4);
        expect(leastTimeOffWeeks("NZ", "2027-01-01")).toBe(4);
        expect(leastTimeOffWeeks("GB", "2025-03-01")).toBe(5.6);
        expect(leastTimeOffWeeks("FR", "2027-01-01")).toBeNull();
        // (By province and territory, Ontario's for a business with no province: the law by place proposal.)
        expect(leastTimeOffWeeks("CA", "2027-01-01", "SK")).toBe(3);
        expect(leastTimeOffWeeks("CA", "2027-01-01", "BC")).toBe(2);
        expect(leastTimeOffWeeks("CA", "2027-01-01", "ON")).toBe(2);
        expect(leastTimeOffWeeks("US", "2027-01-01", "CA")).toBe(0);
    });
});
