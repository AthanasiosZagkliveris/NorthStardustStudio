import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import type { PlacingContext } from "./activityPlacement.ts";
import { newOpeningHours } from "./openingHours.ts";
import { breakRuleOf, leastBreak } from "../legal/BreakRules.ts";
import { breakLimitsOf, newBreaks } from "./taskbookBreaks.ts";
import { changedSessions, keyDayDate, lowerSlot, planPerson, slotsOf, withUnitLane, type PersonPlanInput, type PlacementSlot, type TaskbookChange } from "./taskbookPlan.ts";
import type { BusinessActivityValue } from "./types.ts";

/* THE ORGANISATION PLANNER (the Taskbook Plan v4): defaults by section, slots and Times, the time taken not taken twice, closing time, leave and holidays,
   changes from later sections, breaks. 1 March 2027 is a Monday. */

const base = asBusinessCapabilityValue({}).offering.activities[0];
const activity = (id: string, patch: Partial<BusinessActivityValue>): BusinessActivityValue => ({ ...base, id, name: id, performerIds: ["p"], timing: "routine", frequency: "weekly", startDate: "2027-01-01", endDate: "", completed: false, hours: { p: "2" }, ...patch });
const slots = (list: PlacementSlot[]) => ({ placements: { p: { slots: list } } });
const context: PlacingContext = { openingHours: newOpeningHours(), holidays: new Set(["2027-03-17"]) };
const plan = (activities: BusinessActivityValue[], extra: Partial<PersonPlanInput> = {}, from = "2027-03-01", to = from) =>
    planPerson({ personId: "p", activities, changes: [], context, away: new Set(), ...extra }, from, to);
const brief = (blocks: ReturnType<typeof plan>) => blocks.map(block => [block.activityId, block.start, block.end].join(" "));

