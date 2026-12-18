import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { keyDayIn, oneOffDates, placeActivity, placeSessions, timeTheDays, type PlacingContext } from "./activityPlacement.ts";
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

    it("spreads a weekly routine over the open weekdays until placed, then keeps the days placed, skipping closed holidays and leave", () => {
        const spread = placeActivity(activity({}), "p", "2026-12-21", "2026-12-27", plain, new Set(["2026-12-22"]));
        expect(spread.map(day => [day.date, day.hours, day.skipped ?? ""])).toEqual([
            ["2026-12-21", 0.6, ""], ["2026-12-22", 0.6, "leave"], ["2026-12-23", 0.6, ""], ["2026-12-24", 0.6, ""], ["2026-12-25", 0.6, "holiday"]
        ]);
        const placed = placeActivity(activity({ placements: { p: { days: { tue: "2", sun: "1" } } } }), "p", "2026-12-21", "2026-12-27", plain, new Set());
        expect(placed.map(day => [day.date, day.hours, day.outside ?? false])).toEqual([["2026-12-22", 2, false], ["2026-12-27", 1, true]]);
    });

    it("spreads a one-off's hours evenly over its open days (12 hours over 5 days, 2.4 each; 3 each with a holiday)", () => {
        const window = activity({ timing: "one-off", frequency: "", startDate: "2025-12-01", endDate: "2025-12-05", hours: { p: "12" } });
        expect(Object.values(oneOffDates(window, 12, undefined, { holidays: new Set() }, new Set()))).toEqual([2.4, 2.4, 2.4, 2.4, 2.4]);
        expect(oneOffDates(window, 12, undefined, { holidays: new Set(["2025-12-03"]) }, new Set())).toEqual({ "2025-12-01": 3, "2025-12-02": 3, "2025-12-04": 3, "2025-12-05": 3 });
        expect(oneOffDates(window, 12, { dates: { "2025-12-01": "6", "2025-12-02": "6" } }, { holidays: new Set() }, new Set())).toEqual({ "2025-12-01": 6, "2025-12-02": 6 });
    });

    it("moves a key day off a day of leave, and stops a Completed routine on the day it Ended on", () => {
        const monthly = activity({ frequency: "monthly", placements: { p: { on: "first-working" } } });
        expect(placeActivity(monthly, "p", "2027-02-01", "2027-03-31", plain, new Set(["2027-02-01"])).map(day => day.date)).toEqual(["2027-02-02", "2027-03-01"]);
        expect(placeActivity({ ...monthly, completed: true, endDate: "2027-02-15" }, "p", "2027-02-01", "2027-03-31", plain, new Set()).map(day => day.date)).toEqual(["2027-02-01"]);
        const quarterly = activity({ frequency: "quarterly", placements: { p: { on: "day-7", month: "2" } } });
        expect(placeActivity(quarterly, "p", "2027-01-01", "2027-12-31", plain, new Set()).map(day => day.date)).toEqual(["2027-02-05", "2027-05-07", "2027-08-06", "2027-11-05"]);
    });

    it("runs activities that share a start one after the other, and carries a key day's hours past closing to the next working day", () => {
        const first = activity({ id: "one", frequency: "daily", hours: { p: "0.5" } });
        const second = activity({ id: "two", frequency: "daily", hours: { p: "0.25" } });
        const own = activity({ id: "own", frequency: "daily", hours: { p: "1" }, startTimes: { p: "12:00" } });
        const days = [first, second, own].flatMap(entry => placeActivity(entry, "p", "2026-12-21", "2026-12-21", plain, new Set()));
        expect(timeTheDays(days, [first, second, own], "09:00", plain, new Set()).map(day => [day.activityId, day.start, day.end])).toEqual([
            ["one", "09:00", "09:30"], ["two", "09:30", "09:45"], ["own", "12:00", "13:00"]
        ]);
        const long = activity({ id: "books", frequency: "monthly", hours: { p: "6" }, startTimes: { p: "14:00" } });
        const timed = timeTheDays(placeActivity(long, "p", "2027-03-01", "2027-03-31", plain, new Set()), [long], "", plain, new Set(["books"]));
        expect(timed.map(day => [day.date, day.hours, day.start, day.end])).toEqual([["2027-03-01", 3, "14:00", "17:00"], ["2027-03-02", 3, "09:00", "12:00"]]);
        const admin = activity({ id: "admin", frequency: "monthly", hours: { p: "20" } });
        const spilled = timeTheDays(placeActivity(admin, "p", "2027-03-01", "2027-03-31", plain, new Set()), [admin], "09:00", plain, new Set(["admin"]));
        expect(spilled.map(day => [day.date, day.hours])).toEqual([["2027-03-01", 8], ["2027-03-02", 8], ["2027-03-03", 4]]);
    });

    it("places a session each week on its day at the opening, by turn one person a week takes it all", () => {
        const context: PlacingContext = { openingHours: { ...newOpeningHours(), days: { ...newOpeningHours().days, sat: { open: true, from: "10:00", to: "15:00" } } }, holidays: new Set() };
        const days = placeSessions("w", { day: "sat", byTurn: true }, { maya: "2.5", oliver: "2.5" }, "2027-01-01", "2027-01-16", context, () => new Set());
        expect(days.map(day => [day.date, day.personId, day.hours, day.start, day.end])).toEqual([
            ["2027-01-02", "oliver", 5, "10:00", "15:00"], ["2027-01-09", "maya", 5, "10:00", "15:00"], ["2027-01-16", "oliver", 5, "10:00", "15:00"]
        ]);
        expect(placeSessions("w", { day: "sat", byTurn: false }, { maya: "2.5", oliver: "2.5" }, "2027-01-01", "2027-01-02", context, () => new Set()).map(day => [day.personId, day.hours])).toEqual([["maya", 2.5], ["oliver", 2.5]]);
    });

});
