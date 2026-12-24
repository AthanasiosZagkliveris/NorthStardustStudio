import { describe, expect, it } from "vitest";

import { asProfileAnswers, profileOptionsShown, profileAnswerLines, profileChoose, profilePartOf, profileQuestionAsked, profileQuestionsOf, profileRate, profileRatings, profileSettle, profileShown, profileUserAgeRange, profileUserAnswerLines, profileUserQuestionAsked, profileUserQuestionsOf, profileUserSettle, profileWho, proposedBusinessProfiles, PROFILE_QUESTIONS, segmentNeedTicks, type ProfilePart } from "./ProfileQuestions";
import { segmentAnswerLines, segmentOptions, segmentQuestionsOf, segmentSettle, type SegmentContext } from "./SegmentQuestions";
import { segmentContextFor, type SegmentIdentity } from "../SegmentContext";
import { effectiveOfferingAnswers, effectiveProfileAnswers, effectiveProfileUserAnswers, offeringContextOf } from "../answers/EffectiveAnswers";
import { asBusinessFoundationValue, asLegalEntityValue } from "../answers/AnswerUtils";
import { valuePropositionDraft } from "./OfferingQuestions";
import { bespokeAnswerBlocks } from "../export/ExportRenderers";
import { AnswerType } from "../../enums/AnswerType";

const people = { frame: "people", endsUser: false } as unknown as SegmentContext;
const business = { frame: "business", endsUser: false } as unknown as SegmentContext;
const question = (id: string) => PROFILE_QUESTIONS.find(entry => entry.id === id)!;

