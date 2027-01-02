import type { BusinessCustomerSegmentValue } from "./answers/AnswerBusinessFoundation.ts";
import { BUSINESS_CHANNEL_ALL_OFFERINGS, BUSINESS_JOURNEY_STAGES, type BusinessChannelValue, type BusinessOfferingRelationshipEntryValue, type BusinessRelationshipTypeValue } from "./businessFoundation/engagementReaders.ts";
import { effectiveOfferingAnswers, effectiveProfileAnswers, effectiveSegmentAnswers, offeringIsPhysical } from "./answers/EffectiveAnswers.ts";
import { DEMAND_SOURCES, type DemandValue, createDemand, createDemandSource, demandChannelIds } from "./DemandCapacity.ts";
import { MARKETPLACES as MARKETPLACE_LIST } from "./choices/Marketplaces.ts";
import { type HelpPlaces, MARKETPLACES_OF_FORM, appStoresByIncome, sellsDirectly, writtenInNames } from "./choices/SegmentQuestions.ts";
import { TRIED_OPTIONS } from "./choices/ProfileQuestions.ts";
import { businessProfileOfferings } from "./businessFoundation/engagementPage.ts";
import { type SegmentIdentity, segmentIsBusiness } from "./SegmentContext.ts";
import { offeringFormOf, ownShopSells } from "./choices/OfferingQuestions.ts";
import { BUSINESS_CHANNEL_CATEGORIES } from "./businessFoundation/channelCategories.ts";

/*
    CUSTOMER ENGAGEMENT FOLLOWS THE FOUNDATION (Questions 17, section 3; Questions 2, section 7.4): what Page 1 already says about a Segment proposes its channels, stage by
    stage, a relationship type for each Offering, and the rows of each Offering's Demand. Everything here is a SUGGESTION the founder adds or leaves: nothing is
    written by itself. Every rule maps a Page 1 option id to a channel category and subchannel by their labels (channelCategories.ts); an option with no channel
    is left out (listed in Questions 17).
*/

/** One channel the Foundation suggests for a stage: its category, its subchannel ("" for the category alone) and where it comes from. */
export interface ChannelSuggestion {
    /** A journey stage id (BUSINESS_JOURNEY_STAGES). */
    stage: string;
    category: string;
    name: string;
    /** The Page 1 answer it comes from, in a few words: "how they discover you". */
    source: string;
    /** A platform or event the Profiles name (their social media, communities, events): that very subchannel, never another of its channel. */
    named?: boolean;
    /**
     * OFFERED, NOT MADE (owner's pick, 2026-12-19 12:49 UTC+2): a subchannel the answer allows but does not make -- the Text / SMS and WhatsApp of "Phone, text or
     * messaging apps", the Live Chat of "Live chat or contact form" -- stands as a faded tile in its channel's dialog, added only when pressed.
     */
    offered?: boolean;
    /**
     * THE OFFERINGS WHOSE ANSWERS MADE IT (B3; owner, 2026-11-17 08:38): an Offering's own answers (how it is received, sent, kept in touch about, helped after,
     * booked, tried) make a channel that serves that Offering; absent, the Segment's or its Profiles' answers made it, and it serves every Offering.
     */
    offeringIds?: string[];
}

type Pick = readonly [category: string, name: string];

/** The one Online Reviews subchannel (I13, owner 2026-12-19 03:20 UTC+2): the review sites it lists are the competitors' that fit (reviewSites.ts). */
export const REVIEW_SITES: Pick = ["Online Reviews", "Review Sites"];

/** Where customers discover new products (the Segment's `discover`) → a Discover channel. Media, reviews and comparison sites lead to the review sites, as the
 *  Profiles' online reviews do (COMPARE; I13, 2026-12-19). Events and trade shows make none: the Profiles' events do (I12, owner 2026-12-19 02:00 UTC+2). */
const DISCOVER: Readonly<Record<string, Pick>> = {
    peers: ["Referral & Affiliates", "Customer Referral"],
    media: REVIEW_SITES,
    communities: ["Community", ""],
    creators: ["Referral & Affiliates", "Influencer / Ambassador"],
    algorithmic: ["Social Media", ""],
    search: ["Website", "Main Website"],
    passing: ["In Person", "Studio / Shop"],
    sales: ["In Person", "Sales Visit"],
    partners: ["Referral & Affiliates", "Referral Partner"],
    affiliates: ["Referral & Affiliates", "Affiliate"],
    flyers: ["Print & Mail", "Flyers / Posters"],
    post: ["Print & Mail", "Direct Mail"]
};

/** Where they see adverts (Box 4, 3a) → its Advertising subchannel at Discover. */
const ADVERTS: Readonly<Record<string, string>> = { press: "Newspaper / Magazine", radio: "Radio", tv: "TV", outdoor: "Billboard / Outdoor", journals: "Newspaper / Magazine" };

/** The way to try it first each Offering's form gives, where they discover by free samples, tasters or trials (owner, 2026-11-16 17:38). */
function trialOf(physical: boolean, form: string | undefined): string {
    return physical ? "Free Sample" : form === "digital" ? "Free Trial" : form === "classes" ? "Taster Session / Free Class" : "Demo";
}

/** The Profiles' social media (C2) → Social Media and its platform. */
const SOCIAL: Readonly<Record<string, string>> = {
    instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", tiktok: "TikTok", pinterest: "Pinterest", "x-twitter": "X (Twitter)"
};

/** The Profiles' communities (C3) → Community and its platform. */
const COMMUNITIES: Readonly<Record<string, string>> = {
    "facebook-group": "Facebook Group", discord: "Discord", reddit: "Reddit", slack: "Slack", meetup: "Meetup"
};

/** The Profiles' events (C4) → In Person and the kind of event. */
const EVENTS: Readonly<Record<string, string>> = {
    market: "Market / Pop-up", fair: "Trade Fair / Exhibition", workshop: "Workshop / Class", talk: "Event / Talk"
};

/** How the Profiles compare options (D1) → an Evaluation channel; the ways to try it first their Samples & Trials subchannel, a catalogue Print & Mail's (owner, 2026-11-16 17:38). */
const COMPARE: Readonly<Record<string, Pick>> = {
    "your-website": ["Website", "Main Website"],
    // (Online reviews and comparison sites, one option since 2026-12-19 (I9): the review sites, I13.)
    "reviews-and-recommendations-online": REVIEW_SITES,
    "a-free-sample": ["Samples & Trials", "Free Sample"],
    "a-free-trial": ["Samples & Trials", "Free Trial"],
    "a-demo": ["Samples & Trials", "Demo"],
    "a-taster-session-or-free-class": ["Samples & Trials", "Taster Session / Free Class"],
    "a-catalogue-or-brochure": ["Print & Mail", "Catalogue / Brochure"],
    "a-quote-or-proposal": ["Email", "Direct Email"],
    "what-other-people-recommend": ["Referral & Affiliates", "Customer Referral"],
    // (A phone call or a video call, each its own channel; owner, 2026-12-17.)
    "a-phone-call": ["Phone & Messaging", "Phone Call"],
    "a-video-call": ["Online / Live", ""]
};

/** Where the Segment buys (`setting`, up to three since 2026-12-19, I2) → a Purchase channel. Online, the markets and directly from you are worked out in
 *  journeySuggestions (an Online Store only where an item is sold; the Profiles' markets; the ways they reach you); other shops are the shops they name. */
const SETTING: Readonly<Record<string, readonly Pick[]>> = {
    // (In a shop: whose shop is each Offering's O40, below; 2026-12-24.)
    // (A marketplace the founder names: Etsy, Amazon and the rest are the Marketplace channel's subchannels.)
    marketplace: [["Marketplace", ""]]
};

/** "Directly from you" (I2): the ways they reach you that a sale can be made through. */
const DIRECT_WAYS = ["phone", "email", "inperson"];

/** The marketplaces the Segment shops on (Box 4, 7a, `marketplaces`) → that Marketplace subchannel; Other by the name written in. */
const MARKETPLACES: Readonly<Record<string, string>> = Object.fromEntries(MARKETPLACE_LIST.map(entry => [entry.id, entry.provider]));

/** The shops that sell each Offering (O40, Which shops sell it?; the Segment's Box 4, 7b until 2026-12-24) → your own shop, or Retail & Wholesale's stockist,
 *  concession, distributor or reseller. */
const SHOPS: Readonly<Record<string, Pick>> = {
    own: ["In Person", "Studio / Shop"],
    stockists: ["Retail & Wholesale", "Retail Stockist"],
    concession: ["Retail & Wholesale", "Concession / Shop-in-shop"],
    distributors: ["Retail & Wholesale", "Distributor"],
    resellers: ["Retail & Wholesale", "Reseller"]
};

/** How the Segment pays (`pay`) → Direct Payment and its way. Buy Now, Pay Later is offered at the checkout a payment link opens (Klarna, Afterpay). */
const PAY: Readonly<Record<string, string>> = {
    card: "Card", wallet: "Payment Link", cash: "Cash", invoicepo: "Invoice", transfer: "Bank Transfer", bnpl: "Payment Link"
};

/** How customers get an Offering (How do they get it?) → a Delivery channel. */
const RECEIVE: Readonly<Record<string, Pick>> = {
    // (In person: at the customer's place; at yours, Studio / Shop -- worked out in journeySuggestions by Where?, I3.)
    download: ["File Delivery", ""],
    byyou: ["File Delivery", ""],
    live: ["Online / Live", ""],
    inperson: ["In Person", "Customer Location"],
    delivered: ["Physical Delivery", ""],
    pickup: ["In Person", "Pickup / Collection"],
    online: ["Website", ""]
};

