/**
 * THE COMPETITOR CARD'S QUESTIONS (design Questions 14, K1 to K10): pure data and rules, so the card, the saved answer and the documents read the same words. Which
 * questions a type of competitor is asked and in which words, the option lists, the review platforms in the order of the App User's industry and country (Research 3,
 * L18), and the openings of K10, built from the card's own answers. The answers are kept as the Segment's and the Profile's are: question id to the ids chosen, a
 * rating as "option:point" under "<id>-rating" (K6 to K9) or as the point itself (K4).
 */

import { BUSINESS_JOURNEY_STAGES } from "../answers/AnswerBusinessFoundation.ts";
import { SCHEME_CODE_LABEL, schemeKeyOf } from "../ActivityClassification.ts";
import { SOURCES, type Source } from "../Sources.ts";
import { PROFILE_QUESTIONS } from "./ProfileQuestions.ts";
import { SEGMENT_QUESTIONS, type SegmentOption } from "./SegmentQuestions.ts";
import { onlyPlanning } from "../BusinessStage.ts";
import { BUSINESS_CHANNEL_CATEGORIES } from "../businessFoundation/channelCategories.ts";
import { REVENUE_UNITS, asRevenueUnit } from "../financial/revenueStored.ts";
import { APP_STORES } from "./Marketplaces.ts";
import { offerKinds, offerWhich } from "./OfferingKinds.ts";

/** One saved answer: question id to the ids chosen. */
export type CompetitorAnswers = Record<string, string[]>;

export type CompetitorQuestionId = "k1" | "k2" | "k3" | "k4" | "k5" | "k6" | "k7" | "k8" | "k9" | "k10" | "k15" | "k16" | "k17" | "k18" | "k19";

/** The five types of competitor (BUSINESS_COMPETITOR_TYPES' ids); no type chosen is asked as a direct competitor. */
type TypeId = "direct" | "indirect" | "substitutes" | "internal" | "status-quo";

const RIVALS: readonly TypeId[] = ["direct", "indirect"];
const SOLD: readonly TypeId[] = ["direct", "indirect", "substitutes"];
const ALL: readonly TypeId[] = ["direct", "indirect", "substitutes", "internal", "status-quo"];

/** Which types are asked each question (Questions 14, "What the type asks"). */
const ASKED: Record<CompetitorQuestionId, readonly TypeId[]> = {
    k1: SOLD, k2: SOLD, k3: RIVALS, k4: SOLD, k5: RIVALS, k6: SOLD, k7: SOLD, k8: ALL, k9: ALL, k10: ALL, k15: SOLD, k16: SOLD, k17: SOLD, k18: SOLD, k19: SOLD
};

const typeOf = (type: string): TypeId => (ALL as readonly string[]).includes(type) ? type as TypeId : "direct";

/** The questions held back while the business is only Planning (owner, 2026-11-08, P5): K3, how big their organisation is. Shown from Launching; a saved answer is kept. */
export const COMPETITOR_HELD_WHILE_PLANNING: readonly CompetitorQuestionId[] = ["k3"];

/**
 * Whether a type of competitor is asked a question. Given `at` (the business stage, as the card passes it; an empty stage is Planning), a question held back while Planning is not
 * asked then; without it the type alone decides, as competitorSettle reads it, so an answer held back by the stage is kept.
 */
export function competitorAsks(type: string, id: CompetitorQuestionId, at?: { stage?: string }): boolean {
    if (at && COMPETITOR_HELD_WHILE_PLANNING.includes(id) && onlyPlanning(at.stage)) {
        return false;
    }
    return ASKED[id].includes(typeOf(type));
}

/** Each question's words, by type: the first entry is a direct or indirect competitor's (Questions 14, "What the type asks"). */
const WORDING: Record<CompetitorQuestionId, Partial<Record<TypeId, string>> & { direct: string }> = {
    k1: { direct: "What do they offer?", substitutes: "What form does this alternative take?" },
    k2: { direct: "Where do they sell?", substitutes: "Where can customers get this alternative?" },
    k3: { direct: "How big is their organisation?" },
    k4: { direct: "Is their business growing?", substitutes: "Is this alternative growing?" },
    k5: { direct: "How do they reach customers?" },
    k6: { direct: "Where are they reviewed, and how are they rated?", substitutes: "Where is this alternative reviewed, and how is it rated?" },
    k7: { direct: "How easy do they make each stage for customers?", substitutes: "How easy does this alternative make each stage for customers?" },
    k8: {
        // One phrase for the parallel questions of list L1 (owner, 2026-11-08, P10): B1 "What matters most to this person?", K8, O4.
        direct: "How do they do on what matters most to your customers?",
        substitutes: "How does this alternative do on what matters most to your customers?",
        internal: "How does doing it themselves do on what matters most to your customers?",
        "status-quo": "How does doing nothing do on what matters most to your customers?"
    },
    k9: {
        direct: "How could each change affect them?",
        substitutes: "How could each change affect this alternative?",
        internal: "How could each change affect customers doing it themselves?",
        "status-quo": "How could each change affect customers who do nothing?"
    },
    k10: { direct: "What could you do differently?" },
    // (K15 (owner, 2026-11-18 03:08: "Build K15 and P7 now"; Questions 20, 12.2): the price range customers see today.)
    k15: { direct: "What do they charge for a similar offer?", substitutes: "What does this alternative cost?" },
    // (K16 (owner, 2026-11-20 23:44 UTC+2: "they should be compared according the profile's needs and answers"; Questions 14, K16; Questions 20, 15.3): the needs they meet.)
    k16: { direct: "Which of the Profile's needs do they meet?", substitutes: "Which of the Profile's needs does this alternative meet?" },
    // (K17 and K18 (owner, 2026-12-24 20:23 UTC+2, "Ok to both"; the plan "Competitor card: what they offer, described as your Offerings are"): an Offering's O31
    // and O32, or O34 for a service, in the card's words: "they" is the competitor (P10), so a service's result is the customers'. competitorKindWording.)
    k17: { direct: "What kind is it?", substitutes: "What kind of alternative is it?" },
    k18: { direct: "Which?" },
    // (K19 (owner's pick 2027-01-01 19:18 UTC+2, "The app's categories (A)"; the plan "Competitor card: questions, options & limits per type", P1): the Offering the
    // competitor is measured against, for every type that sells. A direct competitor sells its kind, an indirect one or a substitute another kind.)
    k19: { direct: "Which of your Offerings could customers choose it instead of?", substitutes: "Which of your Offerings could customers choose this alternative instead of?" }
};

/** K17's words: a service asks what its customers have at the end (O34, said of the customers on this card: P10); a product, what kind it is. */
export function competitorKindWording(type: string, answers: CompetitorAnswers): string {
    return (answers.k1 ?? [])[0] === "Service" ? "What do customers have at the end?" : competitorWording(type, "k17");
}

/** K17's options: the kinds of what they offer (K1), the Offering's own lists (OfferingKinds.ts). */
export function competitorKindOptions(answers: CompetitorAnswers): readonly SegmentOption[] {
    return offerKinds((answers.k1 ?? [])[0] ?? "");
}

/** K18's options: which one of its kind a product is (O32); none for a service. */
export function competitorWhichOptions(answers: CompetitorAnswers): readonly SegmentOption[] {
    return offerWhich((answers.k1 ?? [])[0] ?? "", (answers.k17 ?? [])[0] ?? "");
}

/** Whether K17 or K18 stands on the card: K17 once What do they offer? is answered, K18 once a product's kind is chosen (and the type asks them). */
export function competitorKindAsked(type: string, id: "k17" | "k18", answers: CompetitorAnswers): boolean {
    return competitorAsks(type, id) && (id === "k17" ? competitorKindOptions(answers).length > 0 : competitorWhichOptions(answers).length > 0);
}

/** A question's words for a type of competitor. */
export function competitorWording(type: string, id: CompetitorQuestionId): string {
    const words = WORDING[id];
    const kind = typeOf(type);
    return words[kind] ?? words.direct;
}

/** The one word at each end of a rating (Questions 14; owner 2026-11-04: single words, at the sides only). */
export const COMPETITOR_RATINGS = {
    k4: { low: "Declining", high: "Growing" },
    k6: { low: "Poor", high: "Excellent" },
    k7: { low: "Hard", high: "Easy" },
    k8: { low: "Weak", high: "Strong" },
    k9: { low: "Threat", high: "Opportunity" }
} as const;

/** What a direct competitor's offer says once it is taken from its Offering (P2). */
export const COMPETITOR_OFFER_TAKEN_INFO: readonly string[] = ["Taken from the Offering chosen above, since a direct competitor sells the same kind."];

/** What each question's "i" says (Questions 14). */
export const COMPETITOR_INFO: Record<CompetitorQuestionId, readonly string[]> = {
    k1: ["The kinds the app uses for Offerings. For a product and a service sold together, choose the main one.", "For a direct competitor, the kinds offered follow your Offerings' own kinds."],
    k2: ["The widest area they sell in. Write the places by name in the note.", "The areas offered follow your Segment's area."],
    k3: ["The EU's sizes, as on your Segment. A sole trader is Micro."],
    k4: ["From what you can see: more branches, staff, products or reviews, or fewer."],
    k5: [
        "Tick each channel they use to find customers, then which ones. The lists are your Profiles', so the openings below show the channels they leave free.",
        "Write their account and shop names in the note. The list holds the channels that reach new customers.",
        "The channels offered follow the area chosen above."
    ],
    k6: [
        "Tick each place they are reviewed and give their average there, to the nearest star. Most people only use a business with 4 stars or more.",
        "For another place, tick Other and write it. Google is where most people read reviews of local businesses (71% in 2026).",
        "The places offered follow your industry, your country and what they offer."
    ],
    k7: [
        "Where their customers are let down along the way, and where it goes smoothly. The values below say what falls short. This says where.",
        "To find out, look at their website and social media, sign up to their newsletter or buy from them once."
    ],
    k8: ["Rate each from what their customers say and what you have seen.", "The values offered follow your Profiles' ratings, the most important first."],
    k9: ["How each change could help or hurt them. The changes and their examples are your Segment's.", "The changes your Segment ticked come first."],
    k10: ["Openings drawn from what you answered above. Tick the ones you will act on, then write how in the text.", "Your ticks here start the Segment's Differentiation, under your Competitors: an opening on price, ease, safety, quality, expertise or service starts its match."],
    k15: ["The price range customers see today, From and To in your currency, with VAT as customers pay it (for a Segment of businesses, the trade price they pay), what one price is for and, for a seat or a subscription, how often it is paid. It helps you place your own price: only a range per the same unit and period as your Offering's price is set beside it.", "The units offered follow the kind of offer chosen above.", "Based on: competitors and pricing {startUpLoansPricing}. {mitPricing}."],
    k17: ["The same kinds as an Offering's. For a service, what their customers have once it is done.",
        "The kinds offered follow your Offerings' own kind.", "For a direct competitor, the kinds your activity code names follow.",
        "The price beside each of your Offerings on Financials counts a direct competitor of the same kind with it."],
    k18: ["The closest one. The details go in the note.", "The choices offered follow your Offerings' own choice."],
    k19: ["The one of your Offerings that customers could buy from them instead.", "A direct competitor sells the same kind, so what they offer is taken from this Offering.",
        "An indirect competitor or a substitute sells another kind, so this Offering's own kind is left out below."],
    k16: ["The customer needs this competitor meets, from your Profiles. The price beside each of your Offerings on Financials then counts only the competitors that meet the needs it meets.", "Based on: {valuePropositionDesign}. Jobs to be done {jobsToBeDone}."]
};

/** K8's "i" line for the band (owner, 2026-11-04). */
export const COMPETITOR_BAND_LINE = "The darker the band, the more of your Profiles chose it.";

/** A row's band (owner, 2026-11-04): only the number of Profiles that chose it, not their ratings: none, then 1, 2, 3, and 4 or more, light to dark. */
export function bandTone(profiles: number): 0 | 1 | 2 | 3 | 4 {
    return profiles <= 0 ? 0 : profiles >= 4 ? 4 : profiles as 1 | 2 | 3;
}

/** K8's count of a value: how many of the Segment's Profiles tick it in B1 (its band). */
export function valueProfiles(value: string, context: Pick<OpeningContext, "profiles">): number {
    return context.profiles.filter(profile => (profile.b1 ?? []).includes(value)).length;
}

