/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { type FinancialFoundationValue, type FundingSourceValue } from "./stored.ts";
import { fundingType, statusStanding } from "./lists.ts";
import { fundingStanding, loanSchedule } from "./funding.ts";
import { parsePercent, planLength, planMonthLabel } from "./period.ts";

/*
    WHAT FUNDERS CHECK: THE LOAN'S REPAYMENTS (owner, 2026-12-14 21:58 UTC+2, "focus on completing the costs and funding"; the funding doc, section 5;
    Questions 20 s21). A lender lends where the business's own cash can repay: SBA weighs "the earnings or cashflow of applicant" so that a loan is "so sound
    as to reasonably assure repayment" (13 CFR 120.150); Start Up Loans asks that the business "generate enough money to help you meet your monthly loan
    repayments" (its application process).

    - Counted a year at a time from the break even month: the months before it repay from the money raised, which Cash to break even counts.
    - A year's own cash: its revenue less its costs (the break even's months, tax included), with the loans' interest the costs already hold added back,
      and the equipment's wear (depreciation and amortisation), which is a cost but no cash paid (owner's go 2026-12-28, error 5: a lender weighs "the
      earnings or cashflow", 13 CFR 120.150, and cash flow adds back "non-cash items such as depreciation", IAS 7 para 20(b)), against every loan's repayments, principal and interest, that year.
      Every loan counts, whatever its status: the check is asked before it is agreed.
    - No minimum cover ratio: no official source gives one number (the funding doc, "Your call", 2026-12-13).
*/

interface LoanCover {
    /** The first year from break even, from 1, whose own cash falls short of its repayments; null when every year covers them. */
    year: number | null;
    /** That year's months, "Dec 2025 – Nov 2026". */
    span: string;
    /** How much that year falls short. */
    short: number;
    /** Break even is not within the plan: no year's own cash repays. */
    noBreakEven: boolean;
}

interface BreakEvenMonth { revenue: number; costs: number; /** Of the costs, the equipment's wear: no cash. */ nonCash?: number }

/** The plan's loan repayments, each month, every loan whatever its status; and the interest the break even's costs already hold (confirmed loans, spread). */
function loanMonths(foundation: FinancialFoundationValue, months: number): { repaid: number[]; interestHeld: number[] } {
    const repaid = new Array<number>(months).fill(0);
    const interestHeld = new Array<number>(months).fill(0);
    foundation.funding.forEach(source => {
        if (fundingType(source.type)?.nature !== "debt") {
            return;
        }
        const schedule = loanSchedule(source, foundation.planStart);
        if (!schedule || schedule.payments.length === 0) {
            return;
        }
        schedule.payments.forEach(payment => {
            if (payment.month >= 1 && payment.month <= months) {
                repaid[payment.month - 1] += payment.payment;
            }
        });
        // (As breakEvenInputs spreads it: a confirmed loan's whole interest over its repayment span, every month from the first.)
        if (statusStanding(source.status || "planned") === "confirmed") {
            const first = schedule.payments[0].month;
            const last = schedule.payments[schedule.payments.length - 1].month;
            const step = source.loan.frequency === "quarterly" ? 3 : source.loan.frequency === "annually" ? 12 : 1;
            const spread = schedule.totalInterest / Math.max(1, last - first + step);
            interestHeld.forEach((_, index) => { interestHeld[index] += spread; });
        }
    });
    return { repaid, interestHeld };
}

/** Whether each year's own cash, a year at a time from the break even month, covers the loans' repayments; null when the plan has no loan with repayments. */
export function loanCover(foundation: FinancialFoundationValue, months: readonly BreakEvenMonth[], breakEvenMonth: number | null): LoanCover | null {
    const length = Math.min(planLength(foundation), months.length);
    const { repaid, interestHeld } = loanMonths(foundation, length);
    if (!repaid.some(amount => amount > 0.005)) {
        return null;
    }
    if (breakEvenMonth === null) {
        return { year: null, span: "", short: 0, noBreakEven: true };
    }
    for (let year = 0; breakEvenMonth - 1 + year * 12 < length; year++) {
        const from = breakEvenMonth - 1 + year * 12;
        const to = Math.min(length, from + 12);
        let own = 0;
        let due = 0;
        for (let index = from; index < to; index++) {
            own += months[index].revenue - months[index].costs + interestHeld[index] + (months[index].nonCash ?? 0);
            due += repaid[index];
        }
        if (due > 0.005 && own < due - 0.5) {
            return {
                year: year + 1,
                span: planMonthLabel(foundation.planStart, from + 1) + " – " + planMonthLabel(foundation.planStart, to),
                short: Math.round((due - own) * 100) / 100,
                noBreakEven: false
            };
        }
    }
    return { year: null, span: "", short: 0, noBreakEven: false };
}

/*
    MATCH FUNDING (owner, 2026-12-14, the funding doc, sections 5 and 7; Questions 20 s23): a grant that pays a share of the costs (its intervention rate: "if an
    intervention rate is 80%, when a grant recipient submits a claim for £100, ... will only pay £80", GOV.UK's grants glossary) leaves the rest to the business,
    its match funding. The business's own share of each grant, against the other money recorded: every source that is not a grant, or in kind, the founders'
    capital among them, whatever its status.
*/

/** Each grant's own share, summed, and the other money recorded; null when no grant pays less than all of its costs. */
export function matchFunding(sources: readonly FundingSourceValue[], start: { month: string; year: string }): { needed: number; found: number } | null {
    let needed = 0;
    let found = 0;
    let asked = false;
    sources.forEach(source => {
        const nature = fundingType(source.type)?.nature;
        const total = fundingStanding(source, start).total;
        if (nature === "non-repayable") {
            const share = parsePercent(source.share ?? "");
            if (share !== null && share > 0 && share < 100) {
                asked = true;
                needed += total * (100 - share) / share;
            }
        } else if (source.type !== "in-kind") {
            found += total;
        }
    });
    return asked ? { needed: Math.round(needed * 100) / 100, found } : null;
}
