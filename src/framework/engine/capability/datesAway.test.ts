import { describe, expect, it } from "vitest";

import { asDatesAway, holidayDaysLine, publicHolidaysInsideLeave, weekdaysAway } from "./datesAway";
import { capabilityCardDates } from "../cards/CalendarCardDates";
import { holidayWeekdays } from "../legal/PublicHolidays";
import { asBusinessCapabilityValue } from "../answers/AnswerUtils";

/* DATES AWAY (the merged time plan, holidays 4; Questions 19 s4.17): the days away on a person's card, each with its kind; only a Holiday counts against the
   Weeks Off, the rest stand on the Calendar alone. */

describe("dates away", () => {

    it("keeps each row's dates and kind as saved, a Holiday where the kind is unknown", () => {
        expect(asDatesAway([{ id: "a", from: "2027-08-09", to: "2027-08-20", kind: "sick" }, { from: "nonsense", kind: "nap" }]).map(row => [row.from, row.to, row.kind]))
            .toEqual([["2027-08-09", "2027-08-20", "sick"], ["", "", "holiday"]]);
        expect(asDatesAway(undefined)).toEqual([]);
    });

    it("counts the weekdays of one kind, each once, To before From being the From day alone", () => {
        const rows = asDatesAway([
            { id: "a", from: "2027-08-09", to: "2027-08-20", kind: "holiday" },
            { id: "b", from: "2027-08-16", to: "2027-08-17", kind: "holiday" },
            { id: "c", from: "2027-03-11", to: "2027-03-01", kind: "holiday" },
            { id: "d", from: "2027-03-15", to: "2027-03-16", kind: "training" }
        ]);
        expect(weekdaysAway(rows, "holiday", "2027-01-01", "2027-12-31").length).toBe(11);
        expect(weekdaysAway(rows, "training", "2027-01-01", "2027-12-31")).toEqual(["2027-03-15", "2027-03-16"]);
    });

    it("says how many holiday days are dated and how many spread, GB's bank holidays inside the leave", () => {
        const rows = asDatesAway([{ id: "a", from: "2027-08-09", to: "2027-08-20", kind: "holiday" }, { id: "t", from: "2027-03-11", to: "2027-03-12", kind: "training" }]);
        const bank = holidayWeekdays(["GB-ENG"], "2027-01-01", "2027-12-31");
        expect(bank.length).toBe(8);
        expect(publicHolidaysInsideLeave("GB")).toBe(true);
        expect(holidayDaysLine("5.6", rows, 2027, bank, true)).toBe("In 2027, 10 of 20 holiday days dated; 10 spread over the year.");
        expect(holidayDaysLine("2", asDatesAway([{ id: "j", from: "2027-07-05", to: "2027-07-09", kind: "holiday" }]), 2027, holidayWeekdays(["US"], "2027-01-01", "2027-12-31"), false))
            .toBe("In 2027, 4 of 10 holiday days dated; 6 spread over the year.");
        expect(holidayDaysLine("1", rows, 2027, [], false)).toBe("In 2027, 10 holiday days dated, more than the 5 the Weeks Off give.");
        expect(holidayDaysLine("", rows, 2027, [], false)).toBeNull();
        expect(holidayDaysLine("4", asDatesAway([{ id: "t", from: "2027-03-11", kind: "training" }]), 2027, [], false)).toBeNull();
    });

    it("lays every day away on the Calendar, each kind named", () => {
        const capability = asBusinessCapabilityValue({ founders: [{ id: "f1", name: "Maya", datesAway: [{ id: "a", from: "2027-03-11", to: "2027-03-12", kind: "training" }] }] });
        expect(capabilityCardDates(capability).filter(entry => entry.kind === "date-away").map(entry => [entry.date, entry.noun, entry.label, entry.field]))
            .toEqual([["2027-03-11", "Founder", "Away (Training)", "dates-away"], ["2027-03-12", "Founder", "Away (Training)", "dates-away"]]);
    });
});
