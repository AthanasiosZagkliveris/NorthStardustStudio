import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { OUTCOME_IDS } from "../PositioningIds";
import { OFFERING_BOX_QUESTIONS, OFFERING_QUESTIONS, draftOffered, highestRated, offeringAsks, offeringFormOf, offeringInfo, offeringInSessions, offeringKept, offeringOptions, offeringShown, offeringWho, valueMismatch, valuePropositionDraft, valuePropositionOpenItems, physicalSafetyKinds } from "./OfferingQuestions";
import { offeringTypeRead } from "../businessFoundation/offeringTypes";

const segment = asBusinessFoundationValue({
    segments: [{
        id: "s", name: "Busy parents",
        profiles: [
            { id: "p1", name: "A", questions: { b1: ["speed", "quality-and-results"], e1: ["learn-something-new", "win-customers-or-earn-more"], "e1-rating": ["learn-something-new:3", "win-customers-or-earn-more:5"], e2: ["it-takes-too-long"], "e2-rating": ["it-takes-too-long:4"], e3: ["the-price-or-their-budget", "whether-it-fits-their-needs"] }, needs: { functional: ["Book in one minute", "Pay by phone"], emotional: [""], social: [""] } }
        ],
        competitors: [{ id: "c", name: "Rival", type: "direct", questions: { "k8-rating": ["speed:2"] } }],
        offerings: [{ id: "o", name: "Quick Book", category: "Service", needsAddressed: ["Book in one minute"], questions: { o1: ["classes"], o4: ["speed", "a-service-made-for-them"], o8: ["the-price-or-their-budget"] } }]
    }]
}).segments[0];

