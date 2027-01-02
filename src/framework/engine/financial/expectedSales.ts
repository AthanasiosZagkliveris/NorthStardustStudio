/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { activityHoursByPerson, plannedOfferings, steadyActivityHours } from "../capability/activityHours.ts";
import { type BusinessCapabilityValue, type StrategyMonthValue } from "../answers/AnswerUtils.ts";
import { productionLimit, salesBeyondStock } from "../capability/production.ts";
import { openingPlaceOf, openingStock, type OpeningPlace } from "../capability/openingStock.ts";
import { type CapacityCheck, type DemandValue, capacityCheck, demandResult, GROWTH_FIGURE, offeringPlaceSales, placeKey } from "../DemandCapacity.ts";
import { isRecurringRevenue, type FinancialSustainabilityValue } from "./revenueStored.ts";
import { numberAsText } from "./breakEven.ts";
import { type FinancialFoundationValue } from "./stored.ts";
import { streamVolumes } from "./revenue.ts";
import { planLength } from "./period.ts";
import { businessFoundationSegments } from "../answers/AnswerBusinessFoundation.ts";
import { asBusinessEngagementValue } from "../businessFoundation/engagementReaders.ts";
import { offeringStartsById } from "../answers/EffectiveAnswers.ts";
import { monthOrdinal } from "./period.ts";
import { monthIndexOf } from "./CalculatedLines.ts";
import { monthsToClose } from "../JourneySuggestions.ts";
import { type EventRuns } from "./eventSales.ts";
import { offeringDemandPattern } from "./demandPattern.ts";
import { closedMonths } from "../capability/closedWeeks.ts";
import { type SegmentIdentity, segmentIdentityOf } from "../SegmentContext.ts";

/** The channel category of a place where the customer is there to take what they buy (a studio, a shop, a fair): nothing is sent. */
const IN_PERSON = "In Person";

/** Where the plan sells (withDemand): the Legal Entity's country, the Organisation's answers the Offerings' patterns read, and the Segments' channels. */
interface SalesPlace {
    country?: string;
    identity?: SegmentIdentity;
    /** Each month's share of open days closed (closedMonths, B5): walk-in sales are lost on them. */
    closed?: Record<string, number>;
    channels?: readonly { id: string; category: string; stages: readonly string[]; offerings: readonly string[] }[];
}

/** The SalesPlace from the Legal Entity's country and the Business Engagement answer: one reading for the pages, the documents and the exports. */
export function salesPlaceOf(organisation: Parameters<typeof segmentIdentityOf>[0] | undefined, engagement: unknown, capability?: Parameters<typeof closedMonths>[0]): SalesPlace {
    const closed = capability ? closedMonths(capability) : {};
    return {
        country: organisation?.country ?? "", ...(organisation ? { identity: segmentIdentityOf(organisation) } : {}),
        ...(Object.keys(closed).length > 0 ? { closed } : {}),
        channels: asBusinessEngagementValue(engagement).segments.flatMap(segment => segment.channels)
    };
}

/* ==========================================================
   Expected sales from Sales Forecast
========================================================== */

/**
 * The charges an Offering's terms (O3) allow its revenue stream: a one-off term its one charge (per sale, per project), an ongoing one (a subscription, a retainer,
 * pay as you go, a licence) Monthly, Quarterly or Annually; none where the terms are not chosen (every charge).
 */
export function chargesAllowed(fromTerms: string | undefined): readonly string[] | null {
    if (!fromTerms) {
        return null;
    }
    return isRecurringRevenue(fromTerms) ? ["weekly", "monthly", "quarterly", "annually"] : [fromTerms];
}

/** The charge a stream counts: its own where the Offering's terms allow it, else what the terms start. */
export function chargeOf(saved: string, fromTerms: string | undefined): string {
    const allowed = chargesAllowed(fromTerms);
    return !allowed || allowed.includes(saved) ? saved : fromTerms!;
}

/**
 * The revenue page with each stream's expected sales taken from
 * Customer Engagement's Sales Forecast, where that Offering has
 * one that gives a figure. A stream without one keeps the volume
 * entered on Sustainability: an organization that estimates
 * directly is never made to fill in demand.
 *
 * Every calculation that reads the revenue page reads it through this,
 * so the pages, the documents and the forecast agree.
 */
