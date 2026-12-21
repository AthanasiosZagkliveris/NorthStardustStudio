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
    /** Off: the public holidays of the Organisation Calendar are closed days. Read for a holiday with no line of its own in `holidays` (saved before 2026-12-21). */
    openOnHolidays: boolean;
    /**
     * Each public holiday by its name ("Christmas Day"), so it holds every year: open (ticked) with its own From and To ("" follows the Usual Hours), or
     * closed (owner, 2026-12-21: "a ticked box in front of each one, and opening hours after like the usual hours").
     */
    holidays: Record<string, { open: boolean; from: string; to: string }>;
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
        openOnHolidays: false,
        holidays: {}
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
        openOnHolidays: saved.openOnHolidays === true,
        holidays: Object.fromEntries(Object.entries(asObject(saved.holidays)).filter(([name]) => name.trim()).map(([name, entry]) => {
            const row = asObject(entry);
            return [name, { open: row.open === true, from: timeText(row.from), to: timeText(row.to) }];
        }))
    };
}

/** A public holiday's line: its own, else open or closed as Open on Public Holidays was (the Usual Hours either way). */
export function holidayHours(hours: OpeningHoursValue | undefined, name: string): { open: boolean; from: string; to: string } {
    return hours?.holidays[name] ?? { open: hours?.openOnHolidays === true, from: "", to: "" };
}

/** How many weekdays are open (5 where no Opening Hours are set: Monday to Friday). */
export function openDaysAWeek(hours: OpeningHoursValue | undefined): number {
    return hours ? WEEKDAYS.filter(day => hours.days[day.id].open).length : 5;
}

/**
 * THE SHOP-HOURS LAW BY COUNTRY, for the Opening Hours' "i" (the organisation planner, section 9; owner, 2026-12-19 11:35 UTC+2: "operating hours should
 * include all days of the week ... do online research regarding regulations and laws per country"). Information only: the hours stay the founder's.
 */
export function shopHoursLaw(country: string): string[] {
    switch (country) {
        case "GB": return [
            "England and Wales: a shop over 280 m² may open for 6 hours on a Sunday, between 10:00 and 18:00, and must close on Easter Sunday and Christmas Day (Sunday Trading Act 1994). Smaller shops and services set their own hours.",
            "Scotland and Northern Ireland have their own rules: Scotland sets no Sunday limit; in Northern Ireland a large shop opens 13:00 to 18:00 on a Sunday."
        ];
        case "IE": return ["No law sets shop opening hours: you choose them. Staff working on a Sunday are owed a premium, paid time off or a higher rate (Organisation of Working Time Act 1997, s14)."];
        case "US": return ["No federal law sets opening hours. Some states and counties keep Sunday or holiday limits for some trades (often car dealers and alcohol sales): check your state and city."];
        case "CA": return ["Ontario: most shops must close on the nine retail holidays, such as Christmas Day, unless an exemption applies (small stores, pharmacies, tourist areas: Retail Business Holidays Act). Other provinces set their own rules."];
        case "AU": return ["Each state sets trading hours: most shops close on Christmas Day, Good Friday and Anzac Day morning, and some states limit Sunday and evening trading for large shops. Check your state's rules."];
        case "NZ": return ["Most shops must close on Good Friday, Easter Sunday, Christmas Day and until 13:00 on Anzac Day, with exemptions for small shops such as dairies and for some towns (Shop Trading Hours Act 1990). Your council may allow Easter Sunday trading."];
        default: return [];
    }
}