describe("the Offering's questions (Questions 16; owner, 2026-11-07)", () => {
    it("asks each Type its own questions, and O8 only when a Profile has worries (the Offering cards plan, 2026-12-22)", () => {
        const asked = (type: string, answers: Record<string, string[]> = {}) => OFFERING_QUESTIONS.map(question => question.id).filter(id => offeringAsks(id, { type, worries: ["the-price-or-their-budget"] }, answers));
        // (How often they buy this kind of thing (O42) closes every list where nothing certain gives it: the proposal "Busy & quiet periods in the forecast", B7.)
        // (Made before the order and sent by you, in one country, a Physical product is theirs at once and paid before: both kept, not asked. How you take
        // payments (O38) is asked while the Segment says nothing of where they buy: OfferingPayments.test.ts.)
        expect(asked("Physical product")).toEqual(["o31", "o25", "o26", "o27", "o8", "o4", "o28", "o29", "o38", "o42"]);
        expect(asked("Physical product", { o27: ["after"] })).toEqual(["o31", "o25", "o26", "o27", "o8", "o4", "o28", "o29", "o15", "o38", "o30", "o42"]);
        // (Which? once the kind is chosen; Is it made for children? where the Which? leaves it open: Questions 16, O31, O32 and O36.)
        expect(asked("Physical product", { o31: ["home"], o32: ["soft"] }).slice(0, 3)).toEqual(["o31", "o32", "o36"]);
        expect(asked("Physical product", { o31: ["toys"], o32: ["toys"] }).slice(0, 3)).toEqual(["o31", "o32", "o25"]);
        expect(asked("Digital product")).toEqual(["o31", "o25", "o8", "o4", "o28", "o29", "o38", "o30", "o42"]);
        // (Which? and where it is used once its kind is chosen; a Digital product is theirs at once: How long is kept.)
        expect(asked("Digital product", { o31: ["software"] })).toEqual(["o31", "o32", "o33", "o25", "o8", "o4", "o28", "o29", "o38", "o30", "o42"]);
        expect(asked("Service")).toEqual(["o34", "o25", "o35", "o8", "o4", "o28", "o29", "o15", "o38", "o30", "o42"]);
        expect(asked("")).toEqual(["o8", "o4"]);
        expect(offeringAsks("o8", { type: "Service", worries: [] })).toBe(false);
    });
    it("starts O4 from the differentiation, never over an answer", () => {
        expect(offeringShown({}, { type: "Physical product", stage: "plan", differentiation: ["cost", "premium"] }).o4).toEqual(["lower-price", "quality-and-results", "shared-values-or-identity"]);
        expect(offeringShown({ o4: ["speed"] }, { type: "Physical product", stage: "grow", differentiation: ["cost"] }).o4).toEqual(["speed"]);
    });
    it("starts O4 from Performance & Innovation and Ecosystem & Integration through the nearest L1 options (Research 3, 5.2a; owner, 2026-11-08)", () => {
        expect(offeringShown({}, { type: "Physical product", differentiation: ["performance"] }).o4).toEqual(["quality-and-results", "expert-knowledge"]);
        expect(offeringShown({}, { type: "Physical product", differentiation: ["ecosystem"] }).o4).toEqual(["ease-and-convenience"]);
    });
    it("starts O4 from the buyer's outcome saved on Positioning before 2026-11-08 (O4 owns it now), through the crosswalk, after the differentiation's ticks (Research 3, 5.2a)", () => {
        // (Every outcome has its value in O4's list already: O4 needed no new option.)
        const values = offeringOptions("o4", { type: "Physical product" }).map(option => option.id);
        for (const outcome of OUTCOME_IDS) {
            const start = offeringShown({}, { type: "Physical product", outcome: [outcome] }).o4 ?? [];
            expect(start.length, outcome).toBeGreaterThan(0);
            expect(start.every(id => values.includes(id)), outcome).toBe(true);
        }
        expect(offeringShown({}, { type: "Physical product", outcome: ["savings"] }).o4).toEqual(["lower-price"]);
        expect(offeringShown({}, { type: "Physical product", outcome: ["assurance"] }).o4).toEqual(["safety-and-low-risk", "trust-and-reputation"]);
        // The differentiation's first, then the outcome's, three at most; a saved O4 wins.
        expect(offeringShown({}, { type: "Physical product", differentiation: ["cost"], outcome: ["time"] }).o4).toEqual(["lower-price", "speed", "ease-and-convenience"]);
        expect(offeringShown({}, { type: "Physical product", differentiation: ["premium"], outcome: ["prestige"] }).o4).toEqual(["quality-and-results", "shared-values-or-identity"]);
        expect(offeringShown({ o4: ["good-support"] }, { type: "Physical product", outcome: ["time"] }).o4).toEqual(["good-support"]);
    });
});