/** What the Customer Experience box's "i" adds: how to find out (Questions 14). */
export const COMPETITOR_EXPERIENCE_HOW = "Read their reviews, buy from them or ask for a quote yourself, and ask people who use them.";

/* ---- The option lists ---- */

const segmentOptions = (id: string): readonly SegmentOption[] => SEGMENT_QUESTIONS.find(question => question.id === id)?.options ?? [];

/** K1: the Offering's Type list, without Other (Questions 16; the Types of 2026-12-18). */
export const COMPETITOR_OFFER_OPTIONS: readonly SegmentOption[] = [
    { id: "Physical product", label: "Physical product" }, { id: "Digital product", label: "Digital product" }, { id: "Service", label: "Service" }
];

/** K2: the Segment's "Where are your customers?" (`reach`). */
export const COMPETITOR_REACH_OPTIONS = segmentOptions("reach");

/** K3: the Segment's "How big are your customers' organisations?" (`size`). */
export const COMPETITOR_SIZE_OPTIONS = segmentOptions("size");

/**
 * K5: the channel categories of page 2 that reach customers, by id (Questions 14), each named as its category is
 * (owner, 2026-12-13: "Values, and texts should be the same"), so a competitor's channels and the business's own
 * read alike in the app and in the documents.
 */
const K5_IDS: readonly string[] = [
    "social-media", "community", "website", "marketplace", "in-person", "email", "phone-messaging", "online-live", "retail-wholesale", "referral-affiliates",
    // (The categories added to page 2 on 2026-11-16; owner, 2026-11-17.)
    "advertising", "print-mail", "samples-trials"
];
export const COMPETITOR_CHANNEL_OPTIONS: readonly SegmentOption[] = K5_IDS.map(id => {
    const category = BUSINESS_CHANNEL_CATEGORIES.find(entry => entry.id === id);
    if (!category) {
        throw new Error("K5 names a channel category page 2 does not have: " + id);
    }
    return { id, label: category.label };
});

/**
 * The channel groups of a Segment, by id, for K5's first group: those of the channels its answers make (journeySuggestions), as its Channels & Journey cards
 * hold them. A faded suggestion (offered, never made) is no channel of the founder's (owner, 2026-12-24, "At competitor's - yours does not match").
 */
export function segmentChannelCategoryIds(suggestions: readonly { category: string; offered?: boolean }[]): string[] {
    return [...new Set(suggestions.filter(suggestion => !suggestion.offered).map(suggestion => BUSINESS_CHANNEL_CATEGORIES.find(category => category.label === suggestion.category)?.id ?? ""))].filter(Boolean);
}

/**
 * K5'S LEAD BY WHERE THEY SELL (the competitor cards proposal, C5; owner's go 2026-12-31 19:04 UTC+2): a competitor selling in a city or town reaches its customers
 * in person and on paper first, one selling anywhere online through the online channels first, as the Segment's "How do customers discover you?" leads for the
 * same two reaches (Questions 12, owner, 2026-11-17). Any other area orders nothing.
 */
const K5_LEAD_BY_REACH: Readonly<Record<string, readonly string[]>> = {
    city: ["in-person", "print-mail"],
    online: ["social-media", "community", "website", "marketplace", "referral-affiliates"]
};

/** A list of K5's channels with the ones K2 leads with first, the rest in their order (an order only). */
function byReach(list: readonly SegmentOption[], reach: string): SegmentOption[] {
    const lead = K5_LEAD_BY_REACH[reach] ?? [];
    const rank = (id: string) => lead.includes(id) ? lead.indexOf(id) : lead.length;
    return list.map((option, at) => ({ option, at })).sort((a, b) => rank(a.option.id) - rank(b.option.id) || a.at - b.at).map(entry => entry.option);
}

/**
 * K5'S OPTIONS FOR A SEGMENT (owner, 2026-11-17): the channel groups the Segment's own answers use first, headed "Your customers' channels" (only the channels
 * its answers make, as its Channels & Journey cards: owner, 2026-12-24, heading kept), then the others,
 * headed "Others"; with none known, the list as it stands. Inside each group, the channels where they sell (K2) leads with come first (K5_LEAD_BY_REACH).
 */
export function competitorChannelOptions(segmentCategoryIds: readonly string[], reach = ""): SegmentOption[] {
    const own = byReach(COMPETITOR_CHANNEL_OPTIONS.filter(option => segmentCategoryIds.includes(option.id)), reach);
    const others = byReach(COMPETITOR_CHANNEL_OPTIONS.filter(option => !segmentCategoryIds.includes(option.id)), reach);
    if (own.length === 0) {
        return others;
    }
    return [
        ...own.map((option, at) => at === 0 ? { ...option, heading: "Your customers' channels" } : option),
        ...others.map((option, at) => at === 0 ? { ...option, heading: "Others" } : option)
    ];
}

/** The Profile's own lists, without their Other (Questions 13, C2 to C4). */
const profileList = (id: string): readonly SegmentOption[] => (PROFILE_QUESTIONS.find(question => question.id === id)?.options ?? []).filter(option => option.id !== "other");

/**
 * K5's sub-channels (owner, 2026-11-04: "defining the specific subchannels of the competitors, and compare them with the customers"): under a ticked channel,
 * the ones they use. Social media, communities and events are the Profile's own lists (C2, C3, C4), so they compare with what the customers use; marketplaces
 * have no Profile question, so they are only recorded. Kept as "<channel>:<sub>" under "k5-sub".
 */
export const COMPETITOR_SUBCHANNELS: Readonly<Record<string, readonly SegmentOption[]>> = {
    "social-media": profileList("c2"),
    community: profileList("c3"),
    // (THE SEGMENT'S OWN MARKETPLACES (owner, 2026-12-22 22:43 UTC+2): the card offers those its filters leave, segmentMarketplaceOptions; every one is kept when saved.)
    marketplace: (SEGMENT_QUESTIONS.find(question => question.id === "marketplaces")?.options ?? []).filter(option => option.id !== "other"),
    "in-person": profileList("c4"),
    // (EVERY CHANNEL A LIST OF ITS OWN (owner, 2026-11-18 02:31: "Online/live does not give an option drop-down list"): the others take Customer Engagement's
    // subchannels of their category, by the same names, so a competitor's channels read as the founder's own.)
    ...Object.fromEntries(["website", "email", "phone-messaging", "online-live", "retail-wholesale", "referral-affiliates", "advertising", "print-mail", "samples-trials"].map(id => [id,
        (BUSINESS_CHANNEL_CATEGORIES.find(category => category.id === id)?.channels ?? []).map(channel => ({ id: channel.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), label: channel.label }))]))
};

/** The K5 sub-channel ids that moved: the first marketplace list's Not On The High Street is the Segment's `noths` (2026-12-22). */
const K5_SUB_MOVED: Readonly<Record<string, string>> = { "marketplace:not-on-the-high-street": "marketplace:noths" };

/** Which Profile question each sub-channel list compares with. */
const SUBCHANNEL_PROFILE: Readonly<Record<string, string>> = { "social-media": "c2", community: "c3", "in-person": "c4" };

/** K10's words for a sub-channel the customers use and the competitor does not. */
const reachWords = (channel: string, sub: SegmentOption): string => channel === "in-person"
    ? "Meet customers at " + ({ market: "markets and pop-ups", fair: "trade fairs and exhibitions", workshop: "workshops and classes", talk: "events and talks" } as Record<string, string>)[sub.id]
    : sub.id === "facebook-group" ? "Reach customers in Facebook groups" : "Reach customers on " + sub.label;

/** K7's rows: the Journey Stages of page 2. */
export const COMPETITOR_STAGES: readonly SegmentOption[] = BUSINESS_JOURNEY_STAGES.map(stage => ({ id: stage.id, label: stage.label }));

/** K10's option for a stage they make hard (K7 rated 1 or 2), in plain words (owner, 2026-11-04). */
const STAGE_OPENINGS: Record<string, string> = {
    discovery: "Make it easier to find you", evaluation: "Make it easier to compare and choose", purchase: "Make buying easier", delivery: "Make delivery smoother",
    support: "Give better help after the sale"
};

/** K10's words for each value of L1: what to offer where they are weak (1 or 2), and the value as a noun ("Be known for ...", "Match them on ..."). */
const VALUE_OPENINGS: Record<string, { better: string; noun: string }> = {
    "lower-price": { better: "Offer lower prices", noun: "affordability" },
    speed: { better: "Be faster", noun: "speed" },
    "ease-and-convenience": { better: "Make it more convenient", noun: "convenience" },
    "quality-and-results": { better: "Offer better quality", noun: "quality" },
    "trust-and-reputation": { better: "Earn a better reputation", noun: "reputation" },
    "expert-knowledge": { better: "Offer more expertise", noun: "expertise" },
    "a-service-made-for-them": { better: "Offer a tailored service", noun: "personalisation" },
    "good-support": { better: "Offer better support", noun: "support" },
    "safety-and-low-risk": { better: "Make it safer", noun: "safety and security" },
    "shared-values-or-identity": { better: "Show shared values", noun: "shared values" }
};

/** K8's rows: the list L1, in the Profile's own words (B1). */
export const COMPETITOR_VALUES: readonly SegmentOption[] = PROFILE_QUESTIONS.find(question => question.id === "b1")?.options ?? [];

/** K9's rows: the Segment's changes (`trends`), their short words (the examples stay in the Segment's "i"). */
export const COMPETITOR_CHANGES: readonly SegmentOption[] = segmentOptions("trends").map(option => ({ id: option.id, label: option.label.split(":")[0].trim() }));

/* ---- K6: the review platforms (L18) and their order ---- */

interface ReviewPlatform extends SegmentOption {
    /** The industries (SEGMENT_INDUSTRIES' ids) it comes first for. */
    industries?: readonly string[];
    /** The countries (ISO codes; "other" for every country outside the six) it comes first for. */
    countries?: readonly string[];
    /** The industry order holds only in these countries. */
    onlyIn?: readonly string[];
}

/** L18 (Research 3, 5.2b), in its order. */
export const REVIEW_PLATFORMS: readonly ReviewPlatform[] = [
    { id: "google", label: "Google" },
    { id: "facebook", label: "Facebook" },
    { id: "apple-maps", label: "Apple Maps", countries: ["US"] },
    { id: "yelp", label: "Yelp", countries: ["US", "CA"] },
    { id: "bbb", label: "Better Business Bureau", countries: ["US", "CA"] },
    { id: "trustpilot", label: "Trustpilot", industries: ["trade", "professional"], countries: ["GB", "IE", "AU", "NZ", "other"] },
    { id: "productreview", label: "ProductReview.com.au", countries: ["AU"] },
    { id: "tripadvisor", label: "Tripadvisor", industries: ["hospitality", "arts"] },
    { id: "booking", label: "Booking.com", industries: ["hospitality"] },
    { id: "airbnb", label: "Airbnb", industries: ["hospitality"] },
    { id: "opentable", label: "OpenTable", industries: ["hospitality"] },
    { id: "food-delivery", label: "Food delivery app", industries: ["hospitality"] },
    { id: "marketplace", label: "Marketplace", industries: ["trade", "manufacturing"] },
    { id: "houzz", label: "Houzz", industries: ["construction"] },
    { id: "trade-directory", label: "Trade directory", industries: ["construction"] },
    { id: "g2", label: "G2", industries: ["software"] },
    { id: "capterra", label: "Capterra", industries: ["software"] },
    { id: "app-store", label: "App store", industries: ["software"] },
    { id: "clutch", label: "Clutch", industries: ["professional"] },
    { id: "omr", label: "OMR Reviews", industries: ["software"], onlyIn: ["DE"], countries: ["DE"] },
    { id: "tabelog", label: "Tabelog", industries: ["hospitality"], onlyIn: ["JP"], countries: ["JP"] }
];

/** The examples behind the catch-all platforms, for K6's "i" (Research 3, 5.2b). */
export const REVIEW_PLATFORM_EXAMPLES = [
    "Marketplace: where they sell, such as Etsy, Amazon or eBay.",
    "App store: Apple's App Store or Google Play.",
    "Trade directory: Checkatrade or TrustATrader in the UK, Angi or HomeAdvisor in the US, HomeStars in Canada.",
    "Food delivery app: Just Eat or Deliveroo in the UK, Grubhub in the US, SkipTheDishes in Canada, Menulog in Australia."
];

const SIX = ["GB", "IE", "US", "CA", "AU", "NZ"];

