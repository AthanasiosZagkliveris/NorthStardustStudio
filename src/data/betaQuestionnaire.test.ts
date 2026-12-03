import { describe, expect, it } from "vitest";
import { BETA_QUESTIONS, BETA_QUESTIONNAIRE_VERSION, SYSTEM_PARTS, allBetaQuestions, groupRows, isAnswered, isAsked, partQuestions, sliderRange } from "./betaQuestionnaire";

const none = { documentsOpened: [], toolsUsed: [] };

/** The Beta questionnaire's list, version 2 (Research 8, section 1): its numbers, its parts, its shapes and what counts as answered. */
describe("the Beta questionnaire, version 2", () => {
    const questions = allBetaQuestions();
    const byCode = (code: string) => questions.find(question => question.code === code)!;

    it("is version 2", () => {
        expect(BETA_QUESTIONNAIRE_VERSION).toBe(2);
    });

    it("numbers the 27 questions 1 to 27 in order, each with a code of its own", () => {
        expect(questions.map(question => question.number)).toEqual(Array.from({ length: 27 }, (_, index) => index + 1));
        expect(new Set(questions.map(question => question.code)).size).toBe(27);
    });

    it("asks 6 at the beginning, 4, 1, 5 and 2 for the Systems, and 9 at the end", () => {
        expect(partQuestions("beginning")).toHaveLength(6);
        expect(SYSTEM_PARTS.map(part => partQuestions(part).length)).toEqual([4, 1, 5, 2]);
        expect(partQuestions("end")).toHaveLength(9);
    });

    it("gives every question its i, every choice its options, every rating its two ends", () => {
        for (const question of BETA_QUESTIONS) {
            expect(question.info.length).toBeGreaterThan(0);
            expect(question.info.length).toBeLessThanOrEqual(3);
            if (question.kind === "single" || question.kind === "multi") expect(question.options!.length).toBeGreaterThan(1);
            if (question.kind === "scale" || question.kind === "group") expect(question.lowWords && question.highWords).toBeTruthy();
        }
    });

    it("requires every question but the permission to contact", () => {
        expect(questions.filter(question => question.optional).map(question => question.code)).toEqual(["B5"]);
    });

    it("asks B2.1 after a planning app, E8 after an app, a template or an adviser, and E9 unless the plan is for a course", () => {
        expect(isAsked(byCode("B2.1"), { B2: "With a planning app" }, none)).toBe(true);
        expect(isAsked(byCode("B2.1"), { B2: "This is my first plan" }, none)).toBe(false);
        expect(isAsked(byCode("E8"), { B2: "With an adviser or accountant" }, none)).toBe(true);
        expect(isAsked(byCode("E8"), { B2: "This is my first plan" }, none)).toBe(false);
        expect(isAsked(byCode("E8"), { B2: "With my own notes" }, none)).toBe(false);
        expect(isAsked(byCode("E9"), { B1: "My own business" }, none)).toBe(true);
        expect(isAsked(byCode("E9"), { B1: "A course or practice" }, none)).toBe(false);
    });

    it("rates only the documents and tools opened, and leaves out a group with none", () => {
        const context = { documentsOpened: ["Business Plan"], toolsUsed: ["Search", "Notes"] };
        expect(groupRows(byCode("E1"), context)).toEqual(["Business Plan"]);
        expect(groupRows(byCode("E3"), context)).toEqual(["Notes", "Search"]);
        expect(isAsked(byCode("E1"), {}, none)).toBe(false);
        expect(isAsked(byCode("E3"), {}, none)).toBe(false);
        expect(isAnswered(byCode("E1"), { "Business Plan": 4 }, context)).toBe(true);
        expect(isAnswered(byCode("E3"), { Search: 4 }, context)).toBe(false);
    });

    it("counts an answer only when it fits its question", () => {
        expect(isAnswered(byCode("B4"), true)).toBe(true);
        expect(isAnswered(byCode("B4"), false)).toBe(false);
        expect(isAnswered(byCode("B1"), "My own business")).toBe(true);
        expect(isAnswered(byCode("B1"), "Something else")).toBe(false);
        expect(isAnswered(byCode("ID1"), 5)).toBe(true);
        expect(isAnswered(byCode("ID1"), 6)).toBe(false);
        expect(isAnswered(byCode("E4"), ["A pitch deck"])).toBe(true);
        expect(isAnswered(byCode("E4"), ["a", "b", "c", "d"])).toBe(false);
        expect(isAnswered(byCode("B2.1"), { apps: ["LivePlan"] })).toBe(true);
        expect(isAnswered(byCode("B2.1"), { apps: [] })).toBe(false);
        expect(isAnswered(byCode("B2.1"), { apps: [], other: { name: "Planly", experience: 7 } })).toBe(true);
        expect(isAnswered(byCode("B2.1"), { apps: [], other: { name: "Planly" } })).toBe(false);
        expect(isAnswered(byCode("E9"), { amount: 12, currency: "GBP" })).toBe(true);
        expect(isAnswered(byCode("E9"), undefined)).toBe(false);
    });

    it("sets E9's range by the Organisation's currency, US dollars for any other", () => {
        expect(sliderRange("GBP")).toMatchObject({ low: 8, high: 30, symbol: "£" });
        expect(sliderRange("EUR")).toMatchObject({ low: 9, high: 35, symbol: "€" });
        expect(sliderRange("AUD")).toMatchObject({ low: 10, high: 40 });
        expect(sliderRange("JPY")).toMatchObject({ currency: "USD", low: 10, high: 40 });
    });
});