describe("the Value Proposition's draft and open items (Questions 15)", () => {
    it("writes the draft with the highest-rated goal and frustration, the form and the main benefit, and the clear opening", () => {
        const offering = segment.offerings[0];
        const answers = offeringShown(offering.questions ?? {}, { type: "Service", worries: ["the-price-or-their-budget", "whether-it-fits-their-needs"] });
        expect(draftOffered(segment)).toBe(true);
        expect(highestRated(segment.profiles.map(profile => profile.questions ?? {}), "e1")).toBe("win-customers-or-earn-more");
        expect(valuePropositionDraft(segment, offering, answers, { type: "Service" }))
            .toBe("For Busy parents who wait too long and want to grow their income, Quick Book is a class or course that offers speed.");
    });
    it("ends the draft with what the Offering stands out for: a value a Profile rates Essential that every Competitor is weak on (owner, 2026-11-09)", () => {
        const answers = offeringShown(segment.offerings[0].questions ?? {}, { type: "Service" });
        const draft = valuePropositionDraft(segment, segment.offerings[0], answers, { type: "Service" }, [{ ...segment.profiles[0].questions, "b1-rating": ["speed:5"] }]);
        expect(draft).toBe("For Busy parents who wait too long and want to grow their income, Quick Book is a class or course that offers speed, and it stands out for speed.");
        expect(draft).not.toMatch(/unlike/i);
    });
    it("lists what is open: values, needs by id, worries", () => {
        const answers = [offeringShown(segment.offerings[0].questions ?? {}, { type: "Service", worries: ["the-price-or-their-budget", "whether-it-fits-their-needs"] })];
        const kinds = valuePropositionOpenItems(segment, answers).map(item => item.kind + ": " + item.text);
        expect(kinds).toEqual([
            "Unmet value: Your Profiles care about Quality, and no Offering does it best.",
            "Unwanted benefit: Quick Book does Personalisation best, which no Profile ticks as what matters most.",
            "Unanswered need: \"Pay by phone\" is not addressed by any Offering.",
            "Worry left open: Your Profiles worry about Fit, and no Offering answers it."
        ]);
        expect(valueMismatch([{ b1: ["speed"] }], [{ name: "X", answers: { o4: ["speed"] } }])).toEqual({ unmet: [], unwanted: [] });
    });
    it("counts an unwanted benefit only from O4 ticks the user saved, not from its starting ticks (owner, 2026-11-08)", () => {
        const unsaved = { ...segment, offerings: [{ ...segment.offerings[0], questions: { o34: ["skill"], o25: ["session"] } }] };
        const started = [offeringShown(unsaved.offerings[0].questions, { type: "Service", differentiation: ["premium"] })];
        expect(started[0].o4).toEqual(["quality-and-results", "shared-values-or-identity"]);
        const items = valuePropositionOpenItems(unsaved, started);
        expect(items.map(item => item.kind)).not.toContain("Unwanted benefit");
        // (The starting ticks still count for the other open items: Quality is done best, so only Speed is unmet.)
        expect(items.filter(item => item.kind === "Unmet value").map(item => item.text)).toEqual(["Your Profiles care about Speed, and no Offering does it best."]);
        // A tick the user saved counts.
        const savedTicks = { ...segment, offerings: [{ ...segment.offerings[0], questions: { o34: ["skill"], o25: ["session"], o4: ["shared-values-or-identity"] } }] };
        expect(valuePropositionOpenItems(savedTicks, [offeringShown(savedTicks.offerings[0].questions, { type: "Service" })]).map(item => item.kind)).toContain("Unwanted benefit");
    });
});

describe("the Offering's boxes (the Offering cards plan, 2026-12-22)", () => {
    it("asks what it is in Function, O8 then O4 in Customer Benefit, what one sale is and who makes it in Content & Scope, and how they buy, get it and pay in Purchase & Delivery", () => {
        expect(OFFERING_BOX_QUESTIONS).toEqual({
            function: ["o31", "o32", "o36", "o37", "o33", "o34"],
            benefit: ["o8", "o4"],
            scope: ["o25", "o25m", "o26", "o26m", "o26a", "o27", "o35"],
            delivery: ["o28", "o28f", "o29", "o29d", "o26s", "o20", "o29p", "o29s", "o29w", "o22", "o21", "o15", "o40", "o39", "o38", "o30", "o41", "o42"]
        });
        // (THE ORDER PLAN, O1 TO O3 (2026-12-24): the card's questions in the boxes' order, so every question comes after each answer it reads.)
        const boxOf = (id: string) => ["function", "scope", "benefit", "delivery"].findIndex(box => OFFERING_BOX_QUESTIONS[box].includes(id as never));
        const boxes = OFFERING_QUESTIONS.map(question => boxOf(question.id));
        expect(boxes).toEqual([...boxes].sort((a, b) => a - b));
        expect(OFFERING_BOX_QUESTIONS.delivery.slice(3, 5)).toEqual(["o29d", "o26s"]);
        // (Every question sits in one box, once.)
        const boxed = Object.values(OFFERING_BOX_QUESTIONS).flat();
        expect(new Set(boxed).size).toBe(boxed.length);
        expect(OFFERING_QUESTIONS.map(question => question.id).every(id => boxed.includes(id))).toBe(true);
    });
    it("keeps the retired codes out of today's questions: codes are never reused", () => {
        const ids = OFFERING_QUESTIONS.map(question => question.id) as string[];
        for (const retired of ["o1", "o2", "o3", "o3t", "o6", "o7", "o10", "o13", "o14", "o16", "o17", "o18", "o23", "o24"]) {
            expect(ids, retired).not.toContain(retired);
        }
    });
});

