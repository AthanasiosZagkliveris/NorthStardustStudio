import { describe, expect, it } from "vitest";
import { asBusinessCompetitor } from "../answers/AnswerBusinessFoundation";
import { competitorReviewStarts, marketPosition, offeringCompetitors } from "./CompetitorQuestions";
import { COMPETITOR_CHANNEL_OPTIONS, COMPETITOR_SUBCHANNELS } from "./CompetitorQuestions";

import {
    competitorAsks,
    competitorOtherList,
    competitorOtherRemove,
    competitorOtherSettle,
    competitorOtherSettleAll,
    competitorOtherTick,
    competitorOthers,
    otherMatch,
    competitorOpenings,
    competitorRate,
    competitorRatings,
    competitorSettle,
    competitorWording,
    hardToBeat,
    clearOpenings,
    shownOpenings,
    bandTone,
    valueProfiles,
    competitorValueRows,
    industryOfActivity,
    reviewPlatformOrder,
    differentiationSourceCards,
    namesInSentence
} from "./CompetitorQuestions";

const none = { profiles: [], others: [] };
const ids = (list: readonly { id: string }[]) => list.map(entry => entry.id);

describe("what each type of competitor is asked (Questions 14)", () => {

    it("asks a rival business everything, a substitute no size or reach, the others the ratings only", () => {
        expect(["k1", "k2", "k3", "k4", "k5", "k6", "k7", "k8", "k9", "k10"].every(id => competitorAsks("direct", id as never))).toBe(true);
        expect(competitorAsks("substitutes", "k3")).toBe(false);
        expect(competitorAsks("substitutes", "k5")).toBe(false);
        expect(competitorAsks("substitutes", "k6")).toBe(true);
        expect(["k1", "k2", "k3", "k4", "k5", "k6", "k7"].some(id => competitorAsks("internal", id as never))).toBe(false);
        expect(["k8", "k9", "k10"].every(id => competitorAsks("status-quo", id as never))).toBe(true);
        // No type chosen yet: asked as a direct competitor.
        expect(competitorAsks("", "k5")).toBe(true);
    });

    it("words each question for its type", () => {
        expect(competitorWording("direct", "k1")).toBe("What do they offer?");
        expect(competitorWording("indirect", "k1")).toBe("What do they offer?");
        expect(competitorWording("substitutes", "k1")).toBe("What form does this alternative take?");
        expect(competitorWording("internal", "k8")).toBe("How does doing it themselves do on what matters most to your customers?");
        expect(competitorWording("status-quo", "k9")).toBe("How could each change affect customers who do nothing?");
    });

    it("removes, on the next choice, the answers of the questions a new type does not ask", () => {
        const answers = { k3: ["small"], k5: ["website"], k7: ["loyalty"], "k7-rating": ["purchase:2"], k8: [], "k8-rating": ["speed:4"] };
        expect(competitorSettle(answers, "substitutes")).toEqual({ "k7-rating": ["purchase:2"], "k8-rating": ["speed:4"] });
        expect(competitorSettle(answers, "status-quo")).toEqual({ "k8-rating": ["speed:4"] });
        // K7's loyalty ticks (removed 2026-11-04) are dropped.
        expect(competitorSettle(answers, "direct")).toEqual({ k3: ["small"], k5: ["website"], "k7-rating": ["purchase:2"], "k8-rating": ["speed:4"] });
    });

    it("keeps a platform's rating only while it is ticked, and nothing outside 1 to 5", () => {
        const rated = competitorRate({ k6: ["google"] }, "k6", "google", 4);
        expect(competitorRatings(rated, "k6")).toEqual({ google: 4 });
        // (Unticked to none, K6 stays none: its starts from K5 do not come back; owner, 2026-11-18.)
        expect(competitorSettle({ ...rated, k6: [] }, "direct")).toEqual({ k6: [] });
        expect(competitorSettle({ k6: ["google"], "k6-rating": ["google:7"] }, "direct")).toEqual({ k6: ["google"] });
        expect(competitorRate(rated, "k6", "google", undefined)["k6-rating"]).toBeUndefined();
    });

});