describe("the Profile's questions follow the Segment", () => {

    it("asks one job question: the kind of work of a working B2C customer, the job level of a B2B one", () => {
        const ids = (segment: Record<string, string[]>, context: SegmentContext) => profileQuestionsOf("personal", segment, context).map(q => q.id);
        expect(ids({ work: ["working"] }, people)).toContain("a3");
        expect(ids({ work: ["working"] }, people)).not.toContain("a3b");
        expect(ids({ work: ["not"] }, people)).not.toContain("a3");
        expect(ids({ orgtype: ["private"] }, business)).toContain("a3b");
        expect(ids({ orgtype: ["private"] }, business)).not.toContain("a3");
        expect(question("a3").options).toHaveLength(9);
        // (Three job levels, a director a senior leader: owner, 2026-11-17.)
        expect(question("a3b").options.map(option => option.label)).toEqual(["Owner or senior leader", "Manager", "Specialist / team member"]);
    });

    it("reads the options merged on 2026-11-17: the job levels and the genders", () => {
        expect(asProfileAnswers({ a3b: ["executive"] })).toEqual({ a3b: ["owner"] });
        expect(asProfileAnswers({ a3b: ["director"] })).toEqual({ a3b: ["owner"] });
        expect(asProfileAnswers({ a2: ["non-binary"] })).toEqual({ a2: ["other"] });
        expect(question("a2").options.map(option => option.label)).toEqual(["Woman", "Man", "Another gender"]);
    });

    it("sets a self-employed customer's job level to Owner or senior leader without asking it", () => {
        expect(profileQuestionsOf("personal", { orgtype: ["self"] }, business).map(q => q.id)).not.toContain("a3b");
        expect(profileSettle({}, { orgtype: ["self"] }, business).a3b).toEqual(["owner"]);
    });

    it("starts the role in buying from the job level, and keeps a role the user chose", () => {
        expect(profileShown({ a3b: ["owner"] }, { orgtype: ["private"] }, business).a5).toEqual(["decide"]);
        expect(profileShown({ a3b: ["specialist"] }, { orgtype: ["private"] }, business).a5).toEqual(["use"]);
        expect(profileShown({ a3b: ["owner"], a5: ["influence"] }, { orgtype: ["private"] }, business).a5).toEqual(["influence"]);
    });

    it("reads a job saved before 2026-11-03: a B2B kind of work as a job level, Owner as Manager / director", () => {
        expect(profileSettle({ a3: ["owner"] }, { orgtype: ["private"] }, business)).toMatchObject({ a3b: ["owner"] });
        expect(profileSettle({ a3: ["professional"] }, { orgtype: ["private"] }, business).a3b).toEqual(["specialist"]);
        expect(profileSettle({ a3: ["owner"] }, { work: ["working"] }, people).a3).toEqual(["manager"]);
    });

    it("asks who they live with of B2C adults only", () => {
        const ids = (segment: Record<string, string[]>, context: SegmentContext) => profileQuestionsOf("personal", segment, context).map(q => q.id);
        expect(ids({ age: ["established"] }, people)).toContain("a7");
        expect(ids({ age: ["minor"] }, people)).not.toContain("a7");
        expect(ids({ age: ["minor", "young"] }, people)).toContain("a7");
        expect(ids({}, business)).not.toContain("a7");
        expect(question("a7").options).toHaveLength(6);
    });

    it("asks who they live with on the payer's Profile of a Segment with an end user (a parent buying for a child)", () => {
        const payer = { frame: "people", endsUser: true } as unknown as SegmentContext;
        expect(profileQuestionAsked(question("a7"), { age: ["established"] }, payer)).toBe(true);
        expect(profileQuestionAsked(question("a7"), { age: ["minor"] }, payer)).toBe(false);
    });

    it("asks gender only where the Segment's mix leans, and starts it from the mix", () => {
        expect(profileQuestionsOf("personal", { gender: ["3"] }, people).map(q => q.id)).not.toContain("a2");
        expect(profileQuestionsOf("personal", { gender: ["4"] }, people).map(q => q.id)).toContain("a2");
        expect(profileShown({}, { gender: ["4"] }, people).a2).toEqual(["woman"]);
        // (The mix is a rating, 2026-11-04: 3 is balanced, 4 leans women.) (A gender the user chose is never overruled by the mix.)
        expect(profileShown({ a2: ["man"] }, { gender: ["4"] }, people).a2).toEqual(["man"]);
    });

    it("asks the purchase part only for a business, a user, or minors, and ticks all five for a sole practitioner", () => {
        expect(profileQuestionsOf("personal", {}, people).map(q => q.id)).not.toContain("a5");
        expect(profileQuestionsOf("personal", { age: ["minor"] }, people).map(q => q.id)).toContain("a5");
        expect(profileShown({}, { authorise: ["solo"] }, business).a5).toHaveLength(5);
    });

    it("clears an exact age that falls outside the Segment's age group and keeps one inside it", () => {
        expect(profileSettle({ a1: ["21"] }, { age: ["young"] }, people).a1).toEqual(["21"]);
        expect(profileSettle({ a1: ["21"] }, { age: ["peak"] }, people).a1).toBeUndefined();
        expect(profileSettle({ a1: ["21"] }, {}, people).a1).toEqual(["21"]);
    });

    it("removes the answer of a question no longer asked", () => {
        const answers = { c3: ["reddit"], c4: ["market"] };
        expect(profileSettle(answers, { discover: ["peers"], social: ["digital"] }, people)).toEqual({});
        expect(profileSettle(answers, { discover: ["communities"], social: ["mixed"] }, people)).toEqual(answers);
    });

    it("asks a business Segment's Profile about events, without the consumer's Market / Pop-up (owner, 2026-11-08)", () => {
        expect(profileQuestionAsked(question("c4"), {}, business)).toBe(true);
        expect(profileQuestionsOf("hubs", {}, business).find(entry => entry.id === "c4")!.options.map(option => option.id)).toEqual(["fair", "workshop", "talk", "other"]);
        expect(profileSettle({ c4: ["market", "fair"] }, {}, business).c4).toEqual(["fair"]);
        // A people Segment still asks it from how they socialise.
        expect(profileQuestionAsked(question("c4"), { social: ["digital"] }, people)).toBe(false);
    });

    it("holds a limit, and keeps what is written under Other only while Other is ticked", () => {
        // What matters most holds five since 2026-11-04 (Questions 13, section 11).
        expect(profileChoose(question("b1"), {}, ["lower-price", "speed", "ease-and-convenience", "quality-and-results", "trust-and-reputation", "expert-knowledge"]).b1).toHaveLength(5);
        expect(profileChoose(question("c1"), { c1: ["phone"] }, ["phone", "other"]).c1).toEqual(["phone", "other"]);
        expect(profileSettle({ c2: ["other"], "c2-other": ["Substack"] }, {}, people)).toEqual({ c2: ["other"], "c2-other": ["Substack"] });
        expect(profileSettle({ c2: ["instagram"], "c2-other": ["Substack"] }, {}, people)).toEqual({ c2: ["instagram"] });
    });

    it("starts the worry about price where the household income is Low, and the help from the comfort", () => {
        expect(profileShown({}, { income: ["1"] }, people).e3).toEqual(["the-price-or-their-budget"]);
        // The online comfort is a rating (Questions 12): 1 or 2 starts "Wants to talk to a person", 4 or 5 "Works it out alone", 3 nothing.
        expect(profileShown({}, { comfort: ["1"] }, people).d2).toEqual(["person"]);
        expect(profileShown({}, { comfort: ["2"] }, people).d2).toEqual(["person"]);
        expect(profileShown({}, { comfort: ["4"] }, people).d2).toEqual(["alone"]);
        expect(profileShown({}, { comfort: ["3"] }, people).d2).toBeUndefined();
        expect(profileShown({}, { path: ["impulse"] }, people).d1).toBeUndefined();
    });

    it("asks the social media unless the Segment's online comfort is rated 1", () => {
        const c2 = PROFILE_QUESTIONS.find(question => question.id === "c2")!;
        expect(profileQuestionAsked(c2, { comfort: ["1"] }, people)).toBe(false);
        expect(profileQuestionAsked(c2, { comfort: ["2"] }, people)).toBe(true);
        expect(profileQuestionAsked(c2, {}, people)).toBe(true);
    });

});

