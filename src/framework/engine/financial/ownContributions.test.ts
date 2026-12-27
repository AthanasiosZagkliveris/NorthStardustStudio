import { describe, expect, it } from "vitest";
import { ownContributions, profitShares } from "./ownContributions.ts";

/* THE OWNERS' OWN CONTRIBUTIONS (Questions 19 s4.30): each country's rule on a plan year's profit share, accrued month by month. */

const owner = (id: string, ownership = "") => ({ id, name: id, ownership });
const year = (profit: number) => new Array(12).fill(profit / 12);
const total = (values: number[]) => Math.round(values.reduce((sum, amount) => sum + amount, 0) * 100) / 100;
const start = { month: "1", year: "2026" };

describe("ownContributions", () => {
    it("Great Britain: Class 4, 6% between the profits limits and 2% above", () => {
        expect(total(ownContributions("GB", "", [owner("Ffion")], year(30000), start)!.owners[0].values)).toBeCloseTo(1045.8, 2);
        expect(total(ownContributions("GB", "", [owner("Ffion")], year(60000), start)!.owners[0].values)).toBeCloseTo(2456.6, 2);
        // (Nothing until the year's profit so far passes the Lower Profits Limit.)
        const months = ownContributions("GB", "", [owner("Ffion")], year(30000), start)!.owners[0].values;
        expect(months.slice(0, 5).every(amount => amount === 0)).toBe(true);
        expect(months[5]).toBeCloseTo(145.8, 2);
    });

    it("United States: self-employment tax on 92.35% of the earnings, Social Security up to the wage base", () => {
        expect(total(ownContributions("US", "CO", [owner("Jordan")], year(48000), start)!.owners[0].values)).toBeCloseTo(6782.18, 2);
        expect(total(ownContributions("US", "CO", [owner("Jordan")], year(250000), start)!.owners[0].values)).toBeCloseTo(29573.38, 2);
        expect(total(ownContributions("US", "CO", [owner("Jordan")], year(400), start)!.owners[0].values)).toBe(0);
    });

    it("Canada: both halves of CPP and CPP2; in Quebec both halves of the QPP and QPP2 (the law by place proposal P2)", () => {
        expect(total(ownContributions("CA", "ON", [owner("Amira")], year(50960), start)!.owners[0].values)).toBeCloseTo(5647.74, 2);
        expect(total(ownContributions("CA", "ON", [owner("Amira")], year(80000), start)!.owners[0].values)).toBeCloseTo(8892.9, 2);
        // (2026: (74,600 - 3,500) x 12.6% + (80,000 - 74,600) x 8% = 9,390.60.)
        const quebec = ownContributions("CA", "QC", [owner("Amira")], year(80000), start)!;
        expect(quebec.label).toBe("QPP contributions, both halves");
        expect(total(quebec.owners[0].values)).toBeCloseTo(9390.6, 2);
    });

    it("splits the profit by Ownership, else equally; none in Ireland, Australia and New Zealand", () => {
        expect(profitShares([owner("a", "75"), owner("b", "25%")])).toEqual({ a: 0.75, b: 0.25 });
        expect(profitShares([owner("a"), owner("b")])).toEqual({ a: 0.5, b: 0.5 });
        const two = ownContributions("GB", "", [owner("a"), owner("b")], year(60000), start)!;
        expect(total(two.owners[0].values)).toBeCloseTo(1045.8, 2);
        expect(["IE", "AU", "NZ"].map(country => ownContributions(country, "", [owner("a")], year(60000), start))).toEqual([null, null, null]);
    });

    it("nothing on a loss", () => {
        expect(total(ownContributions("GB", "", [owner("a")], year(-20000), start)!.owners[0].values)).toBe(0);
    });
});
