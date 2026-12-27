import { describe, expect, it } from "vitest";

import { hourlyPayOf, minimumWageRange, payAMonth, payBandOf, payInPeriod, staffPayPeriods, startingRateEnds } from "./LegalFigures";

/* PAY IN EACH COUNTRY'S PERIODS (Questions 19 s4.27): the periods offered, and any of them read as a month's pay and an hour's. */

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, unit });

describe("a Staff card's pay periods", () => {

    it("offers each country its own periods", () => {
        expect(staffPayPeriods("GB")).toEqual(["per-unit", "monthly", "annually"]);
        expect(staffPayPeriods("IE")).toEqual(["per-unit", "weekly", "monthly", "annually"]);
        for (const country of ["US", "CA", "AU", "NZ"]) {
            expect(staffPayPeriods(country)).toEqual(["per-unit", "weekly", "annually"]);
        }
    });

    it("reads every period as a month's pay", () => {
        expect(payAMonth(cost("15", "per-unit", "hour"), "100")).toBe(1500);
        expect(payAMonth(cost("600", "weekly"))).toBeCloseTo(2600, 2);
        expect(payAMonth(cost("2000", "monthly"))).toBe(2000);
        expect(payAMonth(cost("36000", "annually"))).toBe(3000);
        expect(payAMonth(cost("15", "per-unit", "hour"))).toBeNull();
    });

    it("reads every period as an hour's pay over the Working Hours", () => {
        // (A Hamilton garden-maintenance hand, NZD 1,000 a week for 173.33 hours a month = NZD 25.00 an hour.)
        expect(hourlyPayOf(cost("1000", "weekly"), "173.33")).toBeCloseTo(25.00, 2);
        expect(hourlyPayOf(cost("52000", "annually"), "173.33")).toBeCloseTo(25.00, 2);
        expect(hourlyPayOf(cost("52000", "annually"))).toBeNull();
    });

});

describe("the age read from the pay (Questions 19 s4.27)", () => {

    it("names the oldest band whose rate the pay meets", () => {
        // (A Bristol cycle courier at GBP 11.00, a Waterford ice-cream kiosk at EUR 12.00 and EUR 11.00.)
        expect(payBandOf("GB", "2026-12-27", 11)).toBe("18 to 20");
        expect(payBandOf("GB", "2026-12-27", 9)).toBe("16 to 17");
        expect(payBandOf("IE", "2027-01-02", 12)).toBe("18");
        expect(payBandOf("IE", "2027-01-02", 11)).toBe("under 18");
    });

    it("says nothing at the adult rate, under every rate or with one rate", () => {
        expect(payBandOf("GB", "2026-12-27", 12.71)).toBeNull();
        expect(payBandOf("GB", "2026-12-27", 7)).toBeNull();
        expect(payBandOf("AU", "2026-12-27", 20)).toBeNull();
        expect(payBandOf("GB", "2026-12-27", null)).toBeNull();
    });

});

describe("the least pay in the period typed (Questions 19 s4.27)", () => {

    it("gives an hour's rate as the week's, month's or year's for the Working Hours", () => {
        expect(payInPeriod(12.71, "per-unit", "173.33")).toEqual({ amount: 12.71, per: "an hour" });
        expect(payInPeriod(12.71, "monthly", "100")).toEqual({ amount: 1271, per: "a month" });
        expect(payInPeriod(12.71, "annually", "100")).toEqual({ amount: 15252, per: "a year" });
        expect(payInPeriod(13, "weekly", "130")).toEqual({ amount: 390, per: "a week" });
        expect(payInPeriod(12.71, "monthly", "")).toEqual({ amount: 12.71, per: "an hour" });
    });

});

describe("the dated starting rates (Questions 19 s4.27)", () => {

    it("ends New Zealand's starting-out rate after 6 months and the US youth wage after 90 days, from the Start date", () => {
        expect(startingRateEnds("NZ", "2027-01-31")).toEqual({ day: "2027-07-31", band: "starting-out" });
        expect(startingRateEnds("NZ", "2027-08-31")).toEqual({ day: "2028-02-29", band: "starting-out" });
        expect(startingRateEnds("US", "2027-06-01")).toEqual({ day: "2027-08-30", band: "youth" });
        expect(startingRateEnds("GB", "2027-06-01")).toBeNull();
        expect(startingRateEnds("US", "")).toBeNull();
    });

    it("lets the US youth wage stand only where the state sets no more than the federal rate", () => {
        // (A Wichita car wash pays the federal rate; a Sacramento one the state's.)
        expect(minimumWageRange("US", "2027-06-01", "KS")).toEqual({ lowest: 4.25, adult: 7.25 });
        expect(minimumWageRange("US", "2027-06-01", "CA")?.lowest).toBe(16.9);
    });

});