describe("a Profile is one person", () => {
    it("writes the questions of a woman, of a man, or of a person", () => {
        expect(profileWho("How old is {s}?", "woman")).toBe("How old is she?");
        expect(profileWho("What matters most to {o}?", "man")).toBe("What matters most to him?");
        expect(profileWho("What is {p} job role?", "man")).toBe("What is his job role?");
        expect(profileWho("Which devices does {s} use?", "woman")).toBe("Which devices does she use?");
        expect(profileWho("Which devices does {s} use?", "non-binary")).toBe("Which devices does this person use?");
        expect(profileWho("What is {p} job role?")).toBe("What is this person's job role?");
    });
});

describe("the Profiles proposed for a business Segment, by buying role", () => {

    const ids = (authorise: string[], names: string[] = []) => proposedBusinessProfiles({ authorise }, business, names).map(profile => profile.id);

    it("proposes one Profile with every role where one person decides", () => {
        expect(ids(["solo"])).toEqual(["decider"]);
        expect(proposedBusinessProfiles({ authorise: ["solo"] }, business)[0].roles).toEqual(["use", "influence", "order", "decide", "gate"]);
    });

    it("proposes a user and a decider for a team or a manager, and adds a checker or a buyer, never more than three", () => {
        expect(ids(["champions"])).toEqual(["user", "decider"]);
        expect(ids(["executive"])).toEqual(["user", "decider"]);
        expect(ids(["multi"])).toEqual(["user", "decider", "checker"]);
        expect(ids(["procurement"])).toEqual(["user", "decider", "buyer"]);
        expect(ids(["solo", "champions", "executive", "multi", "procurement"])).toEqual(["user", "decider", "checker-buyer"]);
        expect(proposedBusinessProfiles({ authorise: ["procurement"] }, business)[2].roles).toEqual(["order", "gate"]);
    });

    it("proposes nothing for people or before the question is answered, and not a Profile already added", () => {
        expect(ids([])).toEqual([]);
        expect(proposedBusinessProfiles({ authorise: ["solo"] }, people)).toEqual([]);
        expect(ids(["executive"], [" decider "])).toEqual(["user"]);
    });

});

describe("Psychographics and Motivations ticked and rated (Questions 13, section 11)", () => {

    it("holds the limits: what matters most up to five, goals, frustrations and worries up to three", () => {
        expect(question("b1").max).toBe(5);
        expect(["e1", "e2", "e3"].map(id => question(id).max)).toEqual([3, 3, 3]);
        expect(question("b1").rating).toEqual({ low: "Optional", high: "Essential" });
        expect(question("e3").rating).toEqual({ low: "Minor", high: "Blocking" });
    });

    it("keeps a tick's rating while it is ticked, and an existing tick starts unrated", () => {
        const b1 = question("b1");
        const ticked = profileChoose(b1, {}, ["speed", "lower-price"]);
        expect(profileRatings(ticked, b1)).toEqual({});
        const rated = profileRate(b1, ticked, "speed", 5);
        expect(profileRatings(rated, b1)).toEqual({ speed: 5 });
        expect(profileRatings(profileRate(b1, rated, "speed", 3), b1)).toEqual({ speed: 3 });
        expect(profileRate(b1, rated, "speed", undefined)["b1-rating"]).toBeUndefined();
        // Unticked, the rating goes with it.
        const unticked = profileSettle(profileChoose(b1, rated, ["lower-price"]), {}, people);
        expect(unticked["b1-rating"]).toBeUndefined();
        expect(profileSettle(rated, {}, people)["b1-rating"]).toEqual(["speed:5"]);
        // A point outside 1 to 5 is not kept.
        expect(profileSettle({ b1: ["speed"], "b1-rating": ["speed:9"] }, {}, people)["b1-rating"]).toBeUndefined();
    });

    it("prints each tick with its rating, the highest first, and an unrated tick after", () => {
        const lines = profileAnswerLines({ b1: ["lower-price", "speed", "good-support"], "b1-rating": ["speed:5", "lower-price:3"] });
        expect(lines.find(line => line.value.includes("Speed"))?.value).toBe("Speed (5/5); Affordability (3/5); Support");
    });

});