/** A division (two digits) of an industry scheme, as the industry of the Segment's list it falls in (the crosswalk L7, Research 3, 5.3). */
function industryOfDivision(scheme: "sic" | "naics" | "anzsic", division: number): string | undefined {
    const ranges: Record<typeof scheme, readonly [number, number, string][]> = {
        sic: [
            [1, 3, "farming"], [5, 9, "mining"], [10, 33, "manufacturing"], [35, 39, "utilities"], [41, 43, "construction"], [45, 47, "trade"], [49, 53, "transport"],
            [55, 56, "hospitality"], [58, 63, "software"], [64, 66, "finance"], [68, 68, "property"], [69, 75, "professional"], [77, 82, "admin"], [84, 84, "government"],
            [85, 85, "education"], [86, 88, "health"], [90, 93, "arts"], [94, 99, "other"]
        ],
        naics: [
            [11, 11, "farming"], [21, 21, "mining"], [22, 22, "utilities"], [23, 23, "construction"], [31, 33, "manufacturing"], [41, 42, "trade"], [44, 45, "trade"],
            [48, 49, "transport"], [51, 51, "software"], [52, 52, "finance"], [53, 53, "property"], [54, 55, "professional"], [56, 56, "admin"], [61, 61, "education"],
            [62, 62, "health"], [71, 71, "arts"], [72, 72, "hospitality"], [81, 81, "other"], [91, 92, "government"]
        ],
        anzsic: [
            [1, 5, "farming"], [6, 10, "mining"], [11, 25, "manufacturing"], [26, 29, "utilities"], [30, 32, "construction"], [33, 43, "trade"], [44, 45, "hospitality"],
            [46, 53, "transport"], [54, 60, "software"], [62, 64, "finance"], [66, 67, "property"], [69, 70, "professional"], [72, 73, "admin"], [75, 77, "government"],
            [80, 82, "education"], [84, 87, "health"], [89, 92, "arts"], [94, 96, "other"]
        ]
    };
    return ranges[scheme].find(([from, to]) => division >= from && division <= to)?.[2];
}

/** The App User's industry (SEGMENT_INDUSTRIES' id) from the Organisation's first activity code and country, through the crosswalk L7 (Research 3, 5.3). */
export function industryOfActivity(country: string, code: string): string | undefined {
    const digits = (code ?? "").replace(/[^0-9]/g, "");
    if (digits.length < 2) {
        return undefined;
    }
    const division = Number(digits.slice(0, 2));
    const key = schemeKeyOf(country);
    const scheme = key === "us" || key === "ca" ? "naics" : key === "au" || key === "nz" ? "anzsic" : "sic";
    return industryOfDivision(scheme, division);
}

/** Hospitality's platforms by the kind of place (owner, 2026-11-09; Research 3, 5.2b), in their order: food and drink, or accommodation. */
const HOSPITALITY_FIRST: Record<"food" | "accommodation", readonly string[]> = {
    food: ["opentable", "food-delivery", "tripadvisor", "tabelog"],
    accommodation: ["booking", "airbnb", "tripadvisor"]
};

/** A hospitality activity's kind from its code, as `industryOfActivity` reads the scheme: food and drink is NACE/ISIC (and the UK's and Ireland's SIC) division 56,
    NAICS 722, ANZSIC 45; accommodation is division 55, NAICS 721, ANZSIC 44. Undefined where the code does not say (not hospitality, or NAICS 72 alone). */
export function hospitalityOfActivity(country: string, code: string): "food" | "accommodation" | undefined {
    const digits = (code ?? "").replace(/[^0-9]/g, "");
    const key = schemeKeyOf(country);
    if (key === "us" || key === "ca") {
        const group = digits.slice(0, 3);
        return group === "722" ? "food" : group === "721" ? "accommodation" : undefined;
    }
    const division = digits.slice(0, 2);
    if (key === "au" || key === "nz") {
        return division === "45" ? "food" : division === "44" ? "accommodation" : undefined;
    }
    return division === "56" ? "food" : division === "55" ? "accommodation" : undefined;
}

/** K6's rows in their order (Research 3, 5.2b): Google and Facebook, the industry's, the country's; any other platform is shown only where it was ticked before. A platform is never shown twice.
    Hospitality is split by the activity code (owner, 2026-11-09): food and drink puts OpenTable, Food delivery app and Tripadvisor first; accommodation Booking.com, Airbnb and Tripadvisor. */
export function reviewPlatformOrder(country: string, activityCode: string): { first: readonly ReviewPlatform[]; rest: readonly ReviewPlatform[] } {
    const industry = industryOfActivity(country, activityCode);
    const place = country && !SIX.includes(country) ? "other" : country;
    const core = REVIEW_PLATFORMS.filter(platform => platform.id === "google" || platform.id === "facebook");
    const kind = industry === "hospitality" ? hospitalityOfActivity(country, activityCode) : undefined;
    const ofIndustry = (platform: ReviewPlatform) => industry && platform.industries?.includes(industry) && (!platform.onlyIn || platform.onlyIn.includes(country));
    const byIndustry = kind
        ? HOSPITALITY_FIRST[kind].map(id => REVIEW_PLATFORMS.find(platform => platform.id === id)!).filter(ofIndustry)
        : REVIEW_PLATFORMS.filter(ofIndustry);
    const byCountry = REVIEW_PLATFORMS.filter(platform => place && (platform.countries?.includes(place) || platform.countries?.includes(country)));
    const first: ReviewPlatform[] = [];
    for (const platform of [...core, ...byIndustry, ...byCountry]) {
        if (!first.includes(platform)) {
            first.push(platform);
        }
    }
    return { first, rest: REVIEW_PLATFORMS.filter(platform => !first.includes(platform)) };
}

/* ---- Other: a review platform not listed (K6) ---- */

/** The question whose list ends with Other: the names typed are kept as "<id>-other", each rated as "other-<n>" (owner, 2026-11-04, in place of "Show all").
    K8's values are the fixed list L1, as the Profiles use, with no Other (owner, 2026-11-04). */
export type OtherQuestion = "k6";

/** Names that mean a listed platform (Research 3, L18's examples): typed under Other, they become that platform. */
const PLATFORM_ALIASES: Record<string, string> = {
    "google reviews": "google", "google maps": "google", "google business": "google", "apple": "apple-maps", "maps": "apple-maps", "better business bureau": "bbb",
    "trip advisor": "tripadvisor", "booking": "booking", "productreview": "productreview", "product review": "productreview", "app store": "app-store", "google play": "app-store",
    "play store": "app-store", "etsy": "marketplace", "amazon": "marketplace", "ebay": "marketplace", "fiverr": "marketplace", "upwork": "marketplace",
    "checkatrade": "trade-directory", "trustatrader": "trade-directory", "angi": "trade-directory", "homeadvisor": "trade-directory", "homestars": "trade-directory",
    "just eat": "food-delivery", "deliveroo": "food-delivery", "uber eats": "food-delivery", "grubhub": "food-delivery", "skipthedishes": "food-delivery", "menulog": "food-delivery",
    "omr": "omr", "g2 crowd": "g2"
};

const plain = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

/** The listed item a name typed under Other means, if any: its words or a known other name, any case. */
export function otherMatch(id: OtherQuestion, name: string): string | undefined {
    const typed = plain(name);
    if (!typed) {
        return undefined;
    }
    const found = REVIEW_PLATFORMS.find(option => plain(option.label) === typed || plain(option.label.replace(/\s*\/\s*/g, " or ")) === typed || option.id === typed.replace(/ /g, "-"));
    return found?.id ?? (id === "k6" ? PLATFORM_ALIASES[typed] : undefined);
}

/** The names typed under Other. */
export function competitorOthers(answers: CompetitorAnswers, id: OtherQuestion): string[] {
    return answers[id + "-other"] ?? [];
}

/** Other ticked: one empty row to write in; unticked: every Other row and its rating go. */
export function competitorOtherTick(answers: CompetitorAnswers, id: OtherQuestion, on: boolean): CompetitorAnswers {
    const next = { ...answers };
    if (on) {
        next[id + "-other"] = [...competitorOthers(answers, id), ""];
    } else {
        delete next[id + "-other"];
        next[id + "-rating"] = (answers[id + "-rating"] ?? []).filter(entry => !entry.startsWith("other-"));
    }
    return next;
}

/**
 * An Other row done with (its name left): a name that means a listed item becomes that item, its rating kept (a platform is ticked); the row goes. The rows after
 * it move up, their ratings with them.
 */
export function competitorOtherSettle(answers: CompetitorAnswers, id: OtherQuestion, at: number): CompetitorAnswers {
    const names = competitorOthers(answers, id);
    const match = otherMatch(id, names[at] ?? "");
    if (!match) {
        return answers;
    }
    const point = competitorRatings(answers, id)["other-" + at];
    let next = competitorOtherRemove(answers, id, at);
    if (id === "k6" && !(next.k6 ?? []).includes(match)) {
        next = { ...next, k6: [...(next.k6 ?? []), match] };
    }
    return point !== undefined && competitorRatings(next, id)[match] === undefined ? competitorRate(next, id, match, point) : next;
}

/**
 * THE OTHER'S LIST AS TYPED (owner, 2026-11-16 17:21: K6's Other as the Foundation's, a numbered list, one name a row, each named row rated in the group's
 * column). `origins` is where each line was before (NumberedListInput): a rating moves with its line, a line taken away or left empty loses its rating. A line
 * not being typed into (its words unchanged) that means a listed platform becomes it (competitorOtherSettle), as it does when the list is left; one row at
 * least stays while Other is ticked.
 */
export function competitorOtherList(answers: CompetitorAnswers, id: OtherQuestion, items: readonly string[], origins: readonly number[]): CompetitorAnswers {
    const before = competitorOthers(answers, id);
    const was = competitorRatings(answers, id);
    const kept = (answers[id + "-rating"] ?? []).filter(entry => !entry.startsWith("other-"));
    const moved = items.flatMap((name, at) => {
        const point = origins[at] >= 0 ? was["other-" + origins[at]] : undefined;
        return point !== undefined && name.trim() ? ["other-" + at + ":" + point] : [];
    });
    let next: CompetitorAnswers = { ...answers, [id + "-other"]: items.length > 0 ? [...items] : [""], [id + "-rating"]: [...kept, ...moved] };
    if (next[id + "-rating"].length === 0) {
        delete next[id + "-rating"];
    }
    // The settled lines, last first, so the earlier lines keep their places.
    for (let at = items.length - 1; at >= 0; at -= 1) {
        if (origins[at] >= 0 && before[origins[at]] === items[at] && competitorOthers(next, id).length > 1) {
            next = competitorOtherSettle(next, id, at);
        }
    }
    return next;
}

/** The list left (focus gone from it): every line that means a listed platform becomes it; one row at least stays. */
export function competitorOtherSettleAll(answers: CompetitorAnswers, id: OtherQuestion): CompetitorAnswers {
    let next = answers;
    for (let at = competitorOthers(answers, id).length - 1; at >= 0; at -= 1) {
        next = competitorOtherSettle(next, id, at);
    }
    return competitorOthers(next, id).length === 0 && competitorOthers(answers, id).length > 0 ? { ...next, [id + "-other"]: [""] } : next;
}

/** An Other row taken away. */
export function competitorOtherRemove(answers: CompetitorAnswers, id: OtherQuestion, at: number): CompetitorAnswers {
    const names = competitorOthers(answers, id).filter((_name, position) => position !== at);
    const ratings = (answers[id + "-rating"] ?? []).flatMap(entry => {
        const [row, point] = entry.split(":");
        if (!row.startsWith("other-")) {
            return [entry];
        }
        const n = Number(row.slice(6));
        return n === at ? [] : ["other-" + (n > at ? n - 1 : n) + ":" + point];
    });
    const next = { ...answers, [id + "-rating"]: ratings };
    if (names.length > 0) {
        next[id + "-other"] = names;
    } else {
        delete next[id + "-other"];
    }
    if (ratings.length === 0) {
        delete next[id + "-rating"];
    }
    return next;
}

/* ---- Ratings ---- */

export type Point = 1 | 2 | 3 | 4 | 5;

/** The ratings kept under "<id>-rating", by option id. */
export function competitorRatings(answers: CompetitorAnswers, id: CompetitorQuestionId): Partial<Record<string, Point>> {
    const ratings: Partial<Record<string, Point>> = {};
    for (const entry of answers[id + "-rating"] ?? []) {
        const [option, point] = entry.split(":");
        const value = Number(point);
        if (value >= 1 && value <= 5) {
            ratings[option] = value as Point;
        }
    }
    return ratings;
}