describe("what one sale is (O25) and the follow-ups it opens", () => {
    it("offers each Type its own sales", () => {
        expect(offeringOptions("o25", { type: "Physical product" }).map(option => option.id)).toEqual(["item", "pack", "amount"]);
        expect(offeringOptions("o25", { type: "Digital product" }).map(option => option.id)).toEqual(["copy", "access", "seat", "credits"]);
        expect(offeringOptions("o25", { type: "Service" }).map(option => option.id)).toContain("project");
    });
    it("asks by what for an amount, who makes it for one made by another, and how often for a subscription", () => {
        expect(offeringAsks("o25m", { type: "Physical product" }, { o25: ["amount"] })).toBe(true);
        expect(offeringAsks("o25m", { type: "Physical product" }, { o25: ["item"] })).toBe(false);
        expect(offeringAsks("o28f", { type: "Digital product" }, { o28: ["subscription"] })).toBe(true);
        expect(offeringAsks("o28f", { type: "Digital product" }, { o28: ["once"] })).toBe(false);
        // (Every quarter for a Physical product only: owner, 2026-12-22 10:59 UTC.)
        const often = (type: string) => offeringOptions("o28f", { type }, { o28: ["subscription"] }).map(option => option.id);
        expect(often("Physical product")).toEqual(["week", "month", "quarter"]);
        expect(often("Digital product")).toEqual(["week", "month", "year"]);
        expect(often("Service")).toEqual(["week", "month"]);
        expect(offeringAsks("o27", { type: "Physical product" }, { o26: ["resell"] })).toBe(false);
    });
    it("tells a class from any other service: a skill taught by the session or the course", () => {
        expect(offeringFormOf({ category: "Service", questions: { o34: ["skill"], o25: ["course"] } })).toBe("classes");
        expect(offeringFormOf({ category: "Service", questions: { o34: ["work"], o25: ["session"] } })).toBe("service");
        expect(offeringFormOf({ category: "Digital product", questions: {} })).toBe("digital");
        expect(offeringFormOf({ category: "Physical product", questions: {} })).toBe("physical");
        expect(offeringInSessions({ o25: ["session"] })).toBe(true);
        expect(offeringInSessions({ o25: ["project"] })).toBe(false);
    });
    it("names the Organisation's country in made outside, and the end user in how they get it on a Proxy Segment", () => {
        expect(offeringWho("o26a", "Is it made outside {country}?", { country: "GB" }, { o26: ["make"] })).toBe("Is it made outside the UK?");
        expect(offeringWho("o26a", "Is it made outside {country}?", { country: "GB" }, { o26: ["resell"] })).toBe("Is your supplier outside the UK?");
        expect(offeringWho("o29", "How do they get it?", { endsUser: true })).toBe("How do your end users get it?");
    });
});

describe("an answer the card works out is kept, not shown (owner, 2026-12-21 22:48 UTC+2)", () => {
    it("keeps how often and when they pay for a retainer and a share, and access used online", () => {
        expect(offeringKept("o28", { type: "Service" }, { o25: ["retainer"] })).toEqual(["subscription"]);
        expect(offeringKept("o28f", { type: "Service" }, { o25: ["retainer"], o28: ["subscription"] })).toEqual(["month"]);
        expect(offeringKept("o30", { type: "Service" }, { o25: ["retainer"] })).toEqual(["before"]);
        expect(offeringKept("o30", { type: "Service" }, { o25: ["share"] })).toEqual(["after"]);
        expect(offeringKept("o29", { type: "Digital product" }, { o25: ["access"] })).toEqual(["online"]);
        expect(offeringKept("o27", { type: "Physical product" }, { o26: ["resell"] })).toEqual(["before"]);
        // (Asked where the card cannot tell.)
        expect(offeringKept("o30", { type: "Service" }, { o25: ["project"] })).toBeNull();
        expect(offeringAsks("o30", { type: "Service" }, { o25: ["retainer"] })).toBe(false);
    });
    it("keeps the money at the order and one sale at a time on a marketplace that sells once", () => {
        expect(offeringKept("o30", { type: "Physical product", marketplaces: ["etsy"] }, {})).toEqual(["before"]);
        expect(offeringKept("o28", { type: "Physical product", marketplaces: ["etsy"] }, {})).toEqual(["once"]);
    });
    it("offers invoice terms only where you take invoices (O38)", () => {
        expect(offeringOptions("o30", { type: "Service" }).map(option => option.id)).not.toContain("invoice");
        expect(offeringOptions("o30", { type: "Service" }, { o38: ["invoicepo"] }).map(option => option.id)).toContain("invoice");
    });
    it("does not ask how you send the files where every marketplace hands them over", () => {
        expect(offeringAsks("o21", { type: "Service" }, { o29: ["byyou"] })).toBe(true);
        expect(offeringAsks("o21", { type: "Service", marketplaces: ["fiverr", "upwork"] }, { o29: ["byyou"] })).toBe(false);
    });
});

