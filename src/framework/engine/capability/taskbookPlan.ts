import { asObject, asText } from "../answers/Readers.ts";
import { WEEKDAYS, type WeekdayId } from "./openingHours.ts";
import { leastBreak, type BreakRule } from "../legal/BreakRules.ts";
import { breakOn, type StaffBreakValue, type TaskbookBreaksValue } from "./taskbookBreaks.ts";
import { addDays, asSlots, clock, closedDay, dayHours, daysIn, iso, keyDayIn, minutes, oneOffDates, weekdayOf, weekdayOpen, workingDay, type ActivityPlacementValue, type AtClosing, type PlacementSlot, type PlacingContext } from "./activityPlacement.ts";

export { asSlots, type AtClosing, type PlacementSlot };
import type { BusinessActivityValue, BusinessResourceSlotValue } from "./types.ts";
import { productionLanes } from "./production.ts";
import { FILL_DAYS, fillsOpening } from "./productionFill.ts";

/**
 * THE ORGANISATION PLANNER (the Taskbook Plan, version 4; owner's go 2026-12-19 15:45 UTC+2; Workbook spec, "The section: Taskbook"). The Activity card says what
 * the work is, why, who does it and how many Hrs; the Taskbook says WHEN. Its sections come in a fixed order, Daily, Weekly, Monthly, Quarterly, Annually, then
 * Events & one-time: each places its own activities in SLOTS (a day, a key day or a date; Total Hrs; Times, the parts that day; Start) and may change the work
 * that comes down from the sections before it, never the other way round (CHANGES). Each person's day fills in that order and a time already taken is not
 * taken twice. Public holidays and leave remove the work of their day; nothing moves to another day on its own, and work that is due is flagged instead.
 */

export const TASKBOOK_SECTIONS = [
    { id: "daily", label: "Daily" },
    { id: "weekly", label: "Weekly" },
    { id: "monthly", label: "Monthly" },
    { id: "quarterly", label: "Quarterly" },
    { id: "annually", label: "Annually" },
    { id: "events", label: "Events & one-time" }
] as const;

export type TaskbookSectionId = typeof TASKBOOK_SECTIONS[number]["id"];

const RANK: Record<TaskbookSectionId, number> = { daily: 0, weekly: 1, monthly: 2, quarterly: 3, annually: 4, events: 5 };

/** The section an activity is placed in: a one-off's is Events & one-time, a routine's its Frequency's (none while it has no Frequency). */
export function sectionOf(activity: Pick<BusinessActivityValue, "timing" | "frequency">): TaskbookSectionId | null {
    if (activity.timing === "one-off") {
        return "events";
    }
    return activity.timing === "routine" && activity.frequency in RANK && activity.frequency !== "events" ? activity.frequency as TaskbookSectionId : null;
}

/**
 * A PRODUCTION CARD'S UNIT AS A LANE (owner's go 2026-12-20 03:58 UTC+2, "Resources that run by themselves" s7, P4): the Taskbook places the Unit's Hrs like a
 * person's, in the Unit's own lane, so the card reads as if the Unit were in its Team with the Production section's Hrs. Only the Taskbook reads it this way:
 * the card, its costs and the founders' hours keep the Team as typed.
 */
export function withUnitLane(activity: BusinessActivityValue, resources: readonly Pick<BusinessResourceSlotValue, "id" | "machine" | "quantity">[] = []): BusinessActivityValue {
    if (!activity.production?.unitId) {
        return activity;
    }
    // (Each Unit row with Hrs of its own is a lane (production.ts, productionLanes): another kiln of the same card is "<id>#2"; a linked helper and a hand machine have none.)
    const lanes = productionLanes(activity.production, resources).filter(lane => !activity.performerIds.includes(lane.lane));
    if (lanes.length === 0) {
        return activity;
    }
    return {
        ...activity,
        performerIds: [...activity.performerIds, ...lanes.map(lane => lane.lane)],
        hours: { ...(activity.hours ?? {}), ...Object.fromEntries(lanes.map(lane => [lane.lane, lane.hours])) }
    };
}

/** Whether a section comes before another (Daily before Weekly ... before Events & one-time). */
/**
 * THE TYPICAL PLAN'S YEAR (owner, 2026-12-20: "The day and week time grid does not need to belong to any date. It is just a typical day and week. Same for the
 * monthly. Which dates of the month are important? No need to have a specific month."): the grids of Daily to Annually are drawn on this year, with no public
 * holiday, special day or leave, and never show its dates: its 1 January is a Monday, so its first week is a typical Monday to Sunday.
 */
