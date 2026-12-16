/**
 * A PERSON'S TIME BUDGET, month by month (the time budget, T3; owner, 2026-12-15 12:24 UTC+2: "We have activities, responsibilities, calendar, working and
 * delivery hours, capacity and delivery cards. We need to find a way to gather this information ... and combine them"; his pick 13:10 UTC+2; Questions 19
 * s4.10): the working hours, less the Time Off's share, less the activities' hours that month, leave the hours for delivery; the expected sales use some of
 * them; the rest is free. Its share is the hours used of the hours for delivery: over 100% the person is short, over 85% (the planning ceiling) close.
 */
import { PLANNING_CEILING } from "../DemandCapacity.ts";

interface BudgetMonth {
    /** The month from the plan's start (0). */
    index: number;
    working: number;
    timeOff: number;
    activities: number;
    /** What is left for delivering Offerings: never under 0. */
    delivery: number;
    /** The hours the expected sales take. */
    used: number;
    /** The hours for delivery left over; negative when short. */
    free: number;
    /** Used over the hours for delivery; null where there are none. */
    share: number | null;
}

interface TimeBudget {
    months: BudgetMonth[];
    /** The month with the highest share (or, with no share anywhere, the most used): the one the card shows. */
    busiest: BudgetMonth | null;
    /** The first month over 100%, and over the planning ceiling; null where never. */
    firstShort: number | null;
    firstAboveCeiling: number | null;
}

/** The budget from the person's start (a month index, 0 at the plan's start) to the plan's end. */
export function timeBudget(person: { working: number; timeOffShare: number; timeOffShares?: readonly number[]; activities: readonly number[]; used: readonly number[]; start?: number; length: number }): TimeBudget {
    const months: BudgetMonth[] = [];
    for (let index = Math.max(0, person.start ?? 0); index < person.length; index++) {
        // (Each month's own share where given (holidays 5: its public holidays, dated Holidays and a twelfth of the rest), else the year's.)
        const timeOff = person.working * (person.timeOffShares?.[index] ?? person.timeOffShare);
        const activities = person.activities[index] ?? 0;
        const delivery = Math.max(0, person.working - timeOff - activities);
        const used = person.used[index] ?? 0;
        months.push({ index, working: person.working, timeOff, activities, delivery, used, free: delivery - used, share: delivery > 0 ? used / delivery : null });
    }
    const busiest = months.reduce<BudgetMonth | null>((best, month) => {
        if (!best) return month;
        const a = month.share ?? (month.used > 0 ? Infinity : -1);
        const b = best.share ?? (best.used > 0 ? Infinity : -1);
        return a > b + 1e-9 || (Math.abs(a - b) <= 1e-9 && month.used > best.used) ? month : best;
    }, null);
    const first = (above: number) => months.find(month => month.used > 0 && (month.share === null || month.share > above + 1e-9))?.index ?? null;
    return { months, busiest, firstShort: first(1), firstAboveCeiling: first(PLANNING_CEILING) };
}
