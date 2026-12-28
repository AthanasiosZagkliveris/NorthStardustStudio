import { readFileSync, readdirSync } from "node:fs";

import { describe, expect, it } from "vitest";

/** An editor's source, as the test runner reads it from the project root. */
const EDITORS = "src/components/interview/editors/";
const source = (name: string) => readFileSync(EDITORS + name, "utf8");
/** An editor that is split into parts: the component and the parts it is built from (the folder beside it). */
const splitSource = (name: string, folder: string) => {
    const parts = readdirSync(EDITORS + folder, { recursive: true }).filter((file: string) => file.endsWith(".tsx"));
    return [source(name), ...parts.map((file: string) => source(folder + "/" + file))].join("\n");
};
const capabilitySource = () => splitSource("BusinessCapabilityEditor.tsx", "capability");

describe("the one card order: fields, the Description, the tick-box link lists, then the card's state ticks last", () => {

    it("puts each Offering's Capability card's Linked to after its Description, last", () => {
        const text = capabilitySource();
        for (const card of ["\"Resource \" + number + \" linked Offerings\"", "\"Activity \" + number + \" linked Offerings\"", "\" linked Offerings\","]) {
            const links = text.indexOf(card);
            expect(links).toBeGreaterThan(0);
            // (A Notes is said as data, `note: "..."`, and CardBody draws it: CardBody.tsx.)
            const description = Math.max(text.lastIndexOf("<OptionalNote", links), text.lastIndexOf("note: \"Notes\"", links));
            const cardStart = text.lastIndexOf("<BusinessCard", links);
            // Its Description comes before it, inside the same card ...
            expect(description).toBeGreaterThan(cardStart);
            // ... and nothing but the links follows it: the card ends, or the activity's row does.
            const after = text.slice(links, links + 400);
            expect(after).not.toMatch(/<OptionalNote|<BusinessField|note: "|by: "business"/);
        }
    });

    it("puts a completed Activity's End date (its state, the one field it keeps) at the very end, after its Description and its links", () => {
        const text = capabilitySource();
        const links = text.indexOf("\"Activity \" + number + \" linked Offerings\"");
        const completed = text.lastIndexOf("\"Activity \" + number + \" end date\"");
        const description = text.indexOf("\"Activity \" + number + \" description\"");
        expect(description).toBeGreaterThan(0);
        expect(links).toBeGreaterThan(description);
        expect(completed).toBeGreaterThan(links);
    });

    it("puts a Legal Entity expense's Linked registration before its Description (the card structure's order)", () => {
        const text = splitSource("LegalEntityEditor.tsx", "legal");
        const description = text.indexOf("\"Expense \" + (index + 1) + \" description\"");
        const linked = text.indexOf("\"Expense \" + (index + 1) + \" linked registration\"");
        expect(description).toBeGreaterThan(0);
        expect(linked).toBeGreaterThan(0);
        expect(linked).toBeLessThan(description);
    });

    it("keeps a funding source's Linked Funding Need last, under its optional texts", () => {
        const text = source("FinancialFoundationEditor.tsx");
        // (The card says its parts as data: a field is `field: "..."`, a Notes `note: "..."`, CardBody.tsx.)
        const links = text.indexOf("field: \"Linked Funding Need\"");
        expect(links).toBeGreaterThan(0);
        expect(text.lastIndexOf("note: \"Conditions\"", links)).toBeGreaterThan(text.lastIndexOf("<BusinessCard", links));
        expect(text.slice(links, text.indexOf("</BusinessCard>", links))).not.toMatch(/<OptionalNote|note: "/);
    });

});
