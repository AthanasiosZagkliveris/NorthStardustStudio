import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { OUTCOME_IDS } from "../PositioningIds";
import { offeringContextOf } from "../answers/EffectiveAnswers";
import { OFFERING_BOX_QUESTIONS, OFFERING_QUESTIONS, offeringTypeRead, draftOffered, highestRated, offeringAnswerLines, offeringAsks, offeringChoose, offeringInfo, offeringOptions, offeringShown, valueMismatch, valuePropositionDraft, valuePropositionOpenItems } from "./OfferingQuestions";
import { offeringStartsById } from "../answers/EffectiveAnswers";
import type { SegmentIdentity } from "../SegmentContext";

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
    it("asks O1 (What kind of service?) and O10 of a Service only, O8 only when a Profile has worries (the Types of 2026-12-18)", () => {
        expect(offeringOptions("o1", { type: "Service" }).map(option => option.id)).toEqual(["classes", "projects", "appointments"]);
        expect(offeringAsks("o1", { type: "Physical product" })).toBe(false);
        expect(offeringAsks("o1", { type: "Digital product" })).toBe(false);
        expect(offeringAsks("o1", { type: "Other" })).toBe(false);
        expect(offeringAsks("o10", { type: "Physical product" })).toBe(false);
        expect(offeringAsks("o8", { type: "Service", worries: [] })).toBe(false);
        expect(offeringOptions("o3", { type: "Service", pay: ["invoicepo"] })[0].id).toBe("project");
    });
    it("starts O2 from the stage, O4 from the differentiation, O6 from O1, never over an answer", () => {
        const shown = offeringShown({}, { type: "Physical product", stage: "plan", differentiation: ["cost", "premium"] });
        expect(shown).toMatchObject({ o1: ["physical"], o2: ["building"], o4: ["lower-price", "quality-and-results", "shared-values-or-identity"], o6: ["shipped"] });
        expect(offeringShown({ o2: ["idea"], o4: ["speed"] }, { type: "Physical product", stage: "grow", differentiation: ["cost"] })).toMatchObject({ o2: ["idea"], o4: ["speed"] });
        expect(offeringShown({ o1: ["physical"] }, { type: "Service" }).o1).toBeUndefined();
        // (A product's form is its Type, shown as O1 so every reader of the form reads it.)
        expect(offeringShown({}, { type: "Digital product" }).o1).toEqual(["digital"]);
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
            .toBe("For Busy parents who wait too long and want to grow their income, Quick Book is a class or event that offers speed.");
    });
    it("ends the draft with what the Offering stands out for: a value a Profile rates Essential that every Competitor is weak on (owner, 2026-11-09)", () => {
        const answers = offeringShown(segment.offerings[0].questions ?? {}, { type: "Service" });
        const draft = valuePropositionDraft(segment, segment.offerings[0], answers, { type: "Service" }, [{ ...segment.profiles[0].questions, "b1-rating": ["speed:5"] }]);
        expect(draft).toBe("For Busy parents who wait too long and want to grow their income, Quick Book is a class or event that offers speed, and it stands out for speed.");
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
        const unsaved = { ...segment, offerings: [{ ...segment.offerings[0], questions: { o1: ["classes"] } }] };
        const started = [offeringShown(unsaved.offerings[0].questions, { type: "Service", differentiation: ["premium"] })];
        expect(started[0].o4).toEqual(["quality-and-results", "shared-values-or-identity"]);
        const items = valuePropositionOpenItems(unsaved, started);
        expect(items.map(item => item.kind)).not.toContain("Unwanted benefit");
        // (The starting ticks still count for the other open items: Quality is done best, so only Speed is unmet.)
        expect(items.filter(item => item.kind === "Unmet value").map(item => item.text)).toEqual(["Your Profiles care about Speed, and no Offering does it best."]);
        // A tick the user saved counts.
        const savedTicks = { ...segment, offerings: [{ ...segment.offerings[0], questions: { o1: ["classes"], o4: ["shared-values-or-identity"] } }] };
        expect(valuePropositionOpenItems(savedTicks, [offeringShown(savedTicks.offerings[0].questions, { type: "Service" })]).map(item => item.kind)).toContain("Unwanted benefit");
    });
});

