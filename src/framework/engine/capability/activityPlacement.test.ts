import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { keyDayIn, oneOffDates, placeSessions, sessionWindow, type PlacingContext } from "./activityPlacement.ts";
import { newOpeningHours } from "./openingHours.ts";
import type { BusinessActivityValue } from "./types.ts";

/* PLACING AN ACTIVITY'S HOURS ON DAYS (the Taskbook, T8, R1, R2; Questions 19 s4.7c): key days on working days, weekly hours by weekday, a one-off spread over
   its open days, skips on leave and closed holidays, the start times, and sessions by turn. */

const base = asBusinessCapabilityValue({}).offering.activities[0];
const activity = (patch: Partial<BusinessActivityValue>): BusinessActivityValue => ({ ...base, id: "a", name: "Work", performerIds: ["p"], timing: "routine", frequency: "weekly", startDate: "2026-01-01", endDate: "", completed: false, hours: { p: "3" }, ...patch });
const plain: PlacingContext = { holidays: new Set(["2027-01-01", "2026-12-25", "2026-12-28"]) };

describe("placing an activity's hours", () => {

    it("puts a key day on a working day: the first after, the rest before", () => {
        // (1 January 2027 is a Friday and a holiday; the weekend is closed: the First working day is Monday 4 January.)
        expect(keyDayIn("first-working", 2027, 1, plain)).toBe("2027-01-04");
        expect(keyDayIn("last-working", 2027, 1, plain)).toBe("2027-01-29");
        // (Day 7 of February 2027 is a Sunday: it moves back to Friday 5.)
        expect(keyDayIn("day-7", 2027, 2, plain)).toBe("2027-02-05");
        expect(keyDayIn("2-tue", 2027, 3, plain)).toBe("2027-03-09");
        expect(keyDayIn("last-fri", 2027, 4, plain)).toBe("2027-04-30");
        expect(keyDayIn("last-day", 2027, 10, plain)).toBe("2027-10-29");
    });

    it("spreads a one-off's hours evenly over its open days (12 hours over 5 days, 2.4 each; 3 each with a holiday)", () => {
        const window = activity({ timing: "one-off", frequency: "", startDate: "2025-12-01", endDate: "2025-12-05", hours: { p: "12" } });
        expect(Object.values(oneOffDates(window, 12, undefined, { holidays: new Set() }, new Set()))).toEqual([2.4, 2.4, 2.4, 2.4, 2.4]);
        expect(oneOffDates(window, 12, undefined, { holidays: new Set(["2025-12-03"]) }, new Set())).toEqual({ "2025-12-01": 3, "2025-12-02": 3, "2025-12-04": 3, "2025-12-05": 3 });
        expect(oneOffDates(window, 12, { dates: { "2025-12-01": "6", "2025-12-02": "6" } }, { holidays: new Set() }, new Set())).toEqual({ "2025-12-01": 6, "2025-12-02": 6 });
    });

    it("places a session each week on its day at the opening, by turn one person a week takes it all", () => {
        const context: PlacingContext = { openingHours: { ...newOpeningHours(), days: { ...newOpeningHours().days, sat: { open: true, from: "10:00", to: "15:00" } } }, holidays: new Set() };
        const days = placeSessions("w", { day: "sat", byTurn: true }, { maya: "2.5", oliver: "2.5" }, "2027-01-01", "2027-01-16", context, () => new Set());
        expect(days.map(day => [day.date, day.personId, day.hours, day.start, day.end])).toEqual([
            ["2027-01-02", "oliver", 5, "10:00", "15:00"], ["2027-01-09", "maya", 5, "10:00", "15:00"], ["2027-01-16", "oliver", 5, "10:00", "15:00"]
        ]);
        expect(placeSessions("w", { day: "sat", byTurn: false }, { maya: "2.5", oliver: "2.5" }, "2027-01-01", "2027-01-02", context, () => new Set()).map(day => [day.personId, day.hours])).toEqual([["maya", 2.5], ["oliver", 2.5]]);
    });

    it("runs the sessions only between the Deliver card's Start and End dates (Lumen's free opening Saturday has no paid session)", () => {
        const deliver = [{ offeringActivity: "deliver:w", timing: "routine", startDate: "2025-04-12", endDate: "" }];
        expect(sessionWindow("w", deliver, "2025-04-01", "2025-04-30")).toEqual({ from: "2025-04-12", to: "2025-04-30" });
        expect(sessionWindow("w", [{ ...deliver[0], endDate: "2025-04-20" }], "2025-04-01", "2025-04-30")).toEqual({ from: "2025-04-12", to: "2025-04-20" });
        expect(sessionWindow("w", deliver, "2025-04-01", "2025-04-06")).toBeNull();
        expect(sessionWindow("w", [], "2025-04-01", "2025-04-06")).toEqual({ from: "2025-04-01", to: "2025-04-06" });
    });

});
