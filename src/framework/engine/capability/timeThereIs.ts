import { addDays, dayHours, leaveDays, weekdayOf, workingDay, type PlacingContext, type SessionPlacementValue } from "./activityPlacement.ts";
import { breakOn, breakTaken, minutesOf, type TaskbookBreaksValue } from "./taskbookBreaks.ts";
import { plannedOfferings, plansDelivery, steadyActivityHours } from "./activityHours.ts";
import { deliveryAllocation, type DeliveryValue } from "../DemandCapacity.ts";
import type { DateAwayValue } from "./datesAway.ts";
import type { BusinessActivityValue } from "./types.ts";
import type { OpeningHoursValue } from "./openingHours.ts";
import { holidayPlaceOfOrganisation, publicHolidaysBetween } from "../legal/PublicHolidays.ts";

/*
    THE TIME THERE IS (owner, 2026-12-27 17:15 UTC+2: "have you counted the total hours per month (5 days x 8 hrs) - admin for weaving how many throws could be
    created?"; his go 20:13 UTC+2 on the doc "Capacity & Delivery: what the hours should say"; Questions 19 s4.33): from answers already given, never typed --
    each open day's Opening Hours less the break, every day the business is closed (a public holiday it does not open on, a closed special day) and each person's
    Dates Away left out. Information only: a founder still has no limit (s4.19), and the expected sales are never cut to it.
*/

/** A person, and the days of the week their time is counted on where only some are (`days`, as the Taskbook lays their making). */
type Person = { id: string; datesAway?: DateAwayValue[]; days?: ReadonlySet<string> };

/** The hours a month, on average over the year from `from`, the given people can work in the Opening Hours. */
export function timeThereIs(
    people: readonly Person[],
    context: PlacingContext & { breaks?: TaskbookBreaksValue; hasStaff?: boolean },
    from: string
): number {
    const taken = breakTaken(context.breaks, context.hasStaff ?? false);
    let minutes = 0;
    for (const person of people) {
        const away = leaveDays(person.datesAway);
        for (let day = 0, date = from; day < 365; day++, date = addDays(date, 1)) {
            if (away.has(date) || !workingDay(date, context) || (person.days && !person.days.has(weekdayOf(date)))) {
                continue;
            }
            const open = dayHours(date, context.openingHours, context.holidayNames?.get(date));
            const rest = taken ? breakOn(context.breaks, date) : null;
            minutes += Math.max(0, minutesOf(open.to) - minutesOf(open.from) - (rest ? minutesOf(rest.to) - minutesOf(rest.from) : 0));
        }
    }
    return minutes / 60 / 12;
}

/**
 * THE MOST AN OFFERING CAN SELL A MONTH IN THE TIME THERE IS (Questions 19 s4.33), the other Offerings at their expected sales: a session Offering, the
 * sessions its weekly Deliver card gives (52 ÷ 12 a month) at the most a session holds; any other, the time there is of the people who deliver it, less the
 * rest of their month, over the hours one sale needs of them. Whole sales, rounded down; null where it cannot be told.
 */