describe("the review platforms in the order of the App User's industry and country (L18)", () => {

    it("reads the industry from the first activity's code, through the crosswalk L7", () => {
        expect(industryOfActivity("GB", "13921")).toBe("manufacturing");
        expect(industryOfActivity("GB", "56101")).toBe("hospitality");
        expect(industryOfActivity("US", "722511")).toBe("hospitality");
        expect(industryOfActivity("CA", "541511")).toBe("professional");
        expect(industryOfActivity("AU", "4511")).toBe("hospitality");
        expect(industryOfActivity("NZ", "H451100")).toBe("hospitality");
        expect(industryOfActivity("GB", "")).toBeUndefined();
    });

    it("puts Google and Facebook first, then the industry's, then the country's; the rest after them", () => {
        expect(ids(reviewPlatformOrder("GB", "13921").first)).toEqual(["google", "facebook", "marketplace", "trustpilot"]);
        expect(ids(reviewPlatformOrder("US", "511210").first)).toEqual(["google", "facebook", "g2", "capterra", "app-store", "apple-maps", "yelp", "bbb"]);
        expect(ids(reviewPlatformOrder("AU", "4511").first)).toEqual(["google", "facebook", "opentable", "food-delivery", "tripadvisor", "trustpilot", "productreview"]);
        // Outside the six countries: Trustpilot; Japan's restaurants: Tabelog.
        expect(ids(reviewPlatformOrder("JP", "5610").first)).toEqual(["google", "facebook", "opentable", "food-delivery", "tripadvisor", "tabelog", "trustpilot"]);
        expect(ids(reviewPlatformOrder("DE", "6201").first)).toEqual(["google", "facebook", "g2", "capterra", "app-store", "omr", "trustpilot"]);
        // Hospitality by the activity code (owner, 2026-11-09): a café (food and drink) against a hotel (accommodation), in each scheme.
        const food = ["google", "facebook", "opentable", "food-delivery", "tripadvisor"];
        const rooms = ["google", "facebook", "booking", "airbnb", "tripadvisor"];
        expect(ids(reviewPlatformOrder("GB", "56102").first)).toEqual([...food, "trustpilot"]);
        expect(ids(reviewPlatformOrder("GB", "55100").first)).toEqual([...rooms, "trustpilot"]);
        expect(ids(reviewPlatformOrder("IE", "5630").first)).toEqual([...food, "trustpilot"]);
        expect(ids(reviewPlatformOrder("US", "722515").first)).toEqual([...food, "apple-maps", "yelp", "bbb"]);
        expect(ids(reviewPlatformOrder("CA", "721111").first)).toEqual([...rooms, "yelp", "bbb"]);
        expect(ids(reviewPlatformOrder("NZ", "H440000").first)).toEqual([...rooms, "trustpilot"]);
        expect(ids(reviewPlatformOrder("GB", "55100").rest)).toContain("opentable");
        // The kind not known from the code (NAICS 72 alone): every hospitality platform, in the list's order.
        expect(ids(reviewPlatformOrder("US", "72").first)).toEqual(["google", "facebook", "tripadvisor", "booking", "airbnb", "opentable", "food-delivery", "apple-maps", "yelp", "bbb"]);
        // Nothing known: the two first, the rest after them.
        const unknown = reviewPlatformOrder("", "");
        expect(ids(unknown.first)).toEqual(["google", "facebook"]);
        expect(unknown.rest).toHaveLength(19);
    });

});

