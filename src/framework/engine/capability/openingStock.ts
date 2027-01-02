/**
 * THE OPENING STOCK (Questions 19 s4.25): what each Physical product has ready on the Opening Date. A made product counts the hours the Taskbook lays for its
 * Make the products card before the opening (owner, 2026-12-27 20:13 UTC+2, "That is fine", on "Proposal: opening stock counted from the Taskbook's hours"
 * H1 to H3); a product bought in counts what its stock cards dated before the opening serve.
 */
import { breakRuleOf, type BreakRule } from "../legal/BreakRules.ts";
import { holidayPlaceOfOrganisation, publicHolidaysBetween } from "../legal/PublicHolidays.ts";
import { addDays, leaveDays, type PlacingContext } from "./activityPlacement.ts";
import { breakTaken } from "./taskbookBreaks.ts";
import { planPerson, withUnitLane } from "./taskbookPlan.ts";
import { madeBeforeOpening, productionAllowed, productionRate, unitCount, unitHasHours, holdsTheWholePeriod } from "./production.ts";
import type { BusinessActivityValue, BusinessCapabilityValue, BusinessResourceSlotValue } from "./types.ts";
import { calendarWeeksOf } from "../DemandCapacity.ts";

/** Where the Taskbook plans: the public holidays of the Organisation's place and the break rule its staff work under. */
export interface OpeningPlace {
    holidays: ReadonlySet<string>;
    rule: BreakRule | null;
}

/**
 * The OpeningPlace of an Organisation: its public holidays from two years before its Opening Date (the longest planning stage the plan holds) to five years
 * after it (the plan's longest reach), so the making after the opening is laid as the Taskbook lays it too (the sales plan's D2).
 */
export function openingPlaceOf(organisation: { country: string; subdivision: string; addressLine1: string }, openingDate: string): OpeningPlace {
    // (The same place and date answer the same OpeningPlace, read again at every answer: its seven years of public holidays are worked out once (app speed,
    // 2027-01-01). Shared: read it, never change it.)
    const key = [organisation.country, organisation.subdivision, organisation.addressLine1, openingDate].join("|");
    const known = placesKnown.get(key);
    if (known) {
        return known;
    }
    const made = openingPlaceNow(organisation, openingDate);
    if (placesKnown.size >= 8) {
        placesKnown.clear();
    }
    placesKnown.set(key, made);
    return made;
}

const placesKnown = new Map<string, OpeningPlace>();

function openingPlaceNow(organisation: { country: string; subdivision: string; addressLine1: string }, openingDate: string): OpeningPlace {
    const place = holidayPlaceOfOrganisation(organisation);
    const holidays = place && /^\d{4}-\d{2}-\d{2}$/.test(openingDate) ? publicHolidaysBetween(place.lists, addDays(openingDate, -731), addDays(openingDate, 1827)) : [];
    return { holidays: new Set(holidays.map(holiday => holiday.date)), rule: breakRuleOf(organisation.country, organisation.subdivision) };
}

/** What the opening stock reads of the capability. */
type StockCapability = { offering: Pick<BusinessCapabilityValue["offering"], "activities" | "resources"> } & Partial<Pick<BusinessCapabilityValue, "openingHours" | "activities" | "founders" | "resources" | "taskbookChanges" | "usualStarts" | "breaks">>;

/** An ISO date's day number (days since 1970), or null where it is not a date. */
function dayOf(iso: string): number | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86_400_000 : null;
}

/** A day number as an ISO date. */
const isoOf = (day: number): string => new Date(day * 86_400_000).toISOString().slice(0, 10);

const positive = (text: string): number | null => {
    const value = Number(text.trim());
    return text.trim() !== "" && Number.isFinite(value) && value > 0 ? value : null;
};

/**
 * ONE PERSON'S PLAN LAID ONCE FOR THE SAME ANSWERS (app speed, 2027-01-01; Research 12, s4): a person's plan does not depend on the card read from it, yet each
 * making card, before the opening and in each month, planned its people's days again -- Lumen & Loom's two founders 22 times a read for 6 different plans,
 * nine tenths of the documents' whole read -- and every page that reads the documents (the Identity page's cross-System facts, the Foundation's class
 * minimums) read them again at each tick, rating and key, though the plan's answers had not moved. A plan is now kept by what it is laid from, word for
 * word (the person, the activities, the changes, the place's hours and holidays, leave, breaks, the two dates): the same answers hand back the same plan,
 * a changed one is laid anew. The last few are kept. The blocks handed back are shared: read them, never change them.
 */
