import { describe, expect, it } from "vitest";
import { sameTask } from "./sameTask";
import { asBusinessFoundationValue } from "./AnswerBusinessFoundation";
import { effectiveOfferingAnswers, effectiveProfileAnswers, effectiveSegmentAnswers, noPhysicalOffering, offeringIsPhysical, offeringStarts, offeringStartsById, segmentForms, segmentTrials, withFieldSet } from "./EffectiveAnswers";
import { SEGMENT_QUESTIONS, segmentAnswerLines, segmentAnswerStarts, segmentQuestionsOf, segmentSettle } from "../choices/SegmentQuestions";
import { segmentContextFor, settledSegmentAnswers, type SegmentIdentity } from "../SegmentContext";
import { offeringChoose, offeringShown, valuePropositionOpenItems } from "../choices/OfferingQuestions";
import { competitorReviewStarts } from "../choices/CompetitorQuestions";
import { businessFoundationSegments } from "./AnswerUtils.ts";
import lumen from "../../../data/examples/lumen-and-loom-studio.json";

/* Starting values follow their source answers until the user sets that field (Questions 13 and 16; owner, 2026-11-08: "App follows the docs"). */

const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "plan", differentiation: ["cost"] };

const segmentWith = (income: string, offeringQuestions: Record<string, string[]> = {}, profileQuestions: Record<string, string[]> = {}) => asBusinessFoundationValue({
    segments: [{
        id: "s", name: "Busy parents", questions: { income: [income] },
        profiles: [{ id: "p", name: "A", questions: profileQuestions }],
        offerings: [{ id: "o", name: "Quick Book", category: "Product", questions: offeringQuestions }]
    }]
}).segments[0];

describe("a field set saves that field only", () => {
    it("takes the field, its ratings and its Other from the answers shown, and nothing else", () => {
        const shown = { e3: ["the-price-or-their-budget"], d1: ["reviews-and-recommendations-online"], "d1-rating": ["x:3"], a7: ["alone"] };
        expect(withFieldSet({ a7: ["alone"] }, shown, "d1")).toEqual({ a7: ["alone"], d1: ["reviews-and-recommendations-online"], "d1-rating": ["x:3"] });
        // A field cleared by the user stays cleared (saved empty), so its start does not come back.
        expect(withFieldSet({}, { e3: [] }, "e3")).toEqual({ e3: [] });
    });
});

describe("the Profile's starts follow the Segment until the field is set", () => {
    it("starts the worry about price from a low household income, and follows a change of income while E3 is not set", () => {
        const low = segmentWith("1");
        expect(effectiveProfileAnswers(low.profiles[0], low, people).e3).toEqual(["the-price-or-their-budget"]);
        // Another field set does not freeze E3: the income changes, the start goes.
        const setOther = segmentWith("4", {}, { a7: ["alone"] });
        expect(effectiveProfileAnswers(setOther.profiles[0], setOther, people).e3).toBeUndefined();
        // E3 set by the user is kept whatever the income.
        const setE3 = segmentWith("4", {}, { e3: ["the-price-or-their-budget"] });
        expect(effectiveProfileAnswers(setE3.profiles[0], setE3, people).e3).toEqual(["the-price-or-their-budget"]);
    });
});

describe("the Offering's starts follow their sources until the field is set", () => {
    it("starts O4 from the Differentiation, and an answer to what one sale is (O25) freezes nothing", () => {
        const segment = segmentWith("3", { o25: ["item"] });
        const offering = segment.offerings[0];
        const grown = effectiveOfferingAnswers(offering, segment, { ...people, stage: "grow", differentiation: ["premium"] });
        expect(grown.o4).not.toEqual(effectiveOfferingAnswers(offering, segment, people).o4);
        // (A Physical product is sold one item at a time until O25 is set: its start.)
        expect(effectiveOfferingAnswers({ ...offering, questions: {} }, segment, people).o25).toEqual(["item"]);
    });
});

