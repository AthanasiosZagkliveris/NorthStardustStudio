/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { parseAmount, parseDecimal } from "./Amounts.ts";
import { type StrategyMonthValue } from "../answers/AnswerUtils.ts";
import { REVENUE_FREQUENCIES, type FinancialSustainabilityValue, type RevenueStreamValue } from "./revenueStored.ts";
import { MAX_ITEMS, MAX_MONTHS, MODEL_MONTHS, monthOrdinal, parsePercent, planMonth } from "./period.ts";
import { numberAsText, type BreakEvenInputs } from "./breakEven.ts";

/* ==========================================================
   Page 5 -- revenue
========================================================== */

/** A stream's price for one unit, as a monthly equivalent. */
export function monthlyPrice(stream: RevenueStreamValue): number | null {
    const price = parseAmount(stream.price);
    if (price === null) {
        return null;
    }
    // What the customer pays for delivery, shared by the order's items: only on the units sent (Questions 18 s3, S1).
    const delivery = deliveryChargeOf(stream) / itemsPerOrder(stream) * sentShare(stream);
    return (price + delivery) * chargeFactor(stream);
}

/**
 * WHAT ONE ORDER PAYS FOR DELIVERY (D3, owner's go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal): the Delivery Charge, or nothing where the
 * average order (the Price times Items per Order) reaches Free Over.
 */
export function deliveryChargeOf(stream: RevenueStreamValue): number {
    const charge = parseAmount(stream.deliveryCharge) ?? 0;
    const freeOver = parseAmount(stream.freeOver ?? "");
    const price = parseAmount(stream.price);
    return freeOver !== null && freeOver > 0 && price !== null && price * itemsPerOrder(stream) >= freeOver ? 0 : charge;
}

/**
 * What the customer pays for delivery, for one item, in a month: the part of
 * monthlyPrice above the price as typed.
 */
export function deliveryShare(stream: RevenueStreamValue): number {
    const delivery = deliveryChargeOf(stream) / itemsPerOrder(stream) * sentShare(stream);
    return delivery * chargeFactor(stream);
}

/**
 * A price as the documents and pages show it, its typed figure always in view
 * (owner, 2026-12-13: "Values, and texts should be the same"): "£180", or, with
 * a delivery charge counted in, "£184: £180 and £4 for delivery" (in words, no sum in brackets: Design 2 s16, "Reading for everyone", item 4).
 */
export function priceShown(total: number, delivery: number, format: (amount: number) => string): string {
    return delivery > 0.005 ? format(total) + ": " + format(total - delivery) + " and " + format(delivery) + " for delivery" : format(total);
}

/**
 * The share of a charge that falls in one month: 1 for a monthly or
 * one-off charge, a third for a quarterly one, a twelfth for an annual
 * one. A charge's costs per unit are spread the same way.
 */
function chargeFactor(stream: RevenueStreamValue): number {
    return REVENUE_FREQUENCIES.find(entry => entry.id === stream.frequency)?.factor ?? 1;
}

/**
 * The volume at the normal level: as entered, or, for a stream given
 * month by month, the volume of the last month listed.
 */
export function normalVolume(stream: RevenueStreamValue): number {
    if (stream.development === "detailed") {
        const last = stream.detailed
            .filter(entry => monthOrdinal(entry.month) !== null)
            .sort((a, b) => (monthOrdinal(a.month) ?? 0) - (monthOrdinal(b.month) ?? 0))
            .pop();
        return Math.max(0, parseDecimal(last?.volume ?? "") ?? 0);
    }
    return Math.max(0, parseDecimal(stream.volume) ?? 0);
}

/**
 * THE SHARE OF THE UNITS SENT (owner, 2026-12-29 01:10 UTC+2: "have you separate the online sales to the shop? That would effect the expenses for posting and
 * packing"; Questions 18 s3, S1): the units sold where the customer is not there to take them (online, a marketplace), out of all, in an average month. What
 * the customer pays for delivery and what the courier costs fall only on these; a sale in the studio, the shop or at a fair is handed over. 1 where unsaid.
 */
export function sentShare(stream: RevenueStreamValue): number {
    return stream.sent === undefined ? 1 : Math.min(1, Math.max(0, stream.sent));
}

/** Units in an average order: 1 unless said otherwise. */
export function itemsPerOrder(stream: RevenueStreamValue): number {
    const items = parseDecimal(stream.itemsPerOrder);
    // An order holds at least one: fewer counts as 1.
    return items !== null && items >= 1 ? Math.min(MAX_ITEMS, items) : 1;
}

/**
 * The variable cost of one unit of a stream: its Offering's costs per
 * unit, recorded on Page 3, and its costs per order shared by the
 * items in an order.
 */
