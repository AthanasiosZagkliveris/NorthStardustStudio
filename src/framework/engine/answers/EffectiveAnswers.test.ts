import { describe, expect, it } from "vitest";
import { sameTask } from "./sameTask";
import { asBusinessFoundationValue } from "./AnswerBusinessFoundation";
import { effectiveOfferingAnswers, effectiveProfileAnswers, effectiveSegmentAnswers, noPhysicalOffering, offeringIsPhysical, offeringIsSentGoods, offeringStarts, offeringStartsById, segmentForms, segmentTrials, withFieldSet } from "./EffectiveAnswers";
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
    it("starts O2 from the stage and O4 from the Differentiation, and an answer to O1 freezes neither", () => {
        const segment = segmentWith("3", { o1: ["physical"] });
        const offering = segment.offerings[0];
        expect(effectiveOfferingAnswers(offering, segment, people)).toMatchObject({ o2: ["building"], o6: ["shipped"] });
        const grown = effectiveOfferingAnswers(offering, segment, { ...people, stage: "grow", differentiation: ["premium"] });
        expect(grown.o2).toEqual(["now"]);
        expect(grown.o4).not.toEqual(effectiveOfferingAnswers(offering, segment, people).o4);
        // O6 follows O1 while O6 is not set.
        const digital = segmentWith("3", { o1: ["digital"] });
        expect(effectiveOfferingAnswers(digital.offerings[0], digital, people).o6).toEqual(["auto"]);
    });
});

describe("O4 keeps the order ticked (Questions 16, O4: the first ticked is the main benefit)", () => {
    it("keeps the ticks already there in their place and puts a new one last", () => {
        expect(offeringChoose("o4", ["quality-and-results"], ["speed", "quality-and-results"])).toEqual(["quality-and-results", "speed"]);
        expect(offeringChoose("o4", ["quality-and-results", "speed"], ["speed"])).toEqual(["speed"]);
        // Another question keeps the list's order.
        expect(offeringChoose("o14", ["packages"], ["range", "packages"])).toEqual(["range", "packages"]);
    });
});