const plansKnown = new Map<string, ReturnType<typeof planPerson>>();
const PLANS_KEPT = 24;

function plannedOnce(input: Parameters<typeof planPerson>[0], from: string, to: string): ReturnType<typeof planPerson> {
    const key = JSON.stringify([input, from, to], (_name, value: unknown) => value instanceof Set ? [...value].sort() : value instanceof Map ? [...value.entries()] : value);
    const known = plansKnown.get(key);
    if (known) {
        return known;
    }
    const plan = planPerson(input, from, to);
    if (plansKnown.size >= PLANS_KEPT) {
        plansKnown.delete(plansKnown.keys().next().value!);
    }
    plansKnown.set(key, plan);
    return plan;
}

/**
 * THE HOURS THE TASKBOOK LAYS FOR ONE CARD (H1): each day's hours of the card's people -- the founders and the staff, never a partner or a Unit's lane --
 * from `from` to `to`, both included, as the Taskbook plans them: after leave, public holidays, closed days, the other work of the same days and the changes.
 */
function laidDays(capability: StockCapability, card: BusinessActivityValue, from: string, to: string, place: OpeningPlace | undefined): { date: string; personId: string; hours: number }[] {
    const staff = [...capability.offering.resources.filter(slot => slot.category === "hr"), ...(capability.resources?.["hr"] ?? []).flatMap(subsection => subsection.slots)];
    const staffIds = new Set(staff.map(slot => slot.id));
    const founders = capability.founders ?? [];
    const people = card.performerIds.filter(id => staffIds.has(id) || founders.some(founder => founder.id === id));
    if (people.length === 0) {
        return [];
    }
    const activities = [...(capability.activities ?? []).flatMap(category => category.activities), ...capability.offering.activities]
        .map(activity => withUnitLane(activity, capability.offering.resources));
    const context: PlacingContext = { openingHours: capability.openingHours, holidays: place?.holidays ?? new Set<string>() };
    const shared = breakTaken(capability.breaks, staffIds.size > 0) ? capability.breaks : undefined;
    const awayOf = (id: string) => leaveDays(founders.find(founder => founder.id === id)?.datesAway ?? staff.find(slot => slot.id === id)?.datesAway);
    return people.flatMap(personId => plannedOnce({
        personId, activities, changes: capability.taskbookChanges ?? [], context, away: awayOf(personId),
        usualStart: capability.usualStarts?.[personId] ?? "", breaks: staffIds.has(personId) ? place?.rule ?? null : null,
        ...(shared ? { sharedBreak: shared } : {}), ...(staffIds.has(personId) ? { staffBreak: capability.breaks?.staff[personId] } : {})
    }, from, to)
        .filter(block => block.activityId === card.id && !block.isBreak && !block.removed && !block.skipped && block.hours > 0)
        .map(block => ({ date: block.date, personId, hours: block.hours })));
}

/** Units of one card ready by a date: how many, and from when (the Opening Date where they are ready by it). */
interface ReadyUnits {
    units: number;
    from: string;
}

/**
 * WHAT ONE MAKING CARD HAS MADE BEFORE THE OPENING, AND WHEN EACH IS READY (H1 to H3):
 * - The card's people's hours in the Taskbook, from its Start date to the day before the Opening Date, added up (H2: either of them carries on a unit the
 *   other started), never more than the card's Units can take at once (each of them as busy as its busiest person); a crew's are over the crew.
 * - A unit is made when the hours reach its run's hours (the Unit's card's rate). It is ready when it is made and the Delivery card's Calendar Time has passed
 *   since its run began, whichever is later: by the Opening Date it is stock from the opening; later, from that day (H3). A unit still partly made at the
 *   opening is not stock: its hours carry on after it.
 * - A card the Taskbook lays no hours for before the opening (listed, not placed) counts its Team's weekly hours together, spread over its days, as the
 *   card reads (madeBeforeOpening). A Unit with Hrs of its own, or one that runs with nobody at it, keeps madeBeforeOpening's count.
 */
