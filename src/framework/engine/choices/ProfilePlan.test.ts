import { describe, expect, it } from "vitest";

import { profileOptionsShown, profileQuestionAsked, profileQuestionsOf, profileSettle, PROFILE_QUESTIONS } from "./ProfileQuestions";
import { type SegmentContext } from "./SegmentQuestions";
import { type SegmentIdentity } from "../SegmentContext";
import { effectiveProfileAnswers } from "../answers/EffectiveAnswers";
import { asBusinessFoundationValue } from "../answers/AnswerUtils";

// The Profile plan (owner's go 2026-12-24 00:27 UTC+2; Questions 13 s9): hides only where an earlier answer makes an option impossible, otherwise orders.
const people = { frame: "people", endsUser: false, scales: [], purposes: [] } as unknown as SegmentContext;
const business = { frame: "business", endsUser: false, scales: [], purposes: [] } as unknown as SegmentContext;
const question = (id: string) => PROFILE_QUESTIONS.find(entry => entry.id === id)!;
const ids = (id: string, segment: Record<string, string[]>, context: SegmentContext, answers: Record<string, string[]> = {}) =>
    profileOptionsShown(question(id), segment, context, answers).map(option => option.id);

describe("the Profile plan: hides", () => {

    it("P1: reads the Segment's settled answers, so Solopreneurs only sets the job level to Owner without asking it", () => {
        const identity: SegmentIdentity = { relationships: ["b2b"], marketType: "single", audience: ["solo"], buyerCategory: ["b2b:direct"], stage: "plan" };
        const segment = asBusinessFoundationValue({ segments: [{ id: "s", name: "Freelancers", description: { "business-data": "" }, questions: {}, profiles: [{ id: "p", name: "Sam", questions: {} }] }] }).segments[0];
        const answers = effectiveProfileAnswers(segment.profiles[0], segment, identity);
        expect(answers.a3b).toEqual(["owner"]);
    });

    it("P2: a Direct Segment of Minors gets a teenager's goals and ways of being seen, and keeps Cost", () => {
        expect(ids("e1", { age: ["minor"] }, people)).not.toContain("win-customers-or-earn-more");
        expect(ids("e1", { age: ["minor"] }, people)).not.toContain("meet-a-requirement");
        expect(ids("social", { age: ["minor"] }, people)).not.toContain("as-leaving-something-for-their-family");
        expect(ids("e2", { age: ["minor"] }, people)).toContain("it-costs-too-much");
        expect(ids("e1", { age: ["minor", "young"] }, people)).toContain("win-customers-or-earn-more");
        // (A saved tick stays shown.)
        expect(ids("e1", { age: ["minor"] }, people, { e1: ["meet-a-requirement"] })).toContain("meet-a-requirement");
    });

    it("H1: sets every role and does not ask it for self-employed customers", () => {
        expect(profileQuestionAsked(question("a5"), { orgtype: ["self"] }, business)).toBe(false);
        expect(profileQuestionAsked(question("a5"), {}, { ...business, scales: ["solo"] } as SegmentContext)).toBe(false);
        expect(profileQuestionAsked(question("a5"), { orgtype: ["private"] }, business)).toBe(true);
        expect(profileSettle({}, { orgtype: ["self"] }, business).a5).toEqual(["use", "influence", "order", "decide", "gate"]);
    });

    it("H2: hides the kinds of work that cannot happen where the customers work", () => {
        const work = (place: string) => ids("a3", { work: ["working"], workenv: [place] }, people);
        expect(work("office")).not.toContain("farming");
        expect(work("office")).not.toContain("operator");
        expect(work("remote")).not.toContain("operator");
        expect(work("field")).not.toContain("office");
        expect(work("onsite")).toHaveLength(9);
    });

    it("G4: hides seeing or trying it in person where the Segment buys and is reached only online", () => {
        expect(ids("d1", { setting: ["online", "marketplace"], reach: ["online"] }, people)).not.toContain("seeing-or-trying-it-in-person");
        expect(ids("d1", { setting: ["online"], reach: ["online", "city"] }, people)).toContain("seeing-or-trying-it-in-person");
        expect(ids("d1", { setting: ["online", "shops"], reach: ["online"] }, people)).toContain("seeing-or-trying-it-in-person");
    });

    it("G5: a baby or child end user is not offered Attractive or Nostalgic", () => {
        const proxy = { ...people, endsUser: true, dual: false } as unknown as SegmentContext;
        expect(ids("emotional", { "u-age": ["child"] }, proxy)).not.toContain("attractive");
        expect(ids("emotional", { "u-age": ["child"] }, proxy)).not.toContain("reminded-of-good-times");
        expect(ids("emotional", { "u-age": ["teen"] }, proxy)).toContain("attractive");
    });
});

