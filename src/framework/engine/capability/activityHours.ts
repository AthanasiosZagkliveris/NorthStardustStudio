/**
 * THE HOURS THE ACTIVITIES TAKE, by person and month (the time budget, T1; owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.7).
 * A routine takes its hours each time its Frequency comes round, every month from its start (an average month: `routineMonthFactor`); a one-off takes its
 * hours in all, spread evenly over the months from its start to its end. A month before the plan's first counts nothing: the plan begins at month 0.
 */
import { ACTIVITY_FREQUENCIES, type BusinessActivityValue, type BusinessCapabilityValue } from "./types.ts";
import { openDaysAWeek, type OpeningHoursValue } from "./openingHours.ts";
import { offeringLimits } from "../DemandCapacity.ts";
import { offeringFractions } from "./offeringShares.ts";

type PlanMonth = { month: string; year: string };
type TimedActivity = Pick<BusinessActivityValue, "performerIds" | "startDate" | "endDate" | "hours"> & Partial<Pick<BusinessActivityValue, "timing" | "frequency" | "completed">>;

/**
 * How many times a routine's hours come round in an average month (Daily: each open day, Monday to Friday where no Opening Hours are set, 21.67; Weekly 4.33;
 * Monthly 1; Quarterly 1/3; Annually 1/12); 0 for a routine whose Frequency is not chosen yet. An activity with no Routine or One-off (an older shape) with no
 * End date is a monthly one.
 */
export function routineMonthFactor(activity: Partial<Pick<BusinessActivityValue, "timing" | "frequency">>, openingHours?: OpeningHoursValue): number {
    if (!activity.timing) {
        return 1;
    }
    if (activity.frequency === "daily") {
        return openDaysAWeek(openingHours) * 52 / 12;
    }
    return ACTIVITY_FREQUENCIES.find(entry => entry.id === activity.frequency)?.perMonth ?? 0;
}

/**
 * The period an activity's hours are typed for (owner, 2026-12-18 09:18 UTC+2: "the total number of hours in that period"): "a week" for a weekly
 * routine, "in all" for a one-off; "a month" for an older card with no End date; null while Routine or One-off, or a routine's Frequency, is not chosen.
 */
export function activityHoursPeriod(activity: Partial<Pick<BusinessActivityValue, "timing" | "frequency" | "endDate">>): string | null {
    if (!activity.timing) {
        return activity.endDate ? "in all" : "a month";
    }
    if (activity.timing === "one-off") {
        return "in all";
    }
    const frequency = ACTIVITY_FREQUENCIES.find(entry => entry.id === activity.frequency);
    return frequency ? "a " + frequency.period : null;
}

/** Whether an activity repeats (its hours come every month): a routine, or an older card with no End date. */
function activityRepeats(activity: TimedActivity): boolean {
    return activity.timing ? activity.timing === "routine" : !activity.endDate;
}

/** Whether an activity comes round in a steady month: a routine still running (one Completed has Ended on its day). */
function activitySteady(activity: TimedActivity): boolean {
    return activityRepeats(activity) && !(activity.timing === "routine" && activity.completed);
}

/** The month of an ISO date counted from the plan's first (0), as CalculatedLines' monthIndexOf. */
function monthIndex(iso: string, start: PlanMonth): number | null {
    const date = /^(\d{4})-(\d{2})/.exec(iso);
    const first = /^\d+$/.test(start.year) && /^\d+$/.test(start.month) ? Number(start.year) * 12 + Number(start.month) : null;
    return date && first !== null ? Number(date[1]) * 12 + Number(date[2]) - first : null;
}