/** How each order travels (O20), how the files go (O21) and the tool of a live session (O22) → that very delivery subchannel; Other by the name written in. A
 *  download link names no one service (WeTransfer, Google Drive, Dropbox or OneDrive): it suggests File Delivery, its service chosen there. */
const SENT: Readonly<Record<string, Readonly<Record<string, Pick>>>> = {
    // (A fulfilment service makes no channel: Third-party Fulfilment is disconnected from the channels, owner, 2026-12-23 01:20 UTC+2.)
    o20: { courier: ["Physical Delivery", "Courier"], postal: ["Physical Delivery", "Postal Service"], local: ["Physical Delivery", "Local Delivery"], freight: ["Physical Delivery", "Pallet / Freight"] },
    o21: { attachment: ["File Delivery", "Email Attachment"], wetransfer: ["File Delivery", "WeTransfer"], googledrive: ["File Delivery", "Google Drive"], dropbox: ["File Delivery", "Dropbox"], onedrive: ["File Delivery", "OneDrive"], portal: ["File Delivery", "Client Portal"], link: ["File Delivery", ""] },
    o22: { zoom: ["Online / Live", "Zoom"], meet: ["Online / Live", "Google Meet"], teams: ["Online / Live", "Microsoft Teams"], stream: ["Online / Live", "Live Stream"] }
};
const SENT_OTHER: Readonly<Record<string, string>> = { o20: "Physical Delivery", o21: "File Delivery", o22: "Online / Live" };

/**
 * WHERE CUSTOMERS REACH YOU FOR HELP (the Segment's Support & Communication, `help`; owner, 2026-12-17, "Support channels defined") → a Support & Follow Up channel.
 * Messages on social media, the community and marketplace messages are the platforms the Profiles and the Segment name (journeySuggestions); a messaging app or a
 * video call waits for its app to be named.
 */
const HELP_REACH: Readonly<Record<string, Pick>> = {
    phone: ["Phone & Messaging", "Phone Call"],
    email: ["Email", "Direct Email"],
    contact: ["Website", "Contact Page"],
    faq: ["Website", "Help Centre / FAQ"],
    video: ["Online / Live", ""],
    inperson: ["In Person", "Studio / Shop"]
};
/** The other subchannels a grouped tick allows, offered and not made (owner's pick, 2026-12-19 12:49 UTC+2). */
const HELP_OFFERED: Readonly<Record<string, readonly Pick[]>> = {
    phone: [["Phone & Messaging", "Text / SMS"], ["Phone & Messaging", "WhatsApp"]],
    contact: [["Website", "Live Chat"]]
};


/** The names a Segment writes in under a question's Other (Box 4, 7a), where Other is ticked: each once, several parted by commas or semicolons. */
function segmentWrittenIn(answers: Readonly<Record<string, string[] | undefined>>, key: string): string[] {
    return writtenIn([answers], key);
}

/**
 * The names the Profiles write in under a question's Other, where Other is ticked: each name once (the first spelling kept), several in one box parted by commas
 * or semicolons. A name the list already offers is left to its own option.
 */
function writtenIn(profiles: readonly Record<string, string[] | undefined>[], key: string): string[] {
    const names = profiles
        .filter(answers => (answers[key] ?? []).includes("other"))
        .flatMap(answers => writtenInNames(answers[key + "-other"]));
    return names.filter((name, at) => names.findIndex(other => other.toLocaleLowerCase() === name.toLocaleLowerCase()) === at);
}

/**
 * Where a Segment's customers can be helped by name (owner's plan, 2026-12-17): the social platforms and communities its Profiles name (C2, C3, with the names
 * written in) and the marketplaces it buys on (Box 4, 7a), each by its channel name. The Support & Communication ticks offer each as its own tick.
 */
export function segmentHelpPlaces(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): HelpPlaces {
    const answers = effectiveSegmentAnswers(segment, identity);
    const profiles = segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, identity));
    const ids = (key: string) => [...new Set(profiles.flatMap(entry => entry[key] ?? []))];
    const once = (names: string[]) => names.filter((name, at) => names.findIndex(other => other.toLocaleLowerCase() === name.toLocaleLowerCase()) === at);
    return {
        social: once([...ids("c2").flatMap(id => SOCIAL[id] ?? []), ...writtenIn(profiles, "c2")]),
        community: once([...ids("c3").flatMap(id => COMMUNITIES[id] ?? []), ...writtenIn(profiles, "c3")]),
        marketplace: once([...(answers.marketplaces ?? []).flatMap(id => MARKETPLACES[id] ?? []), ...segmentWrittenIn(answers, "marketplaces")])
    };
}

