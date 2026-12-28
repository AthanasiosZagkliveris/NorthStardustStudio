/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { parseDecimal } from "./Amounts.ts";
import { type CostFrequency } from "./lists.ts";
import { dayNumber, isOfferingProjectCost, isProjectPayment, monthsBetween, projectTotal, type CostLine } from "./costs.ts";

/* ==========================================================
   The cost nature (cost model, section 4; automatic rules C1 to C16)
========================================================== */

/**
 * WHAT A COST IS, set by the rules (the user may change it, from the Opening Date on):
 * - "startup": a Startup Expense, a one-time cost before the opening (legal and incorporation fees, a licence, a domain). Written off, never capitalised.
 * - "pre-operating": a Pre-Operating Expense, a time-dependent cost before the opening (rent during works, early salaries). Written off, never capitalised.
 * - "capex": Capital Expenditure: a physical asset at or above the capitalisation limit, a service bundled into it, or an intangible right (a franchise fee).
 * - "opex": an operating expense.
 * - "cogs": a cost of goods sold, or of delivering the offering.
 * - "inventory": opening stock, a separate cash line outside the contingency base; it reaches COGS as it is sold.
 * - "deposit": a deposit paid before the opening (a lease's): an asset returned later, never an expense; a separate cash line outside the contingency base
 *   (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" X1).
 */
export const COST_NATURES = ["startup", "pre-operating", "capex", "opex", "cogs", "inventory", "deposit"] as const;

export type CostNature = typeof COST_NATURES[number];

export const COST_NATURE_LABELS: Record<CostNature, string> = {
    startup: "Startup Expense",
    "pre-operating": "Pre-Operating Expense",
    capex: "CapEx",
    opex: "OpEx",
    cogs: "COGS",
    inventory: "Opening inventory",
    deposit: "Deposit"
};

/** What the cost nature rules need that is not on a line. */
export interface NatureContext {
    /** The Opening Date (an ISO date); "" while none is given. */
    openingDate: string;
    /** The capitalisation limit; null while none is set (every purchase of a physical asset is then an asset). */
    capitalisationLimit: number | null;
    /** The cost of one unit with its linked services, by the id of the card (assetUnitCost); a line without one uses its own price. */
    assetUnitCosts?: Readonly<Record<string, number>>;
}

/** The groups whose cards the Offering's rule C7 makes COGS whatever their driver. */
const COGS_GROUPS: readonly string[] = ["materials-stock", "delivery-team", "delivery-running-costs", "site-hire"];

const isRecurring = (frequency: CostFrequency) => frequency === "monthly" || frequency === "quarterly" || frequency === "annually" || frequency === "biennially";

/**
 * THE NATURE OF A COST FROM THE OPENING DATE, or with no date (steps 2 and 5 of the rules): the first rule that fits.
 *
 * - C2: a service linked to an asset is part of it: CapEx, before or after the opening.
 * - C5: a Percentage billing type, or a % of Rev driver: a calculated COGS line.
 * - C3: a lump sum by its cost option: an upfront franchise fee is an intangible asset (CapEx, amortised); a set-up fee, legal drafting or an initial licence
 *   is a one-time OpEx. The capitalisation limit never applies to an intangible right.
 * - C4: a purchase of a physical asset: CapEx when the cost of one unit, with its linked services, is at or above the limit; else OpEx.
 * - C7: an Offering card with a Per unit or Per project driver, or in Materials, Delivery Team, Delivery Running Costs or Site Hire: COGS.
 * - C6, C8, C15: a recurring fixed cost, and any other company cost: OpEx.
 */