describe("the activity codes start the answers (the plan, sections 6 and 14)", () => {
    it("starts making from a maker's code and reselling from a shop's", () => {
        expect(offeringShown({}, { type: "Physical product", country: "GB", activityCodes: ["13921"] }).o26).toEqual(["make"]);
        expect(offeringShown({}, { type: "Physical product", country: "GB", activityCodes: ["47910"] }).o26).toEqual(["resell"]);
        expect(offeringShown({}, { type: "Physical product", country: "GB", activityCodes: [] }).o26).toBeUndefined();
    });
    it("starts a Digital product's kind and Which? from a publisher's code, and a Service's end result from a design code", () => {
        expect(offeringShown({}, { type: "Digital product", country: "GB", activityCodes: ["58110"] })).toMatchObject({ o31: ["read"], o32: ["book"] });
        expect(offeringShown({}, { type: "Service", country: "GB", activityCodes: ["74100"] }).o34).toEqual(["work"]);
    });
});

describe("the \"i\" names the Organisation country's law", () => {
    it("names the UK's subscription rules for people, and the standing order between businesses", () => {
        expect(offeringInfo("o28", { type: "Digital product", country: "GB", frame: "people" }).join(" ")).toContain("Digital Markets, Competition and Consumers Act 2024");
        expect(offeringInfo("o28", { type: "Digital product", country: "IE", frame: "people" }).join(" ")).toContain("withdrawal button");
        expect(offeringInfo("o28", { type: "Service", country: "GB", frame: "business" }).join(" ")).toContain("standing order");
        expect(offeringInfo("o15", { type: "Physical product", country: "GB", frame: "people" }).join(" ")).toContain("Consumer Rights Act 2015, section 28");
    });
});

describe("answers saved before are read as today's (offeringTypeRead)", () => {
    it("reads a Physical product's terms, how they receive it and its range", () => {
        expect(offeringTypeRead("Physical product", { o3: ["once"], o6: ["shipped", "collect"], o14: ["custom"], o3t: ["before"] }).questions)
            .toMatchObject({ o28: ["once"], o29: ["delivered", "pickup"], o27: ["after"], o30: ["before"] });
    });
    it("reads a Digital product's licence and access", () => {
        expect(offeringTypeRead("Digital product", { o3: ["licence"], o6: ["auto"] }).questions).toMatchObject({ o25: ["seat"], o29: ["download"] });
        expect(offeringTypeRead("Digital product", { o3: ["subscription"], o6: ["access"] }).questions).toMatchObject({ o25: ["access"], o29: ["online"] });
    });
    it("reads a Service's Classes & events tick, its terms and where it is given, then lets the old codes go", () => {
        const read = offeringTypeRead("Service", { o1: ["classes"], o3: ["session"], o6: ["inperson"], o10: ["home"] }).questions ?? {};
        expect(read).toMatchObject({ o34: ["skill"], o25: ["session"], o29: ["inperson"], o29w: ["theirs"] });
        expect(Object.keys(read).filter(key => ["o1", "o3", "o6", "o10"].includes(key))).toEqual([]);
        expect(offeringTypeRead("Service", { o3: ["retainer"], o3t: ["monthly"] }).questions).toMatchObject({ o25: ["retainer"] });
        expect(offeringTypeRead("Service", { o3: ["commission"] }).questions).toMatchObject({ o25: ["share"] });
    });
});

