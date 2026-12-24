import { schemeKeyOf } from "../ActivityClassification.ts";
import { kindsFromCode, physicalFromCodes, roleFromCodes } from "../legal/OfferingActivities.ts";
import { CHANNEL_FEE_DATA, providerOffered } from "../channels/ChannelFeeData.ts";

/*
    THE MARKETPLACES A SEGMENT IS OFFERED (K1, the plan "Segment card & Business System unlock", section 2; owner's go 2026-12-23 20:37 UTC+2, "Build it").
    One list, read by the Segment's "Which marketplaces do your customers shop on?" (Box 4, 7a), its "On a marketplace" option (Box 4, 7), the
    Customer Engagement subchannels it makes (JourneySuggestions.ts) and the fee rows (ChannelFeeData.ts). A marketplace is a platform where third-party sellers
    sell, the buyer chooses on the platform, and the terms, the payment and the order happen there (HMRC, "Online marketplaces"; DST18100; owner's pick
    2026-12-23 20:35 UTC+2). The rules, each from the plan's section 2:
    1. Who buys (Positioning frame): a business Segment keeps only those that sell to businesses; a people Segment all but Faire.
    2. The activity codes: each kind the codes name (goods, digital, classes, services) keeps its general marketplaces, and each trade its own; a code that names
       no kind leaves every marketplace; nothing left, the list holds Other alone and "On a marketplace" is not offered.
    3. Positioning's purposes keep the marketplaces made for them; none answered, all stay.
    4. Customers anywhere online or in several countries: no booking site for local, in-person work.
    5. Goods codes all retail: no makers' marketplaces (second-hand retail keeps Etsy, for vintage).
    6. Wolf & Badger only where the codes' goods fall in its categories, or the codes name none.
    7. A Segment of 65 and over only: no TikTok Shop.
    Then the order (trade-named first; gifting, premium, cost, impulse; the GB demographics of OPSS 2025) and the groups, each under a heading where more than one
    kind is present.
*/

type Kind = "physical" | "digital" | "classes" | "service";
type Family = "sic" | "naics" | "anzsic";
type Prefixes = Partial<Record<Family, readonly string[]>>;

/** The groups the list is shown in, each with its heading and the kind of Offering it serves. */
type MarketplaceGroup = "products" | "downloads" | "classes" | "courses" | "services";
const GROUP_HEADINGS: Readonly<Record<MarketplaceGroup, string>> = {
    products: "Products",
    downloads: "Downloads & digital products",
    classes: "Classes & workshops",
    courses: "Online courses",
    services: "Hired work & services"
};
const GROUP_ORDER: readonly MarketplaceGroup[] = ["products", "downloads", "classes", "courses", "services"];

/** Positioning's purposes (PURPOSE_IDS) the marketplaces are made for (Rule 3). */
const TO_ENJOY = ["entertainment", "social", "creation", "learning"];
const FOR_OWN_WORK = ["creation", "productivity", "growth", "compliance"];

export interface Marketplace {
    id: string;
    label: string;
    /** Its name in the Channel Fee data and on Customer Engagement (the Marketplace subchannel). */
    provider: string;
    group: MarketplaceGroup;
    /** Where it sells (ISO codes); not given, all six countries. The fee data's "not available" rows hide it too (providerOffered). */
    countries?: readonly string[];
    /** The kinds of the codes whose general marketplace it is (Rule 2). */
    kinds?: readonly Kind[];
    /** The trades it serves, by code prefix (Rule 2): kept for those codes whatever their kind. */
    trades?: Prefixes;
    /** Kept for a business Segment (Rule 1); "only", a business Segment's alone (Faire); "institution", a business Segment's only for an institution buyer (MyTutor). */
    business?: boolean | "only" | "institution";
    /** The purposes it is made for (Rule 3); not given, every purpose. */
    purposes?: readonly string[];
    /** Booked for local, in-person work (Rule 4). */
    inPerson?: boolean;
    /**
     * WHAT CUSTOMERS BOOK THERE (the Offering's O39, "How do they book it?"; owner's go 2026-12-24 14:12 UTC+2): the end results (O34) of a Service it takes
     * bookings for. Not given, nothing is booked there: a product, a download, a course to watch, hired work ordered as a project.
     */
    books?: readonly ("skill" | "experience" | "task")[];
    /** For makers and designers: not for retail-only codes (Rule 5). */
    makers?: boolean;
    /** Its own marketplace sells files and subscriptions (OfferingQuestions' MARKETPLACE_TERMS): what the Offering card asks follows. */
    terms: { subscribe: boolean; files: boolean };
    /** Its words on Customer Engagement's subchannel list. */
    description: string;
    /** No longer offered (not a marketplace, owner 2026-12-23 20:35 UTC+2): a saved tick still reads. */
    retired?: boolean;
}