/** The channels one Segment's Foundation suggests, stage by stage, each once (the first source that gives it names it). A local Segment's In Person and Community come first. */
export function journeySuggestions(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): ChannelSuggestion[] {
    const answers = effectiveSegmentAnswers(segment, identity);
    const profiles = segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, identity));
    const offerings = segment.offerings.map(offering => effectiveOfferingAnswers(offering, segment, identity));
    const ids = (list: readonly (Record<string, string[] | undefined>)[], key: string) => [...new Set(list.flatMap(entry => entry[key] ?? []))];

    const out: ChannelSuggestion[] = [];
    // (Offered, not made: a faded tile only, never over one the answers make.)
    const offer = (stage: string, [category, name]: Pick, source: string) => {
        if (!out.some(entry => entry.stage === stage && entry.category === category && entry.name === name)) {
            out.push({ stage, category, name, source, named: true, offered: true });
        }
    };
    const add = (stage: string, [category, name]: Pick, source: string, named = false, offeringId?: string) => {
        const found = out.find(entry => entry.stage === stage && entry.category === category && entry.name === name);
        if (!found) {
            out.push({ stage, category, name, source, ...(named ? { named: true } : {}), ...(offeringId ? { offeringIds: [offeringId] } : {}) });
        } else if (found.offered) {
            // (Made after all by another answer: no longer only offered.)
            delete found.offered;
            found.source = source;
            if (named) { found.named = true; }
            if (offeringId) { found.offeringIds = [offeringId]; }
        } else if (found.offeringIds) {
            // (One more Offering's answer makes it too; the Segment's own makes it every Offering's.)
            if (!offeringId) {
                delete found.offeringIds;
            } else if (!found.offeringIds.includes(offeringId)) {
                found.offeringIds.push(offeringId);
            }
        }
    };
    const idAt = (at: number) => segment.offerings[at]?.id;
    // (WHERE THEY DOWNLOAD IT (C2): your website's Online Store; the marketplaces the Segment names that hand over downloads, else the category for the founder to
    // name; the app store the Segment names, else the one its household income points to, the other offered (owner, 2026-12-22 22:40 UTC+2).)
    const downloads = (answers.marketplaces ?? []).filter(id => MARKETPLACES_OF_FORM.digital.includes(id) && MARKETPLACES[id]).map(id => MARKETPLACES[id]);
    const written = segmentWrittenIn(answers, "marketplaces");
    const stores = (answers.marketplaces ?? []).filter(id => MARKETPLACES_OF_FORM.app.includes(id));
    const byIncome = appStoresByIncome((answers.income ?? [])[0]);
    const downloadPlaces = (places: readonly string[]): { pick: Pick }[] => places.flatMap(place => {
        if (place === "website") {
            return [{ pick: ["Website", "Online Store"] as Pick }];
        }
        if (place === "marketplace") {
            const all = [...downloads, ...written];
            return all.length > 0 ? all.map(name => ({ pick: ["Marketplace", name] as Pick })) : [{ pick: ["Marketplace", ""] as Pick }];
        }
        if (place === "appstore") {
            return (stores.length > 0 ? stores : byIncome.made).map(id => ({ pick: ["Marketplace", MARKETPLACES[id]] as Pick }));
        }
        return [];
    });
    const downloadOffered = (places: readonly string[]): Pick[] => places.includes("appstore") && stores.length === 0 ? byIncome.offered.map(id => ["Marketplace", MARKETPLACES[id]] as Pick) : [];

    // DISCOVER: how they discover you, then the social media, communities and events of the Profiles.
    const discover: ChannelSuggestion[] = [];
    const before = out.length;
    (answers.discover ?? []).forEach(id => DISCOVER[id] && add("discovery", DISCOVER[id], "how they discover you", ["partners", "affiliates", "flyers", "post"].includes(id)));
    // (Adverts: each place they see them, named (Box 4, 3a); free samples, tasters or trials: the way each Offering can be tried, a Demo with no Offering yet.)
    if ((answers.discover ?? []).includes("adverts")) {
        (answers.advertising ?? []).forEach(id => ADVERTS[id] && add("discovery", ["Advertising", ADVERTS[id]], "where they see adverts", true));
    }
    if ((answers.discover ?? []).includes("samples")) {
        // (Each Offering's own way to try it, serving that Offering; a Demo with no Offering yet.)
        if (segment.offerings.length > 0) {
            segment.offerings.forEach((offering, at) => add("discovery", ["Samples & Trials", trialOf(offeringIsPhysical(offering, segment, identity), offeringFormOf({ category: offering.category, questions: offerings[at] }))], "how they discover you", true, offering.id));
        } else {
            add("discovery", ["Samples & Trials", "Demo"], "how they discover you", true);
        }
    }
    // (HOW THEY SHARE WHAT THEY BUY (owner, 2026-11-17): posting it publicly, or telling friends and family, makes Customer Referral a way they discover you -- and,
    // through it, the Referrals Customer Source -- and a channel at Support & Follow Up, where the action that asks for it stands; keeping it to themselves, none.)
    // (At Support & Follow Up only since 2026-12-19 (I8): at Discover it comes from "Friends, family & colleagues".)
    if ((answers.share ?? []).some(id => id === "public" || id === "friends")) {
        add("support", ["Referral & Affiliates", "Customer Referral"], "how they share what they buy", true);
    }
    // (Feeds, ads and marketplace suggestions: the marketplaces they buy on suggest it too (I12, 2026-12-19).)
    if ((answers.discover ?? []).includes("algorithmic")) {
        (answers.marketplaces ?? []).forEach(id => MARKETPLACES[id] && add("discovery", ["Marketplace", MARKETPLACES[id]], "how they discover you", true));
        segmentWrittenIn(answers, "marketplaces").forEach(name => add("discovery", ["Marketplace", name], "how they discover you", true));
    }
    // (A way of discovering written in under Other: a channel of the Other category, by its name, at Discover; owner, 2026-11-16 16:31.)
    segmentWrittenIn(answers, "discover").forEach(name => add("discovery", ["Other", name], "how they discover you", true));
    // (A platform, community or event the Profiles write in under Other (C2, C3, C4: `<id>-other`) is that very subchannel too, by the name written -- several
    // parted by commas --, after the ones they tick, so the earlier answers shape the channels and nothing is added by hand; owner, 2026-11-15 16:08.)
    ids(profiles, "c2").forEach(id => SOCIAL[id] && add("discovery", ["Social Media", SOCIAL[id]], "your Profiles' social media", true));
    writtenIn(profiles, "c2").forEach(name => add("discovery", ["Social Media", name], "your Profiles' social media", true));
    ids(profiles, "c3").forEach(id => COMMUNITIES[id] && add("discovery", ["Community", COMMUNITIES[id]], "your Profiles' communities", true));
    writtenIn(profiles, "c3").forEach(name => add("discovery", ["Community", name], "your Profiles' communities", true));
    ids(profiles, "c4").forEach(id => EVENTS[id] && add("discovery", ["In Person", EVENTS[id]], "your Profiles' events", true));
    writtenIn(profiles, "c4").forEach(name => add("discovery", ["In Person", name], "your Profiles' events", true));
    discover.push(...out.splice(before));
    // A Segment in one city or town meets its customers in person first (Questions 2, 7.4).
    const local = (answers.reach ?? []).includes("city");
    const first = (entry: ChannelSuggestion) => local && (entry.category === "In Person" || entry.category === "Community") ? 0 : 1;
    out.push(...discover.map((entry, at) => ({ entry, at })).sort((a, b) => first(a.entry) - first(b.entry) || a.at - b.at).map(item => item.entry));

    // WHERE THEY BUY (I2): up to three places, read once for the stages below.
    const setting = answers.setting ?? [];
    // (Your own shop or studio sells one of its Offerings (O40, 2026-12-24).)
    const ownShop = offerings.some((entry, at) => ownShopSells(segment.offerings[at]?.category, entry, setting));
    // (An item is sold where an Offering is a product, or while none is known yet.)
    const sellsItems = segment.offerings.length === 0 || segment.offerings.some(offering => offering.category === "Physical product" || offering.category === "Digital product");
    const markets = (): Pick[] => {
        const named = ids(profiles, "c4").filter(id => id === "market" || id === "fair").map(id => ["In Person", EVENTS[id]] as Pick);
        return named.length > 0 ? named : [["In Person", "Market / Pop-up"]];
    };

    // EVALUATION (I1, the channels plan, 2026-12-19): how the Profiles compare options, then the four answers that carry it too -- the places they discover you
    // while they compare, the help they want before buying, who decides, a class or event to try, and your own shop or the markets where they buy.
    const compares = ids(profiles, "d1").length > 0 || (answers.path ?? []).includes("researcher");
    ids(profiles, "d1").forEach(id => {
        const rule = COMPARE[id];
        if (rule) {
            add("evaluation", rule, "how they compare options", rule[0] === "Samples & Trials" || rule[0] === "Print & Mail" || rule === REVIEW_SITES);
        }
        // (Seeing or trying it in person: at your own shop or studio, or at the markets where they buy.)
        if (id === "seeing-or-trying-it-in-person") {
            (setting.includes("markets") && !ownShop ? markets() : [["In Person", "Studio / Shop"] as Pick]).forEach(pick => add("evaluation", pick, "how they compare options", true));
        }
    });
    // (The reviews on a marketplace are its own: where they read reviews and buy on one, the marketplace carries Evaluation (I13).)
    if (ids(profiles, "d1").includes("reviews-and-recommendations-online")) {
        (answers.marketplaces ?? []).forEach(id => MARKETPLACES[id] && add("evaluation", ["Marketplace", MARKETPLACES[id]], "how they compare options", true));
    }
    // (E1: the social media, communities and marketplaces where they discover you, while they compare: there they read what others say.)
    if (compares) {
        out.filter(entry => entry.stage === "discovery" && entry.name !== "" && (entry.category === "Social Media" || entry.category === "Community" || entry.category === "Marketplace"))
            .forEach(entry => add("evaluation", [entry.category, entry.name], "where they discover you", true));
    }
    // (E2: the help a Profile wants before buying -- the help pages where they buy online and work it out alone.)
    const online = setting.includes("online");
    const business = segmentIsBusiness(segment) || (answers.orgtype ?? []).length > 0 || (answers.authorise ?? []).length > 0;
    ids(profiles, "d2").forEach(id => {
        if (id === "alone" && online) {
            add("evaluation", ["Website", "Help Centre / FAQ"], "the help they want before buying", true);
        } else if (id === "little" || id === "formal") {
            // (A little guidance, or a formal proposal: an email.)
            add("evaluation", ["Email", "Direct Email"], "the help they want before buying", true);
        } else if (id === "person") {
            // (A person: a call; a business buyer, a video call.)
            add("evaluation", business ? ["Online / Live", ""] : ["Phone & Messaging", "Phone Call"], "the help they want before buying", !business);
        }
    });
    // (E3: who decides -- the team tries it first; a manager meets you on a video call; several departments and a formal procurement read a proposal.)
    const authorise = answers.authorise ?? [];
    if (authorise.includes("champions")) {
        segment.offerings.forEach((offering, at) => add("evaluation", ["Samples & Trials", trialOf(offeringIsPhysical(offering, segment, identity), offeringFormOf({ category: offering.category, questions: offerings[at] }))], "who decides to buy", true, offering.id));
    }
    if (authorise.includes("executive")) {
        add("evaluation", ["Online / Live", ""], "who decides to buy");
    }
    if (authorise.includes("multi") || authorise.includes("procurement")) {
        add("evaluation", ["Email", "Direct Email"], "who decides to buy", true);
    }
    // (E4: a class or workshop they go to, to try it.)
    if (ids(profiles, "c4").includes("workshop")) {
        add("evaluation", ["In Person", EVENTS.workshop], "your Profiles' events", true);
    }
    // (E5: your own shop or studio, and the markets, where they buy: they see it there first.)
    if (ownShop) {
        add("evaluation", ["In Person", "Studio / Shop"], "where they buy");
    }
    if (setting.includes("markets")) {
        markets().forEach(pick => add("evaluation", pick, "where they buy", true));
    }

    // PURCHASE: where they buy and how they pay.
    (setting).forEach(id => (SETTING[id] ?? []).forEach(pick => add("purchase", pick, "where they buy")));
    // (Online: an Online Store where an item is sold; for a service, the Main Website (I2).)
    if (online) {
        add("purchase", sellsItems ? ["Website", "Online Store"] : ["Website", "Main Website"], "where they buy");
    }
    if (setting.includes("markets")) {
        markets().forEach(pick => add("purchase", pick, "where they buy", true));
    }
    // (The marketplaces and shops they name: each that very subchannel, made as a platform the Profiles name is; owner, 2026-11-15 16:08.)
    (answers.marketplaces ?? []).forEach(id => MARKETPLACES[id] && add("purchase", ["Marketplace", MARKETPLACES[id]], "the marketplaces they shop on", true));
    segmentWrittenIn(answers, "marketplaces").forEach(name => add("purchase", ["Marketplace", name], "the marketplaces they shop on", true));
    // (THE SHOPS THAT SELL EACH OFFERING (O40, owner's go 2026-12-24 14:53 UTC+2): each that very subchannel for that Offering; Shops that stock it a stockist for a
    // people Segment, a wholesale account for a business one (owner, 2026-11-16 16:31).)
    // (A Service held at your place is sold there too: ownShopSells, 2026-12-24.)
    offerings.forEach((entry, at) => [...new Set([...(ownShopSells(segment.offerings[at]?.category, entry, setting) ? ["own"] : []), ...(entry.o40 ?? [])])].forEach(id => SHOPS[id] && add("purchase", id === "stockists" && segmentIsBusiness(segment) ? ["Retail & Wholesale", "Wholesale Account"] : SHOPS[id], "the shops that sell it", id !== "own", idAt(at))));
    // (A BUSINESS THAT BUYS TO RESELL (the plan, 4.3; 2026-12-24): a business Segment in Wholesale and retail trade that buys directly from you is the shop
    // itself, your wholesale account.)
    if (segmentIsBusiness(segment) && (answers.industry ?? []).includes("trade") && setting.includes("direct")) {
        add("purchase", ["Retail & Wholesale", "Wholesale Account"], "who they are", true);
    }
    // (ON A MARKETPLACE OR IN ANOTHER BUSINESS'S SHOP, NO DIRECT PAYMENT (owner, 2026-12-14; I2): they take the payment, so how they pay makes a channel only where they
    // buy from you yourself: online, at markets, directly, or in your own shop.)
    const direct = sellsDirectly(answers) || ownShop;
    // (How you take payments is each Offering's since 2026-12-23 (O38): each way makes its Direct Payment channel for the Offerings that take it; O38 is asked only
    // where that Offering takes the money itself.)
    offerings.forEach((entry, at) => (entry.o38 ?? []).forEach(id => PAY[id] && add("purchase", ["Direct Payment", PAY[id]], "how you take payments", false, idAt(at))));
    if (direct && (answers.authorise ?? []).includes("procurement")) {
        add("purchase", ["Direct Payment", "Invoice"], "how they decide to buy");
    }

    // DELIVERY: how they get each Offering -- each channel serving the Offerings that are got that way (B3).
    // (IN PERSON, WHERE (Where?, the plan "Offering cards", section 12): at their home or site, the Customer Location; at your place, your Studio / Shop, and a
    // class the Workshop / Class held there too. A Physical product picked up from your market stall or event is collected there.)
    offerings.forEach((entry, at) => (entry.o29 ?? []).forEach(id => {
        if (id === "pickup" && (entry.o29p ?? []).includes("stall")) {
            add("delivery", ["In Person", EVENTS.market], "where they pick it up", false, idAt(at));
            if (!(entry.o29p ?? []).includes("shop")) {
                return;
            }
        }
        // (FROM WHERE THEY DOWNLOAD IT (owner, 2026-12-22, C2): the place names the Delivery channel, in place of the unnamed File Delivery.)
        if (id === "download" && (entry.o29s ?? []).length > 0) {
            downloadPlaces(entry.o29s ?? []).forEach(pick => add("delivery", pick.pick, "where they download it", pick.pick[1] !== "", idAt(at)));
            downloadOffered(entry.o29s ?? []).forEach(pick => offer("delivery", pick, "where they download it"));
            return;
        }
        // (THE MAKER OR SUPPLIER SENDS IT: no channel (owner, 2026-12-23 01:16 UTC+2: "A Third-party Fulfilment should not create a channel card"). The maker makes,
        // packs and sends it, its price covering all of it; the customer meets only the parcel, and the maker is the founder's supplier.)
        if (id === "delivered" && (entry.o26s ?? []).includes("maker")) {
            return;
        }
        if (id !== "inperson") {
            RECEIVE[id] && add("delivery", RECEIVE[id], "how they get it", false, idAt(at));
            return;
        }
        const where = entry.o29w ?? [];
        if (where.includes("theirs")) {
            add("delivery", RECEIVE.inperson, "where you give it", false, idAt(at));
        }
        if (where.length === 0 || where.includes("yours")) {
            add("delivery", ["In Person", "Studio / Shop"], "how they get it", false, idAt(at));
            if (offeringFormOf(segment.offerings[at]) === "classes") {
                add("delivery", ["In Person", EVENTS.workshop], "how they get it", true, idAt(at));
            }
        }
    }));
    // (Named by O20 to O22: each that very subchannel, made as a platform the Profiles name is; owner, 2026-11-15 16:26.)
    (["o20", "o21", "o22"] as const).forEach(key => {
        // (A saved "A download link" suggests File Delivery only until a file service is ticked.)
        offerings.forEach((entry, at) => {
            const services = (entry[key] ?? []).filter(id => id !== "link" && SENT[key][id]);
            (entry[key] ?? []).filter(id => !(id === "link" && services.length > 0)).forEach(id => {
                const pick = SENT[key][id];
                if (pick) {
                    add("delivery", pick, "how you deliver it", pick[1] !== "", idAt(at));
                }
            });
            writtenIn([entry], key).forEach(name => add("delivery", [SENT_OTHER[key], name], "how you deliver it", true, idAt(at)));
        });
    });
    // (THE OFFERING'S OWN FREE TRIAL (owner, 2026-12-22, C4): How do they pay? After a free trial -- Samples & Trials › Free Trial at Discover and Evaluation, for
    // that Offering, the card a Segment or Profile answer made if there is one.)
    offerings.forEach((entry, at) => {
        if ((entry.o30 ?? []).includes("trial")) {
            add("discovery", ["Samples & Trials", "Free Trial"], "after a free trial", true, idAt(at));
            add("evaluation", ["Samples & Trials", "Free Trial"], "after a free trial", true, idAt(at));
        }
    });
    // (HOW DO THEY BOOK IT? (O39; owner's go 2026-12-24 14:12 UTC+2): each way to book its channel at Purchase, for that Offering -- the booking page, the
    // marketplace, a call or a message, the shop or studio. Before, every session or course made a Booking / Registration Page.)
    const BOOK: Readonly<Record<string, Pick>> = { page: ["Website", "Booking / Registration Page"], phone: ["Phone & Messaging", "Phone Call"], studio: ["In Person", "Studio / Shop"] };
    offerings.forEach((entry, at) => (entry.o39 ?? []).forEach(id => {
        const pick: Pick | undefined = BOOK[id] ?? (MARKETPLACES[id] ? ["Marketplace", MARKETPLACES[id]] : undefined);
        if (pick) {
            add("purchase", pick, "how they book it", id !== "page", idAt(at));
        }
    }));

    // THE WEBSITE'S OWN PAGES (owner, 2026-11-16 16:31): a Contact Page wherever the Main Website is suggested, for the questions before buying; a Landing Page where they
    // discover through feeds, ads and marketplace suggestions, the page an advert opens.
    if (out.some(entry => entry.category === "Website" && entry.name === "Main Website")) {
        add("evaluation", ["Website", "Contact Page"], "your main website", true);
    }
    if ((answers.discover ?? []).includes("algorithmic")) {
        add("discovery", ["Website", "Landing Page"], "how they discover you", true);
    }

    // SUPPORT & FOLLOW UP: where customers reach you for help (the Segment's `help`; owner, 2026-12-17) -- the Segment's own, so each serves every Offering. Messages on
    // social media are the Profiles' platforms at this stage; the community theirs (any community while they name none); marketplace messages each marketplace they buy on.
    const help = answers.help ?? [];
    help.forEach(id => HELP_REACH[id] && add("support", HELP_REACH[id], "where they reach you for help", HELP_REACH[id][1] !== ""));
    help.forEach(id => (HELP_OFFERED[id] ?? []).forEach(pick => offer("support", pick, "where they reach you for help")));
    if (help.includes("social")) {
        ids(profiles, "c2").forEach(id => SOCIAL[id] && add("support", ["Social Media", SOCIAL[id]], "where they reach you for help", true));
        writtenIn(profiles, "c2").forEach(name => add("support", ["Social Media", name], "where they reach you for help", true));
    }
    if (help.includes("community")) {
        const named = [...ids(profiles, "c3").filter(id => COMMUNITIES[id]).map(id => COMMUNITIES[id]), ...writtenIn(profiles, "c3")];
        (named.length > 0 ? named : [""]).forEach(name => add("support", ["Community", name], "where they reach you for help", name !== ""));
    }
    if (help.includes("marketplace")) {
        (answers.marketplaces ?? []).forEach(id => MARKETPLACES[id] && add("support", ["Marketplace", MARKETPLACES[id]], "where they reach you for help", true));
        segmentWrittenIn(answers, "marketplaces").forEach(name => add("support", ["Marketplace", name], "where they reach you for help", true));
    }
    // (A tick on one named place, "social:Instagram", makes that place's channel alone; owner's plan, 2026-12-17.)
    const PLACE_CATEGORY: Readonly<Record<string, string>> = { social: "Social Media", community: "Community", marketplace: "Marketplace" };
    help.forEach(id => {
        const at = id.indexOf(":");
        const category = at > 0 ? PLACE_CATEGORY[id.slice(0, at)] : undefined;
        if (category && id.slice(at + 1)) {
            add("support", [category, id.slice(at + 1)], "where they reach you for help", true);
        }
    });
    segmentWrittenIn(answers, "help").forEach(name => add("support", ["Other", name], "where they reach you for help", true));

    // SUPPORT & FOLLOW UP: how they keep in touch after the sale (the Segment's `keep`, O23 on each Offering until 2026-12-17; owner, 2026-11-16 16:31): a newsletter,
    // offers by email and personal messages their Email subchannels; posts on social media the Segment's social platforms at this stage too; Other by the name written,
    // a channel of the Other category.
    const KEEP: Readonly<Record<string, Pick>> = { newsletter: ["Email", "Newsletter"], offers: ["Email", "Email Campaign"], auto: ["Email", "Automated Email"], personal: ["Email", "Direct Email"] };
    const keep = answers.keep ?? [];
    keep.forEach(id => KEEP[id] && add("support", KEEP[id], "how you keep in touch", true));
    if (keep.includes("social")) {
        ids(profiles, "c2").forEach(id => SOCIAL[id] && add("support", ["Social Media", SOCIAL[id]], "how you keep in touch", true));
        writtenIn(profiles, "c2").forEach(name => add("support", ["Social Media", name], "how you keep in touch", true));
    }
    segmentWrittenIn(answers, "keep").forEach(name => add("support", ["Other", name], "how you keep in touch", true));

    // DIRECTLY FROM YOU (I2, 2026-12-19): a sale made through the ways they reach you -- a call, a message, an email, in person -- and the website's own page
    // where the founder has one (the Main Website, or the Booking Page for sessions); never an Online Store for a service.
    if (setting.includes("direct")) {
        help.filter(id => DIRECT_WAYS.includes(id)).forEach(id => add("purchase", HELP_REACH[id], "where they buy", HELP_REACH[id][1] !== ""));
        const site = out.find(entry => entry.category === "Website" && (entry.name === "Booking / Registration Page" || entry.name === "Main Website"));
        if (site) {
            add("purchase", ["Website", site.name], "where they buy", true);
        }
    }

    return competitorGapsFirst(out, segment);
}

