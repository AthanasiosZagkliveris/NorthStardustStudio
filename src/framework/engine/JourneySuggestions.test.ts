import { describe, expect, test, it } from "vitest";
import { segmentIdentityOf } from "./SegmentContext";
import { asBusinessEngagementValue, asBusinessFoundationValue, createBusinessChannel } from "./answers/AnswerUtils.ts";
import { DEFAULT_RELATIONSHIP_TYPE, autoRelationshipTypes, offeringRelationshipsFor, demandSuggestions, journeySuggestions, relationshipTypesOf, suggestionMet, withAnswerChannels, dismissedAfter, channelKey, startGoals, funnelIsTrial, demandSourceOf, withAnswerSources, offeringRoute, firstSourceKind, segmentHelpPlaces } from "./JourneySuggestions.ts";
import { createDemand, createDemandSource } from "./DemandCapacity.ts";
import { relationshipTypeLabel } from "./businessFoundation/engagementReaders.ts";
import { effectiveProfileAnswers } from "./answers/EffectiveAnswers.ts";
import { PROFILE_QUESTIONS, profileOptionsShown } from "./choices/ProfileQuestions.ts";
import lumenText from "../../data/examples/lumen-and-loom-studio.json?raw";
import quillText from "../../data/examples/quillfield-automation-llc.json?raw";
import type { SegmentIdentity } from "./SegmentContext";
import { BUSINESS_CHANNEL_ALL_OFFERINGS } from "./answers/AnswerUtils";

/* Customer Engagement follows the Foundation (Questions 17, section 3; Questions 2, 7.4 and 7.5): each rule, then both examples. */

function example(text: string) {
    const json = JSON.parse(text) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
    const responses = json.systems["3"].responses;
    return {
        foundation: asBusinessFoundationValue(responses.find(response => response.sectionNumber === 1)!.value),
        engagement: asBusinessEngagementValue(responses.find(response => response.sectionNumber === 2)!.value)
    };
}

const lumen = example(lumenText);
const quill = example(quillText);
const named = (list: ReturnType<typeof journeySuggestions>, stage: string) => list.filter(entry => entry.stage === stage).map(entry => entry.category + (entry.name ? " › " + entry.name : ""));

