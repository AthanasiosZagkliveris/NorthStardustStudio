import { describe, expect, it } from "vitest";

import { employerCosts, type PayStream } from "./EmployerCosts";

/* THE EMPLOYER'S OWN COSTS BY COUNTRY (Questions 19 s4.28): each rule from the figures register, month by month, per person. */

const START = { month: "01", year: "2027" };
const stream = (fields: Partial<PayStream> & { pay: number }): PayStream => ({ id: "card", name: "Barista", people: 1, director: false, months: Array.from({ length: 12 }, () => fields.pay), ...fields });
const of = (lines: ReturnType<typeof employerCosts>, rule: string) => lines.find(line => line.ruleId === rule)?.values ?? [];

describe("employer costs by country", () => {

    it("Great Britain: 15% above the Secondary Threshold, the Employment Allowance off first", () => {
        // (A Leeds coffee roaster: two baristas at GBP 2,000 a month; 15% of (2,000 - 416.67) = 237.50 each.)
        const noAllowance = employerCosts([stream({ pay: 2000, people: 1, director: true })], { country: "GB", place: "", legalForm: "Private Limited by Shares", start: START });
        expect(of(noAllowance, "ni")[0]).toBeCloseTo(237.5, 2);
        const two = employerCosts([stream({ pay: 4000, people: 2 })], { country: "GB", place: "", legalForm: "Private Limited by Shares", start: START });
        // (GBP 475 a month, all taken by the GBP 10,500 allowance until it runs out; a new allowance from April.)
        expect(of(two, "ni").slice(0, 12).every(value => value === 0)).toBe(true);
    });

    it("Ireland: the lower PRSI rate up to EUR 552 a week, the higher above, the October 2026 rates", () => {
        // (A Tralee bakery, EUR 2,000 a month = EUR 461.54 a week, 9.15%; EUR 3,000 = EUR 692.31 a week, 11.40%.)
        expect(of(employerCosts([stream({ pay: 2000 })], { country: "IE", place: "", legalForm: "", start: START }), "prsi")[0]).toBeCloseTo(183, 2);
        expect(of(employerCosts([stream({ pay: 3000 })], { country: "IE", place: "", legalForm: "", start: START }), "prsi")[0]).toBeCloseTo(342, 2);
    });

    it("United States: Social Security to the wage base, Medicare on all, FUTA on the first $7,000", () => {
        // (A Boise brewery manager at $20,000 a month: Social Security stops once $192,300 is reached in October; FUTA only in January.)
        const lines = employerCosts([stream({ pay: 20000 })], { country: "US", place: "ID", legalForm: "", start: START });
        expect(of(lines, "fica")[0]).toBeCloseTo(1530, 2);
        expect(of(lines, "fica")[9]).toBeCloseTo(12300 * 0.062 + 290, 2);
        expect(of(lines, "fica")[10]).toBeCloseTo(290, 2);
        expect(of(lines, "futa")[0]).toBeCloseTo(42, 2);
        expect(of(lines, "futa")[1]).toBe(0);
    });

    it("Canada: CPP above the monthly exemption, CPP2 past the YMPE, EI at 1.4 times; Quebec has no CPP here", () => {
        // (A Moncton print shop, CAD 5,000 a month: CPP 5.75% of (5,000 - 291.67) = 270.73; EI 1.64% x 1.4 x 5,000 = 114.80.)
        const lines = employerCosts([stream({ pay: 5000 })], { country: "CA", place: "NB", legalForm: "", start: START });
        expect(of(lines, "cpp")[0]).toBeCloseTo(270.73, 2);
        expect(of(lines, "ei")[0]).toBeCloseTo(114.8, 2);
        const quebec = employerCosts([stream({ pay: 5000 })], { country: "CA", place: "QC", legalForm: "", start: START });
        expect(of(quebec, "cpp")).toEqual([]);
        expect(of(quebec, "ei")[0]).toBeCloseTo(5000 * 0.0129 * 1.4, 2);
    });

    it("the pension duty: GB 3% between the limits from GBP 10,000 a year, IE 1.5% from EUR 20,000, AU 12%, NZ 3.5%", () => {
        // (A Derby dog groomer at GBP 2,000 a month: 3% of (2,000 - 520) = 44.40; at GBP 800 a month, under GBP 10,000 a year, none.)
        expect(of(employerCosts([stream({ pay: 2000 })], { country: "GB", place: "", legalForm: "", start: START, allowance: false }), "pension")[0]).toBeCloseTo(44.4, 2);
        expect(of(employerCosts([stream({ pay: 800 })], { country: "GB", place: "", legalForm: "", start: START }), "pension")).toEqual([]);
        expect(of(employerCosts([stream({ pay: 2000 })], { country: "IE", place: "", legalForm: "", start: START }), "pension")[0]).toBeCloseTo(30, 2);
        expect(of(employerCosts([stream({ pay: 1500 })], { country: "IE", place: "", legalForm: "", start: START }), "pension")).toEqual([]);
        // (A Bendigo plumber at AUD 5,000 a month: 600; no national employer tax. A Rotorua tour guide at NZD 4,000: 140.)
        const au = employerCosts([stream({ pay: 5000 })], { country: "AU", place: "VIC", legalForm: "", start: START });
        expect(au.map(line => line.ruleId)).toEqual(["super"]);
        expect(of(au, "super")[0]).toBe(600);
        expect(of(employerCosts([stream({ pay: 4000 })], { country: "NZ", place: "", legalForm: "", start: START }), "kiwisaver")[0]).toBe(140);
    });

    it("New Zealand's ACC work levy: the main BIC code's unit rate plus Working Safer, per $100, up to the maximum liable earnings", () => {
        // (A Napier map publisher, BIC J541910, CU 24231 at $0.05, and WorkSafe's $0.08: NZD 4,000 a month costs 5.20. Levy Guidebook 2026/27.)
        const nz = (pay: number, activity: string, start = START) => employerCosts([stream({ pay })], { country: "NZ", place: "", legalForm: "", activity, start });
        expect(of(nz(4000, "J541910"), "acc")[0]).toBe(5.2);
        // (A Timaru meat works, CU 21110 at $3.40: NZD 20,000 a month from April, the levy stops once the year's pay passes $156,641, in November.)
        const meat = of(nz(20000, "C111110", { month: "04", year: "2026" }), "acc");
        expect(meat.slice(0, 7)).toEqual(Array(7).fill(696));
        expect(meat[7]).toBe(579.11);
        expect(meat.slice(8)).toEqual([0, 0, 0, 0]);
        // (No activity chosen yet: no ACC line, KiwiSaver still.)
        expect(nz(4000, "").map(line => line.ruleId)).toEqual(["kiwisaver"]);
    });

    it("Quebec: the QPP in place of the CPP, the QPIP and the Health Services Fund (the law by place proposal P2)", () => {
        // (A Montreal bakery, CAD 5,000 a month in 2027: QPP 6.3% of (5,000 - 291.67) = 296.62; QPIP 0.602% = 30.10; the Fund 1.65% = 82.50.)
        const lines = employerCosts([stream({ pay: 5000 })], { country: "CA", place: "QC", legalForm: "", start: START });
        expect(of(lines, "qpp")[0]).toBeCloseTo(296.63, 1);
        expect(of(lines, "qpip")[0]).toBeCloseTo(30.1, 2);
        expect(of(lines, "hsf")[0]).toBeCloseTo(82.5, 2);
        expect(of(employerCosts([stream({ pay: 5000 })], { country: "CA", place: "ON", legalForm: "", start: START }), "qpp")).toEqual([]);
    });
});