export function streamVariableCost(stream: RevenueStreamValue, inputs: BreakEvenInputs): number {
    const perOrder = inputs.perOrderByOffering[stream.offeringId] ?? 0;
    const sending = inputs.sendingByOffering?.[stream.offeringId] ?? 0;
    // (A resource ticked on the posting activity falls on the units sent, one ticked on a studio, fair or visit activity on those handed over: Questions 18 s3, S1.)
    const falling = inputs.fallingByOffering?.[stream.offeringId] ?? { sentUnit: 0, handedUnit: 0, handedOrder: 0 };
    const sent = sentShare(stream);
    const unit = (inputs.variableByOffering[stream.offeringId] ?? 0) - falling.sentUnit * (1 - sent) - falling.handedUnit * sent;
    return (unit + (perOrder - sending - falling.handedOrder + sending * sent + falling.handedOrder * (1 - sent)) / itemsPerOrder(stream)) * chargeFactor(stream);
}

/** Units in each month of the plan, index 0 = Month 1. */
export function streamVolumes(stream: RevenueStreamValue, start: StrategyMonthValue): number[] {

    const volumes = new Array<number>(MODEL_MONTHS).fill(0);
    const normal = Math.max(0, parseDecimal(stream.volume) ?? 0);
    const first = (planMonth(start, stream.start) ?? 1) - 1;

    if (stream.development === "detailed") {

        // Each entry holds from its month until the next one; before
        // the first, nothing.
        const points = stream.detailed
            .map(entry => ({
                index: (planMonth(start, entry.month) ?? 1) - 1,
                volume: Math.max(0, parseDecimal(entry.volume) ?? 0)
            }))
            .sort((a, b) => a.index - b.index);

        let current = 0;
        let next = 0;

        for (let index = 0; index < MODEL_MONTHS; index++) {
            while (next < points.length && points[next].index <= index) {
                current = points[next].volume;
                next++;
            }
            volumes[index] = current;
        }

        return withDated(volumes, stream, start, 0);

    }

    const initial = Math.max(0, parseDecimal(stream.initialVolume) ?? 0);
    const ramp = Math.min(MAX_MONTHS, Math.max(1, Math.floor(parseDecimal(stream.rampMonths) ?? 1)));

    // (CLIENTS WHO STAY (owner, 2026-12-28, go on "Check Sales Forecast and Capacity & Delivery"; Questions 20, 15.1): a recurring Offering's clients add up
    // as each month's joining less the share cancelling, so the level comes fast at first and slowly at the end: normal x (1 - (1 - cancelling)^months).
    // Quillfield's retainers: 2.34 clients in month 6, not the straight line's 1.57.)
    const leaving = stream.leaving;
    if (stream.development === "gradual" && leaving !== undefined && leaving > 0 && leaving < 1) {
        for (let index = first; index < MODEL_MONTHS; index++) {
            volumes[index] = normal * (1 - Math.pow(1 - leaving, index - first + 1));
        }
        return volumes;
    }

    // (REPEAT PURCHASES BUILD UP OVER A YEAR (owner, 2026-12-28, go on "Check Sales Forecast and Capacity & Delivery"; Questions 20, 15.1): each month's new
    // regulars buy through their first year, so month 1 has none and the full level comes in month 13. Lumen's throws: 25% of buyers come back within a year.)
    const repeat = Math.min(1, Math.max(0, stream.repeatShare ?? 0));
    for (let index = first; index < MODEL_MONTHS; index++) {
        const since = index - first;
        const level = (stream.development === "gradual" && since < ramp - 1
            ? initial + (normal - initial) * since / (ramp - 1)
            : normal);
        volumes[index] = (repeat > 0 ? level * (1 - repeat) + normal * repeat * Math.min(since, 12) / 12 : level) * grownBy(stream, since);
    }
    return withDated(volumes, stream, start, first);

}

/**
 * GROWTH A YEAR BY PLACE (owner, 2026-12-29 01:10 UTC+2: "you need to increase them with a rate ... because of the consistent presence on social media, and as
 * physical store"; Questions 18 s3, G1): each place's part of the level sales grows by its Growth / Year (%), month by month from the first month of sales,
 * so a place growing faster takes a larger part in time. The events' own sales stay as typed. 1 without growth.
 */
function grownBy(stream: RevenueStreamValue, since: number): number {
    const parts = stream.growth ?? [];
    const total = parts.reduce((sum, part) => sum + part.share, 0);
    if (parts.length === 0 || total <= 0) {
        return 1;
    }
    return parts.reduce((sum, part) => sum + part.share / total * Math.pow(1 + part.rate, since / 12), 0);
}

/**
 * The volumes with an event's sales added in the months it runs, from the month the Offering is on sale (S7), then held to what the stock can serve (D3): a
 * month the stock line runs short of sells only its share.
 */