describe("the channels the Foundation suggests, stage by stage", () => {

    test("Quillfield's NYC Service Firms: every stage from its Page 1 answers", () => {
        const list = journeySuggestions(quill.foundation.segments[0]);
        // Discover: peers and online communities (how they discover you), LinkedIn (C2), Slack (C3). No competitor reaches customers through the Profiles'
        // LinkedIn or communities (K5), so they lead (B10).
        expect(named(list, "discovery")).toEqual(["Social Media › LinkedIn", "Community › Slack", "Community › Agency founder communities", "Referral & Affiliates › Customer Referral", "Community", "Referral & Affiliates › Referral Partner"]);
        // Evaluation: a demo (D1; project work can be shown, 2026-11-16), the review sites (I13), a quote or proposal; LinkedIn and the communities where they
        // discover you while they compare (E1); a video call for the manager who wants a person, and who signs off (E2, E3); the help pages for the founder who
        // works it out alone (E2, as they buy online).
        expect(named(list, "evaluation")).toEqual(["Samples & Trials › Demo", "Online Reviews › Review Sites", "Email › Direct Email", "Social Media › LinkedIn", "Community › Slack", "Community › Agency founder communities", "Online / Live", "Website › Help Centre / FAQ", "Website › Contact Page"]);
        // Purchase: online, a service, so the Main Website, not an Online Store (I2); they pay by invoice; directly from you, by email (I2).
        // (How you take payments is each Offering's since 2026-12-23 (O38), and Invoice or purchase order is offered to business customers only: read with
        // Quillfield's own Positioning, B2B, as the app reads it.)
        const asIn = journeySuggestions(quill.foundation.segments[0], segmentIdentityOf(JSON.parse(quillText).systems["1"].responses[2].value.organisation));
        expect(named(asIn, "purchase")).toEqual(["Website › Main Website", "Direct Payment › Invoice", "Direct Payment › Bank Transfer", "Email › Direct Email", "Website › Main Website"].filter((entry, at, all) => all.indexOf(entry) === at));
        // Delivery: sent by you online, live online sessions (the audit's video calls) (O29); the files and the meeting tool (O21, O22). (The Care Retainer is
        // work sent by you since 2026-12-22, the Offering cards plan: no longer ongoing online access, so no Website at Delivery.)
        expect(named(list, "delivery")).toEqual(["File Delivery", "Online / Live", "File Delivery › Email Attachment", "File Delivery › Client Portal", "Online / Live › Zoom"]);
        // Support: where they reach you for help, the Segment's Support & Communication (owner, 2026-12-17): an email and a video call; the help wanted before
        // buying (D2) carries Evaluation (I1, 2026-12-19); keeping in touch, asked from the start (I4), a newsletter and personal messages.
        expect(named(list, "support")).toEqual(["Email › Direct Email", "Online / Live", "Email › Newsletter"]);
        list.forEach(entry => expect(entry.source.length).toBeGreaterThan(0));
    });

    test("Lumen & Loom's London Homemakers: social media and events from the Profiles; card and wallet from how they pay", () => {
        const list = journeySuggestions(lumen.foundation.segments[0]);
        expect(named(list, "discovery")).toEqual(expect.arrayContaining(["Social Media › Instagram", "In Person › Trade Fair / Exhibition"]));
        // Purchase (I2): a marketplace (Etsy for the throws, ClassBento for the workshops: no website of its own at first, owner 2026-12-23), the fair from its
        // Profiles' events, its own studio (both Offerings' Which shops sell it?, O40, since 2026-12-24); card and wallet; the workshops booked on ClassBento and at
        // the studio (How do they book it?, O39): no Booking Page.
        expect(named(list, "purchase")).toEqual(["Marketplace", "In Person › Trade Fair / Exhibition", "Marketplace › Etsy", "Marketplace › ClassBento", "In Person › Studio / Shop", "Direct Payment › Card", "Direct Payment › Payment Link"]);
        expect(list.find(entry => entry.stage === "purchase" && entry.name === "Studio / Shop")?.offeringIds).toEqual(lumen.foundation.segments[0].offerings.map(offering => offering.id));
        // A physical item: shipped (Physical Delivery); compared by what other people recommend (D1).
        expect(named(list, "delivery")).toContain("Physical Delivery");
        expect(named(list, "evaluation")).toEqual(expect.arrayContaining(["Referral & Affiliates › Customer Referral"]));
    });

    test("where they reach you for help and how you keep in touch, once for the Segment, at Support & Follow Up (owner, 2026-12-17)", () => {
        const segment = lumen.foundation.segments[0];
        const asked = { ...segment, questions: { ...segment.questions, help: ["phone", "messaging", "social", "faq", "other"], "help-other": ["Repair café"], keep: ["offers"] } };
        const support = journeySuggestions(asked).filter(entry => entry.stage === "support");
        expect(support.map(entry => entry.category + (entry.name ? " › " + entry.name : ""))).toEqual(expect.arrayContaining([
            "Phone & Messaging › Phone Call", "Social Media › Instagram", "Website › Help Centre / FAQ", "Other › Repair café", "Email › Email Campaign"
        ]));
        // (GROUPED, owner's pick 2026-12-19: a saved Messaging apps reads as the one phone tick; its Text / SMS and WhatsApp are offered, not made.)
        const offered = support.filter(entry => entry.offered).map(entry => entry.category + " › " + entry.name);
        expect(offered).toEqual(["Phone & Messaging › Text / SMS", "Phone & Messaging › WhatsApp"]);
        expect(support.some(entry => entry.category === "Phone & Messaging" && entry.name === "")).toBe(false);
        const made = withAnswerChannels([], [], asked).map(channel => channel.category + " › " + channel.name);
        expect(made).toContain("Phone & Messaging › Phone Call");
        expect(made).not.toContain("Phone & Messaging › Text / SMS");
        // (Live chat or contact form: the Contact Page made, Live Chat offered; a saved Live chat reads as it.)
        const chat = { ...segment, questions: { ...segment.questions, setting: ["online"], help: ["livechat"] } };
        const chatSupport = journeySuggestions(chat).filter(entry => entry.stage === "support" && entry.source === "where they reach you for help");
        expect(chatSupport.map(entry => entry.name + (entry.offered ? " (offered)" : ""))).toEqual(["Contact Page", "Live Chat (offered)"]);
        // (A tick on one named place makes that place's channel alone.)
        const placed = { ...segment, questions: { ...segment.questions, help: ["social:Instagram", "community:Slack", "marketplace:Etsy"] } };
        expect(journeySuggestions(placed).filter(entry => entry.stage === "support" && entry.source === "where they reach you for help").map(entry => entry.category + " › " + entry.name))
            .toEqual(["Social Media › Instagram", "Community › Slack", "Marketplace › Etsy"]);
        expect(segmentHelpPlaces(quill.foundation.segments[0]).social).toEqual(["LinkedIn"]);
        // (The Segment's own: each serves every Offering.)
        expect(support.every(entry => entry.offeringIds === undefined)).toBe(true);
        // (A phone call when they compare options, a video call its Online / Live.)
        const calls = { ...segment, profiles: segment.profiles.map(profile => ({ ...profile, questions: { ...profile.questions, d1: ["a-phone-call", "a-video-call"] } })) };
        expect(named(journeySuggestions(calls), "evaluation")).toEqual(expect.arrayContaining(["Phone & Messaging › Phone Call", "Online / Live"]));
    });

    test("a Segment in one city meets its customers in person first", () => {
        const segment = lumen.foundation.segments[0];
        // (Events come from the Profiles' events only (I12): the fair they go to.)
        const local = { ...segment, questions: { ...segment.questions, reach: ["city"], discover: ["peers", "events"] } };
        expect(named(journeySuggestions(local), "discovery")[0]).toBe("In Person › Trade Fair / Exhibition");
        const unnamed = { ...local, profiles: [] };
        expect(named(journeySuggestions(unnamed), "discovery")).not.toContain("In Person › Event / Talk");
    });

    test("Buy Now, Pay Later at the payment link, media and reviews at the review sites, a marketplace shopper at the Marketplace (owner, 2026-11-13 16:50; I13)", () => {
        const segment = quill.foundation.segments[0];
        const bare = { ...segment, profiles: [], offerings: [], questions: { ...segment.questions, discover: ["media"], setting: ["marketplace"], authorise: [], help: [], keep: [] } };
        // (On a marketplace the marketplace takes the payment: no Direct Payment channel; owner, 2026-12-14. How you take payments is the Offering's, O38, since 2026-12-23.)
        const paying = [{ ...segment.offerings[0], questions: { o38: ["bnpl"] } }];
        expect(journeySuggestions({ ...bare, offerings: paying }).filter(entry => entry.category === "Direct Payment")).toEqual([]);
        expect(journeySuggestions(bare).map(entry => entry.stage + " " + entry.category + " › " + entry.name)).toEqual(["discovery Online Reviews › Review Sites", "purchase Marketplace › "]);
        const online = { ...bare, offerings: paying, questions: { ...bare.questions, setting: ["online", "marketplace"] } };
        expect(named(journeySuggestions(online), "purchase")).toContain("Direct Payment › Payment Link");
    });

    test("a suggestion is met once the channel exists: the same subchannel, or any channel of a category suggested alone", () => {
        const linkedIn = { ...createBusinessChannel(), category: "Social Media", name: "LinkedIn" };
        expect(suggestionMet({ stage: "discovery", category: "Social Media", name: "LinkedIn", source: "" }, [linkedIn])).toBe(true);
        expect(suggestionMet({ stage: "discovery", category: "Social Media", name: "Instagram", source: "" }, [linkedIn])).toBe(false);
        expect(suggestionMet({ stage: "support", category: "Social Media", name: "", source: "" }, [linkedIn])).toBe(true);
    });

});

