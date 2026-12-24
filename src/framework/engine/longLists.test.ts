import { describe, expect, it } from "vitest";

import { SEGMENT_QUESTIONS, segmentOptions, type SegmentContext } from "./choices/SegmentQuestions";
import { PROFILE_QUESTIONS, profileOptionsShown } from "./choices/ProfileQuestions";
import { offeringOptionsWith, offeringReachNote, offeringShown } from "./choices/OfferingQuestions";
import { competitorChannelOptions } from "./choices/CompetitorQuestions";

/* Long lists filtered, ordered and grouped by the answers above them, and the reach (the open decisions and gaps, Group 4b; owner, 2026-11-17). */
const OPEN: SegmentContext = { frame: "open", stage: "manage", lifeStages: [], endsUser: false, userStages: [], relations: [], scales: [] };
const ids = (list: readonly { id: string }[]) => list.map(option => option.id);
const segmentQuestion = (id: string) => SEGMENT_QUESTIONS.find(entry => entry.id === id)!;

describe("the Segment's long lists", () => {

    it("offers every marketplace that sells in the country, whatever the Offerings' forms (owner, 2026-12-23: the Segment narrows the Offering), Other always", () => {
        const offered = (forms: string[]) => ids(segmentOptions(segmentQuestion("marketplaces"), {}, { ...OPEN, forms }, false));
        expect(offered(["physical"])).toEqual(offered([]));
        expect(offered(["service"])).toEqual(offered([]));
        // (K1, 2026-12-23: the 43 marketplaces of the plan's 2.2, Faire for businesses only, five waiting for their fees (Wolf & Badger, OnBuy, Redbubble,
        // Skillshare, Domestika); Other. Vimeo On Demand and Substack, not marketplaces, removed from the list (owner, 2026-12-24 22:41 UTC+2).)
        expect(offered([])).toHaveLength(40);
        expect(offered([])).not.toContain("faire");
        expect(offered([])).not.toContain("vimeo");
        expect(offered([])).not.toContain("substack");
        expect(offered([])[offered([]).length - 1]).toBe("other");
    });

});

describe("the Profile's social media (C2)", () => {
    it("puts LinkedIn first for a business Segment, TikTok and Instagram for customers under 25", () => {
        const c2 = PROFILE_QUESTIONS.find(question => question.id === "c2")!;
        expect(ids(profileOptionsShown(c2, {}, { ...OPEN, frame: "business" }, {}))[0]).toBe("linkedin");
        expect(ids(profileOptionsShown(c2, { age: ["young"] }, { ...OPEN, frame: "people" }, {})).slice(0, 2)).toEqual(["tiktok", "instagram"]);
    });
});

describe("the Offering's How do they get it? (O29), O20 and O15 (the Offering cards plan, 2026-12-22)", () => {

    it("offers O29 by the Type and, for a Service, by what one sale is; a saved way outside the Type waits unseen", () => {
        const o29 = (type: string, answers: Record<string, string[]> = {}, chosen: string[] = []) => offeringOptionsWith("o29", { type }, chosen, answers);
        expect(ids(o29("Physical product"))).toEqual(["delivered", "pickup"]);
        expect(ids(o29("Digital product"))).toEqual(["download", "online"]);
        expect(ids(o29("Service"))).toEqual(["byyou", "live", "inperson"]);
        expect(ids(o29("Service", { o25: ["session"] }))).toEqual(["live", "inperson"]);
        expect(ids(o29("Service", { o25: ["retainer"] }))).toEqual(["byyou", "inperson"]);
        // (A saved way the Type no longer offers is not shown: switching Type back shows it again.)
        expect(offeringShown({ o29: ["delivered"] }, { type: "Digital product" }).o29 ?? []).not.toContain("delivered");
        expect(offeringShown({ o29: ["delivered"] }, { type: "Physical product" }).o29).toEqual(["delivered"]);
    });

    it("orders O20 by the Segment's reach, the post and couriers first for a rural area; several countries keeps O15 at One to four weeks", () => {
        expect(ids(offeringOptionsWith("o20", { type: "Physical product", reach: ["countries"] }))[0]).toBe("courier");
        // (A fulfilment service retired, 2026-12-23: a saved tick shows until unticked.)
        expect(ids(offeringOptionsWith("o20", { type: "Physical product" }))).not.toContain("fulfilment");
        expect(ids(offeringOptionsWith("o20", { type: "Physical product" }, ["fulfilment"]))).toContain("fulfilment");
        expect(ids(offeringOptionsWith("o20", { type: "Physical product", reach: ["city"] }))[0]).toBe("local");
        expect(ids(offeringOptionsWith("o20", { type: "Physical product", area: "1" })).slice(0, 2)).toEqual(["postal", "courier"]);
        expect(offeringShown({ o27: ["before"], o29: ["delivered"] }, { type: "Physical product", reach: ["countries"] }).o15).toEqual(["weeks"]);
    });

    it("notes customers far away for an Offering given only in person or picked up", () => {
        expect(offeringReachNote({ o29: ["inperson"] }, { type: "Service", reach: ["countries"] }))
            .toBe("Your customers live in several countries, and this Offering is given in person. Add a live online session or delivery, or narrow where your customers are.");
        expect(offeringReachNote({ o29: ["pickup"] }, { type: "Physical product", reach: ["online"] }))
            .toBe("Your customers are anywhere online, and this Offering is picked up. Add a live online session or delivery, or narrow where your customers are.");
        expect(offeringReachNote({ o29: ["inperson", "live"] }, { type: "Service", reach: ["countries"] })).toBeNull();
        expect(offeringReachNote({ o29: ["inperson"] }, { type: "Service", reach: ["city"] })).toBeNull();
    });

});

describe("K5, the competitor's channels", () => {
    it("gains Advertising, Print & mail and Samples & trials, and puts the customers' own groups first", () => {
        const options = competitorChannelOptions(["social-media", "advertising"]);
        expect(ids(options).slice(0, 2)).toEqual(["social-media", "advertising"]);
        expect(options.filter(option => option.heading).map(option => option.heading)).toEqual(["Your customers' channels", "Others"]);
        expect(ids(competitorChannelOptions([]))).toEqual(expect.arrayContaining(["advertising", "print-mail", "samples-trials"]));
    });
});