export function withDemand(
    page: FinancialSustainabilityValue,
    demand: Record<string, DemandValue> | undefined,
    foundation?: unknown,
    /** The Opening Date (Settings, "YYYY-MM-DD"): an Offering on sale now sells from its month. */
    opening = "",
    /** The plan's first month (derivedPlanStart): where the plan starts with the business, a Sales funnel's or a tender's first sales wait the time to buy. */
    planStart?: StrategyMonthValue,
    /** When the events run (eventRuns): an event's sales come in those months (S7). Without it, one run a month. */
    runs: EventRuns = { perMonth: 1, perYear: 12 },
    /**
     * Where the plan sells: the Legal Entity's country (a Physical product sold to people follows its year's shopping pattern, shoppingMonths), and the
     * Segments' channels (Business Engagement), whose places say which sales are sent and how each place grows.
     */
    place: SalesPlace = {}
): FinancialSustainabilityValue {
    // WHEN THEY PAY HAS ONE OWNER, the Offering's O3t (owner, 2026-11-16): where it is answered, each stream's Payment Timing is its record.
    const segments = foundation === undefined ? [] : businessFoundationSegments(foundation);
    const timed = (stream: FinancialSustainabilityValue["streams"][number]) => {
        const starts = segments.length > 0 ? offeringStartsById(segments, stream.offeringId) : {};
        const timedStream = starts.paymentTimingAnswered ? { ...stream, paymentTiming: starts.paymentTiming ?? ("" as const) } : stream;
        // (WHAT THE OFFERING CARD ALREADY SAYS IS READ, NOT ASKED AGAIN (owner, 2026-11-22 20:35 UTC+2: "check the revenue streams and its inputs, if they can auto filled by
        // previous parts ... the offering card has many answers"; Questions 20, 15.5): the charge follows the Offering's terms (O3) -- a one-off term its one charge, an
        // ongoing one monthly, quarterly or annually as the stream chooses --; the Per and the delay of an invoice fill what the stream leaves empty.)
        const charged = chargeOf(stream.frequency, starts.charged);
        const paid = {
            ...timedStream,
            ...(charged !== stream.frequency ? { frequency: charged as typeof stream.frequency } : {}),
            // (Per: one the Offering's answers leave, the saved one where it is among them, else their first.)
            ...(starts.units && !starts.units.includes(stream.unit) ? { unit: starts.units[0] } : stream.unit === "" && starts.unit ? { unit: starts.unit } : {}),
            ...(stream.paymentDelay === "" && starts.paymentDelay ? { paymentDelay: starts.paymentDelay } : {})
        };
        // (BEGINS IS A RECORD (Questions 20, 15.7; owner, 2026-12-16 17:30 UTC, his card "Record, Ready From sets later starts"): an Offering sells from the Opening
        // Date's month, or from its Ready From on Sales Forecast where that is later (since 2026-12-22 every Offering has one: the plan "Offering cards", section 5.8).
        // A stream whose Offering is gone keeps its own. After a free trial, paying customers come once it ends: its days, to the nearest month, move the start.)
        if (!segments.some(segment => segment.offerings.some(offering => offering.id === stream.offeringId))) {
            return paid;
        }
        const trial = (start: StrategyMonthValue): StrategyMonthValue => {
            const months = Math.round((starts.trialDays ?? 0) / 30);
            const at = monthOrdinal(start);
            return months > 0 && at !== null ? { month: String((at + months) % 12 + 1).padStart(2, "0"), year: String(Math.floor((at + months) / 12)) } : start;
        };
        const opened = /^\d{4}-\d{2}/.test(opening) ? { month: opening.slice(5, 7), year: opening.slice(0, 4) } : null;
        const ready = demand?.[stream.offeringId]?.readyFrom;
        const readyAt = ready ? monthOrdinal(ready) : null;
        if (ready && readyAt !== null && (!opened || readyAt > monthOrdinal(opened)!)) {
            return { ...paid, start: trial(afterTimeToBuy(stream.offeringId, { month: ready.month, year: ready.year }, ready)) };
        }
        const start = opened ?? (monthOrdinal(paid.start) !== null ? paid.start : { month: "", year: "" });
        // (Where the plan starts with the business -- its first month no later than the Opening Date --, the first contact is the plan's first month.)
        const withBusiness = planStart && opened && monthOrdinal(planStart) !== null && monthOrdinal(planStart)! <= monthOrdinal(opened)! ? planStart : null;
        return { ...paid, start: trial(withBusiness ? afterTimeToBuy(stream.offeringId, start, withBusiness) : start) };
    };
    // (THE TIME TO BUY MOVES THE FIRST SALES (Questions 18, section 3, P1; owner, 2026-12-19 15:35 UTC+2, "ok, lets do like this"): an Offering won by a Sales
    // funnel or by tender, whose buyers take months to decide (monthsToClose: "Who decides to buy?", "How do your customers usually decide to buy?"), sells
    // from the first contact plus the shorter time to buy, never earlier than its Begins. The first contact is the plan's first month where the plan starts
    // with the business, or the Ready From of an Offering not ready yet. A plan that starts after the opening has buyers in progress: nothing moves.)
    const afterTimeToBuy = (offeringId: string, start: StrategyMonthValue, contact: StrategyMonthValue): StrategyMonthValue => {
        const segment = segments.find(entry => entry.offerings.some(offering => offering.id === offeringId));
        const won = (demand?.[offeringId]?.sources ?? []).some(source => source.type === "funnel" || source.type === "contracts");
        const close = segment && won ? monthsToClose(segment) : null;
        const [from, begins] = [monthOrdinal(contact), monthOrdinal(start)];
        if (!close || from === null || begins === null || from + close.low <= begins) {
            return start;
        }
        const first = from + close.low;
        return { month: String(first % 12 + 1).padStart(2, "0"), year: String(Math.floor(first / 12)) };
    };
    if (!demand && segments.length === 0) {
        return page;
    }
    // (THE DEMAND PATTERN OF EACH OFFERING (Questions 18 s3, B3): its level sales spread over the calendar months as the official figures of its pattern's series
    // do; a subscription, a level need and a pattern with no series here stay level.)
    const withMonths = (stream: FinancialSustainabilityValue["streams"][number]): FinancialSustainabilityValue["streams"][number] => {
        const segment = segments.find(entry => entry.offerings.some(offering => offering.id === stream.offeringId));
        const offering = segment?.offerings.find(entry => entry.id === stream.offeringId);
        const pattern = segment && offering ? offeringDemandPattern(offering, segment, place.identity, place.country ?? "", isRecurringRevenue(stream.frequency)) : null;
        const placed = placedOf(stream.offeringId);
        // (CLOSED DAYS (B5): the walk-in part of the sales -- in person, and not a booked Service, which moves to the next open day -- is lost on them.)
        const walkIn = offering && offering.category !== "Service" ? 1 - (placed.sent ?? 0) : 0;
        return {
            ...stream,
            ...(pattern?.months ? { months: pattern.months } : {}),
            ...placed,
            ...(place.closed && walkIn > 0 ? { closed: place.closed, walkIn } : {})
        };
    };
    // (WHERE THE SALES ARE MADE (offeringPlaceSales, D9): the share sent -- every place but one in person, where the customer takes it --, and each ordinary
    // place's part of the level sales with its Growth / Year (%).)
    const placedOf = (offeringId: string): Pick<FinancialSustainabilityValue["streams"][number], "sent" | "growth"> => {
        const entry = demand?.[offeringId];
        const places = (place.channels ?? []).filter(channel => channel.stages.includes("purchase") && channel.category.trim() !== "Direct Payment"
            && (channel.offerings.includes("*") || channel.offerings.includes(offeringId)));
        if (!entry || places.length === 0) {
            return {};
        }
        const sales = offeringPlaceSales(entry, demand!, places, runs.perYear);
        const average = (id: string) => (sales.monthly[id] ?? 0) + (sales.perEvent[id] ?? 0) * runs.perYear / 12;
        const total = places.reduce((sum, channel) => sum + average(channel.id), 0);
        const sentPart = places.filter(channel => channel.category.trim() !== IN_PERSON).reduce((sum, channel) => sum + average(channel.id), 0);
        const rateOf = (id: string) => {
            const typed = entry.sources.filter(source => source.type === "marketplace" && source.byPlace === true)
                .map(source => Number((source.inputs[placeKey(GROWTH_FIGURE, id)] ?? "").trim())).find(value => Number.isFinite(value) && value !== 0);
            return typed === undefined ? 0 : Math.max(-100, typed) / 100;
        };
        const growth = places.map(channel => ({ share: sales.monthly[channel.id] ?? 0, rate: rateOf(channel.id) })).filter(part => part.share > 0);
        return {
            ...(total > 0 ? { sent: sentPart / total } : {}),
            ...(growth.some(part => part.rate !== 0) ? { growth } : {})
        };
    };
    return {
        ...page,
        streams: page.streams.map(entry => withMonths(expectedOf(entry)))
    };

    function expectedOf(entry: FinancialSustainabilityValue["streams"][number]): FinancialSustainabilityValue["streams"][number] {
            const stream = timed(entry);
            const result = demand ? demandResult(demand[stream.offeringId], demand, [], runs.perYear) : null;
            if (!result || result.expected === null) {
                return stream;
            }
            // (ONE OWNER FOR THE BUILD-UP (Questions 20, 15.1; owner, 2026-11-21 00:56 UTC+2, "which parts could be covered by existing answers"): where the Sales Forecast
            // works out how long the sales take to reach their level -- a recurring Offering's clients joining and cancelling --, the stream builds up from the clients
            // of its first month to the level in those months; the stream's own Build-up, First Month and Months to Normal are kept, read only where it is silent.)
            if (result.monthsToNormal !== null && result.joining !== null && stream.development !== "detailed") {
                const cancelling = Number((demand?.[stream.offeringId]?.cancel ?? "").trim()) / 100;
                return { ...stream, volume: numberAsText(result.expected), development: "gradual", initialVolume: numberAsText(Math.min(result.joining, result.expected)), rampMonths: String(result.monthsToNormal),
                    ...(cancelling > 0 && cancelling < 1 ? { leaving: cancelling } : {}) };
            }
            // (The repeat purchases' share of the level: they build up over the first year in streamVolumes.)
            const repeatIds = new Set((demand?.[stream.offeringId]?.sources ?? []).filter(source => source.type === "repeat").map(source => source.id));
            const repeat = result.sources.filter(source => repeatIds.has(source.id)).reduce((sum, source) => sum + (source.expected ?? 0), 0);
            const repeatShare = repeat > 0 && result.expected > 0 ? { repeatShare: Math.min(1, repeat / result.expected) } : {};
            // (EVENT SALES IN THEIR MONTHS (S7): what each run of an event sells, in the months it runs; with a card that runs every day, week or month, in each month.)
            if (result.perEvent > 0 && "dated" in runs) {
                const month = Math.round((result.expected - result.perEvent * runs.perYear / 12) * 100) / 100;
                return { ...stream, volume: numberAsText(Math.max(0, month)), dated: runs.dated.map(run => ({ month: run.month, volume: result.perEvent * run.share })), ...repeatShare };
            }
            return { ...stream, volume: numberAsText(result.expected), ...repeatShare };
    }
}