describe("K10: the openings, from the card's own answers", () => {

    const profiles = [{ b1: ["speed", "lower-price"], "b1-rating": ["speed:5"] }];

    it("scores the values (5 − rating) × weight and words each by its rating", () => {
        const answers = { "k8-rating": ["speed:3", "lower-price:2", "good-support:4", "expert-knowledge:4", "quality-and-results:5"] };
        const openings = competitorOpenings(answers, "direct", { profiles, others: [] });
        // Speed: (5-3) x 5 = 10; Lower price: (5-2) x 2 = 6; Good support 4, not a B1 value: no option; Quality 5: no option.
        expect(openings.map(opening => opening.label)).toEqual(["Be known for speed", "Offer lower prices"]);
        expect(hardToBeat("Etsy weavers", answers)).toEqual(["Etsy weavers is hard to beat on quality, so compete elsewhere."]);
        // A B1 value rated 4 is matched.
        expect(competitorOpenings({ "k8-rating": ["speed:4"] }, "direct", { profiles, others: [] }).map(opening => opening.label)).toEqual(["Match them on speed"]);
    });

    it("breaks a tie by how many of the Segment's competitors rate the value low", () => {
        const others = [{ "k8-rating": ["good-support:1"] }];
        const openings = competitorOpenings({ "k8-rating": ["expert-knowledge:2", "good-support:2"] }, "direct", { profiles: [], others });
        expect(openings.map(opening => opening.id)).toEqual(["better:good-support", "better:expert-knowledge"]);
    });

    it("reads the stages, the reviews, the growth and the changes", () => {
        const answers = { "k7-rating": ["purchase:2", "delivery:4"], k6: ["google"], "k6-rating": ["google:3"], k4: ["2"], "k9-rating": ["technology:5", "economy:1", "society:3"] };
        expect(competitorOpenings(answers, "direct", none).map(opening => opening.label)).toEqual([
            "Make buying easier",
            "Win over their unhappy customers",
            "Win the customers they are losing",
            "Make the most of changes in technology",
            "Prepare for changes in the economy"
        ]);
        // A substitute's unhappy customers are this alternative's.
        expect(competitorOpenings(answers, "substitutes", none).find(opening => opening.id === "unhappy")?.label).toBe("Win over this alternative's unhappy customers");
        // Nothing answered: no openings.
        expect(competitorOpenings({}, "direct", none)).toEqual([]);
    });

    it("words the status quo's and the internal solution's openings for what they are", () => {
        const answers = { "k8-rating": ["lower-price:5", "speed:1"], "k9-rating": ["regulation:2"] };
        expect(competitorOpenings(answers, "status-quo", none).map(opening => opening.label)).toEqual(["Show what doing nothing costs them in speed", "Use changes in rules and law as a reason to act now"]);
        expect(competitorOpenings({ "k8-rating": ["speed:2"] }, "internal", none).map(opening => opening.label)).toEqual(["Be faster", "Make it easier than doing it themselves"]);
    });

});

