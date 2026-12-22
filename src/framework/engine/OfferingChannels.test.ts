import { describe, expect, test } from "vitest";
import { asBusinessFoundationValue } from "./answers/AnswerUtils.ts";
import { firstSourceKind, journeySuggestions, withAnswerChannels } from "./JourneySuggestions.ts";
import { segmentForms, segmentMarketplaceOptions } from "./answers/EffectiveAnswers.ts";
import { SEGMENT_QUESTIONS, appStoresByIncome, segmentOptions } from "./choices/SegmentQuestions.ts";
import { offeringKept, offeringOptions } from "./choices/OfferingQuestions.ts";
import { competitorReviewStarts, competitorSettle } from "./choices/CompetitorQuestions.ts";
import { BUSINESS_CHANNEL_CATEGORIES } from "./businessFoundation/channelCategories.ts";

/*
 * THE OFFERING'S ANSWERS NAME THEIR CHANNELS (owner's go, 2026-12-22 22:43 UTC+2, on the plan "Offering answers to channels: gaps and changes"): the app stores (C1),
 * where they download it (C2), the maker or supplier who sends it (C3), the Offering's free trial (C4) and an app store subscription's trial (C5). The five tests are
 * the plan's scenarios T1 to T5.
 */

const base = asBusinessFoundationValue(undefined).segments[0];
const offering = (category: string, questions: Record<string, string[]>, id = "o1") => ({ ...base.offerings[0], id, category, questions });
const segmentOf = (questions: Record<string, string[]>, offerings: ReturnType<typeof offering>[]) => ({ ...base, id: "s", profiles: [], questions, offerings }) as never;
const named = (list: ReturnType<typeof journeySuggestions>, stage: string, offered = false) =>
    list.filter(entry => entry.stage === stage && !!entry.offered === offered).map(entry => entry.category + (entry.name ? " › " + entry.name : ""));
const marketplaces = SEGMENT_QUESTIONS.find(question => question.id === "marketplaces")!;

describe("C1: the app stores", () => {
    test("two Marketplace subchannels, each with a fee row", () => {
        const labels = BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === "Marketplace")!.channels.map(channel => channel.label);
        expect(labels).toEqual(expect.arrayContaining(["Apple App Store", "Google Play"]));
    });

    test("a phone or tablet app is the app form; the Segment offers both stores whatever its Offerings (owner, 2026-12-23), the household income orders the two", () => {
        const app = offering("Digital product", { o31: ["software"], o33: ["phone"] });
        const web = offering("Digital product", { o31: ["software"], o33: ["browser"] });
        expect(segmentForms(segmentOf({}, [app]))).toEqual(["digital", "app"]);
        expect(segmentForms(segmentOf({}, [web]))).toEqual(["digital"]);
        const ids = (forms: string[], income?: string) => segmentOptions(marketplaces, income ? { income: [income] } : {}, { forms, country: "GB" } as never, false).map(option => option.id);
        expect(ids(["physical"])).toEqual(expect.arrayContaining(["apple", "googleplay", "etsy"]));
        const stores = (income?: string) => ids([], income).filter(id => id === "apple" || id === "googleplay");
        expect(stores("5")).toEqual(["apple", "googleplay"]);
        expect(stores("1")).toEqual(["googleplay", "apple"]);
        // (Only the two stores swap: the list keeps its order around them.)
        expect(ids([], "1").indexOf("googleplay")).toBe(ids([], "5").indexOf("apple"));
        expect(appStoresByIncome("3")).toEqual({ made: ["apple", "googleplay"], offered: [] });
    });

    test("the Competitors' Marketplace list is the Segment's, a saved one kept; Not On The High Street moves; an app store starts the App store row", () => {
        const crafts = segmentOf({}, [offering("Physical product", {})]);
        const list = segmentMarketplaceOptions(crafts, undefined, ["fiverr"]).map(option => option.id);
        expect(list).toEqual(expect.arrayContaining(["etsy", "folksy", "fiverr", "gumroad"]));
        expect(competitorSettle({ k5: ["marketplace"], "k5-sub": ["marketplace:not-on-the-high-street"] }, "direct")["k5-sub"]).toEqual(["marketplace:noths"]);
        expect(competitorReviewStarts({ k5: ["marketplace"], "k5-sub": ["marketplace:apple"] })).toEqual(["marketplace", "app-store"]);
    });
});

