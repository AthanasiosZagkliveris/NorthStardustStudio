/*
    THE INTERFACE DOCUMENTS KEPT IN STEP WITH THE CODE (owner, 2026-12-10: the documents of the design system had "nothing [that] keeps the code in step
    with it"; "Every fix, should be part of the design system"). Each generated Interface document is what its generator writes now, from the code (the
    Frequency options, the text links) or from the walk's record of the running app (the text holders, the help texts: tools/catalogue/measures). A change to
    the code that changes them fails here until the generator is run again and the document committed with the change.
*/
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const doc = (name: string) => readFileSync("docs/06-interface/" + name, "utf8");
/** What a generator writes (its DOC), read without running its write: the generators are plain scripts, untyped. */
const generated = async (script: string): Promise<string> => ((await import(/* @vite-ignore */ "../../tools/scripts/catalogue/" + script)) as { DOC: string }).DOC;

describe("the generated Interface documents match the code", () => {
    it("Interface 1, the text holders (node tools/scripts/catalogue/text-holders-doc.mjs)", async () => {
        expect(doc("01-text-holders.md")).toBe(await generated("text-holders-doc.mjs"));
    });
    it("Interface 3, the Frequency options (npx vite-node tools/scripts/catalogue/frequency-options.mjs)", async () => {
        expect(doc("03-frequency-options.md")).toBe(await generated("frequency-options.mjs"));
    });
    it("Interface 5, the text links (node tools/scripts/catalogue/text-links-doc.mjs)", async () => {
        expect(doc("05-text-links.md")).toBe(await generated("text-links-doc.mjs"));
    });
    it("Interface 8, the help texts (node tools/scripts/catalogue/help-texts-doc.mjs)", async () => {
        expect(doc("08-help-texts.md")).toBe(await generated("help-texts-doc.mjs"));
    });
});

describe("the nightly walk keeps one open issue for documents out of step", () => {
    it("adds a later run's patch to the open issue instead of opening another (issues 760 and 769, 2026-12-27)", () => {
        const nightly = readFileSync(".github/workflows/nightly.yml", "utf8");
        const step = nightly.slice(nightly.indexOf("- name: Open an issue with the documents that changed"));
        const search = step.indexOf('gh issue list --state open --search "Interface documents out of step in:title"');
        expect(search).toBeGreaterThan(-1);
        expect(step.indexOf('gh issue comment "$open"')).toBeGreaterThan(search);
        expect(step.indexOf("gh issue create")).toBeGreaterThan(step.indexOf('gh issue comment "$open"'));
    });
});