export const TYPICAL_YEAR = 2029;

export const sectionBefore = (a: TaskbookSectionId, b: TaskbookSectionId): boolean => RANK[a] < RANK[b];

/**
 * A CHANGE made in a later section to work that comes down from an earlier one (or to an activity's own work on one date, in Events & one-time): which
 * activity and person, when (a weekday, a key day with its month, or a date), its new Total Hrs ("0" removes the work; more than the card's Hrs adds Hrs), its
 * own Start, or the date the work moves to. `basis` is the Hrs it replaced, so a change to the section above shows as "changed since".
 */
export interface TaskbookChange {
    id: string;
    section: Exclude<TaskbookSectionId, "daily">;
    activityId: string;
    personId: string;
    day?: WeekdayId;
    on?: string;
    month?: string;
    date?: string;
    hours: string;
    start: string;
    moveTo?: string;
    basis: number;
}

/**
 * A SESSION CHANGED ON ONE DATE (owner, 2026-12-31: both Lumen founders work the Saturday workshop, Maya usually teaching): a change in Events & one-time
 * made to a session Offering's day replaces that person's session hours that date, as a later section's change replaces any work of an earlier one ("0"
 * takes them off it: kept, marked removed, so the row can show it). On Lumen's Handmade Chelsea Saturday Maya teaches and Oliver runs the stand.
 */
export function changedSessions<T extends { date: string; activityId: string; personId: string; hours: number; start: string; end: string }>(days: readonly T[], changes: readonly TaskbookChange[]): (T & { removed?: boolean; changeId?: string })[] {
    return days.map(day => {
        const change = changes.find(entry => entry.section === "events" && entry.activityId === day.activityId && entry.personId === day.personId && entry.date === day.date);
        if (!change) {
            return day;
        }
        const hours = number(change.hours);
        return hours > 0
            ? { ...day, hours, start: change.start || day.start, end: day.start || change.start ? clock(minutes(change.start || day.start) + hours * 60) : "", changeId: change.id }
            : { ...day, hours: 0, start: "", end: "", removed: true, changeId: change.id };
    });
}

function number(text: string | undefined): number {
    const value = Number.parseFloat(text ?? "");
    return Number.isFinite(value) && value > 0 ? value : 0;
}

const weekday = (text: string): WeekdayId | undefined => WEEKDAYS.some(day => day.id === text) ? text as WeekdayId : undefined;

const isoDate = (text: string): string | undefined => /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : undefined;

/** The changes as saved. */
export function asTaskbookChanges(value: unknown): TaskbookChange[] | undefined {
    if (!Array.isArray(value)) {
        return undefined;
    }
    const out: TaskbookChange[] = [];
    for (const [index, entry] of value.entries()) {
        const row = asObject(entry);
        const section = asText(row.section);
        if (!(section in RANK) || section === "daily" || !asText(row.activityId) || !asText(row.personId)) continue;
        const change: TaskbookChange = {
            id: asText(row.id) || "change-" + index, section: section as TaskbookChange["section"], activityId: asText(row.activityId), personId: asText(row.personId),
            hours: asText(row.hours), start: asText(row.start), basis: Number(row.basis) || 0
        };
        const day = weekday(asText(row.day));
        if (day) change.day = day;
        if (asText(row.on)) change.on = asText(row.on);
        if (asText(row.month)) change.month = asText(row.month);
        const date = isoDate(asText(row.date));
        if (date) change.date = date;
        const moveTo = isoDate(asText(row.moveTo));
        if (moveTo) change.moveTo = moveTo;
        out.push(change);
    }
    return out.length ? out : undefined;
}

/**
 * ONE PERSON'S SLOTS OF AN ACTIVITY: as arranged in the Taskbook, else what is placed before anything is arranged (section 3): a Daily routine on every open
 * day with the card's Hrs, untimed; a one-off on its dates (its Hrs spread evenly over its open days, none on the person's leave), untimed; Weekly, Monthly, Quarterly and Annual routines
 * wait (none). A placing saved before the slots came (hours by weekday, a key day, hours by date) is read as slots, so nothing placed is lost.
 */
