import { describe, expect, it, test } from "vitest";
import { InterviewSession } from "../interview";
import { AnswerType } from "../enums/AnswerType.ts";
import { frameworkRegistry } from "./FrameworkRegistry.ts";
import { systems } from "../../data/systems";
import { asBusinessCapabilityValue, asBusinessFoundationValue, createBusinessActivity, createBusinessPartner } from "./answers/AnswerUtils.ts";
import { asLegalEntityValue } from "./answers/AnswerLegal.ts";
import { figuresOnceEach, nothingOpen, reviewItems } from "./ReviewItems.ts";
import { positioningLacks } from "./OpenItems.ts";
import lumenText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../data/examples/quillfield-automation-llc.json?raw";

type Saved = { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
const examples: Record<string, Saved> = { Lumen: JSON.parse(lumenText), Quillfield: JSON.parse(quillText) };
const ids: Record<number, string> = { 1: "identity", 2: "brand", 3: "business", 4: "strategy" };
const titles = { 1: "1. Identity System", 2: "2. Brand System", 3: "3. Business System", 4: "4. Strategy System" };

function load(which: "Lumen" | "Quillfield" = "Lumen") {
    return Object.fromEntries([1, 2, 3, 4].map(number => [number,
        InterviewSession.fromJSON(examples[which].systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
}

const pageOf = (session: InterviewSession, type: AnswerType) => session.getSections().find(section => section.answer?.type === type)!;

describe("the Review page's items", () => {
    test("the stock runs out, so the second look says so (Lumen weaving nothing after the opening until September 2025); Lumen as typed makes more than its sales take, its weaving filling the opening hours (Questions 19 s4.35); Quillfield has none (Questions 19 s4.34)", () => {
        const stockItem = /expected sales take|Runs out in/;
        const globalSettings = (examples.Lumen as { globalSettings?: never }).globalSettings;
        expect(reviewItems({ sessions: load(), titles, organisationName: "Lumen", globalSettings }).filter(item => stockItem.test(item.text)).map(item => item.text.includes("expected sales take"))).toEqual([true]);
        const late: Saved = JSON.parse(lumenText);
        const activities = (late.systems["3"] as unknown as { responses: { value?: { offering?: { activities?: { id: string; startDate?: string }[] } } }[] }).responses
            .flatMap(response => response.value?.offering?.activities ?? []);
        activities.find(activity => activity.id === "activity-lm-weaving-build")!.startDate = "2025-09-01";
        const sessions = Object.fromEntries([1, 2, 3, 4].map(number => [number,
            InterviewSession.fromJSON(late.systems[String(number)], frameworkRegistry.getFramework(ids[number]))])) as Record<number, InterviewSession | null>;
        const stock = reviewItems({ sessions, titles, organisationName: "Lumen", globalSettings }).filter(item => /Runs out in/.test(item.text));
        expect(stock).toHaveLength(1);
        expect(stock[0].group).toBe("second-look");
        expect(reviewItems({ sessions: load("Quillfield"), titles, organisationName: "Quillfield" }).some(item => stockItem.test(item.text))).toBe(false);
    });


    it("lists the figures in force for the Organisation's country and state, each with its Source, shown once each in the Total review (Research 25 s6, R5)", () => {
        const today = new Date(2026, 11, 14);
        const quill = reviewItems({ sessions: load("Quillfield"), titles, organisationName: "Quillfield", today }).filter(item => item.group === "figures");
        expect(quill.map(item => item.figure)).toEqual(["US", "US-NY", "US"]);
        expect(quill.every(item => item.source?.startsWith("https://"))).toBe(true);
        const lumen = reviewItems({ sessions: load(), titles, organisationName: "Lumen", today }).filter(item => item.group === "figures");
        expect(lumen.length).toBeGreaterThan(0);
        const shared = figuresOnceEach([{ items: lumen }, { items: quill }, { items: lumen }]);
        expect(shared.map(section => section.items.length)).toEqual([lumen.length, 3, 0]);
    });

    test.each(["Lumen", "Quillfield"] as const)("%s, fully answered, is ready: nothing still open or missing", (which) => {
        const items = reviewItems({ sessions: load(which), titles, organisationName: which });
        expect(items.filter(item => item.group === "open" || item.group === "missing")).toEqual([]);
        expect(nothingOpen(items)).toBe(true);
    });

    test("a saved marketplace the rules no longer offer is one second look (K1, 2026-12-23)", () => {
        const none = reviewItems({ sessions: load(), titles, organisationName: "Lumen" }).filter(item => /no longer fit/.test(item.text));
        expect(none).toEqual([]);
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        // (Treatwell is for hair and beauty codes; Lumen's are woven throws and workshops.)
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, questions: { ...segment.questions, marketplaces: ["etsy", "treatwell"] } }, ...foundation.segments.slice(1)] });
        const hidden = reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /no longer fit/.test(item.text));
        expect(hidden.map(item => item.text)).toEqual([
            "3. Business System → 1. Foundation: London Homemakers: Treatwell no longer fits this Segment's answers: choose the marketplaces they shop on again."
        ]);
    });

    test("a saved answer over its limit stays and is one second look, a name written under Other counting as one (I10, 2026-12-19)", () => {
        const none = reviewItems({ sessions: load(), titles, organisationName: "Lumen" }).filter(item => /more than/.test(item.text));
        expect(none).toEqual([]);
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        const help = { ...segment.questions, help: ["email", "social:Instagram", "other"], "help-other": ["Nextdoor", "Houzz messages"] };
        const profile = { ...segment.profiles[0], questions: { ...segment.profiles[0].questions, d1: ["your-website", "a-free-sample", "a-quote-or-proposal", "a-phone-call"] } };
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, questions: help, profiles: [profile, ...segment.profiles.slice(1)] }, ...foundation.segments.slice(1)] });
        const over = reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /more than/.test(item.text));
        expect(over.map(item => item.text)).toEqual([
            "3. Business System → 1. Foundation: London Homemakers: “Where can customers reach you for help?” has 4, more than 3: keep the main ones.",
            "3. Business System → 1. Foundation: London Homemakers, The Considered Nester: “How does this person compare options?” has 4, more than 3: keep the main ones."
        ]);
        expect(over.every(item => item.group === "second-look")).toBe(true);
    });

    // (Plan A of the "max" limits, owner's go 2026-12-25 00:45 UTC+2: a stage change keeps an answer over the new limit, and the Review lists it once.)
    test("a Positioning answer over the stage's limit stays and is one second look, at Positioning", () => {
        const sessions = load();
        const identity = sessions[1]!;
        const legal = pageOf(identity, AnswerType.LegalEntity);
        const entity = asLegalEntityValue(identity.getResponse(legal.number));
        identity.saveResponse(legal.number, { ...entity, organisation: { ...entity.organisation, purpose: ["creation", "gifting"] } });
        // (No Opening Date: Planning, one purpose.)
        const over = reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /more than/.test(item.text));
        expect(over.map(item => item.text)).toEqual([
            "1. Identity System → " + legal.number + ". " + legal.title + ": Early Positioning: “Purpose” has 2, more than 1: keep the main one."
        ]);
        expect(over[0].group).toBe("second-look");
        expect(over[0].place).toMatchObject({ systemNumber: 1, sectionNumber: legal.number });
        // A growing business has no limit: nothing is listed.
        const grow = reviewItems({ sessions, titles, organisationName: "Lumen", globalSettings: { openingDate: "2015-01-01" } }).filter(item => /more than/.test(item.text));
        expect(grow).toEqual([]);
    });

    // (The competitor cards proposal, C3; owner's go 2026-12-31 19:04 UTC+2: a direct competitor sells the same kind of offering.)
    test("a direct competitor selling a Type none of the Segment's Offerings has is one second look, at its card", () => {
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        const asked = () => reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /indirect competitor\?/.test(item.text));
        expect(asked()).toEqual([]);
        const first = segment.competitors[0];
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, competitors: [{ ...first, questions: { ...first.questions, k1: ["Digital product"] } }, ...segment.competitors.slice(1)] }, ...foundation.segments.slice(1)] });
        expect(asked().map(item => item.text)).toEqual(["3. Business System → " + page.number + ". " + page.title + ": Independent handweavers sells a digital product, and your Offerings for London Homemakers are a physical product and a service. Is it an indirect competitor?"]);
        expect(asked()[0].place).toMatchObject({ systemNumber: 3, sectionNumber: page.number, anchors: [first.id] });
        // An indirect competitor of that Type is as it should be.
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, competitors: [{ ...first, type: "indirect", questions: { ...first.questions, k1: ["Digital product"] } }, ...segment.competitors.slice(1)] }, ...foundation.segments.slice(1)] });
        expect(asked()).toEqual([]);
    });

    test("keeping in touch takes three ticks, and a fourth is one second look; Differentiation takes the stage's limit", () => {
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        const save = (questions: Record<string, string[]>) => business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, questions: { ...segment.questions, ...questions } }, ...foundation.segments.slice(1)] });
        const over = () => reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /more than/.test(item.text)).map(item => item.text);
        save({ keep: ["newsletter", "offers", "personal"] });
        expect(over()).toEqual([]);
        save({ keep: ["newsletter", "offers", "personal", "auto"] });
        expect(over()).toEqual(["3. Business System → 1. Foundation: London Homemakers: “How do you keep in touch after the sale?” has 4, more than 3: keep the main ones."]);
        save({ differentiation: ["personal", "premium"] });
        expect(over()).toEqual(["3. Business System → 1. Foundation: London Homemakers: “Differentiation” has 2, more than 1: keep the main one."]);
    });

    test("a System not started is one item, with the way to it", () => {
        const sessions = load();
        sessions[4] = null;
        const items = reviewItems({ sessions, titles, organisationName: "Lumen" });
        expect(items).toContainEqual({ group: "open", text: "4. Strategy System is not started yet.", place: { systemNumber: 4, sectionNumber: 1 }, capability: "foundation" });
    });

    test("a card with information missing is one item, naming the card and what it lacks", () => {
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, valueProposition: "" }, ...foundation.segments.slice(1)] });
        const items = reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => item.group === "open");
        expect(items).toEqual([{
            group: "open",
            capability: "foundation",
            text: "3. Business System → " + page.number + ". Foundation: " + segment.name.trim() + ": value proposition.",
            place: { systemNumber: 3, sectionNumber: page.number, key: "3." + page.number + ":value-proposition", anchors: [segment.id] }
        }]);
    });

    test("an empty Mission is said where it is drawn, Purpose, and keeps its saved key in Definition (Questions 9)", () => {
        const sessions = load();
        const identity = sessions[1]!;
        identity.saveResponse(1, { ...(identity.getResponse(1) as object), mission: "" });
        expect(reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => item.group === "open")).toEqual([{
            group: "open",
            capability: "foundation",
            text: "1. Identity System → 2. Purpose: Mission: not answered yet.",
            place: { systemNumber: 1, sectionNumber: 1, key: "1.1:mission" }
        }]);
    });

    // (THE VISION'S FUTURE: retired with PB7 and PB8, 2026-12-23, Questions 9, section 9: the Vision's text questions ask nothing of the Review page.)
    test("no item asks of the Vision's future", () => {
        const sessions = load();
        const identity = sessions[1]!;
        identity.saveResponse(1, { ...(identity.getResponse(1) as object), visionBusiness: "" });
        expect(reviewItems({ sessions, titles, organisationName: "Lumen" }).some(item => item.text.includes("Vision's future"))).toBe(false);
    });

    test("an Ambassador with text and no character chosen is said at its Aesthetics (BA1, Questions 11, section 5)", () => {
        const sessions = load();
        const brand = sessions[2]!;
        const saved = brand.getResponse(1) as Record<string, unknown>;
        brand.saveResponse(1, { ...saved, ambassador: { ...(saved.ambassador as object), character: [] } });
        expect(reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => item.group === "open")).toEqual([{
            group: "open",
            capability: "foundation",
            text: "2. Brand System → 1. Ambassador: Your Ambassador's character: not chosen yet.",
            place: { systemNumber: 2, sectionNumber: 1, key: "2.1:aesthetics" }
        }]);
        // (No text written: nothing asked yet.)
        brand.saveResponse(1, { ambassador: { character: [] } });
        expect(reviewItems({ sessions, titles, organisationName: "Lumen" }).some(item => item.text.includes("Ambassador's character"))).toBe(false);
    });

    test("no founder named is said on Definition, where Founders & Ownership is drawn, and opens that page (2026-11-09)", () => {
        const sessions = load();
        const identity = sessions[1]!;
        const legal = pageOf(identity, AnswerType.LegalEntity);
        identity.saveResponse(legal.number, { ...(identity.getResponse(legal.number) as object), founders: [] });
        const founders = reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => item.text.includes("a founder's name"));
        expect(founders).toEqual([{
            group: "open",
            capability: "foundation",
            text: "1. Identity System → 1. Definition: Founders & Ownership: a founder's name.",
            place: { systemNumber: 1, sectionNumber: 1, anchors: ["legal-section-1"] }
        }]);
    });

    test("income tax, asked on Costs, Funding & Position, is said as itself", () => {
        const sessions = load();
        const business = sessions[3]!;
        const financial = pageOf(business, AnswerType.FinancialFoundation);
        business.saveResponse(financial.number, { ...(business.getResponse(financial.number) as object), incomeTax: "" });
        expect(reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => item.group === "open")).toEqual([{
            group: "open",
            capability: "foundation",
            text: "3. Business System → " + financial.number + ". Costs, Funding & Position: Income Tax: not chosen yet.",
            place: { systemNumber: 3, sectionNumber: financial.number, key: "3." + financial.number + ":income-tax" }
        }]);
    });

    test("with several founders, an activity nobody is responsible for is open", () => {
        const sessions = load("Quillfield");
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessCapability);
        const capability = asBusinessCapabilityValue(business.getResponse(page.number));
        // A second founder beside Quillfield's one.
        const founders = [...capability.founders, { ...capability.founders[0], id: "founder-2", name: "Sam Ortega" }];
        const activity = { ...createBusinessActivity(), name: "Register the trademark" };
        business.saveResponse(page.number, { ...capability, founders, activities: [{ id: "cat-x", name: "Legal", activities: [activity] }, ...capability.activities] });
        expect(reviewItems({ sessions, titles, organisationName: "Quillfield" }).filter(item => item.group === "open")).toContainEqual({
            group: "open",
            capability: "foundation",
            text: "3. Business System → " + page.number + ". Infrastructure & Capability: Register the trademark: responsible founder.",
            place: { systemNumber: 3, sectionNumber: page.number, key: "3." + page.number + ":infrastructure/" + activity.id, anchors: [activity.id] }
        });
    });

    test("an activity whose Responsible tick is off is not open: no responsible by choice", () => {
        const sessions = load("Quillfield");
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessCapability);
        const capability = asBusinessCapabilityValue(business.getResponse(page.number));
        const founders = [...capability.founders, { ...capability.founders[0], id: "founder-2", name: "Sam Ortega" }];
        const activity = { ...createBusinessActivity(), name: "Register the trademark", responsibleOff: true };
        business.saveResponse(page.number, { ...capability, founders, activities: [{ id: "cat-x", name: "Legal", activities: [activity] }, ...capability.activities] });
        expect(reviewItems({ sessions, titles, organisationName: "Quillfield" }).filter(item => item.group === "open" && /Register the trademark: responsible/.test(item.text))).toEqual([]);
    });

    test("an Offering with no Type is open; with a Type and no answer to what one sale is (O25), that is open (the Offering cards plan, 2026-12-22)", () => {
        const sessions = load("Quillfield");
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        const [first, ...rest] = segment.offerings;
        // (A Service's one sale starts from its end result (O34), so both are cleared for nothing to start it.)
        const { o25: _sale, o34: _end, ...questions } = first.questions ?? {};
        const at = "3. Business System → " + page.number + ". Foundation: ";
        const place = { systemNumber: 3, sectionNumber: page.number, key: "3." + page.number + ":offering", anchors: [first.id] };
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, offerings: [{ ...first, category: "", questions }, ...rest] }, ...foundation.segments.slice(1)] });
        expect(reviewItems({ sessions, titles, organisationName: "Quillfield" }).filter(item => item.group === "open")).toEqual([
            { group: "open", capability: "foundation", text: at + first.name.trim() + ": Type: not chosen yet.", place }
        ]);
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, offerings: [{ ...first, questions }, ...rest] }, ...foundation.segments.slice(1)] });
        expect(reviewItems({ sessions, titles, organisationName: "Quillfield" }).filter(item => item.group === "open")).toEqual([
            { group: "open", capability: "foundation", text: at + first.name.trim() + ": what one sale is: not chosen yet.", place }
        ]);
    });

    // (D2, owner's go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal.)
    test("where the maker sends, a maker that takes longer to deliver than customers are told is one second look", () => {
        const sessions = load();
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const segment = foundation.segments[0];
        const [first, ...rest] = segment.offerings;
        const questions = { ...first.questions, o26: ["make"], o26m: ["other"], o26s: ["maker"], o15: ["weeks"] };
        business.saveResponse(page.number, { ...foundation, segments: [{ ...segment, offerings: [{ ...first, questions }, ...rest] }, ...foundation.segments.slice(1)] });
        const capabilityPage = pageOf(business, AnswerType.BusinessCapability);
        const capability = asBusinessCapabilityValue(business.getResponse(capabilityPage.number));
        const maker = (weeks: string) => ({ ...createBusinessPartner("Maker: Kent Weaving Mill", "providers"), group: "producers-wholesalers", offeringIds: [first.id], leadWeeks: weeks });
        const late = (weeks: string) => {
            business.saveResponse(capabilityPage.number, { ...capability, offering: { ...capability.offering, providers: [...capability.offering.providers, maker(weeks)] } });
            return reviewItems({ sessions, titles, organisationName: "Lumen" }).filter(item => /longer than customers are told/.test(item.text));
        };
        expect(late("6").map(item => item.text)).toEqual([
            "3. Business System → " + page.number + ". Foundation: " + first.name.trim() + ": Maker: Kent Weaving Mill takes 6 weeks to deliver, longer than customers are told (one to four weeks)."
        ]);
        expect(late("6")[0].group).toBe("second-look");
        expect(late("4")).toEqual([]);
    });

    test("a second named Segment with no Offering and no competitor of its own is open; one with either is not (phase 5f)", () => {
        const sessions = load("Quillfield");
        const business = sessions[3]!;
        const page = pageOf(business, AnswerType.BusinessFoundation);
        const foundation = asBusinessFoundationValue(business.getResponse(page.number));
        const empty = { ...foundation.segments[0], id: "segment-x", name: "Accountants", profiles: foundation.segments[0].profiles, offerings: [], competitors: [] };
        business.saveResponse(page.number, { ...foundation, segments: [...foundation.segments, empty] });
        const open = () => reviewItems({ sessions, titles, organisationName: "Quillfield" }).filter(item => item.group === "open" && /Accountants: a named Offering/.test(item.text));
        expect(open().map(item => item.text)).toEqual(["3. Business System → " + page.number + ". Foundation: Accountants: a named Offering and a named competitor or alternative."]);
        business.saveResponse(page.number, { ...foundation, segments: [...foundation.segments, { ...empty, competitors: foundation.segments[0].competitors }] });
        expect(open()).toEqual([]);
    });

    test("lists nothing the Foundation never asks for", () => {
        const items = reviewItems({ sessions: load(), titles, organisationName: "Lumen" }).filter(item => item.group === "missing");
        expect(items.some(item => /Intellectual Property/.test(item.text))).toBe(false);
        expect(items.every(item => item.place)).toBe(true);
    });

});