/**
 * The Opening Date, the Offerings whose Type is Physical product and where the Taskbook plans (its public holidays and break rule): what the opening stock
 * (openingStock) needs to be counted.
 */
export interface OpeningStockInput {
    date: string;
    physical: ReadonlySet<string>;
    place?: OpeningPlace;
}

/** The OpeningStockInput from Page 1's answers, the Opening Date (Settings) and the Legal Entity's Organisation; undefined without an Opening Date. */
export function openingStockInputOf(businessFoundation: unknown, openingDate: string | undefined, organisation?: { country: string; subdivision: string; addressLine1: string }): OpeningStockInput | undefined {
    if (!openingDate || openingDate.trim() === "" || businessFoundation === undefined || businessFoundation === null) {
        return undefined;
    }
    const physical = new Set(businessFoundationSegments(businessFoundation).flatMap(segment => segment.offerings)
        .filter(offering => offering.category === "Physical product").map(offering => offering.id));
    return { date: openingDate, physical, ...(organisation ? { place: openingPlaceOf(organisation, openingDate) } : {}) };
}

/**
 * The hours the expected sales need, for the plan: each Offering's volumes month by month (as withDemand gives them) through capacityCheck -- each
 * founder's share, and a Staff, Partner or Supplier's beside their own hours. The pages and the documents all read it from here.
 */