describe("the Demand rows the Foundation proposes", () => {

    test("one row for each Discover channel serving the Offering that no source of it names yet, by the channel's category", () => {
        const segment = quill.foundation.segments[0];
        const channels = quill.engagement.segments[0].channels;
        const build = segment.offerings[1];
        // (Its sources before the answers made the grouped ones -- the example holds those now, as the page leaves it.)
        const demand = quill.engagement.demand[build.id];
        const rows = demandSuggestions(segment, build.id, channels, { ...demand, sources: demand.sources.filter(source => !source.group) });
        // (One row per kind, all its channels listed, so a customer is counted once; an Other channel its own row; Referral partners is the built-in Referral Partner since 2026-11-16 20:24: owner, 2026-11-16 20:22.)
        expect(rows.map(row => row.type + " " + row.label)).toEqual(["funnel Sales funnel", "referrals Referrals"]);
        const named = (id: string) => channels.find(channel => channel.id === id)?.name;
        expect(rows[0].channelIds?.map(named)).toEqual(["LinkedIn", "Main Website", "Agency founder communities"]);
        expect(rows[1].channelIds?.map(named)).toEqual(["Referral Partner", "Customer Referral"]);
        // (The Audit's sources name LinkedIn and Referral partners, so those already bring its customers: only its other Discover channels are proposed.)
        const audit = segment.offerings[0];
        const auditDemand = quill.engagement.demand[audit.id];
        // (Bought by enquiry -- a manager signs off --: an event feeds the Sales funnel, never Visitors of its own; Questions 17, 7.5, approved 2026-12-15.)
        const auditRows = demandSuggestions(segment, audit.id, channels, { ...auditDemand, sources: auditDemand.sources.filter(source => !source.group) });
        expect(auditRows.map(row => row.label)).toEqual(["Sales funnel", "Referrals"]);
        expect(auditRows[0].channelIds?.map(named)).toContain("Event / Talk");
        // (In the order of the first open channel of each kind, as the example replayed on 2026-11-17 holds its channels.)
    });

    test("Contracts or tenders where the buyer decides by a formal tender, once", () => {
        const segment = { ...quill.foundation.segments[0], questions: { ...quill.foundation.segments[0].questions, authorise: ["procurement"] } };
        const empty = { sources: [] };
        expect(demandSuggestions(segment, "x", [], empty).map(row => row.type)).toEqual(["contracts"]);
        expect(demandSuggestions(segment, "x", [], { sources: [{ type: "contracts", channelId: "" }] })).toEqual([]);
    });

});

describe("the relationship types the answers create (owner, 2026-11-13 00:29 and 00:31)", () => {

    test("every type the answers point to, each once, with its source: where they reach you for help, the help wanted before, the Profiles' communities", () => {
        const segment = quill.foundation.segments[0];
        const retainer = segment.offerings[2];
        // (An email and a video call: a person replying. The Retainer's Dedicated Support is the founder's own, kept on its relationship: 2026-12-17.)
        expect(autoRelationshipTypes(segment, retainer.id)).toEqual([
            { type: "personal-assistance", source: "where they reach you for help" },
            { type: "self-service", source: "the help they want before buying" },
            { type: "community", source: "the communities your Profiles belong to" }
        ]);
    });

    test("a buyer who decides by formal tender, or a government buyer of a business Segment, creates Dedicated Support", () => {
        const base = quill.foundation.segments[0];
        const tender = { ...base, questions: { ...base.questions, authorise: ["procurement"] } };
        expect(autoRelationshipTypes(tender, "missing").map(entry => entry.type)).toContain("dedicated-support");
        const government = { relationships: ["b2g"], marketType: "", audience: [] };
        // (Government buyers want a named contact where the Segment's buyer is a business or the public sector; a Segment of people is left as it is: owner, 2026-11-16.)
        const people = { ...base, profiles: [], questions: { ...base.questions, help: [] }, description: Object.fromEntries(Object.entries(base.description).filter(([key]) => key !== "business-data")) } as typeof base;
        expect(autoRelationshipTypes(people, "missing", government).map(entry => entry.type)).toEqual([]);
        const business = { ...people, description: { ...people.description, "business-data": {} } } as unknown as typeof base;
        expect(autoRelationshipTypes(business, "missing", government).map(entry => entry.type)).toEqual(["dedicated-support"]);
    });

    test("an Offering's types: the answers' less those removed, then those added; never none", () => {
        const segment = quill.foundation.segments[0];
        const audit = segment.offerings[0];
        expect(relationshipTypesOf([], [], segment, audit.id)).toEqual(["personal-assistance", "self-service", "community"]);
        // (A removed type stays removed; an added one is kept.)
        expect(relationshipTypesOf(["automated-service"], ["self-service", "community"], segment, audit.id)).toEqual(["personal-assistance", "automated-service"]);
        // (With every type removed, or no answers at all, Personal Assistance.)
        expect(relationshipTypesOf([], ["personal-assistance", "self-service", "community"], segment, audit.id)).toEqual([DEFAULT_RELATIONSHIP_TYPE]);
        expect(relationshipTypesOf([], [], undefined, "x")).toEqual(["personal-assistance"]);
    });

});

describe("every Offering's relationships, the one list the page and the documents read (owner, 2026-11-13)", () => {

    test("each Offering of the Segment, in its order, with the types the page shows and their saved details; an Offering with nothing saved has its types too", () => {
        const segment = quill.foundation.segments[0];
        const saved = quill.engagement.segments.find(entry => entry.segmentId === segment.id)!;
        const list = offeringRelationshipsFor(saved, segment);
        expect(list.map(entry => entry.offeringId)).toEqual(segment.offerings.map(offering => offering.id));
        // (The examples keep the types they describe: the answers' others are recorded as removed.)
        expect(list.map(entry => entry.types)).toEqual([["personal-assistance"], ["dedicated-support"], ["dedicated-support"]]);
        expect(list[0].typeDetail["personal-assistance"]?.purpose).toBeTruthy();
        // (Nothing saved: the answers' types, the same the page shows.)
        expect(offeringRelationshipsFor(undefined, segment)[0].types).toEqual(autoRelationshipTypes(segment, segment.offerings[0].id).map(entry => entry.type));
    });

});