describe("Review across the whole app", () => {

    /** A System beyond the Foundation with a free-text page, opened, and answered there or not. */
    function project(answered: boolean) {
        const candidates = systems.filter(system => system.capability !== "foundation" && frameworkRegistry.exists(system.id));
        for (const system of candidates) {
            const framework = frameworkRegistry.getFramework(system.id);
            const first = framework.sections.find(section => section.answer?.type === AnswerType.FreeText);
            if (first && framework.sections.length > 1) {
                const session = new InterviewSession(framework);
                if (answered) {
                    session.saveResponse(first.number, "A first answer.");
                }
                return { session, first, system };
            }
        }
        throw new Error("no such System");
    }

    test("lists a System beyond the Foundation once it holds an answer, under its Capability", () => {
        const { session, first, system } = project(true);
        const n = system.number;
        const sessions = { ...load(), [n]: session };
        const items = reviewItems({
            sessions,
            titles: { ...titles, [n]: n + ". " + system.title },
            capabilities: { 1: "foundation", 2: "foundation", 3: "foundation", 4: "foundation", [n]: system.capability },
            order: [1, 2, 3, 4, n],
            organisationName: "Lumen"
        }).filter(item => item.group === "open");
        expect(items.length).toBeGreaterThan(0);
        expect(items.every(item => item.capability === system.capability && item.text.startsWith(n + ". " + system.title + " → "))).toBe(true);
        expect(items.some(item => item.text.includes(first.number + ". " + first.title + ":"))).toBe(false);
    });

    test("leaves out a System never answered", () => {
        const { session, system } = project(false);
        const n = system.number;
        const items = reviewItems({
            sessions: { ...load(), [n]: session },
            titles: { ...titles, [n]: n + ". " + system.title },
            capabilities: { 1: "foundation", 2: "foundation", 3: "foundation", 4: "foundation", [n]: system.capability },
            order: [1, 2, 3, 4, n],
            organisationName: "Lumen"
        });
        expect(items.filter(item => item.group === "open")).toEqual([]);
    });

});

const none = { customerType: [] as string[], audience: [] as string[], buyerCategory: [] as string[], purpose: [] as string[], differentiation: [] as string[], outcome: [] as string[] };

describe("what the Positioning tile still lacks (the Review's open item)", () => {

    it("says every question of an empty tile, the audience and the category only once a relationship is chosen", () => {
        // (The differentiation and the outcome are not Positioning's since 2026-11-08: an empty one is no open item of the tile.)
        expect(positioningLacks(none)).toEqual(["the seller and buyer relationship", "the purpose"]);
        expect(positioningLacks({ ...none, customerType: ["b2c"] })).toEqual(["the audience", "the buyer's category", "the purpose"]);
    });

    it("asks the audience and the category of each relationship chosen, and nothing of a complete tile", () => {
        const b2cDone = { ...none, customerType: ["b2c", "b2b"], audience: ["adult"], buyerCategory: ["b2c:direct"], purpose: ["creation"], differentiation: ["premium"], outcome: ["prestige"] };
        expect(positioningLacks(b2cDone)).toEqual(["the audience", "the buyer's category"]);
        expect(positioningLacks({ ...b2cDone, audience: ["adult", "mid"], buyerCategory: ["b2c:direct", "b2b:proxy"] })).toEqual([]);
    });

});
