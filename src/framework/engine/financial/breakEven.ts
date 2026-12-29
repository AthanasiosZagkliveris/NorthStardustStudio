/* Part of FinancialModel.ts (split by its sections, 2026-11-10: the same code, in files of one topic each; FinancialModel.ts re-exports every part). */

import { type LegalEntityValue } from "../answers/AnswerUtils.ts";
import { type FinancialFoundationValue, type FundingSourceValue } from "./stored.ts";
import { isOfferingProjectCost, isPerUnit, isScheduled, projectTotal, type CostLine } from "./costs.ts";
import { MODEL_MONTHS, monthOrdinal, planLength, planMonthLabel } from "./period.ts";
import { monthlyEquivalent } from "./natures.ts";
import { fundingType, periodMonths, statusStanding } from "./lists.ts";
import { fundingStanding, loanSchedule } from "./funding.ts";
import { type FinancialSustainabilityValue, type RevenueStreamValue } from "./revenueStored.ts";
import { allFunding, cashTimeline, isNonCash, runwayOf, type CashMonth, type Signal } from "./position.ts";
import { monthlyPrice, normalVolume, streamRevenue, streamVariableCost, streamVolumes } from "./revenue.ts";
import type { CalculatedResult } from "./CalculatedLines.ts";
import { lossPool, lossReliefCap } from "./taxLosses.ts";

/** The cost group of the cards that send an order to the customer (a courier, a parcel service): Logistics & Fulfilment. */
export const SENDING_GROUP = "logistics-fulfilment";

/* ==========================================================
   Page 5 -- break even
========================================================== */

export interface BreakEvenInputs {
    /** Monthly fixed costs, the sum of the parts below. */
    fixed: number;
    /** When each recurring fixed cost runs, by plan month (1 is the first; `to` null: to the plan's end): a cost counts only from its own Start date, as the cash flow counts it. */
    timeline: { from: number; to: number | null; amount: number }[];
    parts: { label: string; amount: number }[];
    /** Variable cost per unit read from Page 4, by Offering id. */
    variableByOffering: Record<string, number>;
    /** Cost per ORDER, by Offering id: shared by the items in an order. */
    perOrderByOffering: Record<string, number>;
    /**
     * The part of perOrderByOffering that sends the order (a Logistics & Fulfilment card, a courier): paid only on the units sent, not on those handed over in
     * person at a studio, shop or event (the stream's `sent`; Questions 18 s3, S1). Absent: none.
     */
    sendingByOffering?: Record<string, number>;
    /**
     * The costs that fall on one kind of sale only, by Offering id (Questions 18 s3, S1): a resource ticked on the posting activity (A7) on the units sent, one
     * ticked on a studio, fair or visit activity (A4, A5, A6) on the units handed over. `unit` is a cost a unit, `order` a cost an order (the order's sent part
     * is sendingByOffering). Absent: none.
     */
    fallingByOffering?: Record<string, { sentUnit: number; handedUnit: number; handedOrder: number }>;
    /** Why the result is an estimate. */
    caveats: string[];
    /** The wear a month (depreciation and amortisation) of the assets linked to an Offering, by its id: that Offering's own running cost (P2). */
    ownWear?: Record<string, number>;
}

/**
 * A number written back as text, to be read by parseAmount again: at
 * most six decimals, and never exactly three (so "1.545" cannot be
 * read as a thousand five hundred and forty-five).
 */
export function numberAsText(value: number): string {
    const text = String(Math.round(value * 1e6) / 1e6);
    return /[.]\d{3}$/.test(text) ? text + "0" : text;
}

/**
 * The costs break even is measured against, from Page 4.
 *
 * FIXED is the monthly equivalent of every recurring cost, plus
 * loan interest -- a financial cost. Loan PRINCIPAL is not a cost
 * at all but repayment of borrowed money, and one-time costs are
 * what the funding on Page 4 is for, so neither is here.
 *
 * VARIABLE, per unit, is every cost paid per project or per unit and
 * linked to an Offering, plus the variable part of a semi-variable
 * cost that has been separated.
 */