function natureFromOpening(line: CostLine, context: NatureContext): CostNature {
    if (line.capitalisedInto) {
        return "capex";
    }
    if (line.billing === "percentage" || line.frequency === "usage-based") {
        return "cogs";
    }
    if (line.billing === "lump-sum") {
        return line.costOption === "franchise-fee" ? "capex" : "opex";
    }
    if (line.physicalAsset) {
        const unit = context.assetUnitCosts?.[line.id] ?? line.unitAmount ?? line.amount;
        return context.capitalisationLimit === null || unit === null || unit >= context.capitalisationLimit ? "capex" : "opex";
    }
    if (line.place === "offering" && (line.frequency === "per-unit" || line.frequency === "per-project" || line.frequency === "per-order" || COGS_GROUPS.includes(line.groupId ?? ""))) {
        return "cogs";
    }
    return "opex";
}

/**
 * THE NATURE OF A COST DATED BEFORE THE OPENING DATE (rule C1: it counts in the Total Pre-operational Budget):
 * - C5: a Percentage cost is COGS, never charged to the startup fund.
 * - C14: opening stock (a Materials & Stock card) is a separate cash line: opening inventory.
 * - C2: a service linked to an asset is added to it: CapEx.
 * - C3: a lump sum is an intangible asset (a franchise fee: CapEx) or a Startup Expense.
 * - C4: a physical asset at or above the limit is CapEx; below it, a Startup Expense.
 * - C16: any other pre-launch cost is written off: a one-time cost is a Startup Expense, a time-dependent one a Pre-Operating Expense.
 */
function natureBeforeOpening(line: CostLine, context: NatureContext): CostNature {
    if (line.billing === "percentage" || line.frequency === "usage-based") {
        return "cogs";
    }
    if (line.groupId === "materials-stock" && line.place === "offering") {
        return "inventory";
    }
    if (line.asset === "deposit") {
        return "deposit";
    }
    if (line.capitalisedInto) {
        return "capex";
    }
    if (line.billing === "lump-sum") {
        return line.costOption === "franchise-fee" ? "capex" : "startup";
    }
    if (line.physicalAsset) {
        return natureFromOpening(line, context) === "capex" ? "capex" : "startup";
    }
    return isRecurring(line.frequency) ? "pre-operating" : "startup";
}

/** A cost line split by the Opening Date, each part with its nature. */
interface NatureSplit {
    /** The part dated before the opening: its nature and its amount (null when none is). */
    before: { nature: CostNature; amount: number } | null;
    /** The nature from the opening on (null for a one-time cost wholly before it). */
    after: CostNature | null;
}

/**
 * THE COST NATURE OF A LINE, with its split around the Opening Date (rules C1 to C16, C13). A card that starts before the opening and runs past it has
 * both parts; a one-time cost dated before it has only the first; with no Opening Date or no Start date it has only the second. The user's own choice
 * (C13) replaces the nature from the opening on, and never moves a month out of the Pre-operational Budget.
 * A line that is not counted (a different currency, an incomplete card) has no nature.
 */
export function natureSplitOf(line: CostLine, context: NatureContext, chosen: CostNature | "" = ""): NatureSplit {
    if (!line.counted) {
        return { before: null, after: null };
    }
    const split = splitAtOpening(line, context.openingDate);
    // A Percentage cost is COGS whatever its date: wholly the rule's, there is no split.
    if (line.billing === "percentage" || line.frequency === "usage-based") {
        return { before: null, after: chosen || "cogs" };
    }
    const before = split.startsBefore && split.before > 0 ? { nature: natureBeforeOpening(line, context), amount: split.before } : null;
    // Paid in full on the Start date, or ended before the opening: wholly before it.
    if (before !== null && (line.frequency === "one-time" || line.frequency === "per-project" || !split.runsPast)) {
        return { before, after: null };
    }
    return { before, after: chosen || natureFromOpening(line, context) };
}