describe("1.13: the Offering's orders", () => {
    it("orders O4 and O8 by the Profiles' ratings, the rest in their own order", () => {
        const values = offeringOptions("o4", { type: "Physical product", valueWeights: { "good-support": 5, "lower-price": 2 } }).map(option => option.id);
        expect(values.slice(0, 2)).toEqual(["good-support", "lower-price"]);
        const worries = offeringOptions("o8", { type: "Physical product", worries: ["the-price-or-their-budget", "whether-they-can-trust-you"], worryWeights: { "whether-they-can-trust-you": 4, "the-price-or-their-budget": 1 } }).map(option => option.id);
        expect(worries).toEqual(["whether-they-can-trust-you", "the-price-or-their-budget"]);
    });
});

describe("the Offering's words (kept from the review of 2026-11-08)", () => {
    it("starts O4 from Personal Service & Relationship with Personalisation and Support", () => {
        expect(offeringShown({}, { type: "Service", differentiation: ["personal"] }).o4).toEqual(["a-service-made-for-them", "good-support"]);
    });

    it("drafts the new goals in their phrases", () => {
        const draft = (goal: string) => valuePropositionDraft(segment, segment.offerings[0], {}, { type: "Service" }, [{ e1: [goal], e2: ["it-takes-too-long"] }]);
        expect(draft("save-time-money")).toContain("want to save time and money");
        expect(draft("get-a-problem-fixed")).toContain("want to get a problem fixed");
        expect(draft("enjoy-themselves")).toContain("want to enjoy themselves");
        expect(draft("meet-a-requirement")).toContain("want to meet their obligations");
    });

});

