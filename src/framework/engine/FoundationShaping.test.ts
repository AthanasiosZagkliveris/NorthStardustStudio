import { describe, expect, it } from "vitest";
import { segmentContextFor } from "./SegmentContext";
import type { SegmentIdentity } from "./SegmentContext";
import { SEGMENT_QUESTIONS, segmentChoose, segmentOptions, segmentQuestionsOf, segmentAnswerStarts } from "./choices/SegmentQuestions";
import { PROFILE_QUESTIONS, PROFILE_USER_QUESTIONS, profileOptionsShown, profileShown, profileUserName, profileUserWho } from "./choices/ProfileQuestions";
import { OFFERING_QUESTIONS, offeringShown, offeringWho } from "./choices/OfferingQuestions";

/* Proxy and Dual-Intent tailoring, and earlier answers shaping later ones (2026-11-09; Questions 12, 13 and 16): starts and orders only, never locks; a saved answer wins. */

const base: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "grow" };
const proxyParent = segmentContextFor({ ...base, buyerCategory: ["b2c:proxy"], endUser: ["rel:parent", "age:minor"] }, false);
const dualPartner = segmentContextFor({ ...base, buyerCategory: ["b2c:dual"], endUser: ["rel:partner"] }, false);
const direct = segmentContextFor({ ...base, buyerCategory: ["b2c:direct"] }, false);
const business = segmentContextFor({ relationships: ["b2b"], marketType: "single", audience: ["smb"], stage: "grow" }, true);
const question = (id: string) => PROFILE_QUESTIONS.find(entry => entry.id === id)!;
const ids = (options: readonly { id: string }[]) => options.map(option => option.id);

describe("the words follow who the question is about", () => {
    it("asks a Proxy or Dual Segment's market size in buyers, as the rest of the buyer's boxes", () => {
        const label = (context: typeof direct) => segmentQuestionsOf("market-size", {}, context).find(entry => entry.id === "tam")!.label;
        expect(label(direct)).toBe("How many potential customers are there?");
        expect(label(proxyParent)).toBe("How many potential buyers are there?");
        expect(label(dualPartner)).toBe("How many potential buyers are there?");
    });

    it("asks a Proxy Segment's Offering how the end user gets it and has it, and how the buyer buys and pays; a Dual or Direct one as written", () => {
        const proxy = { endsUser: true };
        expect(offeringWho("o29", "How do they get it?", proxy)).toBe("How do your end users get it?");
        expect(offeringWho("o15", "How long until they have it?", proxy)).toBe("How long until your end users have it?");
        expect(offeringWho("o28", "How do they buy it?", proxy)).toBe("How do your buyers buy it?");
        expect(offeringWho("o30", "How do they pay?", proxy)).toBe("How do your buyers pay?");
        expect(offeringWho("o29", "How do they get it?", { endsUser: true, dual: true })).toBe("How do they get it?");
        expect(offeringWho("o29", "How do they get it?", {})).toBe("How do they get it?");
        // O4: the buyer's on a Proxy Segment (owner, 2026-11-09, as K8); a Dual or Direct one keeps "your customers".
        const o4 = OFFERING_QUESTIONS.find(question => question.id === "o4")!.label;
        expect(offeringWho("o4", o4, proxy)).toBe("Which of what matters most to your buyers does it do best?");
        expect(offeringWho("o4", o4, { endsUser: true, dual: true })).toBe(o4);
        expect(offeringWho("o4", o4, {})).toBe("Which of what matters most to your customers does it do best?");
    });

    it("names the end user by the relationship, else the end user", () => {
        expect(profileUserName(proxyParent)).toBe("the child");
        expect(profileUserName(dualPartner)).toBe("the partner");
        expect(profileUserName({ relations: ["rel:caregiver"] })).toBe("the person cared for");
        expect(profileUserName({ relations: ["rel:employer"] })).toBe("the employee");
        expect(profileUserName({ relations: ["rel:serving"] })).toBe("the client");
        expect(profileUserName({ relations: ["rel:institution"] })).toBe("the person it serves");
        expect(profileUserName({ relations: ["rel:friend"] })).toBe("the end user");
        expect(profileUserName({ relations: ["rel:parent", "rel:partner"] })).toBe("the end user");
        // E4 is named as the rest of the end-user part (owner, 2026-11-09); the documents keep "the end user".
        const e4 = PROFILE_USER_QUESTIONS.find(question => question.id === "outcome")!.label;
        expect(profileUserWho(e4, profileUserName(proxyParent))).toBe("Outcome for the child");
        expect(profileUserWho(e4, profileUserName({ relations: ["rel:caregiver"] }))).toBe("Outcome for the person cared for");
        expect(profileUserWho(e4, profileUserName({ relations: ["rel:institution"] }))).toBe("Outcome for the person it serves");
        expect(profileUserWho(e4, profileUserName({ relations: ["rel:friend"] }))).toBe("Outcome for the end user");
        expect(profileUserWho(e4)).toBe("Outcome for the end user");
        expect(profileUserWho("How old is {s}?", "the child")).toBe("How old is the child?");
    });
});

