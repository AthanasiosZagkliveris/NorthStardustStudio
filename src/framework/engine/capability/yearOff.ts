import { holidayPlaceOfOrganisation, holidayWeekdays } from "../legal/PublicHolidays.ts";
import { publicHolidaysInsideLeave, weekdaysAway, type DateAwayValue } from "./datesAway.ts";

/**
 * THE WEEKS OFF, MONTH BY MONTH (the merged time plan, holidays 5; Questions 19 s4.18): a person's days off in each month of the plan -- the public holidays
 * that fall in it (unless the organisation is open on them), the dated Holidays in it, and an equal twelfth of the rest of the year's Weeks Off --, and the
 * year's days off all told. In GB the Weeks Off hold the bank holidays (GOV.UK, "Holiday entitlement"); elsewhere public holidays come on top of them.
 * Weekdays only, five a week: 260 a year, 21.67 a month.
 */
const WORKING_DAYS_A_YEAR = 260;

interface OrganisationPlace {
    country: string;
    subdivision: string;
    addressLine1: string;
    openOnPublicHolidays?: boolean;
}

/** One year's days off: its public-holiday weekdays kept closed, its dated Holiday weekdays (not public holidays), and the days off all told. */
function yearOff(weeksOff: string | undefined, rows: readonly DateAwayValue[] | undefined, organisation: OrganisationPlace, year: number) {
    const weeks = Math.min(52, Math.max(0, Number.parseFloat(weeksOff ?? "") || 0));
    const from = year + "-01-01", to = year + "-12-31";
    const place = holidayPlaceOfOrganisation(organisation);
    const closed = organisation.openOnPublicHolidays || !place ? [] : holidayWeekdays(place.lists, from, to);
    const closedSet = new Set(closed);
    const dated = weekdaysAway(rows ?? [], "holiday", from, to).filter(day => !closedSet.has(day));
    const leave = weeks * 5;
    // (GB: the bank holidays the business closes on are days of the leave, never fewer days off than they; elsewhere they come on top.)
    const total = publicHolidaysInsideLeave(organisation.country) ? Math.max(leave, closed.length) : leave + closed.length;
    return { closed, dated, total, spread: Math.max(0, total - closed.length - dated.length) };
}

/** The Weeks Off a year with the public holidays on top counted in (GB: unchanged), for a figure that takes an average month: the weeks as text, as typed. */
export function weeksOffWithHolidays(weeksOff: string | undefined, organisation: OrganisationPlace, year: number): string | undefined {
    const { total } = yearOff(weeksOff, [], organisation, year);
    const weeks = Number.parseFloat(weeksOff ?? "") || 0;
    return Math.abs(total / 5 - weeks) < 1e-9 ? weeksOff : String(Math.round(total / 5 * 100) / 100);
}

/**
 * The share of each plan month's working time a person is off (0 to 1), from the plan's first month (`startOrdinal`: year * 12 + month - 1) for `length`
 * months. Its average over a year is the year's days off over 260.
 */
export function monthlyOffShares(person: { timeOff?: string; datesAway?: readonly DateAwayValue[] }, organisation: OrganisationPlace, startOrdinal: number, length: number): number[] {
    const years = new Map<number, ReturnType<typeof yearOff>>();
    const shares: number[] = [];
    for (let index = 0; index < length; index++) {
        const ordinal = startOrdinal + index;
        const year = Math.floor(ordinal / 12);
        const month = String(ordinal % 12 + 1).padStart(2, "0");
        if (!years.has(year)) {
            years.set(year, yearOff(person.timeOff, person.datesAway, organisation, year));
        }
        const off = years.get(year)!;
        const inMonth = (days: readonly string[]) => days.filter(day => day.slice(5, 7) === month).length;
        const days = inMonth(off.closed) + inMonth(off.dated) + off.spread / 12;
        shares.push(Math.min(1, days / (WORKING_DAYS_A_YEAR / 12)));
    }
    return shares;
}

/**
 * A capability with every founder's and Staff card's Weeks Off raised by the public holidays that come on top of them (holidays 5): what the figures that
 * take an average month read (delivery hours, cost per hour, capacity). The card itself keeps what was typed.
 */
export function withPublicHolidayWeeks<C extends {
    founders: readonly { timeOff?: string }[];
    resources?: Readonly<Record<string, readonly { slots: readonly { timeOff?: string }[] }[]>>;
    offering?: { resources: readonly { category: string; timeOff?: string }[] };
}>(capability: C, organisation: OrganisationPlace | undefined, year: number): C {
    if (!organisation || !holidayPlaceOfOrganisation(organisation)) {
        return capability;
    }
    const raise = <T extends { timeOff?: string }>(card: T): T => {
        const timeOff = weeksOffWithHolidays(card.timeOff, organisation, year);
        return timeOff === card.timeOff ? card : { ...card, timeOff };
    };
    return {
        ...capability,
        founders: capability.founders.map(raise),
        ...(capability.resources ? { resources: Object.fromEntries(Object.entries(capability.resources).map(([group, subsections]) => [group, group === "hr" ? subsections.map(subsection => ({ ...subsection, slots: subsection.slots.map(raise) })) : subsections])) } : {}),
        ...(capability.offering ? { offering: { ...capability.offering, resources: capability.offering.resources.map(slot => slot.category === "hr" ? raise(slot) : slot) } } : {})
    };
}