/** A row rated, or its rating cleared (`undefined`). */
export function competitorRate(answers: CompetitorAnswers, id: CompetitorQuestionId, option: string, point: number | undefined): CompetitorAnswers {
    const others = (answers[id + "-rating"] ?? []).filter(entry => entry.split(":")[0] !== option);
    const next = point === undefined ? others : [...others, option + ":" + point];
    const result = { ...answers };
    if (next.length > 0) {
        result[id + "-rating"] = next;
    } else {
        delete result[id + "-rating"];
    }
    return result;
}

/* ---- Settling against the type ---- */

const IDS = (list: readonly SegmentOption[]) => list.map(option => option.id);
const OPTIONS: Partial<Record<CompetitorQuestionId, readonly string[]>> = {
    k1: IDS(COMPETITOR_OFFER_OPTIONS), k2: IDS(COMPETITOR_REACH_OPTIONS), k3: IDS(COMPETITOR_SIZE_OPTIONS), k4: ["1", "2", "3", "4", "5"],
    k5: IDS(COMPETITOR_CHANNEL_OPTIONS), k6: IDS(REVIEW_PLATFORMS)
};
/** Questions answered by their ratings only: a list of ticks saved under their id (K7's loyalty ticks, before 2026-11-04) is dropped. */
const RATED_ONLY: readonly CompetitorQuestionId[] = ["k7", "k8", "k9"];
const ROWS: Partial<Record<CompetitorQuestionId, readonly string[]>> = {
    k6: IDS(REVIEW_PLATFORMS), k7: IDS(COMPETITOR_STAGES), k8: IDS(COMPETITOR_VALUES), k9: IDS(COMPETITOR_CHANGES)
};
const SINGLE: readonly CompetitorQuestionId[] = ["k1", "k2", "k3", "k4", "k19"];

/** An Offering as the Competitor card reads it: its id, name, Type and kinds (O31 or O34, O32). */
export type CompetitorOffering = { id: string; name?: string; category?: string; questions?: Record<string, readonly string[] | undefined> };

/** The Offering K19 names, or the Segment's only Offering while K19 is unanswered (Questions 2, 11: one option is a record). */
function competitorOffering(answers: CompetitorAnswers, offerings: readonly CompetitorOffering[]): CompetitorOffering | undefined {
    const named = offerings.find(offering => offering.id === (answers.k19 ?? [])[0]);
    return named ?? (offerings.length === 1 ? offerings[0] : undefined);
}

const isDirect = (type: string) => type === "" || type === "direct";

/**
 * A DIRECT COMPETITOR SELLS THE KIND OF THE OFFERING IT COMPETES WITH (the plan "Competitor card: questions, options & limits per type", P2; the one tailoring rule,
 * Questions 2, 3.1: a certain link may hide): K19 is set to the only Offering, and a direct competitor's K1, K17 and K18 are that Offering's Type, kind (O31, or O34
 * for a service) and which (O32). Nothing else changes.
 */
export function competitorWithOffering(answers: CompetitorAnswers, type: string, offerings: readonly CompetitorOffering[]): CompetitorAnswers {
    const offering = competitorOffering(answers, offerings);
    if (!offering || !competitorAsks(type, "k19")) {
        // (A K19 naming an Offering that has gone is cleared.)
        if ((answers.k19 ?? []).length > 0 && !offering) {
            const { k19: _gone, ...rest } = answers;
            return rest;
        }
        return answers;
    }
    const next: CompetitorAnswers = { ...answers, k19: [offering.id] };
    if (isDirect(type) && offering.category) {
        const q = offering.questions ?? {};
        const kind = (offering.category === "Service" ? q.o34 : q.o31)?.[0];
        const which = offering.category === "Service" ? undefined : q.o32?.[0];
        next.k1 = [offering.category];
        if (kind) { next.k17 = [kind]; } else { delete next.k17; }
        if (which) { next.k18 = [which]; } else { delete next.k18; }
    }
    return next;
}

/** Whether a direct competitor's K1, K17 and K18 are taken from its Offering (P2), so the card shows them as one record. */
export function competitorOfferTaken(answers: CompetitorAnswers, type: string, offerings: readonly CompetitorOffering[]): boolean {
    return isDirect(type) && !!competitorOffering(answers, offerings)?.category;
}

/**
 * AN INDIRECT COMPETITOR OR A SUBSTITUTE SELLS ANOTHER KIND (the plan's P3; Monash Business School, Marketing Dictionary, "Indirect competition": "a product that is
 * in a different category altogether"): in the Offering's own Type, its own kind at the finest level is not offered: its which (K18) for a product, its kind (K17)
 * for a service. The option to leave out, by question; a saved answer stays shown (the card).
 */
export function competitorOwnKind(answers: CompetitorAnswers, type: string, offerings: readonly CompetitorOffering[]): { k17?: string; k18?: string } {
    const offering = competitorOffering(answers, offerings);
    if (!offering || isDirect(type) || !competitorAsks(type, "k19") || !offering.category || (answers.k1 ?? [])[0] !== offering.category) {
        return {};
    }
    const q = offering.questions ?? {};
    if (offering.category === "Service") {
        return q.o34?.[0] ? { k17: q.o34[0] } : {};
    }
    return q.o31?.[0] && q.o32?.[0] && (answers.k17 ?? [])[0] === q.o31[0] ? { k18: q.o32[0] } : {};
}

/**
 * A Competitor's answers settled against its type: a question the type no longer asks loses its answer (Questions 14: removed on the next choice), as does an option
 * or a row not offered; a question held back only by the stage (K3 while Planning) keeps it, since the type alone is read here; a platform's rating goes with its tick; K10's ticks are settled against its options by the card (competitorOpenings).
 */
/**
 * K6'S STARTS FROM K5 (2.15, the second batch of the review; owner, 2026-11-18 00:46): where they reach customers on a marketplace, the Marketplace row; on
 * Facebook, the Facebook row; ticked, never rated. Only while K6 was never answered.
 */
export function competitorReviewStarts(answers: CompetitorAnswers): string[] {
    if ("k6" in answers) {
        return answers.k6 ?? [];
    }
    return [
        ...((answers.k5 ?? []).includes("marketplace") ? ["marketplace"] : []),
        // (An app store subchannel ticks the App store row, 2026-12-22.)
        ...((answers["k5-sub"] ?? []).some(entry => entry === "marketplace:apple" || entry === "marketplace:googleplay") ? ["app-store"] : []),
        ...((answers["k5-sub"] ?? []).includes("social-media:facebook") ? ["facebook"] : [])
    ];
}

/**
 * WHAT K15'S PRICE IS FOR (owner, 2026-12-15 08:33 UTC+2, "Do all the above changes": a competitor's range of £1,500 to £6,000 was a whole order beside a
 * £68 cushion; 09:32 UTC+2, the price proposal's P1 to P3): the same units an Offering's price is per (REVENUE_UNITS), "Other" with its name typed, and how
 * often it is paid where the unit is paid again and again, so a range is only set beside a price per the same thing.
 */
export function competitorPriceUnits(offer = "", country = "", kind = ""): string[] {
    // (A function, not a list made on loading: the financial lists load after this file in some import orders.)
    // (The units that fit what they offer (K1) come first, so the range is per the unit customers compare: the Competitor card plan, 4; owner's go 2026-12-24
    // 13:37 UTC+2. An order only. A physical product's measures follow the country as an Offering's "What is one sale?" does (O25); owner, 2026-12-24 17:58 UTC+2.)
    // (THE US UNITS IN THE US ONLY (owner, 2026-12-24 20:23 UTC+2, "Ok to both"): Pound, Yard, Square Foot and Gallon, as an Offering's amount (O25), so a range
    // compares like for like with your price; with no country given, every unit, so a saved one stays readable.)
    const measures = country === "US" ? [...US_MEASURES, ...METRIC_MEASURES] : [...METRIC_MEASURES, ...(country === "" ? US_MEASURES : [])];
    // (K17, what kind it is, puts its own units first, as an Offering's What is one sale? starts its Per: the plan "Competitor card: what they offer", 2026-12-24.)
    // (Yarn, fabric & thread sells by length and weight: in the US by the yard and the pound, as its measures.)
    const kindUnits = UNITS_OF_KIND[offer + ":" + kind] ?? UNITS_OF_KIND[offer + ":" + kind.split(":")[0]] ?? [];
    const byKind = country === "US" ? kindUnits.map(unit => unit === "Metre" ? "Yard" : unit === "Kilogram" ? "Pound" : unit) : kindUnits;
    const base = offer === "Physical product" ? [...(UNITS_OF_OFFER[offer] ?? []), ...measures] : UNITS_OF_OFFER[offer] ?? [];
    const first = [...byKind, ...base.filter(unit => !byKind.includes(unit))];
    const units = REVENUE_UNITS.filter(unit => country === "" || country === "US" || !US_MEASURES.includes(unit));
    return [...first, ...units.filter(unit => !first.includes(unit))];
}

/** K15's units that come first for each kind (K17, or K17 and K18 as "kind:which"), as an Offering's What is one sale? starts them (O25). */
const UNITS_OF_KIND: Readonly<Record<string, readonly string[]>> = {
    "Service:skill": ["Participant", "Session", "Hour"], "Service:experience": ["Session", "Participant"], "Service:task": ["Hour", "Day", "Project"],
    "Service:work": ["Project", "Word", "Page", "Image"], "Service:advice": ["Hour", "Session", "Project"],
    "Digital product:read": ["Product", "User"], "Digital product:files": ["Product", "User"], "Digital product:software": ["User", "Client"],
    "Physical product:craft:yarn": ["Metre", "Kilogram", "Product"]
};

/** The measures one sale can be per (REVENUE_UNITS), metric and US, as an Offering's amount is (O25). */
const METRIC_MEASURES: readonly string[] = ["Kilogram", "Metre", "Square Metre", "Litre"];
const US_MEASURES: readonly string[] = ["Pound", "Yard", "Square Foot", "Gallon"];

/** K15's units that fit each K1 answer (the Competitor card plan, 4). */
const UNITS_OF_OFFER: Readonly<Record<string, readonly string[]>> = {
    // (A class is per participant; translation, writing and photography per word, page or image; a subscription per client (owner, 2026-12-24 17:58 UTC+2).)
    "Physical product": ["Product", "Order"], Service: ["Hour", "Session", "Client", "Participant", "Project", "Day", "Word", "Page", "Image"], "Digital product": ["User", "Product", "Client"]
};

/**
 * K6'S ROWS FOR THIS COMPETITOR (the Competitor card plan, 1 and 2; owner's go 2026-12-24 13:37 UTC+2): the industry and country order (reviewPlatformOrder),
 * with Marketplace first where the Segment buys on a marketplace, and without the platforms what they offer (K1) rules out: an app store reviews only apps, so
 * not a physical product; food delivery, table booking and stays are not a digital product. A platform ticked or started stays shown.
 */
export function competitorReviewRows(order: { first: readonly ReviewPlatform[]; rest: readonly ReviewPlatform[] }, answers: CompetitorAnswers, setting: readonly string[]): ReviewPlatform[] {
    const kept = competitorReviewStarts(answers);
    const ruledOut = NOT_REVIEWED_FOR[(answers.k1 ?? [])[0] ?? ""] ?? [];
    const marketplace = setting.includes("marketplace") ? REVIEW_PLATFORMS.filter(platform => platform.id === "marketplace") : [];
    const rows = [...marketplace, ...order.first.filter(platform => !marketplace.includes(platform)), ...order.rest.filter(platform => kept.includes(platform.id) && !marketplace.includes(platform))];
    return rows.filter(platform => !ruledOut.includes(platform.id) || kept.includes(platform.id));
}

/** The review platforms each K1 answer rules out (the Competitor card plan, 1). */
const NOT_REVIEWED_FOR: Readonly<Record<string, readonly string[]>> = {
    "Physical product": ["app-store"], "Digital product": ["food-delivery", "opentable", "booking", "airbnb"]
};

/** K5's marketplaces for this competitor (the Competitor card plan, 1): a physical product is not sold in an app store; a chosen one stays. */
export function competitorMarketplaces<T extends { id: string }>(list: readonly T[], answers: CompetitorAnswers, chosen: readonly string[]): T[] {
    const physical = (answers.k1 ?? [])[0] === "Physical product";
    return list.filter(option => !physical || !APP_STORES.includes(option.id) || chosen.includes(option.id));
}