export function slotsOf(activity: BusinessActivityValue, personId: string, context: PlacingContext, away: ReadonlySet<string> = new Set()): PlacementSlot[] {
    const placement: ActivityPlacementValue | undefined = activity.placements?.[personId];
    if (placement?.slots) {
        return placement.slots;
    }
    const hours = number(activity.hours?.[personId]);
    const start = activity.startTimes?.[personId] ?? "";
    const section = sectionOf(activity);
    if (!section || !hours) {
        return [];
    }
    const text = (value: number) => String(Math.round(value * 100) / 100);
    if (section === "events") {
        // (Spread over the open days the person is there: a day of their leave takes none, R1.)
        const dates = oneOffDates(activity, hours, placement, context, away);
        return Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)).map(([date, value], index) => ({ id: "slot-" + index, date, hours: text(value), times: "1", start: placement?.dates ? start : "" }));
    }
    if (section === "daily") {
        return [{ id: "slot-0", hours: text(hours), times: "1", start }];
    }
    if (section === "weekly") {
        return WEEKDAYS.filter(day => number(placement?.days?.[day.id]) > 0).map((day, index) => ({ id: "slot-" + index, day: day.id, hours: placement!.days![day.id]!, times: "1", start }));
    }
    if (placement?.on) {
        return [{ id: "slot-0", on: placement.on, ...(placement.month ? { month: placement.month } : {}), hours: text(hours), times: "1", start }];
    }
    return [];
}

/** Hrs placed by a person's slots against the card's (section 3's "Placed 4.50 of 5 Hrs"): one occurrence's worth (a day, a week, a key day, all the dates). */
export function placedHours(slots: readonly PlacementSlot[]): number {
    return slots.reduce((sum, slot) => sum + number(slot.hours), 0);
}

/** One block of work on a person's day. */
export interface PlanBlock {
    date: string;
    activityId: string;
    personId: string;
    section: TaskbookSectionId;
    slotId: string;
    /** The Hrs of this part. */
    hours: number;
    /** "HH:MM"; "" for work that stands untimed (placed before anything is arranged). */
    start: string;
    end: string;
    /** Not worked: the person's leave, or a public holiday or a closed day. */
    skipped?: "leave" | "holiday";
    /** Due work (Monthly and later, and one-offs) that falls on leave or a closed day: flagged, never moved (section 5). */
    due?: boolean;
    /** Past closing time and not yet decided (start earlier, split, drop or move): highlighted. */
    pastClosing?: boolean;
    /** A Unit's run that cannot start when it was placed: another card holds the Unit then (P4). */
    clash?: boolean;
    /** Hrs past closing dropped ("1 Hr not placed"). */
    notPlaced?: number;
    /** On a weekday the Opening Hours keep closed. */
    outside?: boolean;
    /** The change that set it, and whether the section above changed since. */
    changeId?: string;
    changedSince?: boolean;
    /** Hrs added by a change over the card's (costed: section 7). */
    added?: number;
    /** Removed by a change (kept so the row can show it). */
    removed?: boolean;
    /** A staff break (section 6): not work. */
    isBreak?: boolean;
    /** Paid break (inside the paid hours) or unpaid (it makes the day longer). */
    paid?: boolean;
}

/** The date a key day falls on in a month: a working-day key day (First or Last working day) on a working day, every other key day on its own date (section 5:
 *  a fixed key day on a holiday is not moved). */
export function keyDayDate(on: string, year: number, month: number, context: PlacingContext): string {
    // (Asked for every day of a month by each slot: worked out once a month for each context.)
    let known = KEY_DAYS.get(context);
    if (!known) {
        known = new Map();
        KEY_DAYS.set(context, known);
    }
    const key = on + "|" + year + "|" + month;
    let date = known.get(key);
    if (date === undefined) {
        date = keyDayDateOf(on, year, month, context);
        known.set(key, date);
    }
    return date;
}

const KEY_DAYS = new WeakMap<PlacingContext, Map<string, string>>();

function keyDayDateOf(on: string, year: number, month: number, context: PlacingContext): string {
    if (on === "first-working" || on === "last-working") {
        return keyDayIn(on, year, month, context);
    }
    if (on === "last-day") {
        return iso(year, month, daysIn(year, month));
    }
    const day = /^day-(\d+)$/.exec(on);
    if (day) {
        return iso(year, month, Math.min(daysIn(year, month), Number(day[1])));
    }
    const nth = /^(1|2|3|4|last)-(mon|tue|wed|thu|fri|sat|sun)$/.exec(on);
    if (!nth) {
        return "";
    }
    const matching = Array.from({ length: daysIn(year, month) }, (_, index) => iso(year, month, index + 1)).filter(date => weekdayOf(date) === nth[2]);
    return nth[1] === "last" ? matching[matching.length - 1] : matching[Number(nth[1]) - 1] ?? "";
}