describe("Customer Acquisition and Other (owner, 2026-11-04)", () => {

    it("keeps a channel's sub-channels while it is ticked, and opens where the customers are and the competitor is not", () => {
        const answers = { k5: ["social-media", "in-person"], "k5-sub": ["social-media:instagram", "in-person:market", "marketplace:etsy", "social-media:nope"], "k5-rating": ["social-media:2"] };
        // The rating of a channel (removed) goes; a sub-channel stays only under a ticked channel and from its list.
        expect(competitorSettle(answers, "direct")).toEqual({ k5: ["social-media", "in-person"], "k5-sub": ["social-media:instagram", "in-person:market"] });
        expect(competitorSettle({ ...answers, k5: ["in-person"] }, "direct")["k5-sub"]).toEqual(["in-person:market"]);
        // The Profiles use Instagram, TikTok, a Discord and workshops: the competitor is on Instagram and at markets.
        const profiles = [{ c2: ["instagram", "tiktok"], c3: ["discord"], c4: ["workshop"] }];
        expect(competitorOpenings(answers, "direct", { profiles, others: [] }).map(opening => opening.label)).toEqual([
            "Reach customers on TikTok",
            "Reach customers on Discord",
            "Meet customers at workshops and classes"
        ]);
        // K5 unanswered: no channel openings.
        expect(competitorOpenings({}, "direct", { profiles, others: [] })).toEqual([]);
    });

    it("keeps an Other row while Other is ticked; a name that means a listed item becomes it, its rating kept", () => {
        let answers = competitorOtherTick({}, "k6", true);
        expect(competitorOthers(answers, "k6")).toEqual([""]);
        answers = competitorRate(competitorOtherList(answers, "k6", ["  Etsy "], [0]), "k6", "other-0", 3);
        answers = competitorOtherSettle(answers, "k6", 0);
        expect(answers.k6).toEqual(["marketplace"]);
        expect(competitorRatings(answers, "k6")).toEqual({ marketplace: 3 });
        expect(competitorOthers(answers, "k6")).toEqual([]);
        // A name that is no listed item stays an Other row, rated, and is a platform as the others are.
        answers = competitorRate(competitorOtherList(competitorOtherTick({}, "k6", true), "k6", ["Houzz UK forum"], [0]), "k6", "other-0", 2);
        expect(competitorOtherSettle(answers, "k6", 0)).toBe(answers);
        expect(competitorSettle(answers, "direct")).toEqual({ "k6-other": ["Houzz UK forum"], "k6-rating": ["other-0:2"] });
        expect(competitorOpenings(answers, "direct", none).map(opening => opening.id)).toEqual(["unhappy"]);
        // Unticked: the rows and their ratings go.
        expect(competitorSettle(competitorOtherTick(answers, "k6", false), "direct")).toEqual({});
    });

    it("keeps K6's Other as a numbered list: a rating moves with its line, an emptied or removed line loses it, a finished line that means a platform becomes it", () => {
        let answers = competitorOtherTick({}, "k6", true);
        answers = competitorOtherList(answers, "k6", ["Forum", ""], [0, -1]);
        answers = competitorRate(answers, "k6", "other-0", 2);
        answers = competitorOtherList(answers, "k6", ["Forum", "Blog"], [0, 1]);
        answers = competitorRate(answers, "k6", "other-1", 5);
        // A line opened above: both ratings move down with their lines.
        answers = competitorOtherList(answers, "k6", ["", "Forum", "Blog"], [-1, 0, 1]);
        expect(competitorRatings(answers, "k6")).toEqual({ "other-1": 2, "other-2": 5 });
        // A line emptied loses its rating; a line removed takes its rating with it.
        expect(competitorRatings(competitorOtherList(answers, "k6", ["", "", "Blog"], [0, 1, 2]), "k6")).toEqual({ "other-2": 5 });
        expect(competitorRatings(competitorOtherList(answers, "k6", ["", "Blog"], [0, 2]), "k6")).toEqual({ "other-1": 5 });
        // A line not being typed into that means a platform becomes it, its rating kept; the line being typed into waits for the list to be left.
        let typed = competitorRate(competitorOtherList(competitorOtherTick({}, "k6", true), "k6", ["Trustpilot"], [0]), "k6", "other-0", 4);
        expect(typed.k6).toBeUndefined();
        typed = competitorOtherList(typed, "k6", ["Trustpilot", ""], [0, -1]);
        expect(typed.k6).toEqual(["trustpilot"]);
        expect(competitorRatings(typed, "k6")).toEqual({ trustpilot: 4 });
        expect(competitorOthers(typed, "k6")).toEqual([""]);
        // Left: every line settled, one row kept while Other is ticked.
        const left = competitorOtherSettleAll(competitorOtherList(competitorOtherTick({}, "k6", true), "k6", ["Google Maps"], [0]), "k6");
        expect(left.k6).toEqual(["google"]);
        expect(competitorOthers(left, "k6")).toEqual([""]);
    });

    it("keeps K8 to the listed values: a value once written under Other is dropped", () => {
        const answers = { "k8-other": ["Local sourcing"], "k8-rating": ["other-0:2", "speed:2"] };
        expect(competitorSettle(answers, "direct")).toEqual({ "k8-rating": ["speed:2"] });
        expect(competitorOpenings(answers, "direct", none).map(opening => opening.value)).toEqual(["speed"]);
        expect(hardToBeat("Them", { "k8-rating": ["other-0:5"] })).toEqual([]);
        expect(otherMatch("k6", "Google Maps")).toBe("google");
        // Removing a platform row moves the later rows' ratings up.
        const one = competitorRate(competitorOtherList(competitorOtherTick({}, "k6", true), "k6", ["Forum"], [0]), "k6", "other-0", 2);
        const two = competitorRate(competitorOtherList(one, "k6", ["Forum", "Blog"], [0, -1]), "k6", "other-1", 4);
        expect(competitorRatings(competitorOtherRemove(two, "k6", 0), "k6")).toEqual({ "other-0": 4 });
    });

    it("finds a value every Competitor is weak on and a Profile rates Essential, and puts its opening first", () => {
        const profiles = [{ b1: ["speed", "good-support"], "b1-rating": ["speed:5", "good-support:4"] }];
        const one = { "k8-rating": ["speed:2", "good-support:1", "lower-price:1"] };
        const two = { "k8-rating": ["speed:1", "good-support:2"] };
        // Speed: Essential, and both rate it 1 or 2. Support: rated 4, not Essential. Low price: no Profile ticks it.
        expect(clearOpenings(profiles, [one, two])).toEqual(["speed"]);
        // One Competitor rated 3: no opening. One not rated: no opening. No Competitor: no opening.
        expect(clearOpenings(profiles, [one, { "k8-rating": ["speed:3"] }])).toEqual([]);
        expect(clearOpenings(profiles, [one, {}])).toEqual([]);
        expect(clearOpenings(profiles, [])).toEqual([]);
        // Its option comes first, even where another scores higher.
        const ids = competitorOpenings({ "k8-rating": ["speed:2", "lower-price:1"] }, "direct", { profiles: [{ b1: ["speed", "lower-price"], "b1-rating": ["speed:5", "lower-price:5"] }], others: [{ "k8-rating": ["speed:1", "lower-price:4"] }] }).map(opening => opening.id);
        expect(ids[0]).toBe("better:speed");
    });

    it("shows the first six openings, and any already ticked", () => {
        const many = Array.from({ length: 9 }, (_entry, at) => ({ id: "o" + at, label: "Opening " + at }));
        expect(shownOpenings(many, []).map(opening => opening.id)).toEqual(["o0", "o1", "o2", "o3", "o4", "o5"]);
        expect(shownOpenings(many, ["o8"]).map(opening => opening.id)).toEqual(["o0", "o1", "o2", "o3", "o4", "o5", "o8"]);
    });

    it("reads the four SWOT boxes as two notes, the second box joined in as its own line", () => {
        const both = asBusinessCompetitor({ strengths: "Big budgets.", weaknesses: "Slow.", opportunities: "", threats: "New rivals." });
        expect([both.strengths, both.weaknesses]).toEqual(["Strengths: Big budgets.\nWeaknesses: Slow.", ""]);
        expect([both.opportunities, both.threats]).toEqual(["Threats: New rivals.", ""]);
        // One note already: kept as written, read again unchanged.
        const one = asBusinessCompetitor({ strengths: "Big budgets, but slow.", opportunities: "A new market." });
        expect([one.strengths, one.opportunities]).toEqual(["Big budgets, but slow.", "A new market."]);
        expect(asBusinessCompetitor(both).strengths).toBe(both.strengths);
    });

    it("reads answers saved before K6 (attract) went under the new numbers", () => {
        const older = asBusinessCompetitor({ questions: { k5: ["website"], k6: ["trial"], k7: ["google"], "k7-rating": ["google:4"], "k8-rating": ["purchase:2"], "k9-rating": ["speed:2", "other-0:5"], "k9-other": ["Story"], "k10-rating": ["economy:1"], k11: ["better:speed"] } });
        expect(older.questions).toEqual({ k5: ["website"], k6: ["google"], "k6-rating": ["google:4"], "k7-rating": ["purchase:2"], "k8-rating": ["speed:2"], "k9-rating": ["economy:1"], k10: ["better:speed"] });
        // Answers already on the new numbers are read as they are.
        const current = { k6: ["google"], "k8-rating": ["speed:2"], "k9-rating": ["economy:1"], k10: ["better:speed"] };
        expect(asBusinessCompetitor({ questions: current }).questions).toEqual(current);
    });

    it("shows every value, the Segment's Profiles' B1 values first, the highest rated first", () => {
        const profiles = [
            { b1: ["speed", "lower-price"], "b1-rating": ["speed:3", "lower-price:5"] },
            { b1: ["speed", "good-support"], "b1-rating": ["speed:3", "good-support:3"] }
        ];
        // Lower price 5; Speed 3 twice before Good support 3 once; then the rest of L1 in its order.
        const rows = competitorValueRows({ profiles }).map(value => value.id);
        expect(rows.slice(0, 4)).toEqual(["lower-price", "speed", "good-support", "ease-and-convenience"]);
        expect(rows.length).toBe(10);
        // The band is the number of Profiles that chose a value, not their ratings: 1, 2, 3, then 4 or more (owner, 2026-11-04).
        expect(["speed", "lower-price", "ease-and-convenience"].map(value => bandTone(valueProfiles(value, { profiles })))).toEqual([2, 1, 0]);
        expect([0, 1, 3, 4, 7].map(bandTone)).toEqual([0, 1, 3, 4, 4]);
        // Every rated value is read, the Profiles' or not.
        const answers = { "k8-rating": ["expert-knowledge:1", "speed:5"] };
        expect(competitorOpenings(answers, "direct", { profiles, others: [] }).map(opening => opening.id)).toEqual(["better:expert-knowledge"]);
        expect(hardToBeat("Them", answers, { profiles })).toEqual(["Them is hard to beat on speed, so compete elsewhere."]);
    });

});

