import { describe, expect, it } from "vitest";
import { BUSINESS_COMPETITOR_TYPES } from "./foundationPage";

/*
    THE TYPES' "i" SAY WHAT EACH ONE IS (owner, 2026-12-24: "improve the wording for the direct and indirect competitors"; the affirmative voice, wording
    rules, 2026-11-09). A direct competitor sells the same kind of offering, an indirect one a different kind, both for the same need (Questions 14, The Type).
*/
describe("the competitor types' explanations", () => {
    it("say what each type is, with no contrast words", () => {
        const contrast = /\b(but|instead|rather than|unlike|not)\b/i;
        expect(BUSINESS_COMPETITOR_TYPES.filter(type => contrast.test(type.explanation)).map(type => type.label)).toEqual([]);
    });

    it("part a direct competitor from an indirect one by the kind of offering", () => {
        const of = (id: string) => BUSINESS_COMPETITOR_TYPES.find(type => type.id === id)?.explanation ?? "";
        expect(of("direct")).toContain("the same kind of offering");
        expect(of("indirect")).toContain("a different kind of offering");
        // (A Substitute is a whole kind of alternative, from many sellers: owner's pick, 2026-12-24.)
        expect(of("substitutes")).toContain("offered by many sellers");
    });
});
