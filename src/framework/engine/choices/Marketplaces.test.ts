import { describe, expect, it } from "vitest";
import { SEGMENT_QUESTIONS, segmentOptions, segmentQuestionsOf, type SegmentAnswers, type SegmentContext } from "./SegmentQuestions";
import { MARKETPLACES } from "./Marketplaces";
import { CHANNEL_FEE_DATA } from "../channels/ChannelFeeData";

/*
    K1 (the plan "Segment card & Business System unlock", section 2; owner's go 2026-12-23 20:37 UTC+2): the examples of its section 2.6, each answer as the
    plan gives it, and the list the founder sees, in order, with its group headings. Other always last.
*/

const question = (id: string) => SEGMENT_QUESTIONS.find(entry => entry.id === id)!;

function context(country: string, codes: string[], frame: "people" | "business", purposes: string[], relations: string[] = []): SegmentContext {
    return { country, codes, purposes, frame, stage: "launch", lifeStages: [], endsUser: false, userStages: [], relations, scales: [] };
}

/** The list as the card shows it: each heading in brackets before the marketplace that opens its group. */
function shown(answers: SegmentAnswers, at: SegmentContext): string[] {
    return segmentOptions(question("marketplaces"), answers, at, false).flatMap(option => option.heading ? ["[" + option.heading + "]", option.label] : [option.label]);
}

