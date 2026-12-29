/* Part of FinancialModel.ts's financial engine: an Offering's suggested price range (Questions 20 s12). */
import { optionsAverage, type FinancialSustainabilityValue, type RevenueStreamValue } from "./revenueStored.ts";

/** One Offering's sale as the price range reads it (offeringEconomics' row). */
interface PricedRow {
    offeringId: string;
    price: number | null;
    sales: number;
    direct: number;
    hours: number | null;
    ownMonthly: number;
    full: number;
    contribution: number | null;
    /** The share of the price its fees take, inside its direct cost. */
    feeShare?: number;
}

/**
 * THE FLOOR WITH ITS OWN FEES (P5 of the merged time & cost plan, 2026-12-16; Questions 20 s12.5): a fee taken as a share of the price grows with the price,
 * so the floor is the price that covers the full cost with the fee taken on itself: (the full cost less the fee at today's price) / (1 - the fee's share).
 */
export function floorOf(row: Pick<PricedRow, "price" | "full" | "feeShare">): number {
    const share = row.feeShare ?? 0;
    return share > 0 && share < 1 && row.price !== null ? (row.full - row.price * share) / (1 - share) : row.full;
}

interface PriceRange {
    /** The full cost of one sale, its fees taken on the floor itself (floorOf): never price below it. */
    floor: number;
    /** The price at which the expected sales cover this Offering's own costs and its share of ALL the shared running costs, hours left over included. */
    sustainable: number | null;
    /** Sales a month this Offering needs at its price to carry that share; null where a sale gives nothing towards the running costs. */
    salesNeeded: number | null;
    /** The suggested range: the market's part for its position, never under the floor or the sustainable price; null high where no market is known. */
    low: number;
    high: number | null;
    /** The founders' delivery hours the expected sales of every Offering take, against the hours they have: more than they have is short. */
    hoursShort: number;
    /** The sustainable price is above what the market pays. */
    aboveMarket: boolean;
}

/**
 * AN OFFERING'S SUGGESTED PRICE RANGE (owner, 2026-12-14 07:21-07:34 UTC+2: "find a way to shape the price": never lower than its costs, positioned by the
 * competitors, sustainable, and combined with the expected sales; Questions 20 s12).
 * - The floor is the full cost of one sale (Start Up Loans: never below what it costs; business.gov.au: cover all costs, then the margin).
 * - The sustainable price is the break-even price at the expected sales (AgMRC: price = the cost of each sale + the fixed costs ÷ the volume): this Offering's
 *   own running costs and its share of the shared ones -- by the delivery hours its expected sales take, else by its revenue -- over its sales a month, so
 *   every shared cost is carried, hours left over too.
 * - The sales needed at its price: that share ÷ what one sale gives towards it (Mississippi State Extension, break-even quantity).
 * - The range is the market's lower, middle or upper third (marketPosition); fully booked hours move it up a third (demand above what the hours allow).
 */
export function priceRange(
    row: PricedRow,
    rows: readonly PricedRow[],
    shared: number,
    hoursAvailable: number | null,
    market: { low: number; high: number } | null,
    position: "lower" | "middle" | "upper"
): PriceRange {
    const used = rows.reduce((sum, entry) => sum + (entry.hours ?? 0) * entry.sales, 0);
    const allHours = rows.every(entry => entry.hours !== null && entry.hours > 0);
    const revenue = rows.reduce((sum, entry) => sum + (entry.price ?? 0) * entry.sales, 0);
    const share = allHours && used > 0
        ? (row.hours ?? 0) * row.sales / used
        : revenue > 0 ? (row.price ?? 0) * row.sales / revenue : rows.length > 0 ? 1 / rows.length : 1;
    const carried = row.ownMonthly + shared * share;
    const sustainable = row.sales > 0 ? row.direct + carried / row.sales : null;
    const salesNeeded = row.contribution !== null && row.contribution > 0.005 ? carried / row.contribution : null;
    const hoursShort = hoursAvailable !== null ? Math.max(0, used - hoursAvailable) : 0;
    const steps = ["lower", "middle", "upper"] as const;
    const at = Math.min(2, steps.indexOf(position) + (hoursAvailable !== null && used >= hoursAvailable - 0.005 && used > 0 ? 1 : 0));
    const floor = floorOf(row);
    const least = Math.max(floor, sustainable ?? 0);
    if (!market) {
        return { floor, sustainable, salesNeeded, low: least, high: null, hoursShort, aboveMarket: false };
    }
    const third = (market.high - market.low) / 3;
    const bandLow = market.low + third * at;
    const bandHigh = at === 2 ? market.high : market.low + third * (at + 1);
    const low = Math.max(bandLow, least);
    return { floor, sustainable, salesNeeded, low, high: Math.max(bandHigh, low), hoursShort, aboveMarket: (sustainable ?? 0) > market.high + 0.005 };
}