function withDated(volumes: number[], stream: RevenueStreamValue, start: StrategyMonthValue, first: number): number[] {
    // (THE DEMAND PATTERN'S MONTHS (Questions 18 s3, B2): each month's level sales by its calendar month's factor, before the events' own sales go on top.)
    const months = stream.months;
    const january = Number(start.month) - 1;
    if (months && months.length === 12 && Number.isInteger(january) && january >= 0) {
        for (let index = first; index < MODEL_MONTHS; index++) {
            volumes[index] *= months[(january + index) % 12];
        }
    }
    // (CLOSED DAYS (B5): each month's walk-in sales less its share of open days closed.)
    const closed = stream.closed;
    const walkIn = stream.walkIn ?? 0;
    if (closed && walkIn > 0 && Number.isInteger(january) && january >= 0) {
        for (let index = first; index < MODEL_MONTHS; index++) {
            const at = january + index;
            const key = (Number(start.year) + Math.floor(at / 12)) + "-" + String(at % 12 + 1).padStart(2, "0");
            volumes[index] *= 1 - (closed[key] ?? 0) * walkIn;
        }
    }
    (stream.dated ?? []).forEach(entry => {
        const index = (planMonth(start, entry.month) ?? 0) - 1;
        if (index >= first && index < MODEL_MONTHS) {
            volumes[index] += entry.volume;
        }
    });
    (stream.held ?? []).forEach((share, index) => {
        if (index < MODEL_MONTHS) {
            volumes[index] *= Math.min(1, Math.max(0, share));
        }
    });
    return volumes;
}

/**
 * Revenue EARNED each month and cash RECEIVED each month. They
 * differ only where the payment timing says so.
 */
export function streamRevenue(
    stream: RevenueStreamValue,
    start: StrategyMonthValue
): { earned: number[]; received: number[] } {

    const price = monthlyPrice(stream) ?? 0;
    const earned = streamVolumes(stream, start).map(volume => volume * price);
    const received = new Array<number>(MODEL_MONTHS).fill(0);

    const delay = Math.min(MAX_MONTHS, Math.max(0, Math.floor(parseDecimal(stream.paymentDelay) ?? 0)));
    const firstShare = Math.min(100, Math.max(0, parsePercent(stream.firstPercent) ?? 50)) / 100;

    const add = (index: number, amount: number) => {
        if (index < MODEL_MONTHS) {
            received[index] += amount;
        }
    };

    /* A quarterly or annual charge paid upfront: what each period
       earns arrives in its first month. */
    const period = stream.frequency === "quarterly" ? 3 : stream.frequency === "annually" ? 12 : 1;
    if (stream.paymentTiming === "upfront" && period > 1) {
        const first = earned.findIndex(amount => amount > 0);
        if (first >= 0) {
            for (let index = first; index < MODEL_MONTHS; index += period) {
                add(index, earned.slice(index, index + period).reduce((sum, amount) => sum + amount, 0));
            }
        }
        return { earned, received: lagged(received, stream.receiptLag) };
    }

    earned.forEach((amount, index) => {
        switch (stream.paymentTiming) {
            case "completion":
                add(index + delay, amount);
                break;
            case "split":
            case "milestone":
                add(index, amount * firstShare);
                add(index + delay, amount * (1 - firstShare));
                break;
            default:
                add(index, amount);
        }
    });

    return { earned, received: lagged(received, stream.receiptLag) };

}

/** Money received some months later than planned: moved on, none lost within the model. */
function lagged(received: number[], months = 0): number[] {
    if (months <= 0) {
        return received;
    }
    const later = new Array<number>(MODEL_MONTHS).fill(0);
    received.forEach((amount, index) => {
        if (index + months < MODEL_MONTHS) {
            later[index + months] += amount;
        }
    });
    return later;
}

/** A month moved by whole months; an unset one counts as the plan's first. */
function shiftMonth(month: StrategyMonthValue, by: number, start: StrategyMonthValue): StrategyMonthValue {
    const base = monthOrdinal(month) ?? monthOrdinal(start);
    if (base === null || by === 0) {
        return month;
    }
    const moved = base + by;
    return { month: String(moved % 12 + 1).padStart(2, "0"), year: String(Math.floor(moved / 12)) };
}

export interface WhatIf {
    /** Percent change in every price. */
    price: number;
    /** Percent change in every volume. */
    volume: number;
    /** Months revenue begins later (negative: earlier). */
    delay: number;
}

/**
 * The revenue assumptions with every price, volume and start moved
 * together -- the what-if on Sustainability. Never stored:
 * it asks "what would it take?", it does not change the plan.
 */
export function withWhatIf(
    page: FinancialSustainabilityValue,
    change: WhatIf,
    start: StrategyMonthValue
): FinancialSustainabilityValue {

    // A price is money, a volume a count: each read as its page reads it.
    const scale = (value: string, percent: number, parse = parseDecimal) => {
        const amount = parse(value);
        return amount === null || percent === 0 ? value : numberAsText(amount * (1 + percent / 100));
    };

    return {
        streams: page.streams.map(stream => ({
            ...stream,
            price: scale(stream.price, change.price, parseAmount),
            volume: scale(stream.volume, change.volume),
            initialVolume: scale(stream.initialVolume, change.volume),
            start: shiftMonth(stream.start, change.delay, start),
            detailed: stream.detailed.map(entry => ({
                ...entry,
                volume: scale(entry.volume, change.volume),
                month: shiftMonth(entry.month, change.delay, start)
            }))
        }))
    };

}