describe("the Emotional and Social needs ticked and rated (Questions 13, section 10)", () => {

    it("asks a person's lists of a people Segment and a business buyer's of a business one", () => {
        expect(profileQuestionsOf("needs", {}, people).map(entry => entry.id)).toEqual(["functional", "emotional", "social"]);
        expect(profileQuestionsOf("needs", {}, business).map(entry => entry.id)).toEqual(["functional", "emotional-b2b", "social-b2b"]);
        expect(question("emotional").max).toBe(3);
        expect(question("social").rating).toEqual({ low: "Mild", high: "Strong" });
    });

    it("keeps three ticks and their ratings, and prints them with their ratings", () => {
        const social = question("social");
        const ticked = profileRate(social, profileChoose(social, {}, ["as-part-of-a-group-they-value", "as-having-good-taste-style", "as-one-of-the-few-with-access", "as-caring-for-others-or-the-planet"]), "as-part-of-a-group-they-value", 4);
        expect(ticked.social).toHaveLength(3);
        const settled = profileSettle(ticked, {}, people);
        expect(settled["social-rating"]).toEqual(["as-part-of-a-group-they-value:4"]);
        expect(profileAnswerLines(settled).find(line => line.value.startsWith("Included"))?.value).toBe("Included (4/5); Stylish; Exclusive");
        // A business Segment does not keep a person's list.
        expect(profileSettle(ticked, {}, business).social).toBeUndefined();
    });

describe("merged options (owner, 2026-11-06)", () => {

    it("reads a merged frustration as the one kept, counted once, the higher rating kept", () => {
        const read = asProfileAnswers({ e2: ["it-costs-too-much", "prices-are-unclear", "support-is-poor"], "e2-rating": ["it-costs-too-much:2", "prices-are-unclear:4", "support-is-poor:3"] });
        expect(read.e2).toEqual(["it-costs-too-much", "it-is-too-complicated"]);
        expect(read["e2-rating"]).toEqual(["it-costs-too-much:4", "it-is-too-complicated:3"]);
    });

});

});

describe("the needs the Value Proposition lists (owner, 2026-11-07)", () => {
    it("lists each ticked need once, the strongest first, in its one word; ties keep the options' order", () => {
        const first = { emotional: ["calm-and-worry-free", "proud-of-what-they-own-or-made"], "emotional-rating": ["calm-and-worry-free:3", "proud-of-what-they-own-or-made:5"] };
        const second = { emotional: ["calm-and-worry-free", "delighted-by-how-it-looks"], "emotional-rating": ["calm-and-worry-free:4", "delighted-by-how-it-looks:4"] };
        expect(segmentNeedTicks([first, second], "emotional")).toEqual(["Proud", "Calm", "Delighted"]);
    });
    it("reads the business kind too, and a tick left unrated comes last", () => {
        expect(segmentNeedTicks([{ "social-b2b": ["as-a-responsible-business", "as-someone-others-trust"], "social-b2b-rating": ["as-a-responsible-business:2"] }], "social")).toEqual(["Responsible", "Trusted"]);
        expect(segmentNeedTicks([{}], "social")).toEqual([]);
    });
    it("offers Proud among the feelings, with its meaning in the \"i\"", () => {
        const emotional = PROFILE_QUESTIONS.find(question => question.id === "emotional")!;
        expect(emotional.options.map(option => option.label)).toContain("Proud");
        expect(emotional.info.some(point => point.startsWith("Proud: ") && point.length <= 160)).toBe(true);
    });
});

describe("the functional jobs ticked above the Profile's own tasks (owner, 2026-11-07)", () => {
    it("offers the five jobs of L17, up to three, rated Mild to Strong, each meaning within 160 characters", () => {
        const functional = PROFILE_QUESTIONS.find(entry => entry.id === "functional")!;
        expect(functional.options.map(option => option.label)).toEqual(["Organisation", "Integration", "Connection", "Information", "Variety"]);
        expect(functional.max).toBe(3);
        expect(functional.rating).toEqual({ low: "Mild", high: "Strong" });
        expect(functional.info.every(point => point.length <= 160)).toBe(true);
    });
});

