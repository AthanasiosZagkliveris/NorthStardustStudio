/**
 * THE TEN ACTIVITY CARDS THE CUSTOMER CHANNELS MAKE (the channels plan, Part B; owner, 2026-12-19 00:08 and 00:27 UTC+2: "channels make only the 10 activity
 * cards, in their proper categories", no resource, partner or supplier card; three "i" on each instead).
 *
 * Every subchannel stands under one card (channelActivityOf). One card serves all its subchannels in the Organisation: made when the first of them appears, its
 * Description naming them, its Offerings the ones they serve. A card the founder deletes is not made again (capability.channelActivitiesMade); a card still
 * untouched goes with its last subchannel; an edited one stays (the precedent of Questions 12, 8a). The founder's own card of the same category can stand in its
 * place ("Use an existing activity": usedInstead). The channels document, section 6, holds the research behind the names and the "i" lists.
 */
import type { BusinessActivityValue, BusinessCapabilityValue } from "../capability/types.ts";
import { createBusinessActivity } from "../answers/AnswerBusinessCapability.ts";
import { BUSINESS_CHANNEL_ALL_OFFERINGS, type BusinessEngagementValue } from "../businessFoundation/engagementReaders.ts";
import { businessChannelCategoryLabel } from "../businessFoundation/channelCategories.ts";

/** Where a channel card stands: Infrastructure's Operational activities, or one of the Offering's Capability categories. */
type ChannelActivityPlace = { scope: "infrastructure"; category: "operational" } | { scope: "offering"; category: "marketing" | "sales" };

interface ChannelActivity {
    id: string;
    name: string;
    /** What the work is, in one line (the first point of the title "i"). */
    work: string;
    /** Where it is filed; A4 moves to Infrastructure when its places serve every Offering (placeOf). */
    place: ChannelActivityPlace;
    /** A routine's rhythm as made; the founder may change it. */
    frequency: "daily" | "weekly" | "monthly";
    /** What it starts with: marketing runs from the Plan Start, the rest from the Opening Date. */
    startsOn: "before" | "opening";
    /** The Resources "i": what its channels need, then the other common ones. */
    resources: { channels: readonly string[]; common: readonly string[] };
    /** The Team "i": the partners and suppliers its channels need, then the other common ones. */
    team: { channels: readonly string[]; common: readonly string[] };
    /**
     * The Resources "i" on which sales its ticked resources count (Questions 18 s3, S1; owner, 2026-12-29 01:47 and 01:49 UTC+2: "2 different activities could
     * carry their expences and time", "they should carry the proper help"): the posting card's on the sales sent, a studio, fair or visit card's on the sales
     * handed over (costs.ts, fallsOn).
     */
    falls?: readonly string[];
    /** The Documents & Rights its work needs, by group: names only ("music" stands for the country's music licence). */
    documents?: readonly { group: "Insurances" | "Licences" | "Royalties" | "Certificates"; names: readonly string[] }[];
}

const MARKETING: ChannelActivityPlace = { scope: "offering", category: "marketing" };
const SALES: ChannelActivityPlace = { scope: "offering", category: "sales" };
const OPERATIONAL: ChannelActivityPlace = { scope: "infrastructure", category: "operational" };