const DESIGN: Prefixes = { sic: ["741"], naics: ["5414"], anzsic: ["6924"] };
const MUSIC: Prefixes = { sic: ["592"], naics: ["51223", "51224", "51225"], anzsic: ["5521", "5522"] };
const FILM: Prefixes = { sic: ["5911"], naics: ["51211"], anzsic: ["5511"] };
const BOOKS: Prefixes = { sic: ["5811"], naics: ["513130"], anzsic: ["5413"] };
const WRITING: Prefixes = { sic: ["5814", "9003"], naics: ["711510"], anzsic: ["9002"] };
const SOFTWARE: Prefixes = { sic: ["582", "6201"], naics: ["5132", "541511"], anzsic: ["542", "7000"] };
const COURSES: Prefixes = { sic: ["8559"], naics: ["61169"], anzsic: ["8219"] };
const PROFESSIONAL: Prefixes = { sic: ["59", "62", "63", "69", "70", "71", "72", "73", "74", "82"], naics: ["512", "518", "519", "541", "561"], anzsic: ["55", "57", "59", "69", "70", "72"] };
const TRADES: Prefixes = { sic: ["43", "81", "95"], naics: ["238", "5617", "811"], anzsic: ["32", "73", "94"] };
const HAIR_BEAUTY: Prefixes = { sic: ["9602"], naics: ["81211"], anzsic: ["9511"] };
const PET_CARE: Prefixes = { sic: ["9609"], naics: ["81291"], anzsic: ["9539"] };
const EXPERIENCES: Prefixes = { sic: ["93", "5621", "742"], naics: ["713", "54192", "5615"], anzsic: ["91", "6991", "7220"] };
const join = (...lists: Prefixes[]): Prefixes => ({
    sic: lists.flatMap(list => list.sic ?? []), naics: lists.flatMap(list => list.naics ?? []), anzsic: lists.flatMap(list => list.anzsic ?? [])
});

const GOODS: readonly Kind[] = ["physical"];
const ONE_OFF = { subscribe: false, files: false };