/** Whether a routine of a section comes in a month: every month, the slot's month of each quarter, or the slot's month of the year. */
function comesIn(section: TaskbookSectionId, slotMonth: string | undefined, month: number, fallback: number): boolean {
    if (section === "monthly") return true;
    const chosen = Number(slotMonth) || fallback;
    if (section === "quarterly") return (month - 1) % 3 === Math.min(3, chosen) - 1;
    return month === chosen;
}

/** Whether a date is inside an activity's run: a routine from its Start date (to its End date when it Ends, or its Ended on date when Completed); a one-off on its own dates. */
function running(activity: BusinessActivityValue, date: string): boolean {
    if (!activity.startDate || date < activity.startDate) {
        return activity.timing === "one-off";
    }
    return !((activity.completed || activity.endsOn) && activity.endDate && date > activity.endDate);
}

/** The raw blocks of one slot on one date, before the day is fitted (one a part: Times parts of equal Hrs). */
function slotBlocksOn(activity: BusinessActivityValue, personId: string, section: TaskbookSectionId, slot: PlacementSlot, date: string, context: PlacingContext): PlanBlock[] {
    const hours = number(slot.hours);
    if (!hours) {
        return [];
    }
    let comes = false;
    if (section === "daily") {
        comes = weekdayOpen(weekdayOf(date), context.openingHours) || !!context.openingHours?.special.some(row => row.date === date && !row.closed);
    } else if (section === "weekly") {
        comes = slot.day === weekdayOf(date);
    } else if (section === "events") {
        comes = slot.date === date;
    } else if (slot.on) {
        const year = Number(date.slice(0, 4));
        const month = Number(date.slice(5, 7));
        const fallback = section === "annually" ? Number(activity.startDate.slice(5, 7)) || 1 : 1;
        comes = comesIn(section, slot.month, month, fallback) && keyDayDate(slot.on, year, month, context) === date;
    }
    if (!comes || (section !== "events" && !running(activity, date))) {
        return [];
    }
    const times = Math.max(1, Math.min(24, Math.round(number(slot.times)) || 1));
    const part = hours / times;
    return Array.from({ length: times }, () => ({ date, activityId: activity.id, personId, section, slotId: slot.id, hours: part, start: slot.start, end: "" }));
}

/** Whether a change applies to a date. */
function changeOn(change: TaskbookChange, date: string, context: PlacingContext): boolean {
    if (change.date) return change.date === date;
    if (change.day) return weekdayOf(date) === change.day;
    if (change.on) {
        const year = Number(date.slice(0, 4));
        const month = Number(date.slice(5, 7));
        if (change.section !== "monthly" && !comesIn(change.section, change.month, month, 1)) return false;
        return keyDayDate(change.on, year, month, context) === date;
    }
    return false;
}

/** What the plan of one person needs: their activities in the cards' order, the changes, the working days, their leave, and whether opening hours bind them. */
export interface PersonPlanInput {
    personId: string;
    activities: readonly BusinessActivityValue[];
    changes: readonly TaskbookChange[];
    context: PlacingContext;
    away: ReadonlySet<string>;
    /** A partner works at their own place: opening hours don't limit them (section 4). */
    partner?: boolean;
    /** A Production card's Unit: it runs any time of the day, as a partner does, and a run another card pushes later is flagged (P4). */
    unit?: boolean;
    /** The person's Usual Start ("" none): where an arranged slot with no Start begins. */
    usualStart?: string;
    /** A staff member's break rule (section 6; legal/BreakRules.ts), or none: a founder's day has no law break. */
    breaks?: BreakRule | null;
    /** The Taskbook's break, where it is taken (taskbookBreaks.ts): everyone's at the same time; it holds the law's meal break. */
    sharedBreak?: TaskbookBreaksValue;
    /** A Staff card's own length and pay for the shared break. */
    staffBreak?: StaffBreakValue;
    /** The times already taken by the person's sessions, by date (a session runs at its own hours: the work is laid around it). */
    busy?: ReadonlyMap<string, readonly { start: string; end: string }[]>;
}

/** An interval of a day in minutes. */
interface Span {
    from: number;
    to: number;
}

const DAY_END = 24 * 60;

/** The first free minute at or after `at`, and how long it stays free. */
function freeFrom(at: number, taken: readonly Span[]): { at: number; room: number } {
    let time = at;
    for (let moved = true; moved;) {
        moved = false;
        for (const span of taken) {
            if (time >= span.from && time < span.to) {
                time = span.to;
                moved = true;
            }
        }
    }
    const next = taken.filter(span => span.from >= time).reduce((least, span) => Math.min(least, span.from), DAY_END);
    return { at: time, room: Math.max(0, next - time) };
}

