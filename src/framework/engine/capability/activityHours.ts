/**
 * THE HOURS THE ACTIVITIES TAKE, by person and month (the time budget, T1; owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.7).
 * An activity with no end date takes its hours every month from its start; one with an end date takes its hours in all, spread evenly over the months from
 * its start to its end. A month before the plan's first counts nothing: the plan begins at month 0.
 */
import { type BusinessActivityValue } from "./types.ts";

type PlanMonth = { month: string; year: string };

/** The month of an ISO date counted from the plan's first (0), as CalculatedLines' monthIndexOf. */
function monthIndex(iso: string, start: PlanMonth): number | null {
    const date = /^(\d{4})-(\d{2})/.exec(iso);
    const first = /^\d+$/.test(start.year) && /^\d+$/.test(start.month) ? Number(start.year) * 12 + Number(start.month) : null;
    return date && first !== null ? Number(date[1]) * 12 + Number(date[2]) - first : null;
}

/** One activity's hours by person for each of `length` months. */
export function activityHoursOf(activity: Pick<BusinessActivityValue, "performerIds" | "startDate" | "endDate" | "hours">, start: PlanMonth, length: number): Record<string, number[]> {
    const from = Math.max(0, monthIndex(activity.startDate, start) ?? 0);
    const to = monthIndex(activity.endDate, start);
    const result: Record<string, number[]> = {};
    for (const [personId, text] of Object.entries(activity.hours ?? {})) {
        const hours = Number.parseFloat(text);
        if (!Number.isFinite(hours) || hours <= 0 || !activity.performerIds.includes(personId)) {
            continue;
        }
        const months = Array.from({ length }, () => 0);
        if (to === null) {
            for (let index = from; index < length; index++) months[index] = hours;
        } else {
            // (In all: an even share each month from its start to its end; the months before the plan keep their share, unshown.)
            const first = monthIndex(activity.startDate, start) ?? to;
            const each = hours / Math.max(1, to - first + 1);
            for (let index = Math.max(0, first); index <= Math.min(to, length - 1); index++) months[index] = each;
        }
        result[personId] = months;
    }
    return result;
}

/** Every activity's hours, added up by person, for each of `length` months. */
export function activityHoursByPerson(activities: readonly Pick<BusinessActivityValue, "performerIds" | "startDate" | "endDate" | "hours">[], start: PlanMonth, length: number): Record<string, number[]> {
    const total: Record<string, number[]> = {};
    for (const activity of activities) {
        for (const [personId, months] of Object.entries(activityHoursOf(activity, start, length))) {
            const into = total[personId] ?? (total[personId] = Array.from({ length }, () => 0));
            months.forEach((hours, index) => { into[index] += hours; });
        }
    }
    return total;
}

/**
 * A person's activity hours in a steady month (the time budget, T7; Questions 19 s4.9): every ongoing activity's hours a month (one with no End date), by
 * person, across Infrastructure's and the Offerings' activities. What the delivery hours a month leave out; a dated activity's hours show month by month in
 * the time budget (T3), not here.
 */
export function steadyActivityHours(capability: { activities: readonly { activities: readonly BusinessActivityValue[] }[]; offering: { activities: readonly BusinessActivityValue[] } }): Record<string, number> {
    const total: Record<string, number> = {};
    for (const activity of [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]) {
        if (activity.endDate) {
            continue;
        }
        for (const [personId, text] of Object.entries(activity.hours ?? {})) {
            const hours = Number.parseFloat(text);
            if (Number.isFinite(hours) && hours > 0 && activity.performerIds.includes(personId)) {
                total[personId] = (total[personId] ?? 0) + hours;
            }
        }
    }
    return total;
}

/** The founders, each with their activity hours in a steady month (`steadyActivityHours`), as the delivery hours read them (`founderDeliveryHours`). */
export function foundersWithActivityHours<F extends { id: string }>(capability: { founders: readonly F[] } & Parameters<typeof steadyActivityHours>[0]): (F & { activityHours: number })[] {
    const steady = steadyActivityHours(capability);
    return capability.founders.map(founder => ({ ...founder, activityHours: steady[founder.id] ?? 0 }));
}