describe("the organisation planner", () => {

    it("stands Daily work on every open day untimed, and keeps Weekly work waiting until arranged", () => {
        const daily = activity("emails", { frequency: "daily", hours: { p: "1" } });
        const weekly = activity("pack", { frequency: "weekly" });
        expect(plan([daily, weekly], {}, "2027-03-01", "2027-03-07").map(block => block.date + " " + block.activityId + " " + block.start))
            .toEqual(["2027-03-01 emails ", "2027-03-02 emails ", "2027-03-03 emails ", "2027-03-04 emails ", "2027-03-05 emails "]);
    });

    it("reads a placing saved before the slots as slots, timed", () => {
        const weekly = activity("pack", { placements: { p: { days: { mon: "0.5", fri: "1" } } }, startTimes: { p: "11:00" } });
        expect(slotsOf(weekly, "p", context).map(slot => slot.day + " " + slot.hours + " " + slot.start)).toEqual(["mon 0.5 11:00", "fri 1 11:00"]);
        expect(brief(plan([weekly]))).toEqual(["pack 11:00 11:30"]);
    });

    it("splits a row's Hrs into its Times, spread over the day from its Start", () => {
        const weekly = activity("calls", slots([{ id: "s", day: "mon", hours: "2", times: "2", start: "09:00" }]));
        expect(brief(plan([weekly]))).toEqual(["calls 09:00 10:00", "calls 13:00 14:00"]);
    });

    it("never takes a time twice: the next work starts when the earlier ends, and splits around what is taken", () => {
        const first = activity("standup", { frequency: "daily", hours: { p: "1" }, ...slots([{ id: "d", hours: "1", times: "1", start: "10:00" }]) });
        const second = activity("design", slots([{ id: "w", day: "mon", hours: "2", times: "1", start: "09:00" }]));
        expect(brief(plan([second, first]))).toEqual(["standup 10:00 11:00", "design 09:00 10:00", "design 11:00 12:00"]);
    });

    it("follows the row's choice at closing time", () => {
        const late = (atClosing: PlacementSlot["atClosing"]) => activity("release", slots([{ id: "r", day: "mon", hours: "2", times: "1", start: "16:00", atClosing, ...(atClosing === "move" ? { moveTo: "2027-03-02" } : {}) }]));
        expect(plan([late("")]).map(block => block.end + (block.pastClosing ? " past" : ""))).toEqual(["18:00 past"]);
        expect(brief(plan([late("earlier")]))).toEqual(["release 15:00 17:00"]);
        expect(plan([late("drop")]).map(block => block.notPlaced ?? block.end)).toEqual([1, "17:00"]);
        expect(plan([late("move")], {}, "2027-03-01", "2027-03-02").map(block => block.date + " " + block.hours)).toEqual(["2027-03-01 1", "2027-03-02 1"]);
    });

    it("lays no work of a change before its activity starts", () => {
        const weaving = activity("weave", { startDate: "2027-03-10", ...slots([{ id: "w", day: "tue", hours: "6", times: "1", start: "09:00" }]) });
        const books: TaskbookChange = { id: "books", section: "monthly", activityId: "weave", personId: "p", on: "1-tue", hours: "3", start: "", basis: 6 };
        // (2 March 2027 is the first Tuesday, before the weaving starts; 6 April is the first Tuesday after it.)
        expect(plan([weaving], { changes: [books] }, "2027-03-01", "2027-03-07")).toEqual([]);
        expect(plan([weaving], { changes: [books] }, "2027-04-05", "2027-04-07").map(block => block.date + " " + block.hours)).toEqual(["2027-04-06 3"]);
    });

    it("removes the work of a holiday and of leave, moves nothing, and flags due work", () => {
        const monthly = activity("payroll", { frequency: "monthly", ...slots([{ id: "m", on: "day-17", hours: "2", times: "1", start: "10:00" }]) });
        // (17 March 2027 is a public holiday here: Day 17 is not moved, it is flagged.)
        expect(keyDayDate("day-17", 2027, 3, context)).toBe("2027-03-17");
        expect(plan([monthly], {}, "2027-03-01", "2027-03-31").map(block => block.date + " " + block.skipped + " " + block.due)).toEqual(["2027-03-17 holiday true"]);
        const weekly = activity("pack", slots([{ id: "w", day: "mon", hours: "1", times: "1", start: "09:00" }]));
        expect(plan([weekly], { away: new Set(["2027-03-01"]) }).map(block => block.skipped + " " + block.due)).toEqual(["leave undefined"]);
    });

    it("lets a later section change earlier work, never the other way round, and says when the work above changed since", () => {
        const daily = activity("shop", { frequency: "daily", hours: { p: "4" }, ...slots([{ id: "d", hours: "4", times: "1", start: "09:00" }]) });
        const change = (patch: Partial<TaskbookChange>): TaskbookChange => ({ id: "c", section: "weekly", activityId: "shop", personId: "p", day: "mon", hours: "2", start: "", basis: 4, ...patch });
        expect(brief(plan([daily], { changes: [change({})] }))).toEqual(["shop 09:00 11:00"]);
        expect(plan([daily], { changes: [change({ hours: "0" })] }).map(block => block.removed)).toEqual([true]);
        expect(plan([daily], { changes: [change({ basis: 3 })] })[0].changedSince).toBe(true);
        // (A one-time change on a date adds Hrs: the added Hrs are costed.)
        expect(plan([daily], { changes: [change({ section: "events", day: undefined, date: "2027-03-01", hours: "6" })] })[0].added).toBe(2);
        // (A Weekly routine can't be changed from Daily, nor a Monthly one from Weekly.)
        const monthly = activity("books", { frequency: "monthly", ...slots([{ id: "m", on: "first-working", hours: "3", times: "1", start: "10:00" }]) });
        expect(plan([monthly], { changes: [change({ activityId: "books", hours: "0" })] }).map(block => block.removed ?? false)).toEqual([false]);
    });

    it("moves a change's work to its new date, earlier or later, also when the day it leaves lies past the plan's last day", () => {
        const count = activity("count", slots([{ id: "c", day: "fri", hours: "1", times: "1", start: "14:00" }]));
        const move = (moveTo: string): TaskbookChange => ({ id: "m", section: "events", activityId: "count", personId: "p", date: "2027-03-05", hours: "", start: "", moveTo, basis: 1 });
        const landed = (blocks: ReturnType<typeof plan>) => blocks.filter(block => !block.removed).map(block => block.date + " " + block.hours);
        // (Earlier: Wednesday 3 March, in a week's plan and in a plan of that day alone; later: Monday 8 March.)
        expect(landed(plan([count], { changes: [move("2027-03-03")] }, "2027-03-01", "2027-03-07"))).toEqual(["2027-03-03 1"]);
        expect(landed(plan([count], { changes: [move("2027-03-03")] }, "2027-03-03", "2027-03-03"))).toEqual(["2027-03-03 1"]);
        expect(landed(plan([count], { changes: [move("2027-03-08")] }, "2027-03-01", "2027-03-08"))).toEqual(["2027-03-08 1"]);
    });

    it("gives staff the country's breaks inside the working day", () => {
        const long = activity("make", slots([{ id: "w", day: "mon", hours: "7", times: "1", start: "09:00" }]));
        const blocks = plan([long], { breaks: breakRuleOf("GB") });
        expect(blocks.filter(block => block.isBreak).map(block => block.start + " " + block.end)).toEqual(["12:30 12:50"]);
        expect(blocks.filter(block => !block.isBreak).map(block => block.start + " " + block.end)).toEqual(["09:00 12:30", "12:50 16:20"]);
        expect(breakRuleOf("US")?.meal).toEqual([]);
    });

    it("lays the Taskbook's break for everyone at its time, at least the law's length for a member of staff, and none on a day whose work ends before it (2026-12-27)", () => {
        const breaks = { ...newBreaks(), on: true, from: "13:30", to: "14:00" };
        const day = activity("make", slots([{ id: "w", day: "mon", hours: "7.5", times: "1", start: "09:00" }]));
        const morning = activity("make", slots([{ id: "w", day: "mon", hours: "3", times: "1", start: "09:00" }]));
        const breaksOf = (blocks: ReturnType<typeof plan>) => blocks.filter(block => block.isBreak).map(block => block.slotId + " " + block.start + " " + block.end + (block.paid ? " paid" : ""));
        // (A founder: the break alone, the work split around it; a morning's work takes none.)
        expect(brief(plan([day], { sharedBreak: breaks })).filter(line => line.startsWith("make"))).toEqual(["make 09:00 13:30", "make 14:00 17:00"]);
        expect(breaksOf(plan([morning], { sharedBreak: breaks }))).toEqual([]);
        // (Ireland's staff: 30 minutes past 6 Hrs, not 15 + 15; a longer break typed for the Staff card holds, and its Paid tick.)
        expect(breaksOf(plan([day], { sharedBreak: { ...breaks, to: "13:45" }, breaks: breakRuleOf("IE") }))).toEqual(["break 13:30 14:00"]);
        expect(breaksOf(plan([day], { sharedBreak: breaks, breaks: breakRuleOf("IE"), staffBreak: { minutes: "45", paid: true } }))).toEqual(["break 13:30 14:15 paid"]);
        // (New Zealand: the meal is the shared break; the paid rests stay, each near its hour.)
        expect(breaksOf(plan([day], { sharedBreak: breaks, breaks: breakRuleOf("NZ") }))).toEqual(["rest-0 11:00 11:10 paid", "rest-1 15:00 15:10 paid", "break 13:30 14:00"]);
        // (A weekday's own times.)
        expect(breaksOf(plan([day], { sharedBreak: { ...breaks, days: { ...breaks.days, mon: { from: "12:00", to: "12:30" } } } }))).toEqual(["break 12:00 12:30"]);
    });

    it("reads the law's break for each place and its least length for the day's Hrs (Research 27 s5)", () => {
        expect(leastBreak(breakRuleOf("GB"), 6)).toBe(0);
        expect(leastBreak(breakRuleOf("GB"), 6.5)).toBe(20);
        expect(leastBreak(breakRuleOf("IE"), 5)).toBe(15);
        expect(leastBreak(breakRuleOf("CA", "Newfoundland and Labrador"), 8)).toBe(60);
        expect(leastBreak(breakRuleOf("US", "New York"), 7)).toBe(30);
        expect(leastBreak(breakRuleOf("US", "Texas"), 9)).toBe(0);
        expect(breakRuleOf("CA", "Nunavut")?.meal).toEqual([]);
        expect(breakLimitsOf(breakRuleOf("CA", "Ontario"), ["09:00", "10:00"])).toEqual({ earliest: "", latest: "14:00" });
        expect(breakLimitsOf(breakRuleOf("US", "Washington"), ["09:00"])).toEqual({ earliest: "11:00", latest: "14:00" });
    });

    it("puts the Hrs taken off a row in a row directly below", () => {
        const rows: PlacementSlot[] = [{ id: "a", day: "mon", hours: "3", times: "1", start: "" }, { id: "b", day: "tue", hours: "1", times: "1", start: "" }];
        expect(lowerSlot(rows, "a", "2", "n").map(slot => slot.id + " " + slot.hours)).toEqual(["a 2", "n 1", "b 1"]);
    });

    it("places a Production card's Unit in its own lane with the section's Hrs, any time of day, and flags a run another card pushes (P4, 2026-12-20)", () => {
        const production = { unitId: "printer", hours: "6", rateUnits: "1", rateHours: "4", inputs: [] };
        const shades = withUnitLane(activity("shades", { category: "production", performerIds: [], hours: {}, production, placements: { printer: { slots: [{ id: "s", day: "mon", hours: "6", times: "1", start: "20:00" }] } } }));
        const vases = withUnitLane(activity("vases", { category: "production", performerIds: [], hours: {}, production: { ...production, hours: "2" }, placements: { printer: { slots: [{ id: "s", day: "mon", hours: "2", times: "1", start: "21:00" }] } } }));
        expect([shades.performerIds, shades.hours]).toEqual([["printer"], { printer: "6" }]);
        const blocks = planPerson({ personId: "printer", activities: [shades, vases], changes: [], context, away: new Set(), partner: true, unit: true }, "2027-03-01", "2027-03-01");
        // (The shades run 20:00 to midnight, past closing, and 2 Hrs do not fit the day; the vases wanted 21:00, when the Unit is busy: a clash, 2 Hrs not placed.)
        expect(blocks.map(block => [block.activityId, block.start, block.end, !!block.clash, block.notPlaced ?? 0].join(" "))).toEqual(["shades 20:00 23:59 false 0", "shades   false 2", "vases   true 2"]);
    });


    it("changes one person's session on one date from Events & one-time: \"0\" takes them off it, other Hrs replace theirs (owner, 2026-12-31)", () => {
        const days = [
            { date: "2027-03-06", activityId: "w", personId: "maya", hours: 5, start: "10:00", end: "15:00" },
            { date: "2027-03-06", activityId: "w", personId: "oliver", hours: 5, start: "10:00", end: "15:00" },
            { date: "2027-03-13", activityId: "w", personId: "oliver", hours: 5, start: "10:00", end: "15:00" }
        ];
        const change = (id: string, date: string, hours: string): TaskbookChange => ({ id, section: "events", activityId: "w", personId: "oliver", date, hours, start: "", basis: 5 });
        expect(changedSessions(days, [change("off", "2027-03-06", "0"), change("short", "2027-03-13", "2")]).map(day => [day.date, day.personId, day.hours, day.end, day.removed ?? false])).toEqual([
            ["2027-03-06", "maya", 5, "15:00", false], ["2027-03-06", "oliver", 0, "", true], ["2027-03-13", "oliver", 2, "12:00", false]
        ]);
    });
});