/** Lays `duration` minutes from `at` into the free time, split around what is taken (section 4). */
function lay(at: number, duration: number, taken: readonly Span[]): Span[] {
    const pieces: Span[] = [];
    let time = at;
    let rest = duration;
    for (let guard = 0; rest > 0.01 && guard < 50; guard++) {
        const free = freeFrom(time, taken);
        if (free.at >= DAY_END) break;
        const take = Math.min(rest, free.room);
        if (take > 0) pieces.push({ from: free.at, to: free.at + take });
        rest -= take;
        time = free.at + take;
    }
    return pieces;
}

/**
 * ONE PERSON'S PLAN between two dates, both included (sections 2 to 6): each day's blocks in the section order, each fitted after the time already taken.
 * Daily work and dated work placed before anything is arranged stand untimed; work on leave or a closed day is kept as Skipped (due work flagged); the Hrs past
 * closing follow the slot's choice. Changes made in later sections replace the work of their days; a change whose basis no longer matches shows "changed since".
 */
export function planPerson(input: PersonPlanInput, from: string, to: string): PlanBlock[] {
    // (Work moved to an EARLIER date: the days are planned in order, so the day it leaves is planned first (past `to` when it lies after it), and a second
    // pass lands the moved work on its date.)
    const sources = input.changes.filter(change => change.personId === input.personId && change.date && change.moveTo && change.moveTo < change.date && change.moveTo >= from && change.moveTo <= to);
    const end = sources.reduce((last, change) => change.date! > last ? change.date! : last, to);
    const first = planDays(input, from, end, new Map());
    const plan = first.missed.size ? planDays(input, from, end, first.missed).out : first.out;
    return plan.filter(block => block.date <= to);
}

