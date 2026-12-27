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
    it("is asked only where the Segment buys in a shop, once the Type is chosen", () => {
        expect(offeringAsks("o40", shopOf("Physical product"), {})).toBe(true);
        expect(offeringAsks("o40", shopOf("Physical product", { buysAt: ["online", "marketplace"] }), {})).toBe(false);
        expect(offeringAsks("o40", shopOf(""), {})).toBe(false);
    });

    it("hides only what an earlier answer makes impossible, and keeps a saved tick", () => {
        expect(ids(offeringOptions("o40", shopOf("Physical product"), {}))).toEqual(["own", "stockists", "concession", "distributors", "resellers"]);
        // (A service is not stocked on a shelf nor bought in volume to sell on. Its own place is Where? At your place, and another shop's space holds it only in
        // person (2026-12-24 18:41 UTC+2). A saved Your own shop or studio stays until Where? says At your place.)
        expect(ids(offeringOptions("o40", shopOf("Service"), {}))).toEqual(["resellers"]);
        expect(ids(offeringOptions("o40", shopOf("Service"), { o29: ["inperson"], o29w: ["yours"] }))).toEqual(["concession", "resellers"]);
        expect(ids(offeringOptions("o40", shopOf("Service"), { o29: ["live"], o40: ["own"] }))).toEqual(["own", "resellers"]);
        expect(ids(offeringOptions("o40", shopOf("Service"), { o29: ["inperson"], o29w: ["yours"], o40: ["own"] }))).toEqual(["concession", "resellers"]);
        // (Made after the order: no stock for a distributor; a shop can still take orders from a sample, so stockists go last.)
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { o27: ["after"] }))).toEqual(["own", "concession", "resellers", "stockists"]);
        // (A subscription renews with you.)
        expect(ids(offeringOptions("o40", shopOf("Digital product"), { o28: ["subscription"] }))).not.toEqual(expect.arrayContaining(["stockists", "distributors"]));
        // (A digital product keeps the space inside another shop, last.)
        expect(ids(offeringOptions("o40", shopOf("Digital product"), {})).slice(-1)).toEqual(["concession"]);
        expect(ids(offeringOptions("o40", shopOf("Service"), { o40: ["stockists"] }))).toContain("stockists");
        // (A Service on a subscription, in person: another shop's space and resellers stay.)
        expect(ids(offeringOptions("o40", shopOf("Service"), { o28: ["subscription"], o29: ["inperson"] }))).toEqual(["concession", "resellers"]);
    });

    it("leaves out Your own shop or studio where they pick a Physical product up from it, and sells it there (2026-12-27)", () => {
        // (From where? Your shop, studio or workshop names the place once; a saved tick drops with it; a market stall alone keeps the option.)
        const pickup = { o29: ["delivered", "pickup"], o29p: ["shop"] };
        expect(ids(offeringOptions("o40", shopOf("Physical product"), pickup))).toEqual(["stockists", "concession", "distributors", "resellers"]);
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { ...pickup, o40: ["own"] }))).not.toContain("own");
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { o29: ["pickup"], o29p: ["stall"] }))).toContain("own");
        expect(ids(offeringOptions("o40", shopOf("Physical product"), { o29: ["delivered"], o29p: ["shop"] }))).toContain("own");
        // (The Studio / Shop channel and How do you take payments? follow From where?, as they followed Your own shop or studio.)
        const bristol = segmentOf({ setting: ["shop"] }, [{ questions: { ...pickup, o40: [], o38: ["card"] } }]);
        expect(purchase(bristol, people).find(entry => entry.name === "Studio / Shop")?.offeringIds).toEqual(["o0"]);
        expect(effectiveOfferingAnswers(bristol.offerings[0], bristol, people).o38).toEqual(["card"]);
    });

    it("orders by who buys, where they are, the role, where it is given and the activity codes", () => {
        expect(ids(offeringOptions("o40", shopOf("Physical product", { frame: "business" }), {})).slice(0, 2)).toEqual(["distributors", "resellers"]);
        expect(ids(offeringOptions("o40", shopOf("Physical product", { frame: "business", industry: "trade" }), {}))[0]).toBe("distributors");
        expect(ids(offeringOptions("o40", shopOf("Physical product", { frame: "business" }), { o26: ["resell"] }))[0]).toBe("own");
        expect(ids(offeringOptions("o40", shopOf("Physical product", { frame: "business" }), { o29p: ["shop"] }))[0]).toBe("own");
        expect(ids(offeringOptions("o40", shopOf("Physical product", { frame: "open", reach: ["countries"] }), {}))[0]).toBe("distributors");
        expect(ids(offeringOptions("o40", shopOf("Digital product", { frame: "open" }), {})).slice(0, 2)).toEqual(["resellers", "distributors"]);
    });

    it("starts from the Offering before it, and unticked to none it stays none", () => {
        const segment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["stockists"] } }, {}]);
        expect(effectiveOfferingAnswers(segment.offerings[1], segment, people).o40).toEqual(["stockists"]);
        expect(offeringShown({ o40: [] }, offeringContextOf(segment.offerings[1], segment, people)).o40).toBeUndefined();
        // (The start holds only an option this Offering offers: a service takes no stockist.)
        const mixed = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["stockists"] } }, { category: "Service" }]);
        expect(effectiveOfferingAnswers(mixed.offerings[1], mixed, people).o40).toBeUndefined();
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