describe("the subchannels the answers make (owner, 2026-11-13 13:56)", () => {
    const segment = { ...asBusinessFoundationValue(undefined).segments[0], id: "s1", questions: { discover: ["search"] }, profiles: [{ ...asBusinessFoundationValue(undefined).segments[0].profiles[0], questions: { c2: ["youtube", "tiktok"] } }] } as never;
    const website = { ...createBusinessChannel(), category: "Website", name: "Online Store", stages: ["discovery"] };

    test("a platform the Profiles name is made, at its stage, serving every Offering; a generic suggestion only where the category has no channel at that stage", () => {
        const made = withAnswerChannels([website], [], segment);
        expect(made.filter(channel => channel.fromAnswers).map(channel => channel.category + " › " + channel.name + " " + channel.stages.join(","))).toEqual(["Social Media › YouTube discovery", "Social Media › TikTok discovery", "Website › Contact Page evaluation"]);
        expect(made.find(channel => channel.name === "YouTube")?.offerings).toEqual(["*"]);
        // (The search answer means a website at Discover: the founder's Online Store is it.)
        expect(made.some(channel => channel.name === "Main Website")).toBe(false);
        // (Nothing more to make: the same list.)
        expect(withAnswerChannels(made, [], segment)).toBe(made);
    });

    test("a platform, community or event written in under Other is made too, by its name (owner, 2026-11-15 16:08)", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        // (C3 is asked where the Segment discovers through communities; C4, where it meets in person, takes the same path.)
        const written = { ...base, id: "s2", questions: { discover: ["communities"] }, profiles: [
            { ...base.profiles[0], questions: { c2: ["instagram", "other"], "c2-other": ["Bluesky, Threads"], c3: ["other"], "c3-other": ["Nextdoor"], c4: ["other"], "c4-other": ["Open studios"] } },
            { ...base.profiles[0], id: "p2", questions: { c2: ["other"], "c2-other": ["bluesky"] } },
            // (Written in but Other not ticked: not read.)
            { ...base.profiles[0], id: "p3", questions: { c3: ["discord"], "c3-other": ["Old group"] } }
        ] } as never;
        const made = withAnswerChannels([], [], written).filter(channel => channel.fromAnswers).map(channel => channel.category + " › " + channel.name);
        expect(made).toEqual(["Social Media › Instagram", "Social Media › Bluesky", "Social Media › Threads", "Community › Discord", "Community › Nextdoor"]);
    });

    test("a channel the Profiles tick in a group no competitor's K5 holds comes first; with no K5 answered the order stays (B10)", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        const picked = { ...base, id: "s3", questions: { discover: ["communities"] }, profiles: [
            { ...base.profiles[0], questions: { c2: ["instagram"], c3: ["discord"] } }
        ] };
        const order = (competitors: unknown[]) => journeySuggestions({ ...picked, competitors } as never).filter(entry => entry.stage === "discovery").map(entry => entry.category + " › " + entry.name);
        const before = order([]);
        expect(before.indexOf("Social Media › Instagram")).toBeLessThan(before.indexOf("Community › Discord"));
        // (The competitors reach customers on social media: the Profiles' community, where none of them is, leads.)
        const after = order([{ id: "k", name: "A", type: "direct", questions: { k5: ["social-media"] } }]);
        expect(after[0]).toBe("Community › Discord");
        expect([...after].sort()).toEqual([...before].sort());
    });

    test("a removed one stays removed; added again it is back; an untouched one goes with its answer", () => {
        const made = withAnswerChannels([website], [], segment);
        const without = made.filter(channel => channel.name !== "TikTok");
        const dismissed = dismissedAfter(made, without, []);
        expect(dismissed).toEqual([channelKey("Social Media", "TikTok")]);
        expect(withAnswerChannels(without, dismissed, segment)).toBe(without);
        expect(dismissedAfter(without, made, dismissed)).toEqual([]);
        const noAnswers = { ...segment as object, profiles: [] } as never;
        // (Where they discover still names the website: its Contact Page stays.)
        expect(withAnswerChannels(made, [], noAnswers).map(channel => channel.name)).toEqual(["Online Store", "Contact Page"]);
    });
});

describe("the Goals a stage starts with (owner, 2026-11-14 11:15)", () => {
    test("Get before the sale, Keep at Delivery, Keep and Grow at Support where its customers buy out of habit", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        const segment = { ...base, id: "s1", questions: { ...base.questions, path: ["habit"] } } as never;
        expect(["discovery", "evaluation", "purchase", "delivery"].map(stage => startGoals(stage, segment).join("+"))).toEqual(["get", "get", "get", "keep"]);
        expect(startGoals("support", segment)).toEqual(["keep", "grow"]);
        const plain = { ...base, id: "s1", questions: { ...base.questions, path: [] } } as never;
        expect(startGoals("support", plain)).toEqual(["keep"]);
    });
});

describe("the marketplaces and shops a Segment names (owner, 2026-11-15 16:26)", () => {
    test("each becomes its subchannel at Purchase: a marketplace by name, Other by the name written, a shop as its own or Retail & Wholesale", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        const market = { ...base, id: "m", profiles: [], offerings: [], questions: { setting: ["marketplace"], marketplaces: ["etsy", "noths", "other"], "marketplaces-other": ["Vinted"] } } as never;
        expect(named(journeySuggestions(market), "purchase")).toEqual(["Marketplace", "Marketplace › Etsy", "Marketplace › Not On The High Street", "Marketplace › Vinted"]);
        // (Whose shop is each Offering's, Which shops sell it? (O40, 2026-12-24): each tick that very subchannel, for that Offering.)
        const kits = { id: "k", name: "Kits", category: "Physical product", questions: { o40: ["own", "stockists", "concession"] } };
        const packs = { id: "p", name: "Packs", category: "Physical product", questions: { o40: ["distributors"] } };
        const shops = { ...base, id: "s", profiles: [], offerings: [kits, packs], questions: { setting: ["online", "shop"] } } as never;
        expect(named(journeySuggestions(shops), "purchase").filter(entry => !entry.startsWith("Direct Payment"))).toEqual(["Website › Online Store", "In Person › Studio / Shop", "Retail & Wholesale › Retail Stockist", "Retail & Wholesale › Concession / Shop-in-shop", "Retail & Wholesale › Distributor"]);
        expect(journeySuggestions(shops).find(entry => entry.name === "Distributor")?.offeringIds).toEqual(["p"]);
        // (Its Offering takes Digital wallets online, a start of How do you take payments? (O38, the Offering's since 2026-12-23): the Payment Link.)
        const selling = { ...(shops as object), offerings: [{ id: "k", name: "Kits", category: "Physical product", questions: {} }] } as never;
        expect(named(journeySuggestions(selling), "purchase")).toContain("Direct Payment › Payment Link");
    });
});