describe("the Segment's marketplaces (K1)", () => {

    it("Kiln & Clay, Nottingham: goods and classes, gifts and Status & Premium first, Udemy hidden for want of Learning; Wolf & Badger and OnBuy wait for their fees", () => {
        const answers = { reach: ["country"], trigger: ["seasonal"], path: ["researcher"], income: ["4"], differentiation: ["premium"], gender: ["4"], age: ["established"] };
        expect(shown(answers, context("GB", ["23410", "85520"], "people", ["gifting", "creation", "entertainment"]))).toEqual([
            "[Products]", "Not On The High Street", "Etsy", "Folksy", "Amazon", "eBay", "TikTok Shop",
            "[Classes & workshops]", "ClassBento", "Eventbrite", "Airbnb Services & Experiences", "Other"
        ]);
    });

    it("Pixel Fjord, Toronto: the games trade first, the app stores, Gumroad; no heading for one group", () => {
        const answers = { reach: ["online"], trigger: ["boredom"], path: ["recommendation"], income: ["3"] };
        expect(shown(answers, context("CA", ["513210"], "people", ["entertainment", "social"]))).toEqual(["Steam", "itch.io", "Apple App Store", "Google Play", "Gumroad", "Other"]);
    });

    it("Tidy Ledger, Wellington: a business Segment keeps Fiverr and Upwork alone", () => {
        expect(shown({ reach: ["city"] }, context("NZ", ["6932"], "business", ["compliance", "productivity"]))).toEqual(["Fiverr", "Upwork", "Other"]);
    });

    it("Willow Chair, Cork: the hair and beauty booking sites", () => {
        expect(shown({ reach: ["city"], trigger: ["need"] }, context("IE", ["96.02"], "people", ["health", "everyday"]))).toEqual(["Treatwell", "Fresha", "Other"]);
    });

    it("Northline Beats, Leeds: the fans see downloads and hired work; the agencies Fiverr and Upwork", () => {
        const codes = ["59200"];
        expect(shown({ reach: ["online"], trigger: ["boredom"], income: ["2"] }, context("GB", codes, "people", ["entertainment", "creation"]))).toEqual([
            "[Downloads & digital products]", "Bandcamp", "Envato", "Gumroad",
            "[Hired work & services]", "Fiverr", "Upwork", "PeoplePerHour", "Freelancer.com", "Other"
        ]);
        expect(shown({ reach: ["country"] }, context("GB", codes, "business", ["entertainment", "creation"]))).toEqual(["Fiverr", "Upwork", "Other"]);
    });

    it("Lumen & Loom and Quillfield, the app's examples", () => {
        const lumen = { reach: ["city"], trigger: ["seasonal"], path: ["researcher"], income: ["4"], gender: ["4"], age: ["established"], differentiation: ["premium"], marketplaces: ["etsy", "classbento"] };
        expect(shown(lumen, context("GB", ["13921", "85520"], "people", ["creation"]))).toEqual([
            "[Products]", "Not On The High Street", "Etsy", "Folksy", "Amazon", "eBay", "TikTok Shop",
            "[Classes & workshops]", "ClassBento", "Eventbrite", "Airbnb Services & Experiences", "Other"
        ]);
        expect(shown({ reach: ["region"] }, context("US", ["541512"], "business", ["productivity"]))).toEqual(["Fiverr", "Upwork", "Other"]);
    });

    it("Rules 5 to 7 for product sellers: retail codes lose the makers' marketplaces, cost first, no TikTok Shop for Active Retirees", () => {
        // (Brightloft, Manchester: an online homeware shop, 47.91, Cost-driven.)
        expect(shown({ differentiation: ["cost"], age: ["established"] }, context("GB", ["47910"], "people", ["everyday"]))).toEqual([
            "Amazon", "eBay", "Not On The High Street", "TikTok Shop", "Other"
        ]);
        // (Second-hand retail keeps Etsy, for vintage.)
        expect(shown({}, context("GB", ["47790"], "people", []))).toContain("Etsy");
        // (Hedgerow Tools, Hereford: hand-forged garden tools, 25.73, Cost-driven, Active Retirees: eBay and Amazon first among the cost ones.)
        expect(shown({ differentiation: ["cost"], age: ["active"] }, context("GB", ["25730"], "people", []))).toEqual([
            "eBay", "Amazon", "Etsy", "Folksy", "Not On The High Street", "Other"
        ]);
    });

    it("Rule 4: customers anywhere online hide the booking sites for local work; ClassBento and Eventbrite stay", () => {
        const list = shown({ reach: ["online"] }, context("GB", ["85520"], "people", []));
        expect(list).not.toContain("Airbnb Services & Experiences");
        expect(list).toEqual(expect.arrayContaining(["ClassBento", "Eventbrite"]));
        expect(shown({ reach: ["online"] }, context("GB", ["96.02"], "people", []))).toEqual(["Other"]);
    });

    it("a code that names no kind leaves every marketplace that sells in the country; a business Segment's MyTutor only for an institution", () => {
        const every = shown({}, context("GB", ["68200"], "people", []));
        expect(every).toEqual(expect.arrayContaining(["Etsy", "Steam", "ClassBento", "Udemy", "Fiverr", "Treatwell", "Rover"]));
        expect(every).not.toContain("Faire");
        expect(every).not.toContain("Trade Me");
        expect(shown({}, context("GB", ["68200"], "business", []))).not.toContain("MyTutor");
        expect(shown({}, context("GB", ["68200"], "business", [], ["rel:institution"]))).toContain("MyTutor");
    });

    it("K1b: \"On a marketplace\" says its few words, \"or app store\" where one is kept, its examples in the \"i\" (owner, 2026-12-24 14:21 UTC+2), and is not offered where none fits", () => {
        const setting = (at: SegmentContext, answers: SegmentAnswers = {}) => segmentOptions(question("setting"), answers, at, false).find(option => option.id === "marketplace")?.label;
        expect(setting(context("IE", ["96.02"], "people", []))).toBe("On a marketplace");
        expect(setting(context("CA", ["513210"], "people", []))).toBe("On a marketplace or app store");
        expect(setting(context("GB", ["96.02"], "people", []), { reach: ["online"] })).toBeUndefined();
        // (A saved tick stays while the card keeps the chosen.)
        expect(segmentOptions(question("setting"), { reach: ["online"], setting: ["marketplace"] }, context("GB", ["96.02"], "people", [])).map(option => option.id)).toContain("marketplace");
        // (Its "i" names them too.)
        const info = segmentQuestionsOf("purchasing", {}, context("IE", ["96.02"], "people", [])).find(entry => entry.id === "setting")?.info ?? [];
        expect(info).toContain("A marketplace is a site where many sellers sell, such as Treatwell or Fresha.");
    });

    it("no new marketplace is offered before its fee is checked (the plan's 2.8): Wolf & Badger, OnBuy, Redbubble, Skillshare and Domestika wait", () => {
        const waiting = ["Wolf & Badger", "OnBuy", "Redbubble", "Skillshare", "Domestika"];
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
            const every = shown({}, context(country, ["68200"], "people", []));
            expect(every.filter(name => waiting.includes(name)), country).toEqual([]);
        }
        expect(question("marketplaces").options.map(option => option.label).filter(name => waiting.includes(name))).toEqual([]);
        // (A marketplace added by K1 is offered only where its row is checked: Rover's rows are, in its four countries.)
        expect(shown({}, context("US", ["812910"], "people", []))).toEqual(["Rover", "Other"]);
    });

    it("every marketplace has a fee row in each of the six countries, so none costs nothing unseen", () => {
        for (const entry of MARKETPLACES) {
            for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
                expect(CHANNEL_FEE_DATA.some(row => row.provider === entry.provider && row.country === country), entry.provider + " " + country).toBe(true);
            }
        }
    });

});

describe("Vimeo On Demand and Substack are not marketplaces (owner, 2026-12-23 20:35 and 2026-12-24 22:41 UTC+2)", () => {
    it("are gone from the one list, the fee rows and the Marketplace subchannels", async () => {
        const { BUSINESS_CHANNEL_CATEGORIES } = await import("../businessFoundation/channelCategories");
        const gone = ["Vimeo On Demand", "Substack"];
        expect(MARKETPLACES.filter(entry => gone.includes(entry.provider) || entry.id === "vimeo" || entry.id === "substack")).toEqual([]);
        expect(CHANNEL_FEE_DATA.filter(row => gone.includes(row.provider))).toEqual([]);
        const subchannels = BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === "Marketplace")!.channels.map(channel => channel.label);
        expect(subchannels.filter(label => gone.includes(label))).toEqual([]);
    });
});