export function madeByTheOpening(
    capability: StockCapability,
    card: BusinessActivityValue,
    openingDate: string,
    calendarWeeks: number,
    place?: OpeningPlace
): ReadyUnits[] {
    const opening = dayOf(openingDate);
    const start = dayOf(card.startDate);
    const unit = capability.offering.resources.find(slot => slot.id === card.production?.unitId);
    if (opening === null || start === null || start >= opening || !unit) {
        return [];
    }
    const rate = productionRate(card, unit);
    const whole = (units: number): ReadyUnits[] => units > 0 ? [{ units, from: openingDate }] : [];
    if (!rate || unitHasHours(unit) || holdsTheWholePeriod(unit)) {
        return whole(madeBeforeOpening(card, unit, openingDate, calendarWeeks, capability.openingHours));
    }
    const crew = unit.machine?.works === "crew" ? positive(unit.machine.crew) ?? 1 : 1;
    const days = laidDays(capability, card, card.startDate, isoOf(opening - 1), place);
    if (days.length === 0) {
        // (Not placed: the Team's hours together, as one (H2).)
        const together = card.performerIds.reduce((sum, id) => sum + (positive(card.hours?.[id] ?? "") ?? 0), 0);
        const pooled = { ...card, performerIds: ["team"], hours: { team: String(together / crew) } };
        return whole(madeBeforeOpening(pooled, unit.machine?.works === "crew" ? { ...unit, machine: { ...unit.machine, works: "one" } } : unit, openingDate, calendarWeeks, capability.openingHours));
    }
    const byPerson = new Map<string, number>();
    days.forEach(day => byPerson.set(day.personId, (byPerson.get(day.personId) ?? 0) + day.hours));
    const total = [...byPerson.values()].reduce((sum, hours) => sum + hours, 0);
    const cap = Math.max(...byPerson.values()) * unitCount(unit);
    const scale = Math.min(1, cap / total) / crew;
    const calendar = Math.max(0, calendarWeeks) * 7;
    const ready = new Map<string, number>();
    const begun = new Map<number, number>();
    let held = 0;
    days.sort((a, b) => a.date.localeCompare(b.date)).forEach(day => {
        const at = dayOf(day.date)!;
        const before = held;
        held += day.hours * scale;
        // (A run begins on the day the hours pass the run before it, and is made on the day they reach its own hours.)
        for (let run = Math.floor(before / rate.hours + 1e-9); run * rate.hours < held - 1e-9; run++) {
            if (!begun.has(run + 1)) {
                begun.set(run + 1, at);
            }
        }
        for (let run = Math.floor(before / rate.hours + 1e-9) + 1; run * rate.hours <= held + 1e-9; run++) {
            const from = isoOf(Math.max(at + 1, Math.ceil((begun.get(run) ?? at) + calendar - 1e-9), opening));
            ready.set(from, (ready.get(from) ?? 0) + rate.units);
        }
    });
    return [...ready.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([from, units]) => ({ units: Math.floor(units + 1e-9), from })).filter(entry => entry.units > 0);
}

/**
 * WHAT A MAKING CARD MAKES IN EACH MONTH, FROM THE HOURS THE TASKBOOK LAYS (the sales plan's D2; owner's go 2026-12-28 15:30 UTC+2, "follow it for calculating
 * precisely the stocks, sales, and break even"): its people's laid hours in each month from `from` to `to` (after leave, public holidays, closed days, the
 * other work of the same days and the changes), at the Unit's rate, never more than its Units take at once, a crew's over the crew -- as madeByTheOpening
 * counts them before the opening. Units carry on from month to month: a run begun in one month is made in the next. Null where the card's Unit has Hrs of
 * its own or runs with nobody at it, or where the Taskbook lays it no hours: the card's own count stands.
 */