/** What the Total Pre-operational Budget holds (rule F1), by nature; opening inventory is outside the contingency base. */
export interface PreOperationalSchedule {
    capex: number;
    startup: number;
    preOperating: number;
    /** CapEx + Startup Expenses + Pre-Operating Expenses: the base of the Startup Contingency. */
    total: number;
    /** The cash for opening stock, added after the contingency calculation. */
    openingInventory: number;
    /** The deposits paid before the opening (returned later): added after the contingency calculation too. */
    deposits: number;
    /**
     * What is paid before the opening for the time after it, a prepaid expense: the year of an annual policy paid in January for a February opening
     * (owner's go 2026-12-28, error 3). It is cash to raise, outside the contingency's base, and the first trading months' cost, not a launch cost.
     */
    paidAhead: number;
    /** Percentage costs are COGS and never charged to the fund: left out. */
}

export function preOperationalSchedule(lines: readonly CostLine[], context: NatureContext, chosen: Readonly<Record<string, CostNature | undefined>> = {}): PreOperationalSchedule {
    const totals = { capex: 0, startup: 0, preOperating: 0, openingInventory: 0, deposits: 0, paidAhead: 0 };
    lines.forEach(line => {
        const part = natureSplitOf(line, context, chosen[line.id] ?? "").before;
        if (!part) {
            return;
        }
        totals.paidAhead += paidAheadAtOpening(line, context.openingDate, part.amount);
        switch (part.nature) {
            case "capex": totals.capex += part.amount; break;
            case "startup": totals.startup += part.amount; break;
            case "pre-operating": totals.preOperating += part.amount; break;
            case "inventory": totals.openingInventory += part.amount; break;
            case "deposit": totals.deposits += part.amount; break;
            default: break;
        }
    });
    const round = (value: number) => Math.round(value * 100) / 100;
    return {
        capex: round(totals.capex),
        startup: round(totals.startup),
        preOperating: round(totals.preOperating),
        total: round(totals.capex + totals.startup + totals.preOperating),
        openingInventory: round(totals.openingInventory),
        deposits: round(totals.deposits),
        paidAhead: round(totals.paidAhead)
    };
}

/**
 * What a recurring cost pays before the opening beyond the part of it dated before the opening (`before`, splitAtOpening): each payment falls on its Start
 * date and every period after it (a month, a quarter, a year, two years), in full, while it is before the Opening Date and the card's End date.
 */
export function paidAheadAtOpening(line: CostLine, openingDate: string, before: number): number {
    const step = line.frequency === "monthly" ? 1 : line.frequency === "quarterly" ? 3 : line.frequency === "annually" ? 12 : line.frequency === "biennially" ? 24 : null;
    const start = line.startDate ?? "";
    const openingDay = dayNumber(openingDate);
    if (step === null || line.amount === null || openingDay === null || dayNumber(start) === null) {
        return 0;
    }
    const endDay = dayNumber(line.endDate ?? "");
    let paid = 0;
    for (let period = 0; period < 1200; period++) {
        const day = dayNumber(addMonths(start, period * step));
        if (day === null || day >= openingDay || (endDay !== null && day > endDay)) {
            break;
        }
        paid += line.amount;
    }
    return Math.max(0, Math.round((paid - before) * 100) / 100);
}

/** An ISO date a number of months later, on the same day, or the month's last day where it has fewer (31 January and a month is 28 or 29 February). */
function addMonths(iso: string, months: number): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) {
        return "";
    }
    const total = Number(match[1]) * 12 + Number(match[2]) - 1 + months;
    const year = Math.floor(total / 12);
    const month = total % 12;
    const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const day = Math.min(Number(match[3]), last);
    return String(year).padStart(4, "0") + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
}

/**
 * A CARD SPLIT AT THE OPENING DATE (rule C1): the part of its cost dated before the Opening Date, which counts in the Total Pre-operational Budget,
 * and the part from the Opening Date, which follows the other rules. A card that runs past the opening splits by date: rent of 1,500 a month from
 * 3 months before the opening is 4,500 before and 1,500 a month after.
 *
 * - A one-time cost (and a Per project one, paid in full on its Start date) is wholly before the opening when its Start date is before it.
 * - A monthly, quarterly or annual cost counts the months from its Start date to the opening, or to its End date if that comes first.
 * - With no Opening Date, or no Start date, nothing is before the opening.
 * The cost is the line's amount for the period it is counted (a monthly equivalent for a quarterly or annual one).
 */