describe("the delivery channels the Offering names (O20 to O22; owner, 2026-11-15 16:26)", () => {
    test("each tick its delivery subchannel, Other by the name written; a session suggests the booking page", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        const offering = (questions: Record<string, string[]>) => ({ ...base.offerings[0], id: "o-" + Object.keys(questions).join(""), category: "Physical product", questions });
        const segment = { ...base, id: "d", profiles: [], questions: {}, offerings: [
            offering({ o20: ["courier", "fulfilment", "other"], "o20-other": ["Cargo bike"] }),
            { ...offering({ o29: ["byyou"], o21: ["link", "portal"] }), category: "Service" }
        ] } as never;
        expect(named(journeySuggestions(segment), "delivery")).toEqual(["Physical Delivery", "File Delivery", "Physical Delivery › Courier", "Physical Delivery › Cargo bike", "File Delivery › Client Portal"]);
    });
});

describe("Other as a list (owner, 2026-11-15 16:43: \"Other could be more than 1 channel!\")", () => {
    test("two names give two channels; a row removed takes its untouched channel away; an old text is read once by its commas", () => {
        const base = asBusinessFoundationValue(undefined).segments[0];
        const segment = (rows: string[]) => ({ ...base, id: "w", questions: {}, offerings: [], profiles: [{ ...base.profiles[0], questions: { c2: ["other"], "c2-other": rows } }] }) as never;
        const two = withAnswerChannels([], [], segment(["Bluesky", "Threads"]));
        expect(two.filter(channel => channel.fromAnswers).map(channel => channel.name)).toEqual(["Bluesky", "Threads"]);
        const one = withAnswerChannels(two, [], segment(["Bluesky"]));
        expect(one.filter(channel => channel.fromAnswers).map(channel => channel.name)).toEqual(["Bluesky"]);
        expect(named(journeySuggestions(segment(["Bluesky; Threads, bluesky"])), "discovery")).toEqual(["Social Media › Bluesky", "Social Media › Threads"]);
    });
});

/* Owner, 2026-11-16 17:38: the traditional ways of being found, and letting them try it first (Box 4, 3 and 3a; D1). */
describe("discovery and trial options", () => {
    const base = lumen.foundation.segments[0];
    const withForms = (forms: readonly (readonly [string, string])[]) => ({ ...base, offerings: forms.map(([category, form], at) => ({ ...base.offerings[0], id: "o-" + at, category, questions: (form === "classes" ? { o34: ["skill"], o25: ["session"] } : {}) as Record<string, string[]> })) });
    const discovering = (segment: typeof base, discover: string[], extra: Record<string, string[]> = {}) => ({ ...segment, questions: { ...segment.questions, discover, ...extra } });

    test("adverts by where they are seen, flyers and post: each named at Discover", () => {
        const list = journeySuggestions(discovering(base, ["adverts", "flyers", "post"], { advertising: ["radio", "outdoor"] }));
        expect(named(list, "discovery")).toEqual(expect.arrayContaining(["Advertising › Radio", "Advertising › Billboard / Outdoor", "Print & Mail › Flyers / Posters", "Print & Mail › Direct Mail"]));
        expect(list.filter(entry => ["Advertising", "Print & Mail"].includes(entry.category)).every(entry => entry.named)).toBe(true);
        // (Adverts no longer ticked: where they are seen makes nothing.)
        expect(named(journeySuggestions(discovering(base, ["flyers"], { advertising: ["radio"] })), "discovery")).not.toContain("Advertising › Radio");
    });

    test("free samples, tasters or trials: one way per Offering's form, a Demo with none", () => {
        const pick = (segment: typeof base) => named(journeySuggestions(discovering(segment, ["samples"])), "discovery").filter(name => name.startsWith("Samples & Trials"));
        expect(pick(withForms([["Physical product", ""], ["Digital product", ""], ["Service", "classes"], ["Service", ""]]))).toEqual(["Samples & Trials › Free Sample", "Samples & Trials › Free Trial", "Samples & Trials › Taster Session / Free Class", "Samples & Trials › Demo"]);
        expect(pick({ ...base, offerings: [] })).toEqual(["Samples & Trials › Demo"]);
    });

    test("D1 offers every way to try it whatever the Offerings, each its channel at Evaluation; the old demo becomes A demo (owner, 2026-12-26 22:47 UTC+2)", () => {
        const segment = withForms([["Digital product", ""]]);
        const profile = (d1: string[]) => ({ ...segment, profiles: [{ ...segment.profiles[0], questions: { ...(segment.profiles[0].questions ?? {}), d1 } }] });
        expect(effectiveProfileAnswers(profile(["a-demo-trial-or-sample"]).profiles[0], profile([]), undefined).d1).toEqual(["a-demo"]);
        expect(named(journeySuggestions(profile(["a-free-trial", "a-demo"])), "evaluation")).toEqual(expect.arrayContaining(["Samples & Trials › Free Trial", "Samples & Trials › Demo"]));
        expect(funnelIsTrial(profile(["a-free-trial"]))).toBe(true);
        expect(funnelIsTrial(profile(["a-catalogue-or-brochure"]))).toBe(false);
        const d1 = PROFILE_QUESTIONS.find(entry => entry.id === "d1")!;
        const tries = ["a-free-sample", "a-free-trial", "a-demo", "a-taster-session-or-free-class", "a-catalogue-or-brochure"];
        const shown = profileOptionsShown(d1, {}, { frame: "people", stage: "manage", lifeStages: [], endsUser: false, userStages: [], relations: [], scales: [] }, {}).map(option => option.id);
        expect(shown).toEqual(expect.arrayContaining(tries));
    });

});