export const CHANNEL_ACTIVITIES: readonly ChannelActivity[] = [
    {
        id: "A1", name: "Promote on social media and in groups", place: MARKETING, frequency: "weekly", startsOn: "before",
        work: "Plan, make and post what you share on your social pages and in groups, and answer comments.",
        resources: { channels: [], common: ["Phone photo kit", "A design app (often free)", "A scheduler (often free)"] },
        documents: [{ group: "Licences", names: ["Music and images for your posts"] }],
        team: { channels: [], common: ["Advert space (social adverts)", "An influencer", "A photographer"] }
    },
    {
        id: "A2", name: "Online representation", place: SALES, frequency: "weekly", startsOn: "opening",
        work: "Keep your website, online shop and marketplace listings right: photos, prices, stock, help pages and booking slots.",
        resources: { channels: ["Website and shop plan", "Domain name"], common: ["Product photography set", "A design app"] },
        team: { channels: [], common: ["A web designer"] }
    },
    {
        id: "A3", name: "Customer communication", place: SALES, frequency: "daily", startsOn: "opening",
        work: "Answer questions and bookings, send files and reminders, ask for reviews and referrals, and send your newsletter.",
        resources: { channels: ["Email inbox (often free)", "Phone line (often free)", "Email marketing tool (often free)", "Video call plan", "Referral rewards"], common: ["Laptop, phone and broadband"] },
        team: { channels: [], common: ["A copywriter", "A virtual assistant"] }
    },
    {
        id: "A4", name: "Operating a studio or shop", place: SALES, frequency: "weekly", startsOn: "opening",
        work: "Open and close, serve visitors, take payment, wrap and hand over sales and collections in your opening hours.",
        resources: { channels: ["Studio or shop", "Shop fit-out and signage", "Card reader", "Carrier bags or wrapping"], common: ["Utilities", "Cleaning"] },
        falls: [
            "A resource you tick here, such as a carrier bag, counts only on the sales handed over in person. One you also tick on Pack and send orders, such as tissue, counts on every sale.",
            "Add each one as a Materials & Stock card with its price, how many you buy at a time, and how many a sale uses on the Offering's Delivery card.",
            "Wrapping and handing over a sale is part of this card's time.",
            "Some places charge for single-use bags or ban plastic ones, so check your country's, state's or council's rules."
        ],

        documents: [{ group: "Insurances", names: ["Property & stock cover", "Public liability"] }, { group: "Licences", names: ["music"] }],
        team: { channels: ["Landlord (when rented)"], common: ["Staff for opening hours"] }
    },
    {
        id: "A5", name: "Markets, fairs and events", place: MARKETING, frequency: "monthly", startsOn: "before",
        work: "Book, prepare, travel to and run your stall or stand, wrap and hand over what you sell, then pack down.",
        resources: { channels: ["Stall or stand fee", "Venue hire", "Stall kit", "Event travel", "Card reader", "Carrier bags or wrapping"], common: ["Van hire"] },
        falls: [
            "A resource you tick here, such as a carrier bag, counts only on the sales handed over in person. One you also tick on Pack and send orders, such as tissue, counts on every sale.",
            "Add each one as a Materials & Stock card with its price, how many you buy at a time, and how many a sale uses on the Offering's Delivery card.",
            "Wrapping and handing over a sale is part of this card's time.",
            "Some places charge for single-use bags or ban plastic ones, so check your country's, state's or council's rules."
        ],

        documents: [{ group: "Licences", names: ["A market trader licence (sometimes)"] }, { group: "Insurances", names: ["Public liability"] }, { group: "Certificates", names: ["An electrical safety test of stall kit (markets often ask)"] }],
        team: { channels: ["Event organiser", "Venue"], common: [] }
    },
    {
        id: "A6", name: "Visit customers and trade buyers", place: SALES, frequency: "monthly", startsOn: "opening",
        work: "Travel to meet shops, trade buyers and customers at their place. Pitch, take orders and re-orders.",
        resources: { channels: ["Mileage", "Samples given away", "Printing (a price list)"], common: ["A vehicle", "Parking", "Carrier bags or wrapping"] },
        falls: [
            "A resource you tick here, such as a carrier bag, counts only on the sales handed over in person. One you also tick on Pack and send orders, such as tissue, counts on every sale.",
            "Add each one as a Materials & Stock card with its price, how many you buy at a time, and how many a sale uses on the Offering's Delivery card.",
            "Wrapping and handing over a sale is part of this card's time.",
            "Some places charge for single-use bags or ban plastic ones, so check your country's, state's or council's rules."
        ],

        documents: [{ group: "Insurances", names: ["Business use on your motor cover"] }],
        team: { channels: [], common: [] }
    },
    {
        id: "A7", name: "Pack and send orders", place: SALES, frequency: "weekly", startsOn: "opening",
        work: "Pack, label and send each order, and sort out lost parcels.",
        resources: { channels: ["Postal boxes or mailers", "Tissue or padding", "Tape and labels"], common: ["Label printer", "Scales", "Shipping software"] },
        falls: [
            "A resource you tick here, such as a postal box, counts only on the sales sent. One you also tick on a studio, fair or visit card, such as tissue, counts on every sale.",
            "Add each one as a Materials & Stock card with its price, how many you buy at a time, and how many a sale uses on the Offering's Delivery card.",
            "This card's time is packing, labelling and taking the parcels to the post. The postage itself goes on the courier's Logistics & Fulfilment card."
        ],
        documents: [{ group: "Insurances", names: ["Goods in transit"] }],
        team: { channels: ["Courier", "Fulfilment service"], common: [] }
    },
    {
        id: "A8", name: "Bookkeeping", place: OPERATIONAL, frequency: "monthly", startsOn: "opening",
        work: "Send invoices and payment links, chase late payers, and match payouts and cash to the sales.",
        resources: { channels: [], common: ["Accounting software"] },
        team: { channels: [], common: ["A bookkeeper or accountant"] }
    },
    {
        id: "A9", name: "Collaborations", place: MARKETING, frequency: "monthly", startsOn: "before",
        work: "Find and brief referral partners, affiliates and influencers, check what they bring and pay them.",
        resources: { channels: ["Gifted products"], common: [] },
        team: { channels: ["Influencer", "Referral partner", "Affiliates"], common: [] }
    },
    {
        id: "A10", name: "Run adverts and printed mail", place: MARKETING, frequency: "monthly", startsOn: "before",
        work: "Plan and run an advert or a printed mailing, then check what it brought in.",
        resources: { channels: ["Printing"], common: [] },
        documents: [{ group: "Licences", names: ["Images for your adverts"] }],
        team: { channels: ["Printer", "Advert space"], common: ["A designer"] }
    }
];