/** The discovery channels the Profiles tick (C2 to C4), by the source journeySuggestions gives them. */
const PROFILE_PICKED = ["your Profiles' social media", "your Profiles' communities", "your Profiles' events"];

/**
 * CHANNELS NO COMPETITOR USES COME FIRST (the proposal "Busy & quiet periods in the forecast", B10): a channel the Profiles tick (C2 to C4) in a group that no
 * competitor's "How do they reach customers?" (K5) holds leads the suggestions, as the customers are there and the competitors are not. An order only: every
 * suggestion stays, and nothing changes until a competitor has K5 answered.
 */
function competitorGapsFirst(out: ChannelSuggestion[], segment: BusinessCustomerSegmentValue): ChannelSuggestion[] {
    const held = new Set((segment.competitors ?? []).flatMap(competitor => competitor.questions?.k5 ?? []));
    if (held.size === 0) {
        return out;
    }
    const gap = (suggestion: ChannelSuggestion) => PROFILE_PICKED.includes(suggestion.source)
        && !held.has(BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === suggestion.category)?.id ?? "");
    return [...out.filter(gap), ...out.filter(suggestion => !gap(suggestion))];
}

/** A suggestion is met once the Segment has the channel: the same category and subchannel, or, for a category alone, any channel of it. */
export function suggestionMet(suggestion: ChannelSuggestion, channels: readonly BusinessChannelValue[]): boolean {
    const name = suggestion.name.trim().toLocaleLowerCase();
    return channels.some(channel => channel.category === suggestion.category && (name === "" || channel.name.trim().toLocaleLowerCase() === name));
}