describe("goals, frustrations and worries from the research (2026-11-08)", () => {

    it("reads a saved Stay within the rules as Compliance, counted once, the higher rating kept", () => {
        const read = asProfileAnswers({ e1: ["meet-a-requirement", "stay-within-the-rules"], "e1-rating": ["meet-a-requirement:2", "stay-within-the-rules:5"] });
        expect(read.e1).toEqual(["meet-a-requirement"]);
        expect(read["e1-rating"]).toEqual(["meet-a-requirement:5"]);
        expect(asProfileAnswers({ e1: ["stay-within-the-rules"] }).e1).toEqual(["meet-a-requirement"]);
        expect(question("e1").options.map(option => option.label)).toEqual(["Accessibility", "Development", "Expression", "Compliance", "Revenue", "Efficiency", "Resolution", "Enjoyment"]);
    });

    it("offers Enjoyment to a person's Profile only", () => {
        const e1 = (context: SegmentContext) => profileQuestionsOf("goals", {}, context).find(entry => entry.id === "e1")!.options.map(option => option.id);
        expect(e1(people)).toContain("enjoy-themselves");
        expect(e1(business)).not.toContain("enjoy-themselves");
        expect(e1(business)).toContain("save-time-money");
        expect(profileSettle({ e1: ["enjoy-themselves", "get-a-problem-fixed"] }, {}, business).e1).toEqual(["get-a-problem-fixed"]);
    });

    it("renames Complexity to Hassle and Insecurity to Skills gap, keeping the saved ids", () => {
        const words = (id: string) => question("e2").options.find(option => option.id === id)?.label;
        expect(words("it-is-too-complicated")).toBe("Hassle");
        expect(words("they-lack-the-know-how")).toBe("Skills gap");
        const read = asProfileAnswers({ e2: ["it-is-too-complicated", "they-lack-the-know-how"] });
        expect(profileSettle(read, {}, people).e2).toEqual(["it-is-too-complicated", "they-lack-the-know-how"]);
        expect(profileAnswerLines(read)[0].value).toBe("Hassle; Skills gap");
    });

    it("adds the worry Image, what others will think", () => {
        expect(question("e3").options.find(option => option.id === "what-others-will-think")?.label).toBe("Image");
    });

    it("does not ask how they compare options of a Segment that buys on impulse or when it urgently needs it; out of habit it asks, with no start", () => {
        const d1 = question("d1");
        expect(profileQuestionAsked(d1, { path: ["impulse"] }, people)).toBe(false);
        expect(profileQuestionAsked(d1, { path: ["urgent"] }, people)).toBe(false);
        expect(profileQuestionAsked(d1, { path: ["habit"] }, people)).toBe(true);
        expect(profileShown({}, { path: ["habit"] }, people).d1).toBeUndefined();
        expect(profileShown({}, { path: ["researcher"] }, people).d1).toEqual(["reviews-and-recommendations-online"]);
    });

});

