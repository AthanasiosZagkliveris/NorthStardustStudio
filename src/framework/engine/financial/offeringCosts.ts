/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { type CostFrequency } from "./lists.ts";
import { isPerUnit, isScheduled, ORDER_UNITS, type CostLine } from "./costs.ts";
import { lineMonthly } from "./natures.ts";
import { parseDecimal } from "./Amounts.ts";

/* ==========================================================
   One Offering's costs
========================================================== */

interface OfferingCosts {
    /** Paid for each unit or project sold. */
    perUnit: { name: string; amount: number; basis: "unit" | "order" | "project" | "variable part" }[];
    /** Paid every period, whatever is sold. */
    recurring: { name: string; monthly: number; frequency: CostFrequency; amount: number }[];
    oneTime: { name: string; amount: number }[];
    variablePerUnit: number;
    fixedMonthly: number;
    oneTimeTotal: number;
}

/**
 * What one Offering costs, from its own lines on Financial Foundation
 * (those recorded on Page 3's Offering's Capability): what each sale
 * costs, what it costs every month regardless, and what it cost to
 * set up. The same figures break even is measured with, per Offering.
 */
export function offeringCosts(lines: CostLine[], offeringId: string): OfferingCosts {

    const result: OfferingCosts = {
        perUnit: [], recurring: [], oneTime: [],
        variablePerUnit: 0, fixedMonthly: 0, oneTimeTotal: 0
    };

    lines.forEach(line => {

        if (!line.offeringIds.includes(offeringId) || !line.counted || line.amount === null) {
            return;
        }

        // A cost several Offerings share is shared out by the shares of the card (equally where it gives none).
        const share = line.offeringShares?.[offeringId] ?? 1 / line.offeringIds.length;
        const shared = line.offeringIds.length > 1 ? " (shared)" : "";

        if (isPerUnit(line)) {
            result.perUnit.push({
                name: line.name,
                amount: line.amount,
                basis: line.frequency === "per-project" ? "project" : line.frequency === "per-order" ? "order" : "unit"
            });
            if (line.frequency !== "per-order") {
                result.variablePerUnit += line.amount;
            }
            return;
        }

        if (line.frequency === "one-time") {
            result.oneTime.push({ name: line.name + shared, amount: line.amount * share });
            result.oneTimeTotal += line.amount * share;
            return;
        }

        if (!isScheduled(line)) {
            return;
        }

        // A semi-variable cost, once separated: its fixed part a
        // month, its variable part with each unit.
        const separated = line.behaviour === "semi-variable" &&
            (line.fixedPart !== null || line.variablePerUnit !== null);
        const fixedAmount = separated ? line.fixedPart ?? 0 : line.amount;

        if (fixedAmount > 0) {
            const monthly = lineMonthly(line, fixedAmount) * share;
            result.recurring.push({ name: line.name + shared, monthly, frequency: line.frequency, amount: fixedAmount * share });
            result.fixedMonthly += monthly;
        }

        if (separated && line.variablePerUnit !== null && line.variablePerUnit > 0) {
            result.perUnit.push({ name: line.name, amount: line.variablePerUnit, basis: "variable part" });
            result.variablePerUnit += line.variablePerUnit;
        }

    });

    return result;

}

/** One thing a sale of an Offering costs, from a card linked to it. */
interface SaleUse {
    name: string;
    /** The amount, or for a share of the price its percent. */
    amount: number;
    per: "sale" | "order" | "project" | "percent";
    /** A share of the price's fixed fee an order, as the Channel Fee Table charges it (Shopify Payments' 25p): 0 or absent where none. */
    perOrder?: number;
}

/** A card linked to the Offering, as "One sale uses" reads it. */
interface SaleCard {
    name: string;
    price: string;
    frequency: string;
    unit: string;
    /** The card's Qty, multiplied in where a Per unit price is for part of the work (a partner's 0.4 of an hour). */
    quantity?: string;
    multiply?: boolean;
    /** An asset bought (an asset group's card): used by each sale, paid once, so not a cost of the sale. */
    purchase?: boolean;
    /** A Per project card with a Start date or a payment plan: a dated payment in the calendar (isProjectPayment), not a cost of each sale. */
    dated?: boolean;
    /** A % of Rev card the Channel Fee Table charges (chargedFeeFor): the rate it charges, and its fixed fee an order. */
    charged?: { percent: number; perOrder: number };
}

/**
 * WHAT ONE SALE USES, AND WHAT IT COSTS (owner, 2026-12-14 12:40 UTC+2: "So to make that offering only this 2 things were required?"): every card linked
 * to the Offering whose price is paid with each sale -- materials and supplies per unit, per order (a courier), per project, and a share of the price (a
 * payment or marketplace fee) -- read as the cost model reads it (fromCapabilityFrequency: Per unit of "order" is per order; an asset bought is not). The
 * equipment used and the running costs stay apart: one sale does not pay for them. Largest first, the percents last.
 */
export function oneSaleUses(cards: readonly SaleCard[]): SaleUse[] {
    const uses: SaleUse[] = [];
    for (const card of cards) {
        const price = parseDecimal(card.price);
        // (A fee card with no rate typed is charged the table's rate (change 10).)
        if (card.frequency === "percent-revenue" && card.charged && (price === null || price <= 0)) {
            uses.push({ name: card.name.trim(), amount: card.charged.percent, per: "percent", ...(card.charged.perOrder > 0 ? { perOrder: card.charged.perOrder } : {}) });
            continue;
        }
        if (price === null || price <= 0 || card.purchase || (card.frequency === "per-project" && card.dated)) {
            continue;
        }
        const quantity = card.multiply ? parseDecimal(card.quantity ?? "") : null;
        const amount = Math.round(price * (quantity !== null && quantity > 0 ? quantity : 1) * 100) / 100;
        if (card.frequency === "percent-revenue") {
            // (THE FEE AS CHARGED (owner, 2026-12-17 06:59 UTC+2, the Shopify card's 25p an order): a fee the Channel Fee Table charges reads its rate and its
            // fixed fee an order from there, as the forecast counts them, not only the rate typed on the card.)
            uses.push(card.charged
                // (A rate typed on the card is the founder's own deal and replaces the table's; the table's fixed fee still counts (change 10).)
                ? { name: card.name.trim(), amount: price, per: "percent", ...(card.charged.perOrder > 0 ? { perOrder: card.charged.perOrder } : {}) }
                : { name: card.name.trim(), amount: price, per: "percent" });
        } else if (card.frequency === "per-order" || (card.frequency === "per-unit" && ORDER_UNITS.includes(card.unit.trim()))) {
            uses.push({ name: card.name.trim(), amount, per: "order" });
        } else if (card.frequency === "per-unit") {
            uses.push({ name: card.name.trim(), amount, per: "sale" });
        } else if (card.frequency === "per-project") {
            uses.push({ name: card.name.trim(), amount, per: "project" });
        }
    }
    return uses.sort((a, b) => (a.per === "percent" ? 1 : 0) - (b.per === "percent" ? 1 : 0) || b.amount - a.amount);
}

/** One use as a short phrase: "Yarn £26.00", "DPD Local £7.50 an order", "Shopify Payments 2.5% of the price and £0.25 an order". */
export function saleUseText(use: SaleUse, format: (amount: number) => string): string {
    return use.per === "percent" ? use.name + " " + use.amount + "% of the price" + (use.perOrder ? " and " + format(use.perOrder) + " an order" : "")
        : use.name + " " + format(use.amount) + (use.per === "order" ? " an order" : use.per === "project" ? " a project" : "");
}
