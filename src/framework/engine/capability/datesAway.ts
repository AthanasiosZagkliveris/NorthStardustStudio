import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * DATES AWAY (the merged time plan, holidays 4; owner, 2026-12-16 10:49 UTC+2, "Create but do not use the extra leaves (sick etc)"; Questions 19 s4.17): the
 * days a founder or a member of staff is away, each with its kind. Only a Holiday counts against the Weeks Off; Sick, Parental, Training and Other stand on the
 * Calendar alone, never in a plan or a price.
 */
export type DateAwayKind = "holiday" | "sick" | "parental" | "training" | "other";

export const DATE_AWAY_KINDS: readonly { id: DateAwayKind; label: string }[] = [
    { id: "holiday", label: "Holiday" },
    { id: "sick", label: "Sick" },
    { id: "parental", label: "Parental" },
    { id: "training", label: "Training" },
    { id: "other", label: "Other" }
];

export interface DateAwayValue {
    id: string;
    /** ISO "YYYY-MM-DD", or "" not yet typed. */
    from: string;
    /** ISO "YYYY-MM-DD"; "" is the From day alone. */
    to: string;
    kind: DateAwayKind;
}

/** The rows as saved: each with an id, its dates (ISO or ""), its kind (Holiday where unknown). */
export function asDatesAway(value: unknown): DateAwayValue[] {
    return (Array.isArray(value) ? value : []).map(entry => {
        const row = asObject(entry);
        const kind = asText(row.kind);
        return {
            id: asText(row.id) || randomId("away"),
            from: isoDateText(row.from),
            to: isoDateText(row.to),
            kind: DATE_AWAY_KINDS.some(option => option.id === kind) ? kind as DateAwayKind : "holiday"
        };
    });
}

const dayOfWeek = (iso: string) => new Date(iso + "T00:00:00Z").getUTCDay();
const nextDay = (iso: string) => new Date(Date.parse(iso + "T00:00:00Z") + 86_400_000).toISOString().slice(0, 10);

/** The weekdays (Monday to Friday) of the rows of one kind between two days, both included, each counted once, in date order. A row with To before From is its From day. */
export function weekdaysAway(rows: readonly DateAwayValue[], kind: DateAwayKind, from: string, to: string): string[] {
    const days = new Set<string>();
    for (const row of rows) {
        if (row.kind !== kind || !row.from) {
            continue;
        }
        const last = row.to && row.to >= row.from ? row.to : row.from;
        for (let day = row.from > from ? row.from : from; day <= last && day <= to; day = nextDay(day)) {
            if (dayOfWeek(day) !== 0 && dayOfWeek(day) !== 6) {
                days.add(day);
            }
        }
    }
    return [...days].sort();
}

/**
 * Whether a country's least paid leave holds its public holidays (GOV.UK, "Holiday entitlement": the 5.6 weeks can include bank holidays), so a holiday day
 * to date is a day of the Weeks Off less the public holidays; elsewhere (Ireland, Canada, Australia, New Zealand, the US) public holidays come on top.
 */
export function publicHolidaysInsideLeave(country: string): boolean {
    return country === "GB";
}

/**
 * The muted line under the Dates Away (Questions 19 s4.17): of one year's holiday days -- the Weeks Off at five working days a week, less the public holidays
 * where the leave holds them --, how many are dated and how many are spread over the year. A dated day that is a public holiday is not counted twice.
 * null with no Weeks Off or no dated Holiday that year.
 */
export function holidayDaysLine(weeksOff: string | undefined, rows: readonly DateAwayValue[], year: number, publicHolidayWeekdays: readonly string[], insideLeave: boolean): string | null {
    const weeks = Number.parseFloat(weeksOff ?? "");
    const holidays = new Set(publicHolidayWeekdays);
    const dated = weekdaysAway(rows, "holiday", year + "-01-01", year + "-12-31").filter(day => !holidays.has(day)).length;
    if (!Number.isFinite(weeks) || weeks <= 0 || dated === 0) {
        return null;
    }
    const toDate = Math.max(0, Math.round(weeks * 5) - (insideLeave ? publicHolidayWeekdays.length : 0));
    return dated > toDate
        ? "In " + year + ", " + dated + " holiday days dated, more than the " + toDate + " the Weeks Off give."
        : "In " + year + ", " + dated + " of " + toDate + " holiday days dated; " + (toDate - dated) + " spread over the year.";
}