describe("a Physical product's kind, Which? and Is it made for children? (Questions 16, O31, O32 and O36)", () => {
    const physical = { type: "Physical product", country: "GB" };
    it("lists ten kinds and each kind's Which?, and asks O36 only where the Which? leaves it open", () => {
        expect(offeringOptions("o31", physical).map(option => option.id)).toEqual(["clothing", "jewellery", "home", "art", "toys", "beauty", "craft", "electronics", "sport", "pets"]);
        expect(offeringOptions("o32", physical, { o31: ["home"] }).map(option => option.label)).toEqual(["Furniture", "Soft furnishings & bedding", "Kitchen & tableware",
            "Candles & home fragrance", "Lamps & lighting", "Decor & ornaments"]);
        expect(offeringAsks("o36", physical, { o31: ["home"], o32: ["soft"] })).toBe(true);
        expect(offeringAsks("o36", physical, { o31: ["toys"], o32: ["toys"] })).toBe(false);
        expect(offeringAsks("o36", physical, { o31: ["beauty"], o32: ["soap"] })).toBe(false);
    });
    it("starts the kind and Which? from the activity code, and O36 from the Segment's children", () => {
        const shown = offeringShown({}, { ...physical, activityCodes: ["13921"] });
        expect([shown.o31, shown.o32, shown.o36]).toEqual([["home"], ["soft"], ["no"]]);
        expect(offeringShown({}, { ...physical, activityCodes: ["32120"] }).o31).toEqual(["jewellery"]);
        // (GB splits precious from imitation jewellery; Quillfield's NAICS 541512 starts Work made for them.)
        expect(offeringShown({ o31: ["jewellery"] }, { ...physical, activityCodes: ["32120"] }).o32).toEqual(["precious"]);
        expect(offeringShown({ o31: ["jewellery"] }, { ...physical, activityCodes: ["32130"] }).o32).toEqual(["fashion"]);
        expect(offeringShown({}, { type: "Service", country: "US", activityCodes: ["541512"] }).o34).toEqual(["work"]);
        // (A general online shop starts nothing.)
        expect(offeringShown({}, { ...physical, activityCodes: ["47910"] }).o31).toBeUndefined();
        expect(offeringShown({ o31: ["clothing"], o32: ["clothes"] }, { ...physical, children: "child" }).o36).toEqual(["yes"]);
        // (Minors, 13 to 17: under 14 in GB and Ireland only.)
        expect(offeringShown({ o31: ["clothing"], o32: ["clothes"] }, { ...physical, children: "minor" }).o36).toEqual(["yes"]);
        expect(offeringShown({ o31: ["clothing"], o32: ["clothes"] }, { ...physical, country: "US", children: "minor" }).o36).toEqual(["no"]);
        expect(offeringOptions("o31", { ...physical, children: "baby" })[0].id).toBe("toys");
        expect(offeringOptions("o32", { ...physical, children: "baby" }, { o31: ["toys"] })[0].id).toBe("baby");
        expect(offeringOptions("o32", { ...physical, frame: "business", industry: "construction" }, { o31: ["sport"] })[0].id).toBe("safety");
    });
    it("orders the later options by the Which?", () => {
        expect(offeringShown({ o31: ["craft"], o32: ["yarn"] }, physical).o25).toEqual(["amount"]);
        expect(offeringOptions("o25m", physical, { o31: ["craft"], o32: ["yarn"] }).map(option => option.id).slice(0, 2)).toEqual(["length", "weight"]);
        expect(offeringShown({ o31: ["craft"], o32: ["kits"] }, physical).o25).toEqual(["pack"]);
        expect(offeringShown({ o31: ["home"], o32: ["furniture"], o26: ["make"] }, physical).o27).toEqual(["after"]);
        expect(offeringOptions("o20", physical, { o31: ["jewellery"], o32: ["precious"] })[0].id).toBe("postal");
    });
    it("gives each Which?'s safety kinds, the children's with O36, and soap in the US under the general rules", () => {
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["soft"], o36: ["no"] }).kinds).toEqual(["textiles", "furniture"]);
        // (Made for children adds the children's kind in the US, and elsewhere only for nightwear, whose rules it holds: the proposal "What is it? after Which?".)
        expect(physicalSafetyKinds("GB", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }).kinds).toEqual(["textiles"]);
        expect(physicalSafetyKinds("GB", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"], o37: ["nightwear"] }).kinds).toEqual(["children", "textiles"]);
        expect(physicalSafetyKinds("US", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }).kinds).toEqual(["children", "textiles"]);
        expect(physicalSafetyKinds("GB", { o31: ["beauty"], o32: ["soap"] }).kinds).toEqual(["cosmetics"]);
        expect(physicalSafetyKinds("US", { o31: ["beauty"], o32: ["soap"] }).kinds).toEqual([]);
        expect(physicalSafetyKinds("GB", { o31: ["pets"], o32: ["collars"] })).toEqual({ kinds: [], named: true, precious: false, liability: false, lines: [] });
        expect(physicalSafetyKinds("GB", { o31: ["toys"], o32: ["baby"] }).liability).toBe(true);
    });
});