describe("the readers read the answers as the card shows them", () => {
    it("raises a starting worry the Offerings leave open, before it is ever saved", () => {
        const segment = segmentWith("1", { o1: ["physical"] });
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
        // (A saved answer over the stage's limit goes back to empty, as on Positioning.)
        expect(segmentSettle({ differentiation: ["cost", "premium"] }, segmentContextFor({ ...proxy, stage: "plan" }, false))).toEqual({ differentiation: [] });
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
describe("the later pages' starts follow the Offering's O3, O3b, O10 and O15", () => {
    const offeringWith = (questions: Record<string, string[]>, category = "Service") => {
        const segment = asBusinessFoundationValue({ segments: [{ id: "s", name: "Firms", offerings: [{ id: "o", name: "Audit", category, questions }] }] }).segments[0];
        return offeringStarts(segment.offerings[0], segment, undefined);
    };

    it("maps every O3 term to Customers Buy, Delivered and Charged", () => {
        const cases: [string, boolean, "unit" | "monthly", string][] = [
            ["once", false, "unit", "per-sale"], ["session", false, "unit", "per-sale"], ["rent", false, "unit", "per-sale"], ["commission", false, "unit", "per-sale"],
            ["project", false, "unit", "per-project"],
            ["subscription", true, "monthly", "monthly"], ["retainer", true, "monthly", "monthly"], ["payg", true, "monthly", "monthly"], ["licence", true, "monthly", "annually"]
        ];
        for (const [terms, recurring, deliveryMode, charged] of cases) {
            expect(offeringWith({ o3: [terms] }), terms).toMatchObject({ recurring, deliveryMode, charged });
        }
        // Free to them, or no answer, starts nothing.
        expect(offeringWith({ o3: ["free"] })).toEqual({});
        expect(offeringWith({})).toEqual({});
        // A saved membership is a subscription (merged 2026-11-08).
        expect(offeringWith({ o3: ["membership"] })).toMatchObject({ recurring: true, charged: "monthly" });
    });

    it("maps O3b to the Payment Timing: instalments are Milestones on a charge paid once, and no start on a monthly one", () => {
        expect(offeringWith({ o3: ["project"], o3t: ["before"] }).paymentTiming).toBe("upfront");
        expect(offeringWith({ o3: ["project"], o3t: ["deposit"] }).paymentTiming).toBe("split");
        expect(offeringWith({ o3: ["project"], o3t: ["after"] }).paymentTiming).toBe("completion");
        // (Invoice terms only where the Segment takes invoices: a business Segment that ticks Invoice or purchase order; 2026-12-14.)
        const invoiced = asBusinessFoundationValue({ segments: [{ id: "s", name: "Firms", questions: { pay: ["invoicepo"] }, offerings: [{ id: "o", name: "Audit", category: "Service", questions: { o3: ["project"], o3t: ["invoice"] } }] }] }).segments[0];
        expect(offeringStarts(invoiced.offerings[0], invoiced, { ...people, relationships: ["b2b"] }).paymentTiming).toBe("completion");
        expect(offeringWith({ o3: ["project"], o3t: ["invoice"] }).paymentTiming).toBeUndefined();
        expect(offeringWith({ o3: ["project"], o3t: ["monthly"] }).paymentTiming).toBe("milestone");
        expect(offeringWith({ o3: ["retainer"], o3t: ["monthly"] }).paymentTiming).toBeUndefined();
    });

    it("starts Calendar Time from O15's band for an Offering delivered per unit only, and Constraints from O10's words", () => {
        expect(offeringWith({ o3: ["project"], o15: ["week"] }).duration).toBe("1");
        expect(offeringWith({ o3: ["project"], o15: ["weeks"] }).duration).toBe("4");
        expect(offeringWith({ o3: ["project"], o15: ["months"] }).duration).toBe("13");
        expect(offeringWith({ o3: ["project"], o15: ["now"] }).duration).toBeUndefined();
        expect(offeringWith({ o3: ["project"], o15: ["longer"] }).duration).toBeUndefined();
        expect(offeringWith({ o3: ["retainer"], o15: ["weeks"] }).duration).toBeUndefined();
    });

    it("finds an Offering by its id in any Segment, and gives nothing for an id not on Page 1", () => {
        const segments = asBusinessFoundationValue({ segments: [{ id: "a", name: "A", offerings: [] }, { id: "b", name: "B", offerings: [{ id: "o2", name: "Care", category: "Service", questions: { o3: ["retainer"] } }] }] }).segments;
        expect(offeringStartsById(segments, "o2").recurring).toBe(true);
        expect(offeringStartsById(segments, "gone")).toEqual({});
    });
});

describe("an Offering without a physical item (Questions 2, 11.7)", () => {
    const segmentOf = (offerings: { category: string; o1?: string }[]) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Firms", offerings: offerings.map((entry, at) => ({ id: "o" + at, name: "O" + at, category: entry.category, questions: entry.o1 ? { o1: [entry.o1] } : {} })) }]
    }).segments;

    it("is a Service, or a form with no physical item; an Offering with no Type or form may have one", () => {
        const [segment] = segmentOf([{ category: "Service" }, { category: "Product", o1: "digital" }, { category: "Product", o1: "physical" }, { category: "Product" }, { category: "" }, { category: "Hybrid", o1: "project" }]);
        expect(segment.offerings.map(offering => offeringIsPhysical(offering, segment))).toEqual([false, false, true, true, true, false]);
    });

    it("hides the physical groups only when every Offering is without one, and not when there are no Offerings", () => {
        expect(noPhysicalOffering(segmentOf([{ category: "Service" }, { category: "Product", o1: "app" }]))).toBe(true);
        expect(noPhysicalOffering(segmentOf([{ category: "Service" }, { category: "Product", o1: "physical" }]))).toBe(false);
        expect(noPhysicalOffering(segmentOf([]))).toBe(false);
    });
});

describe("1.5: lists filtered by O1 show everything until every Offering has its form", () => {
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}, profile: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: profile }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("filters by the forms only once each Offering has one", () => {
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "" }]))).toEqual([]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "Service" }]))).toEqual(["physical", "service"]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Physical product" }, { id: "b", category: "Service", questions: { o1: ["classes"] } }]))).toEqual(["physical", "classes"]);
        expect(segmentForms(segmentOf([{ id: "a", category: "Product", questions: { o1: ["physical"] } }]))).toEqual(["physical"]);
    });
});