/** One activity's hours by person for each of `length` months. */
export function activityHoursOf(activity: TimedActivity, start: PlanMonth, length: number, openingHours?: OpeningHoursValue): Record<string, number[]> {
    const from = Math.max(0, monthIndex(activity.startDate, start) ?? 0);
    const repeats = activityRepeats(activity);
    const to = repeats ? null : monthIndex(activity.endDate || activity.startDate, start);
    const factor = repeats ? routineMonthFactor(activity, openingHours) : 1;
    // (A routine Completed comes round up to the month it Ended on, that month included.)
    // (One Completed with no Ended on date, saved before the date was asked, comes round no more.)
    const ended = repeats && activity.timing === "routine" && activity.completed ? (activity.endDate ? monthIndex(activity.endDate, start) : -1) : null;
    const last = ended === null ? length - 1 : Math.min(length - 1, ended);
    const result: Record<string, number[]> = {};
    for (const [personId, text] of Object.entries(activity.hours ?? {})) {
        const hours = Number.parseFloat(text);
        if (!Number.isFinite(hours) || hours <= 0 || !activity.performerIds.includes(personId)) {
            continue;
        }
        const months = Array.from({ length }, () => 0);
        if (to === null) {
            for (let index = from; index <= last; index++) months[index] = hours * factor;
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
export function activityHoursByPerson(activities: readonly TimedActivity[], start: PlanMonth, length: number, openingHours?: OpeningHoursValue): Record<string, number[]> {
    const total: Record<string, number[]> = {};
    for (const activity of activities) {
        for (const [personId, months] of Object.entries(activityHoursOf(activity, start, length, openingHours))) {
            const into = total[personId] ?? (total[personId] = Array.from({ length }, () => 0));
            months.forEach((hours, index) => { into[index] += hours; });
        }
    }
    return total;
}

/**
 * A person's activity hours in a steady month (the time budget, T7; Questions 19 s4.9): every routine's hours in an average month, by
 * person, across Infrastructure's and the Offerings' activities. What the delivery hours a month leave out; a dated activity's hours show month by month in
 * the time budget (T3), not here.
 */
export function steadyActivityHours(capability: { activities: readonly { activities: readonly BusinessActivityValue[] }[]; offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue }): Record<string, number> {
    const total: Record<string, number> = {};
    for (const activity of [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]) {
        if (!activitySteady(activity)) {
            continue;
        }
        const factor = routineMonthFactor(activity, capability.openingHours);
        for (const [personId, text] of Object.entries(activity.hours ?? {})) {
            const hours = Number.parseFloat(text) * factor;
            if (Number.isFinite(hours) && hours > 0 && activity.performerIds.includes(personId)) {
                total[personId] = (total[personId] ?? 0) + hours;
            }
        }
    }
    return total;
}

/** One Offering's activity hours a month, by person: from its own activities, and its share of the shared ones. */
interface OfferingActivityHours {
    own: Record<string, number>;
    shared: Record<string, number>;
}

/**
 * THE ACTIVITY HOURS EACH OFFERING CARRIES, a steady month (the time budget, T8; his pick 2026-12-15 13:10 UTC+2; Questions 19 s4.11): an ongoing activity
 * linked to Offerings is theirs, split as its card says (`offeringFractions`: by hours, revenue, in equal parts or the owner's own split); one linked to none
 * (an Infrastructure activity: bookkeeping, admin) is shared by every Offering by the delivery hours each uses (`deliveryWeights`, Delivery card x expected
 * sales), in equal parts where none is known. Only the hours of the people in `teamIds` (the founders and the staff): a partner's time is its own cost.
 */
export function activityHoursByOffering(
    capability: Parameters<typeof steadyActivityHours>[0],
    teamIds: ReadonlySet<string>,
    offeringIds: readonly string[],
    deliveryWeights: Readonly<Record<string, number>>
): Record<string, OfferingActivityHours> {
    const result: Record<string, OfferingActivityHours> = Object.fromEntries(offeringIds.map(id => [id, { own: {}, shared: {} }]));
    const weightTotal = offeringIds.reduce((sum, id) => sum + Math.max(0, deliveryWeights[id] ?? 0), 0);
    const sharedFractions = Object.fromEntries(offeringIds.map(id => [id, weightTotal > 0 ? Math.max(0, deliveryWeights[id] ?? 0) / weightTotal : 1 / Math.max(1, offeringIds.length)]));
    for (const activity of [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]) {
        if (!activitySteady(activity)) {
            continue;
        }
        const factor = routineMonthFactor(activity, capability.openingHours);
        const linked = (activity.offeringIds ?? []).filter(id => offeringIds.includes(id));
        const fractions = linked.length > 0
            ? offeringFractions(linked, activity.offeringShares ?? {}, { hours: deliveryWeights, revenue: {} })
            : sharedFractions;
        const into = linked.length > 0 ? "own" : "shared";
        for (const [personId, text] of Object.entries(activity.hours ?? {})) {
            const hours = Number.parseFloat(text) * factor;
            if (!Number.isFinite(hours) || hours <= 0 || !teamIds.has(personId) || !activity.performerIds.includes(personId)) {
                continue;
            }
            for (const [offeringId, fraction] of Object.entries(fractions)) {
                const target = result[offeringId]?.[into];
                if (target && fraction > 0) {
                    target[personId] = (target[personId] ?? 0) + hours * fraction;
                }
            }
        }
    }
    return result;
}

/**
 * WHAT LIMITS AN OFFERING'S SALES, FROM THE ANSWER AS IT IS HELD (K7 of the merged time & cost plan, 2026-12-16): `offeringLimits` with what Capacity &
 * Delivery reads -- no founder (their month is the hours their work takes, Questions 19 s4.19), each Staff, Partner or Supplier's hours a month (less their activities; no
 * Weeks Off, s4.21), and the equipment the Delivery card names. Expected Sales' Capacity source and its note read it, so they say the same limit as
 * the Delivery card. Smallest first.
 */
export function offeringLimitsOf(capability: BusinessCapabilityValue, offeringId: string): ReturnType<typeof offeringLimits> {
    const delivery = capability.delivery[offeringId];
    const steady = steadyActivityHours(capability);
    const people = [
        ...capability.offering.resources.filter(slot => slot.category === "hr"),
        ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots),
        ...capability.professionals, ...capability.providers, ...capability.offering.professionals, ...capability.offering.providers
    ];
    const external = people.map(person => {
        const given = Number.parseFloat(person.hoursAvailable);
        return {
            id: person.id,
            name: person.name.trim() || "Unnamed professional",
            hoursAvailable: Number.isFinite(given) && given > 0 ? Math.max(0, given - (steady[person.id] ?? 0)) : null
        };
    });
    const linked = capability.offering.resources.filter(card => card.offeringIds.includes(offeringId) && (card.category === "equipment" || card.category === "workspace"));
    const equipment = linked.find(card => card.id === delivery?.equipmentId) ?? (linked.length === 1 ? linked[0] : undefined);
    return offeringLimits(delivery, external, equipment?.name.trim() ?? "");
}
