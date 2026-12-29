import { unitsProduced } from "./stockLine.ts";
import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { offeringEconomicsOf } from "./FinancialModel.ts";
import { streamsRaisedToCost } from "./priceRange.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
    THE PAGES AND THE DOCUMENTS READ ONE PRICE (owner, 2026-12-13: "Values, and texts should be the same"; 2026-12-15: "price cannot be lower that its cost,
    it should change automatically"). The Revenue Streams page raises a price that stands under its full cost and saves it (streamsRaisedToCost); a saved
    price under it would show one figure on the pages and another in the documents until the page is opened. So in both examples no price waits for a raise:
    the Funding Need, the costs and the prices read the same on the pages and in the documents. (Found 2026-12-22: Lumen's looms making 5 throws a week took
    a throw's full cost past its £310, the pages read £31,352 of funding and the documents £31,613.)
*/

type Example = { name: string; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]>; globalSettings?: unknown };

describe("no saved price waits for the raise to its cost", () => {
    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s", (_name, text) => {
        const example = JSON.parse(text) as Example;
        const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
        const f = readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
        const economics = offeringEconomicsOf(f.outlook, f.lines, unitsProduced(f.stock), f.capability);
        expect(streamsRaisedToCost(f.revenuePage, economics.rows).raised).toEqual([]);
    });
});