export function salesCapacity(
    revenuePage: FinancialSustainabilityValue,
    foundation: FinancialFoundationValue,
    capability: BusinessCapabilityValue,
    opening?: OpeningStockInput
): CapacityCheck | null {
    const volumesByOffering: Record<string, number[]> = {};
    revenuePage.streams.forEach(stream => {
        const volumes = streamVolumes(stream, foundation.planStart);
        const into = volumesByOffering[stream.offeringId] ?? new Array<number>(volumes.length).fill(0);
        volumes.forEach((volume, index) => { into[index] += volume; });
        volumesByOffering[stream.offeringId] = into;
    });
    // (SALES FROM THE OPENING STOCK FIRST (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C2): what is ready on the opening day serves the
    // first sales, so the hours and the Production cards' limit count only the units beyond it.)
    const stock = opening ? openingStock(capability, opening.physical, opening.date, opening.place) : {};
    Object.entries(stock).forEach(([offeringId, units]) => {
        if (volumesByOffering[offeringId]) {
            volumesByOffering[offeringId] = salesBeyondStock(volumesByOffering[offeringId], units);
        }
    });
    // Subscriptions and retainers are served every month: they use founders' hours first.
    const recurring = new Set([
        ...revenuePage.streams.filter(stream => isRecurringRevenue(stream.frequency)).map(stream => stream.offeringId),
        ...Object.entries(capability.delivery).filter(([, entry]) => entry.mode === "monthly").map(([offeringId]) => offeringId)
    ]);
    // (The people beside the founders: Partners, Suppliers and Staff cards, with the hours a month each can give where said.)
    const people = [
        ...capability.professionals, ...capability.providers,
        ...capability.offering.professionals, ...capability.offering.providers,
        ...capability.offering.resources.filter(slot => slot.category === "hr"),
        ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots)
    ];
    const names: Record<string, string> = Object.fromEntries(people.map(person => [person.id, person.name.trim() || "Unnamed professional"]));
    // (Anyone's less their ongoing activities' hours (T5, s4.12); Staff have no Weeks Off (s4.21).)
    const busy = steadyActivityHours(capability, { withoutPlanning: true });
    const available: Record<string, number> = Object.fromEntries(people.flatMap(person => {
        const hours = Number.parseFloat(person.hoursAvailable);
        return Number.isFinite(hours) && hours > 0 ? [[person.id, Math.max(0, hours - (busy[person.id] ?? 0))]] : [];
    }));
    // (Each one's start, where it is after the plan's: before it, their part is done by the others who deliver the Offering.)
    const starts: Record<string, number> = Object.fromEntries(people.flatMap(person => {
        const at = monthIndexOf((person as { startDate?: string }).startDate ?? "", foundation.planStart);
        return at !== null && at > 0 ? [[person.id, at]] : [];
    }));
    // (And each one's End date within the plan (K1): after it, their part is done by the others too.)
    const ends: Record<string, number> = Object.fromEntries(people.flatMap(person => {
        const at = monthIndexOf((person as { endDate?: string }).endDate ?? "", foundation.planStart);
        return at !== null && at >= 0 ? [[person.id, at]] : [];
    }));
    const check = capacityCheck(capability.founders, volumesByOffering, capability.delivery, planLength(foundation), recurring, names, available, starts, ends, plannedOfferings(capability));
    // (THE MACHINES TOO (K5, 2026-12-16; Production cards since 2026-12-20): an Offering whose expected sales pass what its Production cards make a month, named,
    // with the first month over.)
    const equipment = Object.entries(volumesByOffering).flatMap(([offeringId, volumes]) => {
        const machine = productionLimit(capability, offeringId);
        const firstShort = machine === null ? -1 : volumes.slice(0, planLength(foundation)).findIndex(volume => volume > machine.sales + 0.05);
        return machine === null || firstShort < 0 ? [] : [{ name: machine.name, allows: machine.sales, peak: Math.max(...volumes.slice(0, planLength(foundation))), firstShort }];
    });
    return check && equipment.length > 0 ? { ...check, equipment } : check;
}

