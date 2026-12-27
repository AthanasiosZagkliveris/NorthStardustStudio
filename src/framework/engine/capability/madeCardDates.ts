/**
 * THE DATES TILES WORKS OUT (the Offering-made cards plan, step 5 and 6; owner, 2026-12-27 01:54 UTC+2: "Is there any reason to keep the plan start..."): a card
 * whose Starts is Before Opening Date or the Opening Date, or whose Ends is the Opening Date, has its dates written here, again whenever what they read moves;
 * once the founder picks On a date, theirs stand.
 *
 * Each Offering's cards wait for one another (the doc's section 2, "Each card waits for the one before it"):
 * - Make the products starts early enough to make the first month's sales by the Opening Date, at its Makes per week; where either is not known yet, on the
 *   Opening Date.
 * - Suppliers & stock starts at the first order: the making's Start less the longest Lead weeks of the suppliers on its Team (the Opening Date's, where
 *   another business makes it).
 * - Find suppliers & agree terms ends the day before that first order; Set up the workshop ends the day before the making starts (a Service: before the
 *   Opening Date). Both start at the plan's first month.
 * - Every other card Before Opening Date starts at the plan's first month, since nothing comes before it to work back from.
 * A routine that Ends on the Opening Date ends the day before it.
 */
import type { BusinessActivityValue, BusinessCapabilityValue } from "./types.ts";
import { productionMakes } from "./production.ts";

export interface MadeCardDatesInput {
    /** The plan's first day (an ISO date, "" until known). */
    planStart: string;
    /** The Opening Date (an ISO date, "" until given). */
    opening: string;
    /** Each Offering's units sold in the Opening Date's month, by Offering id, where the Sales Forecast gives them. */
    firstMonthUnits?: Readonly<Record<string, number>>;
}

const DAY = 86400000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const timeOf = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date + "T00:00:00Z") : null;
/** The day before an ISO date, "" for none. */
export const dayBefore = (date: string) => timeOf(date) === null ? "" : iso((timeOf(date) as number) - DAY);
const weeksBefore = (date: string, weeks: number) => timeOf(date) === null ? "" : iso((timeOf(date) as number) - Math.round(weeks * 7) * DAY);
const earlier = (a: string, b: string) => !a ? b : !b ? a : a < b ? a : b;

/** The capability's cards with their worked-out dates (only the cards `only` names, where given); the same object where nothing moves. */
export function madeCardDates(capability: BusinessCapabilityValue, input: MadeCardDatesInput, only?: ReadonlySet<string>): BusinessCapabilityValue {
    const opening = input.opening;
    const planStart = input.planStart || opening;
    const all = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
    const cardOf = (key: string) => all.find(activity => activity.offeringActivity === key);
    const leadWeeks = (activity: BusinessActivityValue) => Math.max(0, ...activity.performerIds.map(id => {
        const supplier = [...capability.providers, ...capability.offering.providers].find(partner => partner.id === id);
        const weeks = Number.parseFloat(supplier?.leadWeeks ?? "");
        return Number.isFinite(weeks) && weeks > 0 ? weeks : 0;
    }));
    /** When an Offering's making starts: Before Opening Date worked back from the first month's sales, else its own Starts. */
    const makeStart = (offeringId: string): string => {
        const make = cardOf("make:" + offeringId);
        if (!make) {
            return "";
        }
        if (make.startsOn !== "before") {
            return make.startsOn === "opening" ? opening : make.startDate;
        }
        const unit = capability.offering.resources.find(slot => slot.id === make.production?.unitId);
        const perMonth = productionMakes(make, unit, capability.openingHours)?.perMonth ?? null;
        const units = input.firstMonthUnits?.[offeringId] ?? 0;
        if (!opening || perMonth === null || perMonth <= 0 || units <= 0) {
            return opening;
        }
        // (Its Makes per week, from the month figure: 4.33 a month is 1 a week; then the weeks each one takes from start to ready, its Capacity & Delivery
        // Duration, as the opening stock counts them (madeBeforeOpening).)
        const perWeek = Math.round(perMonth * 12 / 52 * 100) / 100;
        const calendarWeeks = Math.max(0, Number.parseFloat(capability.delivery[offeringId]?.duration ?? "") || 0);
        // (Never held to the plan's first month: the stock made before it is the opening stock, at cost.)
        return weeksBefore(opening, Math.ceil(units / perWeek + calendarWeeks - 1e-9));
    };
    /** When an Offering's first order goes in: its Suppliers & stock's Start. */
    const stockStart = (offeringId: string): string => {
        const stock = cardOf("stock:" + offeringId);
        if (!stock) {
            return "";
        }
        if (stock.startsOn !== "before") {
            return stock.startsOn === "opening" ? opening : stock.startDate;
        }
        const from = makeStart(offeringId) || opening;
        return weeksBefore(from, leadWeeks(stock));
    };
    const datesOf = (activity: BusinessActivityValue): Partial<BusinessActivityValue> => {
        const [cardId, offeringId] = (activity.offeringActivity ?? "").split(/:(.*)/s);
        const out: Partial<BusinessActivityValue> = {};
        if (activity.timing === "routine") {
            if (activity.startsOn === "opening") {
                out.startDate = opening;
            } else if (activity.startsOn === "before") {
                out.startDate = cardId === "make" ? makeStart(offeringId) : cardId === "stock" ? stockStart(offeringId) : planStart;
            }
            if (activity.endsOn === "opening") {
                out.endDate = dayBefore(opening);
                // (Never starting after it ends: a plan whose first month is the Opening Date's.)
                if (activity.startsOn === "before" && out.startDate && out.endDate && out.startDate > out.endDate) {
                    out.startDate = out.endDate;
                }
            }
        } else if (activity.timing === "one-off" && activity.startsOn === "before") {
            const waitsFor = cardId === "workshop" ? makeStart(offeringId) : cardId === "suppliers" ? (stockStart(offeringId) || makeStart(offeringId)) : "";
            const end = dayBefore(waitsFor || opening);
            out.endDate = end;
            out.startDate = earlier(planStart, end);
        }
        return Object.fromEntries(Object.entries(out).filter(([key, value]) => value !== "" && value !== activity[key as keyof BusinessActivityValue]));
    };
    let changed = false;
    const follow = (activity: BusinessActivityValue) => {
        if (only && !only.has(activity.id)) {
            return activity;
        }
        const patch = datesOf(activity);
        if (Object.keys(patch).length === 0) {
            return activity;
        }
        changed = true;
        return { ...activity, ...patch };
    };
    const activities = capability.activities.map(category => ({ ...category, activities: category.activities.map(follow) }));
    const offering = capability.offering.activities.map(follow);
    return changed ? { ...capability, activities, offering: { ...capability.offering, activities: offering } } : capability;
}