describe("no question asked twice (owner, 2026-11-07: \"avoid overlapping and repetition\")", () => {
    it("asks the terms in O3, leaves the payment terms out of O10, and lets the Segment's ways to reach it for help answer the Support worry", () => {
        expect(offeringOptions("o10", { type: "Service" }).map(option => option.id)).toEqual(["access", "brief", "approval", "place", "equipment", "home", "attendance"]);
        expect(offeringOptions("o8", { type: "Service", worries: ["support-after-they-buy", "risk-or-security"] }).map(option => option.id)).toEqual(["risk-or-security"]);
        expect(offeringAsks("o8", { type: "Service", worries: ["support-after-they-buy"] })).toBe(false);
        const support = { ...segment, profiles: [{ ...segment.profiles[0], questions: { e3: ["support-after-they-buy"] } }] };
        const kinds = (help: string[]) => valuePropositionOpenItems({ ...support, questions: { ...support.questions, help } }, [{}]).filter(item => item.kind === "Worry left open").length;
        expect(kinds([])).toBe(1);
        expect(kinds(["faq"])).toBe(0);
    });
});

describe("O2, O3, O10 and O18 from the research (2026-11-08)", () => {

    it("starts O2 at Yes, now while launching", () => {
        expect(offeringShown({}, { type: "Service", stage: "launch" }).o2).toEqual(["now"]);
        expect(offeringShown({}, { type: "Service", stage: "plan" }).o2).toEqual(["building"]);
    });

    it("reads a saved A membership as A subscription / membership, and keeps A project or contract first for an invoice", () => {
        expect(offeringShown({ o3: ["membership"] }, { type: "Service" }).o3).toEqual(["subscription"]);
        const ids = offeringOptions("o3", { type: "Service" }).map(option => option.id);
        // (Two headed groups, One purchase and Ongoing: owner, 2026-11-17.)
        expect(ids).toEqual(["once", "session", "rent", "project", "commission", "free", "subscription", "licence", "payg", "retainer"]);
        expect(offeringOptions("o3", { type: "Service" }).filter(option => (option as { heading?: string }).heading).map(option => [option.id, (option as { heading?: string }).heading])).toEqual([["once", "One purchase"], ["subscription", "Ongoing"]]);
        expect(offeringOptions("o3", { type: "Service" }).find(option => option.id === "subscription")?.label).toBe("A subscription / membership");
        expect(offeringOptions("o3", { type: "Service", pay: ["invoicepo"] })[0].id).toBe("project");
        expect(offeringOptions("o3", { type: "Service", pay: ["invoicepo"] })).toHaveLength(10);
    });

    it("says only the Organisation country's cancellation rule in O18's \"i\"", () => {
        const info = (country?: string) => offeringInfo("o18", { type: "Service", country });
        expect(info()).toEqual(["The terms your customers agree to.", "Cancellation rights differ by country; check the rules where you sell.", "For an age limit, write it in the Notes."]);
        expect(info("DE")).toEqual(info());
        expect(info("GB")[1]).toMatch(/^In the UK, a consumer can cancel/);
        expect(info("GB")[2]).toMatch(/^Exceptions: goods made to their specification/);
        expect(info("GB")[4]).toMatch(/Consumer Contracts Regulations 2013, regulation 28/);
        expect(info("IE")[1]).toMatch(/^In Ireland and the EU/);
        expect(info("IE")[4]).toMatch(/2011\/83\/EU, Article 16/);
        expect(info("US").join(" ")).toMatch(/Cooling-Off Rule gives 3 business days/);
        expect(info("CA")[1]).toMatch(/^Set by each province/);
        expect(info("AU")[1]).toMatch(/10 business days/);
        expect(info("NZ")[1]).toMatch(/5 working days/);
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
            const lines = info(country);
            expect(lines[0]).toBe("The terms your customers agree to.");
            expect(lines).toContain("For an age limit, write it in the Notes.");
            expect(lines[lines.length - 1]).toMatch(/^Based on: /);
            for (const line of lines) {
                expect(line.length, line).toBeLessThanOrEqual(160);
            }
        }
        expect(offeringInfo("o3", { type: "Service", country: "GB" })).toBe(offeringInfo("o3", { type: "Service" }));
    });

    it("keeps every new point of O3 and O10 within 160 characters", () => {
        for (const line of [...offeringInfo("o3", { type: "Service" }), ...offeringInfo("o10", { type: "Service" })]) {
            expect(line.length, line).toBeLessThanOrEqual(160);
        }
    });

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

/* Phase 5, P6 and P7 (owner, 2026-11-08): the boxes in the order of the card; the codes stay. */
describe("the Offering's boxes", () => {
    it("asks O1 then O24 in Function, O8 then O4 in Customer Benefit (after the needs addressed), and O2, O3, O6, O20 to O22, then O15 in Purchase & Delivery", () => {
        expect(OFFERING_BOX_QUESTIONS.function).toEqual(["o1", "o24"]);
        expect(OFFERING_BOX_QUESTIONS.benefit).toEqual(["o8", "o4"]);
        // (Owner, 2026-11-09: O3b is a band of its own, straight after O3's.)
        // (O6 and O20 before O15, which starts from them: 1.7, the second batch of the review; owner, 2026-11-18 00:46.)
        // (What comes with it (O17) retired on 2026-12-17; the card has no Support & Communication since then: the Segment's, in the Offerings dialog.)
        expect(OFFERING_BOX_QUESTIONS.delivery).toEqual(["o2", "o3", "o3t", "o6", "o20", "o21", "o22", "o15"]);
        expect(OFFERING_BOX_QUESTIONS.support).toBeUndefined();
    });
    it("asks O24 of a physical product only where the activity code does not say what it is; None of these stands alone (Questions 10, stage 4)", () => {
        expect(offeringAsks("o24", { type: "Physical product", country: "GB", activityCode: "13921" })).toBe(true);
        expect(offeringAsks("o24", { type: "Physical product", country: "GB", activityCode: "10710" })).toBe(false);
        expect(offeringAsks("o24", { type: "Digital product", country: "GB" })).toBe(false);
        // (Food or drink left on 2026-12-18: Tiles does not cover food.)
        expect(offeringOptions("o24", { type: "Physical product" }).map(option => option.id)).not.toContain("food");
        expect(offeringAsks("o24", { type: "Service", country: "GB" }, {})).toBe(false);
        expect(offeringChoose("o24", ["toys"], ["toys", "none"])).toEqual(["none"]);
        expect(offeringChoose("o24", ["none"], ["none", "toys"])).toEqual(["toys"]);
    });
    it("points O8's and O15's \"i\" where the other question stands now", () => {
        expect(offeringInfo("o8", { type: "Service" }).join(" ")).toContain("in the Offerings' Support & Communication");
        expect(offeringInfo("o8", { type: "Service" }).join(" ")).not.toContain("above");
        expect(offeringInfo("o15", { type: "Service" }).join(" ")).toContain("the question above");
    });
});

/* Owner, 2026-12-17 ("remove it"): What comes with it? (O17) retired; its code is not reused. */
describe("O17 retired", () => {
    it("is no longer a question of the Offering, at any stage", () => {
        expect(OFFERING_QUESTIONS.map(question => question.id)).not.toEqual(expect.arrayContaining(["o7", "o17"]));
        for (const stage of ["plan", "launch", "grow"]) {
            expect(offeringShown({ o17: ["updates"] }, { type: "Service", stage }).o17).toBeUndefined();
        }
    });
});

/* Phase 5, three small fixes (2026-11-08). */
describe("O18 between businesses and O3's order from the settled pay", () => {
    it("says on a business Segment that consumer cancellation rights do not apply, instead of the country's consumer rule", () => {
        const info = offeringInfo("o18", { type: "Service", country: "GB", frame: "business" });
        expect(info).toContain("Between businesses, your contract terms set the cancellation rules.");
        expect(info.join(" ")).not.toContain("14 days");
        expect(offeringInfo("o18", { type: "Service", country: "GB", frame: "people" }).join(" ")).toContain("14 days");
    });
    it("orders O3 by the Segment's settled pay: a stale invoice on a people Segment no longer puts A project or contract first", () => {
        const foundation = asBusinessFoundationValue({ segments: [{ id: "s", name: "Parents", questions: { pay: ["card", "invoice"] }, offerings: [{ id: "o", name: "Tutoring", category: "Service" }] }] });
        const segment = foundation.segments[0];
        const people = { relationships: ["b2c"], marketType: "single", audience: ["adult"], buyerCategory: ["b2c:direct"], endUser: [], stage: "launch" };
        const context = offeringContextOf(segment.offerings[0], segment, people);
        // (A saved "invoice" is read as both of its parts since 2026-11-15; a people Segment keeps the bank transfer.)
        expect(context.pay).toEqual(["card", "transfer"]);
        expect(context.frame).toBe("people");
        expect(offeringOptions("o3", context)[0].id).not.toBe("project");
    });
});

describe("O6 is ticks (2026-11-09: one Offering is often delivered several ways)", () => {
    it("asks it as ticks with no limit, and reads a saved single answer as one tick", () => {
        const question = OFFERING_QUESTIONS.find(entry => entry.id === "o6")!;
        expect(question.many).toBe(true);
        expect(question.max).toBeUndefined();
        expect(offeringShown({ o6: ["collect"] }, { type: "Physical product" })).toMatchObject({ o6: ["collect"] });
        expect(offeringShown({ o6: ["collect", "shipped"] }, { type: "Physical product" }).o6).toEqual(["collect", "shipped"]);
    });

    it("no longer asks or prints the help after the sale (O7): the Segment's ways to reach it for help answer the Support worry (2026-12-17)", () => {
        const support = asBusinessFoundationValue({ segments: [{ id: "s", name: "S", profiles: [{ id: "p", name: "A", questions: { e3: ["support-after-they-buy"] } }], offerings: [{ id: "o", name: "O", category: "Service" }] }] }).segments[0];
        const open = (help: string[]) => valuePropositionOpenItems({ ...support, questions: { help } }, [{}]).filter(item => item.kind === "Worry left open").length;
        expect(open([])).toBe(1);
        expect(open(["email", "faq"])).toBe(0);
        expect(offeringAnswerLines(offeringShown({ o7: ["personal"] }, { type: "Service" }), { type: "Service" }).map(line => line.label)).not.toContain("What help do you give after they buy?");
        // (O8 never offers Support: the ways to reach you answer it.)
        expect(offeringAsks("o8", { type: "Service", worries: ["support-after-they-buy"] })).toBe(false);
    });
});

/* HOW IT REACHES THEM, NAMED (owner, 2026-11-15 16:26): O6's follow-ups O20 to O22 (O18 and O19 are taken). */
describe("O6's follow-ups", () => {
    const context = { type: "Physical product" };
    it("asks O20 when it is posted, O21 when it is sent online, O22 for a live session, and keeps Other's words while Other is ticked", () => {
        expect(offeringAsks("o20", context, { o6: ["shipped"] })).toBe(true);
        expect(offeringAsks("o20", context, { o6: ["collect"] })).toBe(false);
        expect(offeringAsks("o21", context, { o6: ["byyou"] })).toBe(true);
        expect(offeringAsks("o22", context, { o6: ["live"] })).toBe(true);
        expect(OFFERING_BOX_QUESTIONS.delivery.slice(-4, -1)).toEqual(["o20", "o21", "o22"]);
        const shown = offeringShown({ o20: ["courier", "other"], "o20-other": ["Bike courier"] }, context);
        expect(shown.o6).toEqual(["shipped"]);
        expect(shown.o20).toEqual(["courier", "other"]);
        expect(shown["o20-other"]).toEqual(["Bike courier"]);
        // (Received another way: the follow-up goes with its words.)
        const collected = offeringShown({ o6: ["collect"], o20: ["courier"] }, context);
        expect(collected.o20).toBeUndefined();
        expect(offeringOptions("o22", context).map(option => option.id)).toEqual(["zoom", "meet", "teams", "stream", "other"]);
    });
});

describe("1.13, 2.11 and 2.13: the Offering's orders and starts", () => {
    it("puts the Ongoing terms first for a fixed salary, Per session first for hourly or variable pay", () => {
        expect(offeringOptions("o3", { type: "Service", workincome: "salary" })[0]).toMatchObject({ heading: "Ongoing" });
        expect(offeringOptions("o3", { type: "Service", workincome: "hourly" })[0]).toMatchObject({ id: "session", heading: "One purchase" });
        expect(offeringOptions("o3", { type: "Service" })[0]).toMatchObject({ id: "once" });
    });
    it("orders O4 and O8 by the Profiles' ratings, the rest in their own order", () => {
        const values = offeringOptions("o4", { type: "Physical product", valueWeights: { "good-support": 5, "lower-price": 2 } }).map(option => option.id);
        expect(values.slice(0, 2)).toEqual(["good-support", "lower-price"]);
        const worries = offeringOptions("o8", { type: "Physical product", worries: ["the-price-or-their-budget", "whether-they-can-trust-you"], worryWeights: { "whether-they-can-trust-you": 4, "the-price-or-their-budget": 1 } }).map(option => option.id);
        expect(worries).toEqual(["whether-they-can-trust-you", "the-price-or-their-budget"]);
    });
    it("starts O3t from O3: per session and a licence before they get it, commission when it is done", () => {
        expect(offeringShown({ o1: ["live"], o3: ["session"] }, { type: "Service" }).o3t).toEqual(["before"]);
        expect(offeringShown({ o1: ["digital"], o3: ["licence"] }, { type: "Physical product" }).o3t).toEqual(["before"]);
        expect(offeringShown({ o1: ["project"], o3: ["commission"] }, { type: "Service" }).o3t).toEqual(["after"]);
    });
});

describe("2.8: a batch's set-up is asked of a physical item only", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("asks it of a physical Product, not of a digital one", () => {
        const segment = segmentOf([
            { id: "rug", category: "Product", questions: { o1: ["physical"] } },
            { id: "pattern", category: "Product", questions: { o1: ["digital"] } }
        ]);
        expect(offeringStartsById([segment], "rug", people).batches).toBe(true);
        expect(offeringStartsById([segment], "pattern", people).batches).toBeUndefined();
    });
});