/* The buyer and the end user (owner, 2026-11-08: "If the buyer is proxy, the profile should contain questions for both buyer and end user."; Questions 13, 2.1). */
describe("a Proxy or Dual-Intent Segment's Profile holds the buyer and the end user", () => {
    const parent: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:proxy"], endUser: ["rel:parent", "age:minor"], stage: "launch", outcomeUser: ["learning"] };
    const family: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:dual"], endUser: ["rel:family"], stage: "manage" };
    const employer: SegmentIdentity = { relationships: ["b2b"], marketType: "single", audience: ["mid"], buyerCategory: ["b2b:proxy"], endUser: ["rel:employer"], stage: "launch" };
    const direct: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:direct"], endUser: [], stage: "manage" };
    const ids = (questions: readonly { id: string }[]) => questions.map(entry => entry.id);
    const boxes = ["personal", "psychographics", "hubs", "habits", "goals", "challenges", "objections", "needs"] as const;
    const partIds = (segment: Record<string, string[]>, context: SegmentContext, part?: ProfilePart) => boxes.flatMap(box => ids(profileQuestionsOf(box, segment, context, part)));
    const segmentOf = (questions: Record<string, string[]>, profile: Record<string, unknown> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Busy parents", questions, profiles: [{ id: "p", name: "Parent", ...profile }], offerings: [{ id: "o", name: "Tutoring", category: "Service" }] }]
    }).segments[0];

    it("splits the questions by who chooses and pays (the buyer) and who it is for (the end user), for Proxy and Dual-Intent alike", () => {
        for (const identity of [parent, family]) {
            const context = segmentContextFor(identity, false);
            const segment = { age: ["peak"], work: ["working"], gender: ["4"], discover: ["communities"], social: ["mixed"], "u-age": ["child"] };
            expect(partIds(segment, context, "buyer")).toEqual(["a2", "a1", "a7", "a3", "a5", "b1", "c2", "c3", "c4", "c1", "d1", "d2", "d3", "e3"]);
            expect(partIds(segment, context, "user")).toEqual(["e1", "e2", "functional", "emotional", "social"]);
            // The end user's own questions: the age (within the end-user stage) and the outcome; no household for a child. (The online comfort, A8, is the Segment's: End user, 8; owner, 2026-11-17.)
            expect(boxes.flatMap(box => ids(profileUserQuestionsOf(box, segment, context)))).toEqual(["a1", "outcome"]);
            expect(profilePartOf(question("b1"), context)).toBe("buyer");
            expect(profilePartOf(question("e3"), context)).toBe("buyer");
            expect(profilePartOf(question("e1"), context)).toBe("user");
        }
        // A business Segment's end user (its staff): the age and the online comfort, never a household; the buyer keeps the job level and the role in buying.
        const staff = segmentContextFor(employer, true);
        expect(boxes.flatMap(box => ids(profileUserQuestionsOf(box, { orgtype: ["private"], "u-age": ["young"] }, staff)))).toEqual(["a1", "outcome"]);
        expect(partIds({ orgtype: ["private"] }, staff, "buyer")).toEqual(expect.arrayContaining(["a3b", "a5", "b1", "e3"]));
        expect(partIds({ orgtype: ["private"] }, staff, "user")).toEqual(["e1", "e2", "functional", "emotional-b2b", "social-b2b"]);
    });

    it("leaves a Direct Segment's Profile as it was: one person, every question in one part, no end user's own question", () => {
        const context = segmentContextFor(direct, false);
        const segment = { age: ["peak"], work: ["working"] };
        expect(partIds(segment, context, "buyer")).toEqual(partIds(segment, context));
        expect(partIds(segment, context, "user")).toEqual([]);
        expect(boxes.flatMap(box => ids(profileUserQuestionsOf(box, segment, context)))).toEqual([]);
        expect(profileUserSettle({ a1: ["8"], outcome: ["learning"] }, segment, context)).toEqual({});
        expect(profileAnswerLines({ e1: ["learn-something-new"] })[0].label).toBe("What does this person want to achieve?");
    });

    it("asks an adult end user's household, and follows the minors' rules: no household for a baby, a child or a teenager, no online comfort for a baby", () => {
        const context = segmentContextFor(family, false);
        const asked = (id: string, age: string) => profileUserQuestionAsked({ id }, { "u-age": [age] }, context);
        expect(asked("a7", "dependent")).toBe(true);
        expect(["baby", "child", "teen"].map(age => asked("a7", age))).toEqual([false, false, false]);
        // The end user's age is held to the end-user stage, not the buyer's age group.
        expect(profileUserAgeRange({ "u-age": ["child"], age: ["peak"] })).toEqual([3, 11]);
        // A business buyer's staff are of working age; the people an institution serves keep their stage's ages (2026-11-09).
        expect(profileUserAgeRange({ "u-age": ["child"] }, { frame: "business", relations: ["rel:employer"] })).toEqual([18, 65]);
        expect(profileUserAgeRange({ "u-age": ["child"] }, { frame: "business", relations: ["rel:institution"] })).toEqual([3, 11]);
        expect(profileUserSettle({ a1: ["8"] }, { "u-age": ["child"], age: ["peak"] }, context)).toEqual({ a1: ["8"] });
        expect(profileUserSettle({ a1: ["45"] }, { "u-age": ["child"], age: ["peak"] }, context)).toEqual({});
    });

    it("keeps the buyer's saved answers as they were (no key changed) and reads the end user's own part beside them", () => {
        const saved = { questions: { a1: ["44"], b1: ["speed"], e1: ["learn-something-new"], e3: ["the-price-or-their-budget"] }, user: { questions: { a1: ["9"], outcome: [] }, note: "Mia, in year 4" } };
        const segment = segmentOf({ age: ["peak"], "u-age": ["child"] }, saved);
        expect(segment.profiles[0].questions).toEqual(saved.questions);
        expect(segment.profiles[0].user).toEqual(saved.user);
        // The buyer's answers settle as before; the end user's own are read from their key.
        const context = segmentContextFor(parent, false);
        expect(profileSettle(segment.profiles[0].questions ?? {}, segment.questions, context)).toEqual(saved.questions);
        expect(effectiveProfileUserAnswers(segment.profiles[0], segment, parent)).toMatchObject({ a1: ["9"], outcome: [] });
        // (A Profile with no end user's part saved has none.)
        expect(segmentOf({}).profiles[0].user).toBeUndefined();
    });

    it("starts the end user's part from the Segment's end-user answers: the outcome moved from the Segment (itself started from Positioning); a saved answer wins", () => {
        // From the Segment's End user, 9. (End user, 8, the online comfort, is the Segment's own: A8 is retired.)
        const fromSegment = segmentOf({ "u-age": ["child"], "u-comfort": ["4"], "u-outcome": ["enjoy"] });
        expect(effectiveProfileUserAnswers(fromSegment.profiles[0], fromSegment, parent)).toEqual({ outcome: ["enjoy"] });
        // From Positioning's answer saved before 2026-11-08, where the Segment never answered.
        const fromPositioning = segmentOf({ "u-age": ["child"] });
        expect(effectiveProfileUserAnswers(fromPositioning.profiles[0], fromPositioning, parent).outcome).toEqual(["learning"]);
        // A value saved in the Profile wins, even one cleared.
        const own = segmentOf({ "u-outcome": ["enjoy"] }, { user: { questions: { outcome: ["safety"], comfort: ["2"] } } });
        expect(effectiveProfileUserAnswers(own.profiles[0], own, parent)).toMatchObject({ outcome: ["safety"] });
        const cleared = segmentOf({ "u-outcome": ["enjoy"] }, { user: { questions: { outcome: [] } } });
        expect(effectiveProfileUserAnswers(cleared.profiles[0], cleared, parent).outcome).toEqual([]);
        // Over the stage's limit (Launching: two), a saved answer stays and the Review lists it (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2).
        expect(profileUserSettle({ outcome: ["enjoy", "safety", "learning"] }, {}, segmentContextFor(parent, false)).outcome).toEqual(["enjoy", "safety", "learning"]);
        // The Segment no longer shows its End user, 9, nor prints it; its saved answer stays as the Profile's start.
        const context = segmentContextFor(parent, false);
        expect(segmentQuestionsOf("user", {}, context).map(entry => entry.id)).not.toContain("u-outcome");
        expect(segmentSettle({ "u-outcome": ["enjoy"] }, context)).toEqual({ "u-outcome": ["enjoy"] });
        expect(segmentAnswerLines({ "u-outcome": ["enjoy"] })).toEqual([]);
        // No end user, no start.
        const none = segmentOf({ "u-outcome": ["enjoy"] });
        expect(effectiveProfileUserAnswers(none.profiles[0], none, direct)).toEqual({});
    });

    it("prints both parts in the documents and the exports, and drafts the Value Proposition of the end user's goal and frustration", () => {
        expect(profileAnswerLines({ b1: ["speed"], e1: ["learn-something-new"] }, "buyer").map(line => line.label)).toEqual(["What matters most to this person?"]);
        expect(profileAnswerLines({ b1: ["speed"], e1: ["learn-something-new"] }, "user")).toEqual([{ label: "What does the end user want to achieve?", value: "Development" }]);
        expect(profileUserAnswerLines({ a1: ["9"], comfort: ["5"], outcome: ["learning"] })).toEqual([
            { label: "How old is the end user?", value: "9 years" },
            { label: "Outcome for the end user", value: "Learning & growth" }
        ]);
        const segment = segmentOf({ age: ["peak"], "u-age": ["child"] }, { questions: { b1: ["speed"], e1: ["learn-something-new"], e2: ["it-takes-too-long"] }, user: { questions: { a1: ["9"] }, note: "Mia" } });
        const organisation = { customerType: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:proxy"], endUser: ["rel:parent", "age:minor"], outcomeUser: ["learning"] };
        const blocks = bespokeAnswerBlocks({ type: AnswerType.BusinessFoundation } as never, { segments: [segment] }, { legalEntity: asLegalEntityValue({ organisation }), businessStage: "launch" }) ?? [];
        const text = JSON.stringify(blocks);
        expect(text).toContain("The buyer");
        expect(text).toContain("The end user");
        expect(text.indexOf("What matters most to this person?")).toBeLessThan(text.indexOf("The end user"));
        expect(text.indexOf("How old is the end user?: 9 years")).toBeGreaterThan(text.indexOf("The end user"));
        expect(text).toContain("What does the end user want to achieve?: Development");
        expect(text).toContain("Outcome for the end user: Learning & growth");
        // The Value Proposition: "whose end users", the end user's frustration and goal.
        const offering = segment.offerings[0];
        const draft = valuePropositionDraft(segment, offering, effectiveOfferingAnswers(offering, segment, parent), offeringContextOf(offering, segment, parent), segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, parent)));
        expect(draft.startsWith("For Busy parents whose end users wait too long and want to learn and grow, Tutoring is")).toBe(true);
        const directDraft = valuePropositionDraft(segment, offering, effectiveOfferingAnswers(offering, segment, direct), offeringContextOf(offering, segment, direct), segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, direct)));
        expect(directDraft.startsWith("For Busy parents who wait too long")).toBe(true);
    });
});

