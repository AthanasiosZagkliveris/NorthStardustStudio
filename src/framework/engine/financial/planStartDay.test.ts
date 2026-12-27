import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { planStartDayOf } from "./FinancialModel.ts";
import { activityDateIssues, activityPeriod } from "../capability/paymentPlans.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
    AN ACTIVITY'S PERIOD BEGINS WITH THE PLAN THE FORECAST COUNTS (Questions 19 s4.25; a reported fault, 2026-12-27): the plan's first day is the month worked
    out from the Opening Date and the earliest cost, not a month saved on 4. Finances by an older answer. Lumen's saved month is April 2025, the plan begins in
    February 2025 with the company's formation, and Make the products starts on 10 March 2025 to weave the opening stock: it said "The Start date is before
    the period begins". A Start date before the plan's first day still gets the note.
*/

type Example = { name: string; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]>; globalSettings?: { openingDate?: string } };

/** The saved Finances answer of an example: the object that holds its planStart. */
function savedFinances(value: unknown): unknown {
    if (value === null || typeof value !== "object") return undefined;
    if ("planStart" in value && "planYears" in value) return value;
    for (const entry of Object.values(value)) {
        const found = savedFinances(entry);
        if (found !== undefined) return found;
    }
    return undefined;
}

function read(text: string) {
    const example = JSON.parse(text) as Example;
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    const f = readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
    return { f, saved: savedFinances(example.systems["3"]), opening: example.globalSettings?.openingDate ?? "" };
}

describe("an activity's period begins on the plan's worked-out first day", () => {
    test("Lumen: the plan begins in February 2025, not the saved April 2025", () => {
        const { f, saved, opening } = read(lumenText);
        expect(planStartDayOf(saved, opening, f.capability, f.legalEntity)).toBe("2025-02-01");
    });

    test.each([["Lumen & Loom Studio", lumenText], ["Quillfield Automation", quillfieldText]])("%s: no running card starts before its period", (_name, text) => {
        const { f, saved, opening } = read(text);
        const start = planStartDayOf(saved, opening, f.capability, f.legalEntity);
        const cards = [...f.capability.activities.flatMap(category => category.activities), ...f.capability.offering.activities].filter(activity => !activity.completed);
        const wrong = cards.flatMap(activity => activityDateIssues(activity, activityPeriod(activity.category, start, opening)).map(issue => activity.name + ": " + issue));
        expect(wrong).toEqual([]);
    });

    test("a Start date before the plan's first day still gets the note", () => {
        expect(activityDateIssues({ startDate: "2025-01-20", endDate: "" }, activityPeriod("production", "2025-02-01", "2025-04-01"))).toEqual(["The Start date is before the period begins."]);
    });
});