export function breakEvenInputs(
    foundation: FinancialFoundationValue,
    lines: CostLine[],
    funding: FundingSourceValue[],
    percentCounted = false
): BreakEvenInputs {

    let fixedCosts = 0;
    let semiFixed = 0;
    let variableAsFixed = 0;
    let interest = 0;
    let projects = 0;
    const variableByOffering: Record<string, number> = {};
    const perOrderByOffering: Record<string, number> = {};
    const sendingByOffering: Record<string, number> = {};
    const fallingByOffering: Record<string, { sentUnit: number; handedUnit: number; handedOrder: number }> = {};
    /* A per-order cost is counted per order; a stream shares it out. (A courier's sends the order: SENDING_GROUP.) */
    const addPerUnit = (line: CostLine, amount: number) => {
        const into = line.frequency === "per-order" ? perOrderByOffering : variableByOffering;
        line.offeringIds.forEach(id => { into[id] = (into[id] ?? 0) + amount; });
        const order = line.frequency === "per-order";
        const falls = line.falls ?? (order && line.groupId === SENDING_GROUP ? "sent" : undefined);
        line.offeringIds.forEach(id => {
            if (falls === "sent" && order) {
                sendingByOffering[id] = (sendingByOffering[id] ?? 0) + amount;
            } else if (falls) {
                const part = fallingByOffering[id] ?? { sentUnit: 0, handedUnit: 0, handedOrder: 0 };
                fallingByOffering[id] = falls === "sent" ? { ...part, sentUnit: part.sentUnit + amount }
                    : order ? { ...part, handedOrder: part.handedOrder + amount } : { ...part, handedUnit: part.handedUnit + amount };
            }
        });
    };
    const caveats: string[] = [];

    let unseparated = 0;
    let unassigned = 0;
    let unmodelled = 0;

    const timeline: { from: number; to: number | null; amount: number }[] = [];
    const first = monthOrdinal(foundation.planStart);
    const planMonthOf = (iso: string): number | null => {
        const match = /^(\d{4})-(\d{2})/.exec(iso);
        const ordinal = match ? monthOrdinal({ year: match[1], month: match[2] }) : null;
        return ordinal === null || first === null ? null : ordinal - first + 1;
    };
    /** A recurring monthly amount, from the plan month its cost starts in to the one it ends in. */
    const running = (line: CostLine, amount: number) => {
        const from = line.startDate ? planMonthOf(line.startDate) : null;
        const to = line.endDate ? planMonthOf(line.endDate) : null;
        timeline.push({ from: Math.max(1, from ?? 1), to, amount });
    };

    lines.forEach(line => {

        if (!line.counted || line.amount === null) {
            return;
        }

        if (line.behaviour === "semi-variable") {
            const separated = line.fixedPart !== null || line.variablePerUnit !== null;
            if (!separated) {
                unseparated++;
            }
            if (isPerUnit(line)) {
                if (line.offeringIds.length > 0) {
                    addPerUnit(line, line.amount);
                } else {
                    unassigned++;
                }
            } else {
                const monthlySemi = monthlyEquivalent(separated ? line.fixedPart ?? 0 : line.amount, line.frequency);
                semiFixed += monthlySemi;
                running(line, monthlySemi);
            }
            if (line.variablePerUnit !== null && !isPerUnit(line)) {
                const perUnit = line.variablePerUnit;
                line.offeringIds.forEach(id => { variableByOffering[id] = (variableByOffering[id] ?? 0) + perUnit; });
            }
            return;
        }

        if (isPerUnit(line)) {
            if (line.offeringIds.length > 0) {
                addPerUnit(line, line.amount);
            } else {
                unassigned++;
            }
            return;
        }

        // Usage-based or "Other": neither a month nor a unit to count it against. (A % of revenue cost is counted as the forecast counts it, where the calculated lines are given.)
        if (!isScheduled(line)) {
            if (!(percentCounted && (line.billing === "percentage" || line.frequency === "usage-based"))) {
                unmodelled++;
            }
            return;
        }

        // (A DATED PROJECT COST OF THE OFFERINGS (P1, Questions 20 s15.2): its total, a year's projects, spread over 12 months from the plan's first.)
        if (isOfferingProjectCost(line)) {
            const perMonth = projectTotal(line) / 12;
            projects += perMonth;
            timeline.push({ from: 1, to: null, amount: perMonth });
            return;
        }

        const monthly = monthlyEquivalent(line.amount, line.frequency);

        running(line, monthly);
        if (line.behaviour === "variable") {
            variableAsFixed += monthly;
        } else {
            fixedCosts += monthly;
        }

    });

    const start = foundation.planStart;

    funding.forEach(source => {
        if (fundingType(source.type)?.nature !== "debt" ||
            statusStanding(source.status || "planned") !== "confirmed") {
            return;
        }
        const schedule = loanSchedule(source, start);
        if (schedule && schedule.payments.length > 0) {
            const first = schedule.payments[0].month;
            const last = schedule.payments[schedule.payments.length - 1].month;
            const span = Math.max(1, last - first + periodMonths(source.loan.frequency));
            interest += schedule.totalInterest / span;
            timeline.push({ from: 1, to: null, amount: schedule.totalInterest / span });
        }
    });

    if (unseparated > 0) {
        caveats.push(unseparated + " semi-variable cost" + (unseparated === 1 ? " is" : "s are") +
            " not separated into fixed and variable parts, and counted in full as fixed.");
    }
    if (variableAsFixed > 0) {
        caveats.push("Variable costs recorded as a periodic amount are counted with the fixed costs.");
    }
    if (unmodelled > 0) {
        caveats.push(unmodelled + " cost" + (unmodelled === 1 ? " is" : "s are") +
            " paid by usage or on an “Other” basis and not counted. On Financial Foundation, say whether each is per unit, per project or periodic.");
    }
    if (unassigned > 0) {
        caveats.push(unassigned + " per-unit cost" + (unassigned === 1 ? " is" : "s are") +
            " not linked to an Offering, so no revenue stream carries " + (unassigned === 1 ? "it" : "them") + ".");
    }

    const parts = [
        { label: "Recurring fixed costs", amount: fixedCosts },
        { label: "Fixed part of semi-variable costs", amount: semiFixed },
        { label: "Variable costs entered as periodic amounts", amount: variableAsFixed },
        { label: "Dated project costs, a year's by the month", amount: projects },
        { label: "Loan interest", amount: interest }
    ].filter(part => part.amount > 0.005);

    return {
        fixed: fixedCosts + semiFixed + variableAsFixed + projects + interest,
        timeline,
        parts,
        variableByOffering,
        perOrderByOffering,
        sendingByOffering,
        fallingByOffering,
        caveats
    };

}

