/**
 * THE RUNNING COSTS BY SHARE (owner, 2026-12-13 22:16 UTC+2: "maybe some data or a table with % of total costs"; Questions 20, s9): each running cost a month with its
 * share of the total, the largest first, the few largest by name and the rest together as "Everything else". Accountants read a cost as a share of the whole
 * (a common-size statement); planning apps group costs and drill from a group to its lines (Brixx).
 */

export interface CostShare {
    name: string;
    amount: number;
    /** Its share of the total, 0 to 1. */
    share: number;
}

export interface CostShares {
    rows: CostShare[];
    total: number;
}

/** How many costs are named before the rest are put together. */
export const COST_SHARES_NAMED = 5;

/** The running costs a month, the largest first, with their shares; costs of nothing are left out. */
export function costShares(costs: { name: string; amount: number }[], named: number = COST_SHARES_NAMED): CostShares {
    const counted = costs.filter(cost => cost.amount > 0.005);
    const total = counted.reduce((sum, cost) => sum + cost.amount, 0);
    if (total <= 0.005) {
        return { rows: [], total: 0 };
    }
    const sorted = [...counted].sort((a, b) => b.amount - a.amount);
    // (One cost left over is shown by its own name: "Everything else" for one line says less than the line.)
    const shown = sorted.length > named + 1 ? sorted.slice(0, named) : sorted;
    const rest = sorted.slice(shown.length).reduce((sum, cost) => sum + cost.amount, 0);
    const rows = shown.map(cost => ({ name: cost.name, amount: cost.amount, share: cost.amount / total }));
    return { rows: rest > 0.005 ? [...rows, { name: "Everything else", amount: rest, share: rest / total }] : rows, total };
}

/** A share as a whole percent: "42%"; below half a percent, "under 1%". */
export function shareText(share: number): string {
    const percent = Math.round(share * 100);
    return percent === 0 && share > 0 ? "under 1%" : percent + "%";
}