/** K1's answer as the kind of main offer (Questions 14, K1): physical, digital or service; none while unanswered. */
export function competitorOffer(answers: CompetitorAnswers): "physical" | "digital" | "service" | undefined {
    const offer = (answers.k1 ?? [])[0];
    return offer === "Physical product" ? "physical" : offer === "Digital product" ? "digital" : offer === "Service" ? "service" : undefined;
}

/** What orders K5's other lists (the Competitor drop-downs plan): the competitor's main offer (K1), whether the Segment is of businesses, and the Segment's own answers. */
export interface CompetitorChannelContext {
    offer?: "physical" | "digital" | "service";
    business?: boolean;
    segment?: Readonly<Record<string, readonly string[] | undefined>>;
}

/**
 * THE SUB-CHANNELS EACH ANSWER PUTS FIRST (the Competitor drop-downs plan, owner's go 2026-12-24 17:18 UTC+2): K1 is the competitor's main offer and K5 covers its
 * whole business, so these only order a list, never hide (Questions 14, K5). The Segment's answers are its customers' (adverts they see, where they discover, how
 * they share and decide), never the founder's own; the Profiles' "How does {s} compare options?" (D1) speaks for the phone and print.
 */
function channelLeads(channel: string, context: CompetitorChannelContext, profiles: readonly CompetitorAnswers[]): string[][] {
    const { offer, business } = context;
    const segment = context.segment ?? {};
    const has = (id: string, option: string) => (segment[id] ?? []).includes(option);
    const profilesTick = (option: string) => profiles.filter(profile => (profile.d1 ?? []).includes(option)).length;
    const each = (n: number, ids: string[]) => Array.from({ length: n }, () => ids);
    switch (channel) {
        case "website":
            return [offer === "service" ? ["booking-registration-page"] : offer === "digital" ? ["online-store", "landing-page"] : offer === "physical" ? ["online-store"] : []];
        case "retail-wholesale":
            // (As an Offering's "Which shops sell it?" orders them: a digital product's resellers, a business Segment's wholesale and distributors, a product's stockists.)
            return [offer === "digital" ? ["reseller"] : [], business ? ["wholesale-account", "distributor"] : [],
                offer === "physical" ? ["retail-stockist", "concession-shop-in-shop"] : offer === "service" ? ["concession-shop-in-shop", "reseller"] : []];
        case "samples-trials":
            // (As the Profile's D1 matches the ways to try it first to each kind of Offering: segmentTrials.)
            return [offer === "physical" ? (business ? ["free-sample", "demo"] : ["free-sample"]) : offer === "digital" ? ["free-trial", "demo"] : offer === "service" ? ["taster-session-free-class", "demo"] : []];
        case "advertising":
            return [has("advertising", "press") || has("advertising", "journals") ? ["newspaper-magazine"] : [], has("advertising", "radio") ? ["radio"] : [],
                has("advertising", "tv") ? ["tv"] : [], has("advertising", "outdoor") ? ["billboard-outdoor"] : []];
        case "print-mail":
            return [has("discover", "flyers") ? ["flyers-posters"] : [], has("discover", "post") ? ["direct-mail", "catalogue-brochure"] : [],
                ...each(profilesTick("a-catalogue-or-brochure"), ["catalogue-brochure"])];
        case "referral-affiliates":
            return [has("discover", "creators") ? ["influencer-ambassador"] : [], has("discover", "affiliates") ? ["affiliate"] : [], has("discover", "partners") ? ["referral-partner"] : [],
                has("discover", "peers") || has("share", "friends") || has("path", "validator") ? ["customer-referral"] : [],
                ...each(profilesTick("what-other-people-recommend"), ["customer-referral"])];
        case "phone-messaging":
            return each(profilesTick("a-phone-call"), ["phone-call"]);
        default:
            return [];
    }
}

/**
 * K5'S SUB-CHANNELS IN ORDER (the Competitor card plan, 3, and the Competitor drop-downs plan): social media, communities and events, those the Segment's Profiles
 * tick (C2 to C4) first, the most ticked first, so the channels the customers use are compared first; the other lists by the answers that speak for them
 * (channelLeads), the most named first, then the order the answers name them. An order only.
 */
export function competitorSubchannelOrder<T extends { id: string }>(channel: string, list: readonly T[], profiles: readonly CompetitorAnswers[], context: CompetitorChannelContext = {}): T[] {
    const question = SUBCHANNEL_QUESTION[channel];
    if (question) {
        const count = (id: string) => profiles.filter(profile => (profile[question] ?? []).includes(id)).length;
        return list.map((option, at) => ({ option, at, n: count(option.id) })).sort((a, b) => b.n - a.n || a.at - b.at).map(entry => entry.option);
    }
    const leads = channelLeads(channel, context, profiles);
    const named = leads.flat();
    const votes = (id: string) => leads.filter(lead => lead.includes(id)).length;
    const first = (id: string) => named.includes(id) ? named.indexOf(id) : named.length;
    return list.map((option, at) => ({ option, at })).sort((a, b) => votes(b.option.id) - votes(a.option.id) || first(a.option.id) - first(b.option.id) || a.at - b.at).map(entry => entry.option);
}

/** The Profile question each K5 channel's list is (Questions 13, C2 to C4). */
const SUBCHANNEL_QUESTION: Readonly<Record<string, string>> = { "social-media": "c2", community: "c3", "in-person": "c4" };


/** The units a customer pays for again and again: their price is asked with How Often. */
export const COMPETITOR_RECURRING_UNITS: readonly string[] = ["Client", "User"];

/** K15's How Often (P1): once, a month or a year. */
export const COMPETITOR_PRICE_OFTEN = [
    { id: "once", label: "Once" },
    { id: "month", label: "A month" },
    { id: "year", label: "A year" }
] as const;

interface CompetitorPrice {
    from: string;
    to: string;
    per: string;
    /** "once", "month", "year"; "" where not asked (a unit paid once) or not given. */
    often: string;
    /** The unit's name where Per is "Other" ("square foot"). */
    perOther: string;
}

/** K15's range as saved: From, To, Per, How Often and the Other unit's name (as typed, "" where not given). (No "Not known yet": owner, 2026-12-09, round 3.) */
export function competitorPriceRange(answers: CompetitorAnswers): CompetitorPrice {
    const [from = "", to = "", saved = "", often = "", perOther = ""] = answers.k15 ?? [];
    const per = asRevenueUnit(saved);
    const unit = competitorPriceUnits().includes(per) ? per : "";
    return {
        from, to, per: unit,
        often: COMPETITOR_RECURRING_UNITS.includes(unit) && COMPETITOR_PRICE_OFTEN.some(entry => entry.id === often) ? often : "",
        perOther: unit === "Other" ? perOther : ""
    };
}

/** K15 as saved from its parts: the trailing empty ones left off. */
export function competitorPriceSaved(price: CompetitorPrice): string[] {
    const parts = [price.from, price.to, price.per, price.often, price.perOther];
    while (parts.length > 2 && parts[parts.length - 1] === "") {
        parts.pop();
    }
    return parts;
}

/** "per product", "per user a month", "per square foot": what one price of the range is for; "" where not given. */
function competitorPerText(price: CompetitorPrice): string {
    const unit = price.per === "Other" ? price.perOther.trim().toLowerCase() : price.per.toLowerCase();
    const often = COMPETITOR_PRICE_OFTEN.find(entry => entry.id === price.often && entry.id !== "once")?.label.toLowerCase() ?? "";
    return unit ? "per " + unit + (often ? " " + often : "") : "";
}

/** "£40 to £90 per product": a competitor's range as the documents say it; "" where none is typed. */
export function competitorPriceText(answers: CompetitorAnswers, symbol: string): string {
    const price = competitorPriceRange(answers);
    const said = [price.from, price.to].filter(Boolean).map(amount => symbol + amount).join(" to ");
    const per = competitorPerText(price);
    return said && per ? said + " " + per : said;
}

/** The Offering's price a competitor's range is set beside (P2): its unit, the Other unit's name, how it is charged; the tax to take off (P5). */
interface CompetitorPriceBasis {
    unit: string;
    unitOther?: string;
    /** The stream's Charged: "per-sale", "per-project", "weekly", "monthly", "quarterly", "annually". */
    frequency?: string;
    /** Where the plan's prices are without VAT and the Offering is sold to consumers: the rate (%) taken off the competitors' prices, which customers see with it. */
    taxOff?: number;
}

/** Months one charge covers: a month 1, a quarter 3, a year 12; null for a price paid once. */
function monthsOf(frequency: string): number | null {
    return frequency === "weekly" ? 12 / 52 : frequency === "monthly" ? 1 : frequency === "quarterly" ? 3 : frequency === "annually" ? 12 : null;
}

/**
 * P7 (owner, 2026-11-18 03:01 and 03:08): what the Segment's competitors charge for a similar offer, the lowest From to the highest To across the competitors
 * whose K15 says it; null where none does. Never compared with the founder's own price (the start-up rule).
 * BY THE NEEDS MET (Questions 20, 15.3; owner, 2026-11-20 23:44 UTC+2: "they should be compared according the profile's needs and answers"): given an Offering's
 * needs (its "Functional Needs Addressed", by id), only the competitors whose K16 meets at least one of them count; while no competitor of the Segment ticks K16,
 * every one counts (`byNeeds` false). `names` are the competitors counted, for the range's "i".
 * LIKE FOR LIKE (owner, 2026-12-15, the price proposal's P2 and P5): given the Offering's price, a range per another unit is left out and named in `left` with
 * why; an Other unit by its name; a range a month or a year is turned into the Offering's period (a year divided by 12, a quarter is 3 months); a range paid
 * again and again is left out beside a price paid once, and one paid once beside a recurring price; the tax is taken off where `taxOff` says. A range typed
 * before Per was asked still counts.
 */
export function competitorsPriceRange(competitors: readonly { type: string; name?: string; questions?: CompetitorAnswers }[], needs?: readonly string[], basis?: CompetitorPriceBasis): { low: number; high: number; names: string[]; byNeeds: boolean; left: { name: string; why: string }[]; turned: boolean } | null {
    const priced = competitors.filter(competitor => competitorAsks(competitor.type, "k15"));
    const ticking = priced.some(competitor => (competitor.questions?.k16 ?? []).length > 0);
    const byNeeds = !!needs && needs.length > 0 && ticking;
    const counted = byNeeds ? priced.filter(competitor => (competitor.questions?.k16 ?? []).some(id => needs!.includes(id))) : priced;
    const left: { name: string; why: string }[] = [];
    const ownMonths = basis ? monthsOf(basis.frequency ?? "") : null;
    let turned = false;
    const ranges = counted.flatMap(competitor => {
        const name = (competitor.name ?? "").trim();
        const price = competitorPriceRange(competitor.questions ?? {});
        const amounts = [price.from, price.to].map(text => Number.parseFloat(text)).filter(value => Number.isFinite(value) && value > 0);
        if (amounts.length === 0) {
            return [];
        }
        let factor = 1;
        if (basis && basis.unit && price.per !== "") {
            const sameUnit = price.per === basis.unit && (price.per !== "Other" || price.perOther.trim().toLowerCase() === (basis.unitOther ?? "").trim().toLowerCase());
            if (!sameUnit) {
                left.push({ name, why: competitorPerText(price) || "another unit" });
                return [];
            }
            const theirMonths = price.often === "month" ? 1 : price.often === "year" ? 12 : null;
            if (price.often !== "" && (theirMonths === null) !== (ownMonths === null)) {
                left.push({ name, why: theirMonths === null ? "paid once" : "paid " + (price.often === "month" ? "a month" : "a year") });
                return [];
            }
            if (theirMonths !== null && ownMonths !== null && theirMonths !== ownMonths) {
                factor = ownMonths / theirMonths;
                turned = true;
            }
        }
        const tax = basis?.taxOff && basis.taxOff > 0 ? 1 + basis.taxOff / 100 : 1;
        return [{ name, amounts: amounts.map(amount => Math.round(amount * factor / tax * 100) / 100) }];
    });
    const amounts = ranges.flatMap(entry => entry.amounts);
    return amounts.length > 0 ? { low: Math.min(...amounts), high: Math.max(...amounts), names: ranges.map(entry => entry.name).filter(Boolean), byNeeds, left, turned } : null;
}