export interface StreamAnalysis {
    stream: RevenueStreamValue;
    price: number | null;
    variable: number;
    /** Whether the variable cost is the founder's own figure. */
    variableOverridden: boolean;
    contribution: number | null;
    /** Units a month at the normal level. */
    volume: number;
    /** Revenue a month at the normal level. */
    revenue: number;
    /** Units this Offering alone would need to cover the fixed costs. */
    breakEvenAlone: number | null;
    /** The share of the price the fees take (channel fees, royalties, commissions), inside `variable`: the floor grosses it up (P5). */
    feeShare?: number;
}

interface SustainabilityResult {
    inputs: BreakEvenInputs;
    streams: StreamAnalysis[];
    /** At the normal level. */
    expectedRevenue: number;
    expectedContribution: number;
    breakEvenRevenue: number | null;
    /** Multiplier of the expected mix that just covers fixed costs. */
    breakEvenScale: number | null;
    months: {
        month: number;
        label: string;
        revenue: number;
        costs: number;
        /** Of the costs, what is paid in no cash: the equipment's wear (depreciation and amortisation). */
        nonCash: number;
        position: "below" | "at" | "above";
    }[];
    /** First plan month at or above break even; null if not within the plan. */
    breakEvenMonth: number | null;
    /** The same with each founder paid at least the adult minimum wage for their hours (fairPay.ts; Questions 20 s20); null if not within the plan. */
    fairBreakEvenMonth: number | null;
    /** Funding-only runway, from Page 4. */
    fundingRunway: number | null;
    /** Revenue-adjusted: first month the balance falls below zero. */
    exhaustionMonth: number | null;
    revenueTimeline: CashMonth[];
    /** The same months with no funding at all, the founders' capital included: its lowest balance is the cash to break even (Questions 20 s28). */
    withoutFundingTimeline: CashMonth[];
    buffer: number | null;
    status: "above" | "sustainable" | "risk" | "not-reached" | "no-revenue";
    signals: Signal[];
}

