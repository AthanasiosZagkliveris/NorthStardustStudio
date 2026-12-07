import type { CalendarTask } from "../../services/CalendarTaskService";

/*
    THE CALENDAR'S DATES (Research 21 C9): the days, months and names its parts share -- the month (CalendarMonth), the day's list (CalendarDayList) and the
    entry (CalendarEntry) -- written once.
*/

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The names a screen reader says for a day: "Thursday 10 December 2026". */
export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const MONTH_LABELS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export function pad2(value: number): string {
    return String(value).padStart(2, "0");
}

/** A day as the app keeps it, YYYY-MM-DD; `month` counts from 0. */
export function toIsoDate(year: number, month: number, day: number): string {
    return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

export function todayIso(): string {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Every task landing on exactly `iso` -- every discovered task is a single specific date, never a range. */
export function tasksOnDate(tasks: readonly CalendarTask[], iso: string): CalendarTask[] {
    return tasks.filter(task => task.date === iso);
}

export function shiftDay(iso: string, days: number): string {
    const date = new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)) + days);
    return toIsoDate(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The same day a number of months away, or that month's last day when it is shorter. */
export function shiftMonth(iso: string, months: number): string {
    const year = Number(iso.slice(0, 4));
    const month = Number(iso.slice(5, 7)) - 1 + months;
    const last = new Date(year, month + 1, 0).getDate();
    const date = new Date(year, month, Math.min(Number(iso.slice(8, 10)), last));
    return toIsoDate(date.getFullYear(), date.getMonth(), date.getDate());
}