describe("a Dual-Intent buyer uses it too", () => {
    it("starts the buyer's role in buying with Uses it, Places the order and Makes the final decision", () => {
        expect(profileShown({}, {}, dualPartner).a5).toEqual(["use", "order", "decide"]);
        expect(profileShown({}, {}, proxyParent).a5).toEqual(["order", "decide"]);
        expect(profileShown({ a5: ["decide"] }, {}, dualPartner).a5).toEqual(["decide"]);
    });
});

describe("a minor end user of a Proxy buyer is asked what fits a minor", () => {
    it("offers no adult goals (E1) nor the cost (E2), and keeps a saved one shown", () => {
        const child = { "u-age": ["child"] };
        expect(ids(profileOptionsShown(question("e1"), child, proxyParent, {}))).not.toEqual(expect.arrayContaining(["win-customers-or-earn-more"]));
        for (const id of ["win-customers-or-earn-more", "meet-a-requirement", "save-time-money"]) {
            expect(ids(profileOptionsShown(question("e1"), child, proxyParent, {}))).not.toContain(id);
        }
        expect(ids(profileOptionsShown(question("e2"), child, proxyParent, {}))).not.toContain("it-costs-too-much");
        expect(ids(profileOptionsShown(question("e1"), child, proxyParent, { e1: ["save-time-money"] }))).toContain("save-time-money");
        // An adult end user, or a Dual one, keeps every option.
        expect(ids(profileOptionsShown(question("e1"), { "u-age": ["established"] }, proxyParent, {}))).toContain("save-time-money");
        expect(ids(profileOptionsShown(question("e2"), {}, dualPartner, {}))).toContain("it-costs-too-much");
    });

    it("asks a baby or child how they want to be seen with friends and in style only, a teenager all but a legacy", () => {
        expect(ids(profileOptionsShown(question("social"), { "u-age": ["child"] }, proxyParent, {}))).toEqual(["as-having-good-taste-style", "as-part-of-a-group-they-value"]);
        expect(ids(profileOptionsShown(question("social"), { "u-age": ["baby"] }, proxyParent, {}))).toEqual(["as-having-good-taste-style", "as-part-of-a-group-they-value"]);
        expect(ids(profileOptionsShown(question("social"), { "u-age": ["teen"] }, proxyParent, {}))).not.toContain("as-leaving-something-for-their-family");
        expect(ids(profileOptionsShown(question("social"), { "u-age": ["teen"] }, proxyParent, {}))).toContain("as-one-of-the-few-with-access");
    });
});

describe("orders by earlier answers (never a lock)", () => {
    it("puts the buyer's household of the relationship first (A7)", () => {
        expect(ids(profileOptionsShown(question("a7"), {}, proxyParent, {})).slice(0, 2)).toEqual(["family", "single-parent"]);
        expect(ids(profileOptionsShown(question("a7"), {}, dualPartner, {})).slice(0, 2)).toEqual(["partner", "family"]);
        expect(ids(profileOptionsShown(question("a7"), {}, direct, {}))[0]).toBe("alone");
        expect(profileOptionsShown(question("a7"), {}, proxyParent, {})).toHaveLength(question("a7").options.length);
    });

    it("puts the worries the values ticked in B1 point to first, the highest rated first (B1 → E3)", () => {
        const answers = { b1: ["lower-price", "good-support", "speed"], "b1-rating": ["good-support:5", "lower-price:3"] };
        expect(ids(profileOptionsShown(question("e3"), {}, direct, answers)).slice(0, 2)).toEqual(["support-after-they-buy", "the-price-or-their-budget"]);
    });

    it("orders how they decide to buy by what makes them go shopping (Box 4, 5 → 6)", () => {
        const path = SEGMENT_QUESTIONS.find(entry => entry.id === "path")!;
        expect(segmentOptions(path, { trigger: ["boredom"] }, direct)[0].id).toBe("impulse");
        expect(ids(segmentOptions(path, { trigger: ["need"] }, direct)).slice(0, 2)).toEqual(["urgent", "researcher"]);
        expect(segmentOptions(path, {}, direct)[0].id).toBe("impulse");
        expect(segmentOptions(path, { trigger: ["need"] }, direct)).toHaveLength(path.options.length);
    });
});