describe("the five scenarios of the plan (section 5) and Lumen & Loom", () => {
    it("gives each scenario its options and channels", () => {
        // Portland hot sauce maker, no shop yet: stockists; no Studio / Shop, no payments asked.
        const portland = segmentOf({ setting: ["shop"] }, [{ questions: { o27: ["before"], o40: ["stockists"] } }]);
        expect(purchase(portland, people).map(entry => entry.name)).toEqual(expect.arrayContaining(["Retail Stockist"]));
        expect(purchase(portland, people).some(entry => entry.name === "Studio / Shop")).toBe(false);
        expect(effectiveOfferingAnswers(portland.offerings[0], portland, people).o38).toBeUndefined();
        // Dublin bike repair workshop: a service at your place, sold there (Where? At your place), no stockists or distributors.
        expect(ids(offeringOptions("o40", shopOf("Service", { country: "IE" }), { o29: ["inperson"], o29w: ["yours"] }))).toEqual(["concession", "resellers"]);
        const dublin = segmentOf({ setting: ["shop"] }, [{ category: "Service", questions: { o34: ["task"], o25: ["session"], o29: ["inperson"], o29w: ["yours"], o40: [], o38: ["card"] } }]);
        expect(purchase(dublin, people).find(entry => entry.name === "Studio / Shop")?.offeringIds).toEqual(["o0"]);
        expect(effectiveOfferingAnswers(dublin.offerings[0], dublin, people).o38).toEqual(["card"]);
        // Toronto brewery selling to bottle shops: distributors first; their direct buying, a wholesale account.
        expect(ids(offeringOptions("o40", shopOf("Physical product", { country: "CA", frame: "business", industry: "trade", reach: ["countries"] }), {}))[0]).toBe("distributors");
        // Melbourne skincare: the refill pouch in no shop, the gift set in a concession.
        const melbourne = segmentOf({ setting: ["shop", "online"] }, [{}, { questions: { o40: ["concession"] } }]);
        expect(purchase(melbourne, people).find(entry => entry.name === "Concession / Shop-in-shop")?.offeringIds).toEqual(["o1"]);
        // Auckland illustrator: the printed books through resellers; the downloads keep the space inside another shop last.
        expect(ids(offeringOptions("o40", shopOf("Digital product", { country: "NZ" }), {})).slice(-1)).toEqual(["concession"]);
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
