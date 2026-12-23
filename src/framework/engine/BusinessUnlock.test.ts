import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { type LegalEntityValue } from "./answers/AnswerLegal.ts";
import { businessNeedsLine, businessSectionNeeds, laterPageNeeds, pageOneNeeds } from "./BusinessUnlock.ts";

// (The plan "Segment card & Business System unlock", U1: list A opens page 1, list B the others; each need said in Identity's words, in Identity's order.)

function exampleEntity(file: string): LegalEntityValue {
    const example = JSON.parse(readFileSync("src/data/examples/" + file, "utf8"));
    return example.systems["1"].responses.find((response: { value?: { organisation?: unknown } }) => response.value?.organisation).value;
}

function entity(organisation: Record<string, unknown>, founders: { name: string }[] = [{ name: "Ada" }]): LegalEntityValue {
    return {
        organisation: { country: "GB", activities: [{ code: "13921", name: "" }], legalForm: "ltd", customerType: [], audience: [], buyerCategory: [], endUser: [], ...organisation },
        founders,
    } as unknown as LegalEntityValue;
}

const labels = (needs: { label: string }[]) => needs.map(need => need.label);

describe("Business System unlock (U1)", () => {

    it("1. both examples open every page", () => {
        for (const file of ["lumen-and-loom-studio.json", "quillfield-automation-llc.json"]) {
            const answers = exampleEntity(file);
            expect(laterPageNeeds(answers)).toEqual([]);
        }
    });

    it("2. a new Organisation waits for everything, Positioning said once", () => {
        expect(labels(pageOneNeeds(undefined))).toEqual(["Country", "Activities", "Seller & Buyer Relationship"]);
        expect(labels(laterPageNeeds(undefined))).toEqual(["Country", "Activities", "Seller & Buyer Relationship", "Legal Form", "Founders & Ownership"]);
    });

    it("3. B2C Direct needs the buyer's life stage and category", () => {
        expect(labels(pageOneNeeds(entity({ customerType: ["b2c"] })))).toEqual(["Buyer's Life-Stage", "Buyer's category"]);
        expect(pageOneNeeds(entity({ customerType: ["b2c"], audience: ["adult"], buyerCategory: ["b2c:direct"] }))).toEqual([]);
    });

    it("4. B2B needs a scale, not a life stage", () => {
        expect(labels(pageOneNeeds(entity({ customerType: ["b2b"], audience: ["adult"], buyerCategory: ["b2b:direct"] })))).toEqual(["Audience Specialisation & Scale"]);
        expect(pageOneNeeds(entity({ customerType: ["b2b"], audience: ["smb"], buyerCategory: ["b2b:direct"] }))).toEqual([]);
    });

    it("5. both models need a category for each", () => {
        expect(labels(pageOneNeeds(entity({ customerType: ["b2c", "b2b"], audience: ["adult", "smb"], buyerCategory: ["b2c:direct"] })))).toEqual(["Buyer's category"]);
    });

    it("6. a B2C Proxy buyer needs the relationship and the end user's life stage", () => {
        const needs = pageOneNeeds(entity({ customerType: ["b2c"], audience: ["adult"], buyerCategory: ["b2c:proxy"] }));
        expect(labels(needs)).toEqual(["Buyer & End User relationship", "End User's Life-Stage"]);
    });

    it("7. a B2B Dual-Intent buyer needs the relationship only", () => {
        expect(labels(pageOneNeeds(entity({ customerType: ["b2b"], audience: ["smb"], buyerCategory: ["b2b:dual"] })))).toEqual(["Buyer & End User relationship"]);
    });

    it("8. pages 2 and 3 wait for the Legal Form and a named founder; page 1 does not", () => {
        const answers = entity({ customerType: ["b2c"], audience: ["adult"], buyerCategory: ["b2c:direct"], legalForm: "" }, [{ name: " " }]);
        expect(businessSectionNeeds(answers, 1)).toEqual([]);
        expect(businessSectionNeeds(answers, 2)).toEqual([]);
        expect(labels(businessSectionNeeds(answers, 3))).toEqual(["Legal Form", "Founders & Ownership"]);
        expect(labels(businessSectionNeeds(answers, 5))).toEqual(["Legal Form", "Founders & Ownership"]);
    });

    it("9. an Activity named without a code counts; an empty first row does not", () => {
        expect(labels(pageOneNeeds(entity({ activities: [{ code: "", name: "Weaving" }], customerType: ["b2c"], audience: ["adult"], buyerCategory: ["b2c:direct"] })))).toEqual([]);
        expect(labels(pageOneNeeds(entity({ activities: [{ code: "", name: "" }], customerType: ["b2c"], audience: ["adult"], buyerCategory: ["b2c:direct"] })))).toEqual(["Activities"]);
    });

    it("10. the waiting line names each need in order", () => {
        expect(businessNeedsLine([{ label: "Country", place: { systemNumber: 1, sectionNumber: 1 } }])).toBe("Answer Country in Identity first.");
        expect(businessNeedsLine(laterPageNeeds(undefined))).toBe("Answer Country, Activities, Seller & Buyer Relationship, Legal Form and Founders & Ownership in Identity first.");
    });

});
