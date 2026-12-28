/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { type CostLine } from "./costs.ts";
import { offeringCosts } from "./offeringCosts.ts";
import { type StreamAnalysis } from "./breakEven.ts";
import { deliveryShare } from "./revenue.ts";
import { activityHoursByOffering, activitySteady, peopleASession, plannedOfferings, steadyActivityHours } from "../capability/activityHours.ts";
import { laidHoursByPerson, type OpeningPlace, type StockCapability } from "../capability/openingStock.ts";
import { addDays } from "../capability/activityPlacement.ts";
import type { RevenueStreamValue } from "./revenueStored.ts";
import { deliveryAllocation, type DeliveryValue, staffWithHours } from "../DemandCapacity.ts";

/* ==========================================================
   The cost of each Offering (Questions 20, 15.2)
========================================================== */

/** One Offering's sale: what it is sold for, what it costs, and what is left. */
interface OfferingEconomicsRow {
    streamId: string;
    offeringId: string;
    /** The price of one, as break even counts it (a recurring charge: a month of one client). */
    price: number | null;
    /** The delivery charge counted in that price, for one sale (0 where none is charged): the price as typed is price less this. */
    delivery: number;
    /** Sales a month at the normal level (a recurring Offering: its active clients). */
    sales: number;
    /** Its own costs of each sale: materials, per-order and per-project costs, the fees of the channels it sells through. */
    direct: number;
    /** The founders' delivery hours one sale takes (Capacity & Delivery); null where none is given. */
    hours: number | null;
    /** The running costs a month that serve this Offering alone (its own tools and equipment). */
    ownMonthly: number;
    /** Its share of the running costs, for one sale. */
    runningOfOne: number;
    /** How the shared running costs reached it: by the hours one sale takes, or (no hours given) by its share of the revenue. */
    sharedBy: "hours" | "revenue";
    full: number;
    /** The share of the price its fees take, inside the direct cost (break even's `feeShare`). */
    feeShare: number;
    /** Price less the direct cost: what one sale gives towards the running costs. */
    contribution: number | null;
    /** (Price less the full cost) as a share of the price. */
    margin: number | null;
}

interface OfferingEconomics {
    /** The running costs a month, all of them. */
    running: number;
    /** Those that serve one Offering alone, together. */
    own: number;
    /** The rest, shared among the Offerings. */
    shared: number;
    /** The hours the running costs are shared over a month: the founders' hours their work takes at the expected sales, and the staff's Working Hours. */
    hoursAvailable: number | null;
    /** The shared running costs for each of those hours. */
    rate: number | null;
    rows: OfferingEconomicsRow[];
}

/**
 * A STREAM'S SALES IN AN AVERAGE MONTH OF A YEAR (owner, 2026-12-29 00:32 UTC+2, "calculate properly the costs"; Questions 20 s15.2): its ordinary month and
 * its event sales (`dated`, the fair's in November: S7) spread over the year's twelve months, so the throws sold at the fair share the running costs as the
 * others do. IAS 2 para 13 takes the output "expected to be achieved on average over a number of periods or seasons". Lumen's throws: 16.88 + 24 / 12 = 18.88.
 */
export function salesAMonth(entry: { volume: number; stream: Pick<RevenueStreamValue, "dated"> }): number {
    const dated = entry.stream.dated ?? [];
    const years = new Set(dated.map(run => String(run.month.year)));
    const events = years.size > 0 ? dated.reduce((sum, run) => sum + Math.max(0, run.volume), 0) / years.size / 12 : 0;
    return Math.max(0, entry.volume) + events;
}

/**
 * THE COST OF EACH OFFERING (Questions 20, 15.2; owner, 2026-11-21 00:56 UTC+2: "It would have been better to define the costs of each offering"), time-driven
 * activity-based costing with the founders' delivery hours as the one driver (Kaplan and Anderson, 2004): the running costs that serve one Offering alone are
 * its own; the rest are shared at a rate for each delivery hour AVAILABLE, so each Offering carries only the time it takes and hours left over stay free;
 * an Offering with no hours per sale takes its share by its revenue. The direct cost is break even's (`StreamAnalysis.variable`). How the running costs are
 * shared changes each Offering's cost, never the total profit.
 */