describe("starts from earlier answers (a saved answer wins)", () => {
    it("starts how they get it from the Type and one sale, the clearest way only (O29)", () => {
        expect(offeringShown({}, { type: "Physical product" }).o29).toEqual(["delivered"]);
        expect(offeringShown({ o31: ["files"], o25: ["copy"] }, { type: "Digital product" }).o29).toEqual(["download"]);
        // (Access for a time is used online: kept, not asked.)
        expect(offeringShown({ o31: ["software"], o25: ["access"] }, { type: "Digital product" }).o29).toEqual(["online"]);
        expect(offeringShown({ o34: ["skill"], o25: ["session"] }, { type: "Service" }).o29).toBeUndefined();
        expect(offeringShown({ o29: ["pickup"] }, { type: "Physical product" }).o29).toEqual(["pickup"]);
    });

    it("keeps how long until they have it where the card can work it out (O15)", () => {
        expect(offeringShown({}, { type: "Digital product" }).o15).toEqual(["now"]);
        // (Made before the order and sent by you, in one country: at once.)
        expect(offeringShown({ o27: ["before"], o29: ["delivered"] }, { type: "Physical product" }).o15).toEqual(["now"]);
        // (Made after the order: asked.)
        expect(offeringShown({ o27: ["after"], o29: ["delivered"], o15: ["weeks"] }, { type: "Physical product" }).o15).toEqual(["weeks"]);
        // (A session is theirs at once.)
        expect(offeringShown({ o34: ["skill"], o25: ["session"] }, { type: "Service" }).o15).toEqual(["now"]);
    });

    it("starts how often they buy from one sale (O25 → O28), and when they pay from it (O25 → O30)", () => {
        expect(offeringShown({}, { type: "Physical product" }).o28).toEqual(["once"]);
        expect(offeringShown({ o31: ["files"], o25: ["copy"] }, { type: "Digital product" }).o28).toEqual(["once"]);
        expect(offeringShown({ o31: ["software"], o25: ["access"] }, { type: "Digital product" }).o28).toEqual(["subscription"]);
        // (A project starts with a deposit; a retainer is paid each month before: kept.)
        expect(offeringShown({ o34: ["work"], o25: ["project"] }, { type: "Service" }).o30).toEqual(["deposit"]);
        expect(offeringShown({ o34: ["task"], o25: ["retainer"] }, { type: "Service" })).toMatchObject({ o28: ["subscription"], o30: ["before"] });
        expect(offeringShown({ o28: ["once"], o30: ["before"] }, { type: "Physical product" }).o30).toEqual(["before"]);
    });

    it("shows no answer to what comes with it (O17): the question retired on 2026-12-17", () => {
        expect(offeringShown({ o17: ["updates"] }, { type: "Service", stage: "grow" }).o17).toBeUndefined();
    });

    it("starts the help before buying from how they compare options, only where nothing else starts it (D1 → D2)", () => {
        expect(profileShown({ d1: ["a-demo-trial-or-sample"] }, {}, direct).d2).toEqual(["formal"]);
        expect(profileShown({ d1: ["a-quote-or-proposal"] }, {}, direct).d2).toEqual(["formal"]);
        expect(profileShown({ d1: ["a-meeting-or-call"] }, {}, direct).d2).toEqual(["person"]);
        // The Segment's online comfort starts it first; a saved D2 wins.
        expect(profileShown({ d1: ["a-meeting-or-call"] }, { comfort: ["5"] }, direct).d2).toEqual(["alone"]);
        expect(profileShown({ d1: ["a-demo-trial-or-sample"], d2: ["little"] }, {}, direct).d2).toEqual(["little"]);
    });

    it("starts who decides to buy from the kind and size of organisation (Box 3, 1 and 2 → Box 4, 9)", () => {
        const orgtype = SEGMENT_QUESTIONS.find(entry => entry.id === "orgtype")!;
        const size = SEGMENT_QUESTIONS.find(entry => entry.id === "size")!;
        // (A start worked out each time, following its source until answered: B4, owner, 2026-11-17 08:38.)
        const decides = (saved: Record<string, string[]>) => ({ ...saved, ...segmentAnswerStarts(saved, saved) }).authorise;
        expect(decides(segmentChoose(orgtype, {}, ["public"]))).toEqual(["procurement"]);
        expect(decides(segmentChoose(size, { orgtype: ["private"] }, ["large"]))).toEqual(["procurement"]);
        expect(decides(segmentChoose(size, { orgtype: ["private"] }, ["micro"]))).toEqual(["solo"]);
        expect(decides(segmentChoose(orgtype, {}, ["self"]))).toEqual(["solo"]);
        // (Micro, then Large: Formal procurement now, where the old saved copy kept One person decides.)
        expect(decides({ orgtype: ["private"], size: ["large"] })).toEqual(["procurement"]);
        expect(segmentChoose(size, { orgtype: ["private"] }, ["medium"]).authorise).toBeUndefined();
        expect(segmentChoose(size, { orgtype: ["private"], authorise: ["champions"] }, ["large"]).authorise).toEqual(["champions"]);
        expect(business.frame).toBe("business");
    });
});
