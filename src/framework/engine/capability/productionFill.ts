import { WEEKDAYS, type OpeningHoursValue, type WeekdayId } from "./openingHours.ts";
import { breakOn, breakTaken, minutesOf, type TaskbookBreaksValue } from "./taskbookBreaks.ts";
import { productionAllowed } from "./production.ts";
import type { BusinessActivityValue } from "./types.ts";

/**
 * PRODUCTION FILLS THE OPENING HOURS (owner, 2026-12-28 22:39 UTC+2: "Total opening hours - admin (breaks including) = production hours"; his go 23:01 UTC+2:
 * "There is opening time, it is better to produce than doing nothing"; Questions 19 s4.22). A Make the products card that comes round every week takes each
 * of its people's weekday opening hours (Monday to Friday) that the other work and the break leave: its Hrs are worked out, never typed. In the Taskbook it is
 * laid last on each day, in the time still free between opening and closing, so a monthly or dated task takes its time out of the production that day.
 * Two such cards of one person running at the same time share the free time equally. A change in a later section still sets the card's Hrs on its day.
 */

/** The weekdays production fills: Monday to Friday. */
export const FILL_DAYS: readonly WeekdayId[] = ["mon", "tue", "wed", "thu", "fri"];

/** Whether a card fills its people's opening hours: a Make the products card (with its Unit) that comes round every week. */
export function fillsOpening(activity: Pick<BusinessActivityValue, "category" | "offeringActivity" | "timing" | "frequency" | "production">): boolean {
    return productionAllowed(activity) && !!activity.production?.unitId && activity.timing === "routine" && activity.frequency === "weekly";
}

/** The day (a date of the typical week's weekday) a weekday's break is read on: 2029-01-01 is a Monday (taskbookPlan.ts, TYPICAL_YEAR). */
const TYPICAL_DATE: Record<WeekdayId, string> = { mon: "2029-01-01", tue: "2029-01-02", wed: "2029-01-03", thu: "2029-01-04", fri: "2029-01-05", sat: "2029-01-06", sun: "2029-01-07" };

const hoursOf = (text: string | undefined): number => {
    const value = Number.parseFloat(text ?? "");
    return Number.isFinite(value) && value > 0 ? value : 0;
};

/** Whether two cards run at the same time: their Start to End dates overlap (an open end runs on). */
function overlap(a: Pick<BusinessActivityValue, "startDate" | "endDate" | "completed" | "endsOn">, b: Pick<BusinessActivityValue, "startDate" | "endDate" | "completed" | "endsOn">): boolean {
    const end = (card: typeof a) => (card.completed || card.endsOn) && card.endDate ? card.endDate : "9999-12-31";
    return (a.startDate || "0000-01-01") <= end(b) && (b.startDate || "0000-01-01") <= end(a);
}

/** A weekday's opening minutes: its own hours, else the Usual Hours; none where it is closed. */
function openMinutes(day: WeekdayId, hours: OpeningHoursValue | undefined): number {
    if (!hours) {
        return 8 * 60;
    }
    const own = hours.days[day];
    if (!own?.open) {
        return 0;
    }
    return Math.max(0, minutesOf(own.to || hours.to || "17:00") - minutesOf(own.from || hours.from || "09:00"));
}

/** The Hrs one person's other work takes on a weekday of the typical week: the Daily routines, and the Weekly routines placed on that day. */
function otherHours(day: WeekdayId, personId: string, card: BusinessActivityValue, activities: readonly BusinessActivityValue[]): number {
    return activities.filter(other => other.id !== card.id && !fillsOpening(other) && other.timing === "routine" && other.performerIds.includes(personId) && overlap(card, other))
        .reduce((sum, other) => {
            if (other.frequency === "daily") {
                return sum + hoursOf(other.hours?.[personId]);
            }
            if (other.frequency !== "weekly") {
                return sum;
            }
            const placement = other.placements?.[personId];
            const slots = placement?.slots;
            if (slots) {
                return sum + slots.filter(slot => slot.day === day).reduce((total, slot) => total + hoursOf(slot.hours), 0);
            }
            return sum + hoursOf(placement?.days?.[day]);
        }, 0);
}

/**
 * THE HRS A FILLING CARD TAKES OF ONE PERSON ON EACH WEEKDAY OF THE TYPICAL WEEK: the opening hours, less the break, less the other weekly and daily work,
 * shared with the person's other filling cards that run at the same time (never below nothing).
 */
function fillHoursByDay(
    card: BusinessActivityValue,
    personId: string,
    activities: readonly BusinessActivityValue[],
    openingHours: OpeningHoursValue | undefined,
    breaks: TaskbookBreaksValue | undefined,
    hasStaff = false
): Partial<Record<WeekdayId, number>> {
    const sharing = activities.filter(other => fillsOpening(other) && other.performerIds.includes(personId) && overlap(card, other)).length || 1;
    const taken = breakTaken(breaks, hasStaff);
    const out: Partial<Record<WeekdayId, number>> = {};
    for (const day of FILL_DAYS) {
        const open = openMinutes(day, openingHours);
        if (open <= 0) continue;
        const pause = taken ? breakOn(breaks, TYPICAL_DATE[day]) : null;
        const breakMinutes = pause ? Math.max(0, minutesOf(pause.to) - minutesOf(pause.from)) : 0;
        const free = Math.max(0, (open - breakMinutes) / 60 - otherHours(day, personId, card, activities)) / sharing;
        if (free > 0.005) out[day] = Math.round(free * 10000) / 10000;
    }
    return out;
}

const text = (value: number): string => String(Math.round(value * 10000) / 10000);

/**
 * THE CARDS WITH THEIR FILLED HRS: each filling card's Hrs a week, by person, and its Taskbook rows (a row a weekday, no Start of its own), as the opening
 * hours leave them. Every other card comes back as it was.
 */
export function withProductionFill<T extends BusinessActivityValue>(
    cards: readonly T[],
    all: readonly BusinessActivityValue[],
    openingHours: OpeningHoursValue | undefined,
    breaks: TaskbookBreaksValue | undefined,
    people: ReadonlySet<string>,
    staffIds: ReadonlySet<string> = new Set()
): T[] {
    return cards.map(card => {
        if (!fillsOpening(card)) {
            return card;
        }
        const hours: Record<string, string> = { ...(card.hours ?? {}) };
        const placements = { ...(card.placements ?? {}) };
        for (const personId of card.performerIds) {
            // (Only the founders and the staff work in the opening hours: a partner works at their own place, a Unit's lane runs any time.)
            if (!people.has(personId)) continue;
            const days = fillHoursByDay(card, personId, all, openingHours, breaks, staffIds.size > 0);
            const total = Object.values(days).reduce((sum, value) => sum + (value ?? 0), 0);
            hours[personId] = String(Math.round(total * 100) / 100);
            placements[personId] = {
                slots: WEEKDAYS.filter(day => (days[day.id] ?? 0) > 0).map(day => ({ id: "fill-" + day.id, day: day.id, hours: text(days[day.id]!), times: "1", start: "" }))
            };
        }
        return { ...card, hours, placements };
    });
}