describe("a start unticked to none stays none (owner, 2026-11-18: starts follow their source until edited)", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}, profile: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: profile }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];
    const question = (id: string) => SEGMENT_QUESTIONS.find(entry => entry.id === id)!;

    const reload = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
    it("keeps the Segment's How they pay and Who decides empty, through a reload and a change of their source", async () => {
        const { segmentChoose, segmentSettleSaved } = await import("../choices/SegmentQuestions");
        const context = { frame: "business" as const, lifeStages: [], scales: [], relations: [], userStages: [], stage: "manage", endsUser: false };
        let saved = segmentSettleSaved(segmentChoose(question("pay"), { orgtype: ["public"] }, []), context as never);
        expect(saved.pay).toEqual([]);
        saved = asBusinessFoundationValue(reload({ segments: [{ id: "s", name: "S", questions: saved, profiles: [], offerings: [] }] })).segments[0].questions;
        expect(saved.pay).toEqual([]);
        // (The source changes -- a manager signs off --: still none.)
        saved = segmentSettleSaved(segmentChoose(question("authorise"), saved, []), context as never);
        expect(segmentAnswerStarts(saved, { ...saved, size: ["large"] }).pay).toBeUndefined();
        expect(segmentAnswerStarts(saved, { ...saved, size: ["large"] }).authorise).toBeUndefined();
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
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("takes the sending weeks off O15's upper end, a week at least", () => {
        const segment = segmentOf([
            { id: "kit", category: "Product", questions: { o1: ["physical"], o6: ["shipped"], o15: ["weeks"], o20: ["courier"] } },
            { id: "cushion", category: "Product", questions: { o1: ["physical"], o6: ["shipped"], o15: ["week"], o20: ["courier"] } }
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
        expect(segmentTrials(segmentOf([{ id: "x", category: "Product", questions: { o1: ["physical"] } }]))).toEqual(["sample", "catalogue"]);
    });
});

describe("3.4, 3.7, 3.9: O3, O15 and O20 start from the answers above them", () => {
    it("starts O20 with one way from the Segment's reach", () => {
        expect(offeringShown({ o1: ["physical"], o6: ["shipped"] }, { type: "Product", reach: ["country"] }).o20).toEqual(["postal"]);
        expect(offeringShown({ o1: ["physical"], o6: ["shipped"] }, { type: "Product", reach: ["countries"] }).o20).toEqual(["courier"]);
        expect(offeringShown({ o1: ["physical"], o6: ["shipped"], o20: [] }, { type: "Product", reach: ["country"] }).o20).toBeUndefined();
    });
    it("starts O15 from how they receive it", () => {
        expect(offeringShown({ o1: ["digital"], o6: ["auto"] }, { type: "Product" }).o15).toEqual(["now"]);
        expect(offeringShown({ o1: ["physical"], o6: ["shipped"] }, { type: "Product", reach: ["countries"] }).o15).toEqual(["weeks"]);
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


/* Questions 4, section 18 (owner, 2026-12-19): goods sent to the customer can come back, and Expected Sales warns so. */
describe("goods sent to the customer", () => {
    const sent = (category: string, questions: Record<string, string[]>) => offeringIsSentGoods(asBusinessFoundationValue({
        segments: [{ id: "s", name: "Buyers", questions: {}, profiles: [], offerings: [{ id: "o", name: "Thing", category, questions }] }]
    }).segments, "o");
    it("a physical product posted, shipped or sent by courier or a fulfilment service; never a service, nor goods collected or bought in person", () => {
        expect(sent("Physical product", { o6: ["shipped"] })).toBe(true);
        expect(sent("Physical product", { o20: ["fulfilment"] })).toBe(true);
        expect(sent("Physical product", { o6: ["collect"] })).toBe(false);
        expect(sent("Service", { o6: ["shipped"] })).toBe(false);
        const segments = businessFoundationSegments(lumen.systems["3"].responses.find(response => response.sectionNumber === 1)!.value);
        expect(segments.flatMap(segment => segment.offerings).filter(offering => offeringIsSentGoods(segments, offering.id)).map(offering => offering.name)).toEqual(["Handwoven Throws"]);
    });
});
