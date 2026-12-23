import { describe, expect, test } from "vitest";

import { InterviewSession } from "../../interview";
import {
    asBusinessCapabilityValue,
    asBusinessEngagementValue,
    createBusinessChannel,
    createBusinessResourceSlot,
    createBusinessSegmentEngagement,
    type BusinessCapabilityValue,
    type BusinessEngagementValue
} from "../answers/AnswerUtils.ts";
import { businessForecast } from "../BusinessDocuments.ts";
import {
    actionResourceLinks,
    actionsServing,
    capabilityCards,
    channelActionIds,
    channelsMonthlyCost,
    channelResourceLinks,
    resourceReach,
    sharedResourceLinks,
    withLinkedExistingCard,
    withoutChannelLink
} from "./ChannelResources.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../../data/examples/quillfield-automation-llc.json?raw";

/** A resource card linked to a channel, as the channel's Expenses made one before they were removed (the channels plan, C1): saved links are still read. */
function withNewChannelResource(engagement: BusinessEngagementValue, capability: BusinessCapabilityValue, segmentId: string, channelId: string, name = "") {
    const slot = { ...createBusinessResourceSlot(), name };
    const link = { id: "link-" + slot.id, segmentId, channelId, resourceId: slot.id, actionIds: [] as string[] };
    return {
        engagement: { ...engagement, channelResources: [...engagement.channelResources, link] },
        capability: { ...capability, offering: { ...capability.offering, resources: [...capability.offering.resources, slot] } },
        link
    };
}

/** A saved link to one more action. */
function withResourceAction(engagement: BusinessEngagementValue, linkId: string, actionId: string, linked: boolean): BusinessEngagementValue {
    return { ...engagement, channelResources: engagement.channelResources.map(link => link.id !== linkId ? link : { ...link, actionIds: linked ? [...new Set([...link.actionIds, actionId])] : link.actionIds.filter(id => id !== actionId) }) };
}

/** A Segment with Instagram and Pinterest sharing one action. */
function engagementWithSharedAction(): BusinessEngagementValue {
    return asBusinessEngagementValue({
        segments: [{
            segmentId: "seg-1",
            actions: [{ id: "action-reels", text: "Post reels" }, { id: "action-pins", text: "Pin room sets" }],
            channels: [
                { id: "insta", category: "Social Media", name: "Instagram", stages: ["discovery"], actionIds: { discovery: ["action-reels"] } },
                { id: "pin", category: "Social Media", name: "Pinterest", stages: ["discovery"], actionIds: { discovery: ["action-reels", "action-pins"] } }
            ]
        }]
    });
}

/** The same Segment, its channels carrying Offerings: one named, one "all". */
function engagementWithOfferings(): BusinessEngagementValue {
    return asBusinessEngagementValue({
        segments: [{
            segmentId: "seg-1",
            actions: [],
            channels: [
                { id: "named", category: "Social Media", name: "Instagram", stages: ["discovery"], offerings: ["off-a"] },
                { id: "all", category: "Social Media", name: "Pinterest", stages: ["discovery"], offerings: ["*"] },
                { id: "none", category: "Social Media", name: "TikTok", stages: ["discovery"], offerings: [] }
            ]
        }]
    });
}

function priced(capability: BusinessCapabilityValue, id: string, price: string, frequency: string, status = "costs"): BusinessCapabilityValue {
    return {
        ...capability,
        offering: {
            ...capability.offering,
            resources: capability.offering.resources.map(slot => slot.id === id ? { ...slot, status, cost: { ...slot.cost, price, frequency } } : slot)
        },
        resources: Object.fromEntries(Object.entries(capability.resources).map(([group, subsections]) => [group, subsections.map(subsection => ({
            ...subsection,
            slots: subsection.slots.map(slot => slot.id === id ? { ...slot, status, cost: { ...slot.cost, price, frequency } } : slot)
        }))]))
    };
}