export function competitorSettle(answers: CompetitorAnswers, type: string, offerings?: readonly CompetitorOffering[]): CompetitorAnswers {
    if (offerings) {
        answers = competitorWithOffering(answers, type, offerings);
    }
    const settled: CompetitorAnswers = {};
    for (const id of Object.keys(ASKED) as CompetitorQuestionId[]) {
        if (!competitorAsks(type, id)) {
            continue;
        }
        // (K15: two amounts, From and To, kept as typed, and what they are per; an old "Not known yet" goes.)
        if (id === "k15") {
            const range = competitorPriceRange(answers);
            if (range.from.trim() !== "" || range.to.trim() !== "") {
                settled.k15 = competitorPriceSaved(range);
            }
            continue;
        }
        // (K17 and K18: kept while they fit what they offer and, for K18, its kind; a change of K1 clears them on the next choice.)
        if (id === "k17" || id === "k18") {
            const fits = id === "k17" ? competitorKindOptions(settled) : competitorWhichOptions(settled);
            const kept = (answers[id] ?? []).filter(entry => fits.some(option => option.id === entry)).slice(0, 1);
            if (kept.length > 0) {
                settled[id] = kept;
            }
            continue;
        }
        const offered = OPTIONS[id];
        const chosen = (answers[id] ?? []).filter((entry, at, all) => all.indexOf(entry) === at && (!offered || offered.includes(entry)));
        if (RATED_ONLY.includes(id)) {
            // (Answered by ratings only.)
        } else if (id === "k10") {
            if ((answers.k10 ?? []).length > 0) {
                settled.k10 = (answers.k10 ?? []).slice(0, 3);
            }
        } else if (chosen.length > 0) {
            settled[id] = SINGLE.includes(id) ? chosen.slice(0, 1) : chosen;
        } else if (id === "k6" && "k6" in answers) {
            // (K6's starts unticked to none stay none: competitorReviewStarts; a start unticked is the founder's answer: owner, 2026-11-18.)
            settled.k6 = [];
        }
        // K5's sub-channels: kept while their channel is ticked.
        if (id === "k5") {
            // (A saved Not On The High Street of the first list takes the Segment's id, 2026-12-22.)
            const subs = (answers["k5-sub"] ?? []).map(entry => K5_SUB_MOVED[entry] ?? entry).filter((entry, at, all) => {
                const [channel, sub] = entry.split(":");
                return all.indexOf(entry) === at && (settled.k5 ?? []).includes(channel) && (COMPETITOR_SUBCHANNELS[channel] ?? []).some(option => option.id === sub);
            });
            if (subs.length > 0) {
                settled["k5-sub"] = subs;
            }
        }
        // The names typed under Other (K6): kept while the question is asked.
        const others = id === "k6" ? answers[id + "-other"] ?? [] : [];
        if (others.length > 0) {
            settled[id + "-other"] = others;
        }
        const rows = ROWS[id];
        if (rows) {
            // A ticked platform's rating (K6) holds only while it is ticked; an Other row's while the row is there.
            const ticked = id === "k6";
            const rated = (answers[id + "-rating"] ?? []).filter(entry => {
                const [row, point] = entry.split(":");
                const known = row.startsWith("other-") ? Number(row.slice(6)) < others.length : rows.includes(row) && (!ticked || (settled[id] ?? []).includes(row));
                return known && ["1", "2", "3", "4", "5"].includes(point);
            });
            if (rated.length > 0) {
                settled[id + "-rating"] = rated;
            }
        }
    }
    return settled;
}

/* ---- The Type, for this business (the competitor cards proposal, C1, C2 and C4; owner's go 2026-12-31 19:04 UTC+2) ---- */

/** What the Type's lines read from the business: its activity, the Segment's answers and its Offerings' Types (O1). */
export interface CompetitorBusiness {
    /** The Organisation's country (ISO code). */
    country?: string;
    /** Its first activity's code, and the code's official title where the country's register is loaded. */
    activityCode?: string;
    activityTitle?: string;
    /** The Segment's "Where are your customers?" (`reach`). */
    reach?: string;
    /** Whether the Segment's customers are businesses (segmentIsBusiness). */
    business?: boolean;
    /** The Types of the Segment's Offerings: Physical product, Digital product, Service. */
    offerTypes?: readonly string[];
    /** The Segment's "How crowded is your market?" (1 to 5). */
    crowded?: number;
}

const OFFER_TYPES = ["Physical product", "Digital product", "Service"] as const;

/** Offering Types in a sentence: "a physical or digital product or a service". */
function typesInWords(types: readonly string[]): string {
    const products = OFFER_TYPES.filter(type => type !== "Service" && types.includes(type)).map(type => type.split(" ")[0].toLowerCase());
    const words = [products.length > 0 ? "a " + products.join(" or ") + " product" : "", types.includes("Service") ? "a service" : ""].filter(Boolean);
    return words.join(" or ");
}

/** Where the Segment's customers are, in a sentence (Questions 12, `reach`). */
const REACH_WORDS: Readonly<Record<string, string>> = {
    city: "in your city or town", region: "in your state or region", country: "across your country", countries: "in several countries", online: "anywhere online"
};

/**
 * EACH TYPE IN THIS BUSINESS'S TERMS (C1): one line under each Type's definition in its "i", so a founder knows what to look for. A direct competitor shares the
 * activity code and the Offerings' Type (Open University, "Know your competitors"); an indirect one sells a Type the Offerings are not; for a business buyer,
 * doing it themselves is its own staff or a spreadsheet (Eisenmann, via Stanford CS147); in an open market the status quo is often the main competitor (Blank;
 * MIT OCW 15.390). A Type with nothing known to say has no line.
 */
export function competitorTypeLines(business: CompetitorBusiness): Partial<Record<TypeId, string>> {
    const types = OFFER_TYPES.filter(type => (business.offerTypes ?? []).includes(type));
    const code = business.activityCode
        ? SCHEME_CODE_LABEL[schemeKeyOf(business.country ?? "")] + " " + business.activityCode + (business.activityTitle ? " " + business.activityTitle : "")
        : "";
    const sold = types.length > 0 ? typesInWords(types) : "what you sell";
    const where = REACH_WORDS[business.reach ?? ""] ?? "";
    const missing = OFFER_TYPES.filter(type => !types.includes(type));
    const crowded = business.crowded ?? 0;
    return {
        direct: "Here: other businesses " + (code ? "with your activity code, " + code + ", " : "") + "selling " + sold + " to customers" + (where ? " " + where : "") + ".",
        ...(types.length > 0 && missing.length > 0 ? { indirect: "Here: " + typesInWords(missing) + " that meets the same need." } : {}),
        substitutes: "Here: a product, an app or an activity that meets the same need as yours, from many sellers.",
        internal: business.business ? "Here: your customers' own staff, tools or spreadsheets." : "Here: your customers do it themselves.",
        ...(crowded >= 1 && crowded <= 2 ? { "status-quo": "In an open market, this is often your main competitor." } : {})
    };
}

/** Where each of the six countries counts its businesses by activity code and area (C4): the direct competitor's "i" ends with it. */
const BUSINESS_COUNTS: Readonly<Record<string, Source>> = {
    GB: SOURCES.gbOnsBusinessCounts, IE: SOURCES.ieCsoBusinessDemography, US: SOURCES.usCensusCbp,
    CA: SOURCES.caStatcanBusinessCounts, AU: SOURCES.auAbsBusinessCounts, NZ: SOURCES.nzStatsBusinessDemography
};

/** The official count of businesses by activity code and area for the country; none outside the six. */
export function businessCountSource(country: string): Source | undefined {
    return BUSINESS_COUNTS[country];
}

/**
 * THE TYPES WORTH A CARD HERE (C2): of those the Segment has no card of, the ones its answers make likely. A direct competitor always ("if there are any" in an
 * open market); an indirect competitor or a substitute always, named together since one is enough; an internal solution for business customers or a service
 * people can learn or do themselves; the status quo in an open market or for business customers (MIT OCW 15.390; Blank; Eisenmann). Their labels, in the
 * Types' order.
 */
export function competitorTypesWorthACard(held: readonly string[], business: CompetitorBusiness, labels: Readonly<Record<string, string>>): string[] {
    const crowded = business.crowded ?? 0;
    const open = crowded >= 1 && crowded <= 2;
    const types = business.offerTypes ?? [];
    const has = (type: string) => held.includes(type);
    return [
        !has("direct") ? labels.direct + (crowded === 1 ? ", if there are any" : "") : "",
        !has("indirect") && !has("substitutes") ? labels.indirect + " or " + labels.substitutes : "",
        !has("internal") && (business.business || types.includes("Service")) ? labels.internal : "",
        !has("status-quo") && (open || business.business) ? labels["status-quo"] : ""
    ].filter(Boolean);
}

/** The Competitors dialog's line naming them: "Worth a card here: Internal solution and Status quo."; none once they are all there. */
export function worthACardLine(types: readonly string[]): string {
    if (types.length === 0) {
        return "";
    }
    const list = types.length === 1 ? types[0] : types.slice(0, -1).join(", ") + " and " + types[types.length - 1];
    return "Worth a card here: " + list + ".";
}

/* ---- K10: the openings, from the card's own answers ---- */

/** What K10 reads besides the card itself: the Segment's Profiles' B1 and its other competitors. */
interface OpeningContext {
    /** Each Profile's answers (b1 and b1-rating). */
    profiles: readonly CompetitorAnswers[];
    /** The Segment's other competitors' answers, for ties (how many rate a value low). */
    others: readonly CompetitorAnswers[];
    /** The Segment's "Where are your customers?" (`reach`): a competitor selling in a narrower area (K2) gets the opening "Serve the customers beyond their reach" (owner, 2026-11-17). */
    reach?: string;
    /** Each Profile's functional needs, as the items K16 ticks (each with every id its words carry on the Segment): the needs a competitor leaves (C6). */
    needs?: readonly (readonly NeedItem[])[];
}

/** A functional need as K16 offers it: its words and every id they carry on the Segment's Profiles. */
interface NeedItem {
    text: string;
    ids: readonly string[];
}

/** K10's opening for a need a competitor leaves (the competitor cards proposal, C6). */
export const NEED_OPENING = "Meet a need they leave: ";

/**
 * THE NEEDS A COMPETITOR LEAVES (the competitor cards proposal, C6; owner's go 2026-12-31 19:04 UTC+2): an unmet customer need is the clearest opening (CMU Swartz
 * Center, 2022). Only the Profiles the competitor serves count, those with at least one need it meets (K16), so a weaving class does not "leave" a throw buyer's
 * needs. Nothing while K16 is unanswered. Each need once, in the Profiles' order.
 */
export function needsLeft(answers: CompetitorAnswers, needs: readonly (readonly NeedItem[])[]): NeedItem[] {
    const met = answers.k16 ?? [];
    const meets = (item: NeedItem) => item.ids.some(id => met.includes(id));
    const left: NeedItem[] = [];
    for (const profile of needs) {
        if (profile.some(meets)) {
            for (const item of profile) {
                if (!meets(item) && !left.some(other => other.ids[0] === item.ids[0])) {
                    left.push(item);
                }
            }
        }
    }
    return left;
}

/** The areas of `reach` (and K2), narrowest first; Anywhere online is the widest. */
const REACH_RANK: Readonly<Record<string, number>> = { city: 1, region: 2, country: 3, countries: 4, online: 5 };

/** K10's "i" line where the Segment's market is crowded (How crowded is your market? 4 or 5; owner, 2026-11-17). */
export const CROWDED_LINE = "Your market is crowded: one opening, made clearly yours, stands out more than several.";

/** K10's "i" for the Segment: its lines, and the crowded market's where the Segment rates it 4 or 5. */
export function competitorK10Info(competition: string | undefined): readonly string[] {
    return Number(competition ?? 0) >= 4 ? [...COMPETITOR_INFO.k10, CROWDED_LINE] : COMPETITOR_INFO.k10;
}

export interface Opening extends SegmentOption {
    /** For the draft: the value it comes from, where it comes from one. */
    value?: string;
}

/** A value's weight: the Profiles' highest rating of it (Questions 13, section 11), 2 where it is ticked but not rated, 1 where no Profile ticks it. */
function weightOf(value: string, context: OpeningContext): number {
    let weight = 1;
    for (const profile of context.profiles) {
        if ((profile.b1 ?? []).includes(value)) {
            const rated = (profile["b1-rating"] ?? []).find(entry => entry.split(":")[0] === value);
            weight = Math.max(weight, rated ? Number(rated.split(":")[1]) : 2);
        }
    }
    return weight;
}

