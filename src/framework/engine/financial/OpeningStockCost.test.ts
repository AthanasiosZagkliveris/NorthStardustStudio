import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { productionDateFaults } from "../capability/production.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

function foundationOf(text: string) {
    const example = JSON.parse(text) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    return readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
}

const sum = (values: readonly number[]) => Math.round(values.reduce((total, amount) => total + amount, 0) * 100) / 100;

describe("the opening stock at cost (the opening stock plan, C3)", () => {
    test("Lumen: 17 throws woven in the Taskbook's hours before the opening, the yarn for them with its spares, and the first workshop kits, £2,472.88 of materials and £951.66 of March's studio costs at normal capacity, all reach the cost of sales as they sell", () => {
        const f = foundationOf(lumenText);
        const inventory = f.calculated!.inventory;
        expect(sum(inventory.purchased)).toBe(2472.88);
        expect(sum(inventory.absorbed)).toBe(951.66);
        expect(sum(inventory.released)).toBe(3424.54);
        // (The materials of the throws sold from the stock are not a variable cost again: £66.45 a throw, 42 cones of yarn, and the workshop yarn, frames and tea bought on 26 March.)
        expect(sum(inventory.covered)).toBe(2472.88);
        // (Moved on the opening month, April 2025.)
        expect(inventory.absorbed[f.calculated!.openingIndex!]).toBe(951.66);
    });
    test("Lumen's studio deposit is an asset returned later, apart from the launch budget", () => {
        const f = foundationOf(lumenText);
        expect(f.funds?.schedule.deposits).toBe(3750);
        expect(f.funds?.schedule.startup).toBe(1422.93);
    });
    test("neither example has a date that cannot work (C7)", () => {
        expect(productionDateFaults(foundationOf(lumenText).capability, "2025-04-01")).toEqual([]);
        expect(productionDateFaults(foundationOf(quillfieldText).capability, "2027-02-01")).toEqual([]);
    });
    test("Quillfield sells no physical product: no stock, nothing moved", () => {
        const f = foundationOf(quillfieldText);
        expect(sum(f.calculated!.inventory.absorbed)).toBe(0);
        expect(sum(f.calculated!.inventory.covered)).toBe(0);
        expect(f.funds?.schedule.deposits).toBe(0);
    });
});
