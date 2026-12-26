import { describe, expect, it } from "vitest";

import { PROFILE_QUESTIONS, profileOptionsShown } from "./ProfileQuestions";
import { SEGMENT_QUESTIONS, segmentOptions, type SegmentContext } from "./SegmentQuestions";
import { effectiveProfileAnswers } from "../answers/EffectiveAnswers";
import { asBusinessFoundationValue } from "../answers/AnswerUtils";

/*
 * THE DIRECTION OF THE FILTERS (owner, 2026-12-26 22:47 UTC+2: "positioning (identity) could effect segment and profile), segment and profile, could effect the
 * offering. But offering cannot effect the segment or the profile."; Questions 13 s9.1, the Profile & Segment plan, change 11). How does she compare options? (D1)
 * shows every way to try it, the quote and the calls whatever the Offerings; the activity codes and Positioning only order them. The Segment's help ways read no
 * Offering either.
 */

const QUOTE = ["a-quote-or-proposal", "a-phone-call", "a-video-call"];
const TRIES = ["a-free-sample", "a-free-trial", "a-demo", "a-taster-session-or-free-class", "a-catalogue-or-brochure"];
const people = { frame: "people", stage: "manage", lifeStages: [], endsUser: false, scales: [], purposes: [], relations: [], userStages: [] } as unknown as SegmentContext;
const d1 = PROFILE_QUESTIONS.find(entry => entry.id === "d1")!;
const shown = (context: SegmentContext, segment: Record<string, string[]> = {}, answers: Record<string, string[]> = {}) => profileOptionsShown(d1, segment, context, answers).map(option => option.id);
type Offering = { category: string; questions?: Record<string, string[]> };
const segmentOf = (offerings: Offering[]) => asBusinessFoundationValue({ segments: [{ id: "s", name: "S", description: {}, questions: { discover: ["samples"] },
    profiles: [{ id: "p", name: "P", questions: {} }], offerings: offerings.map((offering, at) => ({ id: "o" + at, name: "O" + at, needsAddressed: [], categoryOther: "", description: {}, ...offering })) }] }).segments[0];

describe("the Offering never shapes the Profile", () => {
    it("D1 shows every way to try it, the quote and the calls, whatever the Offerings say", () => {
        // (A set-price class and a product from stock hid the quote and the calls until 2026-12-26; a digital product hid the sample.)
        const cases: Offering[][] = [[{ category: "Service", questions: { o34: ["skill"] } }, { category: "Physical product", questions: { o27: ["before"] } }], [{ category: "Digital product" }]];
        for (const offerings of cases) {
            const segment = segmentOf(offerings);
            const profile = effectiveProfileAnswers(segment.profiles[0], segment, undefined);
            // (Discovering through free samples, tasters or trials no longer ticks the ways an Offering fits: nothing is started from the Offerings.)
            expect(profile.d1 ?? []).toEqual([]);
        }
        expect(shown(people)).toEqual(expect.arrayContaining([...QUOTE, ...TRIES]));
    });

    it("free samples, tasters or trials put the four ways to try it first, unticked", () => {
        expect(shown(people, { discover: ["samples"] }).slice(0, 4)).toEqual(["a-free-sample", "a-free-trial", "a-demo", "a-taster-session-or-free-class"]);
    });

    it("the activity codes order the ways to try it by their kinds, and a quote first for a business buyer or work priced for each customer", () => {
        // (Lumen & Loom: textiles and cultural education. Quillfield: computer systems design, a business Segment.)
        const lumen = shown({ ...people, country: "GB", codes: ["13921", "85520"] });
        expect(lumen.slice(0, 3)).toEqual(["a-free-sample", "a-catalogue-or-brochure", "a-taster-session-or-free-class"]);
        const quill = shown({ ...people, frame: "business", country: "US", codes: ["541512"] });
        expect(quill.slice(0, 3)).toEqual(["a-quote-or-proposal", "a-free-trial", "a-demo"]);
        // (An order only: every option stays.)
        expect(lumen).toEqual(expect.arrayContaining([...QUOTE, ...TRIES]));
        expect(shown({ ...people, country: "GB", codes: ["71111"] })[0]).toBe("a-quote-or-proposal");
    });
});

describe("the Offering never shapes the Segment", () => {
    const help = SEGMENT_QUESTIONS.find(entry => entry.id === "help")!;
    const ids = (answers: Record<string, string[]>, context: SegmentContext) => segmentOptions(help, answers, context).map(option => option.id);
    const reach = { social: false, community: false };

    it("offers a video call for a business buyer or where they buy online, in person where they buy in a shop or at markets", () => {
        expect(ids({ setting: ["online"] }, { ...people, help: reach })).toContain("video");
        expect(ids({ setting: ["direct"] }, { ...people, frame: "business", help: reach } as SegmentContext)).toContain("video");
        expect(ids({ setting: ["direct"] }, { ...people, help: reach })).not.toContain("video");
        expect(ids({ setting: ["markets"] }, { ...people, help: reach })).toContain("inperson");
        expect(ids({ setting: ["online"] }, { ...people, help: reach })).not.toContain("inperson");
    });
});