/** The actions the sharing answers make (owner, 2026-11-17): on Customer Referral at Support & Follow Up, one a way they share. */
const SHARE_ACTIONS: Readonly<Record<string, string>> = { public: "Ask for a photo or review after each sale", friends: "Invite them to refer a friend" };

/**
 * THE ACTIONS THE ANSWERS MAKE (owner, 2026-11-17): each a sharing answer gives (SHARE_ACTIONS) on the Segment's Customer Referral channel at Support & Follow
 * Up, made once (answerActions) -- so an action the founder removes, or edits, stays as they left it. Returns the same entry when nothing changes.
 */
export function withAnswerActions<T extends { segmentId: string; channels: BusinessChannelValue[]; actions: { id: string; text: string }[]; answerActions?: string[] }>(entry: T, segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): T {
    const answers = effectiveSegmentAnswers(segment, identity);
    const channel = entry.channels.find(candidate => candidate.category.trim() === "Referral & Affiliates" && candidate.name.trim() === "Customer Referral" && candidate.stages.includes("support"));
    if (!channel) {
        return entry;
    }
    const made = entry.answerActions ?? [];
    const due = (answers.share ?? []).filter(id => SHARE_ACTIONS[id] && !made.includes("share:" + id));
    if (due.length === 0) {
        return entry;
    }
    const actions = due.map(id => ({ id: "action-" + entry.segmentId + "-share-" + id, text: SHARE_ACTIONS[id] }));
    const channels = entry.channels.map(candidate => candidate.id !== channel.id ? candidate : {
        ...candidate,
        actionIds: { ...candidate.actionIds, support: [...(candidate.actionIds.support ?? []), ...actions.map(action => action.id)] }
    });
    return { ...entry, channels, actions: [...entry.actions, ...actions.filter(action => !entry.actions.some(existing => existing.id === action.id))], answerActions: [...made, ...due.map(id => "share:" + id)] };
}

/** A subchannel's key, the same however it is written: its category and name. */
export const channelKey = (category: string, name: string) => category.trim().toLocaleLowerCase() + "|" + name.trim().toLocaleLowerCase();

/**
 * THE SUBCHANNELS THE ANSWERS MAKE (owner, 2026-11-13 13:56: "on the profile there are selected social media, but on the channels/subchannels are empty!"; 00:31:
 * the answers create things themselves): each named subchannel the Foundation suggests (journeySuggestions) is a real channel of the Segment, at every stage
 * its answers give it, serving every Offering -- unless the Segment has it already or the founder removed it (dismissed). A channel the answers made that is
 * still untouched (no action, no link) goes when its answer does. A suggestion of a category alone ("Online / Live") waits for the founder to name it.
 * Returns the same list when nothing changes.
 */
export function withAnswerChannels(channels: readonly BusinessChannelValue[], dismissed: readonly string[], segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): BusinessChannelValue[] {
    const wanted = new Map<string, { category: string; name: string; stages: string[]; offeringIds?: string[]; all?: boolean }>();
    // (A platform the Profiles name is made as named; any other suggestion only where the Segment has no channel of its category at its stage yet -- a website
    // the founder named "Online Store" is the website the search answer means.)
    const covered = (suggestion: ChannelSuggestion) => suggestionCovered(suggestion, channels.filter(channel => !channel.fromAnswers));
    journeySuggestions(segment, identity).filter(suggestion => suggestion.name !== "" && !suggestion.offered && !covered(suggestion)).forEach(suggestion => {
        const key = channelKey(suggestion.category, suggestion.name);
        const entry = wanted.get(key) ?? { category: suggestion.category, name: suggestion.name, stages: [] };
        if (!entry.stages.includes(suggestion.stage)) {
            entry.stages.push(suggestion.stage);
        }
        // (The Offerings it serves: those whose answers made it; any suggestion of the Segment's own makes it every Offering's.)
        if (!suggestion.offeringIds) {
            entry.all = true;
        } else {
            entry.offeringIds = [...new Set([...(entry.offeringIds ?? []), ...suggestion.offeringIds])];
        }
        wanted.set(key, entry);
    });
    // (EVERY STAGE ITS QUESTIONS GIVE IT, ON A SUBCHANNEL THE FOUNDER MADE UNDER THE SAME NAME TOO (owner, 2026-12-19 14:12 UTC+2: "Stages that were created by the
    // questions, should be as recording"): added where missing, never taken away -- the founder made the card, its other stages are theirs.)
    const named = new Map<string, string[]>();
    journeySuggestions(segment, identity).filter(suggestion => suggestion.name !== "" && !suggestion.offered).forEach(suggestion => {
        const key = channelKey(suggestion.category, suggestion.name);
        named.set(key, [...(named.get(key) ?? []), suggestion.stage]);
    });
    const untouched = (channel: BusinessChannelValue) => Object.values(channel.actionIds ?? {}).every(ids => ids.length === 0) && channel.notes.trim() === "";
    const serves = (entry: { offeringIds?: string[]; all?: boolean }) => entry.all || !entry.offeringIds ? [BUSINESS_CHANNEL_ALL_OFFERINGS] : entry.offeringIds;
    // (A channel the answers made keeps the Offerings the answers give it, a record: B3, owner, 2026-11-17 08:38.)
    let changed = false;
    const kept = channels.filter(channel => !(channel.fromAnswers && untouched(channel) && !wanted.has(channelKey(channel.category, channel.name))))
        .map(channel => {
            const entry = channel.fromAnswers ? wanted.get(channelKey(channel.category, channel.name)) : undefined;
            const offerings = entry ? serves(entry) : channel.offerings;
            const given = channel.fromAnswers || channel.name.trim() === "" ? [] : (named.get(channelKey(channel.category, channel.name)) ?? []);
            const stages = channel.fromAnswers
                ? answerStagesOf(channel, entry?.stages ?? [])
                : given.some(stage => !channel.stages.includes(stage)) ? { stages: inStageOrder([...channel.stages, ...given]), answerStages: channel.answerStages } : undefined;
            const next = {
                ...channel,
                ...(entry && JSON.stringify(offerings) !== JSON.stringify(channel.offerings) ? { offerings: [...offerings] } : {}),
                ...(stages && (JSON.stringify(stages.stages) !== JSON.stringify(channel.stages) || JSON.stringify(stages.answerStages) !== JSON.stringify(channel.answerStages)) ? stages : {})
            };
            if (next.offerings !== channel.offerings || next.stages !== channel.stages || next.answerStages !== channel.answerStages) {
                changed = true;
                return next;
            }
            return channel;
        });
    const have = new Set(kept.map(channel => channelKey(channel.category, channel.name)));
    const made: BusinessChannelValue[] = [...wanted.entries()]
        .filter(([key]) => !have.has(key) && !dismissed.includes(key))
        .map(([key, entry]) => ({
            id: "channel-" + segment.id + "-" + key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
            category: entry.category,
            name: entry.name,
            notes: "",
            offerings: [...serves(entry)],
            stages: inStageOrder(entry.stages),
            actionIds: {},
            actions: {},
            fromAnswers: true,
            answerStages: inStageOrder(entry.stages)
        }));
    return made.length === 0 && kept.length === channels.length && !changed ? channels as BusinessChannelValue[] : [...kept, ...made];
}

/**
 * THE STAGES A SUBCHANNEL'S QUESTIONS GIVE IT, each with the answers that give it (owner, 2026-12-19 11:46 UTC+2: "Stages that are direct connected to the
 * question that these subchannel were created, should not have x"; 14:12 UTC+2: they are "as recording", with no dropdown): those the answers made it with
 * (answerStages), the stages the answers suggest for its name now -- also for one the founder made by hand under that name --, and a stage a suggestion of
 * its category alone gives ("Online / Live" at Evaluation), on the first of the Segment's channels of that category used there (`channels`). Its card draws
 * these as records, with no x and no dropdown, and its stage "i" says which answer gave each.
 */
