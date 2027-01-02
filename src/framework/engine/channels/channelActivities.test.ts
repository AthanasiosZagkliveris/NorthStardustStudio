import { describe, expect, it } from "vitest";
import { asBusinessCapabilityValue, asBusinessEngagementValue, type BusinessCapabilityValue } from "../answers/AnswerUtils.ts";
import { cardsToUseInstead, channelActivityOf, subchannelList, underChannelName, untouchedChannelActivity, usedInstead, withChannelActivities } from "./channelActivities.ts";

/* THE TEN ACTIVITY CARDS THE CHANNELS MAKE (the channels plan, Part B; channelActivities.ts). */

const segments = [{ id: "s1", offerings: [{ id: "o1" }, { id: "o2" }] }];
const channel = (id: string, category: string, name: string, offerings: string[] = ["*"]) => ({ id, category, name, links: [], offerings, stages: [], actionIds: {}, actions: [] });
const engagementWith = (...channels: ReturnType<typeof channel>[]) => asBusinessEngagementValue({ segments: [{ segmentId: "s1", channels }] });
const all = (capability: BusinessCapabilityValue) => [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];
const dates = { planStart: "2027-01-01", opening: "2027-03-01" };
/** The cards other than Bookkeeping, which every business with an Opening Date keeps (the bookkeeping proposal B1). */
const others = (capability: BusinessCapabilityValue) => all(capability).filter(activity => activity.channelActivity !== "A8");

describe("the card each subchannel stands under", () => {
    it("follows the subchannel, then its category", () => {
        expect(channelActivityOf("Social Media", "Instagram")).toBe("A1");
        expect(channelActivityOf("Community", "Discord")).toBe("A1");
        expect(channelActivityOf("Website", "Online Store")).toBe("A2");
        expect(channelActivityOf("Website", "Contact Page")).toBe("A3");
        expect(channelActivityOf("In Person", "Studio / Shop")).toBe("A4");
        expect(channelActivityOf("In Person", "Pickup / Collection")).toBe("A4");
        expect(channelActivityOf("In Person", "Sales Visit")).toBe("A6");
        expect(channelActivityOf("In Person", "A barn dance")).toBe("A5");
        expect(channelActivityOf("Online / Live", "Live Stream")).toBe("A1");
        expect(channelActivityOf("Online / Live", "Zoom")).toBe("A3");
        expect(channelActivityOf("Physical Delivery", "Courier")).toBe("A7");
        expect(channelActivityOf("Direct Payment", "Card")).toBe("A8");
        expect(channelActivityOf("Referral & Affiliates", "Customer Referral")).toBe("A3");
        expect(channelActivityOf("Referral & Affiliates", "Affiliate")).toBe("A9");
        expect(channelActivityOf("Samples & Trials", "Free Sample")).toBe("A7");
        expect(channelActivityOf("Samples & Trials", "Taster Session / Free Class")).toBe("A5");
        expect(channelActivityOf("Print & Mail", "Direct Mail")).toBe("A10");
        expect(channelActivityOf("Other", "Anything")).toBe("");
        expect(channelActivityOf("My own category", "Anything")).toBe("");
    });

    it("names the subchannels once each, the last after \"and\"", () => {
        expect(subchannelList(["Instagram"])).toBe("Instagram");
        expect(subchannelList(["Instagram", "TikTok", "Instagram"])).toBe("Instagram and TikTok");
        expect(subchannelList(["Instagram", "TikTok", "Facebook"])).toBe("Instagram, TikTok and Facebook");
    });
});