describe("the Profile plan: orders", () => {

    it("G1: Positioning's purposes put their goal first", () => {
        expect(ids("e1", {}, { ...people, purposes: ["learning"] } as SegmentContext)[0]).toBe("learn-something-new");
        expect(ids("e1", {}, { ...business, purposes: ["compliance"] } as SegmentContext)[0]).toBe("meet-a-requirement");
    });

    it("G2: the Differentiation puts its values first in B1", () => {
        expect(ids("b1", { differentiation: ["performance"] }, people).slice(0, 2)).toEqual(["quality-and-results", "speed"]);
        expect(ids("b1", { differentiation: ["personal"] }, people)[0]).toBe("a-service-made-for-them");
    });

    it("G3: asks which events where the Segment discovers at events", () => {
        expect(profileQuestionAsked(question("c4"), { social: ["digital"], discover: ["events"] }, people)).toBe(true);
        expect(profileQuestionAsked(question("c4"), { social: ["digital"] }, people)).toBe(false);
    });

    it("G6: the customers' workplace puts its kinds of work first", () => {
        expect(ids("a3", { work: ["working"], workenv: ["office"] }, people).slice(0, 3)).toEqual(["office", "professional", "manager"]);
        expect(ids("a3", { work: ["working"], workenv: ["field"] }, people).slice(0, 2)).toEqual(["operator", "trade"]);
    });

    it("S1 to S4: the Segment's trigger, discovery, industry and setting", () => {
        expect(ids("e1", { trigger: ["need"] }, people)[0]).toBe("get-a-problem-fixed");
        expect(ids("emotional", { trigger: ["boredom"] }, people)[0]).toBe("entertained");
        expect(ids("c2", { discover: ["creators"] }, people).slice(0, 3)).toEqual(["youtube", "instagram", "tiktok"]);
        expect(ids("d1", { discover: ["peers"] }, people)[0]).toBe("what-other-people-recommend");
        expect(ids("e1", { industry: ["health"] }, business)[0]).toBe("meet-a-requirement");
        expect(ids("e3", { industry: ["finance"] }, business)[0]).toBe("risk-or-security");
        expect(ids("c4", { industry: ["construction"] }, business)[0]).toBe("fair");
        expect(ids("d1", { setting: ["marketplace"] }, people)[0]).toBe("reviews-and-recommendations-online");
    });

    it("W2 to W8: the card's own answers", () => {
        expect(ids("c2", {}, people, { a1: ["19"] }).slice(0, 2)).toEqual(["tiktok", "instagram"]);
        expect(ids("c2", {}, people, { a3: ["professional"] })[0]).toBe("linkedin");
        expect(ids("d1", {}, people, { c3: ["discord"] })[0]).toBe("what-other-people-recommend");
        expect(ids("e2", {}, people, { b1: ["speed"] })[0]).toBe("it-takes-too-long");
        expect(ids("e3", {}, people, { e2: ["they-lack-the-know-how"] })[0]).toBe("how-hard-it-is-to-use");
        expect(ids("functional", {}, people, { e1: ["save-time-money"] }).slice(0, 2)).toEqual(["organisation", "integration"]);
        expect(ids("social-b2b", {}, business, { e1: ["win-customers-or-earn-more"] })[0]).toBe("as-more-valued-in-their-field");
    });

    it("orders never hide an option", () => {
        expect(ids("b1", { differentiation: ["cost"] }, people)).toHaveLength(question("b1").options.length);
    });

    it("W1: names the B2B feeling with one word, Satisfied", () => {
        expect(question("emotional-b2b").options.find(option => option.id === "glad-to-work-with-you")?.label).toBe("Satisfied");
    });
});

describe("the Profile plan: the job questions stay asked", () => {
    it("asks the job level of a business Profile that is not self-employed", () => {
        expect(profileQuestionsOf("personal", { orgtype: ["private"] }, business).map(q => q.id)).toContain("a3b");
    });
});

describe("the orders added on the owner's yes (2026-12-24 01:46 UTC+2)", () => {
    it("orders the kinds of work by education before the workplace, Professional last for school or college, never hidden", () => {
        const work = (education: string, place = "onsite") => ids("a3", { work: ["working"], workenv: [place], education: [education] }, people);
        expect(work("degree", "office").slice(0, 4)).toEqual(["professional", "manager", "technician", "office"]);
        expect(work("college").slice(0, 3)).toEqual(["technician", "trade", "service"]);
        expect(work("school").slice(0, 3)).toEqual(["service", "trade", "routine"]);
        expect(work("school")[work("school").length - 1]).toBe("professional");
        expect(work("college")).toContain("professional");
    });

    it("orders how they compare options by where and how the Segment buys", () => {
        expect(ids("d1", { setting: ["online"] }, people)[0]).toBe("your-website");
        expect(ids("d1", { setting: ["markets"] }, people)[0]).toBe("seeing-or-trying-it-in-person");
        expect(ids("d1", { setting: ["shop"] }, people)[0]).toBe("seeing-or-trying-it-in-person");
        expect(ids("d1", { authorise: ["procurement"] }, business)[0]).toBe("a-quote-or-proposal");
        expect(ids("d1", { setting: ["direct"] }, people).slice(0, 2)).toEqual(["a-phone-call", "a-video-call"]);
        expect(ids("d1", { setting: ["direct"] }, people)).toHaveLength(ids("d1", {}, people).length);
    });
});