export function answerStageSources(channel: BusinessChannelValue, segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity, channels: readonly BusinessChannelValue[] = []): Record<string, string[]> {
    const key = channelKey(channel.category, channel.name);
    const out: Record<string, string[]> = {};
    const put = (stage: string, source?: string) => {
        const list = out[stage] ?? (out[stage] = []);
        if (source && !list.includes(source)) {
            list.push(source);
        }
    };
    (channel.answerStages ?? []).forEach(stage => put(stage));
    if (channel.name.trim() !== "") {
        journeySuggestions(segment, identity).filter(suggestion => !suggestion.offered).forEach(suggestion => {
            if (suggestion.name !== "" && channelKey(suggestion.category, suggestion.name) === key) {
                put(suggestion.stage, suggestion.source);
            } else if (suggestion.name === "" && suggestion.category === channel.category && channel.stages.includes(suggestion.stage) &&
                channels.find(other => other.category === channel.category && other.stages.includes(suggestion.stage))?.id === channel.id) {
                put(suggestion.stage, suggestion.source);
            }
        });
    }
    return Object.fromEntries(inStageOrder(Object.keys(out)).map(stage => [stage, out[stage]]));
}

/** The stages a subchannel's questions give it (answerStageSources), in the journey's order. */
export function stagesFromAnswers(channel: BusinessChannelValue, segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity, channels: readonly BusinessChannelValue[] = []): string[] {
    return Object.keys(answerStageSources(channel, segment, identity, channels));
}

/** Stages in the journey's order. */
export const inStageOrder = (stages: readonly string[]) => BUSINESS_JOURNEY_STAGES.map(stage => stage.id).filter(id => stages.includes(id));

/**
 * A CHANNEL'S STAGES KEPT IN STEP WITH ITS ANSWERS (the channels plan, C3; owner, 2026-12-19 01:02 UTC+2: "stages from the answers are made automatically and the
 * founder can add others"): every stage the answers give it is there; a stage the answers gave before and give no more goes, unless it holds actions (the
 * founder's words stay); a stage the founder added is never touched. A channel saved before the answers' stages were remembered counts as the answers' only
 * the stages they give now.
 */
function answerStagesOf(channel: BusinessChannelValue, wanted: readonly string[]): { stages: string[]; answerStages: string[] } {
    const before = channel.answerStages ?? channel.stages.filter(stage => wanted.includes(stage));
    const held = (stage: string) => (channel.actionIds?.[stage] ?? []).length > 0;
    const stages = inStageOrder([...channel.stages.filter(stage => wanted.includes(stage) || !before.includes(stage) || held(stage)), ...wanted]);
    return { stages, answerStages: inStageOrder(wanted) };
}

/**
 * The dismissed subchannels after a change of the Segment's channels: a subchannel removed, or renamed away from its name, is dismissed; one added (again)
 * is no longer.
 */
export function dismissedAfter(before: readonly BusinessChannelValue[], after: readonly BusinessChannelValue[], dismissed: readonly string[]): string[] {
    const keyOf = (channel: BusinessChannelValue) => channel.name.trim() ? channelKey(channel.category, channel.name) : "";
    const now = new Set(after.map(keyOf).filter(Boolean));
    const gone = before.map(keyOf).filter(key => key && !now.has(key));
    return [...new Set([...dismissed.filter(key => !now.has(key)), ...gone])];
}

/** A suggestion answered by the Segment's channels: the very subchannel, or -- for one not named by the Profiles -- any channel of its category at its stage. */
export function suggestionCovered(suggestion: ChannelSuggestion, channels: readonly BusinessChannelValue[]): boolean {
    return suggestionMet(suggestion, channels) || (!suggestion.named && channels.some(channel => channel.category === suggestion.category && channel.stages.includes(suggestion.stage)));
}


/**
 * THE GOALS A STAGE STARTS WITH (owner, 2026-11-14 11:15: "could the options in the Goals column be automatically selected based on previous options?"), read by
 * the Get, Keep and Grow of Osterwalder and Pigneur's Customer Relationships (Business Model Generation, 2010) and the customer lifecycle: the stages before
 * the sale get the customer (Discover, Evaluation, Purchase), Delivery keeps them, and Support & Follow Up keeps them and -- where its customers buy out of
 * habit -- grows them too (until 2026-12-17 also where O17 ticked updates, training, refills or repairs, which were mostly free in the price, not sold again).
 * A start only: shown ticked until the founder changes the row, whose answer is then the founder's.
 */
export function startGoals(stageId: string, segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): string[] {
    if (stageId === "discovery" || stageId === "evaluation" || stageId === "purchase") {
        return ["get"];
    }
    if (stageId === "delivery") {
        return ["keep"];
    }
    if (stageId !== "support") {
        return [];
    }
    return (effectiveSegmentAnswers(segment, identity).path ?? []).includes("habit") ? ["keep", "grow"] : ["keep"];
}

/** The relationship type an Offering has when its answers point to none: a person helping the customer, the type an early-stage founder starts with. */
export const DEFAULT_RELATIONSHIP_TYPE = "personal-assistance";

/** A relationship type the answers create for an Offering, and the answer it comes from. */
interface AutoRelationship {
    type: string;
    source: string;
}

/**
 * THE RELATIONSHIP TYPES THE ANSWERS CREATE FOR AN OFFERING (owner, 2026-11-13 00:31: "The relationships, ideally, should be auto generated from the foundation or
 * identity answers"), each once, with its source -- read by the types of Osterwalder and Pigneur, Business Model Generation (2010), "Customer Relationships":
 * - where the Segment's customers reach you for help (its Support & Communication, `help`; O7 on each Offering until 2026-12-17): a help centre -> Self-Service,
 *   the community -> Community, every direct way -> Personal Assistance;
 * - the help the Profiles it serves want before buying (D2): formal -> Dedicated Support, a person or a little -> Personal Assistance, the rest -> Self-Service;
 * - communities the Profiles belong to (C3) -> Community: customers who help one another;
 * - a buyer who decides by formal tender (the Segment's authorise) or a government buyer (Identity, B2G) -> Dedicated Support: one named contact for a formal
 *   account.
 */
export function autoRelationshipTypes(segment: BusinessCustomerSegmentValue, offeringId: string, identity?: SegmentIdentity): AutoRelationship[] {
    const out: AutoRelationship[] = [];
    const add = (type: string, source: string) => {
        if (!out.some(entry => entry.type === type)) {
            out.push({ type, source });
        }
    };
    // (WHERE THEY REACH YOU FOR HELP (the Segment's `help`; owner, 2026-12-17, in place of each Offering's O7): a help centre is Self-Service, the community is
    // Community, every direct way -- a call, a message, an email, a chat, a visit -- a person replying, Personal Assistance. Automated Service is added on the page.)
    (effectiveSegmentAnswers(segment, identity).help ?? []).filter(id => id !== "other").forEach(id =>
        add(id === "faq" ? "self-service" : id === "community" || id.startsWith("community:") ? "community" : "personal-assistance", "where they reach you for help"));
    // (The Profiles this Offering serves -- those that tick it among their needs --, else the Segment's every Profile.)
    const serving = segment.profiles.filter(profile => businessProfileOfferings(profile, segment.offerings).some(entry => entry.id === offeringId));
    const profiles = (serving.length > 0 ? serving : segment.profiles).map(profile => effectiveProfileAnswers(profile, segment, identity));
    [...new Set(profiles.flatMap(profile => profile.d2 ?? []))].forEach(id =>
        add(id === "formal" ? "dedicated-support" : id === "person" || id === "little" ? "personal-assistance" : "self-service", "the help they want before buying"));
    if (profiles.some(profile => (profile.c3 ?? []).some(id => COMMUNITIES[id]))) {
        add("community", "the communities your Profiles belong to");
    }
    if ((effectiveSegmentAnswers(segment, identity).authorise ?? []).includes("procurement")) {
        add("dedicated-support", "a buyer who decides by formal tender");
    }
    // (Government buyers want a named contact: where the Segment's buyer is a business or the public sector, never a Segment of people; owner, 2026-11-16.)
    if ((identity?.relationships ?? []).includes("b2g") && segmentIsBusiness(segment)) {
        add("dedicated-support", "your government buyers");
    }
    return out;
}

/**
 * AN OFFERING'S RELATIONSHIP TYPES (owner, 2026-11-13 00:29 and 00:31: "Every Offering should have at least 1 relationship!"): the ones its answers create
 * (autoRelationshipTypes) less those the founder removed, then those the founder added; never none -- with nothing else, Personal Assistance (which a type added
 * beside it then saves: addRelationshipType).
 */
export function relationshipTypesOf(kept: readonly string[], dismissed: readonly string[], segment: BusinessCustomerSegmentValue | undefined, offeringId: string, identity?: SegmentIdentity): string[] {
    const auto = segment ? autoRelationshipTypes(segment, offeringId, identity).map(entry => entry.type).filter(type => !dismissed.includes(type)) : [];
    const types = [...new Set([...auto, ...kept.filter(type => type !== "")])];
    return types.length > 0 ? types : [DEFAULT_RELATIONSHIP_TYPE];
}

/** One Offering's relationships as the page and every document show them: its types (relationshipTypesOf) and what is recorded for each. */
interface OfferingRelationships {
    offeringId: string;
    types: string[];
    typeDetail: Record<string, BusinessRelationshipTypeValue>;
}

/**
 * EVERY OFFERING'S RELATIONSHIPS, THE ONE LIST (owner, 2026-11-13): for each of a Page 1 Segment's Offerings, in its order, the types the page shows -- those the
 * answers create less those removed, then those added, never none (relationshipTypesOf) -- with the Purpose, Goals and Approach saved for them. Customer
 * Engagement, the Business Plan, the Canvas and the export all read this.
 */