export function madeEachMonth(
    capability: StockCapability,
    card: BusinessActivityValue,
    from: string,
    to: string,
    monthOf: (date: string) => number | null,
    place?: OpeningPlace
): Map<number, number> | null {
    const unit = capability.offering.resources.find(slot => slot.id === card.production?.unitId);
    const rate = unit ? productionRate(card, unit) : null;
    if (!unit || !rate || unitHasHours(unit) || holdsTheWholePeriod(unit)) {
        return null;
    }
    const days = laidDays(capability, card, from, to, place);
    if (days.length === 0) {
        return null;
    }
    const crew = unit.machine?.works === "crew" ? positive(unit.machine.crew) ?? 1 : 1;
    const byPerson = new Map<string, number>();
    days.forEach(day => byPerson.set(day.personId, (byPerson.get(day.personId) ?? 0) + day.hours));
    const total = [...byPerson.values()].reduce((sum, hours) => sum + hours, 0);
    const scale = Math.min(1, Math.max(...byPerson.values()) * unitCount(unit) / total) / crew;
    const out = new Map<number, number>();
    let held = 0;
    let made = 0;
    days.sort((a, b) => a.date.localeCompare(b.date)).forEach(day => {
        held += day.hours * scale;
        const now = Math.floor(held / rate.hours + 1e-9) * rate.units;
        const index = monthOf(day.date);
        if (index !== null && now > made) {
            out.set(index, (out.get(index) ?? 0) + now - made);
        }
        made = now;
    });
    return out;
}

/**
 * EACH OFFERING'S OPENING STOCK, by the day it is ready (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C1 and C1b; H1 to H3): only for
 * an Offering whose Type is Physical product (`physical`). Made: what its Production cards (linked to it alone) make before the Opening Date
 * (madeByTheOpening). Bought in or made by a supplier (it has no Production card): the sales its Materials & Stock cards dated before the opening can serve,
 * each card's Qty over what one sale needs of it (DV17, one where not said), the fewest of them -- 120 raincoats and 100 boxes serve 100 sales. Materials a
 * Production card uses are never stock of their own: their cost goes into the units made. Offerings with none are left out.
 */
export function openingStockReady(
    capability: StockCapability & { delivery: Readonly<Record<string, { calendarDays?: string; needs?: Record<string, string> } | undefined>> },
    physical: ReadonlySet<string>,
    openingDate: string,
    place?: OpeningPlace
): Record<string, { made: boolean; ready: ReadyUnits[] }> {
    const opening = dayOf(openingDate);
    if (opening === null) {
        return {};
    }
    const stock: Record<string, { made: boolean; ready: ReadyUnits[] }> = {};
    physical.forEach(offeringId => {
        const delivery = capability.delivery[offeringId];
        const calendarWeeks = calendarWeeksOf(delivery);
        const cards = capability.offering.activities.filter(activity => productionAllowed(activity) && activity.production?.unitId
            && activity.offeringIds.length === 1 && activity.offeringIds[0] === offeringId);
        if (cards.length > 0) {
            const ready = new Map<string, number>();
            cards.forEach(card => madeByTheOpening(capability, card, openingDate, calendarWeeks, place)
                .forEach(entry => ready.set(entry.from, (ready.get(entry.from) ?? 0) + entry.units)));
            if (ready.size > 0) {
                stock[offeringId] = { made: true, ready: [...ready.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([from, units]) => ({ units, from })) };
            }
            return;
        }
        const serves = capability.offering.resources
            .filter((slot: BusinessResourceSlotValue) => slot.group === "materials-stock" && slot.offeringIds.includes(offeringId) && (dayOf(slot.startDate) ?? opening) < opening)
            .map(slot => {
                const quantity = positive(slot.quantity) ?? 0;
                const need = positive(delivery?.needs?.[slot.id] ?? "") ?? 1;
                return Math.floor(quantity / need + 1e-9);
            });
        const least = serves.length > 0 ? Math.min(...serves) : 0;
        if (least > 0) {
            stock[offeringId] = { made: false, ready: [{ units: least, from: openingDate }] };
        }
    });
    return stock;
}

/** EACH OFFERING'S OPENING STOCK, in units (openingStockReady, every ready day added up): the forecast counts in months, so all serve the opening month. */
export function openingStock(
    capability: Parameters<typeof openingStockReady>[0],
    physical: ReadonlySet<string>,
    openingDate: string,
    place?: OpeningPlace
): Record<string, number> {
    return Object.fromEntries(Object.entries(openingStockReady(capability, physical, openingDate, place))
        .map(([offeringId, entry]) => [offeringId, entry.ready.reduce((sum, ready) => sum + ready.units, 0)]));
}
