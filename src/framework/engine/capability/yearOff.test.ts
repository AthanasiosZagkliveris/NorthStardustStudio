import { describe, expect, it } from "vitest";

import { monthlyOffShares, weeksOffWithHolidays, withPublicHolidayWeeks } from "./yearOff";
import { asDatesAway } from "./datesAway";

/* THE WEEKS OFF, MONTH BY MONTH (the merged time plan, holidays 5; Questions 19 s4.18). */

const london = { country: "GB", subdivision: "", addressLine1: "E9 5LN" };
const newYork = { country: "US", subdivision: "New York", addressLine1: "" };

describe("the weeks off with the public holidays", () => {

    it("keeps GB's weeks, which hold the bank holidays, and never fewer days off than the bank holidays closed", () => {
        expect(weeksOffWithHolidays("5.6", london, 2027)).toBe("5.6");
        expect(weeksOffWithHolidays("", london, 2027)).toBe("1.6");
    });

    it("adds the public holidays on top elsewhere, unless the business is open on them", () => {
        // (2027: twelve federal weekdays, New Year's Day 2028 observed on Friday 31 December.)
        expect(weeksOffWithHolidays("2", newYork, 2027)).toBe("4.4");
        expect(weeksOffWithHolidays("2", { ...newYork, openOnPublicHolidays: true }, 2027)).toBe("2");
        expect(weeksOffWithHolidays("2", { country: "FR", subdivision: "", addressLine1: "" }, 2027)).toBe("2");
    });

    it("raises the founders' and Staff cards' weeks, never a partner's", () => {
        const raised = withPublicHolidayWeeks({
            founders: [{ timeOff: "2" }],
            resources: { hr: [{ slots: [{ timeOff: "4" }] }], equipment: [{ slots: [{ timeOff: "1" }] }] },
            offering: { resources: [{ category: "hr", timeOff: "" }, { category: "equipment" }] }
        }, newYork, 2027);
        expect(raised.founders[0].timeOff).toBe("4.4");
        expect(raised.resources.hr[0].slots[0].timeOff).toBe("6.4");
        expect(raised.resources.equipment[0].slots[0].timeOff).toBe("1");
        expect(raised.offering.resources.map(slot => slot.timeOff)).toEqual(["2.4", undefined]);
    });
});

describe("each month's share", () => {

    it("lays each month's public holidays and dated Holidays in it, and spreads the rest evenly", () => {
        const person = { timeOff: "5.6", datesAway: asDatesAway([{ id: "a", from: "2027-08-09", to: "2027-08-20", kind: "holiday" }, { id: "t", from: "2027-03-11", to: "2027-03-12", kind: "training" }]) };
        const shares = monthlyOffShares(person, london, 2027 * 12, 12);
        // (28 days: 8 bank holidays (two in March 2027: Good Friday, Easter Monday), 10 dated in August, 10 spread, five-sixths of a day a month.)
        const month = 260 / 12;
        expect(shares[0]).toBeCloseTo((1 + 10 / 12) / month, 6);
        expect(shares[2]).toBeCloseTo((2 + 10 / 12) / month, 6);
        expect(shares[9]).toBeCloseTo((10 / 12) / month, 6);
        expect(shares[7]).toBeCloseTo((1 + 10 + 10 / 12) / month, 6);
        expect(shares.reduce((sum, share) => sum + share, 0) / 12).toBeCloseTo(28 / 260, 6);
    });

    it("averages the weeks with the holidays on top over a year", () => {
        const shares = monthlyOffShares({ timeOff: "2" }, newYork, 2027 * 12, 12);
        expect(shares.reduce((sum, share) => sum + share, 0) / 12).toBeCloseTo(22 / 260, 6);
        expect(shares[0]).toBeGreaterThan(shares[2]);
    });
});