export function offeringRelationshipsFor(saved: { offerings: readonly BusinessOfferingRelationshipEntryValue[] } | undefined, segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): OfferingRelationships[] {
    return segment.offerings.map(offering => {
        const stored = saved?.offerings.find(entry => entry.offeringId === offering.id);
        return {
            offeringId: offering.id,
            types: relationshipTypesOf(stored?.types ?? [], stored?.dismissed ?? [], segment, offering.id, identity),
            typeDetail: stored?.typeDetail ?? {}
        };
    });
}

/** One Demand row the Foundation proposes for an Offering: a Customer Source and, for a channel's row, the channel that brings its customers. */
interface DemandSuggestion {
    /** A DEMAND_SOURCES id. */
    type: string;
    /** The Discover channel the row is for ("" for a row of no channel). */
    channelId: string;
    /** What the row is called: the channel's name, or the source's. */
    label: string;
    source: string;
    /** An Other source's own name. */
    name?: string;
    /** A channel group's row: its category, and its channels (`channelId` is then ""). */
    group?: string;
    channelIds?: string[];
}

/** A made source the founder has not touched: no figure, no input, no basis. Only such a one goes when its rule no longer applies (Questions 17, 7.5). */
// (Comes Back alone counts as untouched: O42 starts it, B7.)
const untouched = (source: DemandValue["sources"][number]) =>
    source.fromAnswers === true && source.estimate.trim() === "" && source.basis.trim() === "" && Object.entries(source.inputs).every(([key, value]) => key === "often" || value.trim() === "");

/**
 * THE CUSTOMER SOURCES THE ANSWERS MAKE (owner, 2026-11-16 19:18: "the same as channels"): each Demand row the Foundation proposes for an Offering
 * (demandSuggestions) becomes a source of its own, blank, marked as made by the answers -- an Other channel's carrying its name --; no source is removed
 * by hand (owner, 2026-12-16 14:02 UTC: sources follow the answers; a removal saved before is not read). A source saved before stays as it is. A made source whose rule no longer applies goes while untouched
 * (Questions 17, 7.5, approved 2026-12-15), as a made channel does. The same value when nothing is new.
 */
export function withAnswerSources(demand: DemandValue | undefined, segment: BusinessCustomerSegmentValue, offeringId: string, channels: readonly BusinessChannelValue[], recurring: boolean, identity?: SegmentIdentity): DemandValue | undefined {
    const start = demand ?? { ...createDemand(), recurring };
    const kinds = madeKinds(segment, offeringId, channels, start.sources, identity);
    const kept = start.sources.filter(source => !untouched(source) || kinds.includes(source.type));
    const base = kept.length === start.sources.length ? start : { ...start, sources: kept };
    let changed = base !== start;
    const rows = demandSuggestions(segment, offeringId, channels, base, identity);
    if (rows.length === 0) {
        return changed ? base : demand;
    }
    // (A KIND NEVER TWICE (owner, 2026-11-16 20:29): where the Offering has one source of the kind -- saved by the founder or made before --, that source takes the
    // kind's channels, its own figures kept; where it has two or more (older answers), they stay apart and none is made. Only a kind it has none of is made.)
    let sources = [...base.sources];
    for (const row of rows) {
        const same = row.group ? sources.map((source, at) => ({ source, at })).filter(entry => entry.source.type === row.type) : [];
        if (same.length > 1) {
            continue;
        }
        if (same.length === 1) {
            const { source, at } = same[0];
            const own = source.channelId ? [source.channelId] : [];
            changed = true;
            sources[at] = { ...source, channelId: "", group: source.group ?? row.group, channelIds: [...new Set([...own, ...(source.channelIds ?? []), ...(row.channelIds ?? [])])] };
        } else {
            changed = true;
            // (A Repeat customers source starts Comes Back from how often people buy its kind of thing, O42.)
            const made = createDemandSource(row.type, row.channelId);
            const often = row.type === "repeat" ? COMES_BACK_OF_OFTEN[offeringOften(segment, offeringId, identity)] : undefined;
            sources = [...sources, { ...made, ...(often ? { inputs: { ...made.inputs, often } } : {}), ...(row.name ? { name: row.name } : {}), ...(row.group ? { group: row.group, channelIds: row.channelIds ?? [] } : {}), fromAnswers: true }];
        }
    }
    return changed ? { ...base, sources } : demand;
}

/**
 * HOW AN OFFERING IS BOUGHT (Questions 17, 7.5, approved 2026-12-15): by tender (a buyer deciding by formal procurement, or selling to government, I3 B2G),
 * by enquiry (sold as a project, What is one sale?, or a purchase a manager or several departments sign off), or where people come (a shop, a stall, a marketplace, an online store).
 */
type SaleRoute = "tender" | "enquiry" | "visit";

export function offeringRoute(segment: BusinessCustomerSegmentValue, offeringId: string, identity?: SegmentIdentity): SaleRoute {
    const decides = effectiveSegmentAnswers(segment, identity).authorise ?? [];
    if (decides.includes("procurement") || (identity?.relationships ?? []).includes("b2g")) {
        return "tender";
    }
    const offering = segment.offerings.find(entry => entry.id === offeringId);
    const sale = offering ? effectiveOfferingAnswers(offering, segment, identity).o25 ?? [] : [];
    return sale.includes("project") || decides.includes("executive") || decides.includes("multi") ? "enquiry" : "visit";
}

/** The kinds of source that WIN an Offering's customers first; an Offering has one, the other channels feed it (the founder may add After another Offering or Capacity). */
const FIRST_SOURCE_KINDS: readonly string[] = ["marketplace", "funnel", "contracts", "crosssell", "capacity"];

/** An Offering's first source, by its route: Contracts or tenders, a Sales funnel, or Visitors -- a Sales funnel with its Tried it step where its Profiles try first (R3). */
export function firstSourceKind(segment: BusinessCustomerSegmentValue, offeringId: string, identity?: SegmentIdentity): string {
    const route = offeringRoute(segment, offeringId, identity);
    // (An Offering paid after a free trial: its customers try it first, the funnel's Tried it step (owner, 2026-12-22, C4).)
    const offering = segment.offerings.find(entry => entry.id === offeringId);
    const trial = !!offering && (effectiveOfferingAnswers(offering, segment, identity).o30 ?? []).includes("trial");
    return route === "tender" ? "contracts" : route === "enquiry" || trial || funnelIsTrial(segment, identity) ? "funnel" : "marketplace";
}

/** The channels that serve an Offering and bring its customers: its Discover channels, and the places it is bought at Purchase. */
function servingChannels(channels: readonly BusinessChannelValue[], offeringId: string): BusinessChannelValue[] {
    // (A free sample is handed over at Evaluation: its gifts and the share who buy are counted where it stands (S8).)
    const handed = (channel: BusinessChannelValue) => channel.category.trim() === "Samples & Trials" && channel.name.trim() === "Free Sample";
    const visited = (channel: BusinessChannelValue) => (channel.stages.includes("purchase") || handed(channel)) && demandSourceOf(channel.category, channel.name) === "marketplace";
    return channels.filter(channel => (channel.stages.includes("discovery") || visited(channel)) && (channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS) || channel.offerings.includes(offeringId)));
}

/** Referrals is a source of its own only for an Offering bought by enquiry or by tender, with a Referral & Affiliates channel serving it. */
function referralsOwn(segment: BusinessCustomerSegmentValue, offeringId: string, channels: readonly BusinessChannelValue[], sources: readonly { type: string }[], identity?: SegmentIdentity): boolean {
    // (Not where its customers come After another Offering: an introduced customer starts with that one.)
    return !sources.some(source => source.type === "crosssell") && offeringRoute(segment, offeringId, identity) !== "visit" && servingChannels(channels, offeringId).some(channel => demandSourceOf(channel.category, channel.name) === "referrals");
}

/**
 * Repeat customers, where the answers say they come back: bought out of habit (the Segment's `path`; O17's repairs and refills no longer count, 2026-12-17), or an
 * Offering whose kind of thing people buy again (O42, B7). Once only makes none.
 */
function repeatMade(segment: BusinessCustomerSegmentValue, offeringId: string, identity?: SegmentIdentity): boolean {
    const often = offeringOften(segment, offeringId, identity);
    return often !== "once" && ((effectiveSegmentAnswers(segment, identity).path ?? []).includes("habit") || often !== "");
}

/** How often people buy the Offering's kind of thing (O42), by its id; "" where not answered. */
function offeringOften(segment: BusinessCustomerSegmentValue, offeringId: string, identity?: SegmentIdentity): string {
    const offering = segment.offerings.find(entry => entry.id === offeringId);
    return offering ? effectiveOfferingAnswers(offering, segment, identity).o42?.[0] ?? "" : "";
}

/** Comes Back (Repeat customers' `often`) started from O42: Every week is Weekly, Twice a year Semiannually. */
const COMES_BACK_OF_OFTEN: Readonly<Record<string, string>> = { week: "weekly", month: "monthly", quarter: "quarterly", twice: "semiannually", year: "annually" };

/**
 * Recommended by customers, where the answers say customers pass it on (Questions 18, section 3, P2; owner, 2026-12-19 15:35 UTC+2): they tell friends and family
 * (`share`), or they buy on a recommendation (`path`).
 */
function recommendedMade(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): boolean {
    const answers = effectiveSegmentAnswers(segment, identity);
    return (answers.share ?? []).includes("friends") || (answers.path ?? []).includes("validator");
}

