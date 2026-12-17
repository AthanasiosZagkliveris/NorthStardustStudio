import { describe, expect, it } from "vitest";

import { asDatesAway } from "./datesAway";
import { capabilityCardDates } from "../cards/CalendarCardDates";
import { asBusinessCapabilityValue } from "../answers/AnswerUtils";

/* DATES AWAY (the merged time plan, holidays 4; Questions 19 s4.17): the days away on a person's card, each with its kind, on the Calendars only
   (information only since s4.21). */

describe("dates away", () => {

    it("keeps each row's dates and kind as saved, a Holiday where the kind is unknown", () => {
        expect(asDatesAway([{ id: "a", from: "2027-08-09", to: "2027-08-20", kind: "sick" }, { from: "nonsense", kind: "nap" }]).map(row => [row.from, row.to, row.kind]))
            .toEqual([["2027-08-09", "2027-08-20", "sick"], ["", "", "holiday"]]);
        expect(asDatesAway(undefined)).toEqual([]);
    });

    it("lays every day of leave on the Calendar, each kind named, its link the person's Leave in the Taskbook", () => {
        const capability = asBusinessCapabilityValue({ founders: [{ id: "f1", name: "Maya", datesAway: [{ id: "a", from: "2027-03-11", to: "2027-03-12", kind: "training" }] }] });
        expect(capabilityCardDates(capability).filter(entry => entry.kind === "date-away").map(entry => [entry.date, entry.noun, entry.label, entry.card, entry.taskbook]))
            .toEqual([["2027-03-11", "Founder", "Leave (Training)", "f1", { tab: "leave", row: "a" }], ["2027-03-12", "Founder", "Leave (Training)", "f1", { tab: "leave", row: "a" }]]);
    });
});