/** The days of one person's plan in order (planPerson); `early` holds work moved to a date before the day it left, and `missed` gathers it for the next pass. */
function planDays(input: PersonPlanInput, from: string, to: string, early: ReadonlyMap<string, readonly PlanBlock[]>): { out: PlanBlock[]; missed: Map<string, PlanBlock[]> } {
    const { activities, changes, context, away, partner, personId } = input;
    const ordered = TASKBOOK_SECTIONS.flatMap(section => activities
        .filter(activity => sectionOf(activity) === section.id && activity.performerIds.includes(personId))
        .map(activity => ({ activity, section: section.id, slots: slotsOf(activity, personId, context, away), arranged: !!activity.placements?.[personId]?.slots || hasLegacyPlacing(activity, personId),
            // (Production fills the opening hours (productionFill.ts): laid last, in the time the day leaves; a partner and a Unit's lane are not bound by them.)
            fill: !partner && !input.unit && fillsOpening(activity) })));
    const mine = changes.filter(change => change.personId === personId);
    const spill = new Map<string, PlanBlock[]>([...early].map(([day, blocks]) => [day, [...blocks]]));
    const missed = new Map<string, PlanBlock[]>();
    const out: PlanBlock[] = [];
    for (let date = from, guard = 0; date <= to && guard < 4000; date = addDays(date, 1), guard++) {
        // (Where this day's blocks begin in `out`: every block laid below is the day's own, so a look at the day reads from here, never the whole plan
        // again -- read from the start, a plan of three years read its earlier days at every day (app speed, 2027-01-01; Research 12, s4).)
        const today = out.length;
        // (Work moved on to a later date waits for it; to a date already planned, it is kept for the second pass; before `from`, it is outside the plan.)
        const moveTo = (day: string, block: PlanBlock) => {
            const into = day > date ? spill : day >= from && !early.has(day) ? missed : undefined;
            if (into) (into.get(day) ?? into.set(day, []).get(day)!).push(block);
        };
        const closed = !workingDay(date, context);
        const holiday = closedDay(date, context);
        const onLeave = away.has(date);
        const { from: opening, to: closing } = dayHours(date, context.openingHours);
        let raw: (PlanBlock & { untimed: boolean })[] = [];
        for (const entry of ordered) {
            if (entry.fill) continue;
            for (const slot of entry.slots) {
                raw.push(...slotBlocksOn(entry.activity, personId, entry.section, slot, date, context).map(block => ({ ...block, untimed: !entry.arranged && entry.section !== "weekly" })));
            }
        }
        // (The changes of this day, in the section order: each replaces the work of its activity that day.)
        const changedFill = new Set<string>();
        for (const change of [...mine].sort((a, b) => RANK[a.section] - RANK[b.section])) {
            if (!changeOn(change, date, context)) continue;
            const target = ordered.find(entry => entry.activity.id === change.activityId);
            if (!target || !sectionBefore(target.section, change.section) && !(target.section === "events" && change.section === "events")) continue;
            // (A change holds only while its activity runs: before a routine's Start date it lays none of its work (a reported fault, 2026-12-27: Lumen's
            // weaving stood on 4 March 2025, six days before it starts, from the first Tuesday's bookkeeping change).)
            if (!running(target.activity, date)) continue;
            const own = raw.filter(block => block.activityId === change.activityId);
            const before = own.reduce((sum, block) => sum + block.hours, 0);
            raw = raw.filter(block => block.activityId !== change.activityId);
            // (A change to a filling card sets its Hrs that day: the day's free time is no longer filled with it.)
            if (target.fill) changedFill.add(change.activityId);
            const hours = change.hours === "" ? before : number(change.hours);
            const stale = !target.fill && Math.abs(before - change.basis) > 0.005;
            if (!hours) {
                out.push({ date, activityId: change.activityId, personId, section: target.section, slotId: change.id, hours: 0, start: "", end: "", removed: true, changeId: change.id, ...(stale ? { changedSince: true } : {}) });
                continue;
            }
            const block: PlanBlock & { untimed: boolean } = {
                date, activityId: change.activityId, personId, section: target.section, slotId: change.id, hours, start: change.start || own[0]?.start || "", end: "", changeId: change.id,
                untimed: !change.start && (own[0]?.untimed ?? true),
                ...(stale ? { changedSince: true } : {}),
                ...(hours > before + 0.005 ? { added: hours - before } : {})
            };
            if (change.moveTo && change.moveTo !== date) {
                moveTo(change.moveTo, { ...block, date: change.moveTo });
                out.push({ ...block, hours: 0, removed: true, start: "", end: "" });
                continue;
            }
            raw.push(block);
        }
        raw.push(...(spill.get(date) ?? []).map(block => ({ ...block, untimed: !block.start })));
        spill.delete(date);
        // (Leave and closed days remove the work; due work is flagged.)
        const due = (section: TaskbookSectionId) => section !== "daily" && section !== "weekly";
        if (onLeave || holiday || (closed && !partner)) {
            for (const block of raw) {
                const skipped = holiday || closed ? "holiday" as const : "leave" as const;
                out.push({ ...stripUntimed(block), start: "", end: "", skipped, ...(due(block.section) ? { due: true } : {}), ...(closed && !holiday && block.section === "weekly" ? { outside: true } : {}) });
            }
            continue;
        }
        // (The day is fitted: untimed work stands in the strip; timed work in the section order, each part after the time taken.)
        const taken: Span[] = (input.busy?.get(date) ?? []).filter(span => span.start && span.end).map(span => ({ from: minutes(span.start), to: minutes(span.end) }));
        const openMin = minutes(opening);
        const closeMin = partner ? DAY_END : minutes(closing);
        const fills = FILL_DAYS.includes(weekdayOf(date)) ? ordered.filter(entry => entry.fill && running(entry.activity, date) && !changedFill.has(entry.activity.id)) : [];
        const timedHours = raw.filter(block => !block.untimed).reduce((sum, block) => sum + block.hours, 0) + (fills.length ? 1 : 0);
        const hoursOfDay = fills.length ? Math.max(0, closeMin - openMin) / 60 : raw.reduce((sum, block) => sum + block.hours, 0);
        const breaks = timedHours > 0 ? breaksOf(input, hoursOfDay, minutes(input.usualStart || opening), date, taken) : { shared: null, blocks: [] };
        for (const breakBlock of [...(breaks.shared ? [breaks.shared] : []), ...breaks.blocks]) {
            taken.push({ from: minutes(breakBlock.start), to: minutes(breakBlock.end) });
        }
        out.push(...breaks.blocks);
        // (Work with no Start of its own begins at the person's Usual Start; on a day the place opens later than its usual hours (a short Saturday), a Usual Start
        // kept with the usual opening moves with it, so the day's first work is not laid before the door opens.)
        const usual = minutes(input.usualStart || opening);
        const usualOpening = minutes(context.openingHours?.from || opening);
        const dayStart = usual >= usualOpening ? Math.max(usual, openMin) : usual;
        const partsSeen = new Map<string, number>();
        for (const block of raw) {
            if (block.untimed) {
                out.push({ ...stripUntimed(block), start: "", end: "" });
                continue;
            }
            const key = block.activityId + "|" + block.slotId;
            const index = partsSeen.get(key) ?? 0;
            partsSeen.set(key, index + 1);
            const siblings = raw.filter(other => other.activityId === block.activityId && other.slotId === block.slotId).length;
            const first = block.start ? minutes(block.start) : dayStart;
            // (Times: the parts spread over the rest of the day from the first part's Start.)
            const step = siblings > 1 ? Math.max(0, (closeMin - first) / siblings) : 0;
            const want = first + index * step;
            const duration = block.hours * 60;
            const slot = ordered.find(entry => entry.activity.id === block.activityId)?.slots.find(entry => entry.id === block.slotId);
            let pieces = lay(want, duration, taken);
            // (A Unit runs one job at a time: a run that cannot start when placed clashes with another card's; one that does not fit the day is not placed.)
            const clash = !!input.unit && (pieces.length === 0 || pieces[0].from > want + 0.01);
            const late = pieces.some(piece => piece.to > closeMin + 0.01);
            const choice = slot?.atClosing ?? "";
            if (late && !partner) {
                if (choice === "earlier") {
                    for (let at = Math.floor((closeMin - duration) / 15) * 15; at >= openMin; at -= 15) {
                        const tried = lay(at, duration, taken);
                        if (tried.every(piece => piece.to <= closeMin + 0.01)) {
                            pieces = tried;
                            break;
                        }
                    }
                } else if (choice === "drop" || choice === "move") {
                    const kept = pieces.map(piece => ({ from: piece.from, to: Math.min(piece.to, closeMin) })).filter(piece => piece.to > piece.from);
                    const over = (duration - kept.reduce((sum, piece) => sum + piece.to - piece.from, 0)) / 60;
                    pieces = kept;
                    if (choice === "move" && slot?.moveTo && over > 0.005) {
                        moveTo(slot.moveTo, { ...block, date: slot.moveTo, hours: over, start: "", slotId: block.slotId + ":moved" });
                    } else if (over > 0.005) {
                        out.push({ ...stripUntimed(block), hours: 0, start: "", end: "", notPlaced: over });
                    }
                }
            }
            for (const piece of pieces) {
                taken.push(piece);
                out.push({
                    ...stripUntimed(block), hours: Math.round((piece.to - piece.from) / 60 * 10000) / 10000, start: clock(piece.from), end: clock(piece.to),
                    ...(!partner && piece.to > closeMin + 0.01 && choice !== "split" ? { pastClosing: true } : {}),
                    ...(!partner && piece.to > closeMin + 0.01 && choice === "split" ? { outside: true } : {}),
                    ...(!partner && piece.from < openMin - 0.01 ? { outside: true } : {}),
                    ...(clash ? { clash: true } : {})
                });
            }
            const laid = pieces.reduce((sum, piece) => sum + piece.to - piece.from, 0);
            if (input.unit && laid < duration - 0.01) {
                out.push({ ...stripUntimed(block), hours: 0, start: "", end: "", notPlaced: (duration - laid) / 60, ...(clash ? { clash: true } : {}) });
            }
        }
        // (PRODUCTION FILLS THE REST (productionFill.ts): the free time between opening and closing, after every other work and the break, shared equally by
        // the person's filling cards running that day.)
        if (fills.length) {
            let free = 0;
            for (let at = openMin; at < closeMin;) {
                const gap = freeFrom(at, taken);
                if (gap.at >= closeMin) break;
                free += Math.min(gap.room, closeMin - gap.at);
                at = gap.at + Math.max(1, Math.min(gap.room, closeMin - gap.at));
            }
            const share = free / fills.length;
            for (const entry of fills) {
                if (share < 1) break;
                for (const piece of lay(openMin, share, taken)) {
                    taken.push(piece);
                    if (piece.to - piece.from < 1) continue;
                    out.push({ date, activityId: entry.activity.id, personId, section: "weekly", slotId: "fill-" + weekdayOf(date), hours: Math.round((piece.to - piece.from) / 60 * 10000) / 10000, start: clock(piece.from), end: clock(piece.to) });
                }
            }
        }
        // (The shared break stands on a day whose work goes on after it: a morning's work alone takes none.)
        const sharedEnd = breaks.shared ? minutes(breaks.shared.end) - 0.01 : 0;
        if (breaks.shared && out.slice(today).some(block => block.date === date && !block.isBreak && block.start && minutes(block.start) >= sharedEnd)) {
            out.push(breaks.shared);
        }
    }
    return { out, missed };
}