/** The Bookkeeping card: every Organisation with an Opening Date keeps books, whatever its channels (the bookkeeping proposal B1). */
export const BOOKKEEPING = "A8";

export const channelActivityById = (id: string | undefined): ChannelActivity | undefined => CHANNEL_ACTIVITIES.find(entry => entry.id === id);

/** The subchannels that stand under another card than their category's, by category label then name. */
const BY_NAME: Record<string, Record<string, string>> = {
    "Website": { "Contact Page": "A3", "Live Chat": "A3" },
    "In Person": { "Studio / Shop": "A4", "Pickup / Collection": "A4", "Sales Visit": "A6", "Customer Location": "A6" },
    "Online / Live": { "Live Stream": "A1" },
    "Referral & Affiliates": { "Customer Referral": "A3" },
    "Samples & Trials": { "Free Sample": "A7", "Taster Session / Free Class": "A5" }
};

/** Each category's card, for its other subchannels and for a name the founder typed in it. "Other" makes none. */
const BY_CATEGORY: Record<string, string> = {
    "Social Media": "A1", "Community": "A1",
    "Website": "A2", "Marketplace": "A2", "Online Reviews": "A2",
    "In Person": "A5",
    "Email": "A3", "Phone & Messaging": "A3", "Online / Live": "A3", "File Delivery": "A3", "Samples & Trials": "A3",
    "Direct Payment": "A8",
    "Physical Delivery": "A7",
    "Retail & Wholesale": "A6",
    "Referral & Affiliates": "A9",
    "Advertising": "A10", "Print & Mail": "A10"
};

/** The card a subchannel stands under ("A1" to "A10"), "" for a subchannel of "Other" or of a category the founder named. */
export function channelActivityOf(category: string, name: string): string {
    const label = businessChannelCategoryLabel(category.trim());
    return BY_NAME[label]?.[name.trim()] ?? BY_CATEGORY[label] ?? "";
}

/** A subchannel in the Organisation: its Segment, its channel and the Offerings it serves. */
interface ChannelActivitySource {
    segmentId: string;
    channelId: string;
    category: string;
    name: string;
    offeringIds: string[];
}

/** The subchannels each card stands for, in the order the Segments and their channels come. */
export function channelActivitySources(
    engagement: BusinessEngagementValue,
    segments: readonly { id: string; offerings: readonly { id: string }[] }[]
): Map<string, ChannelActivitySource[]> {
    const sources = new Map<string, ChannelActivitySource[]>();
    segments.forEach(segment => {
        const channels = engagement.segments.find(entry => entry.segmentId === segment.id)?.channels ?? [];
        const segmentOfferings = segment.offerings.map(offering => offering.id);
        channels.forEach(channel => {
            const id = channelActivityOf(channel.category, channel.name);
            if (!id || channel.name.trim() === "") {
                return;
            }
            const offeringIds = channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS)
                ? segmentOfferings
                : channel.offerings.filter(offering => segmentOfferings.includes(offering));
            const source = { segmentId: segment.id, channelId: channel.id, category: channel.category, name: channel.name.trim(), offeringIds };
            sources.set(id, [...(sources.get(id) ?? []), source]);
            // (A marketplace's payouts are booked too: its subchannel stands under Bookkeeping as well as its listing card (the bookkeeping proposal B1).)
            if (businessChannelCategoryLabel(channel.category.trim()) === "Marketplace" && id !== BOOKKEEPING) {
                sources.set(BOOKKEEPING, [...(sources.get(BOOKKEEPING) ?? []), source]);
            }
        });
    });
    return sources;
}