describe("O4 keeps the order ticked (Questions 16, O4: the first ticked is the main benefit)", () => {
    it("keeps the ticks already there in their place and puts a new one last", () => {
        expect(offeringChoose("o4", ["quality-and-results"], ["speed", "quality-and-results"])).toEqual(["quality-and-results", "speed"]);
        expect(offeringChoose("o4", ["quality-and-results", "speed"], ["speed"])).toEqual(["speed"]);
        // Another question keeps the list's order.
        expect(offeringChoose("o29", ["pickup"], ["delivered", "pickup"])).toEqual(["delivered", "pickup"]);
    });
});

describe("the readers read the answers as the card shows them", () => {
    it("raises a starting worry the Offerings leave open, before it is ever saved", () => {
        const segment = segmentWith("1", { o25: ["item"] });
        const offerings = segment.offerings.map(offering => effectiveOfferingAnswers(offering, segment, people));
        const profiles = segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, people));
        expect(valuePropositionOpenItems(segment, offerings, profiles).some(item => item.kind === "Worry left open")).toBe(true);
        expect(valuePropositionOpenItems(segment, offerings).some(item => item.kind === "Worry left open")).toBe(false);
    });
});

/* Positioning's questions 8 to 10 moved to the Foundation cards (owner, 2026-11-08, "Move all three"): the old Positioning answer is the start of the new place; a value saved there wins. */
describe("the Differentiation and the end user's outcome start from the Positioning answer saved before, per Segment", () => {
    const proxy: SegmentIdentity = {
        relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:proxy"], endUser: ["rel:parent", "age:minor"], stage: "manage",
        differentiation: ["cost", "premium"], outcome: ["time"], outcomeUser: ["safety"]
    };
    const withQuestions = (questions: Record<string, string[]>) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Parents", questions, profiles: [{ id: "p", name: "A" }], offerings: [{ id: "o", name: "Kit", category: "Product" }] }]
    }).segments[0];

    it("starts each Segment's Differentiation (K14) and its end user's outcome (End user, 9) from the old answers, within the stage's limit", () => {
        expect(effectiveSegmentAnswers(withQuestions({}), proxy)).toMatchObject({ differentiation: ["cost", "premium"], "u-outcome": ["safety"] });
        // (Planning allows one: the start keeps the first.)
        expect(effectiveSegmentAnswers(withQuestions({}), { ...proxy, stage: "plan" })).toMatchObject({ differentiation: ["cost"], "u-outcome": ["safety"] });
    });

    it("lets a value saved in the new place win, even one cleared", () => {
        expect(effectiveSegmentAnswers(withQuestions({ differentiation: ["personal"], "u-outcome": ["learning"] }), proxy)).toMatchObject({ differentiation: ["personal"], "u-outcome": ["learning"] });
        // (Cleared: saved as an empty list, read back as one, and the old answer does not come back.)
        const cleared = withQuestions({ differentiation: [] });
        expect(cleared.questions.differentiation).toEqual([]);
        expect(effectiveSegmentAnswers(cleared, proxy).differentiation).toEqual([]);
        expect(segmentSettle({ differentiation: [] }, segmentContextFor(proxy, false))).toEqual({ differentiation: [] });
        // (A saved answer over the stage's limit stays and the Review lists it, as on Positioning: Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2.)
        expect(segmentSettle({ differentiation: ["cost", "premium"] }, segmentContextFor({ ...proxy, stage: "plan" }, false))).toEqual({ differentiation: ["cost", "premium"] });
    });

    it("asks the end user's outcome only where the Segment has an end user", () => {
        const direct: SegmentIdentity = { ...proxy, buyerCategory: ["b2c:direct"], endUser: [] };
        expect(effectiveSegmentAnswers(withQuestions({}), direct)["u-outcome"]).toBeUndefined();
        expect(effectiveSegmentAnswers(withQuestions({}), direct).differentiation).toEqual(["cost", "premium"]);
        expect(segmentQuestionsOf("user", {}, segmentContextFor(direct, false)).map(question => question.id)).not.toContain("u-outcome");
        // (Not shown on the Segment since it moved on to the Profile's end-user part, E4 (owner, 2026-11-08); kept and settled there as its start.)
        expect(segmentQuestionsOf("user", {}, segmentContextFor(proxy, false)).map(question => question.id)).not.toContain("u-outcome");
        expect(segmentSettle({ "u-outcome": ["safety"] }, segmentContextFor(proxy, false))).toEqual({ "u-outcome": ["safety"] });
        // (A saved one goes once the Segment has no end user.)
        expect(segmentSettle({ "u-outcome": ["safety"] }, segmentContextFor(direct, false))).toEqual({});
    });

    it("starts O4 from the Segment's own Differentiation (the old one where none is saved), then from the buyer's outcome saved before", () => {
        const unsaved = withQuestions({});
        expect(effectiveOfferingAnswers(unsaved.offerings[0], unsaved, proxy).o4).toEqual(["lower-price", "quality-and-results", "shared-values-or-identity"]);
        const own = withQuestions({ differentiation: ["personal"] });
        expect(effectiveOfferingAnswers(own.offerings[0], own, proxy).o4).toEqual(["a-service-made-for-them", "good-support", "speed"]);
        const none = withQuestions({ differentiation: [] });
        expect(effectiveOfferingAnswers(none.offerings[0], none, proxy).o4).toEqual(["speed", "ease-and-convenience"]);
    });

    it("gives the documents and the exports the Segment's answers with the starts (settledSegmentAnswers), worded under the Segment", () => {
        const organisation = { customerType: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:proxy"], endUser: ["rel:parent", "age:minor"], differentiation: ["cost"], outcomeUser: ["safety"] };
        const lines = segmentAnswerLines(settledSegmentAnswers(withQuestions({}), organisation));
        expect(lines).toContainEqual({ label: "Differentiation", value: "Cost-driven" });
        // (The end user's outcome is printed with the Profile's end-user part, E4, no longer with the Segment.)
        expect(lines.some(line => line.label === "Outcome for the end user")).toBe(false);
        expect(segmentAnswerLines(settledSegmentAnswers(withQuestions({ differentiation: ["ecosystem"] }), organisation))).toContainEqual({ label: "Differentiation", value: "Ecosystem & Integration" });
    });
});