function stripUntimed(block: PlanBlock & { untimed?: boolean }): PlanBlock {
    const { untimed: _untimed, ...rest } = block;
    return rest;
}

/** Whether a person's placing of an activity was arranged before the slots came (hours by weekday, a key day, dates). */
function hasLegacyPlacing(activity: BusinessActivityValue, personId: string): boolean {
    const placement = activity.placements?.[personId];
    return !!placement && !!(placement.days || placement.on || placement.dates);
}

/**
 * A PERSON'S BREAKS ON A DAY (section 6; the Taskbook's break, taskbookBreaks.ts): the shared break at its From, as long as the longest of its own length, the
 * Staff card's and the law's least for the day's Hrs (Research 27 s5: "it can go up, never lower"); without one, a member of staff's meal break is laid in the
 * middle of the day, as long as the law's least. The law's short rests and a further meal on a long day are laid by the app, each near its hour.
 */
function breaksOf(input: PersonPlanInput, dayHours: number, dayStart: number, date: string, taken: readonly Span[]): { shared: PlanBlock | null; blocks: PlanBlock[] } {
    const { personId } = input;
    const rule = input.breaks ?? null;
    const block = (slotId: string, at: number, length: number, paid: boolean): PlanBlock => ({ date, activityId: "", personId, section: "daily", slotId, hours: length / 60, start: clock(at), end: clock(at + length), isBreak: true, paid });
    const least = leastBreak(rule, dayHours);
    const times = input.sharedBreak ? breakOn(input.sharedBreak, date) : null;
    let shared: PlanBlock | null = null;
    const blocks: PlanBlock[] = [];
    const held: Span[] = [...taken];
    if (times) {
        const own = minutes(times.to) - minutes(times.from);
        const length = Math.max(own, Number(input.staffBreak?.minutes) || 0, least);
        shared = block("break", minutes(times.from), length, !!input.staffBreak?.paid);
        held.push({ from: minutes(times.from), to: minutes(times.from) + length });
    } else if (least > 0) {
        const at = dayStart + Math.round(dayHours * 60 / 2 / 15) * 15;
        blocks.push(block("break", at, least, !!input.staffBreak?.paid));
        held.push({ from: at, to: at + least });
    }
    for (const [index, rest] of (rule?.rests ?? []).entries()) {
        if (dayHours > rest.after + 0.005) {
            const at = freeFrom(dayStart + Math.round(Math.ceil(rest.after) * 60 / 15) * 15, held).at;
            blocks.push(block("rest-" + index, at, rest.minutes, rest.paid));
            held.push({ from: at, to: at + rest.minutes });
        }
    }
    for (const [index, meal] of (rule?.more ?? []).entries()) {
        if (dayHours > meal.after + 0.005) {
            const at = freeFrom(dayStart + Math.round(dayHours * 60 * 3 / 4 / 15) * 15, held).at;
            blocks.push(block("meal-" + index, at, meal.minutes, false));
            held.push({ from: at, to: at + meal.minutes });
        }
    }
    return { shared, blocks };
}

