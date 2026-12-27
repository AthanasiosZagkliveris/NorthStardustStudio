/*
    WHAT A TIME CELL ACCEPTS, in one place (owner, 2026-12-21: "Lets create a new type of input cell. It would be the Time cell, it will have hr, and
    minutes 00:00 in this form. When minutes go over 60 then the hr gets 1. The hours could get more than 2 digits number but no decimal."). A time
    cell shows a length of time as hours and minutes, hh:mm; the answer it keeps is the same length as a decimal count of hours ("1.5" for 01:30), so
    every sum, rate and document that reads hours reads it as before.
*/

/** The most hours each kind of length of time can hold: the hours in a day, a week, an average month (8,760 / 12) or a year. */
export const HOURS_LIMITS = {
    /** A day's hours. */
    day: 24,
    /** A week's hours (7 x 24). */
    week: 168,
    /** An average month's hours (8,760 / 12): a person's Working Hours or the hours they can give a month, an Offering's hours by person, a session, a batch's set-up, a run. */
    month: 730,
    /** A year's hours (365 x 24): an annual routine's, or a one-off's hours in all, which can pass 999 (a founder building a product full time for half a
     *  year, about 1,000 hours). Its 4 digits of hours take the Code step. */
    year: 8760
} as const;

/** The most an Activity's Team cell holds for one person, whatever the card's period: 999:59, the XS step, so the hours stand beside the person's name on
 *  every card with the name whole (owner, 2026-12-27 09:59 UTC+2: "Be consistant with the layout. Follow the green's card, place the hrs next to the names"). */
export const TEAM_HOURS_MOST = 999;

/** The most hours a cell holds for an activity's period: a day, a week, a month (or an older card's month), or a year (an annual routine, a one-off in all). */
export function hoursLimitOfPeriod(period: string | null | undefined): number {
    return period === "a day" ? HOURS_LIMITS.day
        : period === "a week" ? HOURS_LIMITS.week
        : period === "a year" || period === "in all" ? HOURS_LIMITS.year
        : HOURS_LIMITS.month;
}

/** Minutes in a kept answer ("1.5" is 90); null when it is not a length of time. */
function minutesOf(text: string): number | null {
    const hours = Number.parseFloat(text);
    return text.trim() !== "" && Number.isFinite(hours) && hours >= 0 ? Math.round(hours * 60) : null;
}

/** A length of time in minutes as the cell shows it: hours of at least 2 digits, a colon, 2 digits of minutes (90 is 01:30, 7,500 is 125:00). */
export function hoursMinutesText(minutes: number): string {
    const whole = Math.max(0, Math.round(minutes));
    return String(Math.floor(whole / 60)).padStart(2, "0") + ":" + String(whole % 60).padStart(2, "0");
}

/** How a kept answer shows at rest: "1.5" shows 01:30, "0.4167" shows 00:25; empty or not a length of time, as it is. */
export function shownHoursText(kept: string): string {
    const minutes = minutesOf(kept);
    return minutes === null ? kept : hoursMinutesText(minutes);
}

/**
 * What the cell keeps of `next` while it is typed: digits, and one colon before at most 2 digits of minutes ("2", "2:", "2:3", "02:30"); its hours whole
 * (no point) and no more than `maxHours`. Anything else, and `previous` stays.
 */
export function typedHoursText(next: string, previous: string, maxHours: number): string {
    const parts = /^(\d*)(?::(\d{0,2}))?$/.exec(next);
    if (!parts) {
        return previous;
    }
    const hours = parts[1];
    return hours.replace(/^0+(?=\d)/, "").length <= String(maxHours).length && Number(hours || "0") <= maxHours ? next : previous;
}

/**
 * The answer a typed time keeps: its length in hours, as a decimal of up to 4 places, so every minute comes back whole ("01:30" keeps "1.5", "00:25"
 * keeps "0.4167"). Minutes of 60 or more go into the hours ("00:75" is 01:15); a length past `maxHours` keeps `maxHours`. Hours alone ("2") are hours;
 * empty stays empty.
 */
export function keptHoursText(typed: string, maxHours: number): string {
    const parts = /^(\d*)(?::(\d{0,2}))?$/.exec(typed.trim());
    if (!parts || (parts[1] === "" && (parts[2] ?? "") === "")) {
        return "";
    }
    const minutes = Math.min(Number(parts[1] || "0") * 60 + Number(parts[2] || "0"), maxHours * 60);
    return String(Math.round(minutes / 60 * 10_000) / 10_000);
}

/**
 * THE WIDTH STEP of a time cell (Design 7, VAR019 width step; Design 2 s4), counted as a number cell's (numberStep): the digits of its most hours, the
 * colon and 2 minutes -- XS to six characters (730:00), Code to ten (8760:00).
 */
export function hoursStep(maxHours: number): "xs" | "code" {
    return String(maxHours).length + 3 <= 6 ? "xs" : "code";
}
