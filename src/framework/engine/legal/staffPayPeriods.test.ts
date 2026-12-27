import { describe, expect, it } from "vitest";

import { hourlyPayOf, payAMonth, staffPayPeriods } from "./LegalFigures";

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