/* What the later pages start from (specifications/03-business-system/README.md, "What each later page reads from Page 1"; phase 5f, 2026-11-09). */
describe("the later pages' starts follow the Offering's O25, O28, O30 and O15 (the Offering cards plan, 2026-12-22)", () => {
    const offeringWith = (questions: Record<string, string[]>, category = "Service") => {
        const segment = asBusinessFoundationValue({ segments: [{ id: "s", name: "Firms", offerings: [{ id: "o", name: "Audit", category, questions }] }] }).segments[0];
        return offeringStarts(segment.offerings[0], segment, undefined);
    };

    it("maps one sale (O25) and how often they buy (O28, O28f) to Customers Buy, Delivered and Charged", () => {
        expect(offeringWith({ o34: ["work"], o25: ["session"], o28: ["once"] })).toMatchObject({ recurring: false, deliveryMode: "unit", charged: "per-sale" });
        expect(offeringWith({ o34: ["work"], o25: ["project"], o28: ["once"] })).toMatchObject({ recurring: false, deliveryMode: "unit", charged: "per-project" });
        // (A retainer renews each month: kept, not asked.)
        expect(offeringWith({ o34: ["task"], o25: ["retainer"] })).toMatchObject({ recurring: true, deliveryMode: "monthly", charged: "monthly" });
        expect(offeringWith({ o34: ["work"], o25: ["session"], o28: ["subscription"], o28f: ["week"] })).toMatchObject({ recurring: true, charged: "weekly" });
        expect(offeringWith({ o31: ["software"], o25: ["access"], o28: ["subscription"], o28f: ["year"] }, "Digital product")).toMatchObject({ recurring: true, charged: "annually" });
        // (A Physical product's quarterly box: Charged Quarterly.)
        expect(offeringWith({ o25: ["pack"], o28: ["subscription"], o28f: ["quarter"] }, "Physical product")).toMatchObject({ recurring: true, charged: "quarterly" });
        // (No Type: nothing starts.)
        expect(offeringWith({}, "")).toEqual({});
    });

    it("maps when they pay (O30) to the Payment Timing: in stages is Milestones on a charge paid once, and no start on a recurring one", () => {
        const project = { o34: ["work"], o25: ["project"], o28: ["once"] };
        expect(offeringWith({ ...project, o30: ["before"] }).paymentTiming).toBe("upfront");
        expect(offeringWith({ ...project, o30: ["deposit"] }).paymentTiming).toBe("split");
        expect(offeringWith({ ...project, o30: ["after"] }).paymentTiming).toBe("completion");
        expect(offeringWith({ ...project, o30: ["stages"] }).paymentTiming).toBe("milestone");
        // (Invoice terms only where you take invoices: a business Segment's Offering that ticks Invoice or purchase order (O38; 2026-12-14, on the Offering 2026-12-23).)
        const invoiced = asBusinessFoundationValue({ segments: [{ id: "s", name: "Firms", questions: {}, offerings: [{ id: "o", name: "Audit", category: "Service", questions: { ...project, o38: ["invoicepo"], o30: ["invoice"] } }] }] }).segments[0];
        expect(offeringStarts(invoiced.offerings[0], invoiced, { ...people, relationships: ["b2b"] })).toMatchObject({ paymentTiming: "completion", paymentDelay: "1" });
        // (Elsewhere a saved invoice is not offered: the card's start shows in its place.)
        expect(offeringWith({ ...project, o30: ["invoice"] }).paymentDelay).toBeUndefined();
        // (A retainer is paid before each month: kept.)
        expect(offeringWith({ o34: ["task"], o25: ["retainer"] }).paymentTiming).toBe("upfront");
    });

    it("starts Calendar Time from O15's band for an Offering delivered per unit only", () => {
        const project = { o34: ["work"], o25: ["project"], o28: ["once"] };
        expect(offeringWith({ ...project, o15: ["week"] }).duration).toBe("1");
        expect(offeringWith({ ...project, o15: ["weeks"] }).duration).toBe("4");
        expect(offeringWith({ ...project, o15: ["months"] }).duration).toBe("13");
        expect(offeringWith({ ...project, o15: ["now"] }).duration).toBeUndefined();
        expect(offeringWith({ ...project, o15: ["longer"] }).duration).toBeUndefined();
        expect(offeringWith({ o34: ["task"], o25: ["retainer"], o15: ["weeks"] }).duration).toBeUndefined();
    });

    it("finds an Offering by its id in any Segment, and gives nothing for an id not on Page 1", () => {
        const segments = asBusinessFoundationValue({ segments: [{ id: "a", name: "A", offerings: [] }, { id: "b", name: "B", offerings: [{ id: "o2", name: "Care", category: "Service", questions: { o34: ["task"], o25: ["retainer"] } }] }] }).segments;
        expect(offeringStartsById(segments, "o2").recurring).toBe(true);
        expect(offeringStartsById(segments, "gone")).toEqual({});
    });

    it("reads an answer saved before under O3 and O3t as today's (offeringTypeRead)", () => {
        expect(offeringWith({ o3: ["retainer"], o3t: ["monthly"] })).toMatchObject({ recurring: true, charged: "monthly", paymentTiming: "upfront" });
        expect(offeringWith({ o3: ["project"], o3t: ["deposit"] })).toMatchObject({ charged: "per-project", paymentTiming: "split" });
    });
});

