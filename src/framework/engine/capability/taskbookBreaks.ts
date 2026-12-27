import { asObject, asText } from "../answers/Readers.ts";
import type { BreakRule } from "../legal/BreakRules.ts";
import { WEEKDAYS, type WeekdayId } from "./openingHours.ts";

/*
    THE TASKBOOK'S BREAK (the Workbook spec, "The Taskbook's break"; owner, 2026-12-27 00:10 UTC+2): one break at the same time for everyone, kept beside the
    Opening Hours. With only the owners, it is theirs to take (the Optional tick); with staff it is always taken, its law in the "i", and each Staff card's
    break is at least the law's least length for its day (it can be longer, never shorter: owner, "It can go up but not lower"). A Staff card that needs another
    break time is another Staff card. The law's window is a limit, not a warning (owner, 2026-12-27 00:28 UTC+2, "without the warnings but with limits only"):
    the From and each Staff card's Usual Start are kept inside it (`breakLimitsOf`).
*/

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** One Staff card's break: its length in minutes ("" the least the law gives, or the Usual Break's) and whether it is paid. */
export interface StaffBreakValue {
    minutes: string;
    paid: boolean;
}

export interface TaskbookBreaksValue {
    /** Owners only: the break is taken (ticked). With staff it is always taken. */
    on: boolean;
    /** The Usual Break ("HH:MM"). */
    from: string;
    to: string;
    /** A weekday's own From and To ("" follows the Usual Break); `off` where that day's break was removed (owner, 2026-12-27: "Add delete to the break at
     *  least to the owners"). With staff, the law's break is still laid for them that day (taskbookPlan.ts, breaksOf). */
    days: Record<WeekdayId, { from: string; to: string; off?: boolean }>;
    /** Each Staff card's length and pay, by card id. */
    staff: Record<string, StaffBreakValue>;
}

function timeText(value: unknown): string {
    const text = asText(value);
    return TIME.test(text) ? text : "";
}

/** A new break: none typed yet, unticked. */
export function newBreaks(): TaskbookBreaksValue {
    return { on: false, from: "", to: "", days: Object.fromEntries(WEEKDAYS.map(day => [day.id, { from: "", to: "" }])) as TaskbookBreaksValue["days"], staff: {} };
}

/** The break as saved; undefined where none was set. */
export function asBreaks(value: unknown): TaskbookBreaksValue | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }
    const saved = asObject(value);
    const days = asObject(saved.days);
    return {
        on: saved.on === true,
        from: timeText(saved.from),
        to: timeText(saved.to),
        days: Object.fromEntries(WEEKDAYS.map(day => {
            const row = asObject(days[day.id]);
            return [day.id, { from: timeText(row.from), to: timeText(row.to), ...(row.off === true ? { off: true } : {}) }];
        })) as TaskbookBreaksValue["days"],
        staff: Object.fromEntries(Object.entries(asObject(saved.staff)).map(([id, entry]) => {
            const row = asObject(entry);
            const minutes = asText(row.minutes);
            return [id, { minutes: /^\d{1,3}$/.test(minutes) ? minutes : "", paid: row.paid === true }];
        }))
    };
}

/** Minutes since midnight of "HH:MM". */
export function minutesOf(time: string): number {
    return TIME.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : 0;
}

/** "HH:MM" of minutes since midnight, kept inside the day. */
export function timeOf(total: number): string {
    const at = Math.max(0, Math.min(24 * 60 - 1, Math.round(total)));
    return String(Math.floor(at / 60)).padStart(2, "0") + ":" + String(at % 60).padStart(2, "0");
}

const WEEKDAY_OF_JS: readonly WeekdayId[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** The break's From and To on a date: its weekday's own, else the Usual Break's; null where no From and To are set or that weekday's break was removed. */
export function breakOn(breaks: TaskbookBreaksValue | undefined, date: string): { from: string; to: string } | null {
    if (!breaks) {
        return null;
    }
    const day = breaks.days[WEEKDAY_OF_JS[new Date(date + "T00:00:00Z").getUTCDay()]];
    if (day?.off) {
        return null;
    }
    const from = day?.from || breaks.from;
    const to = day?.to || breaks.to;
    return from && to && minutesOf(to) > minutesOf(from) ? { from, to } : null;
}

/** Whether the break is taken: always with staff, by the Optional tick with only the owners. */
export function breakTaken(breaks: TaskbookBreaksValue | undefined, hasStaff: boolean): boolean {
    return !!breaks && (hasStaff || breaks.on);
}

/**
 * THE LAW'S WINDOW FOR THE BREAK (limits, not warnings): for each Usual Start, the break starts no sooner than its rule's `notFirst` Hrs in and no later than its
 * `within` Hrs in. Across all the staff, the narrowest window holds; none where no rule sets one.
 */
export function breakLimitsOf(rule: BreakRule | null, starts: readonly string[]): { earliest: string; latest: string } {
    if (!rule || !starts.length) {
        return { earliest: "", latest: "" };
    }
    const earliest = rule.notFirst ? Math.max(...starts.map(start => minutesOf(start) + rule.notFirst! * 60)) : null;
    const latest = rule.within ? Math.min(...starts.map(start => minutesOf(start) + rule.within! * 60)) : null;
    return { earliest: earliest === null ? "" : timeOf(earliest), latest: latest === null ? "" : timeOf(latest) };
}

/** A Staff card's Usual Start window for a break that starts at `from`: no sooner than `within` Hrs before it, no later than `notFirst` Hrs before it. */
export function startLimitsOf(rule: BreakRule | null, from: string): { earliest: string; latest: string } {
    if (!rule || !from) {
        return { earliest: "", latest: "" };
    }
    return {
        earliest: rule.within ? timeOf(minutesOf(from) - rule.within * 60) : "",
        latest: rule.notFirst ? timeOf(minutesOf(from) - rule.notFirst * 60) : ""
    };
}