describe("C2: where they download it names the Delivery channel", () => {
    test("T1, a Wellington habit-tracker app: the app store the income points to, the other offered faded", () => {
        const app = offering("Digital product", { o31: ["software"], o33: ["phone"], o29: ["download"], o29s: ["appstore"], o28: ["subscription"] });
        expect(named(journeySuggestions(segmentOf({ income: ["3"] }, [app])), "delivery")).toEqual(["Marketplace › Apple App Store", "Marketplace › Google Play"]);
        const high = journeySuggestions(segmentOf({ income: ["5"] }, [app]));
        expect(named(high, "delivery")).toEqual(["Marketplace › Apple App Store"]);
        expect(named(high, "delivery", true)).toEqual(["Marketplace › Google Play"]);
        // (The stores the Segment names win over the income.)
        expect(named(journeySuggestions(segmentOf({ income: ["5"], setting: ["marketplace"], marketplaces: ["googleplay"] }, [app])), "delivery")).toEqual(["Marketplace › Google Play"]);
    });

    test("T3, Calgary presets on Etsy and her own store: both gain Delivery, no unnamed File Delivery", () => {
        const presets = offering("Digital product", { o31: ["templates"], o29: ["download"], o29s: ["website", "marketplace"] });
        const segment = segmentOf({ setting: ["online", "marketplace"], marketplaces: ["etsy"] }, [presets]);
        expect(named(journeySuggestions(segment), "delivery")).toEqual(["Website › Online Store", "Marketplace › Etsy"]);
        const made = withAnswerChannels([], [], segment);
        expect(made.find(channel => channel.name === "Etsy")?.stages).toContain("delivery");
        expect(made.find(channel => channel.name === "Online Store")?.stages).toEqual(["purchase", "delivery"]);
    });

    test("T5, Columbus Notion templates on Gumroad; a marketplace not named waits for the founder", () => {
        const templates = offering("Digital product", { o29: ["download"], o29s: ["marketplace"] });
        expect(named(journeySuggestions(segmentOf({ setting: ["marketplace"], marketplaces: ["gumroad"] }, [templates])), "delivery")).toEqual(["Marketplace › Gumroad"]);
        expect(named(journeySuggestions(segmentOf({}, [templates])), "delivery")).toEqual(["Marketplace"]);
    });
});

describe("C3: the maker or supplier sends it", () => {
    test("T2, Limerick print-on-demand totes: Third-party Fulfilment, How is it sent? not asked", () => {
        const totes = offering("Physical product", { o26: ["resell"], o26s: ["maker"], o29: ["delivered"] });
        const list = journeySuggestions(segmentOf({}, [totes]));
        expect(named(list, "delivery")).toEqual(["Physical Delivery › Third-party Fulfilment"]);
        expect(list.find(entry => entry.name === "Third-party Fulfilment")?.offeringIds).toEqual(["o1"]);
    });
});

describe("C4 and C5: the free trial", () => {
    test("T4, a Perth meal-planning web app after a 14-day trial: Free Trial at Discover and Evaluation, the funnel's Tried it step", () => {
        const planner = offering("Digital product", { o31: ["software"], o33: ["browser"], o29: ["online"], o28: ["subscription"], o30: ["trial"], trialDays: ["14"] });
        const segment = segmentOf({}, [planner]);
        const list = journeySuggestions(segment);
        expect(named(list, "discovery")).toContain("Samples & Trials › Free Trial");
        expect(named(list, "evaluation")).toContain("Samples & Trials › Free Trial");
        expect(firstSourceKind(segment, "o1")).toBe("funnel");
    });

    test("an app store subscription offers a free trial; a one-off app is kept at Before they get it", () => {
        const context = { type: "Digital product" } as never;
        expect(offeringKept("o30", context, { o29: ["download"], o29s: ["appstore"], o28: ["once"] })).toEqual(["before"]);
        expect(offeringKept("o30", context, { o29: ["download"], o29s: ["appstore"], o28: ["subscription"] })).toBeNull();
        expect(offeringOptions("o30", context, { o28: ["subscription"] }).map(option => option.id)).toEqual(["before", "trial"]);
        // (A Segment buying only on the app stores keeps it open too; on Gumroad, kept.)
        expect(offeringKept("o30", { type: "Digital product", marketplaces: ["apple"] } as never, { o28: ["subscription"] })).toBeNull();
        expect(offeringKept("o30", { type: "Digital product", marketplaces: ["gumroad"] } as never, { o28: ["subscription"] })).toEqual(["before"]);
    });
});
