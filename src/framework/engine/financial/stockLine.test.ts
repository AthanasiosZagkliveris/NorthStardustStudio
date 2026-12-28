import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { giftsOf } from "../DemandCapacity.ts";
import { eventRuns } from "./eventSales.ts";
import { stockWarning, stockYear, wholeUnits, type OfferingStockLine } from "./stockLine.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

function foundationOf(text: string) {
    const example = JSON.parse(text) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    return readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
}

/** A stock line from the plan's first month, opening with `opening` units, each month making `made` and selling `sold`. */
function line(opening: number, made: number, sold: number[]): OfferingStockLine {
    let stock = opening;
    return {
        offeringId: "o", openingIndex: 0, opening,
        months: sold.map(want => {
            const start = stock;
            const available = start + made;
            const out = Math.min(want, available);
            stock = available - out;
            return { start, made, sold: out, given: 0, end: stock, short: Math.max(0, want - available) };
        })
    };
}

const planStart = { month: "04", year: "2025" };

describe("the stock line (the doc Stock in Tiles, S1, S3, S4, S7)", () => {
    test("Lumen: the Handmade Chelsea stand runs every November from 2025, so its sales come in November", () => {
        const f = foundationOf(lumenText);
        const runs = eventRuns(f.capability!);
        expect(runs.perYear).toBe(1);
        expect("dated" in runs && runs.dated.slice(0, 2)).toEqual([{ month: { month: "11", year: "2025" }, share: 1 }, { month: { month: "11", year: "2026" }, share: 1 }]);
    });

    test("Lumen: 16 throws ready at the opening; in the first year more are made than the expected sales take, so the stock grows", () => {
        const f = foundationOf(lumenText);
        const throws = Object.values(f.stock)[0];
        expect(Object.keys(f.stock)).toHaveLength(1);
        expect(throws.opening).toBe(16);
        const year = stockYear(throws);
        expect(wholeUnits(year.made)).toBeGreaterThan(wholeUnits(year.sold));
        expect(stockWarning(year, f.financial!.planStart)).toBe("More are made than the expected sales take: make fewer, sell more or give some away.");
    });

    test("Quillfield makes nothing, so it has no stock line", () => {
        expect(foundationOf(quillfieldText).stock).toEqual({});
    });

    test("the sales need more than the stock holds: it runs out, and says in which month", () => {
        const year = stockYear(line(4, 2, [3, 3, 3, 3, 3, 3]));
        expect(stockWarning(year, planStart)).toBe("Runs out in August 2025: make more, or expect fewer sales.");
    });

    test("making as much as the sales take gives no warning", () => {
        expect(stockWarning(stockYear(line(4, 3, Array(12).fill(3))), planStart)).toBeNull();
    });

    test("gifts are read from the Free Sample place's Given Away / Month, by Offering", () => {
        const demand = { o: { recurring: false, sources: [{ type: "marketplace", byPlace: true, inputs: { "given:channel-free": "3", "buy:channel-free": "10" } }] } };
        expect(giftsOf(demand as unknown as Parameters<typeof giftsOf>[0])).toEqual({ o: 3 });
    });
});
