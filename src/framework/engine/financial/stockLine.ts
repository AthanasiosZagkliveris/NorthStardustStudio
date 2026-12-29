/*
 * THE STOCK LINE (the stock line's S1; owner's go 2026-12-28 13:47 UTC+2, "start the stock line"; the doc "Stock in Tiles", section 3): for each Physical
 * product its Production cards make, month by month, the stock at the start, plus what is made, less what is sold and given away, is the stock at the end.
 * Sales, the Capacity & Delivery card, the Business Plan and the Review read this one line.
 */
import type { BusinessActivityValue, BusinessCapabilityValue, StrategyMonthValue } from "../answers/AnswerUtils.ts";
import { madeByTheOpening, madeEachMonth, type OpeningPlace } from "../capability/openingStock.ts";
import { productionAllowed, productionMakes } from "../capability/production.ts";
import { monthIndexOf } from "./CalculatedLines.ts";
import { streamVolumes } from "./revenue.ts";
import type { FinancialSustainabilityValue } from "./revenueStored.ts";

/** One month of an Offering's stock, in units. */
interface StockMonth {
    start: number;
    made: number;
    /** What the month sells: the expected sales, never more than the stock it has. */
    sold: number;
    /** What is given away to promote the work (S8), after the sales. */
    given: number;
    end: number;
    /** The expected sales the stock cannot serve. */
    short: number;
}

export interface OfferingStockLine {
    offeringId: string;
    /** The plan month (from 0) the Offering opens with its stock. */
    openingIndex: number;
    /** The units ready by the opening. */
    opening: number;
    /** The plan's months, from its first; those before the opening hold nothing. */
    months: StockMonth[];
}

interface StockLineInput {
    capability: BusinessCapabilityValue;
    /** The revenue page as withDemand gives it: each Offering's expected sales. */
    revenuePage: FinancialSustainabilityValue;
    planStart: StrategyMonthValue;
    /** The plan's months. */
    length: number;
    opening: { date: string; physical: ReadonlySet<string>; place?: OpeningPlace } | undefined;
    /** Units given away a month, by Offering (the Free Sample place's Given Away / Month, S8). */
    gifts?: Readonly<Record<string, number>>;
}

/** An ISO date's day number (days since 1970), or null where it is not a date. */
function dayOf(iso: string): number | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso ?? "").trim());
    return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / 86_400_000 : null;
}

/** The first day of the plan month `index` (from 0), and of the month after it. */
function monthDays(planStart: StrategyMonthValue, index: number): [number, number] {
    const year = Number(planStart.year);
    const month = Number(planStart.month) - 1 + index;
    return [Date.UTC(year, month, 1) / 86_400_000, Date.UTC(year, month + 1, 1) / 86_400_000];
}

const positive = (text: string | undefined): number | null => {
    const value = Number((text ?? "").trim());
    return (text ?? "").trim() !== "" && Number.isFinite(value) && value > 0 ? value : null;
};

/** The Production cards that make one Offering: linked to it alone, with a Unit. */
const makingCards = (capability: BusinessCapabilityValue, offeringId: string): BusinessActivityValue[] =>
    capability.offering.activities.filter(activity => productionAllowed(activity) && activity.production?.unitId
        && activity.offeringIds.length === 1 && activity.offeringIds[0] === offeringId);

/**
 * WHAT ONE OFFERING'S CARDS MAKE IN EACH MONTH AFTER THE OPENING:
 * - A routine card makes its month's units (productionMakes) in the days it runs from the Opening Date, a part month its share of the days. Where several
 *   cards are steps of the making, the slowest step sets the month (as productionLimit reads it).
 * - A one-off card's units are ready when it ends, less those already ready by the opening (madeByTheOpening).
 */
