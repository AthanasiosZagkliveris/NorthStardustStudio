/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { asObject, asText, randomId } from "../answers/Readers.ts";
import { type StrategyMonthValue } from "../answers/AnswerUtils.ts";
import { EMPTY_MONTH } from "./stored.ts";
import { asList, asMonth, oneOf } from "./period.ts";

/* ==========================================================
   Page 5 -- what is stored
========================================================== */

export const REVENUE_UNITS = [
    "Product", "Project", "Session", "Participant", "Hour", "Day",
    "Client", "User", "Order",
    // (By the word, page or image, and by an amount in its measure: What is one sale? (O25), the Offering cards plan, 2026-12-22.)
    "Word", "Page", "Image", "Kilogram", "Metre", "Square Metre", "Litre", "Pound", "Yard", "Square Foot", "Gallon",
    "Other"
] as const;

/**
 * PER FOLLOWS CHARGED (the merged time and cost plan's U1 and U2, owner's go 2026-12-16 11:00 UTC+2, "Do what is the best"): only the units a price can be per
 * for the way it is charged; with Charged not chosen, all of them. Subscription and Licence are gone: a recurring price is per Client or per User, and the
 * charge itself says it is paid every month, quarter or year.
 */
export function revenueUnitsFor(charge: string): readonly string[] {
    if (charge === "per-sale") {
        return ["Product", "Order", "Session", "Participant", "Hour", "Day", "Word", "Page", "Image", "Kilogram", "Metre", "Square Metre", "Litre", "Pound", "Yard", "Square Foot", "Gallon", "Other"];
    }
    if (charge === "per-project") {
        return ["Project", "Day", "Hour", "Other"];
    }
    if (charge === "weekly" || charge === "monthly" || charge === "quarterly" || charge === "annually") {
        return ["Client", "User", "Other"];
    }
    return REVENUE_UNITS;
}

/** An earlier answer's unit as asked now: a Subscription or a Licence is per Client (U2). */
export function asRevenueUnit(saved: string): string {
    return saved === "Subscription" || saved === "Licence" ? "Client" : saved;
}

/**
 * How a stream is charged: the one question that used to be two
 * (Revenue Model and Frequency). A sale or a project is paid once;
 * a subscription or retainer every period, by those active.
 */
export const REVENUE_CHARGES = [
    { id: "per-sale", label: "Per sale", model: "Sale" },
    { id: "per-project", label: "Per project", model: "Project / Contract" },
    // (Weekly: a subscription that renews every week, How often? on the Offering card (the plan "Offering cards", section 16, S3).)
    { id: "weekly", label: "Weekly", model: "Subscription / Retainer" },
    { id: "monthly", label: "Monthly", model: "Subscription / Retainer" },
    { id: "quarterly", label: "Quarterly", model: "Subscription / Retainer" },
    { id: "annually", label: "Annually", model: "Subscription / Licence" }
] as const;

/** The revenue model a stream's charging implies, for the documents. */
export function revenueModelLabel(stream: RevenueStreamValue): string {
    return REVENUE_CHARGES.find(entry => entry.id === stream.frequency)?.model ?? "";
}

/** Earlier ways of charging, as the ones asked now. */
function asCharge(frequency: string): RevenueFrequency | "" {
    if (frequency === "per-contract") {
        return "per-project";
    }
    if (frequency === "one-time" || frequency === "usage-based" || frequency === "other") {
        return "per-sale";
    }
    return REVENUE_CHARGES.some(entry => entry.id === frequency) ? frequency as RevenueFrequency : "";
}

export const REVENUE_FREQUENCIES = [
    { id: "one-time", label: "One-time", factor: 1 },
    { id: "per-sale", label: "Per sale", factor: 1 },
    // (A week's price a month: 52 weeks over 12 months.)
    { id: "weekly", label: "Weekly", factor: 52 / 12 },
    { id: "monthly", label: "Monthly", factor: 1 },
    { id: "quarterly", label: "Quarterly", factor: 1 / 3 },
    { id: "annually", label: "Annually", factor: 1 / 12 },
    { id: "per-project", label: "Per project", factor: 1 },
    { id: "per-contract", label: "Per contract", factor: 1 },
    { id: "usage-based", label: "Usage-based", factor: 1 },
    { id: "other", label: "Other", factor: 1 }
] as const;

type RevenueFrequency = typeof REVENUE_FREQUENCIES[number]["id"];

/** A recurring charge: its volume is how many are ACTIVE, not sold. */
export function isRecurringRevenue(frequency: string): boolean {
    return frequency === "weekly" || frequency === "monthly" || frequency === "quarterly" || frequency === "annually";
}

export const REVENUE_DEVELOPMENTS = [
    { id: "steady", label: "Steady from the start", explanation: "The expected volume from the month revenue begins." },
    { id: "gradual", label: "Gradual build-up", explanation: "Starts lower and grows evenly to the expected volume." },
    { id: "detailed", label: "Month by month", explanation: "Enter the volume for the months that differ." }
] as const;