describe("an Offering without a physical item (Questions 2, 11.7)", () => {
    const segmentOf = (categories: string[]) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Firms", offerings: categories.map((category, at) => ({ id: "o" + at, name: "O" + at, category, questions: {} })) }]
    }).segments;

    it("is a Service or a Digital product; an Offering with no Type may have one", () => {
        const [segment] = segmentOf(["Service", "Digital product", "Physical product", ""]);
        expect(segment.offerings.map(offering => offeringIsPhysical(offering, segment))).toEqual([false, false, true, true]);
    });

    it("hides the physical groups only when every Offering is without one, and not when there are no Offerings", () => {
        expect(noPhysicalOffering(segmentOf(["Service", "Digital product"]))).toBe(true);
        expect(noPhysicalOffering(segmentOf(["Service", "Physical product"]))).toBe(false);
        expect(noPhysicalOffering(segmentOf([]))).toBe(false);
    });
});

describe("1.5: lists filtered by the Offerings' forms show everything until every Offering has its Type", () => {
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[]) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions: {}, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("filters by the forms only once each Offering has one; a class is a Service teaching a skill by the session or course", () => {
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "" }]))).toEqual([]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "Service" }]))).toEqual(["physical", "service"]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "Service", questions: { o34: ["skill"], o25: ["course"] } }]))).toEqual(["physical", "classes"]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Digital product" }]))).toEqual(["digital"]);
    });
});