describe("an Offering sold on a marketplace offers what the marketplace offers (2026-12-14)", () => {
    const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
    it("lists only the terms the marketplaces ticked take, keeping the groups' headings", () => {
        expect(ids(offeringOptions("o3", { type: "Physical product", marketplaces: ["etsy"] }))).toEqual(["once"]);
        const sold = offeringOptions("o3", { type: "Physical product", marketplaces: ["etsy", "gumroad"] });
        expect(ids(sold)).toEqual(["once", "free", "subscription", "licence"]);
        expect(sold.find(option => option.id === "subscription")?.heading).toBe("Ongoing");
        expect(ids(offeringOptions("o3", { type: "Physical product", marketplaces: ["etsy", "other"] }))).toContain("rent");
        expect(ids(offeringOptions("o3", { type: "Physical product" }))).toHaveLength(10);
    });
    it("takes no deposit or invoice terms on a marketplace, and invoice terms only where the Segment takes invoices", () => {
        expect(ids(offeringOptions("o3t", { type: "Service", marketplaces: ["fiverr"], pay: ["invoicepo"] }))).toEqual(["before", "after", "monthly"]);
        expect(ids(offeringOptions("o3t", { type: "Service", pay: ["card"] }))).not.toContain("invoice");
        expect(ids(offeringOptions("o3t", { type: "Service", pay: ["invoicepo"] }))).toContain("invoice");
    });
    it("gives no start that is not offered", () => {
        expect(offeringShown({ o1: ["project"] }, { type: "Service", marketplaces: ["etsy"] }).o3).toBeUndefined();
        expect(offeringShown({ o1: ["project"] }, { type: "Service", marketplaces: ["upwork"] }).o3t).toBeUndefined();
    });
    it("does not ask how you send the files where every marketplace hands them over", () => {
        expect(offeringAsks("o21", { type: "Physical product", marketplaces: ["etsy", "gumroad"] }, { o6: ["auto"] })).toBe(false);
        expect(offeringAsks("o21", { type: "Physical product", marketplaces: ["etsy", "folksy"] }, { o6: ["auto"] })).toBe(true);
        expect(offeringAsks("o21", { type: "Physical product" }, { o6: ["auto"] })).toBe(true);
    });
});

