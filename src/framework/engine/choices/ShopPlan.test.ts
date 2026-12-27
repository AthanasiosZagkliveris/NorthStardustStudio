import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { effectiveOfferingAnswers, offeringContextOf } from "../answers/EffectiveAnswers";
import { journeySuggestions } from "../JourneySuggestions";
import type { SegmentIdentity } from "../SegmentContext";
import { SEGMENT_QUESTIONS, segmentOptions, type SegmentContext } from "./SegmentQuestions";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import { offeringAsks, offeringOptions, offeringShown, type OfferingContext } from "./OfferingQuestions";

/*
 * ONE SHOP OPTION ON THE SEGMENT, WHOSE SHOP ON EACH OFFERING (owner's go 2026-12-24 14:53 UTC+2, "Ok, build it"; the plan "One shop option on the Segment, whose
 * shop on each Offering", sections 4 and 8; Questions 12, Box 4, 7 and Questions 16, O40): the option, the new question's hides, orders and start, the channels,
 * the payments and the booking it reads, the five scenarios and Lumen & Loom.
 */

const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
const OPEN: SegmentContext = { frame: "open", stage: "manage", lifeStages: [], endsUser: false, userStages: [], relations: [], scales: [] };
const setting = SEGMENT_QUESTIONS.find(question => question.id === "setting")!;
const shopOf = (type: string, more: Partial<OfferingContext> = {}): OfferingContext => ({ type, country: "GB", buysAt: ["shop"], frame: "people", ...more });
const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "plan" };
const firms: SegmentIdentity = { relationships: ["b2b"], marketType: "single", audience: ["small"], buyerCategory: ["b2b:direct"], stage: "plan" };
const segmentOf = (questions: Record<string, string[]>, offerings: { category?: string; questions?: Record<string, string[]> }[], business = false) => asBusinessFoundationValue({
    segments: [{ id: "s", name: "Customers", questions, ...(business ? { description: { "business-data": "" } } : {}), profiles: [], offerings: offerings.map((entry, at) => ({ id: "o" + at, name: "Offering " + at, category: entry.category ?? "Physical product", questions: entry.questions ?? {} })) }]
}).segments[0];
const purchase = (segment: ReturnType<typeof segmentOf>, identity: SegmentIdentity) => journeySuggestions(segment, identity).filter(entry => entry.stage === "purchase");

describe("the Segment's one shop option (Questions 12, Box 4, 7)", () => {
    it("offers In a shop for people and From a shop or supplier for businesses, and no longer asks which shops", () => {
        const labels = (context: SegmentContext) => segmentOptions(setting, {}, context).map(option => option.label);
        expect(labels({ ...OPEN, frame: "people" })).toContain("In a shop");
        expect(labels({ ...OPEN, frame: "business" })).toContain("From a shop or supplier");
        expect(labels({ ...OPEN, frame: "people" })).not.toEqual(expect.arrayContaining(["Your own shop or studio", "Other shops or sellers"]));
        expect(SEGMENT_QUESTIONS.some(question => question.id === "shops")).toBe(false);
    });
});

describe("Which shops sell it? (Questions 16, O40)", () => {
    // (A route the organisation chooses to reach its customers: a shop that buys it to sell on is a business customer, so only a business Segment's card asks it;
    // the owner, 2026-12-27 05:35 and 05:40 UTC+2.)
    it("is asked only of a business Segment that buys from a shop or supplier, once the Type is chosen", () => {
        expect(offeringAsks("o40", shopOf("Physical product", { frame: "business" }), {})).toBe(true);
        expect(offeringAsks("o40", shopOf("Physical product"), {})).toBe(false);
        expect(offeringAsks("o40", shopOf("Physical product", { frame: "business", buysAt: ["online", "marketplace"] }), {})).toBe(false);
        expect(offeringAsks("o40", shopOf("", { frame: "business" }), {})).toBe(false);
    });

    it("offers the businesses that sell it on, hiding a distributor where there is no stock, and keeps a saved tick", () => {
        const firm = (type: string) => shopOf(type, { frame: "business" });
        expect(ids(offeringOptions("o40", firm("Physical product"), {}))).toEqual(["distributors", "resellers"]);
        // (A service, a product made after the order and a subscription leave no stock to buy in volume.)
        expect(ids(offeringOptions("o40", firm("Service"), {}))).toEqual(["resellers"]);
        expect(ids(offeringOptions("o40", firm("Physical product"), { o27: ["after"] }))).toEqual(["resellers"]);
        expect(ids(offeringOptions("o40", firm("Digital product"), { o28: ["subscription"] }))).toEqual(["resellers"]);
        // (A digital product: resellers first.)
        expect(ids(offeringOptions("o40", firm("Digital product"), {}))).toEqual(["resellers", "distributors"]);
        // (A people Segment's card asks no shop; a saved tick stays shown, with its channel, until unticked.)
        expect(ids(offeringOptions("o40", shopOf("Physical product"), {}))).toEqual([]);
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { o40: ["stockists"] }))).toEqual(["stockists"]);
        const kept = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["stockists"] } }]);
        expect(effectiveOfferingAnswers(kept.offerings[0], kept, people).o40).toEqual(["stockists"]);
        expect(purchase(kept, people).find(entry => entry.name === "Retail Stockist")?.offeringIds).toEqual(["o0"]);
        // (Your own shop is From where? or Where? At your place: a saved tick drops once either says it.)
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { o29: ["pickup"], o29p: ["shop"], o40: ["own"] }))).toEqual([]);
    });

    it("sells a product picked up from your shop there, with its Studio / Shop channel and payments (2026-12-27)", () => {
        const bristol = segmentOf({ setting: ["shop"] }, [{ questions: { o29: ["delivered", "pickup"], o29p: ["shop"], o38: ["card"] } }]);
        expect(effectiveOfferingAnswers(bristol.offerings[0], bristol, people).o40).toBeUndefined();
        expect(purchase(bristol, people).find(entry => entry.name === "Studio / Shop")?.offeringIds).toEqual(["o0"]);
        expect(effectiveOfferingAnswers(bristol.offerings[0], bristol, people).o38).toEqual(["card"]);
    });

    it("starts from the Offering before it, and unticked to none it stays none", () => {
        const segment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["distributors"] } }, {}], true);
        expect(effectiveOfferingAnswers(segment.offerings[1], segment, firms).o40).toEqual(["distributors"]);
        expect(offeringShown({ o40: [] }, offeringContextOf(segment.offerings[1], segment, firms)).o40).toBeUndefined();
        // (The start holds only an option this Offering offers: a service takes no distributor.)
        const mixed = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["distributors"] } }, { category: "Service" }], true);
        expect(effectiveOfferingAnswers(mixed.offerings[1], mixed, firms).o40).toBeUndefined();
    });
});