/**
 * Each stream's fees (channel fees, royalties, commissions: the calculated Percentage lines) as a share of its own revenue over the plan: the fees its
 * Offering's sales pay, shared between the Offering's streams by their revenue. Fees that reach no stream's Offering are shared by every stream at the
 * plan's average. None without the calculated lines.
 */
export function streamFeeShares(page: FinancialSustainabilityValue, start: FinancialFoundationValue["planStart"], planMonths: number, calculated?: CalculatedResult): Record<string, number> {
    const shares: Record<string, number> = {};
    if (!calculated || page.streams.length === 0) {
        return shares;
    }
    const sum = (values: readonly number[]) => values.slice(0, planMonths).reduce((total, amount) => total + amount, 0);
    const revenueOf = Object.fromEntries(page.streams.map(stream => [stream.id, sum(streamRevenue(stream, start).earned)]));
    const offeringRevenue: Record<string, number> = {};
    page.streams.forEach(stream => { offeringRevenue[stream.offeringId] = (offeringRevenue[stream.offeringId] ?? 0) + revenueOf[stream.id]; });
    let unplaced = 0;
    const offeringFees: Record<string, number> = {};
    calculated.percentageLines.forEach(line => {
        let placed = 0;
        Object.entries(line.byOffering ?? {}).forEach(([offeringId, values]) => {
            if ((offeringRevenue[offeringId] ?? 0) > 0) {
                const amount = sum(values);
                offeringFees[offeringId] = (offeringFees[offeringId] ?? 0) + amount;
                placed += amount;
            }
        });
        unplaced += sum(line.values) - placed;
    });
    const planRevenue = Object.values(revenueOf).reduce((total, amount) => total + amount, 0);
    const average = planRevenue > 0 ? Math.max(0, unplaced) / planRevenue : 0;
    page.streams.forEach(stream => {
        const whole = offeringRevenue[stream.offeringId] ?? 0;
        shares[stream.id] = (whole > 0 ? (offeringFees[stream.offeringId] ?? 0) / whole : 0) + average;
    });
    return shares;
}

