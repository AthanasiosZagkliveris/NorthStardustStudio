/**
 * THE HOURS THE ACTIVITIES TAKE, by person and month (the time budget, T1; owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.7).
 * A routine takes its hours each time its Frequency comes round, every month from its start (an average month: `routineMonthFactor`); a one-off takes its
 * hours in all, spread evenly over the months from its start to its end. A month before the plan's first counts nothing: the plan begins at month 0.
 */
import { ACTIVITY_FREQUENCIES, type BusinessActivityValue, type BusinessCapabilityValue } from "./types.ts";
import { openDaysAWeek, type OpeningHoursValue } from "./openingHours.ts";
import { customersPerSession, type DeliveryValue, offeringLimits } from "../DemandCapacity.ts";
import { offeringFractions } from "./offeringShares.ts";
import { productionLimit } from "./production.ts";

type PlanMonth = { month: string; year: string };
type TimedActivity = Pick<BusinessActivityValue, "performerIds" | "startDate" | "endDate" | "hours"> & Partial<Pick<BusinessActivityValue, "timing" | "frequency" | "completed" | "endsOn">>;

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
export function activitySteady(activity: TimedActivity): boolean {
    return activityRepeats(activity) && !(activity.timing === "routine" && (activity.completed || activity.endsOn));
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
    // (A routine that Ends comes round up to the month of its End date, that month included.)
    const ended = repeats && activity.timing === "routine" && (activity.completed || activity.endsOn) ? (activity.endDate ? monthIndex(activity.endDate, start) : -1) : null;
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
/**
 * A CARD THAT PLANS AN OFFERING'S DELIVERY (owner, 2026-12-27 20:13 UTC+2, his go on the doc "Capacity & Delivery: what the hours should say"; Questions 19
 * s4.33): Make the products, Deliver the session or the work, or a Production card. The Delivery card says the hours one sale needs; this card puts them in
 * the week. The two are compared, never added.
 */
export function plansDelivery(activity: Pick<BusinessActivityValue, "offeringActivity"> & { production?: unknown }): boolean {
    return Boolean(activity.production) || /^(make|deliver):/.test(activity.offeringActivity ?? "");
}

/**
 * The Offerings whose delivery a running card plans (`plansDelivery`), each with the people that card gives Team hours: their hours of it come from the
 * card, not from the sales. Someone the card leaves out still carries their part of each sale.
 */
export function plannedOfferings(capability: { offering: { activities: readonly BusinessActivityValue[] } }): Map<string, Set<string>> {
    const result = new Map<string, Set<string>>();
    for (const activity of capability.offering.activities) {
        if (!plansDelivery(activity) || !activitySteady(activity)) {
            continue;
        }
        const people = Object.entries(activity.hours ?? {}).filter(([personId, text]) => activity.performerIds.includes(personId) && Number.parseFloat(text) > 0).map(([personId]) => personId);
        for (const offeringId of people.length > 0 ? activity.offeringIds ?? [] : []) {
            const entry = result.get(offeringId) ?? (result.set(offeringId, new Set()), result.get(offeringId)!);
            people.forEach(personId => entry.add(personId));
        }
    }
    return result;
}

/**
 * THE SESSIONS THE TASKBOOK DATES (owner, 2026-12-18 16:13 UTC+2, the average where nothing else says; Questions 19 s4.33): the sessions a month that an
 * Offering's running Deliver card puts in the week (Weekly 4.33), 0 where no such card runs.
 */
export function datedSessions(capability: { offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue }, offeringId: string): number {
    const card = capability.offering.activities.find(activity => activity.offeringActivity === "deliver:" + offeringId && activity.timing === "routine" && activitySteady(activity));
    return card ? routineMonthFactor(card, capability.openingHours) : 0;
}

/** The people the plan counts in one session of an Offering at `places` sold a month: shared over the sessions the Taskbook dates, else the average (`customersPerSession`). */
export function peopleASession(
    capability: { delivery: Record<string, DeliveryValue | undefined>; offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue },
    offeringId: string,
    places: number
): number {
    const sessions = datedSessions(capability, offeringId);
    return customersPerSession(capability.delivery[offeringId], sessions > 0 && places > 0 ? places / sessions : null);
}

/**
 * Each person's Team hours, a steady month, on the cards that plan one Offering's delivery: who does its work, in what share (the Delivery card holds one
 * total; owner, 2026-12-27 17:15 UTC+2, "I prefer the total time instead of each person").
 */
export function plannedShares(capability: { offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue }, offeringId: string): Record<string, number> {
    // (A card that plans several Offerings gives each an equal part, as the Capacity band reads it: `monthByWork`.)
    const result: Record<string, number> = {};
    for (const card of capability.offering.activities.filter(activity => plansDelivery(activity) && (activity.offeringIds ?? []).includes(offeringId))) {
        const parts = Math.max(1, card.offeringIds.length);
        for (const [personId, hours] of Object.entries(steadyActivityHours({ activities: [], offering: { activities: [card] }, openingHours: capability.openingHours }))) {
            result[personId] = (result[personId] ?? 0) + hours / parts;
        }
    }
    return result;
}

/**
 * THE DELIVERY CARD'S ONE TOTAL, SHARED OUT (owner, 2026-12-27 17:15 UTC+2: "I prefer the total time instead of each person"; 20:13 UTC+2, his go; Questions 19
 * s4.33): the hours one sale or session needs, whoever does them (`effort`), shared by each person's Team hours on the cards that plan the Offering; with no
 * such card, by the shares saved before; then by the people named, equally; with nobody, left to the founders together (""). A card that says each person's
 * hours and no total keeps them as they are.
 */
export function withDeliveryShares<T extends { delivery: Record<string, DeliveryValue>; offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue }>(capability: T): T {
    let changed = false;
    const delivery = Object.fromEntries(Object.entries(capability.delivery).map(([offeringId, entry]) => {
        const total = Number.parseFloat(entry.effort);
        if (!Number.isFinite(total) || total <= 0) {
            return [offeringId, entry];
        }
        const typed = Object.fromEntries(Object.entries(entry.hours).map(([personId, text]) => [personId, Number.parseFloat(text)]).filter(([, hours]) => Number.isFinite(hours as number) && (hours as number) > 0)) as Record<string, number>;
        const planned = plannedShares(capability, offeringId);
        const weights = Object.keys(planned).length > 0 ? planned
            : Object.keys(typed).length > 0 ? typed
                : Object.fromEntries((entry.deliverers.length > 0 ? entry.deliverers : [""]).map(personId => [personId, 1]));
        const sum = Object.values(weights).reduce((all, hours) => all + hours, 0);
        changed = true;
        return [offeringId, { ...entry, hours: Object.fromEntries(Object.entries(weights).map(([personId, hours]) => [personId, String(Math.round(total * hours / sum * 10000) / 10000)])) }];
    }));
    return changed ? { ...capability, delivery } : capability;
}

/** What a group of people's steady month serves: each Offering, the work for several, the business itself. */
interface MonthByWork {
    /** Each Offering: the hours its expected sales need (`needed`), the hours its planning cards give (`planned`), its own other activities (`own`). */
    offerings: Record<string, { needed: number; planned: number; own: number }>;
    /** Activities that serve several Offerings. */
    shared: number;
    /** Activities that serve no Offering: the business itself. */
    business: number;
}

/**
 * THE MONTH BY WHAT IT SERVES (owner, 2026-12-27 14:55 UTC+2: "Which sales? Why do you mix them?"; his go 20:13 UTC+2; Questions 19 s4.33): these people's
 * steady month, each Offering on its own, then the work for several, then the business itself. An Offering a card plans counts that card's hours, one no card
 * plans the hours its sales need (`needed`, by person, a month); `needed` is kept beside for the comparison, never added.
 */
export function monthByWork(
    capability: { activities: readonly { activities: readonly BusinessActivityValue[] }[]; offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue },
    people: ReadonlySet<string>,
    needed: Readonly<Record<string, Readonly<Record<string, number>>>>
): MonthByWork {
    const result: MonthByWork = { offerings: {}, shared: 0, business: 0 };
    const entry = (offeringId: string) => result.offerings[offeringId] ?? (result.offerings[offeringId] = { needed: 0, planned: 0, own: 0 });
    const planned = plannedOfferings(capability);
    for (const activity of [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]) {
        if (!activitySteady(activity)) {
            continue;
        }
        const factor = routineMonthFactor(activity, capability.openingHours);
        const hours = Object.entries(activity.hours ?? {})
            .filter(([personId]) => people.has(personId) && activity.performerIds.includes(personId))
            .reduce((sum, [, text]) => sum + Math.max(0, Number.parseFloat(text) || 0) * factor, 0);
        if (hours <= 0) {
            continue;
        }
        const offerings = activity.offeringIds ?? [];
        if (plansDelivery(activity)) {
            offerings.forEach(offeringId => { entry(offeringId).planned += hours / offerings.length; });
        } else if (offerings.length === 1) {
            entry(offerings[0]).own += hours;
        } else if (offerings.length > 1) {
            result.shared += hours;
        } else {
            result.business += hours;
        }
    }
    for (const [offeringId, byPerson] of Object.entries(needed)) {
        const plannedPeople = planned.get(offeringId);
        for (const [personId, hours] of Object.entries(byPerson)) {
            if (!(personId === "" || people.has(personId)) || hours <= 0) {
                continue;
            }
            entry(offeringId).needed += hours;
            // (Someone no card plans carries the needed hours as their month.)
            if (!plannedPeople || (personId !== "" && !plannedPeople.has(personId))) {
                entry(offeringId).planned += hours;
            }
        }
    }
    return result;
}

export function steadyActivityHours(capability: { activities: readonly { activities: readonly BusinessActivityValue[] }[]; offering: { activities: readonly BusinessActivityValue[] }; openingHours?: OpeningHoursValue }, options: { withoutPlanning?: boolean } = {}): Record<string, number> {
    const total: Record<string, number> = {};
    for (const activity of [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]) {
        if (!activitySteady(activity) || (options.withoutPlanning && plansDelivery(activity))) {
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
        // (A card that plans an Offering's delivery is its delivery, counted from the Delivery card: never again as an activity of it.)
        if (!activitySteady(activity) || plansDelivery(activity)) {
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
 * Weeks Off, s4.21), and what its Production activity cards make (production.ts). Expected Sales' Capacity source and its note read it, so they say the same limit as
 * the Delivery card. Smallest first.
 */
export function offeringLimitsOf(capability: BusinessCapabilityValue, offeringId: string): ReturnType<typeof offeringLimits> {
    const delivery = capability.delivery[offeringId];
    // (Less their other activities: a card that plans the delivery is the delivery's own hours, which the limit compares with what they can give.)
    const steady = steadyActivityHours(capability, { withoutPlanning: true });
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
    return offeringLimits(delivery, external, productionLimit(capability, offeringId));
}
