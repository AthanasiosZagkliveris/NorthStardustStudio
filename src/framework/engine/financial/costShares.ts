/**
 * THE COSTS BY GROUP (owner, 2026-12-13 22:16 UTC+2: "maybe some data or a table with % of total costs"; 23:29 UTC+2: the costs grouped, as Brixx groups them, with a
 * drill from a group to its lines, each line a % of the total; Questions 20, s1): each group of costs with its total and its share of all of them, the largest
 * first, and under it its own lines, each with its share of the same total. Accountants read a cost as a share of the whole (a common-size statement); planning
 * apps group costs and drill from a group to its lines (Brixx).
 */

export interface CostShare {
    name: string;
    amount: number;
    /** Its share of the total, 0 to 1. */
    share: number;
}

export interface CostGroupShare extends CostShare {
    /** Its own lines, the largest first, each a share of the whole total. */
    lines: CostShare[];
}

interface CostGroups {
    groups: CostGroupShare[];
    total: number;
}

/**
 * THE GROUP A COST STANDS IN, from where it was recorded, in the app's own names: an Infrastructure cost by its resource group ("Infrastructure → Utilities →
 * Internet" is Utilities); the founders' pay, on Infrastructure or Founders & Ownership, is Founders; any other by its place ("Legal Entity → Expenses" is Legal
 * Entity, "Offering's Capability → Resources" is Offering's Capability).
 */
export function costGroupOf(sourceLabel: string): string {
    const parts = sourceLabel.split("→").map(part => part.trim()).filter(part => part !== "");
    if (parts.length === 0) {
        return "Other";
    }
    if (parts[0] === "Founders & Ownership") {
        return "Founders";
    }
    return parts[0] === "Infrastructure" && parts.length > 1 ? parts[1] : parts[0];
}

/** The costs by group, the largest group first, its lines the largest first; costs of nothing are left out. */
export function costGroups(costs: { name: string; group: string; amount: number }[]): CostGroups {
    const counted = costs.filter(cost => cost.amount > 0.005);
    const total = counted.reduce((sum, cost) => sum + cost.amount, 0);
    if (total <= 0.005) {
        return { groups: [], total: 0 };
    }
    const byGroup = new Map<string, { name: string; amount: number }[]>();
    for (const cost of counted) {
        byGroup.set(cost.group, [...(byGroup.get(cost.group) ?? []), cost]);
    }
    const groups = [...byGroup.entries()].map(([name, lines]) => {
        const amount = lines.reduce((sum, line) => sum + line.amount, 0);
        return {
            name,
            amount,
            share: amount / total,
            lines: [...lines].sort((a, b) => b.amount - a.amount).map(line => ({ name: line.name, amount: line.amount, share: line.amount / total }))
        };
    });
    return { groups: groups.sort((a, b) => b.amount - a.amount), total };
}

/** A share as a whole percent: "42%"; below half a percent, "under 1%". */
export function shareText(share: number): string {
    const percent = Math.round(share * 100);
    return percent === 0 && share > 0 ? "under 1%" : percent + "%";
}