describe("what Which shops sell it? makes", () => {
    it("makes each shop its channel for that Offering, a stockist a wholesale account for a business Segment", () => {
        const segment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["own"] } }, { questions: { o40: ["stockists"] } }]);
        const list = purchase(segment, people);
        expect(list.find(entry => entry.name === "Studio / Shop")?.offeringIds).toEqual(["o0"]);
        expect(list.find(entry => entry.name === "Retail Stockist")?.offeringIds).toEqual(["o1"]);
        const firmSegment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["stockists"] } }], true);
        expect(purchase(firmSegment, firms).some(entry => entry.name === "Wholesale Account")).toBe(true);
    });

    it("makes a wholesale account where the customers are shops that buy directly from you", () => {
        const trade = segmentOf({ setting: ["direct"], industry: ["trade"] }, [{}], true);
        expect(purchase(trade, firms).some(entry => entry.name === "Wholesale Account")).toBe(true);
        const office = segmentOf({ setting: ["direct"], industry: ["professional"] }, [{}], true);
        expect(purchase(office, firms).some(entry => entry.name === "Wholesale Account")).toBe(false);
    });

    it("asks How do you take payments? only for an Offering your own shop sells, where the Segment buys only in shops", () => {
        const segment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["own"], o38: ["card"] } }, { questions: { o40: ["stockists"], o38: ["card"] } }]);
        expect(segment.offerings.map(offering => effectiveOfferingAnswers(offering, segment, people).o38)).toEqual([["card"], undefined]);
        expect(purchase(segment, people).find(entry => entry.name === "Card")?.offeringIds).toEqual(["o0"]);
    });
});

describe("five start-ups and Lumen & Loom (the review of 2026-12-27)", () => {
    it("asks the people Segment no shop and the business Segment the businesses that sell it on", () => {
        const firm = (type: string, more: Partial<OfferingContext> = {}) => shopOf(type, { frame: "business", ...more });
        // Belfast hot sauce maker: its people buy at its kitchen door (no shop asked); delis that buy to sell on are its business Segment, a wholesale account.
        expect(offeringAsks("o40", shopOf("Physical product"), { o29: ["pickup"], o29p: ["shop"] })).toBe(false);
        const delis = segmentOf({ setting: ["direct", "shop"], industry: ["trade"] }, [{ questions: { o27: ["before"] } }], true);
        expect(purchase(delis, firms).some(entry => entry.name === "Wholesale Account")).toBe(true);
        // Wellington board game maker: game shops reached through a distributor.
        expect(ids(offeringOptions("o40", firm("Physical product", { country: "NZ" }), { o27: ["before"] }))).toEqual(["distributors", "resellers"]);
        // Winnipeg furniture made to order: interior designers resell it; no stock for a distributor.
        expect(ids(offeringOptions("o40", firm("Physical product", { country: "CA" }), { o27: ["after"] }))).toEqual(["resellers"]);
        // Adelaide meditation app for employers: software resellers first.
        expect(ids(offeringOptions("o40", firm("Digital product", { country: "AU" }), {}))[0]).toBe("resellers");
        // Cork mobile bike repair: its people Segment asks no shop; a business one, resellers only.
        expect(offeringAsks("o40", shopOf("Service", { country: "IE" }), { o29: ["inperson"], o29w: ["theirs"] })).toBe(false);
        expect(ids(offeringOptions("o40", firm("Service", { country: "IE" }), { o29: ["inperson"] }))).toEqual(["resellers"]);
    });

    it("keeps Lumen & Loom's studio for both its Offerings: the throws picked up there, the workshops at your place", () => {
        const systems = JSON.parse(lumenText).systems as Record<string, { responses?: { sectionNumber: number; value: unknown }[] }>;
        const foundation = Object.values(systems).flatMap(system => system.responses ?? []).find(entry => Array.isArray((entry.value as { segments?: unknown })?.segments));
        const segment = asBusinessFoundationValue(foundation!.value).segments[0];
        expect(segment.questions.setting).toContain("shop");
        // (The throws: picked up from your shop, studio or workshop (2026-12-27); the workshops: Where? At your place (2026-12-24). Neither ticks it again.)
        expect(segment.offerings.map(offering => offering.questions?.o40 ?? [])).toEqual([[], []]);
        expect(segment.offerings[0].questions?.o29p).toEqual(["shop"]);
        expect(segment.offerings[1].questions?.o29w).toEqual(["yours"]);
    });
});