/* Phase 5, P8 (owner, 2026-11-08): the devices (C1) open Information & Shopping Habits. */
describe("the Profile's devices question", () => {
    it("stands first in Information & Shopping Habits, no longer in Social & Interest Hubs", () => {
        const context = segmentContextFor({ relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:direct"], endUser: [], stage: "manage" }, false);
        const segment = { age: ["peak"], discover: ["communities"], social: ["mixed"] };
        expect(profileQuestionsOf("hubs", segment, context).map(entry => entry.id)).toEqual(["c2", "c3", "c4"]);
        expect(profileQuestionsOf("habits", segment, context).map(entry => entry.id)).toEqual(["c1", "d1", "d2", "d3"]);
    });
});

/* Phase 5 (2026-11-08): a business Segment's end user (its staff) is of working age. */
describe("a business Segment's end user", () => {
    it("is offered Young adult to Mature only, and its Profile part holds the age to 18 to 64", () => {
        const employer: SegmentIdentity = { relationships: ["b2b"], marketType: "single", audience: ["mid"], buyerCategory: ["b2b:proxy"], endUser: ["rel:employer"], stage: "launch" };
        const staff = segmentContextFor(employer, true);
        const uAge = segmentQuestionsOf("user", {}, staff).find(entry => entry.id === "u-age");
        expect(segmentOptions(uAge!, {}, staff).map(option => option.id)).toEqual(["young", "established", "peak", "mature"]);
        expect(segmentSettle({ "u-age": ["active"] }, staff)["u-age"]).toBeUndefined();
        expect(profileUserAgeRange({}, staff)).toEqual([18, 65]);
        expect(profileUserAgeRange({ "u-age": ["peak"] }, staff)).toEqual([40, 55]);
        expect(profileUserAgeRange({ "u-age": ["active"] }, staff)).toEqual([18, 65]);
        expect(profileUserSettle({ a1: ["70"] }, {}, staff).a1).toBeUndefined();
        expect(profileUserSettle({ a1: ["35"] }, {}, staff).a1).toEqual(["35"]);
    });
});

describe("the Profile's answers the Segment's education and end user shape (owner, 2026-11-17)", () => {
    it("starts B1 at Safety for an end user in the early years; orders C4, C2 and A3 by education", () => {
        const people = segmentContextFor(undefined, false);
        const b1 = PROFILE_QUESTIONS.find(question => question.id === "b1")!;
        expect(profileShown({}, { "u-school": ["early"] }, people).b1 ?? []).toEqual(profileQuestionAsked(b1, { "u-school": ["early"] }, people) ? ["safety-and-low-risk"] : []);
        const order = (id: string, education: string) => profileOptionsShown(PROFILE_QUESTIONS.find(question => question.id === id)!, { education: [education] }, people, {}).map(option => option.id);
        expect(order("c4", "postgraduate")[0]).toBe("talk");
        expect(order("c2", "postgraduate")[0]).toBe("linkedin");
        expect(order("c2", "school").slice(0, 2)).toEqual(["instagram", "tiktok"]);
        expect(order("a3", "postgraduate").slice(0, 2)).toEqual(["professional", "manager"]);
    });
});

describe("1.3, 2.6 and 2.12: the Profile's starts from where the Segment discovers and what makes it shop", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}, profile: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: profile }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("starts D1 from free samples (the ways the Offerings fit) and from media and reviews, D3 from seasons", () => {
        const segment = segmentOf([{ id: "rug", category: "Physical product" }], { discover: ["samples", "media"], trigger: ["seasonal"] });
        const shown = effectiveProfileAnswers(segment.profiles[0], segment, people);
        expect(shown.d1).toEqual(expect.arrayContaining(["a-free-sample", "reviews-and-recommendations-online"]));
        expect(shown.d3).toContain("around-seasons-holidays");
        // (No way to try it first while an Offering's Type is unknown.)
        const unknown = segmentOf([{ id: "rug", category: "" }], { discover: ["samples"] });
        expect(effectiveProfileAnswers(unknown.profiles[0], unknown, people).d1 ?? []).not.toContain("a-free-sample");
    });
});