/** The kinds of source the answers make for an Offering today: its first source, Referrals, Contracts, Recommended by customers and Repeat where their rules apply. */
function madeKinds(segment: BusinessCustomerSegmentValue, offeringId: string, channels: readonly BusinessChannelValue[], sources: readonly { type: string }[], identity?: SegmentIdentity): string[] {
    const first = firstSourceKind(segment, offeringId, identity);
    const referrals = referralsOwn(segment, offeringId, channels, sources, identity);
    // (Recommended by customers never beside a Referrals source: the people introduced are counted there.)
    const recommended = recommendedMade(segment, identity) && !referrals && !sources.some(source => source.type === "referrals");
    return [first, ...(referrals ? ["referrals"] : []), ...(recommended ? ["recommended"] : []), ...(repeatMade(segment, offeringId, identity) ? ["repeat"] : [])];
}

/** A Discover channel's category → the Customer Source its customers come by (Questions 2, 7.5). */
const SOURCE_OF: Readonly<Record<string, string>> = {
    "Referral & Affiliates": "referrals",
    Marketplace: "marketplace", "In Person": "marketplace", "Retail & Wholesale": "marketplace",
    Website: "funnel", "Social Media": "funnel", Email: "funnel", Community: "funnel", "Online / Live": "funnel", "Phone & Messaging": "funnel",
    // (Owner, 2026-11-16 19:18: adverts and printed pieces bring prospects; a sample, trial, demo or taster is the funnel's middle step, "Tried it".)
    Advertising: "funnel", "Print & Mail": "funnel", "Samples & Trials": "funnel"
};

/**
 * The subchannels whose customers come as VISITORS though their channel's come by a sales funnel: a shop on the website is visited and bought from there and
 * then (visitors x the share who buy), where a main website or a landing page brings enquiries (owner, 2026-11-14 17:44: why does From your answers offer two
 * Customer Sources for the Online Store?).
 */
const VISITED: Readonly<Record<string, readonly string[]>> = {
    Website: ["Online Store"],
    // (A free sample is handed over, then bought or not: Given Away / Month and the share who buy, its gifts out of the stock (the stock line's S8, 2026-12-28).)
    "Samples & Trials": ["Free Sample"]
};

/** The Customer Source a channel's customers come by, from its category and its subchannel (as the Demand suggestions read it): "other" where they say none. */
export const demandSourceOf = (category: string, name = "") =>
    (VISITED[category] ?? []).includes(name.trim()) ? "marketplace" : SOURCE_OF[category] ?? "other";

/**
 * The Demand rows the Foundation proposes for one Offering (Questions 17, 7.5, approved 2026-12-15: sources by route to a sale). ONE FIRST SOURCE, by how the
 * Offering is bought (firstSourceKind), listing every channel that serves it and no source names yet -- or, where the Offering already holds a first source,
 * those channels join it (never a second first source). Referrals of its own only for an Offering bought by enquiry or tender; Repeat customers where they come back.
 */
export function demandSuggestions(segment: BusinessCustomerSegmentValue, offeringId: string, channels: readonly BusinessChannelValue[], demand: { sources: readonly { type: string; channelId: string; group?: string }[]; recurring?: boolean }, identity?: SegmentIdentity): DemandSuggestion[] {
    const out: DemandSuggestion[] = [];
    // (The channels that already bring its customers: those its sources name, demandChannelIds -- Repeat customers' aside, as they bring back the ones won.)
    const used = demandChannelIds({ sources: demand.sources.filter(source => source.type !== "repeat" && source.type !== "recommended") } as never);
    const open = servingChannels(channels, offeringId).filter(channel => !used.includes(channel.id));
    const ownReferrals = referralsOwn(segment, offeringId, channels, demand.sources, identity);
    const referral = (channel: BusinessChannelValue) => ownReferrals && demandSourceOf(channel.category, channel.name) === "referrals";
    // (THE FIRST SOURCE: the one the Offering holds -- its route's kind first --, else its route's kind, made.)
    const route = firstSourceKind(segment, offeringId, identity);
    const held = demand.sources.find(source => source.type === route) ?? demand.sources.find(source => FIRST_SOURCE_KINDS.includes(source.type));
    const kind = held?.type ?? route;
    const label = DEMAND_SOURCES.find(entry => entry.id === kind)?.label ?? kind;
    const feeders = open.filter(channel => !referral(channel)).map(channel => channel.id);
    if (feeders.length > 0 || (kind === "contracts" && !held)) {
        out.push({ type: kind, channelId: "", label, source: feeders.length > 0 ? "the channels that serve it" : (identity?.relationships ?? []).includes("b2g") ? "you sell to government" : "how they decide to buy",
            // (A contracts row with no channel stays ungrouped, so a removed one keeps its key.)
            ...(feeders.length > 0 || held?.group ? { group: held?.group ?? label, channelIds: feeders } : {}) });
    }
    const referrals = open.filter(referral).map(channel => channel.id);
    if (referrals.length > 0) {
        const named = DEMAND_SOURCES.find(entry => entry.id === "referrals")?.label ?? "Referrals";
        out.push({ type: "referrals", channelId: "", label: named, source: "the referral channels that serve it", group: named, channelIds: referrals });
    }
    // RECOMMENDED BY CUSTOMERS, where the answers say customers pass it on (P2): one source, worked out from the customers won. ITS CHANNELS: the Referral &
    // Affiliates channels that serve the Offering after Discover (a Customer Referral at Evaluation or Support & Follow Up, also where it serves Discover too),
    // read, never picked. NEVER THE SAME PEOPLE TWICE: an Offering with a Referrals source counts the people its customers introduce there, and none is made.
    const recommended = demand.sources.filter(source => source.type === "recommended");
    if (recommendedMade(segment, identity) && recommended.length <= 1 && ![...demand.sources, ...out].some(source => source.type === "referrals")) {
        const listed = recommended[0] ? [recommended[0].channelId, ...((recommended[0] as { channelIds?: readonly string[] }).channelIds ?? [])] : [];
        const passing = channels.filter(channel => channel.stages.some(stage => stage !== "discovery") && demandSourceOf(channel.category, channel.name) === "referrals"
            && (channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS) || channel.offerings.includes(offeringId))).map(channel => channel.id);
        const fresh = passing.filter(id => !listed.includes(id));
        if (!recommended[0] || fresh.length > 0 || !recommended[0].group) {
            const named = DEMAND_SOURCES.find(entry => entry.id === "recommended")?.label ?? "Recommended by customers";
            out.push({ type: "recommended", channelId: "", label: named, source: "your customers pass it on", group: named, channelIds: fresh });
        }
    }
    // REPEAT CUSTOMERS, where the answers say they come back: customers who buy out of habit (the Segment's `path`), or an Offering kept up after the sale --
    // repairs and maintenance, replacements and refills (O17). A subscription keeps its clients and is never offered it (DEMAND_SOURCES, oneOffOnly).
    // THEIR CHANNELS (owner's screenshot 2026-12-16 16:32 UTC, a Repeat customers card asking for a Channel): the Support & Follow Up channels that serve the
    // Offering -- how the founder keeps in touch and helps after the sale --, read, never picked; a Referral channel there brings new customers, not these.
    const repeats = demand.sources.filter(source => source.type === "repeat");
    if (repeatMade(segment, offeringId, identity) && !demand.recurring && repeats.length <= 1) {
        const habit = (effectiveSegmentAnswers(segment, identity).path ?? []).includes("habit");
        const listed = repeats[0] ? [repeats[0].channelId, ...((repeats[0] as { channelIds?: readonly string[] }).channelIds ?? [])] : [];
        const back = channels.filter(channel => channel.stages.includes("support") && demandSourceOf(channel.category, channel.name) !== "referrals"
            && (channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS) || channel.offerings.includes(offeringId))).map(channel => channel.id);
        const fresh = back.filter(id => !listed.includes(id));
        if (!repeats[0] || fresh.length > 0 || !repeats[0].group) {
            out.push({ type: "repeat", channelId: "", label: "Repeat customers", source: habit ? "they buy out of habit" : "how often they buy this kind of thing", group: "Repeat customers", channelIds: fresh });
        }
    }
    return out;
}

/**
 * THE FUNNEL'S MIDDLE STEP IS A TRIAL (Questions 18, section 2.5; owner, 2026-11-14 12:00): where a Profile of the Segment compares options by "A demo, trial or
 * sample" (D1), the Sales funnel's Qualified step is the people who tried it -- its label "Tried it (%)". No new kind of source.
 */
export function funnelIsTrial(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity, channel?: { category: string }): boolean {
    // (A source through a Samples & Trials channel: its customers try it first; owner, 2026-11-16 19:18.)
    if (channel?.category === "Samples & Trials") {
        return true;
    }
    return segment.profiles.some(profile => (effectiveProfileAnswers(profile, segment, identity).d1 ?? []).some(id => TRIED_OPTIONS.includes(id)));
}

/**
 * THE TIME TO BUY, from the answers (Questions 18, section 2.5): how long a sale takes from first contact, by who decides ("Who decides to buy?") and how they
 * decide ("How do your customers usually decide to buy?"). On impulse or out of habit: none. Formal procurement: three to six months; a manager signing off
 * or several departments checking: two to three; one person deciding or the team agreeing: about one. The longest the answers name. Read only: it is shown on
 * the Sales funnel and Contracts sources, and the forecast does not shift the sales by it (the ramp of Sustainability already starts them slowly).
 */
export function monthsToClose(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): { low: number; high: number } | null {
    const answers = effectiveSegmentAnswers(segment, identity);
    const path = (answers.path ?? [])[0] ?? "";
    if (path === "impulse" || path === "habit") {
        return null;
    }
    const decides = answers.authorise ?? [];
    if (decides.includes("procurement")) {
        return { low: 3, high: 6 };
    }
    if (decides.includes("executive") || decides.includes("multi")) {
        return { low: 2, high: 3 };
    }
    if (decides.includes("solo") || decides.includes("champions")) {
        return { low: 1, high: 1 };
    }
    return null;
}