function madeAfterOpening(input: StockLineInput, cards: readonly BusinessActivityValue[], openingDay: number, calendarWeeks: number): number[] {
    const { capability, planStart, length } = input;
    const made = new Array<number>(length).fill(0);
    const unitOf = (card: BusinessActivityValue) => capability.offering.resources.find(slot => slot.id === card.production?.unitId);
    // (A routine card counts in the months it runs, also one whose End date has passed: it made then (the sales plan's D2).)
    const isoOfDay = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);
    const planEnd = monthDays(planStart, length - 1)[1] - 1;
    const routine = cards.filter(card => card.timing === "routine" && (!card.completed || dayOf(card.endDate) !== null)).flatMap(card => {
        const makes = productionMakes(card, unitOf(card), capability.openingHours);
        if (!makes || makes.perMonth === null) {
            return [];
        }
        // (THE TASKBOOK'S OWN MONTHS (D2): what the hours it lays make each month, after leave, holidays and the changes; the card's month where it lays none.)
        const from = Math.max(openingDay, dayOf(card.startDate) ?? openingDay);
        const to = Math.min(planEnd, dayOf(card.endDate) ?? planEnd);
        const laid = to >= from ? madeEachMonth(capability, card, isoOfDay(from), isoOfDay(to), date => monthIndexOf(date, planStart), input.opening?.place) : null;
        return [{ card, perMonth: makes.perMonth, laid }];
    });
    for (let index = 0; index < length; index++) {
        const [first, next] = monthDays(planStart, index);
        if (next <= openingDay || routine.length === 0) {
            continue;
        }
        // (CARDS IN TURN (D2): a card that runs before or after the month makes nothing in it and is no step of that month's making. Cards whose days in the
        // month overlap are steps of one making, the slowest setting it; cards one after another add up, so making that changes over the year, one card a
        // period, counts each period's own.)
        const steps = routine.flatMap(({ card, perMonth, laid }) => {
            const from = Math.max(first, openingDay, dayOf(card.startDate) ?? first);
            const to = Math.min(next, (dayOf(card.endDate) ?? next - 1) + 1);
            return to > from ? [{ from, to, part: laid ? laid.get(index) ?? 0 : perMonth * (to - from) / (next - first) }] : [];
        }).sort((a, b) => a.from - b.from);
        const groups: { to: number; parts: number[] }[] = [];
        steps.forEach(step => {
            const last = groups[groups.length - 1];
            if (last && step.from < last.to) {
                last.parts.push(step.part);
                last.to = Math.max(last.to, step.to);
            } else {
                groups.push({ to: step.to, parts: [step.part] });
            }
        });
        made[index] = groups.reduce((sum, group) => sum + Math.min(...group.parts), 0);
    }
    // (One-off cards: each ready when it ends; several ending in one month are steps of one batch, the fewest.)
    const batches = new Map<number, number[]>();
    cards.filter(card => card.timing === "one-off").forEach(card => {
        const end = dayOf(card.endDate) ?? dayOf(card.startDate);
        const makes = productionMakes(card, unitOf(card), capability.openingHours);
        if (end === null || end < openingDay || !makes) {
            return;
        }
        const ready = madeByTheOpening(capability, card, input.opening!.date, calendarWeeks, input.opening!.place).reduce((sum, entry) => sum + entry.units, 0);
        const index = monthIndexOf(new Date(end * 86_400_000).toISOString().slice(0, 10), planStart);
        if (index !== null && index >= 0 && index < length) {
            batches.set(index, [...(batches.get(index) ?? []), Math.max(0, makes.perPeriod - ready)]);
        }
    });
    batches.forEach((units, index) => { made[index] += Math.min(...units); });
    return made;
}

/** EACH PHYSICAL PRODUCT'S STOCK LINE, by Offering: only those whose Production cards make them. Empty without an Opening Date. */
export function stockLines(input: StockLineInput): Record<string, OfferingStockLine> {
    const { capability, revenuePage, planStart, length, opening } = input;
    const openingDay = dayOf(opening?.date ?? "");
    if (!opening || openingDay === null) {
        return {};
    }
    const openingIndex = Math.max(0, monthIndexOf(opening.date, planStart) ?? 0);
    const lines: Record<string, OfferingStockLine> = {};
    opening.physical.forEach(offeringId => {
        const cards = makingCards(capability, offeringId);
        if (cards.length === 0) {
            return;
        }
        const calendarWeeks = positive(capability.delivery[offeringId]?.duration) ?? 0;
        // (The opening stock: what the cards have ready by the opening, every ready day added up, as openingStock counts it.)
        const ready = cards.reduce((sum, card) => sum + madeByTheOpening(capability, card, opening.date, calendarWeeks, opening.place).reduce((all, entry) => all + entry.units, 0), 0);
        // (The expected sales as forecast, never as held to the stock (D3), so the line says what is missed.)
        const volumes = new Array<number>(length).fill(0);
        revenuePage.streams.filter(stream => stream.offeringId === offeringId)
            .forEach(stream => streamVolumes({ ...stream, held: undefined }, planStart).slice(0, length).forEach((volume, index) => { volumes[index] += volume; }));
        const made = madeAfterOpening(input, cards, openingDay, calendarWeeks);
        const gifts = Math.max(0, input.gifts?.[offeringId] ?? 0);
        let held = 0;
        const months: StockMonth[] = Array.from({ length }, (_, index) => {
            if (index < openingIndex) {
                return { start: 0, made: 0, sold: 0, given: 0, end: 0, short: 0 };
            }
            const start = index === openingIndex ? ready : held;
            const available = start + made[index];
            const sold = Math.min(Math.max(0, volumes[index]), available);
            const given = Math.min(gifts, available - sold);
            held = available - sold - given;
            const short = Math.max(0, volumes[index] - sold);
            return { start, made: made[index], sold, given, end: held, short: short > 0.05 ? short : 0 };
        });
        lines[offeringId] = { offeringId, openingIndex, opening: ready, months };
    });
    return lines;
}