type RevenueDevelopment = typeof REVENUE_DEVELOPMENTS[number]["id"];

export const PAYMENT_TIMINGS = [
    { id: "", label: "When earned" },
    { id: "upfront", label: "Upfront" },
    { id: "completion", label: "On completion" },
    { id: "split", label: "Split" },
    { id: "milestone", label: "Milestones" },
    { id: "other", label: "Other" }
] as const;

type PaymentTiming = typeof PAYMENT_TIMINGS[number]["id"];

export interface RevenueStreamValue {
    /**
     * Months later than planned that customers pay, on top of the
     * payment timing: set only by the stress test, never stored.
     */
    receiptLag?: number;
    /**
     * A recurring Offering's share of clients cancelling a month (0.10 for 10%), set by the Sales Forecast (withDemand), never stored: the build-up
     * then follows the clients who stay, active = last month's x (1 - cancelling) + joining, not a straight line (Questions 20, 15.1).
     */
    leaving?: number;
    /**
     * The share of the normal sales that are repeat purchases (0.20 for a fifth), set by the Sales Forecast (withDemand), never stored: none in the first
     * month, as no customer has bought yet, then a twelfth more each month to the full share in month 13 (Questions 20, 15.1).
     */
    repeatShare?: number;
    id: string;
    /** A Page 1 Offering. */
    offeringId: string;
    model: string;
    modelOther: string;
    price: string;
    unit: string;
    unitOther: string;
    frequency: RevenueFrequency | "";
    /** Units a month at the normal operating level. */
    volume: string;
    /** When revenue begins. Unset: the plan's first month. */
    start: StrategyMonthValue;
    development: RevenueDevelopment;
    /** Gradual: the first month's volume, and months to reach normal. */
    initialVolume: string;
    rampMonths: string;
    /** Month by month: volumes from a month on. */
    detailed: { id: string; month: StrategyMonthValue; volume: string }[];
    /** No longer used: an Offering's costs are recorded on Page 3. Kept empty. */
    variableCost: string;
    /** Units in an average order: what a per-order cost is shared by. "" = 1. */
    itemsPerOrder: string;
    /** What the customer pays towards delivery, per order. */
    deliveryCharge: string;
    /** The order value from which delivery is free (D3, owner's go 2026-12-28 13:24 UTC+2): absent or "" = always charged; kept only once typed. */
    freeOver?: string;
    paymentTiming: PaymentTiming;
    /** Completion / split: months after the sale the (rest) is paid. */
    paymentDelay: string;
    /** Split / milestone: percent paid at the start. */
    firstPercent: string;
    description: string;
    /**
     * PRICE OPTIONS (the price proposal's P4; owner's pick 2026-12-15 09:32 UTC+2): up to three prices for one Offering, each a name, a price and its share of
     * the sales (Starter 70%, Pro 30%; a first visit and a follow-up). Where any is given, the stream's price is their average by share (`optionsAverage`),
     * so every figure reads one price. Absent: one price, as before.
     */
    options?: PriceOption[];
    /**
     * EVENT SALES IN THEIR MONTHS (S7): the units each run of an event sells, put in the months the event runs (eventRuns), on top of the month's volume. Set by
     * withDemand from the Sales Forecast, never stored.
     */
    dated?: { month: StrategyMonthValue; volume: number }[];
    /**
     * THE DEMAND PATTERN'S MONTHS (Questions 18 s3, B2 and B3): twelve factors, January to December, averaging one, that spread an Offering's level sales
     * over the calendar months (demandPattern). Set by withDemand, never stored.
     */
    months?: number[];
    /**
     * CLOSED DAYS (Questions 18 s3, B5): each month's share of open days closed ("YYYY-MM"), and the share of the sales made there and then (walk-in). Set by
     * withDemand, never stored.
     */
    closed?: Record<string, number>;
    walkIn?: number;
    /**
     * GROWTH A YEAR BY PLACE (Questions 18 s3, G1): each place's part of the level sales and its growth a year (0.15 for 15%), from the Sales Forecast's
     * Growth / Year (%). Set by withDemand, never stored.
     */
    growth?: { share: number; rate: number }[];
    /** THE SHARE OF THE UNITS SENT (sentShare; Questions 18 s3, S1), from where the Sales Forecast places the sales. Set by withDemand, never stored. */
    sent?: number;
    /**
     * SALES HELD TO THE STOCK (the sales plan's D3; owner, 2026-12-28 15:03 UTC+2: "sales cannot be more that the number that the organisation can produse"):
     * the share of each plan month's sales the stock line can serve, from 0 to 1, by plan month from 0. Set by `withSalesHeld` from the stock line, never stored.
     */
    held?: number[];
}

