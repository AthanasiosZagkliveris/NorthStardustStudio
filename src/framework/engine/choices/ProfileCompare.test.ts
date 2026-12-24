import { describe, expect, it } from "vitest";

import { PROFILE_QUESTIONS, profileOptionsShown } from "./ProfileQuestions";
import { type SegmentContext } from "./SegmentQuestions";
import { segmentQuoted } from "../answers/EffectiveAnswers";
import { asBusinessFoundationValue } from "../answers/AnswerUtils";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../../data/examples/quillfield-automation-llc.json?raw";

/*
 * HOW DOES SHE COMPARE OPTIONS? (D1; owner's go 2026-12-24 21:03 UTC+2, "Yes build"; Questions 13 D1 and s9.1 Q1): A quote / proposal, A phone call and
 * A video call only where one of the Segment's Offerings can be priced for each customer; a set-price class or a product from stock has nothing to quote.
 */

const QUOTE = ["a-quote-or-proposal", "a-phone-call", "a-video-call"];
const people = { frame: "people", endsUser: false, scales: [], purposes: [], relations: [], userStages: [] } as unknown as SegmentContext;
const d1 = PROFILE_QUESTIONS.find(entry => entry.id === "d1")!;
const shown = (context: SegmentContext, answers: Record<string, string[]> = {}) => profileOptionsShown(d1, {}, context, answers).map(option => option.id);
type Offering = { category: string; questions?: Record<string, string[]> };
const segmentOf = (offerings: Offering[], business = false) => asBusinessFoundationValue({ segments: [{ id: "s", name: "S", description: business ? { "business-data": "" } : {}, questions: {},
    profiles: [], offerings: offerings.map((offering, at) => ({ id: "o" + at, name: "O" + at, needsAddressed: [], categoryOther: "", description: {}, ...offering })) }] }).segments[0];
const exampleSegment = (text: string) => {
    const json = JSON.parse(text) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
    return asBusinessFoundationValue(json.systems["3"].responses.find(response => response.sectionNumber === 1)!.value).segments[0];
};

describe("D1 offers a quote and the calls only where the price can depend on the job", () => {
    it("hides them for a set-price class and a product from stock, keeps every other option", () => {
        const quoted = segmentQuoted(segmentOf([{ category: "Service", questions: { o34: ["skill"] } }, { category: "Physical product", questions: { o27: ["before"] } }]));
        expect(quoted).toBe(false);
        const list = shown({ ...people, quoted } as SegmentContext);
        for (const id of QUOTE) {
            expect(list).not.toContain(id);
        }
        expect(list).toEqual(expect.arrayContaining(["what-other-people-recommend", "reviews-and-recommendations-online", "your-website"]));
    });

    it("keeps them for work, a task or advice, a product made after the order, a business Segment, and an Offering not yet described", () => {
        for (const end of ["work", "task", "advice"]) {
            expect(segmentQuoted(segmentOf([{ category: "Service", questions: { o34: [end] } }]))).toBe(true);
        }
        expect(segmentQuoted(segmentOf([{ category: "Physical product", questions: { o27: ["after"] } }]))).toBe(true);
        expect(segmentQuoted(segmentOf([{ category: "Service" }]))).toBe(true);
        expect(segmentQuoted(segmentOf([{ category: "Digital product" }], true))).toBe(true);
        expect(segmentQuoted(segmentOf([{ category: "Digital product" }]))).toBe(false);
        expect(shown({ ...people, quoted: true } as SegmentContext)).toEqual(expect.arrayContaining(QUOTE));
    });

    it("offers every option while no Offering has a Type, and keeps a saved tick", () => {
        expect(segmentQuoted(segmentOf([{ category: "" }]))).toBeUndefined();
        expect(shown(people)).toEqual(expect.arrayContaining(QUOTE));
        expect(shown({ ...people, quoted: false } as SegmentContext, { d1: ["a-phone-call"] })).toContain("a-phone-call");
    });

    it("Lumen & Loom's throws from stock and weaving workshops: hidden; Quillfield's audits and builds: kept", () => {
        expect(segmentQuoted(exampleSegment(lumenText))).toBe(false);
        expect(segmentQuoted(exampleSegment(quillText))).toBe(true);
    });
});