/** "Instagram", "Instagram and TikTok", "Instagram, TikTok and Facebook": the subchannels a card stands for, each name once. */
export function subchannelList(names: readonly string[]): string {
    const unique = [...new Set(names)];
    return unique.length <= 1 ? (unique[0] ?? "") : unique.slice(0, -1).join(", ") + " and " + unique[unique.length - 1];
}

/** Every activity card of the page, in both places. */
const allActivities = (capability: BusinessCapabilityValue): BusinessActivityValue[] =>
    [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities];

/** A card the channels made that the founder has not touched: its name as made, no hours, no Team, no Resources, not completed. */
export function untouchedChannelActivity(activity: BusinessActivityValue): boolean {
    const made = channelActivityById(activity.channelActivity);
    return made !== undefined
        && activity.name.trim() === made.name
        && Object.values(activity.hours ?? {}).every(hours => hours.trim() === "")
        && activity.performerIds.length === 0
        && activity.resources.length === 0
        && !activity.completed;
}

/** A4's place: Infrastructure's Operational activities when its places serve every Offering the Organisation has, else the Offering's Sales & Customer. */
function placeOf(made: ChannelActivity, sources: readonly ChannelActivitySource[], allOfferings: readonly string[]): ChannelActivityPlace {
    if (made.id !== "A4") {
        return made.place;
    }
    const served = new Set(sources.flatMap(source => source.offeringIds));
    return allOfferings.length > 0 && allOfferings.every(offering => served.has(offering)) ? OPERATIONAL : made.place;
}

/** The capability with one activity changed wherever it is. */
function withActivityChanged(capability: BusinessCapabilityValue, id: string, change: (activity: BusinessActivityValue) => BusinessActivityValue | undefined): BusinessCapabilityValue {
    const apply = (list: BusinessActivityValue[]) => list.flatMap(activity => {
        if (activity.id !== id) {
            return [activity];
        }
        const next = change(activity);
        return next ? [next] : [];
    });
    return {
        ...capability,
        activities: capability.activities.map(category => ({ ...category, activities: apply(category.activities) })),
        offering: { ...capability.offering, activities: apply(capability.offering.activities) }
    };
}

/**
 * THE CARDS THE CHANNELS MAKE, kept in step with the subchannels (B2-B4). For each of the ten cards:
 * - a subchannel stands under it and no card holds it: made once (and remembered in channelActivitiesMade), routine, at its frequency, starting Before
 *   Opening Date (marketing, at the plan's first month) or with the Opening Date, its Description naming the subchannels, the Offerings they serve ticked (Offering's Capability only);
 * - one made before that the founder deleted is not made again;
 * - while it stands: its Offerings always follow the subchannels', its Description while it is still the list the app wrote;
 * - its last subchannel gone: an untouched card goes, an edited one stays.
 * Bookkeeping (A8) is made for every Organisation with an Opening Date, with or without a subchannel, stands for Direct Payment and Marketplace subchannels,
 * and stays when they go (the bookkeeping proposal B1).
 * The founder's own card standing in its place (usedInstead) is never changed. The capability is returned as it was where nothing changes.
 */