/**
 * K8's rows (owner, 2026-11-04: "place all the options, but in a hierarchy order depending on the profiles what matters most"): every value of L1, by its
 * highest B1 rating among the Segment's Profiles (Essential first), then by how many Profiles tick it, then L1's order. The card bands each row by how many
 * Profiles tick it (bandTone, valueProfiles).
 */
export function competitorValueRows(context: Pick<OpeningContext, "profiles">): SegmentOption[] {
    const chosen = COMPETITOR_VALUES;
    const highest = (value: string) => Math.max(0, ...context.profiles.map(profile => {
        const rated = (profile["b1-rating"] ?? []).find(entry => entry.split(":")[0] === value);
        return (profile.b1 ?? []).includes(value) ? (rated ? Number(rated.split(":")[1]) : 1) : 0;
    }));
    const count = (value: string) => context.profiles.filter(profile => (profile.b1 ?? []).includes(value)).length;
    return chosen
        .map((value, at) => ({ value, at }))
        .sort((a, b) => highest(b.value.id) - highest(a.value.id) || count(b.value.id) - count(a.value.id) || a.at - b.at)
        .map(entry => entry.value);
}

/**
 * The values every Competitor of the Segment is weak on and a Profile rates Essential (owner, 2026-11-06): a value a Profile ticks in B1 and rates 5, and that
 * every Competitor of the Segment (at least one) rates 1 or 2 in K8. A Competitor that has not rated it does not count as weak. Read live, as the ratings change.
 */
export function clearOpenings(profiles: readonly CompetitorAnswers[], competitors: readonly CompetitorAnswers[]): string[] {
    if (competitors.length === 0) {
        return [];
    }
    return COMPETITOR_VALUES.map(value => value.id).filter(value =>
        profiles.some(profile => (profile.b1 ?? []).includes(value) && (profile["b1-rating"] ?? []).includes(value + ":5"))
        && competitors.every(competitor => {
            const point = competitorRatings(competitor, "k8")[value];
            return point !== undefined && point <= 2;
        }));
}

/** A value of L1 in a sentence, for the Review ("affordability"). */
export function valueInSentence(value: string): string {
    return valueNoun(value);
}

/** Whether a Profile of the Segment ticks a value in B1. */
function valueOfProfiles(value: string, context: OpeningContext): boolean {
    return context.profiles.some(profile => (profile.b1 ?? []).includes(value));
}

const labelOf = (list: readonly SegmentOption[], id: string) => list.find(option => option.id === id)?.label ?? id;
/** Words inside a sentence: the first letter small ("Be ready where the economy hurts them"). */
// (A label set in a sentence reads as prose: its "&" -- the labels' own, owner 2026-10-29/30 -- is "and" there.)
const inSentence = (words: string) => (words.charAt(0).toLowerCase() + words.slice(1)).replace(/ & /g, " and ");

/**
 * K10's options, in their order, each by its rule (Questions 14): the values by their opening score, (5 − rating) × weight, ties broken by how many of the Segment's
 * competitors rate the value low; then the stages, the reviews, the loyalty, the growth, the changes. An option shows only once its source is answered.
 */
export function competitorOpenings(answers: CompetitorAnswers, type: string, context: OpeningContext): Opening[] {
    const kind = typeOf(type);
    const openings: Opening[] = [];
    const values = listedValues(answers, context);
    const valueWords = valueNoun;
    const valueBetter = (value: string) => VALUE_OPENINGS[value]?.better ?? "Offer better " + valueWords(value);
    const valueId = (value: string) => value;
    const changes = competitorRatings(answers, "k9");

    if (kind === "status-quo") {
        for (const [value, point] of Object.entries(values)) {
            if (point && point <= 2) {
                openings.push({ id: "cost:" + valueId(value), label: "Show what doing nothing costs them in " + valueWords(value), value });
            }
        }
        for (const [change, point] of Object.entries(changes)) {
            if (point && point <= 2) {
                openings.push({ id: "act:" + change, label: "Use changes in " + inSentence(labelOf(COMPETITOR_CHANGES, change)) + " as a reason to act now" });
            }
        }
        return openings;
    }

    const lowCount = (value: string) => context.others.filter(other => {
        const rated = competitorRatings(other, "k8")[value];
        return rated !== undefined && rated <= 2;
    }).length;
    const scored = Object.entries(values)
        .filter(([, point]) => point !== undefined && point < 5)
        .map(([value, point]) => ({ value, point: point as Point, score: (5 - (point as Point)) * weightOf(value, context), ties: lowCount(value) }))
        .sort((a, b) => b.score - a.score || b.ties - a.ties);
    for (const { value, point } of scored) {
        const words = valueWords(value);
        if (point <= 2) {
            openings.push({ id: "better:" + valueId(value), label: valueBetter(value), value });
        } else if (point === 3) {
            openings.push({ id: "standout:" + valueId(value), label: "Be known for " + words, value });
        } else if (point === 4 && valueOfProfiles(value, context)) {
            openings.push({ id: "match:" + value, label: "Match them on " + words, value });
        }
    }
    if (kind === "internal" && Object.keys(values).length > 0) {
        openings.push({ id: "internal", label: "Make it easier than doing it themselves" });
    }

    // (A need of a Profile they serve that they leave (K16; C6). One no other competitor of the Segment that answers K16 meets either comes first, below.)
    const left = needsLeft(answers, context.needs ?? []);
    const answering = context.others.filter(other => (other.k16 ?? []).length > 0);
    const leftByAll = new Set(answering.length === 0 ? [] : left.filter(item => answering.every(other => !item.ids.some(id => (other.k16 ?? []).includes(id)))).map(item => "need:" + item.ids[0]));
    for (const item of left) {
        openings.push({ id: "need:" + item.ids[0], label: NEED_OPENING + item.text });
    }

    // Where the Segment's customers are and this competitor is not (K5 answered): a social medium, a community or a kind of event a Profile ticks (C2 to C4)
    // that the competitor's sub-channels do not hold.
    if ((answers.k5 ?? []).length > 0) {
        const theirs = answers["k5-sub"] ?? [];
        for (const [channel, question] of Object.entries(SUBCHANNEL_PROFILE)) {
            for (const sub of COMPETITOR_SUBCHANNELS[channel]) {
                if (context.profiles.some(profile => (profile[question] ?? []).includes(sub.id)) && !theirs.includes(channel + ":" + sub.id)) {
                    openings.push({ id: "reach:" + channel + ":" + sub.id, label: reachWords(channel, sub) });
                }
            }
        }
    }

    const stages = competitorRatings(answers, "k7");
    for (const stage of COMPETITOR_STAGES) {
        const point = stages[stage.id];
        if (point !== undefined && point <= 2) {
            openings.push({ id: "stage:" + stage.id, label: STAGE_OPENINGS[stage.id] ?? "Make " + inSentence(stage.label) + " easier" });
        }
    }
    const reviews = competitorRatings(answers, "k6");
    if (Object.values(reviews).some(point => point !== undefined && point < 4)) {
        openings.push({ id: "unhappy", label: kind === "substitutes" ? "Win over this alternative's unhappy customers" : "Win over their unhappy customers" });
    }
    const growth = Number(answers.k4?.[0]);
    if (growth >= 1 && growth <= 2) {
        openings.push({ id: "losing", label: "Win the customers they are losing" });
    }
    // (K2 NARROWER THAN THE SEGMENT'S REACH (owner, 2026-11-17): the customers beyond the area they sell in.)
    const theirs = REACH_RANK[answers.k2?.[0] ?? ""];
    const ours = REACH_RANK[context.reach ?? ""];
    if (theirs && ours && ours > theirs) {
        openings.push({ id: "wider", label: "Serve the customers beyond their reach" });
    }
    for (const change of COMPETITOR_CHANGES) {
        const point = changes[change.id];
        if (point !== undefined && point >= 4) {
            openings.push({ id: "use:" + change.id, label: "Make the most of changes in " + inSentence(change.label) });
        } else if (point !== undefined && point <= 2) {
            openings.push({ id: "ready:" + change.id, label: "Prepare for changes in " + inSentence(change.label) });
        }
    }
    // A value every Competitor of the Segment is weak on and a Profile rates Essential comes first (owner, 2026-11-06).
    const clear = clearOpenings(context.profiles, [answers, ...context.others]);
    const first = (opening: Opening) => (opening.value !== undefined && clear.includes(opening.value)) || leftByAll.has(opening.id);
    return [...openings.filter(first), ...openings.filter(opening => !first(opening))];
}

/**
 * WHAT THEY OFFER, IN WORDS (the plan "Competitor card: what they offer, described as your Offerings are", 2026-12-24): K1, then the kind (K17) and which (K18),
 * as "Physical product, Home & living, Soft furnishings & bedding"; a service's end in the sentence, "Service, a skill they learn".
 */
export function competitorOfferText(answers: CompetitorAnswers): string {
    const named = (list: readonly SegmentOption[], id: string) => list.find(option => option.id === id)?.label ?? "";
    const offer = named(COMPETITOR_OFFER_OPTIONS, answers.k1?.[0] ?? "");
    const kind = named(competitorKindOptions(answers), answers.k17?.[0] ?? "");
    const which = named(competitorWhichOptions(answers), answers.k18?.[0] ?? "");
    const inSentence = (answers.k1 ?? [])[0] === "Service" && kind ? kind.charAt(0).toLowerCase() + kind.slice(1) : kind;
    return [offer, offer ? inSentence : "", offer && kind ? which : ""].filter(Boolean).join(", ");
}

/**
 * THE BUSINESS PLAN'S COMPETITOR TABLE (owner, 2026-11-17): one row per question answered by at least one competitor of the Segment, one column per competitor
 * (named in the head): what they offer (K1), where they sell (K2), how big they are (K3), whether they are growing (K4), how they reach customers (K5), where
 * they are reviewed (K6, with the stars), the stages they make hard (K7 rated 1 or 2), what they are strong and weak on (K8 rated 4 or 5, and 1 or 2), the
 * changes that help and hurt them (K9 rated 4 or 5, and 1 or 2), and the openings chosen (K10). Each answer as the card settles it for the competitor's type.
 */
export function competitorTable(
    competitors: readonly { name: string; type: string; questions?: CompetitorAnswers }[],
    context: Pick<OpeningContext, "profiles" | "reach" | "needs"> & { currencySymbol?: string; offerings?: readonly CompetitorOffering[] }
): { head: string[]; rows: string[][] } {
    const label = (list: readonly SegmentOption[], id: string) => list.find(option => option.id === id)?.label ?? "";
    const rated = (answers: CompetitorAnswers, id: CompetitorQuestionId, list: readonly SegmentOption[], keep: (point: number) => boolean) =>
        Object.entries(competitorRatings(answers, id)).filter(([, point]) => point !== undefined && keep(point)).map(([option]) => label(list, option)).filter(Boolean).join(", ");
    const cells = competitors.map((competitor, at) => {
        const answers = competitorSettle(competitor.questions ?? {}, competitor.type, context.offerings);
        const others = competitors.filter((_, other) => other !== at).map(other => other.questions ?? {});
        const openings = competitorOpenings(answers, competitor.type, { profiles: context.profiles, others, reach: context.reach, needs: context.needs });
        const growth = answers.k4?.[0];
        return [
            competitorOfferText(answers),
            // (K15: the range they charge, as typed, in the organisation's currency, and what it is per.)
            competitorPriceText(answers, context.currencySymbol ?? ""),
            label(COMPETITOR_REACH_OPTIONS, answers.k2?.[0] ?? ""),
            label(COMPETITOR_SIZE_OPTIONS, answers.k3?.[0] ?? ""),
            // (In words, never "3 of 5": Design 2 s16, "Reading for everyone"; owner, 2026-12-14, the documents compared with real published plans.)
            growth ? (["Declining", "Slightly declining", "Steady", "Slightly growing", "Growing"][Number(growth) - 1] ?? "") : "",
            (answers.k5 ?? []).map(id => label(COMPETITOR_CHANNEL_OPTIONS, id)).filter(Boolean).join(", "),
            Object.entries(competitorRatings(answers, "k6")).filter(([, point]) => point !== undefined)
                .map(([id, point]) => (label(REVIEW_PLATFORMS, id) || competitorOthers(answers, "k6")[Number(id.replace(/^other-/, ""))]?.trim() || "Another platform") + ", " + point + " of 5").join(", "),
            rated(answers, "k7", COMPETITOR_STAGES, point => point <= 2),
            rated(answers, "k8", COMPETITOR_VALUES, point => point >= 4),
            rated(answers, "k8", COMPETITOR_VALUES, point => point <= 2),
            rated(answers, "k9", COMPETITOR_CHANGES, point => point >= 4),
            rated(answers, "k9", COMPETITOR_CHANGES, point => point <= 2),
            (answers.k10 ?? []).map(id => openings.find(opening => opening.id === id)?.label ?? "").filter(Boolean).join(", ")
        ];
    });
    const names = ["What they offer", "What they charge", "Where they sell", "How big they are", "Growing", "How they reach customers", "Where they are reviewed", "Stages they make hard",
        "Strong on", "Weak on", "Changes that help them", "Changes that hurt them", "Your openings"];
    return {
        head: ["", ...competitors.map(competitor => competitor.name.trim() || "Unnamed competitor")],
        rows: names.map((name, row) => [name, ...cells.map(cell => cell[row])]).filter(row => row.slice(1).some(Boolean))
    };
}