/** A section's rows as "Pack and send orders: 02:24 Hrs" (the section head's tip, an activity row and the planner's warnings): hours and minutes, the app's time style. */
export function hrsText(hours: number): string {
    // (The app's time style, hours and minutes: "02:24 Hrs", "01:00 Hr"; owner, 2026-12-20: "no decimals for the time. Like 00:00", and 2026-12-21: "it should
    // follow the app's time style".)
    const total = Math.max(0, Math.round(hours * 60));
    return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0") + (total === 60 ? " Hr" : " Hrs");
}

/** Lowering a row's Total Hrs (section 3): the row keeps the new Hrs and a row directly below takes the Hrs taken off, its other cells empty. */
export function lowerSlot(slots: readonly PlacementSlot[], slotId: string, hours: string, newId: string): PlacementSlot[] {
    const at = slots.findIndex(slot => slot.id === slotId);
    if (at < 0) {
        return [...slots];
    }
    const before = number(slots[at].hours);
    const after = number(hours);
    const next = slots.map(slot => slot.id === slotId ? { ...slot, hours } : slot);
    if (after > 0 && after < before - 0.005) {
        const rest = Math.round((before - after) * 100) / 100;
        next.splice(at + 1, 0, { id: newId, hours: String(rest), times: "1", start: "" });
    }
    return next;
}

/** The Hrs a section may still place for a person (the cap, section 3): the card's Hrs less those placed in the other rows. */
export function hoursLeft(cardHours: number, slots: readonly PlacementSlot[], exceptId?: string): number {
    return Math.max(0, cardHours - slots.filter(slot => slot.id !== exceptId).reduce((sum, slot) => sum + number(slot.hours), 0));
}