/* Owner, 2026-11-16 19:18: relationship types and Customer Sources come from the answers, as the channels do, with Other written in. */
describe("relationship types and Customer Sources from the answers", () => {
    const base = lumen.foundation.segments[0];
    // (Lumen's throws without their How often? (O42), which makes Repeat customers: these tests read the first sources alone.)
    const offering = { ...base.offerings[0], questions: { ...base.offerings[0].questions, o42: [] } };

    test("where they reach you for help makes the types: a help centre Self-Service, the community Community, every direct way Personal Assistance (2026-12-17)", () => {
        const segment = { ...base, questions: { ...base.questions, help: ["faq", "community", "phone", "other"] } };
        const types = autoRelationshipTypes(segment, offering.id).map(entry => entry.type);
        expect(types).toEqual(expect.arrayContaining(["self-service", "community", "personal-assistance"]));
        expect(types.some(type => type.startsWith("other:"))).toBe(false);
    });

    test("an Other relationship type is named; its label is its name", () => {
        const segment = base;
        expect(relationshipTypeLabel("other:Monthly clinic")).toBe("Monthly clinic");
        expect(relationshipTypeLabel("community")).toBe("Community");
        // (Kept with the answer, its details too.)
        const saved = asBusinessEngagementValue({ segments: [{ segmentId: segment.id, offerings: [{ offeringId: offering.id, types: ["other:Monthly clinic", "bogus"], typeDetail: { "other:Monthly clinic": { purpose: "Drop-in help" } }, dismissed: ["other:Repair café"] }] }] });
        const entry = saved.segments[0].offerings[0];
        expect(entry?.types).toEqual(["other:Monthly clinic"]);
        expect(entry?.dismissed).toEqual(["other:Repair café"]);
        expect(entry?.typeDetail["other:Monthly clinic"]?.purpose).toBe("Drop-in help");
    });

    test("the new categories bring prospects; every channel feeds the one first source; a removed source stays removed; a saved one takes its kind's channels", () => {
        expect(["Advertising", "Print & Mail", "Samples & Trials"].map(category => demandSourceOf(category))).toEqual(["funnel", "funnel", "funnel"]);
        const site = { ...createBusinessChannel(), id: "site", category: "Website", name: "Main Website", stages: ["discovery"] };
        const board = { ...createBusinessChannel(), id: "board", category: "Other", name: "Church noticeboard", stages: ["discovery"] };
        // (Profiles who try it first -- a free sample --, so a sales funnel comes first.)
        const segment = { ...base, questions: { ...base.questions, path: ["researcher"], authorise: [], share: [] }, profiles: base.profiles.map(profile => ({ ...profile, questions: { ...profile.questions, d1: ["a-free-sample"] } })), offerings: [offering] };
        const made = withAnswerSources(undefined, segment, offering.id, [site, board], false)!;
        // (One first source, every channel feeding it -- the noticeboard too; Questions 17, 7.5, approved 2026-12-15.)
        expect(made.sources.map(source => [source.type, source.group ?? source.channelId, source.channelIds, source.fromAnswers])).toEqual([["funnel", "Sales funnel", ["site", "board"], true]]);
        // (A new channel joins its source.)
        const landing = { ...createBusinessChannel(), id: "landing", category: "Website", name: "Landing Page", stages: ["discovery"] };
        const grown = withAnswerSources(made, segment, offering.id, [site, board, landing], false)!;
        expect(grown.sources.length).toBe(1);
        expect(grown.sources[0].channelIds).toEqual(["site", "board", "landing"]);
        // (Nothing new: the same value.)
        expect(withAnswerSources(made, segment, offering.id, [site, board], false)).toBe(made);
        // (No source is removed by hand: one gone while its answer stands is made again; a removal saved before is not read. Owner, 2026-12-16 14:02 UTC.)
        const removed = { ...made, sources: [], dismissed: ["funnel|group:Sales funnel"] } as typeof made;
        expect(withAnswerSources(removed, segment, offering.id, [site, board], false)!.sources.map(source => source.type)).toEqual(["funnel"]);
        // (A source saved by hand keeps its figures and takes its kind's channels: a kind never twice; owner, 2026-11-16 20:29.)
        const hand = { ...createDemand(), sources: [{ ...createDemandSource("funnel", "site"), id: "mine", estimate: "4" }] };
        const kept = withAnswerSources(hand, segment, offering.id, [site, board, landing], false)!;
        expect(kept.sources[0]).toMatchObject({ id: "mine", estimate: "4", group: "Sales funnel", channelIds: ["site", "board", "landing"] });
        expect(kept.sources.map(source => source.group ?? source.channelId)).toEqual(["Sales funnel"]);
        // (A source through a Samples & Trials channel: "Tried it".)
        expect(funnelIsTrial({ ...segment, profiles: [] }, undefined, { category: "Samples & Trials" })).toBe(true);
    });
});

/* Owner, 2026-11-16 20:29: a kind never twice. */
describe("one source of a kind", () => {
    test("a saved source of a kind takes the kind's channels, its figures kept; two saved of a kind stay apart and none is made", () => {
        const base = lumen.foundation.segments[0];
        const offering = { ...base.offerings[0], questions: { ...base.offerings[0].questions, o42: [] } };
        const segment = { ...base, questions: { ...base.questions, path: ["researcher"], authorise: [], share: [] }, offerings: [offering] };
        const insta = { ...createBusinessChannel(), id: "insta", category: "Social Media", name: "Instagram", stages: ["discovery"] };
        const site = { ...createBusinessChannel(), id: "site", category: "Website", name: "Main Website", stages: ["discovery"] };
        const saved = { ...createDemandSource("funnel", "insta"), id: "mine", calculate: true, inputs: { prospects: "40", qualified: "15", buy: "25" } };
        const one = withAnswerSources({ ...createDemand(), sources: [saved] }, segment, offering.id, [insta, site], false)!;
        expect(one.sources).toHaveLength(1);
        expect(one.sources[0]).toMatchObject({ id: "mine", type: "funnel", channelId: "", group: "Sales funnel", channelIds: ["insta", "site"], inputs: { prospects: "40", qualified: "15", buy: "25" } });
        expect(withAnswerSources(one, segment, offering.id, [insta, site], false)).toBe(one);
        const two = { ...createDemand(), sources: [saved, { ...createDemandSource("funnel", ""), id: "also" }] };
        expect(withAnswerSources(two, segment, offering.id, [insta, site], false)).toBe(two);
    });
});