/** A value of L1 inside a sentence ("quality and results"). */
export const valueNoun = (value: string): string => VALUE_OPENINGS[value]?.noun ?? inSentence(labelOf(COMPETITOR_VALUES, value));

/** K10's "i" line for each value rated 5: "[name] is hard to beat on [value], so compete elsewhere." */
export function hardToBeat(name: string, answers: CompetitorAnswers, context?: Pick<OpeningContext, "profiles">): string[] {
    const who = name.trim() || "This competitor";
    return Object.entries(listedValues(answers, context))
        .filter(([, point]) => point === 5)
        .map(([value]) => who + " is hard to beat on " + valueNoun(value) + ", so compete elsewhere.");
}

/** K8's ratings of the values of L1. */
function listedValues(answers: CompetitorAnswers, context?: Pick<OpeningContext, "profiles">): Partial<Record<string, Point>> {
    const shown = context ? competitorValueRows(context) : COMPETITOR_VALUES;
    return Object.fromEntries(Object.entries(competitorRatings(answers, "k8")).filter(([value]) => shown.some(option => option.id === value))) as Partial<Record<string, Point>>;
}

/**
 * K10 → K14, THE CROSSWALK (Questions 14; 2026-11-09): which Differentiation an opening argues for. Only an opening that sets the offering apart counts: "Offer ..." / "Be ..." / "Make ..."
 * (`better:`) and "Be known for ..." (`standout:`) by their value, and the stages that are about ease or help. "Match them on ..." keeps level, the status quo's "doing nothing costs"
 * argues for acting at all, and the reach, review, growth and change openings say where or when, not how the offering differs: none of them starts a Differentiation.
 */
const VALUE_DIFFERENTIATION: Readonly<Record<string, string>> = {
    "lower-price": "cost",
    speed: "convenience",
    "ease-and-convenience": "convenience",
    "safety-and-low-risk": "compliance",
    "quality-and-results": "premium",
    "trust-and-reputation": "premium",
    "expert-knowledge": "performance",
    "a-service-made-for-them": "personal",
    "good-support": "personal"
};
const STAGE_DIFFERENTIATION: Readonly<Record<string, string>> = { purchase: "convenience", delivery: "convenience", support: "personal" };

/** The Differentiation (K14's option id) one K10 opening argues for, by the crosswalk; none where it argues for none. */
export function openingDifferentiation(opening: string): string | undefined {
    const [kind, value] = [opening.slice(0, opening.indexOf(":")), opening.slice(opening.indexOf(":") + 1)];
    if (kind === "better" || kind === "standout") {
        return VALUE_DIFFERENTIATION[value];
    }
    return kind === "stage" ? STAGE_DIFFERENTIATION[value] : undefined;
}

/**
 * The Differentiations the K10 ticks across a Segment's competitors argue for, the most ticked first (ties in the order first ticked): what starts the Segment's K14 where it has no
 * answer of its own, and what orders its options.
 */
export function differentiationFromOpenings(competitors: readonly { questions?: Readonly<Record<string, readonly string[]>> }[]): string[] {
    const counts = new Map<string, number>();
    for (const competitor of competitors) {
        for (const opening of competitor.questions?.k10 ?? []) {
            const differentiation = openingDifferentiation(opening);
            if (differentiation) {
                counts.set(differentiation, (counts.get(differentiation) ?? 0) + 1);
            }
        }
    }
    const first = [...counts.keys()];
    return [...first].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || first.indexOf(a) - first.indexOf(b));
}

/**
 * Where each Differentiation the K10 ticks argue for came from (owner, 2026-11-09: K14's options say which competitor each start came from; 2026-11-10: "Link the
 * competitors listed under each Differentiation option to their related field"): the competitors whose ticks argue for it, each with its card's id, in the
 * competitors' order ("Competitor N" for one not named yet).
 */
export function differentiationSourceCards(competitors: readonly { id?: string; name?: string; questions?: Readonly<Record<string, readonly string[]>> }[]): Record<string, { id: string; name: string }[]> {
    const sources: Record<string, { id: string; name: string }[]> = {};
    competitors.forEach((competitor, at) => {
        const name = (competitor.name ?? "").trim() || "Competitor " + (at + 1);
        for (const opening of competitor.questions?.k10 ?? []) {
            const differentiation = openingDifferentiation(opening);
            if (differentiation && !(sources[differentiation] ??= []).some(card => card.name === name)) {
                sources[differentiation].push({ id: competitor.id ?? "", name });
            }
        }
    });
    return sources;
}

/** Names joined as a sentence says them: "A", "A and B", "A, B and C". */
export function namesInSentence(names: readonly string[]): string {
    return names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

/** K10's options shown (owner, 2026-11-05: thirteen options under "3 max" were too many): the first six, in their order (the values by their score first), and any already ticked. */
export function shownOpenings(openings: readonly Opening[], ticked: readonly string[], most = 6): Opening[] {
    return openings.filter((opening, at) => at < most || ticked.includes(opening.id));
}

/** The competitor fields an Offering's matching reads: its kind (K1), the needs it meets (K16), its ratings on what matters most (K8) and its price (K15). */
type MatchedCompetitor = { id?: string; type: string; name?: string; questions?: CompetitorAnswers };
/** The Offering fields the matching reads: its kind (Physical product, Digital product, Service), the needs it meets and what it does well (O4). */
type MatchedOffering = { id: string; category?: string; needsAddressed?: readonly string[]; questions?: Record<string, readonly string[] | undefined> };

/**
 * AN OFFERING'S OWN COMPETITORS, FROM WHAT IS ALREADY ANSWERED (owner, 2026-12-14 07:28 UTC+2: "is it possible to define it automatically, by filtering existed
 * information? ... Without adding any extra question"; Questions 20 s12): of its Segment's competitors that ask K15, those of the same kind (K1 against the
 * Offering's category; no K1, kept) that meet at least one of its needs (K16; while none of the Segment ticks K16, every
 * one). Where the Segment has other Offerings of the same kind, each competitor goes to the Offering it is closest to: a direct competitor of the same kind and
 * the same one of it (K17, K18 against O31 or O34, O32), then the most needs shared, then the most of the Offering's strengths (O4) the competitor is rated on
 * (K8); a tie keeps it with each of them. The kind is a direct competitor's only: an indirect competitor or a substitute is matched by its needs.
 */
export function offeringCompetitors<C extends MatchedCompetitor>(competitors: readonly C[], offerings: readonly MatchedOffering[], offeringId: string): { competitors: C[]; byNeeds: boolean } {
    const offering = offerings.find(entry => entry.id === offeringId);
    if (!offering) {
        return { competitors: [], byNeeds: false };
    }
    // (THE KIND IS A DIRECT COMPETITOR'S ONLY (the plan "Competitor card: what they offer, described as your Offerings are", 2026-12-24): an indirect competitor
    // or a substitute sells another kind of offering for the same need, by the card's own definitions (Questions 14, The Type), so it is matched by the needs it
    // meets and, in the range, by the same Per; never dropped for its kind.)
    const direct = (competitor: C) => competitor.type === "" || competitor.type === "direct";
    const kindFits = (competitor: C, of: MatchedOffering) => {
        const kinds = competitor.questions?.k1 ?? [];
        const own = of.category ?? "";
        return !direct(competitor) || kinds.length === 0 || own === "" || kinds.includes(own);
    };
    // (K17 and K18 against the Offering's O31 or O34 and O32: a direct competitor of the same kind, and the same one of it, is closer; unanswered, as before.)
    const sameKind = (competitor: C, of: MatchedOffering) => {
        if (!direct(competitor)) {
            return 0;
        }
        const kind = (competitor.questions?.k17 ?? [])[0];
        const own = (of.questions?.o31 ?? of.questions?.o34 ?? [])[0];
        if (!kind || !own || kind !== own) {
            return 0;
        }
        const which = (competitor.questions?.k18 ?? [])[0];
        return which && which === (of.questions?.o32 ?? [])[0] ? 2 : 1;
    };
    // (THE OFFERING K19 NAMES (the plan "Competitor card: questions, options & limits per type", P4): a competitor that names one of the Segment's Offerings is
    // counted with that Offering alone, whatever its kind.)
    const named = (competitor: C) => {
        const id = (competitor.questions?.k19 ?? [])[0];
        return id && offerings.some(entry => entry.id === id) ? id : "";
    };
    const priced = competitors.filter(competitor => competitorAsks(competitor.type, "k15"));
    const ticking = priced.some(competitor => (competitor.questions?.k16 ?? []).length > 0);
    const shared = (competitor: C, of: MatchedOffering) => (competitor.questions?.k16 ?? []).filter(id => (of.needsAddressed ?? []).includes(id)).length;
    const rated = (competitor: C, of: MatchedOffering) => {
        const criteria = new Set((competitor.questions?.["k8-rating"] ?? []).map(entry => entry.split(":")[0]));
        return (of.questions?.o4 ?? []).filter(id => criteria.has(id)).length;
    };
    const byNeeds = ticking && (offering.needsAddressed ?? []).length > 0;
    const fits = (competitor: C, of: MatchedOffering) => kindFits(competitor, of) && (!byNeeds || shared(competitor, of) > 0);
    const closeness = (competitor: C, of: MatchedOffering) => [sameKind(competitor, of), byNeeds ? shared(competitor, of) : 0, rated(competitor, of)];
    const kept = priced.filter(competitor => {
        if (named(competitor)) {
            return named(competitor) === offering.id;
        }
        if (!fits(competitor, offering)) {
            return false;
        }
        const mine = closeness(competitor, offering);
        // (Kept unless another Offering of the Segment is closer to it.)
        return !offerings.some(other => other.id !== offering.id && fits(competitor, other) && (() => {
            const theirs = closeness(competitor, other);
            const at = theirs.findIndex((value, position) => value !== mine[position]);
            return at !== -1 && theirs[at] > mine[at];
        })());
    });
    return { competitors: kept, byNeeds };
}

/**
 * WHERE AN OFFERING'S PRICE STANDS IN ITS MARKET, from its strengths (O4) against how its competitors are rated on them (K8, 1 Weak to 5 Strong), as the customer
 * value map reads it ("you get what you pay for": McKinsey, Setting value, not price): an Offering that sets itself apart on a lower price stands in the lower
 * part; one strong where its competitors rate under the scale's middle (3) stands in the upper part, the criteria named; else the middle.
 */
export function marketPosition(competitors: readonly MatchedCompetitor[], strengths: readonly string[]): { position: "lower" | "middle" | "upper"; criteria: string[] } {
    if (strengths.includes("lower-price")) {
        return { position: "lower", criteria: ["lower-price"] };
    }
    const ahead = strengths.filter(id => {
        const ratings = competitors.flatMap(competitor => (competitor.questions?.["k8-rating"] ?? [])
            .filter(entry => entry.split(":")[0] === id)
            .map(entry => Number.parseFloat(entry.split(":")[1] ?? ""))
            .filter(value => Number.isFinite(value)));
        return ratings.length > 0 && ratings.reduce((sum, value) => sum + value, 0) / ratings.length < 3;
    });
    return ahead.length > 0 ? { position: "upper", criteria: ahead } : { position: "middle", criteria: [] };
}