describe("a channel's resources", () => {

    test("a fee card is linked to one more channel, and taken off it, the card staying (\"+ Link a channel\")", () => {
        const linked = withLinkedExistingCard(engagementWithSharedAction(), "seg-1", "pin", "provider-etsy");
        expect(linked.channelResources).toMatchObject([{ segmentId: "seg-1", channelId: "pin", resourceId: "provider-etsy", existing: true }]);
        expect(withoutChannelLink(linked, linked.channelResources[0].id).channelResources).toEqual([]);
    });

    test("a channel is never without Offerings: new ones carry all, saved ones with none read as all", () => {
        expect(createBusinessChannel().offerings).toEqual(["*"]);
        expect(createBusinessSegmentEngagement("seg-1").channels[0].offerings).toEqual(["*"]);
        const read = engagementWithOfferings().segments[0].channels;
        expect(read.find(channel => channel.id === "none")!.offerings).toEqual(["*"]);
        expect(read.find(channel => channel.id === "named")!.offerings).toEqual(["off-a"]);
    });

    test("serves another channel through a shared action: listed there, and in its summary marked shared", () => {
        let { engagement, capability, link } = withNewChannelResource(engagementWithSharedAction(), asBusinessCapabilityValue(undefined), "seg-1", "insta", "Meta ads");
        capability = priced(capability, link.resourceId, "150", "monthly");
        engagement = withResourceAction(engagement, link.id, "action-reels", true);
        const cards = capabilityCards(capability);

        expect(channelResourceLinks(engagement, "seg-1", "pin", cards)).toHaveLength(0);
        const shared = sharedResourceLinks(engagement, "seg-1", "pin", cards);
        expect(shared.map(entry => entry.card.name)).toEqual(["Meta ads"]);
        expect(resourceReach(engagement, engagement.channelResources[0])).toEqual(["pin"]);

        // Unlinked from the action: Pinterest no longer lists it.
        engagement = withResourceAction(engagement, link.id, "action-reels", false);
        expect(sharedResourceLinks(engagement, "seg-1", "pin", cards)).toHaveLength(0);
    });

    test("is linked to an action of ANOTHER channel of the Segment's table: it shows in that channel, reaches it, and the action lists it", () => {
        let { engagement, capability, link } = withNewChannelResource(engagementWithSharedAction(), asBusinessCapabilityValue(undefined), "seg-1", "insta", "Meta ads");
        capability = priced(capability, link.resourceId, "150", "monthly");
        // "Pin room sets" stands in Pinterest's rows only; the card was made on Instagram.
        expect(channelActionIds(engagement, "seg-1", "insta")).not.toContain("action-pins");
        engagement = withResourceAction(engagement, link.id, "action-pins", true);
        const cards = capabilityCards(capability);
        const made = engagement.channelResources[0];
        expect(made.actionIds).toEqual(["action-pins"]);
        // Home: still listed on Instagram, and not on Pinterest as its own.
        expect(channelResourceLinks(engagement, "seg-1", "insta", cards)).toHaveLength(1);
        expect(channelResourceLinks(engagement, "seg-1", "pin", cards)).toHaveLength(0);
        // Pinterest holds the action: the card shows there, "via" it, and reaches it.
        expect(sharedResourceLinks(engagement, "seg-1", "pin", cards).map(entry => entry.card.name)).toEqual(["Meta ads"]);
        expect(actionsServing(engagement, "seg-1", "pin", made)).toEqual(["action-pins"]);
        expect(actionsServing(engagement, "seg-1", "insta", made)).toEqual([]);
        expect(resourceReach(engagement, made)).toEqual(["pin"]);
        // The action knows its resource, from whichever channel it was made.
        expect(actionResourceLinks(engagement, "seg-1", "action-pins", cards).map(entry => entry.card.name)).toEqual(["Meta ads"]);
        // Instagram's cell is not served by it (nothing of its own rows is linked).
        expect(sharedResourceLinks(engagement, "seg-1", "insta", cards)).toHaveLength(0);
    });

    test("cost links saved before become resources on their channel, on the same card; a category's on its first channel", () => {
        const engagement = asBusinessEngagementValue({
            segments: engagementWithSharedAction().segments,
            channelCosts: [
                { id: "c1", segmentId: "seg-1", channelKey: "pin", costId: "resource-ads" },
                { id: "c2", segmentId: "seg-1", channelKey: "category:Social Media", costId: "partner-photo" },
                // The same card on a second channel: it stays the first's.
                { id: "c3", segmentId: "seg-1", channelKey: "insta", costId: "resource-ads" }
            ]
        });
        expect(engagement.channelResources.map(link => [link.channelId, link.resourceId])).toEqual([
            ["pin", "resource-ads"],
            ["insta", "partner-photo"]
        ]);
    });

    test("the forecast counts each resource once, whatever channels it serves", () => {
        const example = JSON.parse(lumenText) as { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
        const sessionsOf = (value: typeof example) => ({
            identity: InterviewSession.fromJSON(value.systems["1"], frameworkRegistry.getFramework("identity")),
            brand: InterviewSession.fromJSON(value.systems["2"], frameworkRegistry.getFramework("brand")),
            business: InterviewSession.fromJSON(value.systems["3"], frameworkRegistry.getFramework("business")),
            strategy: InterviewSession.fromJSON(value.systems["4"], frameworkRegistry.getFramework("strategy")),
            organisationName: "Lumen"
        });
        const linked = JSON.parse(lumenText) as typeof example;
        const responses = (linked.systems["3"] as unknown as { responses: { sectionNumber: number; value: unknown }[] }).responses;
        const capability = asBusinessCapabilityValue(responses.find(response => response.sectionNumber === 3)?.value);
        const engagementResponse = responses.find(response => response.sectionNumber === 2)!;
        let engagement = asBusinessEngagementValue(engagementResponse.value);
        const segment = engagement.segments[0];
        const allActions = segment.actions.map(action => action.id);
        // Every priced card made a resource of the first channel, serving every action.
        for (const card of capabilityCards(capability).filter(candidate => candidate.cost.price)) {
            if (engagement.channelResources.some(link => link.resourceId === card.id)) {
                continue;
            }
            const link = { id: "r-" + card.id, segmentId: segment.segmentId, channelId: segment.channels[0].id, resourceId: card.id, actionIds: allActions };
            engagement = { ...engagement, channelResources: [...engagement.channelResources, link] };
        }
        expect(engagement.channelResources.length).toBeGreaterThan(2);
        engagementResponse.value = engagement;
        const rows = (value: typeof example) => JSON.stringify(businessForecast(sessionsOf(value)).forecast);
        expect(rows(linked)).toBe(rows(example));
    });

});

describe("the examples' channel resources", () => {

    test.each([["lumen", lumenText], ["quillfield", quillText]])("%s: 5 to 14 resources on its own cards, one serving a second channel, none a work tool, listed in the export", async (_name, text) => {
        const { buildExportContent } = await import("../export/ExportContentBuilder.ts");
        const { MarkdownExporter } = await import("../export/MarkdownExporter.ts");
        const example = JSON.parse(text) as { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
        const responses = (example.systems["3"] as unknown as { responses: { sectionNumber: number; value: unknown }[] }).responses;
        const engagement = asBusinessEngagementValue(responses.find(response => response.sectionNumber === 2)?.value);
        const cards = capabilityCards(asBusinessCapabilityValue(responses.find(response => response.sectionNumber === 3)?.value));
        // About one to three costs for each channel that really pays for something (a stall, a card
        // reader and its fees, a courier, a plan, a booking tool): twelve in Lumen & Loom and eight in
        // Quillfield, never a card for every row. (Widened from 3-12 when the work tools -- Adobe,
        // Xero, QuickBooks, Google Workspace, Miro and Loom -- left the channels, and the real
        // per-channel costs, fees and fairs were added; Lumen down to five on 2026-12-17, when the booking app and
        // SumUp left: Shopify takes the bookings and the card payments in person.)
        expect(engagement.channelResources.length).toBeGreaterThanOrEqual(5);
        expect(engagement.channelResources.length).toBeLessThanOrEqual(14);
        // Every one on a card the example has, with the actions it pays for, all in the Segment's table
        // (a resource may be linked to any channel's action, not only its own channel's rows).
        engagement.channelResources.forEach(link => {
            expect(cards.some(card => card.id === link.resourceId)).toBe(true);
            expect(link.actionIds.length).toBeGreaterThan(0);
            const segment = engagement.segments.find(entry => entry.segmentId === link.segmentId)!;
            const inTheTable = segment.channels.flatMap(channel => Object.values(channel.actionIds).flat());
            expect(inTheTable).toEqual(expect.arrayContaining(link.actionIds));
        });
        // A channel is never without an Offering.
        engagement.segments.forEach(segment => segment.channels.forEach(channel => expect(channel.offerings.length).toBeGreaterThan(0)));
        // A channel resource is a cost that exists because of the channel: it would go if the channel did.
        // The tools the work needs anyway are Infrastructure software, with no channel link at all.
        const WORK_TOOLS = /adobe|xero|quickbooks online|google workspace|miro|phone, tripod/i;
        engagement.channelResources.forEach(link => {
            const card = cards.find(candidate => candidate.id === link.resourceId)!;
            expect(card.name, "a work tool is not a channel resource").not.toMatch(WORK_TOOLS);
        });
        cards.filter(card => WORK_TOOLS.test(card.name)).forEach(card => {
            expect(card.scope, card.name).toBe("infrastructure");
            expect(engagement.channelResources.some(link => link.resourceId === card.id), card.name).toBe(false);
        });
        // A resource is an Offering's Capability card (a partner stays where it is), linked to some of the Segment's Offerings.
        // None is on Infrastructure now: what is there is a tool the whole organisation uses whichever channels it has.
        const foundation = responses.find(response => response.sectionNumber === 1)!.value as { segments: { id: string; offerings: { id: string }[] }[] };
        const capability = asBusinessCapabilityValue(responses.find(response => response.sectionNumber === 3)?.value);
        engagement.channelResources.forEach(link => {
            const card = cards.find(candidate => candidate.id === link.resourceId)!;
            if (card.kind !== "resource") {
                return;
            }
            expect(card.scope).toBe("offering");
            const segmentOfferings = foundation.segments.find(entry => entry.id === link.segmentId)!.offerings.map(offering => offering.id);
            const slot = capability.offering.resources.find(entry => entry.id === card.id)!;
            expect(slot.offeringIds.length).toBeGreaterThan(0);
            slot.offeringIds.forEach(id => expect(segmentOfferings).toContain(id));
        });
        expect(engagement.channelResources.some(link => resourceReach(engagement, link).length > 0)).toBe(true);
        // Each action shared between rows at least twice over.
        const sharedActions = engagement.segments.flatMap(segment => segment.actions.filter(action =>
            segment.channels.flatMap(channel => Object.values(channel.actionIds).flat()).filter(id => id === action.id).length > 1));
        expect(sharedActions.length).toBeGreaterThanOrEqual(2);

        const session = InterviewSession.fromJSON(example.systems["3"], frameworkRegistry.getFramework("business"));
        const markdown = new MarkdownExporter().toMarkdown(session, "Foundation", buildExportContent(session, "Foundation", undefined, undefined, { currency: "GBP" }));
        expect(markdown).toContain("## Channel Resources");
        expect(markdown).toContain("| Channel | Resource | Cost | Linked actions |");
    });

});

/* Questions 18, section 3, C9 (approved 2026-12-15): what a customer source's channels cost a month. */
describe("a customer source's channels' running cost a month", () => {
    test("Lumen's throws Visitors: each card once, a month, one-time and per-sale costs left out", () => {
        const json = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
        const engagement = asBusinessEngagementValue(json.systems["3"].responses.find(response => response.sectionNumber === 2)!.value);
        const capabilitySystem = Object.values(json.systems).flatMap(system => system.responses).map(response => response.value as { founders?: unknown }).find(value => value && typeof value === "object" && "founders" in value && "offering" in value);
        const cards = capabilityCards(asBusinessCapabilityValue(capabilitySystem));
        const visitors = engagement.demand["offering-nvfuu2km"]!.sources.find(source => source.type === "marketplace")!;
        const segmentId = engagement.segments.find(segment => segment.channels.some(channel => visitors.channelIds!.includes(channel.id)))!.segmentId;
        const cost = channelsMonthlyCost(engagement, segmentId, visitors.channelIds!, cards, "GBP");
        // (Since 2026-12-23 no Shopify Basic at £25: the throws sell on Etsy, whose fee is per sale and so left out.)
        expect(cost).toBe(33.33);
        expect(channelsMonthlyCost(engagement, segmentId, [], cards, "GBP")).toBeNull();
    });
});
