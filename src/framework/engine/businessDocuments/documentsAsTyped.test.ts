import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { businessModelCanvas, businessPlan, businessPlanForExport, financialPlan, fundingRequest, readFoundation } from "../BusinessDocuments.ts";
import { offeringName } from "../export/ExportRenderers.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { MarkdownExporter } from "../export/MarkdownExporter.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
    THE DOCUMENTS PRINT WHAT THE APP HOLDS (owner, 2026-12-13: "Values, and texts should be the same"; Questions 20 s9).
    The Business Plan (with its Financial Appendix) and the Business Model Canvas are built from both examples, and:
    1. the name the founder typed for a Segment, Profile, Offering, Competitor or funding source (two words or more) reads exactly as typed wherever the
       documents print it;
    2. an Offering's price, as typed, is in view in every table row that gives the Offering's price.
*/

type Example = { name: string; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0] & { responses?: unknown }> };

function documentsOf(example: Example) {
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    const sessions = { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name };
    const markdown = (content: ReturnType<typeof businessPlan>) => new MarkdownExporter().toMarkdown(sessions.business, "Foundation", content);
    const text = [
        markdown(businessPlanForExport(businessPlan(sessions), [fundingRequest(sessions), financialPlan(sessions)])),
        markdown(businessModelCanvas(sessions))
    ].join("\n");
    return { text, sessions };
}

/** Every string answer with its path. */
function answers(value: unknown, path: string, found: { path: string; text: string; raw: string }[] = []): { path: string; text: string; raw: string }[] {
    if (typeof value === "string") {
        found.push({ path, text: value.replace(/\s+/g, " ").trim(), raw: value });
    } else if (Array.isArray(value)) {
        value.forEach((entry, index) => answers(entry, path + "[" + index + "]", found));
    } else if (value && typeof value === "object") {
        Object.entries(value).forEach(([key, entry]) => answers(entry, path + "." + key, found));
    }
    return found;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Each printed form of a typed name that differs from it (its capitals changed), outside the founder's own sentences. */
function namesChanged(example: Example, documents: string): string[] {
    const typed = ["1", "2", "3", "4"].flatMap(system => answers(example.systems[system]?.responses, "S" + system)).filter(entry => entry.text && !entry.text.startsWith("data:"));
    // The founder's own sentences are printed as typed; a name inside one of them is the founder's wording, not the app's.
    let text = documents.replace(/\s+/g, " ");
    // (A note of several lines is printed a line, or a "Label: words" part, at a time.)
    const sentences = typed.flatMap(entry => [entry.text, ...entry.raw.split(/\n|: /).map(part => part.replace(/\s+/g, " ").trim())])
        .filter(sentence => sentence.split(" ").length >= 4);
    [...new Set(sentences)].sort((a, b) => b.length - a.length).forEach(sentence => { text = text.split(sentence).join(" ¶ "); });
    const names = new Set(typed.filter(entry => /\.(segments|profiles|offerings|competitors|funding)\[\d+\]\.name$/.test(entry.path) && entry.text.split(" ").length >= 2 && entry.text.split(" ").length <= 6).map(entry => entry.text));
    return [...names].flatMap(name => (text.match(new RegExp("(?<![\\w])" + escape(name) + "(?![\\w])", "gi")) ?? [])
        .filter(printed => printed !== name)
        .map(printed => "\"" + name + "\" printed as \"" + printed + "\""));
}

/** The rows of a table that give an Offering's price without the price as typed. */
function pricesChanged(example: Example, documents: string, sessions: ReturnType<typeof documentsOf>["sessions"]): string[] {
    const f = readFoundation(sessions);
    const streams = (example.systems["3"]?.responses as { value?: { streams?: { offeringId?: string; price?: string }[] } }[] | undefined)
        ?.flatMap(response => response.value?.streams ?? []) ?? [];
    const priced = streams.filter(stream => stream.offeringId && stream.price && Number.isFinite(Number(stream.price)));
    expect(priced.length).toBeGreaterThan(0);
    return priced.flatMap(stream => {
        const name = offeringName(f.foundationValue, stream.offeringId ?? "");
        const shown = f.format(Number(stream.price));
        return priceCells(documents, name).filter(cell => !cell.includes(shown)).map(cell => name + ": " + shown + " not in the Price cell \"" + cell + "\"");
    });
}

/** The Price cell of every table row that names the Offering in its first cell. */
function priceCells(documents: string, name: string): string[] {
    const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(cell => cell.trim());
    const found: string[] = [];
    let priceAt = -1;
    for (const line of documents.split("\n")) {
        if (!line.startsWith("|")) {
            priceAt = -1;
        } else if (/^\|\s*-{3}/.test(line)) {
            continue;
        } else if (priceAt === -1) {
            priceAt = cells(line).indexOf("Price");
            if (priceAt === -1) {
                priceAt = -2;
            }
        } else if (priceAt >= 0 && cells(line)[0] === name) {
            found.push(cells(line)[priceAt] ?? "");
        }
    }
    return found;
}

describe("the documents print what the app holds", () => {

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: typed names keep their capitals", (_, text) => {
        const example = JSON.parse(text) as Example;
        const { text: documents } = documentsOf(example);
        expect(namesChanged(example, documents)).toEqual([]);
    });

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: each Offering's price as typed is in every row that prices it", (_, text) => {
        const example = JSON.parse(text) as Example;
        const { text: documents, sessions } = documentsOf(example);
        expect(pricesChanged(example, documents, sessions)).toEqual([]);
    });

    test("the check finds a changed name and a hidden price (it is not run on nothing)", () => {
        const example = JSON.parse(lumenText) as Example;
        const { text: documents, sessions } = documentsOf(example);
        expect(namesChanged(example, documents + "\nWe sell to london Homemakers.")).toEqual(["\"London Homemakers\" printed as \"london Homemakers\""]);
        expect(priceCells(documents, "Homeware Collection").length).toBeGreaterThan(1);
        expect(pricesChanged(example, documents.replace(/£180\b/g, "£181"), sessions).length).toBeGreaterThan(0);
    });

});
