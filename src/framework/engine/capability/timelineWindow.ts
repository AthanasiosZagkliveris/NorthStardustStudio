/**
 * THE TASKBOOK OVERVIEW'S WINDOW (owner, 2026-12-18 14:03 UTC+2: "I prefer linear the timeline, and able to focus in months weeks or periods, even by zoom
 * in/out or by selecting"; the doc "Taskbook on one page: review and proposal", section 9): which days the linear timeline shows, at which zoom, and its
 * columns -- a column a day, or a column a week once the window is longer than a quarter. Kept free of React so the arithmetic can be tested alone.
 */
import { addDays } from "./activityPlacement.ts";

/** The zoom levels, from the closest to the widest. */
export type TimelineZoom = "week" | "month" | "quarter" | "year";

export const TIMELINE_ZOOMS: readonly { id: TimelineZoom; label: string }[] = [
    { id: "week", label: "Week" },
    { id: "month", label: "Month" },
    { id: "quarter", label: "Quarter" },
    { id: "year", label: "Year" }
];

/** A column a day up to this many days; a column a week past it. */
const DAY_COLUMNS_UP_TO = 100;

/** Day numbers over the columns up to this many days (a month and a half). */
export const DAY_NUMBERS_UP_TO = 45;

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function utc(date: string): Date {
    return new Date(date + "T00:00:00Z");
}

/** The Monday of a date's week (weeks start on Monday, ISO 8601). */
function mondayOf(date: string): string {
    return addDays(date, -((utc(date).getUTCDay() + 6) % 7));
}

/** The days from `from` to `to`, both counted. */
export function daysBetween(from: string, to: string): number {
    return Math.round((utc(to).getTime() - utc(from).getTime()) / 86_400_000) + 1;
}

/** A month's last day. */
function monthEnd(year: number, month: number): string {
    return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

/** The window a zoom shows around a day: its week, its month, its quarter or its year. */
export function windowOf(zoom: TimelineZoom, anchor: string): { from: string; to: string } {
    const year = Number(anchor.slice(0, 4));
    const month = Number(anchor.slice(5, 7));
    if (zoom === "week") {
        const from = mondayOf(anchor);
        return { from, to: addDays(from, 6) };
    }
    if (zoom === "month") {
        return { from: anchor.slice(0, 8) + "01", to: monthEnd(year, month) };
    }
    if (zoom === "quarter") {
        const first = Math.floor((month - 1) / 3) * 3 + 1;
        return { from: year + "-" + String(first).padStart(2, "0") + "-01", to: monthEnd(year, first + 2) };
    }
    return { from: year + "-01-01", to: year + "-12-31" };
}

/** The window one step before (-1) or after (1): the week, month, quarter or year next to it. A chosen period moves by its own length. */
export function stepWindow(zoom: TimelineZoom | "period", from: string, to: string, direction: -1 | 1): { from: string; to: string } {
    if (zoom === "period") {
        const length = daysBetween(from, to);
        return { from: addDays(from, direction * length), to: addDays(to, direction * length) };
    }
    if (zoom === "week") {
        return windowOf("week", addDays(from, direction * 7));
    }
    const year = Number(from.slice(0, 4));
    const month = Number(from.slice(5, 7));
    const months = zoom === "month" ? 1 : zoom === "quarter" ? 3 : 12;
    const next = new Date(Date.UTC(year, month - 1 + direction * months, 1)).toISOString().slice(0, 10);
    return windowOf(zoom, next);
}

/** The zoom one step closer (-1) or wider (1), or null at either end. */
export function stepZoom(zoom: TimelineZoom | "period", direction: -1 | 1): TimelineZoom | null {
    const at = TIMELINE_ZOOMS.findIndex(entry => entry.id === zoom);
    const index = (at < 0 ? 1 : at) + direction;
    return index >= 0 && index < TIMELINE_ZOOMS.length ? TIMELINE_ZOOMS[index].id : null;
}

/** One column of the timeline: its first and last day and its heading. `month` names the month where a column starts one (day columns) or the first of a month falls in it (week columns). */
export interface TimelineColumn {
    from: string;
    to: string;
    label: string;
    month: string;
}

/** A column a day (a window up to 100 days), else a column a week (Monday to Sunday, the first and last cut to the window). */
export function timelineColumns(from: string, to: string): { unit: "day" | "week"; columns: TimelineColumn[] } {
    if (daysBetween(from, to) <= DAY_COLUMNS_UP_TO) {
        const columns: TimelineColumn[] = [];
        const weekly = daysBetween(from, to) <= 7;
        /* (Past this many days a day's column is too narrow for its number: only the months are named.) */
        const dense = daysBetween(from, to) > DAY_NUMBERS_UP_TO;
        for (let date = from; date <= to; date = addDays(date, 1)) {
            const day = Number(date.slice(8));
            const weekday = WEEKDAYS_SHORT[(utc(date).getUTCDay() + 6) % 7];
            columns.push({ from: date, to: date, label: dense ? "" : weekly ? weekday + " " + day : String(day), month: day === 1 || date === from ? MONTHS_SHORT[Number(date.slice(5, 7)) - 1] : "" });
        }
        return { unit: "day", columns };
    }
    const columns: TimelineColumn[] = [];
    for (let start = mondayOf(from); start <= to; start = addDays(start, 7)) {
        const first = start < from ? from : start;
        const end = addDays(start, 6) > to ? to : addDays(start, 6);
        /* (A week stands under the month it starts in; a week's column is too narrow for its date, so only the months are named.) */
        const month = first.slice(0, 7) !== columns[columns.length - 1]?.from.slice(0, 7) ? MONTHS_SHORT[Number(first.slice(5, 7)) - 1] : "";
        columns.push({ from: first, to: end, label: "", month });
    }
    return { unit: "week", columns };
}

const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A short day: "14 Dec 2026", or "14 Dec" when the year is said after it. */
function shortDay(date: string, withYear: boolean): string {
    return Number(date.slice(8, 10)) + " " + MONTHS_SHORT[Number(date.slice(5, 7)) - 1] + (withYear ? " " + date.slice(0, 4) : "");
}

/** The words between the timeline's arrows: "December 2026", "Q4 2026", "2026", or the days "14 to 20 Dec 2026". */
export function windowLabel(zoom: TimelineZoom | "period", from: string, to: string): string {
    const year = from.slice(0, 4);
    if (zoom === "month") {
        return MONTHS_LONG[Number(from.slice(5, 7)) - 1] + " " + year;
    }
    if (zoom === "quarter") {
        return "Q" + (Math.floor((Number(from.slice(5, 7)) - 1) / 3) + 1) + " " + year;
    }
    if (zoom === "year") {
        return year;
    }
    const sameYear = year === to.slice(0, 4);
    const sameMonth = sameYear && from.slice(5, 7) === to.slice(5, 7);
    const start = sameMonth ? String(Number(from.slice(8, 10))) : shortDay(from, !sameYear);
    return start + " to " + shortDay(to, true);
}