/**
 * SALES HELD TO THE STOCK (the sales plan's D3; owner, 2026-12-28 15:03 UTC+2: "sales cannot be more that the number that the organisation can produse"): the
 * revenue page with each Physical product's streams held, month by month, to the share of the expected sales its stock line serves (`held`). The money, the
 * break even and the documents read it; the stock line itself reads the expected sales, so it can say what is missed (`short`). A page no line runs short of
 * comes back as it was.
 */
export function withSalesHeld(input: StockLineInput): FinancialSustainabilityValue {
    const page = input.revenuePage;
    const lines = stockLines(input);
    const held: Record<string, number[]> = {};
    Object.values(lines).forEach(line => {
        if (line.months.some(month => month.short > 0)) {
            held[line.offeringId] = line.months.map(month => month.short > 0 ? month.sold / (month.sold + month.short) : 1);
        }
    });
    return Object.keys(held).length === 0 ? input.revenuePage
        : { ...page, streams: page.streams.map(stream => held[stream.offeringId] ? { ...stream, held: held[stream.offeringId] } : stream) };
}

/**
 * EACH PRODUCED OFFERING'S UNITS PRODUCED A MONTH (Questions 20 s15.2; owner, 2026-12-28: "Units produced = production hours divided by the hours one unit
 * takes"): what its stock line makes, on average, over the plan's last 12 months (the Taskbook's laid hours at the Unit's rate: madeEachMonth).
 */
export function unitsProduced(lines: Readonly<Record<string, OfferingStockLine>>): Record<string, number> {
    return Object.fromEntries(Object.values(lines).flatMap(line => {
        const months = line.months.slice(Math.max(line.openingIndex, line.months.length - 12));
        const made = months.reduce((sum, month) => sum + month.made, 0);
        return months.length > 0 && made > 0 ? [[line.offeringId, made / months.length]] : [];
    }));
}

/** Whole units, as the app shows a count of things (19 throws, never 18.9). */
export const wholeUnits = (units: number): number => Math.floor(units + 1e-9);

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** A plan month (from 0) in words: "November 2025". */
export function stockMonthWords(planStart: StrategyMonthValue, index: number): string {
    const ordinal = Number(planStart.year) * 12 + Number(planStart.month) - 1 + index;
    return MONTH_NAMES[ordinal % 12] + " " + Math.floor(ordinal / 12);
}

/** An Offering's first year of stock, from its opening month: the sum the Capacity & Delivery card and the Business Plan show. */
interface StockYear {
    opening: number;
    made: number;
    sold: number;
    given: number;
    end: number;
    /** The year's last month (from 0). */
    endIndex: number;
    /** The first month the sales need more than the stock holds, or null. */
    firstShort: number | null;
    /** The expected sales the stock cannot serve in the year: missed (D3). */
    missed: number;
    /** The year's months in which the stock grows. */
    growing: number;
    months: number;
}

/** THE FIRST YEAR OF A STOCK LINE (S3): twelve months from the opening, or to the plan's end. */
export function stockYear(line: OfferingStockLine): StockYear {
    const months = line.months.slice(line.openingIndex, line.openingIndex + 12);
    const add = (pick: (month: StockMonth) => number) => months.reduce((sum, month) => sum + pick(month), 0);
    const short = months.findIndex(month => month.short > 0);
    return {
        opening: line.opening,
        made: add(month => month.made),
        sold: add(month => month.sold),
        given: add(month => month.given),
        end: months[months.length - 1]?.end ?? line.opening,
        endIndex: line.openingIndex + Math.max(0, months.length - 1),
        firstShort: short < 0 ? null : line.openingIndex + short,
        missed: add(month => month.short),
        growing: months.filter(month => month.end > month.start + 1e-9).length,
        months: months.length
    };
}

/**
 * THE STOCK'S WARNING, in one plain sentence (S4), or null: the sales need more than the stock in a month, or it grows in nearly every month of the first year
 * (all but at most one, an event's month).
 */
export function stockWarning(year: StockYear, planStart: StrategyMonthValue): string | null {
    if (year.firstShort !== null) {
        // (The sales it misses are left out of the money (D3): the sentence says how many.)
        const missed = Math.max(1, Math.round(year.missed));
        return "Runs out in " + stockMonthWords(planStart, year.firstShort) + " and misses about " + missed + (missed === 1 ? " sale" : " sales") + " in the first year: make more, or expect fewer sales.";
    }
    if (year.months >= 6 && year.growing >= year.months - 1 && wholeUnits(year.end) > wholeUnits(year.opening)) {
        return "More are made than the expected sales take: make fewer, sell more or give some away.";
    }
    return null;
}
