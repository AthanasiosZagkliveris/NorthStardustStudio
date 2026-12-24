import { describe, expect, it } from "vitest";
import { BUSINESS_CHANNEL_CATEGORIES } from "./businessFoundation/channelCategories";
import { PROFILE_QUESTIONS } from "./choices/ProfileQuestions";
import { COMPETITOR_SUBCHANNELS, segmentChannelCategoryIds } from "./choices/CompetitorQuestions";
import { offeringOptions } from "./choices/OfferingQuestions";

/*
    ONE NAME FOR ONE CHANNEL ON EVERY CARD (owner, 2026-12-24: "Check the wording on each card. At competitor's - yours does not match"; 2026-12-13: "Values, and
    texts should be the same"). An option that names a subchannel says it as the founder's channel card does (channelCategories.ts): the Profile's events (C4),
    the Competitor's In Person list (K5) and the Offering's ways of sending (O20, O21, O22). K5's "Your customers' channels" holds only the channels the answers
    make, never a faded suggestion (Questions 14, K5).
*/
const names = (id: string) => (BUSINESS_CHANNEL_CATEGORIES.find(category => category.id === id)?.channels ?? []).map(channel => channel.label);

describe("a channel is named the same on every card", () => {
    it("the Profile's events (C4) and the Competitor's In Person list are the In Person channel cards' names", () => {
        const c4 = (PROFILE_QUESTIONS.find(question => question.id === "c4")?.options ?? []).filter(option => option.id !== "other").map(option => option.label);
        expect(c4.filter(label => !names("in-person").includes(label))).toEqual([]);
        expect((COMPETITOR_SUBCHANNELS["in-person"] ?? []).map(option => option.label).filter(label => !names("in-person").includes(label))).toEqual([]);
    });

    it("the Offering's named ways of sending are the delivery channel cards' names", () => {
        const context = { type: "Physical product", country: "GB" } as never;
        const named = (id: "o20" | "o21" | "o22", ids: string[]) => offeringOptions(id, context).filter(option => ids.includes(option.id)).map(option => option.label);
        expect(named("o20", ["courier", "postal"]).filter(label => !names("physical-delivery").includes(label))).toEqual([]);
        expect(named("o21", ["attachment", "wetransfer", "googledrive", "dropbox", "onedrive", "portal"]).filter(label => !names("file-delivery").includes(label))).toEqual([]);
        expect(named("o22", ["zoom", "meet", "teams", "stream"]).filter(label => !names("online-live").includes(label))).toEqual([]);
    });

    it("K5's first group holds the channels the answers make, never a faded suggestion", () => {
        expect(segmentChannelCategoryIds([{ category: "Social Media" }, { category: "Website", offered: true }, { category: "Email" }])).toEqual(["social-media", "email"]);
    });
});