describe("a Digital product's and a Service's order from the Segment (the plan, \"Digital product and Service: the same check\")", () => {
    const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
    it("puts the kind, the software and the end the Profiles' goals weigh most first", () => {
        const digital = { type: "Digital product", country: "GB", goalWeights: { "learn-something-new": 3, "win-customers-or-earn-more": 5 } };
        expect(ids(offeringOptions("o31", digital))).toEqual(["software", "read", "files"]);
        expect(ids(offeringOptions("o32", digital, { o31: ["software"] })).slice(0, 2)).toEqual(["marketing", "learning"]);
        expect(ids(offeringOptions("o34", { type: "Service", country: "GB", goalWeights: { "enjoy-themselves": 4, "get-a-problem-fixed": 2 } })).slice(0, 2)).toEqual(["experience", "task"]);
    });
    it("puts Learning and Games, and A skill they learn, first for children; Software and Files, and Advice, Work and Task, for a business", () => {
        expect(ids(offeringOptions("o32", { type: "Digital product", country: "GB", children: "child" }, { o31: ["software"] })).slice(0, 2)).toEqual(["learning", "games"]);
        expect(ids(offeringOptions("o34", { type: "Service", country: "GB", children: "minor" }))[0]).toBe("skill");
        expect(ids(offeringOptions("o31", { type: "Digital product", country: "GB", frame: "business" }))).toEqual(["software", "files", "read"]);
        expect(ids(offeringOptions("o34", { type: "Service", country: "GB", frame: "business" })).slice(0, 3)).toEqual(["advice", "work", "task"]);
    });
    it("keeps the activity code's first", () => {
        expect(ids(offeringOptions("o34", { type: "Service", country: "GB", activityCodes: ["85520"], frame: "business" }))[0]).toBe("skill");
    });
});

describe("a clear activity code narrows a Physical product (owner, 2026-12-22 14:23 UTC)", () => {
    const physical = { type: "Physical product", country: "GB" };
    const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
    it("keeps the one kind and Which? a soft furnishings code names, and asks the next question", () => {
        const lumen = { ...physical, activityCodes: ["13921", "85520"] };
        const shown = offeringShown({}, lumen);
        expect([shown.o31, shown.o32]).toEqual([["home"], ["soft"]]);
        expect([offeringAsks("o31", lumen, shown), offeringAsks("o32", lumen, shown), offeringAsks("o36", lumen, shown)]).toEqual([false, false, true]);
    });
    it("offers only the kinds the codes name, and every Which? where a code names the kind alone", () => {
        expect(ids(offeringOptions("o31", { ...physical, activityCodes: ["13921", "32120"] }))).toEqual(["home", "jewellery"]);
        const us = { ...physical, country: "US", activityCodes: ["339910"] };
        expect(offeringShown({}, us).o31).toEqual(["jewellery"]);
        expect(offeringAsks("o32", us, { o31: ["jewellery"] })).toBe(true);
    });
    it("leaves every option where a goods code names nothing: an online shop, other manufacturing", () => {
        expect(offeringOptions("o31", { ...physical, activityCodes: ["13921", "47910"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, activityCodes: ["32990"] })).toHaveLength(10);
        expect(offeringOptions("o31", physical)).toHaveLength(10);
    });
    it("narrows only where the code holds those goods alone: a tent maker, a cleaning-products maker or a sink maker keeps every option", () => {
        expect(offeringOptions("o31", { ...physical, activityCodes: ["13922"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, country: "IE", activityCodes: ["13.92"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, country: "AU", activityCodes: ["1333"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, country: "NZ", activityCodes: ["C133395"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, activityCodes: ["20412"] })).toHaveLength(10);
        expect(offeringOptions("o31", { ...physical, country: "US", activityCodes: ["327110"] })).toHaveLength(10);
        // (Still put first: 13.92 orders Home & living › Soft furnishings & bedding first.)
        expect(ids(offeringOptions("o31", { ...physical, activityCodes: ["13922"] }))[0]).toBe("home");
    });
    it("keeps the one Which? where a detailed code is clear: NZ blankets, UK household textiles, US curtains and linen", () => {
        for (const [country, code] of [["NZ", "C133330"], ["GB", "13923"], ["US", "314120"]]) {
            expect(offeringShown({}, { ...physical, country, activityCodes: [code] }).o32).toEqual(["soft"]);
        }
    });
    it("leaves both clothing Which? options a clothes shop sells, and every one a code naming the kind alone", () => {
        const shop = { ...physical, activityCodes: ["47710"] };
        expect(ids(offeringOptions("o32", shop, { o31: ["clothing"] }))).toEqual(["clothes", "hats"]);
        expect(offeringOptions("o32", { ...physical, country: "US", activityCodes: ["458110"] }, { o31: ["clothing"] })).toHaveLength(4);
    });
});