export function withChannelActivities(
    engagement: BusinessEngagementValue,
    capability: BusinessCapabilityValue,
    segments: readonly { id: string; offerings: readonly { id: string }[] }[],
    dates: { planStart: string; opening: string } = { planStart: "", opening: "" }
): BusinessCapabilityValue {
    const sources = channelActivitySources(engagement, segments);
    const allOfferings = [...new Set(segments.flatMap(segment => segment.offerings.map(offering => offering.id)))];
    const madeBefore = capability.channelActivitiesMade ?? [];
    const madeNext = [...madeBefore];
    let next = capability;
    const knownNames = new Set(engagement.segments.flatMap(entry => entry.channels.map(channel => channel.name.trim())));
    /** The Description is still the app's: empty, or a list of subchannel names only. */
    const writtenByApp = (text: string) => text.trim() === "" || text.split(/, | and /).every(name => knownNames.has(name.trim()));
    for (const made of CHANNEL_ACTIVITIES) {
        const standing = sources.get(made.id) ?? [];
        const cards = allActivities(next).filter(activity => activity.channelActivity === made.id);
        // (Bookkeeping stands for the business itself: made with the Opening Date, and never taken away by a channel change.)
        const everyBusiness = made.id === BOOKKEEPING && dates.opening !== "";
        if (standing.length === 0 && made.id === BOOKKEEPING && cards.length > 0) {
            continue;
        }
        if (standing.length === 0 && !everyBusiness) {
            cards.filter(untouchedChannelActivity).forEach(card => {
                next = withActivityChanged(next, card.id, () => undefined);
            });
            continue;
        }
        const offeringIds = [...new Set(standing.flatMap(source => source.offeringIds))].filter(offering => allOfferings.includes(offering));
        const description = subchannelList(standing.map(source => source.name));
        if (cards.length === 0) {
            if (madeBefore.includes(made.id)) {
                continue;
            }
            const place = placeOf(made, standing, allOfferings);
            const startDate = made.startsOn === "before" ? dates.planStart || dates.opening : dates.opening;
            const activity: BusinessActivityValue = {
                ...createBusinessActivity(place.category),
                name: made.name,
                description,
                timing: "routine",
                frequency: made.frequency,
                startsOn: made.startsOn,
                ...(startDate ? { startDate } : {}),
                offeringIds: place.scope === "offering" ? offeringIds : [],
                channelActivity: made.id
            };
            next = place.scope === "offering"
                ? { ...next, offering: { ...next.offering, activities: [...next.offering.activities, activity] } }
                : withInfrastructureActivity(next, activity);
            madeNext.push(made.id);
            continue;
        }
        // (Kept in step: the card the channels made, still under its name, never the founder's own card standing in its place.)
        cards.filter(card => card.name.trim() === made.name).forEach(card => {
            const inOffering = next.offering.activities.some(activity => activity.id === card.id);
            // (Its Offerings always follow the channels' own answers, and can't be ticked on the card (owner, 2026-12-27 14:45 UTC+2, 9: "better to not be
            // editable the options on the offerings, once they have been generated from existed options").)
            const nextOfferings = inOffering ? offeringIds : card.offeringIds;
            const nextDescription = writtenByApp(card.description) ? description : card.description;
            if (nextDescription !== card.description || JSON.stringify(nextOfferings) !== JSON.stringify(card.offeringIds)) {
                next = withActivityChanged(next, card.id, activity => ({ ...activity, description: nextDescription, offeringIds: nextOfferings }));
            }
        });
    }
    if (madeNext.length !== madeBefore.length) {
        next = { ...next, channelActivitiesMade: madeNext };
    }
    return next;
}

/** Whether a card the channels made still stands under its own name (not the founder's own card in its place): its Offerings follow the channels, not ticked. */
export function underChannelName(activity: Pick<BusinessActivityValue, "name" | "channelActivity">): boolean {
    const made = CHANNEL_ACTIVITIES.find(entry => entry.id === activity.channelActivity);
    return made !== undefined && activity.name.trim() === made.name;
}

/** The capability with an activity in Infrastructure's Operational activities (the category made when it is not there yet). */
function withInfrastructureActivity(capability: BusinessCapabilityValue, activity: BusinessActivityValue): BusinessCapabilityValue {
    const has = capability.activities.some(category => category.id === "operational");
    return {
        ...capability,
        activities: has
            ? capability.activities.map(category => category.id === "operational" ? { ...category, activities: [...category.activities, activity] } : category)
            : [...capability.activities, { id: "operational", name: "", activities: [activity] }]
    };
}

/**
 * "USE AN EXISTING ACTIVITY" (B2): the founder's own card stands in the place of the card the channels made. The made card goes, the founder's card takes its
 * id ("A1" to "A10"), and the card is not made again (it stays in channelActivitiesMade).
 */
export function usedInstead(capability: BusinessCapabilityValue, madeId: string, ownId: string): BusinessCapabilityValue {
    const made = allActivities(capability).find(activity => activity.id === madeId);
    if (!made?.channelActivity || madeId === ownId) {
        return capability;
    }
    const id = made.channelActivity;
    const without = withActivityChanged(capability, madeId, () => undefined);
    const swapped = withActivityChanged(without, ownId, activity => ({ ...activity, channelActivity: id }));
    const remembered = swapped.channelActivitiesMade ?? [];
    return remembered.includes(id) ? swapped : { ...swapped, channelActivitiesMade: [...remembered, id] };
}

/** The founder's cards that may stand in a made card's place: the same category, not made by the channels, not completed. */
export function cardsToUseInstead(capability: BusinessCapabilityValue, made: BusinessActivityValue): BusinessActivityValue[] {
    return allActivities(capability).filter(activity => activity.id !== made.id && activity.category === made.category && !activity.channelActivity && !activity.completed && activity.name.trim() !== "");
}
