import { describe, expect, it } from "vitest";

import { PROFILE_QUESTIONS, profileOptionsShown } from "./ProfileQuestions";
import { SEGMENT_QUESTIONS, segmentOptions, type SegmentContext } from "./SegmentQuestions";

/*
 * THE PROFILE & SEGMENT PLAN'S ORDERS (owner's go 2026-12-26 23:16 UTC+2, all as proposed but C8): what the card's own answers (C), the Segment (S) and
 * Positioning's purposes (P) put first on each Profile question. Only an order: every option stays shown.
 */

const base = { frame: "people", stage: "manage", lifeStages: [], endsUser: false, scales: [], purposes: [], relations: [], userStages: [] } as unknown as SegmentContext;
const people = (purposes: string[] = []) => ({ ...base, purposes }) as SegmentContext;
const question = (id: string) => PROFILE_QUESTIONS.find(entry => entry.id === id)!;
const order = (id: string, context: SegmentContext, segment: Record<string, string[]> = {}, answers: Record<string, string[]> = {}) =>
    profileOptionsShown(question(id), segment, context, answers).map(option => option.id);
const all = (id: string) => question(id).options.map(option => option.id);

describe("Positioning's purposes put options first (P1 to P26)", () => {
    it.each([
        ["e1", ["everyday"], "save-time-money"], ["e1", ["health"], "get-a-problem-fixed"], ["e1", ["protection"], "get-a-problem-fixed"],
        ["b1", ["protection"], "safety-and-low-risk"], ["b1", ["compliance"], "safety-and-low-risk"], ["b1", ["everyday"], "ease-and-convenience"],
        ["b1", ["learning"], "expert-knowledge"], ["b1", ["social"], "shared-values-or-identity"],
        ["emotional", ["health"], "healthy-and-well"], ["emotional", ["gifting"], "rewarded-treated"], ["emotional", ["protection"], "calm-and-worry-free"],
        ["emotional", ["creation"], "proud-of-what-they-own-or-made"], ["emotional", ["learning"], "fulfilled-as-they-grow"], ["emotional", ["entertainment"], "entertained"],
        ["social", ["gifting"], "as-caring-for-others-or-the-planet"], ["social", ["social"], "as-part-of-a-group-they-value"],
        ["e2", ["productivity"], "it-takes-too-long"], ["e2", ["learning"], "they-lack-the-know-how"],
        ["e3", ["health"], "risk-or-security"], ["e3", ["gifting"], "what-others-will-think"],
        ["c2", ["growth"], "linkedin"], ["c2", ["creation"], "pinterest"], ["c3", ["social"], "meetup"], ["c4", ["learning"], "workshop"], ["c4", ["growth"], "talk"]
    ])("%s with %j puts %s first, every option still shown", (id, purposes, first) => {
        const shown = order(id, people(purposes));
        expect(shown[0]).toBe(first);
        expect([...shown].sort()).toEqual([...order(id, people())].sort());
    });
});

describe("the card's own answers put options first (C1 to C14, C8 dropped)", () => {
    it("C1, C2: the community of a platform she uses; C3: under 25, Discord and Reddit", () => {
        expect(order("c3", people(), {}, { c2: ["facebook"] })[0]).toBe("facebook-group");
        expect(order("c3", people(), {}, { c2: ["linkedin"] })[0]).toBe("slack");
        expect(order("c3", people(), {}, { a1: ["19"] }).slice(0, 2)).toEqual(["discord", "reddit"]);
        expect(order("c3", people(), { age: ["young"] }).slice(0, 2)).toEqual(["discord", "reddit"]);
    });
    it("C4: 65 or over, or a Segment of 65 or over, the tablet first", () => {
        expect(order("c1", people(), {}, { a1: ["70"] })[0]).toBe("tablet");
        expect(order("c1", people(), { age: ["active"] })[0]).toBe("tablet");
        expect(order("c1", people(), {}, { a1: ["40"] })[0]).not.toBe("tablet");
    });
    it("C5, C6: a market or fair puts seeing it in person first, a workshop a taster", () => {
        expect(order("d1", people(), {}, { c4: ["market"] })[0]).toBe("seeing-or-trying-it-in-person");
        expect(order("d1", people(), {}, { c4: ["workshop"] })[0]).toBe("a-taster-session-or-free-class");
    });
    it("C7: a household with children puts safety first; a single parent is not singled out (C8 dropped)", () => {
        expect(order("b1", people(), {}, { a7: ["family"] })[0]).toBe("safety-and-low-risk");
        expect(order("b1", people(), {}, { a7: ["single-parent"] })[0]).toBe("safety-and-low-risk");
        expect(order("b1", people(), {}, { a7: ["single-parent"] }).slice(1, 3)).toEqual(order("b1", people()).filter(id => id !== "safety-and-low-risk").slice(0, 2));
    });
    it("C9 to C14: what holds her back follows her role, how she compares, how she wants to be seen and what she needs", () => {
        expect(order("e3", people(), {}, { a5: ["decide"] }).slice(0, 2)).toEqual(["the-price-or-their-budget", "risk-or-security"]);
        expect(order("e3", people(), {}, { a5: ["use"] })[0]).toBe("how-hard-it-is-to-use");
        expect(order("e3", people(), {}, { d1: ["what-other-people-recommend"] })[0]).toBe("whether-they-can-trust-you");
        expect(order("e3", people(), { discover: ["peers"] })[0]).toBe("whether-they-can-trust-you");
        expect(order("e3", people(), {}, { social: ["as-having-good-taste-style"] })[0]).toBe("what-others-will-think");
        expect(order("e3", people(), {}, { functional: ["information"] })[0]).toBe("whether-it-fits-their-needs");
    });
    it("C11: saving time or money puts delays and cost first", () => {
        expect(order("e2", people(), {}, { e1: ["save-time-money"] }).slice(0, 2)).toEqual(["it-takes-too-long", "it-costs-too-much"]);
    });
});