/** The list, in the order each group shows it before the order rules (Questions 12, Box 4, 7a). */
export const MARKETPLACES: readonly Marketplace[] = [
    // Products: the makers' first, then the curated, then any new goods, then new and used.
    { id: "etsy", label: "Etsy", provider: "Etsy", group: "products", kinds: GOODS, trades: DESIGN, makers: true, terms: { subscribe: false, files: true },
        description: "A marketplace for creative, handmade, personalised and physical products." },
    { id: "folksy", label: "Folksy", provider: "Folksy", group: "products", countries: ["GB"], kinds: GOODS, makers: true, terms: ONE_OFF,
        description: "A UK marketplace for handmade goods and craft supplies." },
    { id: "noths", label: "Not On The High Street", provider: "Not On The High Street", group: "products", countries: ["GB"], kinds: GOODS, terms: ONE_OFF,
        description: "A UK marketplace for independent makers' gifts and homeware." },
    { id: "wolfbadger", label: "Wolf & Badger", provider: "Wolf & Badger", group: "products", kinds: GOODS, terms: ONE_OFF,
        description: "A marketplace for independent fashion, jewellery, homeware and beauty brands." },
    { id: "amazon", label: "Amazon", provider: "Amazon", group: "products", kinds: GOODS, business: true, terms: { subscribe: true, files: false },
        description: "A large marketplace for physical and digital products." },
    { id: "ebay", label: "eBay", provider: "eBay", group: "products", kinds: GOODS, terms: ONE_OFF,
        description: "A marketplace for new and second-hand goods, sold at a fixed price or by auction." },
    { id: "onbuy", label: "OnBuy", provider: "OnBuy", group: "products", countries: ["GB"], kinds: GOODS, terms: ONE_OFF,
        description: "A UK marketplace for new goods of every kind." },
    { id: "trademe", label: "Trade Me", provider: "Trade Me", group: "products", countries: ["NZ"], kinds: GOODS, terms: ONE_OFF,
        description: "New Zealand's marketplace for new and used goods." },
    { id: "tiktok", label: "TikTok Shop", provider: "TikTok Shop", group: "products", countries: ["GB", "IE", "US"], kinds: GOODS, terms: ONE_OFF,
        description: "A shop inside TikTok, where buyers order from videos and live streams." },
    { id: "faire", label: "Faire", provider: "Faire", group: "products", countries: ["GB", "IE", "US", "CA", "AU"], kinds: GOODS, business: "only", terms: ONE_OFF,
        description: "A wholesale marketplace where independent shops order from brands." },

    // Downloads & digital products: the trade-named first, Gumroad for any download.
    { id: "bandcamp", label: "Bandcamp", provider: "Bandcamp", group: "downloads", trades: MUSIC, purposes: TO_ENJOY, terms: { subscribe: true, files: true },
        description: "A marketplace where artists sell music and merchandise directly to fans." },
    { id: "cgtrader", label: "CGTrader", provider: "CGTrader", group: "downloads", trades: DESIGN, business: true, purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A marketplace for 3D models." },
    { id: "envato", label: "Envato", provider: "Envato", group: "downloads", trades: join(DESIGN, MUSIC, FILM), purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A marketplace for templates, graphics, music and video for others' projects." },
    { id: "creativemarket", label: "Creative Market", provider: "Creative Market", group: "downloads", trades: DESIGN, purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A marketplace for fonts, graphics and templates." },
    { id: "redbubble", label: "Redbubble", provider: "Redbubble", group: "downloads", trades: DESIGN, terms: ONE_OFF,
        description: "A marketplace that prints an artist's designs on products to order." },
    { id: "kdp", label: "Amazon KDP", provider: "Amazon KDP", group: "downloads", trades: join(BOOKS, WRITING), terms: { subscribe: false, files: true },
        description: "Amazon's Kindle Direct Publishing, for ebooks and print-on-demand books." },
    { id: "applebooks", label: "Apple Books", provider: "Apple Books", group: "downloads", trades: BOOKS, purposes: TO_ENJOY, terms: { subscribe: false, files: true },
        description: "Apple's store for ebooks and audiobooks." },
    { id: "kobo", label: "Kobo", provider: "Kobo", group: "downloads", trades: BOOKS, purposes: TO_ENJOY, terms: { subscribe: false, files: true },
        description: "Kobo's store for ebooks and audiobooks." },
    { id: "leanpub", label: "Leanpub", provider: "Leanpub", group: "downloads", trades: BOOKS, terms: { subscribe: false, files: true },
        description: "A platform for publishing and selling ebooks and courses." },
    { id: "steam", label: "Steam", provider: "Steam", group: "downloads", trades: SOFTWARE, purposes: TO_ENJOY, terms: { subscribe: false, files: true },
        description: "A store for PC games and software." },
    { id: "itch", label: "itch.io", provider: "itch.io", group: "downloads", trades: SOFTWARE, purposes: TO_ENJOY, terms: { subscribe: false, files: true },
        description: "A marketplace for independent games and creative software." },
    { id: "apple", label: "Apple App Store", provider: "Apple App Store", group: "downloads", trades: SOFTWARE, business: true, terms: { subscribe: true, files: true },
        description: "Apple's store for iPhone and iPad apps." },
    { id: "googleplay", label: "Google Play", provider: "Google Play", group: "downloads", trades: SOFTWARE, business: true, terms: { subscribe: true, files: true },
        description: "Google's store for Android apps." },
    { id: "gumroad", label: "Gumroad", provider: "Gumroad", group: "downloads", kinds: ["digital"], terms: { subscribe: true, files: true },
        description: "A platform for digital products, memberships and creator offerings." },

    // Classes & workshops: tuition first, then classes, events and experiences.
    { id: "mytutor", label: "MyTutor", provider: "MyTutor", group: "classes", countries: ["GB"], trades: COURSES, business: "institution", purposes: ["learning"], books: ["skill"], terms: ONE_OFF,
        description: "A UK marketplace for online tutoring with school pupils." },
    { id: "preply", label: "Preply", provider: "Preply", group: "classes", trades: COURSES, purposes: ["learning"], books: ["skill"], terms: ONE_OFF,
        description: "A marketplace for one-to-one online lessons with tutors." },
    { id: "classbento", label: "ClassBento", provider: "ClassBento", group: "classes", countries: ["AU", "GB", "US"], kinds: ["classes"], business: true, books: ["skill", "experience"], terms: ONE_OFF,
        description: "A marketplace for workshops and classes, in person and online." },
    { id: "eventbrite", label: "Eventbrite", provider: "Eventbrite", group: "classes", kinds: ["classes"], purposes: TO_ENJOY, books: ["skill", "experience"], terms: ONE_OFF,
        description: "A marketplace for event tickets, from workshops to festivals." },
    { id: "airbnb", label: "Airbnb Services & Experiences", provider: "Airbnb Services & Experiences", group: "classes", kinds: ["classes"], trades: EXPERIENCES,
        purposes: TO_ENJOY, inPerson: true, books: ["skill", "experience"], terms: ONE_OFF,
        description: "Airbnb's marketplace for local experiences and services, booked city by city." },

    // Online courses.
    { id: "udemy", label: "Udemy", provider: "Udemy", group: "courses", kinds: ["classes"], trades: COURSES, business: true, purposes: ["learning", "productivity", "growth"], terms: ONE_OFF,
        description: "A marketplace for video courses, for people and for businesses' staff." },
    { id: "skillshare", label: "Skillshare", provider: "Skillshare", group: "courses", kinds: ["classes"], trades: COURSES, purposes: ["learning", "creation"], terms: { subscribe: true, files: false },
        description: "A members' library of short creative classes." },
    { id: "domestika", label: "Domestika", provider: "Domestika", group: "courses", trades: COURSES, purposes: ["learning", "creation"], terms: ONE_OFF,
        description: "A marketplace for creative courses made with its teachers." },
    { id: "tes", label: "Tes", provider: "Tes", group: "courses", countries: ["GB", "IE"], trades: COURSES, purposes: ["learning"], terms: { subscribe: false, files: true },
        description: "A marketplace for teaching resources, by teachers for teachers." },
    { id: "tpt", label: "Teachers Pay Teachers", provider: "Teachers Pay Teachers", group: "courses", countries: ["US", "CA", "AU", "NZ"], trades: COURSES, purposes: ["learning"],
        terms: { subscribe: false, files: true }, description: "A marketplace for teaching resources, by teachers for teachers." },

    // Hired work & services: each trade its own, none for every service.
    { id: "fiverr", label: "Fiverr", provider: "Fiverr", group: "services", trades: PROFESSIONAL, business: true, purposes: FOR_OWN_WORK, terms: { subscribe: true, files: true },
        description: "A marketplace for freelance and creative services." },
    { id: "upwork", label: "Upwork", provider: "Upwork", group: "services", trades: PROFESSIONAL, business: true, purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A freelance marketplace for professional services." },
    { id: "peopleperhour", label: "PeoplePerHour", provider: "PeoplePerHour", group: "services", countries: ["GB"], trades: PROFESSIONAL, purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A UK marketplace for freelance work, by the hour or the project." },
    { id: "freelancer", label: "Freelancer.com", provider: "Freelancer.com", group: "services", trades: PROFESSIONAL, purposes: FOR_OWN_WORK, terms: { subscribe: false, files: true },
        description: "A marketplace where clients post projects and freelancers bid." },
    { id: "airtasker", label: "Airtasker", provider: "Airtasker", group: "services", countries: ["AU", "NZ", "GB", "IE", "US"], trades: TRADES, business: true, inPerson: true, books: ["task"], terms: ONE_OFF,
        description: "A marketplace for local tasks: cleaning, repairs, removals and odd jobs." },
    { id: "taskrabbit", label: "TaskRabbit", provider: "TaskRabbit", group: "services", countries: ["GB", "US", "CA"], trades: TRADES, inPerson: true, books: ["task"], terms: ONE_OFF,
        description: "A marketplace for help at home: handyman jobs, assembly and moving." },
    { id: "treatwell", label: "Treatwell", provider: "Treatwell", group: "services", countries: ["GB", "IE"], trades: HAIR_BEAUTY, inPerson: true, books: ["experience"], terms: ONE_OFF,
        description: "A booking marketplace for hair, beauty and wellbeing appointments." },
    { id: "fresha", label: "Fresha", provider: "Fresha", group: "services", trades: HAIR_BEAUTY, inPerson: true, books: ["experience"], terms: ONE_OFF,
        description: "A booking marketplace for salons, barbers and spas." },
    { id: "madpaws", label: "Mad Paws", provider: "Mad Paws", group: "services", countries: ["AU"], trades: PET_CARE, inPerson: true, books: ["task"], terms: ONE_OFF,
        description: "An Australian marketplace for pet sitting, dog walking and pet care." },
    { id: "rover", label: "Rover", provider: "Rover", group: "services", countries: ["GB", "IE", "US", "CA"], trades: PET_CARE, inPerson: true, books: ["task"], terms: ONE_OFF,
        description: "A marketplace for pet sitting and dog walking." },
    { id: "pawshake", label: "Pawshake", provider: "Pawshake", group: "services", countries: ["AU", "NZ", "GB"], trades: PET_CARE, inPerson: true, books: ["task"], terms: ONE_OFF,
        description: "A marketplace for pet sitting and dog walking." },

    // (Not marketplaces (owner, 2026-12-23 20:35 UTC+2): the seller's own page, the buyer does not choose among sellers there. A saved tick still reads.)
    { id: "vimeo", label: "Vimeo On Demand", provider: "Vimeo On Demand", group: "downloads", retired: true, terms: { subscribe: true, files: true },
        description: "A platform for selling or renting films and video series." },
    { id: "substack", label: "Substack", provider: "Substack", group: "downloads", retired: true, terms: { subscribe: true, files: true },
        description: "A platform for paid newsletters and subscriptions." }
];


/** The app stores (household income orders them, appStoresByIncome). */
export const APP_STORES: readonly string[] = ["apple", "googleplay"];

/** Wolf & Badger's categories, as the Physical kinds and Which? (OfferingQuestions' PHYSICAL_KIND) name them (Rule 6). */
const WOLF_BADGER_KINDS = ["clothing", "jewellery", "home", "beauty", "pets", "art:cards"];

/** Second-hand retail (47.79, 459510): Etsy keeps it, for vintage (Rule 5). */
const SECOND_HAND: Prefixes = { sic: ["4779"], naics: ["459510"], anzsic: ["4279"] };

const familyOf = (country: string): Family => {
    const scheme = schemeKeyOf(country);
    return scheme === "us" || scheme === "ca" ? "naics" : scheme === "au" || scheme === "nz" ? "anzsic" : "sic";
};
const digits = (code: string) => code.replace(/\D/g, "");
const matches = (prefixes: Prefixes | undefined, family: Family, code: string) => (prefixes?.[family] ?? []).some(prefix => digits(code).startsWith(prefix));

/** What the marketplaces follow: the Organisation's country and codes, Positioning, and the Segment's own answers. */
interface MarketplaceContext {
    country?: string;
    codes?: readonly string[];
    purposes?: readonly string[];
    frame: "people" | "business" | "open";
    relations: readonly string[];
    answers: Readonly<Record<string, readonly string[] | undefined>>;
    /** A competitor's main offer (Questions 14, K1: physical, digital or service): its groups come first (the Competitor drop-downs plan, owner's go 2026-12-24 17:18 UTC+2). */
    offer?: "physical" | "digital" | "service";
    /** What kind it is (Questions 14, K17, with K18 as "kind:which"): its own groups come before the main offer's (the plan "Competitor card: what they offer", 2026-12-24). */
    kind?: string;
}

/** The groups that sell each kind a competitor's K17 (and K18) names, in order: an order only. */
const KIND_GROUPS: Readonly<Record<string, readonly MarketplaceGroup[]>> = {
    skill: ["classes", "courses"], experience: ["classes", "services"], task: ["services"], work: ["services"], advice: ["services"], "read:course": ["courses"],
    software: ["downloads"]
};

/** The groups that sell each kind of main offer, in order (a competitor's K1): an order only, the other groups follow. */
const OFFER_GROUPS: Readonly<Record<"physical" | "digital" | "service", readonly MarketplaceGroup[]>> = {
    physical: ["products"],
    digital: ["downloads", "courses"],
    service: ["classes", "services"]
};

/** The marketplaces offered before K1 (Questions 12, Box 4, 7a, 2026-12-22): offered as before, their fee rows checked or not. */
const BEFORE_K1: readonly string[] = ["etsy", "amazon", "ebay", "noths", "folksy", "gumroad", "fiverr", "upwork", "treatwell", "classbento", "airtasker", "madpaws", "mytutor",
    "bandcamp", "leanpub", "steam", "cgtrader", "apple", "googleplay"];

/**
 * NO NEW MARKETPLACE WITHOUT ITS FEE (the plan's 2.8, K1d: "No new marketplace is offered until its fee row is in, or it would cost nothing in the forecast"):
 * a marketplace K1 added is offered only in a country where its fee row is checked on its own pages.
 */
function feeChecked(entry: Marketplace, country: string): boolean {
    return BEFORE_K1.includes(entry.id) || CHANNEL_FEE_DATA.some(row => row.provider === entry.provider && row.country === country && row.status === "checked");
}

/** Whether a marketplace waits for its fee in every country: not offered anywhere, and not yet a subchannel or an option. */
export function awaitingFee(entry: Marketplace): boolean {
    return !BEFORE_K1.includes(entry.id) && !CHANNEL_FEE_DATA.some(row => row.provider === entry.provider && row.status === "checked");
}

/** Where a marketplace sells: its own countries and the fee data's; a new one only where its fee is checked. */
function sellsIn(entry: Marketplace, country: string | undefined): boolean {
    return !country ? !awaitingFee(entry)
        : (!entry.countries || entry.countries.includes(country)) && providerOffered(entry.provider, country) && feeChecked(entry, country);
}

/** Whether Rule 2 keeps a marketplace for the codes, and whether by its trade (a trade-named marketplace goes first). */
function byCodes(entry: Marketplace, country: string, codes: readonly string[]): { kept: boolean; trade: boolean } {
    const family = familyOf(country);
    const trade = codes.some(code => matches(entry.trades, family, code));
    if (codes.length === 0 || codes.some(code => kindsFromCode(country, code).length === 0)) {
        return { kept: true, trade };
    }
    const kinds = new Set(codes.flatMap(code => kindsFromCode(country, code)));
    return { kept: trade || (entry.kinds ?? []).some(kind => kinds.has(kind)), trade };
}

/** The marketplaces a Segment is offered, in order, each with the heading of the group it opens (where more than one group is shown); Other is the question's. */
export function marketplacesFor(context: MarketplaceContext): { entry: Marketplace; heading?: string }[] {
    const country = context.country ?? "";
    const codes = context.codes ?? [];
    const family = familyOf(country);
    const answers = context.answers;
    const has = (id: string, option: string) => (answers[id] ?? []).includes(option);
    const business = context.frame === "business";
    const purposes = context.purposes ?? [];
    const far = has("reach", "online") || has("reach", "countries");
    const age = (answers.age ?? [])[0];
    const seniorsOnly = age === "active" || age === "dependent";

    // (Rule 5: the codes' goods, each making or reselling.)
    const goodsCodes = codes.filter(code => kindsFromCode(country, code).includes("physical"));
    const retailOnly = goodsCodes.length > 0 && goodsCodes.every(code => roleFromCodes(country, [code]).first.join() === "resell");
    const secondHand = goodsCodes.some(code => matches(SECOND_HAND, family, code));
    // (Rule 6: the goods kinds the codes name.)
    const goodsKinds = codes.length > 0 ? physicalFromCodes(country, codes).first : [];
    const wolfBadgerFits = goodsKinds.length === 0 || goodsKinds.some(kind => WOLF_BADGER_KINDS.includes(kind) || WOLF_BADGER_KINDS.includes(kind.split(":")[0]));

    const kept = MARKETPLACES.flatMap(entry => {
        if (entry.retired || !sellsIn(entry, context.country)) {
            return [];
        }
        // Rule 1.
        if (business ? !(entry.business === true || entry.business === "only" || (entry.business === "institution" && context.relations.includes("rel:institution")))
            : entry.business === "only") {
            return [];
        }
        // Rule 2.
        const codesSay = byCodes(entry, country, codes);
        if (!codesSay.kept) {
            return [];
        }
        // Rule 3.
        if (entry.purposes && purposes.length > 0 && !entry.purposes.some(purpose => purposes.includes(purpose))) {
            return [];
        }
        // Rule 4.
        if (entry.inPerson && far) {
            return [];
        }
        // Rule 5.
        if (entry.makers && retailOnly && !(entry.id === "etsy" && secondHand)) {
            return [];
        }
        // Rule 6.
        if (entry.id === "wolfbadger" && !wolfBadgerFits) {
            return [];
        }
        // Rule 7.
        if (entry.id === "tiktok" && seniorsOnly) {
            return [];
        }
        return [{ entry, trade: codesSay.trade }];
    });

    // THE ORDER of the products. Each answer that speaks names marketplaces to put first: Positioning's Gifting purpose, the Segment's Status & Premium or
    // Cost-driven differentiation, its seasonal trigger, and boredom or impulse. Those named by more answers come first; between equals, the GB demographics
    // (OPSS, May 2025: young or mostly women, Etsy and TikTok Shop; 50 and over or mostly men, eBay and Amazon), then the order of the answer that weighs most
    // (purpose, differentiation, trigger, path). Where no answer speaks, the demographics alone put theirs first.
    const gender = Number((answers.gender ?? [])[0] ?? 0);
    const spoken: readonly (readonly string[])[] = [
        purposes.includes("gifting") ? ["noths", "etsy", "wolfbadger"] : [],
        has("differentiation", "premium") ? ["wolfbadger", "noths"] : [],
        has("differentiation", "cost") ? ["amazon", "ebay", "onbuy"] : [],
        has("trigger", "seasonal") ? ["noths", "etsy", "wolfbadger"] : [],
        has("trigger", "boredom") || has("path", "impulse") ? ["tiktok", "amazon"] : []
    ];
    const people = age === "young" || gender >= 4 ? ["etsy", "tiktok"]
        : ["mature", "active", "dependent"].includes(age ?? "") || (gender >= 1 && gender <= 2) ? ["ebay", "amazon"] : [];
    const anySpoken = spoken.some(list => list.length > 0);
    const votes = (id: string) => spoken.filter(list => list.includes(id)).length;
    const demographic = (id: string) => (anySpoken ? votes(id) > 0 : true) && people.includes(id) ? people.indexOf(id) : people.length;
    const productOrder = (a: string, b: string): number => {
        const byVotes = votes(b) - votes(a);
        if (byVotes !== 0) {
            return byVotes;
        }
        const byPeople = demographic(a) - demographic(b);
        if (byPeople !== 0) {
            return byPeople;
        }
        for (const list of spoken) {
            const at = (id: string) => list.includes(id) ? list.indexOf(id) : list.length;
            if (at(a) !== at(b)) {
                return at(a) - at(b);
            }
        }
        return 0;
    };
    // (The app stores by household income: 4 or 5, Apple first; 1 or 2, Google Play first.)
    const income = (answers.income ?? [])[0];
    const stores = income === "1" || income === "2" ? ["googleplay", "apple"] : ["apple", "googleplay"];
    const storeOrder = (a: string, b: string) => APP_STORES.includes(a) && APP_STORES.includes(b) ? stores.indexOf(a) - stores.indexOf(b) : 0;

    // THE GROUPS: the kind the codes name first comes first; within a group, the trade-named marketplaces before the general ones.
    const kinds = [...new Set(codes.flatMap(code => kindsFromCode(country, code)))];
    const kindOf: Readonly<Record<MarketplaceGroup, Kind>> = { products: "physical", downloads: "digital", classes: "classes", courses: kinds.includes("classes") ? "classes" : "digital", services: "service" };
    // (A competitor's main offer (K1) puts its groups before the codes' order.)
    const kindGroups = context.kind ? KIND_GROUPS[context.kind] ?? KIND_GROUPS[context.kind.split(":")[0]] ?? [] : [];
    const offerGroups = [...kindGroups, ...(context.offer ? OFFER_GROUPS[context.offer] : []).filter(group => !kindGroups.includes(group))];
    const groupRank = (group: MarketplaceGroup) => {
        const at = kinds.indexOf(kindOf[group]);
        const byOffer = offerGroups.includes(group) ? offerGroups.indexOf(group) : offerGroups.length;
        return byOffer * 1000 + (at === -1 ? kinds.length : at) * GROUP_ORDER.length + GROUP_ORDER.indexOf(group);
    };
    // (Etsy sells designers' downloads too: with no goods code, it stands with the downloads.)
    const groupOf = (entry: Marketplace): MarketplaceGroup => entry.id === "etsy" && codes.length > 0 && goodsCodes.length === 0 ? "downloads" : entry.group;
    const groups = [...new Set(kept.map(item => groupOf(item.entry)))].sort((a, b) => groupRank(a) - groupRank(b));
    const headed = groups.length > 1;
    return groups.flatMap(group => kept.filter(item => groupOf(item.entry) === group)
        .map((item, at) => ({ ...item, at }))
        .sort((a, b) => Number(b.trade) - Number(a.trade) || productOrder(a.entry.id, b.entry.id) || storeOrder(a.entry.id, b.entry.id) || a.at - b.at)
        .map((item, at) => at === 0 && headed ? { entry: item.entry, heading: GROUP_HEADINGS[group] } : { entry: item.entry }));
}

/**
 * The words of "On a marketplace" (K1b): "or app store" where an app store is kept; undefined where none is kept. The examples are named in the question's "i",
 * not in the option (owner, 2026-12-24 14:21 UTC+2: "On a marketplace (no need to place such as..., place it in the i)"; Interface 9: an option says its few words,
 * the example goes in the "i").
 */
export function marketplaceSettingLabel(kept: readonly Marketplace[]): string | undefined {
    if (kept.length === 0) {
        return undefined;
    }
    return kept.some(entry => APP_STORES.includes(entry.id)) ? "On a marketplace or app store" : "On a marketplace";
}