describe("the Types of 2026-12-18 (Physical product, Digital product, Service; Hybrid and Food or drink gone)", () => {
    it("reads what was saved before as today's Types and service groups", () => {
        expect(offeringTypeRead("Product", { o1: ["physical"], o24: ["food"] })).toEqual({ category: "Physical product", wasFood: true });
        expect(offeringTypeRead("Product", { o1: ["app"], o2: ["now"] })).toEqual({ category: "Digital product", questions: { o2: ["now"] } });
        expect(offeringTypeRead("Product", undefined)).toEqual({ category: "Physical product" });
        expect(offeringTypeRead("Service", { o1: ["live"] })).toEqual({ category: "Service", questions: { o1: ["classes"] } });
        expect(offeringTypeRead("Service", { o1: ["inperson"] }).questions?.o1).toEqual(["appointments"]);
        expect(offeringTypeRead("Service", { o1: ["project"] }).questions?.o1).toEqual(["projects"]);
        expect(offeringTypeRead("Service", { o1: ["ongoing"] }).questions?.o1).toEqual(["appointments"]);
        expect(offeringTypeRead("Hybrid", { o1: ["digital"] })).toEqual({ category: "Digital product", wasHybrid: true });
        expect(offeringTypeRead("Hybrid", undefined)).toEqual({ category: "Service", wasHybrid: true });
        // Today's answers pass unchanged.
        expect(offeringTypeRead("Service", { o1: ["classes"] })).toEqual({ category: "Service", questions: { o1: ["classes"] } });
        expect(asBusinessFoundationValue({ segments: [{ id: "s", offerings: [{ id: "o", category: "Hybrid", questions: { o1: ["live"] } }] }] }).segments[0].offerings[0])
            .toMatchObject({ category: "Service", questions: { o1: ["classes"] }, wasHybrid: true });
    });
    it("starts a Service's group where only one fits the activity codes, and orders the groups by them, never hiding one", () => {
        expect(offeringOptions("o1", { type: "Service", country: "GB", activityCodes: ["85520"] }).map(option => option.id)).toEqual(["classes", "projects", "appointments"]);
        expect(offeringOptions("o1", { type: "Service", country: "US", activityCodes: ["812112"] })[0].id).toBe("appointments");
        expect(offeringShown({}, { type: "Service", country: "GB", activityCodes: ["13921", "85520"] }).o1).toEqual(["classes"]);
        expect(offeringShown({ o1: ["projects"] }, { type: "Service", country: "GB", activityCodes: ["85520"] }).o1).toEqual(["projects"]);
        expect(offeringShown({}, { type: "Service", country: "US", activityCodes: ["541512"] }).o1).toBeUndefined();
    });
});