/** One founder's month: their activities' hours and the hours the expected sales need of them. */
interface FounderMonth {
    activities: number;
    delivery: number;
    total: number;
}

/**
 * EACH FOUNDER'S MONTH, FROM THEIR WORK (owner, 2026-12-16 13:44 UTC+2, "Hide the working hours and weeks off on the founders cards"; his pick 14:10 UTC+2,
 * "From their Activities and sales"; Questions 19 s4.19): month by month, the hours of their activities that month (ongoing and dated) and the delivery
 * the expected sales need of them (capacityCheck); delivery recorded without a founder's name is shared by the founders equally. Nothing is typed, and
 * no limit is set: a founder works the hours their work takes. Fair pay, the documents and the Founder card read it.
 */
export function founderMonths(
    capacity: CapacityCheck | null,
    capability: Pick<BusinessCapabilityValue, "founders" | "activities" | "offering" | "openingHours" | "delivery">,
    planStart: { month: string; year: string },
    length: number
): Record<string, FounderMonth[]> {
    // (ONE COUNT (owner, 2026-12-26 21:14 UTC+2: "The aim is the hours to be generated by the activities"; 2026-12-27 20:13 UTC+2, his go on the doc
    // "Capacity & Delivery: what the hours should say"; Questions 19 s4.33): every card of theirs, the one that plans an Offering's delivery included, and the
    // delivery the sales need only of the Offerings no card plans.)
    const activities = activityHoursByPerson([...capability.activities.flatMap(category => category.activities), ...capability.offering.activities], planStart, length, capability.openingHours);
    const count = Math.max(1, capability.founders.length);
    return Object.fromEntries(capability.founders.map(founder => {
        const load = capacity?.founders.find(entry => entry.id === founder.id);
        return [founder.id, Array.from({ length }, (_, index) => {
            const busy = activities[founder.id]?.[index] ?? 0;
            const planned = (capacity?.planned[founder.id]?.[index] ?? 0) + (capacity?.planned[""]?.[index] ?? 0) / count;
            const delivery = Math.max(0, (load?.recurring[index] ?? 0) + (load?.other[index] ?? 0) + (capacity?.unassigned[index] ?? 0) / count - planned);
            return { activities: busy, delivery, total: busy + delivery };
        })];
    }));
}