/* Phase 5, P5 (owner, 2026-11-08): K3 held back while Planning, its saved answer kept. */
describe("K3 held back while Planning", () => {
    it("is not asked by the card while Planning (an empty stage too), is asked from Launching, and keeps its saved answer", () => {
        expect(competitorAsks("direct", "k3", { stage: "plan" })).toBe(false);
        expect(competitorAsks("direct", "k3", { stage: undefined })).toBe(false);
        expect(competitorAsks("direct", "k3", { stage: "launch" })).toBe(true);
        expect(competitorAsks("direct", "k2", { stage: "plan" })).toBe(true);
        expect(competitorSettle({ k3: ["small"] }, "direct")).toEqual({ k3: ["small"] });
    });
});

describe("K14's options say which competitors each start came from (owner, 2026-11-09)", () => {

    it("names, in the competitors' order, those whose K10 ticks argue for each Differentiation", () => {
        const sources = differentiationSourceCards([
            { id: "k", name: "Kvadrat", questions: { k10: ["better:lower-price", "standout:good-support"] } },
            { id: "c2", name: " ", questions: { k10: ["better:lower-price", "reach:online"] } },
            { id: "dg", name: "Designers Guild", questions: { k10: ["stage:support"] } }
        ]);
        expect(sources).toEqual({
            cost: [{ id: "k", name: "Kvadrat" }, { id: "c2", name: "Competitor 2" }],
            personal: [{ id: "k", name: "Kvadrat" }, { id: "dg", name: "Designers Guild" }]
        });
        expect([namesInSentence(["A"]), namesInSentence(["A", "B"]), namesInSentence(["A", "B", "C"])]).toEqual(["A", "A and B", "A, B and C"]);
    });

});