export function offeringEconomics(
    outlook: { inputs: { fixed: number; ownWear?: Record<string, number> }; streams: readonly StreamAnalysis[] },
    lines: CostLine[],
    hoursAvailable: number | null,
    hoursPerSale: Record<string, number | null>
): OfferingEconomics {

    const running = Math.max(0, outlook.inputs.fixed);
    const offeringIds = [...new Set(outlook.streams.map(entry => entry.stream.offeringId).filter(Boolean))];
    // (Its own costs a month, the wear of the assets linked to it too: P2.)
    const ownOf = Object.fromEntries(offeringIds.map(id => [id, offeringCosts(lines, id).fixedMonthly + (outlook.inputs.ownWear?.[id] ?? 0)]));
    const own = Math.min(running, offeringIds.reduce((sum, id) => sum + ownOf[id], 0));
    const shared = Math.max(0, running - own);
    const rate = hoursAvailable !== null && hoursAvailable > 0 ? shared / hoursAvailable : null;
    const totalRevenue = outlook.streams.reduce((sum, entry) => sum + entry.revenue, 0);
    // (An Offering with more than one stream: its own costs are shared by its streams' revenue.)
    const offeringRevenue = (id: string) => outlook.streams.filter(entry => entry.stream.offeringId === id).reduce((sum, entry) => sum + entry.revenue, 0);

    const rows = outlook.streams.map(entry => {
        const id = entry.stream.offeringId;
        const hours = hoursPerSale[id] ?? null;
        const streamShare = offeringRevenue(id) > 0 ? entry.revenue / offeringRevenue(id) : 1;
        const ownMonthly = (ownOf[id] ?? 0) * streamShare;
        const sales = salesAMonth(entry);
        const ownOfOne = sales > 0 ? ownMonthly / sales : 0;
        const byHours = hours !== null && hours > 0 && rate !== null;
        const sharedOfOne = byHours
            ? hours * rate
            : sales > 0 && totalRevenue > 0 ? shared * (entry.revenue / totalRevenue) / sales : 0;
        const runningOfOne = sharedOfOne + ownOfOne;
        const full = entry.variable + runningOfOne;
        return {
            streamId: entry.stream.id,
            offeringId: id,
            price: entry.price,
            delivery: deliveryShare(entry.stream),
            sales,
            direct: entry.variable,
            hours,
            ownMonthly,
            runningOfOne,
            sharedBy: byHours ? "hours" as const : "revenue" as const,
            full,
            feeShare: entry.feeShare ?? 0,
            contribution: entry.contribution,
            margin: entry.price !== null && entry.price > 0 ? (entry.price - full) / entry.price : null
        };
    });

    return { running, own, shared, hoursAvailable, rate, rows };

}

/**
 * The same, from Infrastructure & Capability's answer as the pages hold it: the founders' and the staff's delivery hours available, and their hours one sale of
 * each Offering takes (Capacity & Delivery; a Partner's or Supplier's hours are a cost of their own, on their card). Cost of each Offering and each Revenue Stream read this.
 */
