import { describe, expect, it } from "vitest";
import { costShares, shareText } from "./costShares.ts";

describe("costShares", () => {
    it("lists the running costs largest first, each with its share of the total", () => {
        const result = costShares([{ name: "Rent", amount: 500 }, { name: "Salary: Maya", amount: 1500 }]);
        expect(result.total).toBe(2000);
        expect(result.rows.map(row => [row.name, shareText(row.share)])).toEqual([["Salary: Maya", "75%"], ["Rent", "25%"]]);
    });

    it("names the five largest and puts the rest together as Everything else", () => {
        const costs = [100, 90, 80, 70, 60, 50, 40].map((amount, at) => ({ name: "Cost " + (at + 1), amount }));
        const result = costShares(costs);
        expect(result.rows.map(row => row.name)).toEqual(["Cost 1", "Cost 2", "Cost 3", "Cost 4", "Cost 5", "Everything else"]);
        expect(result.rows[5].amount).toBe(90);
    });

    it("shows a single leftover cost by its own name", () => {
        const costs = [100, 90, 80, 70, 60, 50].map((amount, at) => ({ name: "Cost " + (at + 1), amount }));
        expect(costShares(costs).rows.map(row => row.name)).not.toContain("Everything else");
    });

    it("leaves out costs of nothing and has no rows when nothing is spent", () => {
        expect(costShares([{ name: "Free", amount: 0 }])).toEqual({ rows: [], total: 0 });
        expect(shareText(0.004)).toBe("under 1%");
    });
});
