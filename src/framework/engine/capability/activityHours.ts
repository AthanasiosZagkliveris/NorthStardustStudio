/**
 * THE HOURS THE ACTIVITIES TAKE, by person and month (the time budget, T1; owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.7).
 * An activity with no end date takes its hours every month from its start; one with an end date takes its hours in all, spread evenly over the months from
 * its start to its end. A month before the plan's first counts nothing: the plan begins at month 0.
 */
import { type BusinessActivityValue, type BusinessCapabilityValue } from "./types.ts";
import { offeringLimits, timeOffShare } from "../DemandCapacity.ts";
import { offeringFractions } from "./offeringShares.ts";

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

/** What an activity's hours read: its name, its Team, its dates, its hours by person and the Offerings it serves. */
type HoursActivity = Pick<BusinessActivityValue, "name" | "performerIds" | "startDate" | "endDate" | "hours" | "offeringIds" | "offeringShares">;

/** The capability as the hours read it: Infrastructure's and the Offerings' activities, and the channels' hours (`channelActivities`) where given. */
type HoursCapability = {
    activities: readonly { activities: readonly HoursActivity[] }[];
    offering: { activities: readonly HoursActivity[] };
    channelActivities?: readonly HoursActivity[];
};

function everyActivity(capability: HoursCapability): HoursActivity[] {
    return [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities, ...(capability.channelActivities ?? [])];
}

/**
 * THE CHANNELS' HOURS AS ONGOING ACTIVITIES (channel cards, B8; owner, 2026-12-15 10:03 UTC "Yes"): each channel with hours given is one activity with no
 * end date, its Team the people with hours, serving the channel's Offerings (all of them, an id no Offering has, reads as shared by every Offering). Added to
 * the capability as `channelActivities`, they come out of each person's working hours before delivery and stand in the Offerings' full cost.
 */
export function channelActivities(engagement: { segments: readonly { channels: readonly { name: string; offerings: readonly string[]; hours?: Record<string, string> }[] }[] }): HoursActivity[] {
    return engagement.segments.flatMap(segment => segment.channels)
        .filter(channel => Object.keys(channel.hours ?? {}).length > 0)
        .map(channel => ({ name: channel.name.trim() || "A channel", performerIds: Object.keys(channel.hours ?? {}), startDate: "", endDate: "", hours: channel.hours, offeringIds: [...channel.offerings], offeringShares: {} }));
}

/** The capability with its channels' hours (`channelActivities`) beside its activities, for everything that counts a person's hours. */
export function withChannelHours<C extends object>(capability: C, engagement: Parameters<typeof channelActivities>[0]): C & { channelActivities: HoursActivity[] } {
    return { ...capability, channelActivities: channelActivities(engagement) };
}

/**
 * A person's activity hours in a steady month (the time budget, T7; Questions 19 s4.9): every ongoing activity's hours a month (one with no End date), by
 * person, across Infrastructure's and the Offerings' activities. What the delivery hours a month leave out; a dated activity's hours show month by month in
 * the time budget (T3), not here.
 */
export function steadyActivityHours(capability: HoursCapability): Record<string, number> {
    const total: Record<string, number> = {};
    for (const activity of everyActivity(capability)) {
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
    for (const activity of everyActivity(capability)) {
        if (activity.endDate) {
            continue;
        }
        const linked = (activity.offeringIds ?? []).filter(id => offeringIds.includes(id));
        const fractions = linked.length > 0
            ? offeringFractions(linked, activity.offeringShares ?? {}, { hours: deliveryWeights, revenue: {} })
            : sharedFractions;
        const into = linked.length > 0 ? "own" : "shared";
        for (const [personId, text] of Object.entries(activity.hours ?? {})) {
            const hours = Number.parseFloat(text);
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
 * Delivery reads -- each founder's delivery hours (less their activities), each Staff, Partner or Supplier's hours a month (less a Staff card's Time Off
 * and their activities), and the equipment the Delivery card names. Expected Sales' Capacity source and its note read it, so they say the same limit as
 * the Delivery card. Smallest first.
 */
export function offeringLimitsOf(capability: BusinessCapabilityValue & { channelActivities?: HoursActivity[] }, offeringId: string): ReturnType<typeof offeringLimits> {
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
            hoursAvailable: Number.isFinite(given) && given > 0 ? Math.max(0, given * (1 - timeOffShare((person as { timeOff?: string }).timeOff)) - (steady[person.id] ?? 0)) : null
        };
    });
    const linked = capability.offering.resources.filter(card => card.offeringIds.includes(offeringId) && (card.category === "equipment" || card.category === "workspace"));
    const equipment = linked.find(card => card.id === delivery?.equipmentId) ?? (linked.length === 1 ? linked[0] : undefined);
    return offeringLimits(foundersWithActivityHours(capability), delivery, external, equipment?.name.trim() ?? "");
}
