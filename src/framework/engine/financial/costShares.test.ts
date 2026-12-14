import { describe, expect, it } from "vitest";
import { costGroupOf, costGroups, shareText } from "./costShares.ts";

describe("costGroups", () => {
    it("groups the costs, the largest group first, each line a share of the whole total", () => {
        const result = costGroups([
            { name: "Rent", group: "Workspace", amount: 500 },
            { name: "Salary: Maya", group: "Founders", amount: 1500 },
            { name: "Internet", group: "Utilities", amount: 40 },
            { name: "Electricity", group: "Utilities", amount: 60 }
        ]);
        expect(result.total).toBe(2100);
        expect(result.groups.map(group => [group.name, shareText(group.share)])).toEqual([["Founders", "71%"], ["Workspace", "24%"], ["Utilities", "5%"]]);
        expect(result.groups[2].lines.map(line => [line.name, shareText(line.share)])).toEqual([["Electricity", "3%"], ["Internet", "2%"]]);
    });

    it("leaves out costs of nothing and has no groups when nothing is spent", () => {
        expect(costGroups([{ name: "Free", group: "Utilities", amount: 0 }])).toEqual({ groups: [], total: 0 });
        expect(shareText(0.004)).toBe("under 1%");
    });
});

describe("costGroupOf", () => {
    it("names a group by where the cost was recorded, in the app's own names", () => {
        expect(costGroupOf("Infrastructure → Utilities → Internet")).toBe("Utilities");
        expect(costGroupOf("Infrastructure → Founders")).toBe("Founders");
        expect(costGroupOf("Founders & Ownership → Personal Survival Budget")).toBe("Founders");
        expect(costGroupOf("Legal Entity → Expenses")).toBe("Legal Entity");
        expect(costGroupOf("Offering's Capability → Resources")).toBe("Offering's Capability");
        expect(costGroupOf("Financial Foundation")).toBe("Financial Foundation");
    });
});
