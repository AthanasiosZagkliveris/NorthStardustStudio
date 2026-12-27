import { describe, expect, test, vi } from "vitest";

import { InterviewSession } from "../interview";
import { asBusinessCapabilityValue, asLegalEntityValue } from "./answers/AnswerUtils.ts";
import { founderMonthlySalary } from "./DemandCapacity.ts";
import { businessForecast, businessPlan } from "./BusinessDocuments.ts";
import { buildExportContent } from "./export/ExportContentBuilder.ts";
import { frameworkRegistry } from "./FrameworkRegistry.ts";
import { MarkdownExporter } from "./export/MarkdownExporter.ts";
import lumenText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../data/examples/quillfield-automation-llc.json?raw";
import goldenText from "./founder-period-golden.json?raw";
import engagementText from "./founder-period-engagement.json?raw";

/*
    A FOUNDER'S ONE FREQUENCY, MIGRATED WITHOUT CHANGING A RESULT.

    A founder's salary was always a month's, and the hours a week's or
    a month's. Now one Frequency (week, month or year) is the period of
    both; an answer saved before is migrated on load -- a week's hours
    turn the monthly salary into a week's -- so that every figure
    calculated from it stays as it was.

    The proof: what the two examples, and the first with its founders'
    hours given a week, calculated BEFORE the change (the forecast to
    the cent, the Business Plan and the Business System's export, both
    of which carry the capacity, sustainability and founders' pay) was
    written down once, from the code as it was (founder-period-
    golden.json, beside this file: the founders' table in full, the
    rest as digests); the same saved answers, loaded and
    migrated now, must calculate exactly that.

    ONE DOCUMENTED EXCEPTION, the weekly fixture: its salary, turned
    into a week's, is kept to the cent (415.38, not 415.3846...), as
    every amount is. Converted back to a month that is at most half a
    cent a week off -- about 2.2 cents a month a founder -- so its
    figures are compared word for word with every number within that:
    2.2 cents x 3 founders x 60 months, under 4 (a cumulative balance
    carries it every month; a figure shown in whole pounds can move by
    1 across a rounding boundary). For it the golden file holds the
    documents' words (numbers blanked, as a digest) and their numbers.
*/

type Example = { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };

/*
    The examples' Customer Engagement page as it was when the golden
    file was written (founder-period-engagement.json): the examples'
    channels have grown since (shared actions, channel resources), which
    changes the documents' words but no figure -- and this test is about
    the founders' figures, so it keeps the page it was written against.

    When a change means to move these figures or words (an example's answers, a document's wording), write the golden file again
    (WRITE_GOLDEN=all npx vitest run src/framework/engine/FounderPeriod.test.ts; WRITE_GOLDEN=1 for the words alone) and say in the
    commit message what moved and why. The history of every rewrite is the golden file's own (git log -p founder-period-golden.json);
    it is not kept here, so two pull requests that both rewrite the file never conflict in this comment (until 2026-12-27 a dated line
    was added here for each rewrite: 200 lines, edited in 29 of 55 changes to the examples).
*/
const ENGAGEMENT = JSON.parse(engagementText) as Record<string, unknown>;

function asAtGolden(example: Example, name: string): Example {
    const copy = JSON.parse(JSON.stringify(example)) as Example;
    const responses = (copy.systems["3"] as unknown as { responses: { sectionNumber: number; value: unknown }[] }).responses;
    const page = responses.find(response => response.sectionNumber === 2);
    if (page) {
        page.value = ENGAGEMENT[name];
    }
    return copy;
}

const lumen = asAtGolden(JSON.parse(lumenText) as Example, "lumen");
const quill = asAtGolden(JSON.parse(quillText) as Example, "quillfield");

/** Lumen & Loom with every founder's hours given a week, as saved before the change. */
function weekly(example: Example): Example {
    const copy = JSON.parse(JSON.stringify(example)) as Example;
    const business = copy.systems["3"] as unknown as { responses: { value: { founders?: Record<string, unknown>[] } }[] };
    for (const response of business.responses) {
        for (const founder of response.value?.founders ?? []) {
            founder.hoursPeriod = "week";
            founder.hours = "37.5";
        }
    }
    return copy;
}

const FIXTURES: Record<string, Example> = { lumen, quillfield: quill, "lumen-weekly": weekly(lumen) };

const cents = (value: number) => Math.round(value * 100) / 100;

/** A 53-bit digest of a text (cyrb53), as hex: equal texts, equal digests. */
function digest(text: string): string {
    let one = 0xdeadbeef;
    let two = 0x41c6ce57;
    for (let index = 0; index < text.length; index++) {
        const code = text.charCodeAt(index);
        one = Math.imul(one ^ code, 2654435761);
        two = Math.imul(two ^ code, 1597334677);
    }
    one = Math.imul(one ^ (one >>> 16), 2246822507) ^ Math.imul(two ^ (two >>> 13), 3266489909);
    two = Math.imul(two ^ (two >>> 16), 2246822507) ^ Math.imul(one ^ (one >>> 13), 3266489909);
    return (4294967296 * (2097151 & two) + (one >>> 0)).toString(16) + ":" + text.length;
}