export interface PriceOption {
    id: string;
    name: string;
    price: string;
    /** Its share of the sales, in percent. */
    share: string;
}

/** The most price options one Offering holds. */
export const MAX_PRICE_OPTIONS = 3;

export function createPriceOption(): PriceOption {
    return { id: randomId("option"), name: "", price: "", share: "" };
}

/** The options' price, weighted by their shares (out of the shares given); null while no option has both a price and a share. */
export function optionsAverage(options: readonly PriceOption[]): number | null {
    const priced = options.map(option => ({ price: Number.parseFloat(option.price.replace(/,/g, "")), share: Number.parseFloat(option.share) }))
        .filter(option => Number.isFinite(option.price) && option.price >= 0 && Number.isFinite(option.share) && option.share > 0);
    const shares = priced.reduce((sum, option) => sum + option.share, 0);
    return shares > 0 ? Math.round(priced.reduce((sum, option) => sum + option.price * option.share, 0) / shares * 100) / 100 : null;
}

/** The options in words, for the documents: "Starter £8.00 for 70% of the sales, Pro £14.00 for 30%". Empty without two options priced. */
export function optionsSentence(options: readonly PriceOption[] | undefined, format: (amount: number) => string): string {
    const priced = (options ?? []).filter(option => Number.isFinite(Number.parseFloat(option.price.replace(/,/g, ""))));
    if (priced.length < 2) {
        return "";
    }
    return priced.map((option, at) => (option.name.trim() || "An option") + " " + format(Number.parseFloat(option.price.replace(/,/g, "")))
        + " for " + (Number.parseFloat(option.share) || 0) + "%" + (at === 0 ? " of the sales" : "")).join(", ");
}

export interface FinancialSustainabilityValue {
    streams: RevenueStreamValue[];
}

export function createRevenueStream(): RevenueStreamValue {
    return {
        id: randomId("stream"),
        offeringId: "",
        model: "",
        modelOther: "",
        price: "",
        unit: "",
        unitOther: "",
        frequency: "",
        volume: "",
        start: { ...EMPTY_MONTH },
        development: "steady",
        initialVolume: "",
        rampMonths: "",
        detailed: [],
        variableCost: "",
        itemsPerOrder: "",
        deliveryCharge: "",
        paymentTiming: "",
        paymentDelay: "",
        firstPercent: "",
        description: ""
    };
}

export function createDetailedVolume() {
    return { id: randomId("volume"), month: { ...EMPTY_MONTH }, volume: "" };
}

const DEVELOPMENT_IDS = REVENUE_DEVELOPMENTS.map(entry => entry.id);

const TIMING_IDS = PAYMENT_TIMINGS.map(entry => entry.id);

export function asFinancialSustainabilityValue(value: unknown): FinancialSustainabilityValue {

    const source = asObject(value);

    return {
        streams: asList(source.streams).map(entry => {
            const row = asObject(entry);
            return {
                id: asText(row.id) || randomId("stream"),
                offeringId: asText(row.offeringId),
                model: asText(row.model),
                modelOther: asText(row.modelOther),
                price: asText(row.price),
                unit: asRevenueUnit(asText(row.unit)),
                unitOther: asText(row.unitOther),
                frequency: asCharge(asText(row.frequency)),
                volume: asText(row.volume),
                start: asMonth(row.start),
                development: oneOf(row.development, DEVELOPMENT_IDS, "steady"),
                initialVolume: asText(row.initialVolume),
                rampMonths: asText(row.rampMonths),
                detailed: asList(row.detailed).map(item => {
                    const part = asObject(item);
                    return {
                        id: asText(part.id) || randomId("volume"),
                        month: asMonth(part.month),
                        volume: asText(part.volume)
                    };
                }),
                // No longer asked: an Offering's costs are on Page 3.
                variableCost: "",
                itemsPerOrder: asText(row.itemsPerOrder),
                deliveryCharge: asText(row.deliveryCharge),
                ...(asText(row.freeOver) !== "" ? { freeOver: asText(row.freeOver) } : {}),
                paymentTiming: oneOf(row.paymentTiming, TIMING_IDS, ""),
                paymentDelay: asText(row.paymentDelay),
                firstPercent: asText(row.firstPercent),
                description: asText(row.description),
                ...(() => {
                    const options = asList(row.options).slice(0, MAX_PRICE_OPTIONS).map(item => {
                        const part = asObject(item);
                        return { id: asText(part.id) || randomId("option"), name: asText(part.name), price: asText(part.price), share: asText(part.share) };
                    });
                    return options.length > 0 ? { options } : {};
                })()
            };
        })
    };

}

export const FINANCIAL_SUSTAINABILITY_SECTIONS = ["Revenue", "Break Even"] as const;

export function financialSustainabilitySectionsEmpty(value: unknown): boolean[] {
    return [asFinancialSustainabilityValue(value).streams.length === 0, false];
}