/** Each founder's months from the plan's own answers (`founderMonths` over `salesCapacity`). */
export function foundersMonthsOf(
    revenuePage: FinancialSustainabilityValue,
    foundation: FinancialFoundationValue,
    capability: BusinessCapabilityValue,
    opening?: OpeningStockInput
): Record<string, FounderMonth[]> {
    return founderMonths(salesCapacity(revenuePage, foundation, capability, opening), capability, foundation.planStart, planLength(foundation));
}

/** The month a founder works the most hours in, from `founderMonths`; null where they have no hours at all. */
export function busiestFounderMonth(months: readonly FounderMonth[]): { index: number; month: FounderMonth } | null {
    let best: { index: number; month: FounderMonth } | null = null;
    months.forEach((month, index) => {
        if (month.total > 0.005 && (!best || month.total > best.month.total + 1e-9)) {
            best = { index, month };
        }
    });
    return best;
}

/**
 * EACH OFFERING'S SALES IN THE OPENING DATE'S MONTH, in units, by Offering id (the Offering-made cards plan, step 5): what Make the products makes before the
 * Opening Date, so the opening stock covers the first month (madeCardDates.ts). Offerings with none are left out.
 */
export function firstMonthUnits(revenuePage: FinancialSustainabilityValue, planStart: StrategyMonthValue, openingDate: string): Record<string, number> {
    const at = monthIndexOf(openingDate, planStart);
    const out: Record<string, number> = {};
    if (at === null || at < 0) {
        return out;
    }
    revenuePage.streams.forEach(stream => {
        const units = streamVolumes(stream, planStart)[at] ?? 0;
        if (units > 0) {
            out[stream.offeringId] = (out[stream.offeringId] ?? 0) + units;
        }
    });
    return out;
}