describe("2.15: K6's rows from K5", () => {
    it("ticks the Marketplace and Facebook rows where they reach customers there, while K6 is never answered", () => {
        expect(competitorReviewStarts({ k5: ["marketplace", "social-media"], "k5-sub": ["social-media:facebook"] })).toEqual(["marketplace", "facebook"]);
        expect(competitorReviewStarts({ k5: ["marketplace"], k6: ["google"] })).toEqual(["google"]);
    });
});

describe("K5: every channel a competitor uses opens its list of subchannels", () => {
    it("gives each of K5's channels a list, Online / live's the live tools", () => {
        expect(COMPETITOR_CHANNEL_OPTIONS.filter(option => (COMPETITOR_SUBCHANNELS[option.id] ?? []).length === 0).map(option => option.id)).toEqual([]);
        expect(COMPETITOR_SUBCHANNELS["online-live"].map(option => option.label)).toEqual(["Zoom", "Google Meet", "Microsoft Teams", "Live Stream"]);
        expect(COMPETITOR_SUBCHANNELS.email.map(option => option.label)).toContain("Newsletter");
    });
});

describe("offeringCompetitors and marketPosition (Questions 20 s12)", () => {
    const competitor = (name: string, k1: string[], k16: string[], k8: string[] = [], k15 = ["50", "100"]) => ({ name, type: "direct", questions: { k1, k16, k15, "k8-rating": k8 } });
    const offerings = [
        { id: "cushions", category: "Physical product", needsAddressed: ["warm", "lasting"], questions: { o4: ["quality-and-results"] } },
        { id: "throws", category: "Physical product", needsAddressed: ["warm", "big"], questions: { o4: ["trust-and-reputation"] } },
        { id: "workshops", category: "Service", needsAddressed: ["learn"], questions: { o4: [] } }
    ];

    it("keeps the competitors of the same kind that meet the Offering's needs, each with the Offering it is closest to", () => {
        const all = [
            competitor("Cushion studio", ["Physical product"], ["warm", "lasting"]),
            competitor("Throw mill", ["Physical product"], ["warm", "big"]),
            competitor("Blanket shop", ["Physical product"], ["warm"]),
            competitor("Weaving school", ["Service"], ["learn"])
        ];
        expect(offeringCompetitors(all, offerings, "cushions").competitors.map(entry => entry.name)).toEqual(["Cushion studio", "Blanket shop"]);
        expect(offeringCompetitors(all, offerings, "throws").competitors.map(entry => entry.name)).toEqual(["Throw mill", "Blanket shop"]);
        expect(offeringCompetitors(all, offerings, "workshops").competitors.map(entry => entry.name)).toEqual(["Weaving school"]);
    });

    it("places the price by the Offering's strengths against the competitors' ratings", () => {
        expect(marketPosition([competitor("A", [], [], ["quality-and-results:2"])], ["quality-and-results"])).toEqual({ position: "upper", criteria: ["quality-and-results"] });
        expect(marketPosition([competitor("A", [], [], ["quality-and-results:4"])], ["quality-and-results"]).position).toBe("middle");
        expect(marketPosition([], ["lower-price"]).position).toBe("lower");
    });
});
