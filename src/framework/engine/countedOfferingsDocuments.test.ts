import { describe, expect, test } from "vitest";
import { InterviewSession } from "../interview";
import { businessForecast, businessModelCanvas, businessPlan, financialPlan, fundingRequest } from "./BusinessDocuments.ts";
import { frameworkRegistry } from "./FrameworkRegistry.ts";
import { MarkdownExporter } from "./export/MarkdownExporter.ts";
import lumenText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../data/examples/quillfield-automation-llc.json?raw";

/**
 * AN OFFERING SWITCHED OFF WITH ITS EYE IS IN NO DOCUMENT (owner, 2026-12-27: "not include / count any information related to this offering"; countedOfferings.ts):
 * each example's Offerings switched off one at a time, and every document read again: the app writes its name in none of them, and the plan still has the others.
 */

type Example = { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0] & { responses: { sectionNumber: number; value: unknown }[] }> };
type Foundation = { segments: { offerings: { id: string; name: string; inactive?: boolean }[] }[] };

const documentsOf = (example: Example, name: string) => {
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    const sessions = { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: name };
    const exporter = new MarkdownExporter();
    return [businessPlan(sessions), businessModelCanvas(sessions), fundingRequest(sessions), financialPlan(sessions)]
        .map(content => exporter.toMarkdown(sessions.business, "Foundation", content)).join("\n") + "\n" + JSON.stringify(businessForecast(sessions));
};

describe.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s", (name, text) => {
    const offerings = (JSON.parse(text) as Example).systems["3"].responses.find(response => response.sectionNumber === 1)!.value as Foundation;
    const all = offerings.segments.flatMap(segment => segment.offerings);

    test.each(all.map(offering => [offering.name, offering.id]))("switched off, %s is in no document", (offeringName, id) => {
        const example = JSON.parse(text) as Example;
        const foundation = example.systems["3"].responses.find(response => response.sectionNumber === 1)!.value as Foundation;
        foundation.segments.forEach(segment => segment.offerings.forEach(offering => { if (offering.id === id) { offering.inactive = true; } }));
        const before = documentsOf(JSON.parse(text) as Example, name);
        const after = documentsOf(example, name);
        expect(before).toContain(offeringName);
        // (What the founder typed keeps their own words (a Description, the Current Situation once saved): only what the app writes is read.)
        const typed = (line: string) => text.includes(JSON.stringify(line.replace(/^[-*#>|\s]+/, "").slice(0, 60)).slice(1, -1));
        expect(after.split("\n").filter(line => line.includes(offeringName) && !typed(line)).map(line => line.slice(0, 220))).toEqual([]);
        all.filter(other => other.id !== id && !offeringName.includes(other.name) && !other.name.includes(offeringName)).forEach(other => expect(after, other.name).toContain(other.name));
    });
});