/**
 * NEVER UNDER ITS FULL COST (owner, 2026-12-14 07:21 UTC+2, the price range's floor; 2026-12-15 11:02 UTC+2: "price cannot be lower than its cost, it should change
 * automatically"; Questions 20 s12.5): the price as typed, raised to the floor -- the full cost of one sale, less the delivery charge counted in it -- to the
 * penny above, where it stands under it; null where it stands at or over it, or no floor is known.
 */
export function raisedPrice(typed: string, floor: number | null): string | null {
    const price = Number.parseFloat(typed.replace(/,/g, ""));
    if (floor === null || !(floor > 0) || !Number.isFinite(price) || price >= floor - 0.005) {
        return null;
    }
    return (Math.ceil(floor * 100 - 1e-6) / 100).toFixed(2);
}

/** One Offering's sale as the raise reads it: offeringEconomics' row. */
interface RaisedRow extends PricedRow {
    streamId: string;
    delivery: number;
    sharedBy: "produced" | "hours" | "revenue";
}

/** A stream's floor: the full cost of one sale, its fees taken on the floor itself (floorOf, P5), less the delivery charge its price counts (Questions 20 s12.5); null while its economics are not known. */
export function priceFloorOf(row: RaisedRow | undefined): number | null {
    return row && row.price !== null && row.sales > 0 ? floorOf(row) - row.delivery : null;
}

/** A stream's price, or each of its price options, raised to its floor where it stands under it; null where every price stands. */
export function raisedStream(stream: RevenueStreamValue, floor: number | null): Partial<RevenueStreamValue> | null {
    const options = stream.options ?? [];
    if (options.length > 0) {
        const next = options.map(option => {
            const raised = raisedPrice(option.price, floor);
            return raised === null ? option : { ...option, price: raised };
        });
        if (next.every((option, at) => option === options[at])) {
            return null;
        }
        const average = optionsAverage(next);
        return { options: next, ...(average === null ? {} : { price: String(average) }) };
    }
    const raised = raisedPrice(stream.price, floor);
    return raised === null ? null : { price: raised };
}

/**
 * A PRICE CHANGES WITH ITS COST (owner, 2026-12-15 11:02 UTC+2: "price cannot be lower that its cost, it should change automatically"): every stream whose
 * running costs are shared by delivery hours, raised to its floor. The Revenue Streams page writes it; the documents read the page through it, so a price
 * the page would raise is never printed under its cost (owner, 2026-12-13: "Values, and texts should be the same"). Shared by revenue, the full cost moves
 * with the price itself, so it is raised only where typed.
 */
export function streamsRaisedToCost(page: FinancialSustainabilityValue, rows: readonly RaisedRow[]): { page: FinancialSustainabilityValue; raised: { id: string; patch: Partial<RevenueStreamValue> }[] } {
    const raised = page.streams.flatMap(stream => {
        const row = rows.find(entry => entry.streamId === stream.id);
        const patch = row && row.sharedBy !== "revenue" ? raisedStream(stream, priceFloorOf(row)) : null;
        return patch ? [{ id: stream.id, patch }] : [];
    });
    return raised.length === 0
        ? { page, raised }
        : { page: { ...page, streams: page.streams.map(stream => ({ ...stream, ...(raised.find(entry => entry.id === stream.id)?.patch ?? {}) })) }, raised };
}