export function mostSales(
    capability: {
        activities: readonly { activities: readonly BusinessActivityValue[] }[];
        offering: { activities: readonly BusinessActivityValue[] };
        openingHours?: OpeningHoursValue;
        delivery: Record<string, DeliveryValue>;
        founders: readonly Person[];
        sessions?: Record<string, SessionPlacementValue>;
    },
    offeringId: string,
    expected: Readonly<Record<string, number>>,
    timeOf: (people: readonly Person[]) => number,
    staff: readonly Person[] = []
): number | null {
    const delivery = capability.delivery[offeringId];
    const most = Number.parseFloat(delivery?.perSession ?? "");
    if (delivery && delivery.mode !== "monthly" && most > 1) {
        const card = capability.offering.activities.find(activity => activity.offeringActivity === "deliver:" + offeringId && activity.timing === "routine" && !activity.completed);
        return card?.frequency === "weekly" ? Math.floor(52 / 12 * most) : null;
    }
    const allocation = deliveryAllocation(delivery);
    const team = [...capability.founders, ...staff];
    const people = team.filter(person => (allocation[person.id] ?? 0) > 0);
    const perSale = people.reduce((sum, person) => sum + allocation[person.id], 0);
    if (people.length === 0 || perSale <= 0) {
        return null;
    }
    const ids = new Set(people.map(person => person.id));
    const planned = plannedOfferings(capability);
    const theirs = (hours: Record<string, number>) => Object.entries(hours).filter(([id]) => ids.has(id)).reduce((sum, [, value]) => sum + value, 0);
    // (THE DAYS THE SESSIONS TAKE (owner, 2026-12-27 17:15 UTC+2: "5 days x 8 hrs - admin"): a day of the week another Offering's sessions are dated on in
    // the Taskbook, where this Offering's cards lay none of a person's work, is the sessions' day: it leaves their time, and the sessions' card leaves their
    // other work, so the time counted is the days the work is laid on.)
    const making = capability.offering.activities.filter(activity => plansDelivery(activity) && (activity.offeringIds ?? []).includes(offeringId));
    const sessionDays = new Map(capability.offering.activities.flatMap(activity => {
        const other = /^deliver:(.+)$/.exec(activity.offeringActivity ?? "")?.[1];
        const day = other && other !== offeringId && activity.timing === "routine" && !activity.completed ? capability.sessions?.[other]?.day : "";
        return day ? [[activity.id, day] as const] : [];
    }));
    const daysOf = (personId: string): Set<string> | undefined => {
        const laid = new Set<string>(making.flatMap(activity => (activity.placements?.[personId]?.slots ?? []).flatMap(slot => slot.day ? [slot.day] : [])));
        const away = new Set<string>([...sessionDays.values()].filter(day => laid.size > 0 && !laid.has(day)));
        return away.size > 0 ? new Set(["mon", "tue", "wed", "thu", "fri", "sat", "sun"].filter(day => !away.has(day))) : undefined;
    };
    const counted = people.map(person => ({ ...person, days: daysOf(person.id) }));
    const outside = (activity: BusinessActivityValue) => {
        const day = sessionDays.get(activity.id);
        return !!day && counted.every(person => person.days && !person.days.has(day));
    };
    const steady = steadyActivityHours({ ...capability, offering: { activities: capability.offering.activities.filter(activity => !outside(activity)) } });
    // (Their month: every card of theirs on the days counted, and the delivery the other Offerings' expected sales need where no card plans it.)
    const cards = theirs(steady);
    const unplanned = Object.entries(expected).filter(([id]) => id !== offeringId).reduce((sum, [id, volume]) => {
        const shares = deliveryAllocation(capability.delivery[id]);
        return sum + Object.entries(shares).filter(([personId]) => ids.has(personId) && !planned.get(id)?.has(personId)).reduce((total, [, perUnit]) => total + perUnit * volume, 0);
    }, 0);
    // (This Offering's own card hours are the time it is given, so they go back to it.)
    const own = theirs(steadyActivityHours({ activities: [], offering: { activities: capability.offering.activities.filter(activity => plansDelivery(activity) && (activity.offeringIds ?? []).includes(offeringId)) }, openingHours: capability.openingHours }));
    const left = timeOf(counted) - (cards - own) - unplanned;
    return Math.max(0, Math.floor(left / perSale + 1e-9));
}

/**
 * The year the time there is is counted over: the plan's second, its normal level (the first day of plan month 13), with the public holidays of the
 * Organisation's place and its Opening Hours, breaks and staff.
 */
export function timeContext(
    capability: { openingHours?: OpeningHoursValue; breaks?: TaskbookBreaksValue },
    organisation: { country: string; subdivision: string; addressLine1: string },
    planStart: { month: string; year: string },
    hasStaff: boolean
): { context: PlacingContext & { breaks?: TaskbookBreaksValue; hasStaff: boolean }; from: string } {
    const year = Number(planStart.year) + 1;
    const month = Number(planStart.month);
    const from = (Number.isFinite(year) && month >= 1 && month <= 12 ? year : new Date().getUTCFullYear()) + "-" + String(month >= 1 && month <= 12 ? month : 1).padStart(2, "0") + "-01";
    const place = holidayPlaceOfOrganisation(organisation);
    const holidays = place ? publicHolidaysBetween(place.lists, from, addDays(from, 365)) : [];
    return {
        context: { openingHours: capability.openingHours, holidays: new Set(holidays.map(entry => entry.date)), holidayNames: new Map(holidays.map(entry => [entry.date, entry.name])), breaks: capability.breaks, hasStaff },
        from
    };
}