function outputs(example: Example) {
    const load = (number: number, id: string) =>
        InterviewSession.fromJSON(example.systems[String(number)] ?? { responses: [] } as never, frameworkRegistry.getFramework(id));
    const sessions = {
        identity: load(1, "identity"),
        brand: load(2, "brand"),
        business: load(3, "business"),
        strategy: load(4, "strategy"),
        organisationName: "Example"
    };
    const { forecast } = businessForecast(sessions);
    const tables: Record<string, string[]> = Object.fromEntries(Object.entries(forecast)
        .filter(([, table]) => table && typeof table === "object" && Array.isArray((table as { rows?: unknown }).rows))
        .map(([name, table]) => [name, (table as { rows: { label: string; values: number[] }[] }).rows
            .map(row => row.label + ": " + row.values.map(cents).join(" "))]));
    const legalSection = sessions.identity.getFramework().sections.find(section => section.title === "Legal Entity");
    const legalEntity = asLegalEntityValue(legalSection ? sessions.identity.getResponse(legalSection.number) : undefined);
    const exported = new MarkdownExporter().toMarkdown(sessions.business, "Foundation",
        buildExportContent(sessions.business, "Foundation", undefined, undefined, { legalEntity, currency: "GBP" }));
    const plan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(sessions));
    // (WITH THE GLOBAL SETTINGS (Group 5, 2026-11-17): the forecast and the plan as the app reads them, the Opening Date and the calculated lines included;
    // Group 1 made every document read them. The example's own settings; none saved, none given.)
    const settings = (example as unknown as { globalSettings?: unknown }).globalSettings;
    const withSettings = { ...sessions, ...(settings === undefined ? {} : { globalSettings: settings }) };
    const settled = businessForecast(withSettings).forecast;
    const settledTables = Object.fromEntries(Object.entries(settled)
        .filter(([, table]) => table && typeof table === "object" && Array.isArray((table as { rows?: unknown }).rows))
        .map(([name, table]) => [name, (table as { rows: { label: string; values: number[] }[] }).rows
            .map(row => row.label + ": " + row.values.map(cents).join(" "))]));
    const settledPlan = new MarkdownExporter().toMarkdown(sessions.business, "Foundation", businessPlan(withSettings));
    return {
        // For the weekly fixture's comparison within the rounding.
        texts: { forecast: JSON.stringify(tables), plan, exported },
        // Read in full where it is short enough to show what changed:
        // the founders' table the export carries (pay and hours a month).
        founders: exported.match(/\| Founder \| Roles \|[^]*?\n\n/)?.[0] ?? "",
        // The rest by a digest: the forecast's every row, to the
        // cent, and both documents, word for word.
        forecast: digest(JSON.stringify(tables)),
        plan: digest(plan),
        exported: digest(exported),
        forecastSettings: digest(JSON.stringify(settledTables)),
        planSettings: digest(settledPlan)
    };
}