describe("1.12: O10 says where an in-person Offering is given", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}, profile: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: profile }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("makes Customer Location only at the customer's place, Studio / Shop otherwise, and a Workshop / Class for a class (I3, 2026-12-19)", () => {
        const at = (o10?: string[], o1: string[] = []) => journeySuggestions(segmentOf([{ id: "fit", category: "Service", questions: { o1, o6: ["inperson"], ...(o10 ? { o10 } : {}) } }]), people)
            .filter(entry => entry.stage === "delivery" && entry.category === "In Person").map(entry => entry.name);
        expect(at(["home"])).toEqual(["Customer Location"]);
        expect(at(["place"])).toEqual(["Customer Location"]);
        expect(at(["brief"])).toEqual(["Studio / Shop"]);
        expect(at()).toEqual(["Studio / Shop"]);
        expect(at([], ["classes"])).toEqual(["Studio / Shop", "Workshop / Class"]);
    });
});

describe("B3: a channel the answers make serves the Offerings whose answers made it", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("serves the Offerings received that way, and every Offering where the Segment's own answer made it", () => {
        const segment = segmentOf([
            { id: "kit", category: "Product", questions: { o1: ["physical"], o6: ["shipped"], o20: ["courier"] } },
            { id: "class", category: "Service", questions: { o34: ["skill"], o25: ["session"], o29: ["live"] } }
        ], { discover: ["search"], setting: ["online"] });
        const channels = withAnswerChannels([], [], segment, people);
        const courier = channels.find(channel => channel.stages.includes("delivery") && channel.category !== "Online / Live");
        expect(courier?.offerings).toEqual(["kit"]);
        const booking = channels.find(channel => channel.name === "Booking / Registration Page");
        expect(booking?.offerings).toEqual(["class"]);
        const search = channels.find(channel => channel.stages.includes("discovery"));
        expect(search?.offerings).toEqual([BUSINESS_CHANNEL_ALL_OFFERINGS]);
        // (The suggestion says whose answer it is.)
        expect(journeySuggestions(segment, people).find(entry => entry.stage === "purchase" && entry.name === "Booking / Registration Page")?.offeringIds).toEqual(["class"]);
    });
});

describe("3.2: Visitors from where they buy", () => {
    const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "manage" };
    const segmentOf = (offerings: { id: string; category: string; questions?: Record<string, string[]> }[], questions: Record<string, string[]> = {}) => asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions, profiles: [{ id: "p", name: "A", questions: {} }], offerings: offerings.map(offering => ({ name: offering.id, ...offering })) }]
    }).segments[0];

    it("makes a Visitors row from a Purchase channel of a marketplace, a shop or an online store", () => {
        const segment = segmentOf([{ id: "kit", category: "Product", questions: { o1: ["physical"] } }]);
        const etsy = { id: "etsy", category: "Marketplace", name: "Etsy", notes: "", offerings: [BUSINESS_CHANNEL_ALL_OFFERINGS], stages: ["purchase"], actionIds: {}, actions: {} };
        const rows = demandSuggestions(segment, "kit", [etsy], { sources: [] }, people);
        expect(rows.map(row => row.type)).toContain("marketplace");
    });
});

/* Questions 17, 7.5 (approved 2026-12-15): sources by route to a sale. */
describe("sources by route to a sale", () => {
    const base = lumen.foundation.segments[0];
    const shopper = { ...base, profiles: [], questions: { ...base.questions, path: ["researcher"], authorise: [] as string[], share: [] as string[] } };
    const item = { ...base.offerings[0], id: "item", questions: { ...(base.offerings[0].questions ?? {}), o28: ["once"], o42: [] } };
    const segment = { ...shopper, offerings: [item] };
    const channel = (id: string, category: string, name: string, stages = ["discovery"]) => ({ ...createBusinessChannel(), id, category, name, stages, offerings: [BUSINESS_CHANNEL_ALL_OFFERINGS] });
    const store = channel("store", "Website", "Online Store", ["purchase"]);
    const insta = channel("insta", "Social Media", "Instagram");
    const friend = channel("friend", "Referral & Affiliates", "Customer Referral");

    test("the route: where people come, by enquiry, by tender", () => {
        expect(offeringRoute(segment, "item")).toBe("visit");
        expect(firstSourceKind(segment, "item")).toBe("marketplace");
        const project = { ...segment, offerings: [{ ...item, category: "Service", questions: { ...item.questions, o25: ["project"] } }] };
        expect(offeringRoute(project, "item")).toBe("enquiry");
        expect(firstSourceKind(project, "item")).toBe("funnel");
        const signed = { ...segment, questions: { ...segment.questions, authorise: ["executive"] } };
        expect(offeringRoute(signed, "item")).toBe("enquiry");
        const tender = { ...segment, questions: { ...segment.questions, authorise: ["procurement"] } };
        expect(firstSourceKind(tender, "item")).toBe("contracts");
        expect(firstSourceKind(segment, "item", { relationships: ["b2g"] } as unknown as SegmentIdentity)).toBe("contracts");
    });

    test("bought where people come: one Visitors source, social and referral channels feed it, no Sales funnel or Referrals made", () => {
        const made = withAnswerSources(undefined, segment, "item", [store, insta, friend], false)!;
        expect(made.sources.map(source => [source.type, source.channelIds])).toEqual([["marketplace", ["store", "insta", "friend"]]]);
    });

    test("bought by enquiry: a Sales funnel, and Referrals of its own", () => {
        const project = { ...segment, offerings: [{ ...item, category: "Service", questions: { ...item.questions, o25: ["project"] } }] };
        const made = withAnswerSources(undefined, project, "item", [store, insta, friend], false)!;
        expect(made.sources.map(source => [source.type, source.channelIds])).toEqual([["funnel", ["store", "insta"]], ["referrals", ["friend"]]]);
    });

    test("never a second first source: a held one takes the new channels, whatever its kind", () => {
        const held = { ...createDemand(), sources: [{ ...createDemandSource("funnel"), id: "mine", calculate: true, inputs: { prospects: "100", qualified: "20", buy: "50" } }] };
        const made = withAnswerSources(held, segment, "item", [store, insta], false)!;
        expect(made.sources.map(source => [source.id, source.type, source.channelIds])).toEqual([["mine", "funnel", ["store", "insta"]]]);
    });

    test("a made source no longer made goes while untouched; one with a figure stays", () => {
        const blank = { ...createDemandSource("referrals"), id: "blank", fromAnswers: true, group: "Referrals", channelIds: ["friend"] };
        const typed = { ...createDemandSource("funnel"), id: "typed", fromAnswers: true, estimate: "0", group: "Sales funnel", channelIds: ["insta"] };
        const made = withAnswerSources({ ...createDemand(), sources: [blank, typed] }, segment, "item", [store, insta, friend], false)!;
        // (The typed funnel stays and, as the first source held, takes the store and the friend's channel.)
        expect(made.sources.map(source => [source.id, source.channelIds])).toEqual([["typed", ["insta", "store", "friend"]]]);
    });

    test("Repeat customers where they buy out of habit", () => {
        const kept = { ...segment, questions: { ...segment.questions, path: ["habit"] } };
        const made = withAnswerSources(undefined, kept, "item", [store], false)!;
        expect(made.sources.map(source => source.type)).toEqual(["marketplace", "repeat"]);
        expect(withAnswerSources(undefined, kept, "item", [store], true)!.sources.map(source => source.type)).toEqual(["marketplace"]);
    });
    test("Repeat customers list the Support & Follow Up channels that serve the Offering, a referral one left out, and a saved one takes them", () => {
        const kept = { ...segment, questions: { ...segment.questions, path: ["habit"] } };
        const news = { ...insta, id: "news", category: "Email", name: "Newsletter", stages: ["support"] };
        const shares = { ...friend, id: "shares", stages: ["support"] };
        const made = withAnswerSources(undefined, kept, "item", [store, news, shares], false)!;
        expect(made.sources.map(source => [source.type, source.group, source.channelIds])).toEqual([["marketplace", "Visitors", ["store"]], ["repeat", "Repeat customers", ["news"]]]);
        const saved = { ...createDemand(), sources: [...made.sources.filter(source => source.type !== "repeat"), { ...createDemandSource("repeat"), id: "mine", inputs: { again: "25", often: "annually" } }] };
        const again = withAnswerSources(saved, kept, "item", [store, news, shares], false)!;
        expect(again.sources.map(source => [source.id, source.group, source.channelIds, source.inputs.again])).toContainEqual(["mine", "Repeat customers", ["news"], "25"]);
        expect(withAnswerSources(again, kept, "item", [store, news, shares], false)).toBe(again);
    });
});

