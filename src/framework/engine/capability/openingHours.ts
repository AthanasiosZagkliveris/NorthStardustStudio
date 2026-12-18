import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * OPENING HOURS (the Taskbook, T6; owner, 2026-12-18 09:39 UTC+2: "in the taskbook the user should include the operation hours", and 09:59 UTC+2: "Opening Hrs -
 * could be set as default and the change on the idividual day (as part of the operational shedule or as special specific day)"; Workbook spec, "The section:
 * Taskbook"): one default From and To for every open weekday, any weekday that differs, the special days (a date with its own hours, or Closed) and one tick,
 * Open on Public Holidays. Kept once, on Infrastructure & Capability's answer beside the activities, which read it: a Daily routine comes round on every open
 * day (`openDaysAWeek`).
 */

export const WEEKDAYS = [
    { id: "mon", label: "Monday" },
    { id: "tue", label: "Tuesday" },
    { id: "wed", label: "Wednesday" },
    { id: "thu", label: "Thursday" },
    { id: "fri", label: "Friday" },
    { id: "sat", label: "Saturday" },
    { id: "sun", label: "Sunday" }
] as const;

export type WeekdayId = typeof WEEKDAYS[number]["id"];

/** One weekday: open or closed, and its own From and To ("" follows the default). */
interface OpeningDayValue {
    open: boolean;
    from: string;
    to: string;
}

/** A special day: its date, a name ("Christmas Eve", "" not typed), Closed or its own From and To ("" follows the weekday's). */
export interface SpecialDayValue {
    id: string;
    name: string;
    date: string;
    closed: boolean;
    from: string;
    to: string;
}

export interface OpeningHoursValue {
    /** The default From and To ("HH:MM"), for every open weekday that has none of its own. */
    from: string;
    to: string;
    days: Record<WeekdayId, OpeningDayValue>;
    special: SpecialDayValue[];
    /** Off: the public holidays of the Organisation Calendar are closed days. */
    openOnHolidays: boolean;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function timeText(value: unknown): string {
    const text = asText(value);
    return TIME.test(text) ? text : "";
}

/** New Opening Hours: 09:00 to 17:00, Monday to Friday (the usual working week), the weekend closed. */
export function newOpeningHours(): OpeningHoursValue {
    return {
        from: "09:00",
        to: "17:00",
        days: Object.fromEntries(WEEKDAYS.map(day => [day.id, { open: day.id !== "sat" && day.id !== "sun", from: "", to: "" }])) as Record<WeekdayId, OpeningDayValue>,
        special: [],
        openOnHolidays: false
    };
}

/** A new special day on the given date: Closed, until its own hours are given instead. */
export function newSpecialDay(date: string): SpecialDayValue {
    return { id: randomId("special"), name: "", date, closed: true, from: "", to: "" };
}

/** Opening Hours as saved; undefined where none were set yet. */
export function asOpeningHours(value: unknown): OpeningHoursValue | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }
    const saved = asObject(value);
    const days = asObject(saved.days);
    const blank = newOpeningHours();
    return {
        from: timeText(saved.from),
        to: timeText(saved.to),
        days: Object.fromEntries(WEEKDAYS.map(day => {
            const row = asObject(days[day.id]);
            return [day.id, { open: day.id in days ? row.open === true : blank.days[day.id].open, from: timeText(row.from), to: timeText(row.to) }];
        })) as Record<WeekdayId, OpeningDayValue>,
        special: (Array.isArray(saved.special) ? saved.special : []).map(entry => {
            const row = asObject(entry);
            return { id: asText(row.id) || randomId("special"), name: asText(row.name), date: isoDateText(row.date), closed: row.closed === true, from: timeText(row.from), to: timeText(row.to) };
        }),
        openOnHolidays: saved.openOnHolidays === true
    };
}

/** How many weekdays are open (5 where no Opening Hours are set: Monday to Friday). */
export function openDaysAWeek(hours: OpeningHoursValue | undefined): number {
    return hours ? WEEKDAYS.filter(day => hours.days[day.id].open).length : 5;
}