describe("a start unticked to none stays none (owner, 2026-11-18: starts follow their source until edited)", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}, profile: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: profile }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];
    const question = (id: string) => SEGMENT_QUESTIONS.find(entry => entry.id === id)!;

    const reload = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
    it("keeps the Segment's Who decides, and an Offering's How do you take payments?, empty through a reload and a change of their source", async () => {
        const { segmentChoose, segmentSettleSaved } = await import("../choices/SegmentQuestions");
        const context = { frame: "business" as const, lifeStages: [], scales: [], relations: [], userStages: [], stage: "manage", endsUser: false };
        let saved = segmentSettleSaved(segmentChoose(question("authorise"), { orgtype: ["public"] }, []), context as never);
        saved = asBusinessFoundationValue(reload({ segments: [{ id: "s", name: "S", questions: saved, profiles: [], offerings: [] }] })).segments[0].questions;
        expect(saved.authorise).toEqual([]);
        expect(segmentAnswerStarts(saved, { ...saved, size: ["large"] }).authorise).toBeUndefined();
        // (O38 unticked to none on the Offering (moved from the Segment, 2026-12-23): none still, where they buy online and procurement decides.)
        const segment = asBusinessFoundationValue(reload({ segments: [{ id: "s", name: "S", questions: { setting: ["online"], authorise: ["procurement"] }, profiles: [], offerings: [{ id: "a", name: "Audit", category: "Service", questions: { o38: [] } }] }] })).segments[0];
        expect(segment.offerings[0].questions?.o38).toEqual([]);
        expect(effectiveOfferingAnswers(segment.offerings[0], segment, { ...people, relationships: ["b2b"] }).o38 ?? []).toEqual([]);
    });
    it("keeps a Profile's D1 and D3, and an Offering's O20, empty through a reload and a change of their source", () => {
        const segment = segmentOf([{ id: "rug", category: "Product", questions: { o1: ["physical"], o6: ["shipped"], o20: [] } }], { discover: ["samples", "media"], trigger: ["seasonal"], reach: ["country"] }, { d1: [], d3: [] });
        const again = asBusinessFoundationValue(reload({ segments: [segment] })).segments[0];
        const shown = effectiveProfileAnswers(again.profiles[0], again, people);
        expect(shown.d1).toEqual([]);
        expect(shown.d3).toEqual([]);
        expect(again.offerings[0].questions?.o20).toEqual([]);
        expect(offeringShown(again.offerings[0].questions ?? {}, { type: "Product", reach: ["countries"] }).o20 ?? []).toEqual([]);
    });
    it("keeps K6 empty once its starts are unticked, through the settle and a change of K5", async () => {
        const { competitorSettle } = await import("../choices/CompetitorQuestions");
        const settled = competitorSettle(reload({ k5: ["marketplace"], k6: [] }), "direct");
        expect(settled.k6).toEqual([]);
        expect(competitorReviewStarts({ ...settled, "k5-sub": ["social-media:facebook"] })).toEqual([]);
    });
    it("keeps DV12 unticked to none on the saved card", async () => {
        const { asBusinessCapabilityValue } = await import("./AnswerUtils");
        const capability = asBusinessCapabilityValue(reload({ delivery: { rug: { holdUps: [], duration: "", effort: "" } } }));
        expect(capability.delivery.rug.holdUps).toEqual([]);
    });
});

