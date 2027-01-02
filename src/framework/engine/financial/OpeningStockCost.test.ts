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
    test("Lumen: 18 throws woven in the opening hours March's other work and the break leave (Questions 19 s4.35) ready on 1 April and a 19th on 3 April, the yarn of the two orders before the opening (65 cones), the labels, the packing (tissue, care cards, postal boxes and carrier bags) and the first workshop kits, £3,501.51 of materials and £795.27 of March's studio costs at normal capacity (the weaving the settled sales take, the sales plan's D2), all reach the cost of sales as they sell", () => {
        const f = foundationOf(lumenText);
        const inventory = f.calculated!.inventory;
        expect(sum(inventory.purchased)).toBe(3501.51);
        expect(sum(inventory.absorbed)).toBe(795.27);
        expect(sum(inventory.released)).toBe(4296.77);
        // (The materials of the throws sold from the stock are not a variable cost again: about £64 a throw, the 65 cones of yarn bought on 1 and 18 March, and the workshop yarn, frames and tea bought on 26 March; each month rounded to the penny, so the sum can differ by a penny.)
        expect(sum(inventory.covered)).toBe(3501.51);
        // (Moved on the opening month, April 2025.)
        expect(inventory.absorbed[f.calculated!.openingIndex!]).toBe(795.27);
    });
    test("Lumen's studio deposit is an asset returned later, apart from the launch budget", () => {
        const f = foundationOf(lumenText);
        expect(f.funds?.schedule.deposits).toBe(3750);
        expect(f.funds?.schedule.startup).toBe(1646.22);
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