/* Questions 18, section 3, P2 (owner, 2026-12-19): Recommended by customers, from the sharing answers. */
describe("Recommended by customers", () => {
    const base = lumen.foundation.segments[0];
    const item = { ...base.offerings[0], id: "item", questions: { ...(base.offerings[0].questions ?? {}), o3: ["once"], o42: [] } };
    const quiet = { ...base, profiles: [], offerings: [item], questions: { ...base.questions, path: ["researcher"], authorise: [] as string[], share: [] as string[] } };
    const channel = (id: string, category: string, name: string, stages: string[]) => ({ ...createBusinessChannel(), id, category, name, stages, offerings: [BUSINESS_CHANNEL_ALL_OFFERINGS] });
    const store = channel("store", "Website", "Online Store", ["purchase"]);
    const shares = channel("shares", "Referral & Affiliates", "Customer Referral", ["support"]);
    const partner = channel("partner", "Referral & Affiliates", "Referral Partner", ["discovery"]);

    test("made where customers tell friends and family, or buy on a recommendation; its channels the referral channels at Support & Follow Up", () => {
        expect(withAnswerSources(undefined, quiet, "item", [store, shares], false)!.sources.map(source => source.type)).toEqual(["marketplace"]);
        const telling = { ...quiet, questions: { ...quiet.questions, share: ["friends"] } };
        const made = withAnswerSources(undefined, telling, "item", [store, shares, partner], false)!;
        expect(made.sources.map(source => [source.type, source.group, source.channelIds])).toEqual([["marketplace", "Visitors", ["store", "partner"]], ["recommended", "Recommended by customers", ["shares"]]]);
        expect(withAnswerSources(made, telling, "item", [store, shares, partner], false)).toBe(made);
        const validating = { ...quiet, questions: { ...quiet.questions, path: ["validator"] } };
        expect(withAnswerSources(undefined, validating, "item", [store], true)!.sources.map(source => source.type)).toEqual(["marketplace", "recommended"]);
    });

    test("none beside a Referrals source, which counts the people introduced; a referral channel at Discover and Support & Follow Up is listed", () => {
        const telling = { ...quiet, questions: { ...quiet.questions, share: ["friends"] } };
        const typed = { ...createDemandSource("referrals"), id: "typed", calculate: true, inputs: { referrals: "15", buy: "60" }, group: "Referrals", channelIds: ["shares"] };
        const held = { ...createDemand(), sources: [{ ...createDemandSource("marketplace"), id: "first", group: "Visitors", channelIds: ["store"] }, typed] };
        expect(withAnswerSources(held, telling, "item", [store, shares], false)).toBe(held);
        const both = channel("both", "Referral & Affiliates", "Customer Referral", ["discovery", "support"]);
        expect(withAnswerSources(undefined, telling, "item", [store, both], false)!.sources.find(source => source.type === "recommended")?.channelIds).toEqual(["both"]);
    });
});

describe("both examples hold their sources as the rules make them", () => {
    test("no made source is added or taken away, every channel that serves an Offering already brings its customers", () => {
        for (const [name, plan] of [["Lumen", lumen], ["Quillfield", quill]] as const) {
            for (const segment of plan.foundation.segments) {
                const channels = plan.engagement.segments.find(entry => entry.segmentId === segment.id)?.channels ?? [];
                for (const offering of segment.offerings) {
                    const demand = plan.engagement.demand[offering.id];
                    if (!demand) {
                        continue;
                    }
                    const made = withAnswerSources(demand, segment, offering.id, channels, demand.recurring);
                    expect(made === demand ? "same" : name + " " + offering.name + ": " + JSON.stringify(made?.sources.map(source => [source.type, source.channelIds]))).toBe("same");
                }
            }
        }
    });
});