describe("a founder's Frequency, migrated", () => {

    // On the day the golden file was written: the documents say what is
    // due "now", so a later day would change their words.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-09-30T12:00:00"));
    const now = Object.fromEntries(Object.entries(FIXTURES).map(([name, example]) => [name, outputs(example)]));
    vi.useRealTimers();

    const before = JSON.parse(goldenText) as Record<string, Record<string, unknown>>;

    test.each(["lumen", "quillfield"])("%s calculates what it did before, to the cent", (name) => {
        expect(now[name].founders).toBe(before[name].founders);
        expect(now[name].forecast).toBe(before[name].forecast);
        expect(now[name].plan).toBe(before[name].plan);
        expect(now[name].exported).toBe(before[name].exported);
    });

    test.each(["lumen", "quillfield"])("%s calculates what it did before with its Global Settings, to the cent", (name) => {
        expect(now[name].forecastSettings).toBe(before[name].forecastSettings);
        expect(now[name].planSettings).toBe(before[name].planSettings);
    });

    /**
     * REWRITING THE DOCUMENTS' WORDS: `WRITE_GOLDEN=1 npx vitest run src/framework/engine/FounderPeriod.test.ts` writes the Business Plan's and the export's digests (and the weekly
     * fixture's shapes and numbers) again from the examples as they are now. Done deliberately, when the examples' or the documents' words change and no figure does: the
     * founders' tables and the forecast (every row, to the cent) are not rewritten, so a figure that moved still fails.
     */
    test.skipIf(!(globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN)("rewrites the documents' words", async () => {
        const { writeFileSync } = (await import("node:fs")) as unknown as { writeFileSync: (path: string, text: string) => void };
        const NUMBER = /-?\d[\d,]*(?:\.\d+)?/g;
        const next = JSON.parse(goldenText) as Record<string, Record<string, unknown>>;
        for (const name of ["lumen", "quillfield"]) {
            next[name].plan = now[name].plan;
            next[name].exported = now[name].exported;
            next[name].planSettings = now[name].planSettings;
            // (The forecast with the Global Settings: written once, when the golden file first holds it, then only with WRITE_GOLDEN=all.)
            if (next[name].forecastSettings === undefined) {
                next[name].forecastSettings = now[name].forecastSettings;
            }
            // (WRITE_GOLDEN=all: an example's FIGURES changed on purpose -- its founders' table and its forecast are written again too.)
            if ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all") {
                next[name].founders = now[name].founders;
                next[name].forecast = now[name].forecast;
                // (The forecast with the Global Settings moves with the figures too: 2026-11-21, a build-up taken from Demand.)
                next[name].forecastSettings = now[name].forecastSettings;
            }
        }
        // (WRITE_GOLDEN=all: the weekly fixture's forecast words and numbers move with its example's figures, so they are written again too.)
        const weeklyParts = (globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all"
            ? ["forecast", "plan", "exported"] as const
            : ["plan", "exported"] as const;
        // (WRITE_GOLDEN=all: the weekly fixture's founders' table too, whose words carry the example's names.)
        if ((globalThis as unknown as { process?: { env: Record<string, string | undefined> } }).process?.env.WRITE_GOLDEN === "all") {
            next["lumen-weekly"].founders = now["lumen-weekly"].founders;
        }
        for (const part of weeklyParts) {
            const text = now["lumen-weekly"].texts[part];
            next["lumen-weekly"][part + "Shape"] = digest(text.replace(NUMBER, "#"));
            next["lumen-weekly"][part + "Numbers"] = (text.match(NUMBER) ?? []).map(number => Number(number.replace(/,/g, "")));
        }
        writeFileSync("src/framework/engine/founder-period-golden.json", JSON.stringify(next, null, 2) + "\n");
    });

    test("the weekly fixture, its salary kept to the cent, calculates what it did within that", () => {
        const old = before["lumen-weekly"];
        expect(now["lumen-weekly"].founders).toBe(old.founders);
        const NUMBER = /-?\d[\d,]*(?:\.\d+)?/g;
        for (const part of ["forecast", "plan", "exported"] as const) {
            const text = now["lumen-weekly"].texts[part];
            expect(digest(text.replace(NUMBER, "#")), part + ": the words").toBe(old[part + "Shape"]);
            const numbers = (text.match(NUMBER) ?? []).map(number => Number(number.replace(/,/g, "")));
            const was = old[part + "Numbers"] as number[];
            expect(numbers.length).toBe(was.length);
            numbers.forEach((number, index) => expect(Math.abs(number - was[index]), part + " number " + index).toBeLessThan(4));
        }
    });

});

describe("migrating one founder", () => {

    const founder = (fields: Record<string, unknown>) =>
        asBusinessCapabilityValue({ founders: [{ id: "founder-a", name: "A", roles: ["Maker"], ...fields }] }).founders[0];

    test("hours given a week make the monthly salary a week's", () => {
        const migrated = founder({ salary: "1800", hours: "40", deliveryHours: "22", hoursPeriod: "week" });
        expect(migrated.id).toBe("founder-a");
        expect(migrated.period).toBe("week");
        // A week's, kept to the cent, as every amount is.
        expect(migrated.salary).toBe("415.38");
        expect(Math.abs((founderMonthlySalary(migrated) ?? 0) - 1800)).toBeLessThan(0.03);
        // (The hours are left behind: a founder's month is the hours their work takes; Questions 19 s4.19.)
        expect(migrated).not.toHaveProperty("hours");
    });

    test("hours given a month (or before any choice) leave the salary as it was", () => {
        expect(founder({ salary: "1800", hours: "160", hoursPeriod: "month" })).toMatchObject({ salary: "1800", period: "month" });
        expect(founder({ salary: "1800", hours: "160" })).toMatchObject({ salary: "1800", period: "" });
    });

    test("an answer saved with its Frequency is never migrated again", () => {
        const once = founder({ salary: "1800", hoursPeriod: "week" });
        const again = founder({ ...once });
        expect(again.salary).toBe(once.salary);
        expect(again.period).toBe("week");
        expect(founder({ salary: "415", period: "week" }).salary).toBe("415");
    });

    test("a salary kept with more than two decimals is rounded to the cent, once", () => {
        expect(founder({ salary: "415.38461538461536", period: "week" }).salary).toBe("415.38");
    });

    test("a year's salary and hours are a twelfth a month", () => {
        const yearly = founder({ salary: "24000", hours: "1920", deliveryHours: "1200", period: "year" });
        expect(founderMonthlySalary(yearly)).toBe(2000);
    });

});