/**
 * A CARD THAT STARTS BEFORE THE ONE IT WAITS FOR HAS ENDED (the Review item of step 5), each with its words: Find suppliers & agree terms before the first
 * order, Set up the workshop before the making; Suppliers & stock after the making starts.
 */
export function madeCardOrderFaults(capability: BusinessCapabilityValue): { id: string; text: string }[] {
    const all = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities].filter(activity => !activity.completed);
    const byKey = new Map(all.filter(activity => activity.offeringActivity).map(activity => [activity.offeringActivity as string, activity]));
    const faults: { id: string; text: string }[] = [];
    const named = (activity: BusinessActivityValue) => "“" + (activity.name.trim() || "Unnamed activity") + "”";
    byKey.forEach((activity, key) => {
        const [cardId, offeringId] = key.split(/:(.*)/s);
        const stock = byKey.get("stock:" + offeringId);
        const make = byKey.get("make:" + offeringId);
        const last = activity.endDate || activity.startDate;
        if (cardId === "suppliers" && stock?.startDate && last && last >= stock.startDate) {
            faults.push({ id: activity.id, text: named(activity) + " ends after " + named(stock) + " starts: the terms are agreed before the first order." });
        }
        if (cardId === "workshop" && make?.startDate && last && last >= make.startDate) {
            faults.push({ id: activity.id, text: named(activity) + " ends after " + named(make) + " starts: the machines are installed and tested before any making." });
        }
        if (cardId === "stock" && make?.startDate && activity.startDate && activity.startDate > make.startDate) {
            faults.push({ id: activity.id, text: named(activity) + " starts after " + named(make) + ": the materials are ordered before the making." });
        }
    });
    return faults;
}

/** An ISO date as the app writes it in a sentence: 10/03/2025. */
const madeDateText = (iso: string): string => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
    return match ? match[3] + "/" + match[2] + "/" + match[1] : iso;
};

/** The dates Tiles worked out for a card, in a line under its Starts and Ends ("From 01/02/2027 to 31/03/2027"); "" where the founder gives them. */
export function workedOutDatesLine(activity: Pick<BusinessActivityValue, "timing" | "startsOn" | "endsOn" | "startDate" | "endDate">): string {
    const start = activity.startsOn && activity.startDate ? "From " + madeDateText(activity.startDate) : "";
    const end = (activity.timing === "one-off" && activity.startsOn) || activity.endsOn === "opening" ? activity.endDate : "";
    return start && end ? start + " to " + madeDateText(end) : start ? start : end ? "Until " + madeDateText(end) : "";
}