export function sustainability(
    page: FinancialSustainabilityValue,
    foundation: FinancialFoundationValue,
    lines: CostLine[],
    legalEntity: LegalEntityValue,
    format: (amount: number) => string,
    calculated?: CalculatedResult,
    /** What the founders' pay falls short of a fair pay, a month (fairPayTopUp); none: the fair break even is the planned one. */
    fairPay?: readonly number[],
    /**
     * A case of the stress test (stressTest.ts): each stream's fees as a share of its revenue, from the plan as it stands, so the fees follow the case's
     * revenue; and the factor its costs are made dearer by, which the employer costs and the equipment's wear follow too.
     */
    stress?: { feeShares: Readonly<Record<string, number>>; costFactor: number }
): SustainabilityResult {

    const start = foundation.planStart;
    const funding = allFunding(foundation, legalEntity);
    const base = breakEvenInputs(foundation, lines, funding, !!calculated);

    /* THE SAME COSTS AS PAGE 4 AND THE FORECAST (owner, 2026-11-16): with the calculated lines, the channel fees, royalties and commissions (a share of the revenue),
       the employer on-costs and the key-person and health cover (a month's fixed cost, as each month has it), and the income tax on a month's profit. */
    const planMonths = planLength(foundation);
    const extraFixed = new Array<number>(MODEL_MONTHS).fill(0);
    const fees = new Array<number>(MODEL_MONTHS).fill(0);
    const costFactor = stress?.costFactor ?? 1;
    if (calculated) {
        for (let index = 0; index < MODEL_MONTHS; index++) {
            extraFixed[index] = ((calculated.onCosts.values[index] ?? 0) + (calculated.employeeInsurance.values[index] ?? 0)) * costFactor;
            fees[index] = calculated.percentageLines.reduce((sum, line) => sum + (line.values[index] ?? 0), 0);
        }
    }
    // (In a stress case the fees are each stream's share of its own revenue in that case: 20% fewer sales pay 20% less in fees.)
    if (stress) {
        fees.fill(0);
        page.streams.forEach(stream => {
            const share = stress.feeShares[stream.id] ?? 0;
            streamRevenue(stream, start).earned.forEach((amount, index) => { fees[index] += amount * share; });
        });
    }
    const paying = extraFixed.slice(0, planMonths).filter(amount => amount > 0);
    const staffMonthly = paying.length > 0 ? paying.reduce((sum, amount) => sum + amount, 0) / paying.length : 0;
    const staffed: BreakEvenInputs = staffMonthly > 0.005
        ? {
            ...base,
            fixed: base.fixed + staffMonthly,
            parts: [...base.parts, { label: "Employer on-costs & insurance", amount: staffMonthly }],
            timeline: [...base.timeline, ...extraFixed.slice(0, planMonths).map((amount, index) => ({ from: index + 1, to: index + 1, amount })).filter(entry => entry.amount > 0)]
        }
        : base;
    // (EQUIPMENT WEAR (P2 of the merged time & cost plan, 2026-12-16; Questions 20 s15.2; IAS 2 para 12-13): the depreciation and amortisation the forecast
    // works out join the running costs, each asset's cost over its life a month; an asset linked to Offerings is theirs, in the card's shares, the rest shared.)
    const wearOf = (calculated?.assets ?? []).filter(asset => asset.years !== null && asset.years > 0).map(asset => ({ line: lines.find(line => line.id === asset.id), monthly: asset.cost / (asset.years! * 12) }));
    const wearMonthly = wearOf.reduce((sum, entry) => sum + entry.monthly * costFactor, 0);
    const ownWear: Record<string, number> = {};
    wearOf.forEach(entry => {
        const ids = entry.line?.offeringIds ?? [];
        ids.forEach(id => { ownWear[id] = (ownWear[id] ?? 0) + entry.monthly * costFactor * (entry.line?.offeringShares?.[id] ?? 1 / ids.length); });
    });
    const wearByMonth = calculated
        ? new Array<number>(planMonths).fill(0).map((_, index) => ((calculated.depreciation.opex[index] ?? 0) + (calculated.depreciation.cogs[index] ?? 0) + (calculated.amortisation.opex[index] ?? 0) + (calculated.amortisation.cogs[index] ?? 0)) * costFactor)
        : [];
    const inputs: BreakEvenInputs = wearMonthly > 0.005
        ? {
            ...staffed,
            fixed: staffed.fixed + wearMonthly,
            parts: [...staffed.parts, { label: "Equipment wear (depreciation & amortisation)", amount: wearMonthly }],
            timeline: [...staffed.timeline, ...wearByMonth.map((amount, index) => ({ from: index + 1, to: index + 1, amount })).filter(entry => entry.amount > 0)],
            ownWear
        }
        : staffed;
    const taxRate = calculated?.incomeTaxRate ?? 0;

    // (EACH OFFERING'S OWN FEES (owner's go 2026-12-28, error 4; Questions 20 s15.2): the fees its own sales pay, against its own revenue, so the contribution of
    // a sale is net of its own fees, never of another Offering's: ClassBento's 20% is the workshops', Etsy's 10.5% the throws'.)
    const feeShares = stress?.feeShares ?? streamFeeShares(page, start, planMonths, calculated);

    const streams: StreamAnalysis[] = page.streams.map(stream => {

        const price = monthlyPrice(stream);
        const feeShare = feeShares[stream.id] ?? 0;
        const variable = streamVariableCost(stream, inputs) + (price ?? 0) * feeShare;
        const contribution = price === null ? null : price - variable;
        const volume = normalVolume(stream);

        return {
            stream,
            price,
            variable,
            variableOverridden: false,
            contribution,
            volume,
            revenue: (price ?? 0) * volume,
            breakEvenAlone: contribution !== null && contribution > 0
                ? inputs.fixed / contribution
                : null,
            feeShare
        };

    });

    const expectedRevenue = streams.reduce((sum, entry) => sum + entry.revenue, 0);
    const expectedContribution = streams.reduce(
        (sum, entry) => sum + (entry.contribution ?? 0) * entry.volume, 0);

    // The mix as expected, scaled until its contribution covers the
    // fixed costs: an organisation that sells two things does not
    // break even on either one alone.
    const breakEvenScale = expectedContribution > 0 ? inputs.fixed / expectedContribution : null;
    const breakEvenRevenue = breakEvenScale !== null ? expectedRevenue * breakEvenScale : null;

    /* Month by month. */
    const earned = new Array<number>(MODEL_MONTHS).fill(0);
    const received = new Array<number>(MODEL_MONTHS).fill(0);
    const variableOut = new Array<number>(MODEL_MONTHS).fill(0);

    streams.forEach(entry => {
        const revenue = streamRevenue(entry.stream, start);
        const volumes = streamVolumes(entry.stream, start);
        revenue.earned.forEach((amount, index) => { earned[index] += amount; });
        revenue.received.forEach((amount, index) => { received[index] += amount; });
        // (Each unit's own variable cost; the fees are the calculated lines' own, month by month, below.)
        volumes.forEach((units, index) => { variableOut[index] += units * (entry.variable - (entry.price ?? 0) * (entry.feeShare ?? 0)); });
    });
    fees.forEach((amount, index) => { variableOut[index] += amount; });
    // (The units given away (S8) cost their materials when given, as the forecast counts them.)
    calculated?.inventory.given.forEach((amount, index) => { if (index < MODEL_MONTHS) { variableOut[index] += amount; } });

    // (A fixed cost counts from the month its own Start date falls in, not from the plan's first month: the plan may start earlier, with a registration.)
    const fixedIn = (month: number) => inputs.timeline.reduce((sum, entry) => sum + (month >= entry.from && (entry.to === null || month <= entry.to) ? entry.amount : 0), 0);
    // (The tax on a month's profit, as the forecast charges it: none in a month at a loss, and a loss carried forward against the later profits: taxLosses.ts.)
    const lossCap = lossReliefCap(legalEntity.organisation.country);
    const taxed = (extra: (index: number) => number) => {
        const pool = lossPool(lossCap);
        return (revenue: number, index: number) => {
            const beforeTax = fixedIn(index + 1) + variableOut[index] + extra(index);
            const profit = revenue - beforeTax;
            const costs = beforeTax + pool.taxable(profit) * taxRate;
            pool.close(profit);
            return costs;
        };
    };
    const planned = taxed(() => 0);
    const months = earned.slice(0, planLength(foundation)).map((revenue, index) => {
        const costs = planned(revenue, index);
        const difference = revenue - costs;
        return {
            month: index + 1,
            label: planMonthLabel(start, index + 1),
            revenue,
            costs,
            nonCash: inputs === staffed ? 0 : wearByMonth[index] ?? 0,
            position: (revenue <= 0
                ? "below"
                : Math.abs(difference) < 0.5
                    ? "at"
                    : difference > 0 ? "above" : "below") as "below" | "at" | "above"
        };
    });

    const reached = months.findIndex(month => month.position !== "below");
    const breakEvenMonth = reached >= 0 ? reached + 1 : null;
    // (BREAK EVEN WITH A FAIR PAY: the same months with the founders' top-up to a fair pay added to the costs before the tax.)
    const fair = fairPay ? taxed(index => fairPay[index] ?? 0) : null;
    const fairReached = fair ? earned.slice(0, planLength(foundation)).findIndex((revenue, index) => {
        const costs = fair(revenue, index);
        return revenue > 0 && revenue - costs > -0.5;
    }) : reached;
    const fairBreakEvenMonth = fairReached >= 0 ? fairReached + 1 : null;

    const fundingOnly = cashTimeline(foundation, lines, funding);
    const fundingRunway = runwayOf(fundingOnly.timeline);

    const operating = {
        inflow: received,
        // (With the calculated lines: the on-costs and insurance too, which the cash timeline of Page 4's own lines does not hold.)
        // (And the opening stock as the forecast pays it: bought in its month, its materials not paid again as each unit sells from it.)
        outflow: variableOut.map((amount, index) => amount + extraFixed[index]
            + (calculated ? (calculated.inventory.purchased[index] ?? 0) - (calculated.inventory.covered[index] ?? 0) : 0)
            // (And the materials of what is made after the opening as they are ordered (S2), not as each unit sells.)
            + (calculated ? (calculated.inventory.bought[index] ?? 0) - (calculated.inventory.used[index] ?? 0) - (calculated.inventory.given[index] ?? 0) : 0))
    };
    const adjusted = cashTimeline(foundation, lines, funding, operating);
    // (BEFORE AND AFTER (the funding doc, section 4, "the cash line without the funding, and with it"; owner's go 2026-12-15 08:33 UTC+2): no source at all.)
    const withoutFunding = cashTimeline(foundation, lines, [], operating);
    const exhaustionIndex = runwayOf(adjusted.timeline);
    const exhaustionMonth = exhaustionIndex === null ? null : exhaustionIndex + 1;

    let status: SustainabilityResult["status"];
    if (expectedRevenue <= 0 && !earned.some(amount => amount > 0)) {
        status = "no-revenue";
    } else if (breakEvenMonth === 1 && exhaustionMonth === null) {
        status = "above";
    } else if (breakEvenMonth === null) {
        status = "not-reached";
    } else if (exhaustionMonth !== null && exhaustionMonth <= breakEvenMonth) {
        status = "risk";
    } else {
        status = "sustainable";
    }

    const buffer = breakEvenMonth !== null && exhaustionMonth !== null && exhaustionMonth > breakEvenMonth
        ? exhaustionMonth - breakEvenMonth
        : null;

    /* Signals. */
    const signals: Signal[] = [];

    if (status === "no-revenue") {
        signals.push({
            tone: "info",
            title: "Revenue Not Yet Established",
            text: "No revenue is expected under the current assumptions. Break even cannot be reached from revenue" +
                (exhaustionMonth !== null
                    ? ", and available resources are expected to be exhausted in " + planMonthLabel(start, exhaustionMonth) + "."
                    : ", but available resources last beyond the " + planLength(foundation) + "-month plan.")
        });
    } else if (status === "above") {
        signals.push({
            tone: "good",
            title: "Above Break Even",
            text: "Expected revenue already covers the relevant costs from the first month of the plan."
        });
    } else if (status === "not-reached") {
        signals.push({
            tone: "risk",
            title: "Break Even Not Reached",
            text: "The current revenue assumptions do not show a path to break even within the " +
                planLength(foundation) + "-month plan."
        });
    } else if (status === "risk") {
        signals.push({
            tone: "risk",
            title: "Financial Risk",
            text: "With the funding available or confirmed, the cash is expected to run out in " +
                planMonthLabel(start, exhaustionMonth ?? 1) + ", before break even in " +
                planMonthLabel(start, breakEvenMonth ?? 1) +
                ". Additional funding, lower costs, earlier revenue, higher prices or greater volume may be needed."
        });
    } else {
        signals.push({
            tone: "good",
            title: "Sustainable Before Financial Exhaustion",
            text: "Break even is expected in " + planMonthLabel(start, breakEvenMonth ?? 1) +
                (exhaustionMonth === null
                    ? ", and available resources last beyond the " + planLength(foundation) + "-month plan."
                    : ", " + (buffer ?? 0) + " month" + (buffer === 1 ? "" : "s") +
                        " before available resources are expected to be exhausted.")
        });
    }

    if (buffer !== null && buffer <= 2) {
        signals.push({
            tone: "caution",
            title: "Limited Sustainability Buffer",
            text: "Only " + buffer + " month" + (buffer === 1 ? "" : "s") +
                " separate expected break even from financial exhaustion."
        });
    }

    streams.forEach(entry => {
        if (entry.contribution !== null && entry.contribution <= 0) {
            signals.push({
                tone: "risk",
                title: "No Contribution",
                text: "A revenue stream's price does not cover its own variable cost per unit (" +
                    format(entry.contribution) + " per unit), so more volume cannot bring it to break even."
            });
        }
    });

    const fundingPlanned = funding.filter(source => !isNonCash(source)).map(source => fundingStanding(source, start));
    const pending = fundingPlanned.reduce((sum, entry) => sum + entry.pending, 0);
    const all = fundingPlanned.reduce((sum, entry) => sum + entry.total, 0);
    if (all > 0 && pending / all >= 0.5) {
        signals.push({
            tone: "caution",
            title: "Funding Dependency",
            text: "Much of the financing this assessment relies on (" + Math.round(pending / all * 100) +
                "%) is not yet confirmed, and is not counted until it is."
        });
    }

    return {
        inputs, streams, expectedRevenue, expectedContribution,
        breakEvenRevenue, breakEvenScale, months, breakEvenMonth, fairBreakEvenMonth,
        fundingRunway, exhaustionMonth, revenueTimeline: adjusted.timeline, withoutFundingTimeline: withoutFunding.timeline,
        buffer, status, signals
    };

}