describe("the Segment puts options first (S1 to S7)", () => {
    it.each([
        ["e2", { income: ["2"] }, "it-costs-too-much"], ["e2", { comfort: ["1"] }, "it-is-too-complicated"], ["e3", { comfort: ["2"] }, "how-hard-it-is-to-use"],
        ["c4", { setting: ["markets"] }, "market"], ["c3", { social: ["1"] }, "discord"], ["emotional", { trigger: ["seasonal"] }, "rewarded-treated"],
        ["emotional", { differentiation: ["premium"] }, "delighted-by-how-it-looks"]
    ])("%s with %j puts %s first", (id, segment, first) => {
        expect(order(id, people(), segment as Record<string, string[]>)[0]).toBe(first);
    });
    it("the card's own answers come before the Segment's, the Segment's before Positioning's", () => {
        expect(order("e2", people(["learning"]), { income: ["1"] }, { e1: ["save-time-money"] }).slice(0, 3)).toEqual(["it-takes-too-long", "it-costs-too-much", "they-lack-the-know-how"]);
        expect(order("c3", people(["social"]), { social: ["2"] }, { c2: ["facebook"] }).slice(0, 4)).toEqual(["facebook-group", "discord", "reddit", "meetup"]);
    });
});

describe("the Segment's socialising, rated 1 to 5 (the plan, changes 9 and 10)", () => {
    const social = SEGMENT_QUESTIONS.find(entry => entry.id === "social")!;
    const discover = SEGMENT_QUESTIONS.find(entry => entry.id === "discover")!;
    const ids = (answers: Record<string, string[]>) => segmentOptions(discover, answers, base).map(option => option.id);
    it("is a rating with five points", () => {
        expect(social.options.map(option => option.id)).toEqual(["1", "2", "3", "4", "5"]);
    });
    it("orders the discovery ways: online first for 1 or 2, in person first for 4 or 5, nothing for 3; nothing hidden", () => {
        expect(ids({ social: ["1"] }).slice(0, 2)).toEqual(["communities", "creators"]);
        expect(ids({ social: ["5"] }).slice(0, 3)).toEqual(["peers", "events", "passing"]);
        expect(ids({ social: ["3"] })).toEqual(ids({}));
        expect([...ids({ social: ["4"] })].sort()).toEqual([...ids({})].sort());
    });
});

it("every option the orders name is a real option of its question", () => {
    // (A wrong id would put nothing first without a word: each ordered id must be one of the question's own.)
    for (const id of ["b1", "c1", "c2", "c3", "c4", "d1", "e1", "e2", "e3", "emotional", "social"]) {
        const contexts = [people(["learning", "health", "gifting", "entertainment", "social", "productivity", "growth", "creation", "everyday", "protection", "compliance", "access"])];
        for (const context of contexts) {
            const shown = order(id, context, { income: ["1"], comfort: ["1"], setting: ["markets"], social: ["1"], trigger: ["seasonal"], differentiation: ["premium"], age: ["young"] },
                { c2: ["facebook", "linkedin"], a1: ["70"], c4: ["market", "workshop"], a7: ["family"], a5: ["decide", "use"], d1: ["what-other-people-recommend"], e1: ["save-time-money"], social: ["x"], functional: ["information"] });
            expect([...shown].sort()).toEqual([...all(id)].sort());
        }
    }
});