export function splitAtOpening(line: CostLine, openingDate: string): { before: number; startsBefore: boolean; runsPast: boolean } {
    const none = { before: 0, startsBefore: false, runsPast: false };
    const start = line.startDate ?? "";
    const startDay = dayNumber(start);
    const openingDay = dayNumber(openingDate);
    if (!line.counted || line.amount === null || startDay === null || openingDay === null || startDay >= openingDay) {
        return none;
    }
    const end = line.endDate ?? "";
    const endDay = dayNumber(end);
    const endsBefore = endDay !== null && endDay < openingDay;
    const runsPast = line.frequency !== "one-time" && line.frequency !== "per-project" && !endsBefore;
    // (Opening stock, a Materials & Stock card dated before the opening, is bought whole on its Start date, whatever its driver: the card's own price
    // times its Qty -- 9 kg of yarn at £85 a kg is £765 --, never the cost of one sale times the Qty (owner, 2026-12-21: Lumen's first throws' yarn).)
    const stock = line.place === "offering" && line.groupId === "materials-stock" && line.frequency === "per-unit";
    if (line.frequency === "one-time" || line.frequency === "per-project" || stock) {
        if (isProjectPayment(line)) {
            return { before: projectTotal(line), startsBefore: true, runsPast: false };
        }
        return { before: stock ? Math.round((line.unitAmount ?? line.amount) * Math.max(1, parseDecimal(line.cardQuantity ?? "") ?? 1) * 100) / 100 : line.amount, startsBefore: true, runsPast: false };
    }
    if (line.frequency === "monthly" || line.frequency === "quarterly" || line.frequency === "annually" || line.frequency === "biennially") {
        const perMonth = monthlyEquivalent(line.amount, line.frequency);
        if (endsBefore) {
            // (Ended before the opening: every month from the Start date's to the End date's.)
            return { before: Math.round(perMonth * Math.max(1, monthsBetween(start, end) + 1) * 100) / 100, startsBefore: true, runsPast };
        }
        // (BY DAYS (owner's go 2026-12-21 13:45 UTC+2, "Plan: opening stock in Tiles" C3): each month from the Start date is paid on its day, and covers the
        // month to the same day of the next; one that straddles the opening counts only its days before it, the rest is the first trading month's. Rent of
        // 1,250 from 17 March with the opening on 1 April is 604.84 before it (15 of 31 days); from 1 March, 1,250.)
        let months = 0;
        for (let month = 0; month < 1200; month++) {
            const paid = dayNumber(addMonths(start, month));
            const next = dayNumber(addMonths(start, month + 1));
            if (paid === null || next === null || paid >= openingDay) {
                break;
            }
            months += next <= openingDay ? 1 : (openingDay - paid) / (next - paid);
        }
        return { before: Math.round(perMonth * months * 100) / 100, startsBefore: true, runsPast };
    }
    // (Per unit, per order and % of Rev follow the sales, not the calendar: the forecast places them.)
    return { before: 0, startsBefore: true, runsPast };
}

/** A scheduled cost a month: a dated project cost of the Offerings, its total over 12 months (isOfferingProjectCost); any other, its monthly equivalent. */
export function lineMonthly(line: CostLine, amount: number): number {
    return isOfferingProjectCost(line) ? projectTotal(line) / 12 : monthlyEquivalent(amount, line.frequency);
}

export function monthlyEquivalent(amount: number, frequency: CostFrequency): number {
    switch (frequency) {
        case "monthly": return amount;
        case "quarterly": return amount / 3;
        case "annually": return amount / 12;
        case "biennially": return amount / 24;
        default: return 0;
    }
}
