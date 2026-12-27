import { founderMonthlySalary } from "../DemandCapacity.ts";
import { hasLoan } from "./lists.ts";
import { survivalDay, survivalResult, type SurvivalBudgetValue } from "./survivalBudget.ts";

/*
    THE FOUR LEVELS OF AN OFFERING'S SALES (owner, 2026-12-27 17:01 UTC+2: "What about the sales to break even and be sustainable?"; 17:15 UTC+2: "There is a
    survival budget at the financial page"; his go 20:13 UTC+2 on the doc "Capacity & Delivery: what the hours should say"; Questions 19 s4.33): to survive (each
    owner paid their Survival Budget's Minimum Pay in place of the salary typed: shown only where the plan holds a loan, as the budget is), to break even (the
    pay as typed), expected (the Sales Forecast) and the most the time there is allows (timeThereIs.ts). Whole sales: a level that needs part of a sale needs
    the whole one.
*/

/**
 * How much less the running costs are a month with each owner paid their Minimum Pay instead of the salary typed (never more than the salary); null where
 * the plan holds no loan, so no Survival Budget is asked.
 */
export function survivalSaving(
    financial: { funding: readonly { type: string }[]; survival: Record<string, SurvivalBudgetValue>; planStart: { month: string; year: string } },
    founders: readonly { id: string; salary: string; period?: Parameters<typeof founderMonthlySalary>[0]["period"] }[],
    country: string
): number | null {
    if (!hasLoan(financial)) {
        return null;
    }
    const day = survivalDay(financial.planStart);
    return founders.reduce((sum, founder) => {
        const budget = financial.survival[founder.id];
        const salary = founderMonthlySalary(founder) ?? 0;
        return sum + (budget ? Math.max(0, salary - survivalResult(budget, day, country).minimumPay) : 0);
    }, 0);
}

/**
 * The sales a month to survive: what break even needs, its share of the shared running costs less that saving (the share break even reads, by the hours its
 * expected sales take). Null where break even is not known or no budget is asked.
 */
export function salesToSurvive(
    row: { ownMonthly: number; contribution: number | null },
    breakEven: number | null,
    shared: number,
    saving: number | null
): number | null {
    if (breakEven === null || saving === null || row.contribution === null || row.contribution <= 0.005 || shared <= 0) {
        return null;
    }
    const sharedCarried = breakEven * row.contribution - row.ownMonthly;
    const share = sharedCarried / shared;
    return Math.max(0, (row.ownMonthly + (shared - saving) * share) / row.contribution);
}