describe("B1: Calendar Time starts from O15 less the sending", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[]) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions: {}, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("takes the sending weeks off O15's upper end, a week at least", () => {
        const made = { o25: ["item"], o26: ["make"], o26m: ["own"], o27: ["after"], o28: ["once"], o29: ["delivered"], o29d: ["address"], o20: ["courier"] };
        const segment = segmentOf([
            { id: "kit", category: "Physical product", questions: { ...made, o15: ["weeks"] } },
            { id: "cushion", category: "Physical product", questions: { ...made, o15: ["week"] } }
        ]);
        expect(offeringStartsById([segment], "kit", people).duration).toBe("3");
        expect(offeringStartsById([segment], "cushion", people).duration).toBe("1");
    });
});

describe("B2: every way to try it first while no Offering says what it is", () => {
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("gives no list of ways (so all show) until an Offering has a Type or a form", () => {
        expect(segmentTrials(segmentOf([]))).toBeUndefined();
        expect(segmentTrials(segmentOf([{ id: "x", category: "" }]))).toBeUndefined();
        // (A Service not ticked as a class or event: a demo or a taster; 2026-12-18, no groups.)
        expect(segmentTrials(segmentOf([{ id: "x", category: "Service" }]))).toEqual(["demo", "taster"]);
        expect(segmentTrials(segmentOf([{ id: "x", category: "Physical product" }]))).toEqual(["sample", "catalogue"]);
    });
});

describe("3.4, 3.7, 3.9: O15 and O20 start from the answers above them", () => {
    const sent = { o25: ["item"], o26: ["make"], o26m: ["own"], o27: ["before"], o29: ["delivered"], o29d: ["address"] };
    it("starts O20 with one way from the Segment's reach", () => {
        expect(offeringShown(sent, { type: "Physical product", reach: ["country"] }).o20).toEqual(["postal"]);
        expect(offeringShown(sent, { type: "Physical product", reach: ["countries"] }).o20).toEqual(["courier"]);
        expect(offeringShown({ ...sent, o20: [] }, { type: "Physical product", reach: ["country"] }).o20).toBeUndefined();
    });
    it("keeps O15 from how they get it: a download at once, a product made before the order and sent abroad in weeks", () => {
        expect(offeringShown({ o31: ["files"], o25: ["copy"], o29: ["download"] }, { type: "Digital product" }).o15).toEqual(["now"]);
        expect(offeringShown(sent, { type: "Physical product", reach: ["countries"] }).o15).toEqual(["weeks"]);
    });
});

/* A REVENUE STREAM'S PER, FROM THE OFFERING (owner, 2026-11-19 21:44 UTC+2: "Check which parts can be auto-filled by previous answers"). */
describe("a revenue stream's Per starts from the Offering's terms and form", () => {

    const segments = businessFoundationSegments((lumen as { systems: Record<string, { responses: { sectionNumber: number; value?: unknown }[] }> }).systems["3"].responses.find(response => response.sectionNumber === 1)!.value);
    const unitOf = (name: string) => {
        const offering = segments.flatMap(segment => segment.offerings).find(entry => entry.name === name)!;
        return offeringStartsById(segments, offering.id).unit;
    };

    it("says what one sale is, as Lumen's own streams say it", () => {
        expect(unitOf("Handwoven Throws")).toBe("Product");
        expect(unitOf("Needle Weaving Workshops")).toBe("Participant");
    });

});

describe("sameTask: one answer per draw", () => {

    it("answers the same objects with the first result until the work in hand ends, then works it out anew", async () => {
        let runs = 0;
        const read = sameTask((profile: { n: number }, segment: object, identity: object | undefined) => { runs++; return { value: profile.n, segment, identity }; });
        const profile = { n: 1 };
        const segment = {};
        const first = read(profile, segment, undefined);
        expect(read(profile, segment, undefined)).toBe(first);
        expect(read({ n: 1 }, segment, undefined)).not.toBe(first);
        expect(runs).toBe(2);
        profile.n = 2;
        await Promise.resolve();
        expect(read(profile, segment, undefined).value).toBe(2);
        expect(runs).toBe(3);
    });

});