describe("the cards the channels make", () => {
    it("makes one card for all its subchannels, in its place, with what the app knows", () => {
        const made = withChannelActivities(engagementWith(channel("c1", "Social Media", "Instagram", ["o1"]), channel("c2", "Social Media", "TikTok", ["o2"]), channel("c3", "Direct Payment", "Card")), asBusinessCapabilityValue(undefined), segments, dates);
        const social = made.offering.activities.find(activity => activity.channelActivity === "A1")!;
        expect(social).toMatchObject({ name: "Promote on social media and in groups", category: "marketing", description: "Instagram and TikTok", offeringIds: ["o1", "o2"], timing: "routine", frequency: "weekly", startsOn: "before", startDate: "2027-01-01", performerIds: [] });
        const books = made.activities.find(category => category.id === "operational")!.activities[0];
        expect(books).toMatchObject({ name: "Bookkeeping", category: "operational", channelActivity: "A8", offeringIds: [], startsOn: "opening", startDate: "2027-03-01" });
        expect(made.channelActivitiesMade).toEqual(["A1", "A8"]);
        expect(all(made)).toHaveLength(2);
    });

    it("changes nothing when nothing is to change", () => {
        const engagement = engagementWith(channel("c1", "Social Media", "Instagram"));
        const once = withChannelActivities(engagement, asBusinessCapabilityValue(undefined), segments, dates);
        expect(withChannelActivities(engagement, once, segments, dates)).toBe(once);
    });

    it("does not make again a card the founder deleted", () => {
        const engagement = engagementWith(channel("c1", "Social Media", "Instagram"));
        const once = withChannelActivities(engagement, asBusinessCapabilityValue(undefined), segments, dates);
        const deleted = { ...once, offering: { ...once.offering, activities: [] } };
        expect(others(withChannelActivities(engagement, deleted, segments, dates))).toEqual([]);
    });

    it("follows the subchannels while untouched, and goes with the last of them", () => {
        const once = withChannelActivities(engagementWith(channel("c1", "Social Media", "Instagram", ["o1"])), asBusinessCapabilityValue(undefined), segments, dates);
        const followed = withChannelActivities(engagementWith(channel("c1", "Social Media", "Instagram", ["o1"]), channel("c2", "Community", "Discord", ["o2"])), once, segments, dates);
        expect(followed.offering.activities[0]).toMatchObject({ description: "Instagram and Discord", offeringIds: ["o1", "o2"] });
        expect(others(withChannelActivities(engagementWith(), followed, segments, dates))).toEqual([]);
    });

    it("keeps a card the founder edited when its last subchannel goes, and its Description as they wrote it; its Offerings follow the channels", () => {
        const once = withChannelActivities(engagementWith(channel("c1", "Social Media", "Instagram", ["o1"])), asBusinessCapabilityValue(undefined), segments, dates);
        const edited = { ...once, offering: { ...once.offering, activities: once.offering.activities.map(activity => ({ ...activity, hours: { f1: "3" }, description: "Reels on Tuesday" })) } };
        expect(untouchedChannelActivity(edited.offering.activities[0])).toBe(false);
        const more = withChannelActivities(engagementWith(channel("c1", "Social Media", "Instagram", ["o1"]), channel("c2", "Social Media", "TikTok", ["o2"])), edited, segments, dates);
        expect(more.offering.activities[0]).toMatchObject({ description: "Reels on Tuesday", offeringIds: ["o1", "o2"] });
        expect(underChannelName(more.offering.activities[0])).toBe(true);
        expect(underChannelName({ ...more.offering.activities[0], name: "Our socials" })).toBe(false);
        expect(others(withChannelActivities(engagementWith(), edited, segments, dates))).toHaveLength(1);
    });

    it("files the studio or shop in Infrastructure when it serves every Offering, else with the Offerings it serves", () => {
        const every = withChannelActivities(engagementWith(channel("c1", "In Person", "Studio / Shop")), asBusinessCapabilityValue(undefined), segments, dates);
        expect(every.activities.find(category => category.id === "operational")?.activities[0]).toMatchObject({ channelActivity: "A4", offeringIds: [] });
        const one = withChannelActivities(engagementWith(channel("c1", "In Person", "Studio / Shop", ["o2"])), asBusinessCapabilityValue(undefined), segments, dates);
        expect(one.offering.activities[0]).toMatchObject({ channelActivity: "A4", category: "sales", offeringIds: ["o2"] });
    });

    it("lets the founder's own card of the same category stand in its place", () => {
        const base = asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [{ id: "own", category: "operational", name: "Monthly bookkeeping", timing: "routine", frequency: "monthly" }] }] });
        const engagement = engagementWith(channel("c1", "Direct Payment", "Invoice"));
        const made = withChannelActivities(engagement, base, segments, dates);
        const card = all(made).find(activity => activity.channelActivity === "A8")!;
        expect(cardsToUseInstead(made, card).map(activity => activity.name)).toEqual(["Monthly bookkeeping"]);
        const used = usedInstead(made, card.id, "own");
        expect(all(used).map(activity => [activity.name, activity.channelActivity])).toEqual([["Monthly bookkeeping", "A8"]]);
        expect(withChannelActivities(engagement, used, segments, dates)).toBe(used);
    });
});

describe("the Bookkeeping card every business keeps (the bookkeeping proposal B1)", () => {
    const books = (capability: BusinessCapabilityValue) => all(capability).filter(activity => activity.channelActivity === "A8");

    it("is made with the Opening Date, with no subchannel at all", () => {
        const made = withChannelActivities(engagementWith(), asBusinessCapabilityValue(undefined), segments, dates);
        expect(books(made)).toHaveLength(1);
        expect(books(made)[0]).toMatchObject({ name: "Bookkeeping", category: "operational", description: "", startDate: "2027-03-01" });
        expect(made.channelActivitiesMade).toEqual(["A8"]);
    });

    it("waits for the Opening Date when no Direct Payment subchannel stands", () => {
        expect(books(withChannelActivities(engagementWith(), asBusinessCapabilityValue(undefined), segments, { planStart: "2027-01-01", opening: "" }))).toEqual([]);
    });

    it("stands for a marketplace's payouts too, naming it in its Description", () => {
        const made = withChannelActivities(engagementWith(channel("c1", "Marketplace", "Etsy"), channel("c2", "Direct Payment", "Card")), asBusinessCapabilityValue(undefined), segments, dates);
        expect(books(made)[0].description).toBe("Etsy and Card");
        expect(all(made).find(activity => activity.channelActivity === "A2")?.description).toBe("Etsy");
    });

    it("stays when its last subchannel goes, and stays gone once deleted", () => {
        const once = withChannelActivities(engagementWith(channel("c1", "Direct Payment", "Card")), asBusinessCapabilityValue(undefined), segments, { planStart: "2027-01-01", opening: "" });
        expect(books(withChannelActivities(engagementWith(), once, segments, { planStart: "2027-01-01", opening: "" }))).toHaveLength(1);
        const deleted = withChannelActivities(engagementWith(), { ...once, activities: [] }, segments, dates);
        expect(books(deleted)).toEqual([]);
    });
});