export function offeringEconomicsOf(
    outlook: { inputs: { fixed: number; ownWear?: Record<string, number> }; streams: readonly StreamAnalysis[] },
    lines: CostLine[],
    capability: { founders: readonly { id: string }[]; delivery: Record<string, DeliveryValue | undefined> } & Parameters<typeof staffWithHours>[0] & { activities?: Parameters<typeof steadyActivityHours>[0]["activities"]; offering?: { activities?: Parameters<typeof steadyActivityHours>[0]["offering"]["activities"] }; openingHours?: Parameters<typeof steadyActivityHours>[0]["openingHours"] } & Partial<Omit<StockCapability, "offering" | "activities" | "founders" | "openingHours">>,
    /** The Opening Date and its place's public holidays (openingStockInputOf): the year the founders' planned hours are counted over, after leave and holidays. */
    opening?: { date: string; place?: OpeningPlace }
): OfferingEconomics {
    // (THE HOURS WORKED, NOT THE HOURS TYPED FOR EVERY WEEK (owner, 2026-12-29 00:32 UTC+2, "calculate properly the costs"; Questions 20 s15.2): a routine's
    // hours are typed for each of the 52 weeks, but the pay and the rent run through the weeks a founder is away. Each founder's planned hours are taken at the
    // share of them the Taskbook lays over the second year from the Opening Date (the first at the normal level) once their leave, the public holidays and
    // the closed days are taken out (laidHoursByPerson). Lumen's founders, 9 days of holiday and the bank holidays. Practical capacity: Kaplan and Anderson, 2004.)
    const steadyIds = new Set([...(capability.activities ?? []).flatMap(category => category.activities), ...(capability.offering?.activities ?? [])].filter(activitySteady).map(activity => activity.id));
    // (The share is the Taskbook's year with the leave, the public holidays and the closed days, over the same year without them: only what time away takes
    // out, whatever else the Taskbook places or leaves listed.)
    const ready = opening && /^\d{4}-\d{2}-\d{2}$/.test(opening.date) && capability.offering?.activities && capability.offering.resources;
    const asStock = (founders: readonly { id: string }[], openingHours: typeof capability.openingHours) =>
        ({ ...capability, founders, openingHours, offering: { activities: capability.offering!.activities!, resources: capability.offering!.resources! } }) as unknown as StockCapability;
    const yearFrom = ready ? addDays(opening!.date, 365) : "";
    const yearTo = ready ? addDays(opening!.date, 729) : "";
    const laidAway = ready ? laidHoursByPerson(asStock(capability.founders, capability.openingHours), steadyIds, yearFrom, yearTo, opening!.place) : null;
    const laidAll = ready ? laidHoursByPerson(
        asStock(capability.founders.map(founder => ({ ...founder, datesAway: [] })), capability.openingHours ? { ...capability.openingHours, special: capability.openingHours.special.filter(day => !day.closed) } : undefined),
        steadyIds, yearFrom, yearTo, opening!.place ? { ...opening!.place, holidays: new Set<string>() } : undefined) : null;
    const shareOf: Record<string, number> = Object.fromEntries(capability.founders.map(founder => {
        const all = laidAll?.[founder.id] ?? 0;
        return [founder.id, laidAway && all > 0 ? Math.min(1, (laidAway[founder.id] ?? 0) / all) : 1];
    }));
    const worked = (personId: string, hours: number) => hours * (shareOf[personId] ?? 1);
    // (THE STAFF'S HOURS TOO (owner, 2026-12-15 11:58 UTC+2; Questions 19 s4.6): a Staff card's hours a month join the founders', and its hours a sale join
    // theirs, at the plan's normal level -- once all have started. A Partner's or Supplier's hours stay a cost of their own, on their card.)
    const staff = staffWithHours(capability);
    const teamIds = new Set([...capability.founders.map(founder => founder.id), ...staff.map(person => person.id)]);
    const salesOf: Record<string, number> = {};
    outlook.streams.forEach(entry => { salesOf[entry.stream.offeringId] = (salesOf[entry.stream.offeringId] ?? 0) + salesAMonth(entry); });
    // (A session's hours shared by the people in it: the places sold over the sessions the Taskbook dates, else the average; Questions 19 s4.33.)
    const allocationOf = (offeringId: string) => deliveryAllocation(capability.delivery[offeringId], capability.offering?.activities
        ? peopleASession({ delivery: capability.delivery, offering: { activities: capability.offering.activities }, openingHours: capability.openingHours }, offeringId, salesOf[offeringId] ?? 0)
        : undefined);
    const deliveryOfSale = Object.fromEntries(outlook.streams.map(entry => {
        const team = Object.entries(allocationOf(entry.stream.offeringId))
            .filter(([personId]) => personId === "" || teamIds.has(personId))
            .reduce((sum, [, hours]) => sum + hours, 0);
        return [entry.stream.offeringId, team];
    }));
    // (THE ACTIVITIES' HOURS TOO (the time budget, T8; Questions 19 s4.11): each Offering's ongoing activities, its own and its share of the shared ones, by the
    // founders and the staff, spread over its sales a month at the normal level, join the hours one sale carries; the hours the rate is shared over are then
    // the working hours less Time Off, so every hour given to the work is charged and only the free hours stay out.)
    const offeringIds = Object.keys(salesOf);
    const activities = capability.activities && capability.offering?.activities
        ? activityHoursByOffering({ activities: capability.activities, offering: { activities: capability.offering.activities }, openingHours: capability.openingHours }, teamIds, offeringIds,
            Object.fromEntries(offeringIds.map(id => [id, (deliveryOfSale[id] ?? 0) * salesOf[id]])))
        : {};
    const activityOf = (id: string) => {
        const entry = activities[id];
        return entry ? [...Object.entries(entry.own), ...Object.entries(entry.shared)].reduce((sum, [personId, hours]) => sum + worked(personId, hours), 0) : 0;
    };
    const hoursPerSale = Object.fromEntries(offeringIds.map(id => {
        const perSale = (deliveryOfSale[id] ?? 0) + (salesOf[id] > 0 ? activityOf(id) / salesOf[id] : 0);
        return [id, perSale > 0 ? perSale : null];
    }));
    // (THE FOUNDERS' HOURS ARE THE HOURS THEIR WORK TAKES (owner's pick 2026-12-16 14:10 UTC+2, "From their Activities and sales"; Questions 19 s4.19): the
    // delivery the expected sales need of them -- their own and the unnamed -- and their ongoing activities' hours, at the plan's normal level; nothing typed.
    // A Staff card's hours stay what they are paid for (no Weeks Off, s4.21), so a staff hour no sale uses stays free.)
    // (THE HOURS PLANNED (owner, 2026-12-27 20:13 UTC+2, his go on the doc "Capacity & Delivery: what the hours should say"; Questions 19 s4.33): the cost of an
    // hour is shared over the hours the founders plan, their cards that plan an Offering's delivery included; the delivery the sales need counts only for the
    // Offerings no card plans, so no hour is counted twice.)
    const founderIds = new Set(capability.founders.map(founder => founder.id));
    const planned = capability.offering?.activities ? plannedOfferings({ offering: { activities: capability.offering.activities } }) : new Map<string, Set<string>>();
    const founderDelivery = outlook.streams.reduce((sum, entry) => sum + salesAMonth(entry) * Object.entries(allocationOf(entry.stream.offeringId))
        .filter(([personId]) => (personId === "" || founderIds.has(personId)) && !(planned.has(entry.stream.offeringId) && (personId === "" || planned.get(entry.stream.offeringId)!.has(personId))))
        .reduce((total, [, hours]) => total + hours, 0), 0);
    const steady = capability.activities && capability.offering?.activities
        ? steadyActivityHours({ activities: capability.activities, offering: { activities: capability.offering.activities }, openingHours: capability.openingHours })
        : {};
    const founderActivities = [...founderIds].reduce((sum, id) => sum + worked(id, steady[id] ?? 0), 0);
    const founders = founderDelivery + founderActivities;
    const staffHours = staff.reduce((sum, person) => sum + person.hours, 0);
    return offeringEconomics(outlook, lines, founders + staffHours > 0 ? founders + staffHours : null, hoursPerSale);
}

/**
 * WHICH OFFERING GETS THE SCARCE HOURS (owner, 2026-12-14 07:40 UTC+2, "a connection between resources per product", point 3; CIMA BA2, limiting factor
 * analysis): where the founders' delivery hours are the limit, the Offerings ranked by what one delivery hour of each earns (its contribution over the hours
 * one sale takes), the most first. An Offering with no hours per sale, or no contribution yet, is left out.
 */
export function rankedByEarnedAnHour(rows: readonly { streamId: string; contribution: number | null; hours: number | null }[]): { streamId: string; perHour: number }[] {
    return rows
        .filter(row => row.contribution !== null && row.hours !== null && row.hours > 0)
        .map(row => ({ streamId: row.streamId, perHour: row.contribution! / row.hours! }))
        .sort((a, b) => b.perHour - a.perHour);
}
