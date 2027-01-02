/**
 * THE OFFERING'S QUESTIONS (Questions 16; the plan "Offering cards: Physical, Digital and Service", owner's go 2026-12-22 05:26 UTC: "Build the plan for now"): each
 * Type asks its own questions, in the boxes of the card, with options that follow the answers before them; an answer the card can work out from earlier ones is kept
 * without being shown and still feeds the app (owner, 2026-12-21 22:48 UTC+2). The Value Proposition's draft and open items (Questions 15) read them too.
 * Answers are kept on the Offering under `questions`, question id to the option ids chosen, as the Profile's and the Competitor's are.
 */
import { MARKETPLACES } from "./Marketplaces.ts";
import type { SegmentOption } from "./SegmentQuestions.ts";
import { END, KIND, PHYSICAL_KIND, PHYSICAL_WHICH, WHICH } from "./OfferingKinds.ts";
export { offeringTypeRead } from "../businessFoundation/offeringTypes.ts";
import { COMPETITOR_VALUES, clearOpenings, valueInSentence } from "./CompetitorQuestions.ts";
import { PROFILE_QUESTIONS, profileRatings } from "./ProfileQuestions.ts";
import type { BusinessCustomerSegmentValue, BusinessOfferingValue } from "../answers/AnswerBusinessFoundation.ts";
import { businessSegmentFunctionalItems } from "../answers/AnswerBusinessFoundation.ts";
import { digitalFromCodes, digitalNarrowed, physicalFromCodes, physicalNarrowFromCode, roleFromCodes, serviceEndsNarrowed, serviceFromCodes, whatFromCodes } from "../legal/OfferingActivities.ts";
import { SAFETY_KINDS, safetyLineText, type SafetyKind, type SafetyLine } from "../legal/ProductSafety.ts";
import { yearPeriods } from "../legal/YearPeriods.ts";

export type OfferingAnswers = Record<string, string[]>;
/*
    RETIRED CODES, never reused: O7, O16 and O23 (2026-12-17: the Segment's Support & Communication); O17 (2026-12-17: a promise goes in the Notes); and on 2026-12-22
    (the plan, sections 2, 11 and 12): O1 (Classes & events: a skill they learn in a session or a course), O2 (Can your customers buy it today?: Ready From on the
    Sales Forecast), O3 and O3t (the terms and when they pay: What is one sale?, How do they buy it? and How do they pay?), O6 (How they receive it: How do they get
    it?, per Type), O10 (What they give you: Where?), O14 (How is it offered?: When is it made?), O18 (Conditions of sale: the Notes) and O24 (Is it any of these?: the
    activity code's "i"). A saved one is read as today's by offeringTypeRead (offeringTypes.ts).
*/
export type OfferingQuestionId =
    "o4" | "o8" | "o15" | "o20" | "o21" | "o22"
    | "o25" | "o25m" | "o26" | "o26m" | "o26a" | "o26s" | "o27" | "o28" | "o28f" | "o29" | "o29d" | "o29p" | "o29s" | "o29w" | "o30" | "o31" | "o32" | "o33" | "o34" | "o35" | "o36" | "o37" | "o38" | "o39" | "o40"
    | "o41" | "o42";

interface OfferingQuestion {
    id: OfferingQuestionId;
    label: string;
    /** Ticks (several) or one choice. */
    many: boolean;
    max?: number;
    info: readonly string[];
    /** The list ends with an Other that the user writes in (as a Profile's): its words are kept as the answer `<id>-other`, while Other is ticked. */
    other?: boolean;
}

/** What the Offering's card needs from the rest of the page to ask and start its questions. */
export interface OfferingContext {
    /** The Offering's Type: Physical product, Digital product or Service (BUSINESS_OFFERING_CATEGORIES); a saved "Other" is still read. */
    type: string;
    /** The business stage (plan, launch, manage, grow). */
    stage?: string;
    /** The Segment's Differentiation ids (K14, Questions 14; the Positioning one saved before 2026-11-08 is its start), for O4's starting ticks. */
    differentiation?: readonly string[];
    /** The buyer's outcome ids saved on Positioning before 2026-11-08 (no longer asked: O4 owns it), for O4's starting ticks after the differentiation's. */
    outcome?: readonly string[];
    /**
     * HOW YOU TAKE PAYMENTS (O38, on the Offering since 2026-12-23: the owner's pick "Move it to the Offering"): whether the Segment buys from you yourself (online, your
     * own shop, markets or directly, or nothing said), so you take the money; whether it buys only online (no cash); and the start, the Offering before's answer in
     * the same Segment, else the Segment's (Digital wallets online, Invoice or purchase order where a manager or procurement decides). Not given: asked, no start.
     */
    sellsDirect?: boolean;
    onlineOnly?: boolean;
    /** Where the Segment's customers buy (Box 4, 7, `setting`): How do they book it? (O39) offers the ways to book that follow from it. */
    buysAt?: readonly string[];
    /** Which shops sell it? (O40): the Offering before this one's answer in the same Segment, its start. */
    shopStart?: readonly string[];
    payStart?: readonly string[];
    /** The marketplaces the Segment's customers shop on, where they shop on a marketplace (Box 4, 7a): a marketplace takes the payment and sets how they buy. */
    marketplaces?: readonly string[];
    /** The worries ticked in the Segment's Profiles' E3, for O8's options. */
    worries?: readonly string[];
    /** The Organisation's country (ISO code): the units of an amount, the "i" that names a law, "made outside". */
    country?: string;
    /** The Organisation's main activity code (Definition). */
    activityCode?: string;
    /** All the Organisation's activity codes: they put answers first and start them (OfferingActivities.ts, the plan's sections 6 and 14). */
    activityCodes?: readonly string[];
    /**
     * Children in the Segment (the plan "Physical product: Function questions", section "From the Segment and Positioning"): its user a baby ("baby"), a child or a
     * teenager, or its buyer a parent, caregiver or family member ("child"); its customers minors, 13 to 17 ("minor").
     */
    children?: "baby" | "child" | "minor";
    /** The Segment's Profiles' goals (E1), each by its rating (1 unrated): a Digital product's and a Service's options in their order (the plan, "Digital product and Service: the same check"). */
    goalWeights?: Readonly<Record<string, number>>;
    /** The Segment's frame (its customers are people or businesses): the options a business takes first, and the law the "i" names. */
    frame?: "people" | "business" | "open";
    /** The Segment has an end user (its buyer is Proxy or Dual-Intent): the draft's goal and frustration are the end user's (Questions 13, 2.1; Questions 15, 1). */
    endsUser?: boolean;
    /** That buyer is Dual-Intent (uses it too): the card keeps "your customers" (2026-11-09; offeringWho). */
    dual?: boolean;
    /** The Segment's reach (Box 2, 1) and its area, a rating (1 rural to 5 urban): How is it sent? and How long follow them (owner, 2026-11-17). */
    reach?: readonly string[];
    area?: string;
    /** Where the Segment's customers mainly work (workenv): working at home puts your own local delivery first (owner, 2026-11-17). */
    workenv?: string;
    /** The industry of a business Segment's customers (Box 2, industry): hands-on industries put Safety gear first. */
    industry?: string;
    /** How the Segment's customers usually decide to buy (Box 4, path): out of habit puts a subscription first. */
    path?: string;
    /** What makes the Segment's customers go shopping (Box 4, 3): sales, seasons or planned gifts reveal Which occasions do they buy for? (O41). */
    trigger?: readonly string[];
    /** How the Segment's customers are paid (Box 1, 7). */
    workincome?: string;
    /*
        WHO BUYS, FROM POSITIONING AND THE SEGMENT (the proposal "What is it? after Which?", owner's go 2026-12-22 17:33 UTC): they order every Offering card's options,
        and keep Is it made for children? where the table says so. Nothing is hidden by them.
    */
    /** The buyer's category of the Segment's own relationship (Positioning): direct, proxy or dual. */
    buyer?: "direct" | "proxy" | "dual";
    /** A business buyer's scales (solo, smb, mid, enterprise), Positioning's audience. */
    scales?: readonly string[];
    /** A consumer buyer's life stages (young, adult, senior), Positioning's audience. */
    lifeStages?: readonly string[];
    /** The end user's life stages (age:minor, age:young, age:adult, age:senior), Positioning's End User. */
    userStages?: readonly string[];
    /** The buyer and user relationships of the Segment's own kind ("rel:employer", "rel:parent"), Positioning's End User. */
    relations?: readonly string[];
    /** The Segment's customers' age (its Demographics, "minor" to "dependent") and its end user's (u-age, "baby" to "dependent"). */
    segmentAge?: string;
    userAge?: string;
    /** The purposes the founder chose on Positioning, in their order: their options first on every card. */
    purposes?: readonly string[];
    /** How much the Segment's Profiles weigh each value of B1 (its ticks, each by its rating, 1 where unrated): O4's order. */
    valueWeights?: Readonly<Record<string, number>>;
    /** And each worry of E3: O8's order. */
    worryWeights?: Readonly<Record<string, number>>;
}

/** A list ordered by its weights, the heaviest first, the rest in their own order (2.11, the second batch of the review; owner, 2026-11-18 00:46). */
function byWeight(options: readonly SegmentOption[], weights: Readonly<Record<string, number>> | undefined): readonly SegmentOption[] {
    if (!weights) {
        return options;
    }
    return options.map((option, at) => ({ option, at })).sort((a, b) => (weights[b.option.id] ?? 0) - (weights[a.option.id] ?? 0) || a.at - b.at).map(entry => entry.option);
}

/** The options whose ids are listed put first, in the list's order; the rest after, in their own. */
function putFirst(options: readonly SegmentOption[], first: readonly string[]): SegmentOption[] {
    const rank = (id: string) => first.includes(id) ? first.indexOf(id) : first.length;
    return options.map((option, at) => ({ option, at })).sort((a, b) => rank(a.option.id) - rank(b.option.id) || a.at - b.at).map(entry => entry.option);
}

const isPhysical = (context: OfferingContext) => context.type === "Physical product";
const isDigital = (context: OfferingContext) => context.type === "Digital product";
const isService = (context: OfferingContext) => context.type === "Service";
const isBusiness = (context: OfferingContext) => context.frame === "business";
const first = (answers: OfferingAnswers, id: string) => answers[id]?.[0] ?? "";

/** A Service sold as a session or a course, where a skill is learnt there: a class (the Workshop / Class channel, the education codes). */
const CLASS_SALES: readonly string[] = ["session", "course"];

/**
 * An Offering's form, from its Type and answers: "physical", "digital", "classes" (a Service where they learn a skill in a session or a course, the one the Classes &
 * events tick was until 2026-12-22) or "service"; "" while the Type is not known.
 */
export function offeringFormOf(offering: Pick<BusinessOfferingValue, "category" | "questions">): string {
    if (offering.category === "Physical product") {
        return "physical";
    }
    if (offering.category === "Digital product") {
        return "digital";
    }
    if (offering.category !== "Service") {
        return "";
    }
    const answers = offering.questions ?? {};
    return first(answers, "o34") === "skill" && CLASS_SALES.includes(first(answers, "o25")) ? "classes" : "service";
}

/** A Service sold by the session or the course: its card asks the participants and how long one lasts, and the Delivery card the people in each session. */
export function offeringInSessions(answers: OfferingAnswers): boolean {
    return CLASS_SALES.includes(first(answers, "o25"));
}

/* ---- The options ---- */

const o = (id: string, label: string): SegmentOption => ({ id, label });

/** What is one sale? for each Type (sections 2, 11 and 12). A Service's follow its end result (SALE_BY_END). */
const SALE: Readonly<Record<string, readonly SegmentOption[]>> = {
    "Physical product": [o("item", "A single item"), o("pack", "A pack, set or kit"), o("amount", "An amount")],
    "Digital product": [o("copy", "A copy to keep"), o("access", "Access to it online"), o("seat", "A seat or user"), o("credits", "A pack of credits")],
    Service: [o("project", "A project"), o("words", "An amount of words, pages or images"), o("hours", "Hours or days of work"), o("session", "A session or visit"),
        o("retainer", "A retainer"), o("share", "A share of each sale you bring them"), o("course", "A course")]
};
/** A Service's one sale, in order, by what they have at the end (section 12). */
const SALE_BY_END: Readonly<Record<string, readonly string[]>> = {
    work: ["project", "words", "hours", "session", "retainer"],
    task: ["retainer", "hours", "session", "project", "share"],
    advice: ["project", "session", "hours", "retainer"],
    skill: ["session", "course"],
    experience: ["session", "course"]
};
/** An amount's measure, with its unit by country: the US sells in its own units too (section 2). */
const MEASURES: readonly { id: string; label: string; metric: string; us: string }[] = [
    { id: "weight", label: "Weight", metric: "kg", us: "lb or kg" }, { id: "length", label: "Length", metric: "m", us: "yd or m" },
    { id: "area", label: "Area", metric: "m²", us: "sq ft or m²" }, { id: "volume", label: "Volume", metric: "litres", us: "gal or litres" }
];
const ROLE: readonly SegmentOption[] = [o("make", "You make it, or it carries your name or brand"), o("resell", "You resell another brand's product")];
const MAKER: readonly SegmentOption[] = [o("own", "Your organisation"), o("other", "Another business, to your design or with your label")];
const YES_NO: readonly SegmentOption[] = [o("yes", "Yes"), o("no", "No")];
const MADE: readonly SegmentOption[] = [o("before", "Before the order"), o("after", "After the order")];
const BUY: readonly SegmentOption[] = [o("once", "Once"), o("subscription", "On a subscription")];
const OFTEN: readonly SegmentOption[] = [o("week", "Every week"), o("month", "Every month"), o("year", "Every year")];
/** A Physical product's quarterly box (owner, 2026-12-22 10:59 UTC: "Ok, add it"; Recharge: 14.7% of subscribers on quarterly, second to monthly). */
const QUARTER = o("quarter", "Every quarter");
/** How do they get it? for each Type. A Service's follow its one sale (GET_BY_SALE). */
const GET: Readonly<Record<string, readonly SegmentOption[]>> = {
    "Physical product": [o("delivered", "Delivered to them"), o("pickup", "They pick it up from you")],
    "Digital product": [o("download", "They download it"), o("online", "They use it online")],
    Service: [o("byyou", "Sent by you online"), o("live", "In a live online session"), o("inperson", "In person")]
};
const GET_BY_SALE: Readonly<Record<string, readonly string[]>> = {
    session: ["live", "inperson"], course: ["live", "inperson"], project: ["byyou", "live", "inperson"], retainer: ["byyou", "inperson"]
};
const TO_WHERE: readonly SegmentOption[] = [o("address", "Their address"), o("locker", "A pickup point or locker")];
/* HOW IT IS SENT, NAMED (owner, 2026-11-15 16:08 and 16:26): each tick a delivery subchannel on Customer Engagement (JourneySuggestions.ts), each list ending in
   Other, written in. */
const SEND: readonly SegmentOption[] = [
    o("courier", "Courier"), o("postal", "Postal Service"), o("local", "Your own local delivery"),
    // (A pallet or freight service for a business Segment only: larger orders to their premises, section 5.5.)
    o("freight", "A pallet or freight service"), o("other", "Other")
];
const FILES: readonly SegmentOption[] = [
    // (Owner, 2026-11-16 16:31: each file service by name, each its own File Delivery channel; a saved "A download link" shows until unticked, OFFERING_RETIRED.)
    o("attachment", "Email Attachment"), o("wetransfer", "WeTransfer"), o("googledrive", "Google Drive"), o("dropbox", "Dropbox"), o("onedrive", "OneDrive"), o("portal", "Client Portal"),
    o("other", "Other")
];
const MEET: readonly SegmentOption[] = [o("zoom", "Zoom"), o("meet", "Google Meet"), o("teams", "Microsoft Teams"), o("stream", "Live Stream"), o("other", "Other")];
const PICKUP: readonly SegmentOption[] = [o("shop", "Your shop, studio or workshop"), o("stall", "Your market stall or event")];
const DOWNLOAD: readonly SegmentOption[] = [o("website", "Your website"), o("marketplace", "A marketplace or shop platform"), o("appstore", "An app store")];
const WHERE: readonly SegmentOption[] = [o("yours", "At your place"), o("theirs", "At their home or site")];
/** O40's shops (the Segment's Box 4, 7b until 2026-12-24, its ids kept, with Your own shop or studio from Box 4, 7). */
const SHOPS: readonly SegmentOption[] = [
    o("own", "Your own shop or studio"), o("stockists", "Shops that stock it"), o("concession", "A space inside another shop"),
    o("distributors", "Distributors or wholesalers"), o("resellers", "Resellers, online or in shops")
];
/** O38's ways to take payment (the Segment's Box 4, 8 until 2026-12-23; the ids kept). */
const PAY_METHODS: readonly SegmentOption[] = [
    o("card", "Credit / debit card"), o("wallet", "Digital wallets"), o("cash", "Cash"), o("bnpl", "Buy Now, Pay Later or financing"),
    o("invoicepo", "Invoice or purchase order"), o("transfer", "Bank transfer")
];
const PAY: readonly SegmentOption[] = [
    o("before", "Before they get it"), o("trial", "After a free trial"), o("deposit", "A deposit, then the rest"), o("stages", "In stages as the work is done"),
    o("instalments", "In instalments"), o("after", "After they get it"), o("invoice", "On invoice terms")
];
const LEAD_TIME: readonly SegmentOption[] = [
    o("now", "Straight away"), o("week", "Within a week"), o("weeks", "One to four weeks"), o("months", "One to three months"), o("longer", "Longer")
];
/*
    A PHYSICAL PRODUCT'S KIND AND WHICH? (the plan "Physical product: Function questions", owner's go 2026-12-22 12:25 UTC; its review R1: the codes O31 and O32 with
    options for each Type, as O25's): the marketplaces' top groups (Etsy's 15, Shopify's Standard Product Taxonomy), food left out (Questions 4, section 17). Each Which?
    names the safety kinds whose rules apply (Questions 10, section 9).
*/
/** The safety kinds each `kind:which` names (Questions 10, section 9); a whole kind under its name alone. */
const PHYSICAL_SAFETY: Readonly<Record<string, readonly SafetyKind[]>> = {
    "clothing:clothes": ["textiles"], "clothing:shoes": ["textiles"], "clothing:hats": ["textiles"], jewellery: ["jewellery"],
    "home:furniture": ["furniture"], "home:soft": ["textiles", "furniture"], "home:tableware": ["food-contact"], "home:candles": ["chemicals"], "home:lighting": ["electrical"],
    "toys:toys": ["toys"], "toys:games": ["toys"], "toys:baby": ["children"], beauty: ["cosmetics"], "craft:yarn": ["textiles"], "craft:paints": ["chemicals"],
    electronics: ["electrical"], "sport:safety": ["protective"]
};
/** Where Is it made for children? is asked: the Which? that can be either. */
const CHILDREN_ASKED: readonly string[] = ["clothing:clothes", "clothing:shoes", "clothing:hats", "clothing:bags", "jewellery:precious", "jewellery:fashion", "home:furniture", "home:soft",
    "home:decor", "sport:fitness"];
/** The product liability kinds: where a fault can hurt someone (Questions 10, section 9). */
const LIABILITY: readonly SafetyKind[] = ["toys", "children", "cosmetics", "electrical", "protective"];

/*
    WHAT IS IT? (O37; the proposal "What is it? after Which?", owner's go 2026-12-22 17:33 UTC): a third question after Which?, only where the item changes a legal line
    in the organisation's country. Items that follow the same rules share a group, so each question offers two or three. The regulators group by hazard: fire
    (fillings, nightwear), cords and drawstrings (blinds, children's coats), tipping (tall storage), what touches food (ceramics), small parts (toys).
*/
const ALL_COUNTRIES = ["GB", "IE", "US", "CA", "AU", "NZ"];
interface WhatOption extends SegmentOption {
    /** Offered only in these countries (all where absent). */
    countries?: readonly string[];
    /** Offered only for a product made for children. */
    forChildren?: true;
}
const w = (id: string, label: string, more: Omit<WhatOption, "id" | "label"> = {}): WhatOption => ({ id, label, ...more });
const TOY_GROUPS: readonly WhatOption[] = [w("under3", "For under-3s"), w("over3", "For 3 and over"), w("collectors", "For collectors, 14 and over", { countries: ["GB", "IE"] })];
const JEWELLERY_GROUPS: readonly WhatOption[] = [w("piercing", "Piercing jewellery"), w("other", "Other jewellery")];
const WHAT: Readonly<Record<string, { countries: readonly string[]; options: readonly WhatOption[] }>> = {
    "home:soft": { countries: ["GB", "US", "AU"], options: [w("cushions", "Cushions & pillows"), w("curtains", "Curtains & blinds"), w("bedding", "Throws, bedding, linen & towels")] },
    "home:furniture": { countries: ["GB", "US", "AU"], options: [w("padded", "Padded seats, beds & mattresses"), w("storage", "Storage: chests, wardrobes, shelves"), w("tables", "Tables & other furniture")] },
    "home:tableware": { countries: ["GB", "IE"], options: [w("ceramic", "Ceramic"), w("other", "Glass, wood or metal")] },
    "home:lighting": { countries: ALL_COUNTRIES, options: [w("mains", "Plugs in or wired to the mains"), w("battery", "Battery, USB or solar")] },
    "clothing:clothes": { countries: ALL_COUNTRIES, options: [w("nightwear", "Nightwear"), w("outerwear", "Coats, jackets & hoodies", { countries: ["US"], forChildren: true }), w("other", "Other clothes")] },
    "jewellery:precious": { countries: ["GB", "IE"], options: JEWELLERY_GROUPS },
    "jewellery:fashion": { countries: ["GB", "IE"], options: JEWELLERY_GROUPS },
    "toys:toys": { countries: ALL_COUNTRIES, options: TOY_GROUPS },
    "toys:games": { countries: ALL_COUNTRIES, options: TOY_GROUPS },
    "toys:baby": { countries: ["GB", "CA", "AU", "NZ"], options: [w("sleep", "Sleep: cots, mattresses, sleeping bags"), w("carriers", "Carriers, slings & seats"), w("feeding", "Feeding & other")] },
    "sport:fitness": { countries: ["GB", "US", "AU", "NZ"], options: [w("bicycles", "Bicycles"), w("other", "Other sports & fitness")] },
    "sport:safety": { countries: ["GB", "IE"], options: [w("simple", "Simple: sunglasses, garden gloves"), w("protective", "Helmets, hi-vis, goggles")] }
};

/** The groups of What is it? offered for the Which? chosen, in the organisation's country; none where it changes no line there. */
function whatGroups(context: OfferingContext, answers: OfferingAnswers): WhatOption[] {
    const group = WHAT[first(answers, "o31") + ":" + first(answers, "o32")];
    const country = context.country ?? "";
    if (!isPhysical(context) || !group || !group.countries.includes(country)) {
        return [];
    }
    return group.options.filter(option => (!option.countries || option.countries.includes(country)) && (!option.forChildren || first(answers, "o36") === "yes"));
}

/**
 * THE LINES OF EACH GROUP (the proposal's table "What is it?: the groups and the law"): the safety kinds a group gives in place of its Which?'s, by country where
 * they differ, and the lines of its own (ProductSafety.ts, SAFETY_LINES).
 */
const WHAT_SAFETY: Readonly<Record<string, { kinds: readonly SafetyKind[]; byCountry?: Readonly<Record<string, readonly SafetyKind[]>>; lines?: readonly SafetyLine[] }>> = {
    "home:soft:cushions": { kinds: ["textiles", "furniture"] },
    "home:soft:curtains": { kinds: ["textiles"], lines: ["blind-cords"] },
    "home:soft:bedding": { kinds: ["textiles"] },
    // (Australia's furniture standard is the toppling one: storage only.)
    "home:furniture:padded": { kinds: ["furniture"], byCountry: { AU: [] } },
    "home:furniture:storage": { kinds: [], byCountry: { AU: ["furniture"] }, lines: ["storage-tipping"] },
    "home:furniture:tables": { kinds: [] },
    "home:tableware:ceramic": { kinds: ["food-contact"] },
    "home:tableware:other": { kinds: [], lines: ["food-other"] },
    "home:lighting:mains": { kinds: ["electrical"] },
    "home:lighting:battery": { kinds: [] },
    "clothing:clothes:nightwear": { kinds: ["textiles"], lines: ["nightwear"] },
    "clothing:clothes:outerwear": { kinds: ["textiles"], lines: ["drawstrings"] },
    "clothing:clothes:other": { kinds: ["textiles"] },
    "jewellery:precious:piercing": { kinds: ["jewellery"], lines: ["piercing"] },
    "jewellery:fashion:piercing": { kinds: ["jewellery"], lines: ["piercing"] },
    "toys:toys:collectors": { kinds: [] },
    "toys:games:collectors": { kinds: [] },
    // (Baby sleep: Australia's infant sleep standard and New Zealand's cots standard are the children's lines; Great Britain's and Canada's are lines of their own.)
    "toys:baby:sleep": { kinds: ["children"], byCountry: { GB: [], CA: [] }, lines: ["baby-sleep", "cribs"] },
    "toys:baby:carriers": { kinds: [] },
    "toys:baby:feeding": { kinds: ["food-contact"] },
    "sport:fitness:bicycles": { kinds: [], lines: ["bicycles"] },
    "sport:fitness:other": { kinds: [] },
    "sport:safety:simple": { kinds: [], lines: ["ppe-simple"] }
};

/**
 * A Physical product's safety kinds, from its answers as the card shows them, in the order of the ten kinds; `named` once its Which? is chosen. Soap in the United
 * States is under the CPSC's general rules, not a cosmetic's, unless it makes a skin claim (the FDA's "Is it soap?"). What is it? decides where it is asked; made for
 * children adds the children's kind in the United States (every product for children 12 and under), and elsewhere only for nightwear, whose rules it holds.
 */
export function physicalSafetyKinds(country: string, answers: OfferingAnswers): { kinds: SafetyKind[]; named: boolean; precious: boolean; liability: boolean; lines: SafetyLine[] } {
    const kind = first(answers, "o31");
    const which = first(answers, "o32");
    const key = kind + ":" + which;
    const what = first(answers, "o37");
    const group = what ? WHAT_SAFETY[key + ":" + what] : undefined;
    const own = group ? group.byCountry?.[country] ?? group.kinds : PHYSICAL_SAFETY[key] ?? PHYSICAL_SAFETY[kind] ?? [];
    const childrenKind = first(answers, "o36") === "yes" && (country === "US" || kind !== "clothing" || what === "nightwear");
    const listed = [...own, ...(childrenKind ? ["children" as const] : [])]
        .filter(entry => !(country === "US" && key === "beauty:soap" && entry === "cosmetics"));
    const kinds = SAFETY_KINDS.filter(entry => listed.includes(entry));
    const lines = (group?.lines ?? []).filter(line => safetyLineText(country, line) !== "");
    return { kinds, named: which !== "" && PHYSICAL_WHICH[kind] !== undefined, precious: key === "jewellery:precious", liability: kinds.some(entry => LIABILITY.includes(entry)), lines };
}

const RUNS: readonly SegmentOption[] = [o("browser", "In a web browser"), o("computer", "On a computer"), o("phone", "On a phone or tablet"), o("plugin", "Inside another program")];
const DOES: readonly SegmentOption[] = [o("own", "Your organisation"), o("other", "Another business")];

const WORRIES: readonly SegmentOption[] = PROFILE_QUESTIONS.find(question => question.id === "e3")?.options ?? [];
/** The worry "Support" (after they buy) is answered by the Segment's ways to reach it for help (its Support & Communication), not ticked again in O8 (owner, 2026-11-07: "avoid overlapping and repetition"). */
const SUPPORT_WORRY = "support-after-they-buy";

/*
    WHAT EACH MARKETPLACE OFFERS (2026-12-14, Research 1 PAY-16 to PAY-21; the plan, section 13): whether a buyer can subscribe there, and whether it hands over the
    files itself. Every marketplace takes the payment at the order, so How do they pay? is kept as Before they get it. Other, or one not listed, offers everything.
*/
// (From the one list of marketplaces, K1: each takes the payment at the booking or the order.)
const MARKETPLACE_TERMS: Readonly<Record<string, { subscribe: boolean; files: boolean }>> = Object.fromEntries(MARKETPLACES.map(entry => [entry.id, entry.terms]));

/** The marketplaces the context names, each with what it offers; null where none is named or one is not listed (Other): then every option stays. */
function marketplaceTerms(context: OfferingContext): readonly { subscribe: boolean; files: boolean }[] | null {
    const named = context.marketplaces ?? [];
    const known = named.map(id => MARKETPLACE_TERMS[id]);
    return named.length === 0 || known.some(entry => !entry) ? null : known;
}

/** The country in "Is it made outside the UK?". */
const COUNTRY_WORDS: Readonly<Record<string, string>> = { GB: "the UK", IE: "Ireland", US: "the US", CA: "Canada", AU: "Australia", NZ: "New Zealand" };

/** Late payment between businesses, on On invoice terms (section 13); other countries are named when checked. */
const LATE_PAYMENT: Readonly<Record<string, string>> = {
    GB: "A business that pays late owes interest at 8% over the Bank of England base rate, plus a fixed sum for each invoice (Late Payment of Commercial Debts (Interest) Act 1998).",
    IE: "A business that pays late owes interest at 8% over the European Central Bank rate, plus a fixed sum for each invoice (European Communities (Late Payment in Commercial Transactions) Regulations 2012)."
};

/** The questions, in the order the card asks them, with the "i" each carries. */
export const OFFERING_QUESTIONS: readonly OfferingQuestion[] = [
    // Function.
    { id: "o31", label: "What kind is it?", many: false, info: ["Your activity code puts one first."] },
    { id: "o32", label: "Which?", many: false, info: ["The closest one. The details go in the Notes."] },
    { id: "o33", label: "Where does it run?", many: true, info: ["Tick each place it works."] },
    { id: "o36", label: "Is it made for children?", many: false, info: [] },
    { id: "o37", label: "What is it?", many: false, info: ["Items of one group follow the same safety rules. Your Review page names them.", "Your activity code puts one first."] },
    { id: "o34", label: "What do they have at the end?", many: false, info: ["What your customers have once it is done. Your activity code puts one first.",
        "A product and a service sold together: make one Offering for each."] },
    // Content & Scope.
    { id: "o25", label: "What is one sale?", many: false, info: ["What one customer buys at one price. A single one and a pack of six are two Offerings, with two prices."] },
    { id: "o25m", label: "By what?", many: false, info: ["The measure its price is for."] },
    { id: "o26", label: "What is your role?", many: false, info: ["Whose name stands on the product. Selling under your own name or brand makes you its maker in law, even where another business makes it.",
        "Your activity code puts one first."] },
    { id: "o26m", label: "Who makes it?", many: false, info: ["Another business makes it to your design or puts your label on it."] },
    { id: "o26a", label: "Is it made outside {country}?", many: false, info: ["Goods brought in from abroad pass customs: duty and clearance go on the maker's or supplier's card."] },
    { id: "o27", label: "When is it made?", many: false, info: ["Before the order: kept in stock, made in batches. After the order: made for each buyer, with no finished stock."] },
    { id: "o35", label: "Who does the work?", many: false, info: ["Another business: you sell it, and another business does it, paid by you, such as a freelance developer building a site under your name.",
        "Its cost then comes from that business's card, and its limit sets how many you can sell."] },
    // Customer Benefit.
    { id: "o8", label: "Which of their worries does it answer?", many: true, info: ["The doubts that stop your customers buying from you, as your Profiles say. A worry left unanswered shows as an open item on the Value Proposition.", "Support is answered by the ways customers reach you for help, in the Offerings' Support & Communication."] },
    { id: "o4", label: "Which of what matters most to your customers does it do best?", many: true, max: 3, info: ["The first you tick is the main benefit. The same list as \"What matters most\" on your Profiles and Competitors, so they can be compared.", "The Segment's Differentiation (under its Competitors) starts the ticks. Change them freely."] },
    // Purchase & Delivery.
    { id: "o28", label: "How do they buy it?", many: false, info: ["On a subscription: it renews on its own until they cancel. A gift paid ahead for some months that ends by itself is one sale of a pack."] },
    { id: "o28f", label: "How often?", many: false, info: ["How often it renews and they pay. A second period, such as a yearly plan beside a monthly one, is a Price Option on its Revenue Stream."] },
    { id: "o29", label: "How do they get it?", many: true, info: ["Tick each way, as one Offering is often given in several."] },
    { id: "o29d", label: "To where?", many: true, info: ["A pickup point or locker: the carrier leaves it there for them."] },
    { id: "o26s", label: "Who sends it to your customers?", many: false, info: ["The maker or supplier who sends it packs and posts it for you: no sending work for you."] },
    { id: "o20", label: "How is it sent?", many: true, other: true, info: ["The way each order travels to them: each becomes a delivery channel on Foundation & Engagement.", "Tick Other to write another."] },
    { id: "o29p", label: "From where?", many: true, info: ["Where they collect it."] },
    { id: "o29s", label: "From where?", many: true, info: ["Where they download it."] },
    { id: "o29w", label: "Where?", many: true, info: ["At their home or site: you travel to them. Your activity code puts one first."] },
    { id: "o22", label: "Which tool do you meet them on?", many: true, other: true, info: ["The tool each live session runs on: each becomes a channel on Foundation & Engagement.", "Tick Other to write another."] },
    { id: "o21", label: "How do you send the files?", many: true, other: true, info: ["The way they receive the files: each becomes a delivery channel on Foundation & Engagement.", "Tick Other to write another."] },
    { id: "o15", label: "How long until they have it?", many: false, info: ["From the order until they have it."] },
    { id: "o40", label: "Which shops sell it?", many: true, info: ["The businesses that sell it on to your customers: each becomes a channel on Foundation & Engagement.",
        "Left empty, your customers buy it from you."] },
    { id: "o39", label: "How do they book it?", many: true, info: ["Where customers book a time or a place. The Segment's Where do your customers buy? gives the options.",
        "A booking tool puts a Book button on your Google profile and on Instagram, and it opens your booking page."] },
    { id: "o38", label: "How do you take payments?", many: true, info: [
        "The ways you take the money yourself, in your shop, on your website or by invoice. On a marketplace or in another shop, they take it for you.",
        "Digital wallets are for example Apple Pay, Google Pay and PayPal. Buy Now, Pay Later is for example Klarna and Afterpay.",
        "Invoice or purchase order is offered for business customers only. Buy Now, Pay Later is for adults.",
        "Each becomes a Direct Payment channel on Foundation & Engagement. The Offering before this one starts it. Change it freely."
    ] },
    { id: "o30", label: "How do they pay?", many: false, info: ["When the money comes in."] },
    { id: "o41", label: "Which occasions do they buy for?", many: true, max: 3, info: ["The days or seasons that bring the buying. The Sales Forecast names their dates beside the busy months.", "Choose up to three."] },
    { id: "o42", label: "How often do they buy this kind of thing?", many: false, info: ["How often people buy this kind of thing from anyone. It starts Comes Back on the Repeat customers of its Sales Forecast."] }
];

/** The age a product made for children is for, by country (Questions 16, O36). */
const CHILD_AGE: Readonly<Record<string, readonly string[]>> = {
    GB: ["A toy is made for children under 14 (Toys (Safety) Regulations 2011)."],
    IE: ["A toy is made for children under 14 (the EU Toy Safety Directive)."],
    US: ["A children's product is made for children 12 or younger (the CPSC)."]
};

/**
    THE LICENCE A DIGITAL PRODUCT GIVES (the proposal's table "B2C and B2B on every Offering card"): a personal, business, resale or client licence of one file is a
    price of one Offering, a Price Option on its Revenue Stream; the "i" names the one this buyer takes.
*/
function digitalLicenceInfo(context: OfferingContext): string {
    const relations = context.relations ?? [];
    const licence = !isBusiness(context) ? "A personal and a business licence"
        : relations.includes("rel:intermediary") ? "A licence to resell it"
            : relations.includes("rel:serving") ? "A licence for each client they use it for"
                : "A business licence";
    return licence + " of one file " + (licence.startsWith("A personal") ? "are two prices" : "is a price") + " of one Offering: add " + (licence.startsWith("A personal") ? "them" : "it") + " as Price Options on its Revenue Stream.";
}

/** Goods made only for use at work, sold to a business for its own use (the proposal; GPSR 2005, regulation 2; Regulation (EU) 2023/988, article 2). */
const WORK_ONLY: Readonly<Record<string, string>> = {
    GB: "Goods made only for use at work are outside general product safety (General Product Safety Regulations 2005, regulation 2). The toy, electrical, protective equipment and food contact rules keep their own scope, and the furniture fire rules cover furniture for homes.",
    IE: "Goods made only for use at work are outside general product safety (Regulation (EU) 2023/988, article 2). The toy, electrical, protective equipment and food contact rules keep their own scope."
};

/** How soon a public body pays, on invoice terms, for an Enterprise or Public Sector buyer (the proposal; each checked 2026-12-22). */
const PUBLIC_PAYMENT: Readonly<Record<string, string>> = {
    GB: "A public body pays a valid invoice within 30 days: the Procurement Act 2023 (section 73) writes it into every public contract.",
    IE: "A public authority pays within 30 days of the invoice (European Communities (Late Payment in Commercial Transactions) Regulations 2012).",
    US: "A federal agency pays within 30 days of a proper invoice, or owes interest (the Prompt Payment Act)."
};

/** What a question's "i" says for this Offering: the words above, with what the country's law and the options shown add. */
export function offeringInfo(id: OfferingQuestionId, context: OfferingContext, answers: OfferingAnswers = {}): readonly string[] {
    const info = [...(OFFERING_QUESTIONS.find(question => question.id === id)?.info ?? [])];
    const people = !isBusiness(context);
    if (id === "o36") {
        info.push(...(CHILD_AGE[context.country ?? ""] ?? ["Made for children: its rules of safety are the children's."]));
    }
    if (id === "o25" && isDigital(context)) {
        info.push(digitalLicenceInfo(context));
    }
    if (id === "o31" && isPhysical(context) && isBusiness(context) && (context.buyer === "direct" || context.buyer === "dual") && WORK_ONLY[context.country ?? ""]) {
        info.push(WORK_ONLY[context.country ?? ""]);
    }
    if (id === "o34" && isBusiness(context) && (context.relations ?? []).includes("rel:serving")) {
        info.push("Work made for them: your client gets the rights you give in the work, all of them or a licence to use it. Say which in the Notes.");
    }
    if (id === "o25" && isService(context)) {
        info.push("A pack of sessions is one sale of a session with its Price Options. A membership is a session bought on a subscription.");
    }
    if (id === "o28" && people && context.country === "GB") {
        info.push("From spring 2027, subscriptions with people in the UK need clear terms before they sign, a reminder before each renewal and a way to leave as easy as joining (Digital Markets, Competition and Consumers Act 2024).");
    }
    if (id === "o28" && people && context.country === "IE") {
        info.push("In Ireland and the EU, people have 14 days to cancel a contract made online, and from 19 June 2026 every online contract needs a withdrawal button (Directive (EU) 2023/2673).");
    }
    if (id === "o28" && isBusiness(context)) {
        info.push("Between businesses, a repeat order on a schedule is a standing order: subscription law does not apply.");
    }
    if (id === "o30" && LATE_PAYMENT[context.country ?? ""] && offeringOptions("o30", context, answers).some(option => option.id === "invoice")) {
        info.push("On invoice terms: " + LATE_PAYMENT[context.country ?? ""]);
    }
    if (id === "o30" && isBusiness(context) && (context.scales ?? []).includes("enterprise") && PUBLIC_PAYMENT[context.country ?? ""]
        && offeringOptions("o30", context, answers).some(option => option.id === "invoice")) {
        info.push(PUBLIC_PAYMENT[context.country ?? ""]);
    }
    if (id === "o30" && isDigital(context)) {
        info.push("After a free trial: the Sales Forecast counts paying customers from the end of the trial.");
    }
    if (id === "o41") {
        const shares = yearPeriods(context.country ?? "", new Date().getFullYear(), ["festival"]).filter(period => period.share).map(period => period.name + ", " + period.share!.group + " " + period.share!.percent + "%");
        if (shares.length > 0) {
            info.push("Festivals as your country's census counts each religion: " + shares.join(", ") + ".");
        }
    }
    if (id === "o15" && people && context.country === "GB" && isPhysical(context)) {
        info.push("In the UK, goods reach people without undue delay and within 30 days, unless you agree another time (Consumer Rights Act 2015, section 28).");
    }
    return info;
}

/**
 * The questions of each box (Questions 16): each box asks those of its Type, one band each, then its optional Notes. Requirements & Conditions left on 2026-12-22 (the
 * plan, section 5.7): a minimum order is a wholesale term, the notice to cancel is set in the shop and the law sets the cancelling rules.
 */
export const OFFERING_BOX_QUESTIONS: Readonly<Record<string, readonly OfferingQuestionId[]>> = {
    function: ["o31", "o32", "o36", "o37", "o33", "o34"],
    scope: ["o25", "o25m", "o26", "o26m", "o26a", "o27", "o35"],
    // (THE ORDER PLAN, O1 TO O3 (owner's go 2026-12-24 16:38 UTC+2, "Start working on the 2. Offering card offer"): Who sends it? with the delivery, after To
    // where?; How long until they have it? before the booking and the payment; the Customer Benefit box after Content & Scope. No question reads a later one.)
    benefit: ["o8", "o4"],
    delivery: ["o28", "o28f", "o29", "o29d", "o26s", "o20", "o29p", "o29s", "o29w", "o22", "o21", "o15", "o40", "o39", "o38", "o30", "o41", "o42"]
};

/** O4 keeps the order they were ticked in, so the first ticked is the main benefit (Questions 16, O4): a tick kept stays where it was, a new one goes last. */
export function offeringChoose(id: OfferingQuestionId, chosen: readonly string[], next: readonly string[]): string[] {
    if (id === "o4") {
        return [...chosen.filter(entry => next.includes(entry)), ...next.filter(entry => !chosen.includes(entry))];
    }
    return [...next];
}

/** The Organisation's activity codes, as the context holds them. */
const codesOf = (context: OfferingContext): readonly string[] => context.activityCodes ?? (context.activityCode ? [context.activityCode] : []);
/** What the codes put first for a Digital product's kind and its Which?. */
const digitalCodes = (context: OfferingContext) => digitalFromCodes(context.country ?? "", codesOf(context));
/** What the codes put first for a Physical product's kind and its Which?. */
const physicalCodes = (context: OfferingContext) => physicalFromCodes(context.country ?? "", codesOf(context));
/** What the codes put first for a Service's end result and Where?. */
const serviceCodes = (context: OfferingContext) => serviceFromCodes(context.country ?? "", codesOf(context));

/** Whether the maker or supplier sends it, so the sending is theirs. */
const otherSends = (answers: OfferingAnswers) => first(answers, "o26s") === "maker";
/** Whether a maker or supplier stands between you and it: another business makes it, or you resell. */
const otherMakes = (answers: OfferingAnswers) => first(answers, "o26") === "resell" || (first(answers, "o26") === "make" && first(answers, "o26m") === "other");

/** Whether you take the money for this Offering yourself (O38): the Segment buys from you, and a download is not handed over only by a marketplace or an app store. */
/**
 * WHETHER YOUR OWN SHOP OR STUDIO SELLS IT (O40's Your own shop or studio; the owner's go 2026-12-24 18:41 UTC+2, "Go on", on the check of the card's filtering):
 * ticked on Which shops sell it?, or, for a Service held at your place where the Segment buys in a shop, Where? At your place, which is that same place. Before,
 * a Service at your place was asked it three times (Where?, Which shops sell it?, How do they book it?), each making the same In Person, Studio / Shop card.
 */
export function ownShopSells(type: string | undefined, answers: OfferingAnswers, buysAt: readonly string[] = []): boolean {
    return (answers.o40 ?? []).includes("own") || buysAt.includes("shop") && ownPlaceAsked(type, answers);
}

/**
 * WHETHER AN EARLIER ANSWER ALREADY NAMES YOUR OWN SHOP OR STUDIO: a Service's Where? At your place (2026-12-24 18:41 UTC+2), or a Physical product's From where?
 * Your shop, studio or workshop, where they pick it up (the owner's "Which shops sell it? Needs to be tailored out", 2026-12-27 03:00 UTC+2). Which shops sell
 * it? then leaves out Your own shop or studio, as the place is asked once.
 */
function ownPlaceAsked(type: string | undefined, answers: OfferingAnswers): boolean {
    const get = answers.o29 ?? [];
    return type === "Service" && (answers.o29w ?? []).includes("yours")
        || type === "Physical product" && get.includes("pickup") && (answers.o29p ?? []).includes("shop");
}

function takesPayment(context: OfferingContext, answers: OfferingAnswers): boolean {
    const from = answers.o29s ?? [];
    // (In a shop, your own takes the money; another business's takes it for you: O40, 2026-12-24.)
    const direct = context.sellsDirect !== false || ownShopSells(context.type, answers, context.buysAt);
    return !!context.type && direct && !(isDigital(context) && (answers.o29 ?? []).includes("download") && from.length > 0 && from.every(id => id === "marketplace" || id === "appstore"));
}

/*
    HOW DO THEY BOOK IT? (O39; owner's go 2026-12-24 14:12 UTC+2, "Build the booking parr"; the plan "Booking an offering", section 5): a Service is booked where one
    sale takes a set time of the founder's day or a place in a group, given live online or in person. A project, words, a retainer and a share are quoted or agreed
    once; a product is bought. The ways to book follow where the Segment buys (the Segment narrows the Offering, owner 2026-12-23 00:05 UTC+2).
*/
const BOOKED_SALES: readonly string[] = ["session", "course", "hours"];
function booked(context: OfferingContext, answers: OfferingAnswers): boolean {
    const get = answers.o29 ?? [];
    return isService(context) && BOOKED_SALES.includes(first(answers, "o25")) && (get.includes("live") || get.includes("inperson"));
}
function bookingOptions(context: OfferingContext, answers: OfferingAnswers): SegmentOption[] {
    if (!booked(context, answers)) {
        return [];
    }
    const at = context.buysAt ?? [];
    const end = first(answers, "o34");
    const inPerson = (answers.o29 ?? []).includes("inperson");
    const sites = at.includes("marketplace") ? (context.marketplaces ?? []).flatMap(id => {
        const site = MARKETPLACES.find(entry => entry.id === id);
        return site && (site.books ?? []).some(kind => kind === end) && (inPerson || !site.inPerson) ? [o(site.id, "On " + site.label)] : [];
    }) : [];
    return [
        ...(at.includes("online") ? [o("page", "On your booking page")] : []),
        ...sites,
        ...(at.includes("direct") ? [o("phone", "By phone, message or email")] : []),
        // (At your place, they can book when they are there (2026-12-24 18:41 UTC+2): Where? alone, as Which shops sell it? no longer asks a Service's own place.)
        ...((answers.o29w ?? []).includes("yours") ? [o("studio", "At your shop or studio")] : [])
    ];
}

/**
 * WHICH SHOPS SELL IT? (O40; owner's go 2026-12-24 14:53 UTC+2, "Ok, build it"). A route the organisation chooses to reach its customers (the owner, 2026-12-27
 * 05:40 UTC+2: "This part examines how to find the customers. If someone finds one of the offering randomly in a store is different than where the organisation
 * focus"; his 05:35 "If that offering was selled to other shops, then the organisation and segment should not be B2B?"). Asked of a business Segment only: a
 * shop that buys it to sell on is that business customer, so a people Segment's card asks no shop (your own place is From where? or Where?, `ownShopSells`).
 * The business card offers the businesses that sell it on to them: distributors or wholesalers, and resellers. Shops that stock it is the Segment itself (its
 * Wholesale Account). Hidden where an earlier answer makes it impossible: a Service, made after the order or a subscription leaves no stock for a distributor.
 * A saved tick stays shown until unticked, its channel kept.
 */
const SELLS_ON: readonly string[] = ["distributors", "resellers"];
function shopOptions(context: OfferingContext, answers: OfferingAnswers): SegmentOption[] {
    const saved = answers.o40 ?? [];
    const noStock = isService(context) || first(answers, "o28") === "subscription" || isPhysical(context) && first(answers, "o27") === "after";
    const offered = isBusiness(context) ? SELLS_ON.filter(id => !(id === "distributors" && noStock)) : [];
    // (A digital product: app and software resellers first.)
    return putFirst(SHOPS, isDigital(context) ? ["resellers"] : [])
        .filter(option => offered.includes(option.id) || saved.includes(option.id) && !(option.id === "own" && ownPlaceAsked(context.type, answers)));
}

/** Whether a question is asked of this Offering (Questions 16, "Asked when"), by its Type and the answers shown above it. */
export function offeringAsks(id: OfferingQuestionId, context: OfferingContext, answers: OfferingAnswers = {}): boolean {
    if (offeringKept(id, context, answers) !== null) {
        return false;
    }
    const sale = first(answers, "o25");
    const get = answers.o29 ?? [];
    switch (id) {
        case "o31": return isDigital(context) || isPhysical(context);
        case "o32": return (isDigital(context) || isPhysical(context)) && first(answers, "o31") !== "";
        case "o36": return isPhysical(context) && CHILDREN_ASKED.includes(first(answers, "o31") + ":" + first(answers, "o32"));
        case "o37": return whatOffered(context, answers).length > 1;
        case "o33": return isDigital(context) && first(answers, "o31") === "software";
        case "o34": return isService(context);
        case "o8": return (context.worries ?? []).some(worry => worry !== SUPPORT_WORRY);
        case "o4": return true;
        case "o25": return isPhysical(context) || isDigital(context) || isService(context);
        case "o25m": return isPhysical(context) && sale === "amount";
        case "o26": return isPhysical(context);
        case "o26m": return isPhysical(context) && first(answers, "o26") === "make";
        case "o26a": case "o26s": return isPhysical(context) && otherMakes(answers);
        case "o27": return isPhysical(context) && first(answers, "o26") !== "resell";
        case "o35": return isService(context);
        case "o28": return isPhysical(context) || isDigital(context) || isService(context);
        case "o28f": return first(answers, "o28") === "subscription";
        case "o29": return isPhysical(context) || isDigital(context) || isService(context);
        case "o29d": return isPhysical(context) && get.includes("delivered");
        case "o20": return isPhysical(context) && get.includes("delivered") && !otherSends(answers);
        case "o29p": return isPhysical(context) && get.includes("pickup");
        case "o29s": return isDigital(context) && get.includes("download");
        case "o29w": return isService(context) && get.includes("inperson");
        case "o22": return isService(context) && get.includes("live");
        // (Not asked where every marketplace they shop on hands over the files itself, as a Fiverr or Upwork delivery: 2026-12-14.)
        case "o21": return isService(context) && get.includes("byyou") && !(marketplaceTerms(context)?.every(entry => entry.files) ?? false);
        // (Where you take the money yourself: not where the Segment buys only on a marketplace or in other shops, nor for a download handed over only by a
        // marketplace or an app store, which take the payment.)
        case "o39": return booked(context, answers) && offeringOptions("o39", context, answers).length > 1;
        // (A business Segment that buys from a shop or supplier; elsewhere only while a saved tick waits to be unticked, 2026-12-27.)
        case "o40": return !!context.type && (context.buysAt ?? []).includes("shop") && shopOptions(context, answers).length > 0;
        case "o38": return takesPayment(context, answers) && offeringOptions("o38", context, answers).length > 1;
        case "o30": return offeringOptions("o30", context, answers).length > 1;
        case "o15": return isPhysical(context) || isService(context);
        case "o41": return occasionsAsked(context, answers) || (answers.o41 ?? []).length > 0;
        case "o42": return oftenAsked(context, answers) || (answers.o42 ?? []).length > 0;
    }
}

/*
    WHICH OCCASIONS DO THEY BUY FOR? AND HOW OFTEN? (O41 and O42; the proposal "Busy & quiet periods in the forecast", B7; owner's go 2027-01-02 17:30 UTC+2;
    Questions 2 s3.1, the tailoring check). Asked only where no answer gives them. O41 is revealed where the Segment shops for sales, seasons or planned gifts,
    and hidden where a certain answer gives the occasion: a need bought out of habit or urgently, a subscription, a minor's school terms, a filing deadline.
    O42 is hidden where a renewal, a course's sessions, a yearly filing or a business buyer's budget gives how often. A saved answer stays shown until cleared.
*/
function certainPattern(context: OfferingContext, answers: OfferingAnswers): boolean {
    const purpose = context.purposes?.[0] ?? "";
    return first(answers, "o28") === "subscription" || first(answers, "o25") === "retainer" || purpose === "compliance" || isBusiness(context);
}
function occasionsAsked(context: OfferingContext, answers: OfferingAnswers): boolean {
    const minor = context.children === "minor" || (context.userStages ?? []).includes("age:minor") || context.segmentAge === "minor";
    const need = context.path === "habit" || context.path === "urgent";
    return !!context.type && (context.trigger ?? []).includes("seasonal") && !certainPattern(context, answers) && !minor && !need;
}
function oftenAsked(context: OfferingContext, answers: OfferingAnswers): boolean {
    const sessions = isService(context) && ["session", "course"].includes(first(answers, "o25"));
    return !!context.type && !certainPattern(context, answers) && !sessions;
}

/** O41's options: people's occasions, then the festivals of each religion the country's census counts as its own group (YearPeriods.ts, the chosen rule). */
const OCCASIONS: readonly SegmentOption[] = [
    o("christmas", "Christmas"), o("blackfriday", "Black Friday & the sales"), o("valentines", "Valentine's Day"), o("mothers", "Mother's & Father's Day"),
    o("birthday", "Birthdays"), o("wedding", "Weddings"), o("newbaby", "A new baby")
];
function occasionOptions(context: OfferingContext): SegmentOption[] {
    const country = context.country ?? "";
    const thanksgiving = country === "US" || country === "CA" ? [o("thanksgiving", "Thanksgiving")] : [];
    const festivals = yearPeriods(country, new Date().getFullYear(), ["festival"]).map(period => o(period.id, period.name));
    return [...OCCASIONS.slice(0, 2), ...thanksgiving, ...OCCASIONS.slice(2), ...festivals];
}
/** O42's options: Interface 3's frequencies, and Once only. */
const BUYS_KIND: readonly SegmentOption[] = [
    o("week", "Every week"), o("month", "Every month"), o("quarter", "Every quarter"), o("twice", "Twice a year"), o("year", "Once a year"), o("once", "Once only")
];

/**
 * AN ANSWER THE CARD WORKS OUT (owner, 2026-12-21 22:48 UTC+2: "an answer the card can work out is kept silently and not shown"): the value kept, or null where the
 * question is asked or has none. It feeds every reader as an answer does.
 */
export function offeringKept(id: OfferingQuestionId, context: OfferingContext, answers: OfferingAnswers = {}): string[] | null {
    const sale = first(answers, "o25");
    const sold = marketplaceTerms(context);
    switch (id) {
        // (A clear activity code leaves one kind, or one Which?: kept, and the next question follows.)
        case "o31": return isPhysical(context) && narrowedKinds(context).length === 1 ? narrowedKinds(context)
            : isDigital(context) && digitalKinds(context).length === 1 ? digitalKinds(context) : null;
        case "o32": return isPhysical(context) && first(answers, "o31") !== "" && narrowedWhich(context, first(answers, "o31")).length === 1
            ? narrowedWhich(context, first(answers, "o31"))
            : isDigital(context) && first(answers, "o31") !== "" && digitalWhich(context, first(answers, "o31")).length === 1 ? digitalWhich(context, first(answers, "o31")) : null;
        // (A Service's codes leave one end result: a cleaning code, A task done for them.)
        case "o34": return isService(context) && serviceEnds(context).length === 1 ? serviceEnds(context) : null;
        // (Beads are sold by weight.)
        case "o25m": {
            const measures = BY_AMOUNT[first(answers, "o31") + ":" + first(answers, "o32")] ?? [];
            return isPhysical(context) && sale === "amount" && measures.length === 1 ? [...measures] : null;
        }
        // (A larger firm's business Segment takes orders at its premises.)
        case "o29d": return isPhysical(context) && (answers.o29 ?? []).includes("delivered") && noLocker(context) ? ["address"] : null;
        // (Who buys says whether it is made for children, where the table says so: childrenKept.)
        case "o36": {
            const asked = isPhysical(context) && CHILDREN_ASKED.includes(first(answers, "o31") + ":" + first(answers, "o32"));
            const kept = asked ? childrenKept(context) : null;
            return kept ? [kept] : null;
        }
        // (A clear activity code leaves one group: kept, and the next question follows.)
        case "o37": {
            const offered = whatOffered(context, answers);
            return offered.length === 1 ? [offered[0].id] : null;
        }
        // (You resell another brand's product: it is in stock before the order.)
        case "o27": return isPhysical(context) && first(answers, "o26") === "resell" ? ["before"] : null;
        case "o28": {
            // (A retainer renews each month; a share of each sale is paid once a sale; a marketplace where nobody subscribes sells once: Etsy, eBay, NOTHS, Folksy.)
            if (isService(context) && sale === "retainer") {
                return ["subscription"];
            }
            // (A Service project is bought once.)
            if (isService(context) && (sale === "share" || sale === "project")) {
                return ["once"];
            }
            return sold && sold.every(entry => !entry.subscribe) && (isPhysical(context) || isDigital(context)) ? ["once"] : null;
        }
        case "o28f": return isService(context) && sale === "retainer" ? ["month"] : null;
        // (Access to it online is used online.)
        case "o29": return isDigital(context) && sale === "access" ? ["online"] : null;
        case "o30": {
            const shown = offeringOptions("o30", context, answers);
            // (An app store subscription can start with a free trial, as the stores' introductory offers do (owner, 2026-12-22, C5): only a one-off app is kept,
            // and the Segment's marketplaces keep it only where one is not an app store.)
            const subscription = isDigital(context) && first(answers, "o28") === "subscription";
            const store = isDigital(context) && (answers.o29s ?? []).includes("appstore") && !subscription;
            const stores = (context.marketplaces ?? []).length > 0 && (context.marketplaces ?? []).every(id => id === "apple" || id === "googleplay");
            // (A marketplace or an app store takes the money at the order; a subscription and a retainer are paid at each renewal, before; a share after the sale.)
            if ((sold && !(stores && subscription)) || store || (isPhysical(context) && first(answers, "o28") === "subscription") || (isService(context) && (sale === "retainer" || first(answers, "o28") === "subscription"))) {
                return ["before"];
            }
            if (isService(context) && sale === "share") {
                return ["after"];
            }
            return shown.length === 1 ? [shown[0].id] : null;
        }
        case "o15": {
            if (isDigital(context)) {
                return ["now"];
            }
            if (isService(context)) {
                // (A session is theirs at once; anything bought on a subscription, a retainer too, has no end: nothing kept, nothing asked.)
                if (first(answers, "o28") === "subscription") {
                    return [];
                }
                return sale === "session" ? ["now"] : null;
            }
            if (!isPhysical(context) || first(answers, "o27") === "after" || otherSends(answers)) {
                return null;
            }
            // (Ready before the order and sent by you: the sending decides it, section 5.2. Customers abroad, one to four weeks; posted or sent by a carrier, within a
            // week; picked up or your own local delivery, straight away.)
            const sending = answers.o20 ?? [];
            if ((context.reach ?? []).includes("countries") && (answers.o29 ?? []).includes("delivered")) {
                return ["weeks"];
            }
            if ((answers.o29 ?? []).includes("delivered") && sending.some(way => way !== "local")) {
                return ["week"];
            }
            return ["now"];
        }
        // (One way to book left: kept, and the next question follows.)
        case "o39": {
            const ways = bookingOptions(context, answers);
            return ways.length === 1 ? [ways[0].id] : null;
        }
        default: return null;
    }
}

/** A question's options for this Offering, in the order its context and the answers above it give. */
export function offeringOptions(id: OfferingQuestionId, context: OfferingContext, answers: OfferingAnswers = {}): readonly SegmentOption[] {
    const sale = first(answers, "o25");
    switch (id) {
        // (In the order of the readers: the activity code, the purposes, the Segment's goals, then who buys (B2C and B2B); the code's first, as it names the trade.)
        case "o31": return isPhysical(context)
            ? narrowTo(putFirst(putFirst(putFirst(PHYSICAL_KIND, physicalSegmentFirst(context).kinds), purposeFirst(context, "kind")), physicalCodes(context).first.map(entry => entry.split(":")[0])), narrowedKinds(context))
            : narrowKeeping(putFirst(putFirst(putFirst(KIND, digitalSegmentFirst(context).kinds), purposeFirst(context, "kind")), digitalCodes(context).first.map(entry => entry.split(":")[0])),
                digitalKinds(context), answers.o31);
        case "o32": {
            const kind = first(answers, "o31");
            if (isPhysical(context)) {
                const listed = narrowTo(putFirst(putFirst(PHYSICAL_WHICH[kind] ?? [], physicalSegmentFirst(context).which), purposeFirst(context, "which", kind)), narrowedWhich(context, kind));
                return putFirst(listed, physicalCodes(context).first.filter(entry => entry.startsWith(kind + ":")).map(entry => entry.split(":")[1]));
            }
            const ordered = narrowKeeping(putFirst(kind === "software" ? putFirst(WHICH[kind] ?? [], digitalSegmentFirst(context).software) : WHICH[kind] ?? [], purposeFirst(context, "which", kind)),
                digitalWhich(context, kind), answers.o32);
            return putFirst(ordered, digitalCodes(context).first.filter(entry => entry.startsWith(kind + ":")).map(entry => entry.split(":")[1]));
        }
        // (A business that is no employer: Yes first for education and health, No first for the others.)
        case "o36": return isBusiness(context) && ["education", "health"].includes(context.industry ?? "") ? YES_NO : isBusiness(context) ? putFirst(YES_NO, ["no"]) : YES_NO;
        case "o37": return whatOffered(context, answers);
        case "o33": return RUNS;
        case "o34": return narrowKeeping(putFirst(putFirst(putFirst(END, serviceSegmentFirst(context)), purposeFirst(context, "end")), serviceCodes(context).first.map(entry => entry.split(":")[0])),
            serviceEnds(context), answers.o34);
        case "o4": return byWeight(COMPETITOR_VALUES, context.valueWeights);
        case "o8": return byWeight(WORRIES.filter(option => option.id !== SUPPORT_WORRY && (context.worries ?? []).includes(option.id)), context.worryWeights);
        case "o25": {
            const all = SALE[context.type] ?? [];
            if (isPhysical(context)) {
                // (Craft supplies by the amount, a kit by the pack: Questions 16, O31 and O32. An amount only for goods sold by measure, or while Which? is open: N4.)
                const key = first(answers, "o31") + ":" + first(answers, "o32");
                const sold = first(answers, "o32") === "" || BY_AMOUNT[key] !== undefined ? all : narrowKeeping(all, ["item", "pack"], answers.o25);
                return putFirst(putFirst(putFirst(sold, buyerFirst(context, "o25")), purposeFirst(context, "sale")), PHYSICAL_SALE_FIRST[key] ?? []);
            }
            if (!isService(context)) {
                // (A business Segment buys software by the seat first.)
                // (Something to read, watch or listen to is a copy or access, and a seat for a team: N7.)
                const read = isDigital(context) && first(answers, "o31") === "read" ? narrowKeeping(all, ["copy", "access", ...(isBusiness(context) ? ["seat"] : [])], answers.o25) : all;
                const byBuyer = putFirst(read, buyerFirst(context, "o25"));
                return putFirst(isDigital(context) && isBusiness(context) && first(answers, "o31") === "software" ? putFirst(byBuyer, ["seat"]) : byBuyer, purposeFirst(context, "sale"));
            }
            // (A Service's one sale follows its end result; a business Segment takes a retainer and a project first, in the order its scale and relationship give.)
            const fit = SALE_BY_END[first(answers, "o34")];
            const listed = fit ? fit.map(entry => all.find(option => option.id === entry)!) : all;
            const business = isBusiness(context) ? putFirst(listed, listed.filter(option => option.id === "retainer" || option.id === "project").map(option => option.id)) : listed;
            return putFirst(putFirst(business, buyerFirst(context, "o25")), purposeFirst(context, "sale"));
        }
        case "o25m": return narrowKeeping(putFirst(MEASURES.map(measure => o(measure.id, measure.label + " (" + (context.country === "US" ? measure.us : measure.metric) + ")")),
            MEASURE_FIRST[first(answers, "o31") + ":" + first(answers, "o32")] ?? []), BY_AMOUNT[first(answers, "o31") + ":" + first(answers, "o32")] ?? [], answers.o25m);
        case "o26": return putFirst(ROLE, roleFromCodes(context.country ?? "", codesOf(context)).first);
        case "o26m": return MAKER;
        case "o26a": return YES_NO;
        case "o26s": return [o("you", "You"), o("maker", first(answers, "o26") === "resell" ? "Your supplier" : "The maker")];
        case "o27": return MADE;
        case "o35": return DOES;
        case "o28": {
            const buy = BUY.map(option => option.id === "subscription" && isBusiness(context) ? { ...option, label: "On a standing order" } : option);
            // (Customers who buy out of habit take a subscription first.)
            return context.path === "habit" ? putFirst(buy, ["subscription"]) : buy;
        }
        // (Every year for a Digital product only, first for a business Segment.)
        // (A larger business (Mid-Market, Enterprise or Public Sector, or no scale chosen) takes every year first; a solopreneur and a small business every month.)
        case "o28f": return isDigital(context) ? (isBusiness(context) && !smallBusiness(context) ? putFirst(OFTEN, ["year"]) : OFTEN)
            : [...OFTEN.filter(option => option.id !== "year"), ...(isPhysical(context) ? [QUARTER] : [])];
        case "o29": {
            const all = GET[context.type] ?? [];
            const fit = isService(context) ? GET_BY_SALE[sale] : undefined;
            return fit ? all.filter(option => fit.includes(option.id)) : all;
        }
        case "o29d": return (noLocker(context) ? narrowKeeping(TO_WHERE, ["address"], answers.o29d) : TO_WHERE).map(option => option.id === "address" && isBusiness(context) ? { ...option, label: "Their premises" } : option);
        case "o20": return putFirst(putFirst(SEND.filter(option => option.id !== "freight" || isBusiness(context)), buyerFirst(context, "o20")), SEND_FIRST[first(answers, "o31") + ":" + first(answers, "o32")] ?? SEND_FIRST[first(answers, "o31")] ?? []);
        case "o29p": return PICKUP;
        // (An app store only for software on a phone or tablet: N11.)
        case "o29s": return first(answers, "o31") === "software" && (answers.o33 ?? []).includes("phone") ? DOWNLOAD : narrowKeeping(DOWNLOAD, ["website", "marketplace"], answers.o29s);
        case "o29w": return putFirst(putFirst(WHERE, buyerFirst(context, "o29w")), serviceCodes(context).first.filter(entry => entry.includes(":")).map(entry => entry.split(":")[1]));
        case "o22": return MEET;
        case "o21": return FILES;
        case "o39": return bookingOptions(context, answers);
        case "o40": return shopOptions(context, answers);
        case "o38": return PAY_METHODS.filter(option => !(option.id === "invoicepo" && context.frame === "people") && !(option.id === "cash" && context.onlineOnly)
            && !(option.id === "bnpl" && context.segmentAge === "minor"));
        case "o30": {
            const invoice = (answers.o38 ?? []).includes("invoicepo");
            const keep = (ids: readonly string[]) => PAY.filter(option => ids.includes(option.id) || (option.id === "invoice" && invoice));
            if (isPhysical(context)) {
                // (Section 5.4: a deposit where it is made after the order; paid when they get it where they pick it up or you deliver it yourself.)
                const at = (answers.o29 ?? []).includes("pickup") || (answers.o20 ?? []).includes("local");
                return keep(["before", ...(first(answers, "o27") === "after" ? ["deposit"] : []), ...(at ? ["after"] : [])])
                    .map(option => option.id === "after" ? { ...option, label: "When they get it" } : option);
            }
            if (isDigital(context)) {
                // (A pack of credits is paid before it is used: the plan, N5.)
                return keep(first(answers, "o28") === "subscription" ? ["before", "trial"] : sale === "credits" ? ["before"] : ["before", "instalments"]);
            }
            return isService(context) ? keep(PAY_BY_SALE[sale] ?? ["before", "deposit", "stages", "after"]) : [];
        }
        case "o15": return LEAD_TIME;
        case "o41": return occasionOptions(context);
        case "o42": return BUYS_KIND;
    }
}

/** A Physical product's one sale, amount and sending put first by its Which? (Questions 16, O31 and O32). */
const PHYSICAL_SALE_FIRST: Readonly<Record<string, readonly string[]>> = { "craft:yarn": ["amount"], "craft:paints": ["amount"], "craft:kits": ["pack"] };
const MEASURE_FIRST: Readonly<Record<string, readonly string[]>> = { "craft:yarn": ["length", "weight"], "craft:paints": ["volume"] };
const SEND_FIRST: Readonly<Record<string, readonly string[]>> = { "home:furniture": ["local", "courier"], jewellery: ["postal"] };

/**
 * What the Segment puts first in a Physical product's kind and Which? (the plan's section "From the Segment and Positioning"): children, Toys, games & baby (a baby,
 * Baby items); a business Segment working on site or on the road, Craft supplies and Sport & outdoor, with Safety gear.
 */
/*
    WHAT A CLEAR ACTIVITY CODE NARROWS A PHYSICAL PRODUCT TO (owner, 2026-12-22 14:23 UTC: "The activity is clear for soft furnishing, so should not be so many options. And
    if there was only one left, then it should appear the next part"): where every goods code of the organisation names its kind, What kind is it? offers those kinds
    alone, and Which? the ones the codes name for that kind; a goods code that names nothing (an online shop, other manufacturing) leaves every option. One option left
    is an answer the card works out (offeringKept): kept, not shown, and the next question follows.
*/
function physicalNarrowed(context: OfferingContext): string[] {
    const country = context.country ?? "";
    const codes = codesOf(context);
    const goods = codes.filter(code => roleFromCodes(country, [code]).first.length > 0);
    const narrowed = goods.map(code => physicalNarrowFromCode(country, code));
    return narrowed.some(answers => answers.length === 0) ? [] : [...new Set(narrowed.flat())];
}
const narrowedKinds = (context: OfferingContext) => [...new Set(physicalNarrowed(context).map(entry => entry.split(":")[0]))];
// (A code naming the kind alone leaves all its Which? options.)
const narrowedWhich = (context: OfferingContext, kind: string) => physicalNarrowed(context).includes(kind) ? []
    : physicalNarrowed(context).filter(entry => entry.startsWith(kind + ":")).map(entry => entry.split(":")[1]);
const narrowTo = (options: readonly SegmentOption[], ids: readonly string[]) => ids.length === 0 ? [...options] : options.filter(option => ids.includes(option.id));
/* (THE PLAN "NARROWING THE OFFERING CARD" (owner's go 2026-12-23 01:09 UTC+2): an option already saved stays shown, so nothing a founder chose disappears.) */
const narrowKeeping = (options: readonly SegmentOption[], ids: readonly string[], saved: readonly string[] = []) =>
    ids.length === 0 ? [...options] : options.filter(option => ids.includes(option.id) || saved.includes(option.id));
/** A Digital product's kinds and Which? the codes leave (N3, N6): empty where nothing is narrowed; a code naming a kind alone leaves all its Which? options. */
const digitalKinds = (context: OfferingContext) => [...new Set(digitalNarrowed(context.country ?? "", codesOf(context)).map(entry => entry.split(":")[0]))];
function digitalWhich(context: OfferingContext, kind: string): string[] {
    const entries = digitalNarrowed(context.country ?? "", codesOf(context)).filter(entry => entry.split(":")[0] === kind);
    return entries.some(entry => !entry.includes(":")) ? [] : entries.map(entry => entry.split(":")[1]);
}
/** A Service's end results the codes' trade groups leave (N2). */
const serviceEnds = (context: OfferingContext) => serviceEndsNarrowed(context.country ?? "", codesOf(context));
/** The Physical Which? sold by an amount, and the measures each is sold by (N4, N8). */
const BY_AMOUNT: Readonly<Record<string, readonly string[]>> = { "craft:yarn": ["length", "weight"], "craft:paints": ["volume", "weight"], "craft:beads": ["weight"] };
/** A Service's ways to pay by its one sale (N5): a retainer and a share are kept (offeringKept). */
const PAY_BY_SALE: Readonly<Record<string, readonly string[]>> = {
    project: ["before", "deposit", "stages", "after"], words: ["before", "deposit", "after"], hours: ["before", "deposit", "after"], session: ["before", "deposit", "after"],
    course: ["before", "deposit", "instalments"]
};

const HANDS_ON = ["farming", "mining", "utilities", "manufacturing", "construction", "transport"];

/** The industries of offices: furniture, storage and electronics first. */
const OFFICES = ["professional", "software", "admin", "finance", "property", "government"];

function physicalSegmentFirst(context: OfferingContext): { kinds: string[]; which: string[] } {
    if (context.children === "baby") {
        return { kinds: ["toys"], which: ["baby"] };
    }
    if (context.children === "child") {
        return { kinds: ["toys"], which: [] };
    }
    if (!isBusiness(context)) {
        return { kinds: [], which: [] };
    }
    // (WHO BUYS, A BUSINESS (the proposal's table "B2C and B2B on every Offering card"): an employer buys clothing and safety gear for its staff; an institution,
    // like a school, toys and furniture; then its industry: hospitality home and tableware, education and health toys and furniture, offices furniture and
    // electronics. A business Segment's people work on site or on the road in the hands-on industries; Where do they mainly work? is asked of people only.)
    const relations = context.relations ?? [];
    const industry = context.industry ?? "";
    const kinds: string[] = [];
    const which: string[] = [];
    if (relations.includes("rel:employer")) {
        kinds.push("clothing", "sport");
        which.push("clothes", "safety");
    }
    if (relations.includes("rel:institution") && industry === "education") {
        kinds.push("toys", "home");
        which.push("furniture");
    }
    if (industry === "hospitality") {
        kinds.push("home");
        which.push("tableware", "soft");
    } else if (industry === "education" || industry === "health") {
        kinds.push("toys", "home");
        which.push("furniture");
    } else if (OFFICES.includes(industry)) {
        kinds.push("home", "electronics");
        which.push("furniture");
    } else if (HANDS_ON.includes(industry)) {
        kinds.push("craft", "sport");
        which.push("safety");
    }
    return { kinds: unique(kinds), which: unique(which) };
}

/** A solopreneur or a small business (Startups & SMBs), as the only scales chosen. */
/** A business Segment of larger firms, with no Solopreneur in its scale: no locker (N10). */
const noLocker = (context: OfferingContext) => isBusiness(context) && (context.scales ?? []).length > 0 && !(context.scales ?? []).includes("solo");
const smallBusiness = (context: OfferingContext) => (context.scales ?? []).length > 0 && (context.scales ?? []).every(scale => scale === "solo" || scale === "smb");

/**
 * WHAT WHO BUYS PUTS FIRST (the proposal's table "B2C and B2B on every Offering card"): by the business buyer's scale, then its relationship to the user, each
 * only ordering. A Segment of people keeps today's order.
 */
function buyerFirst(context: OfferingContext, id: "o25" | "o20" | "o29w"): string[] {
    if (!isBusiness(context)) {
        return [];
    }
    const scales = context.scales ?? [];
    const relations = context.relations ?? [];
    const only = (scale: string) => scales.length > 0 && scales.every(entry => entry === scale);
    const large = scales.length > 0 && scales.every(entry => entry === "mid" || entry === "enterprise");
    const out: string[] = [];
    if (id === "o20") {
        return only("solo") ? ["postal"] : large ? ["freight"] : [];
    }
    if (id === "o29w") {
        // (A business that buys for its own use: at its site.)
        return context.buyer === "direct" || context.buyer === "dual" ? ["theirs"] : [];
    }
    // (What is one sale?: the relationship first, then the scale.)
    if (isPhysical(context)) {
        if (relations.includes("rel:intermediary") || relations.includes("rel:sponsor")) {
            out.push("pack");
        }
        if (only("solo")) {
            out.push("item");
        }
        if (large) {
            out.push("pack", "amount");
        }
    } else if (isDigital(context)) {
        if (relations.includes("rel:employer")) {
            out.push("seat");
        }
        if (relations.includes("rel:sponsor")) {
            out.push("access");
        }
        out.push(...(only("solo") ? ["copy", "seat"] : scales.length > 0 ? ["seat"] : []));
    } else if (isService(context)) {
        if (relations.includes("rel:serving")) {
            out.push("project");
        }
        if (relations.includes("rel:employer") || relations.includes("rel:institution")) {
            out.push("session", "course");
        }
        if (relations.includes("rel:sponsor")) {
            out.push("session");
        }
        out.push(...(only("solo") ? ["hours"] : only("mid") ? ["retainer", "project"] : scales.includes("enterprise") ? ["project", "retainer"] : []));
    }
    return unique(out);
}

/*
    THE PURPOSES ON EVERY OFFERING CARD (the proposal's section "Purpose: on every Offering card"): the purposes the founder chose on Positioning put their options
    first, in the purposes' order, after the activity code and before the Segment's goals. Order only.
*/
type PurposeAt = "kind" | "which" | "sale" | "end";
const PURPOSE_FIRST: Readonly<Record<string, Readonly<Record<string, Partial<Record<PurposeAt, readonly string[]>>>>>> = {
    "Physical product": {
        learning: { kind: ["art", "craft"], which: ["art:books", "craft:kits"] },
        health: { kind: ["beauty", "sport"] },
        gifting: { kind: ["jewellery", "home", "art"], which: ["home:candles", "art:cards"], sale: ["pack"] },
        entertainment: { kind: ["toys"] },
        social: { kind: ["toys"], which: ["toys:games"] },
        productivity: { kind: ["electronics"] },
        creation: { kind: ["craft", "art"] },
        everyday: { kind: ["home", "pets"] },
        protection: { kind: ["sport"], which: ["sport:safety"] },
        compliance: { kind: ["sport"], which: ["sport:safety"] }
    },
    "Digital product": {
        learning: { kind: ["read"], which: ["software:learning"] },
        health: { kind: ["software"], which: ["software:health"] },
        gifting: { kind: ["files"], which: ["files:printables"], sale: ["copy"] },
        entertainment: { which: ["software:games", "read:music", "read:video"] },
        social: { which: ["software:communication", "read:newsletter"] },
        productivity: { which: ["software:business", "files:templates"] },
        growth: { which: ["software:marketing"] },
        creation: { which: ["software:design", "files:fonts", "files:graphics", "files:presets"] },
        everyday: { which: ["software:utilities"] },
        protection: { which: ["software:utilities"] },
        compliance: { which: ["software:finance", "files:templates"] },
        access: { which: ["software:communication"] }
    },
    Service: {
        learning: { end: ["skill"], sale: ["course"] },
        health: { end: ["experience"], sale: ["session"] },
        gifting: { end: ["experience"] },
        entertainment: { end: ["experience"] },
        social: { sale: ["session"] },
        productivity: { end: ["task"] },
        growth: { end: ["advice", "work"] },
        creation: { end: ["skill", "work"] },
        everyday: { end: ["task"] },
        protection: { end: ["advice"] },
        compliance: { end: ["advice"] },
        access: { sale: ["session"] }
    }
};

/** The options the chosen purposes put first, in the purposes' order; for Which?, those of the kind chosen. */
function purposeFirst(context: OfferingContext, at: PurposeAt, kind = ""): string[] {
    const table = PURPOSE_FIRST[context.type] ?? {};
    const ids = (context.purposes ?? []).flatMap(purpose => table[purpose]?.[at] ?? []);
    return unique(at === "which" ? ids.filter(entry => entry.startsWith(kind + ":")).map(entry => entry.split(":")[1]) : ids);
}

/** What is it?'s groups as the card offers them: those of the country, the activity code's first, narrowed where the codes name only some. */
function whatOffered(context: OfferingContext, answers: OfferingAnswers): SegmentOption[] {
    const groups = whatGroups(context, answers);
    if (groups.length === 0) {
        return [];
    }
    const codes = whatFromCodes(context.country ?? "", codesOf(context), first(answers, "o31") + ":" + first(answers, "o32"));
    const narrowed = narrowTo(groups, codes.narrow);
    return putFirst((narrowed.length > 0 ? narrowed : groups).map(({ id, label }) => ({ id, label })), codes.first);
}

/**
 * IS IT MADE FOR CHILDREN?, FROM WHO BUYS (the proposal's table "Is it made for children?: who the customer is"; owner, 2026-12-22 16:16 UTC: "The segment age
 * defines the customer. And the positioning the buyer's category"): "yes" or "no" where it follows, null where it is asked.
 */
function childrenKept(context: OfferingContext): "yes" | "no" | null {
    if (isBusiness(context)) {
        // (An employer buys for its staff, who are adults; any other business may buy for children: a nursery, a shop.)
        const relations = context.relations ?? [];
        return relations.length > 0 && relations.every(relation => relation === "rel:employer") ? "no" : null;
    }
    if (context.buyer === "direct") {
        if (context.segmentAge) {
            return context.segmentAge === "minor" ? "yes" : "no";
        }
        const stages = context.lifeStages ?? [];
        return stages.length > 0 && stages.every(stage => stage === "adult" || stage === "senior") ? "no" : null;
    }
    if (context.buyer === "proxy") {
        if (context.userAge) {
            return ["baby", "child", "teen"].includes(context.userAge) ? "yes" : "no";
        }
        const users = context.userStages ?? [];
        if (users.length === 0) {
            return null;
        }
        return users.every(stage => stage === "age:minor") ? "yes" : users.includes("age:minor") ? null : "no";
    }
    // (A DUAL-INTENT BUYER buys for themselves and for others (F3, the plan "Segment card & Business System unlock", owner's go 2026-12-23 16:44 UTC+2): a minor on
    // either side is Yes; both sides adult or senior, No; otherwise it is asked.)
    const buyer = context.segmentAge ? (context.segmentAge === "minor" ? "yes" : "no")
        : (context.lifeStages ?? []).length > 0 && (context.lifeStages ?? []).every(stage => stage === "adult" || stage === "senior") ? "no" : null;
    const users = context.userStages ?? [];
    const user = context.userAge ? (["baby", "child", "teen"].includes(context.userAge) ? "yes" : "no")
        : users.length === 0 ? null : users.every(stage => stage === "age:minor") ? "yes" : users.includes("age:minor") ? null : "no";
    return buyer === "yes" || user === "yes" ? "yes" : buyer === "no" && user === "no" ? "no" : null;
}

/*
    A DIGITAL PRODUCT'S AND A SERVICE'S ORDER FROM THE SEGMENT (the plan "Physical product: Function questions", section "Digital product and Service: the same check"; owner's
    go 2026-12-22 12:25 UTC): the Profiles' goals (E1), each by its rating, then children, then a business Segment. Order only: nothing is hidden or started.
*/
const GOAL_KIND: Readonly<Record<string, readonly string[]>> = {
    "learn-something-new": ["read"], "win-customers-or-earn-more": ["software"], "save-time-money": ["software"], "meet-a-requirement": ["software"], "express-who-they-are": ["files"]
};
const GOAL_SOFTWARE: Readonly<Record<string, readonly string[]>> = {
    "win-customers-or-earn-more": ["marketing"], "save-time-money": ["business"], "meet-a-requirement": ["finance"], "learn-something-new": ["learning"], "enjoy-themselves": ["games"],
    "express-who-they-are": ["design"]
};
const GOAL_END: Readonly<Record<string, readonly string[]>> = {
    "learn-something-new": ["skill"], "enjoy-themselves": ["experience"], "get-a-problem-fixed": ["task"], "save-time-money": ["task"], "meet-a-requirement": ["advice", "work"],
    "win-customers-or-earn-more": ["advice", "work"]
};
/** The ids the Profiles' goals give, the goal weighed most first. */
function byGoals(context: OfferingContext, table: Readonly<Record<string, readonly string[]>>): string[] {
    const weights = context.goalWeights ?? {};
    return Object.keys(weights).filter(goal => table[goal]).sort((a, b) => weights[b] - weights[a]).flatMap(goal => table[goal]);
}
const unique = (ids: readonly string[]) => [...new Set(ids)];

function digitalSegmentFirst(context: OfferingContext): { kinds: string[]; software: string[] } {
    return {
        kinds: unique([...byGoals(context, GOAL_KIND), ...(isBusiness(context) ? ["software", "files"] : [])]),
        // (An institution, such as a school, takes learning software first.)
        software: unique([...(context.children ? ["learning", "games"] : []), ...byGoals(context, GOAL_SOFTWARE), ...(isBusiness(context) && (context.relations ?? []).includes("rel:institution") ? ["learning"] : [])])
    };
}

function serviceSegmentFirst(context: OfferingContext): string[] {
    // (A business: work made for them first for a business serving its clients, a task done for them for a solopreneur, else advice, work and task.)
    const relations = context.relations ?? [];
    const business = !isBusiness(context) ? [] : [...(relations.includes("rel:serving") ? ["work"] : []), ...(smallBusiness(context) && (context.scales ?? []).every(scale => scale === "solo") ? ["task"] : []), "advice", "work", "task"];
    return unique([...(context.children ? ["skill"] : []), ...byGoals(context, GOAL_END), ...business]);
}

/** What the Segment's reach puts first in How is it sent? (owner, 2026-11-17). */
const REACH_FIRST: Readonly<Record<string, readonly string[]>> = { city: ["local"], country: ["postal", "courier"], countries: ["courier"] };

/**
 * WHEN WHERE THE CUSTOMERS ARE AND HOW THEY GET IT DO NOT FIT (owner, 2026-11-17): customers in several countries or anywhere online, and an Offering given only in
 * person or picked up. Null where they fit.
 */
export function offeringReachNote(answers: OfferingAnswers, context: OfferingContext): string | null {
    const reach = context.reach ?? [];
    const ways = answers.o29 ?? [];
    const far = reach.includes("countries") ? "live in several countries" : reach.includes("online") ? "are anywhere online" : "";
    if (!far || ways.length === 0 || !ways.every(way => way === "inperson" || way === "pickup")) {
        return null;
    }
    return "Your customers " + far + ", and this Offering is " + (ways.includes("inperson") ? "given in person" : "picked up") + ". Add a live online session or delivery, or narrow where your customers are.";
}

/** How long's bands in weeks, the most each allows (Straight away: none), and the next band's words for what to tell customers (owner, 2026-11-17). */
export const LEAD_TIME_WEEKS: Readonly<Record<string, { weeks: number; expect: string; tell: string }>> = {
    now: { weeks: 0, expect: "straight away", tell: "within a week" },
    week: { weeks: 1, expect: "within a week", tell: "1 to 4 weeks" },
    weeks: { weeks: 4, expect: "within four weeks", tell: "1 to 3 months" },
    months: { weeks: 13, expect: "within three months", tell: "longer than three months" }
};
/** The weeks each way of sending takes, about (owner, 2026-11-17): your own local delivery the same week. */
export const SENDING_WEEKS: Readonly<Record<string, number>> = { courier: 1, postal: 1, local: 0, fulfilment: 1, freight: 1 };

/** Options no longer offered whose saved answer still shows until it is unticked: a saved "A download link" (2026-11-16). */
const OFFERING_RETIRED: Readonly<Partial<Record<OfferingQuestionId, readonly SegmentOption[]>>> = {
    o21: [o("link", "A download link")],
    // (A fulfilment service sends orders for you, so it is no way of sending: owner, 2026-12-23 01:38 UTC+2, the card "What should happen to 'A fulfilment service'?".)
    o20: [o("fulfilment", "A fulfilment service")]
};

/**
 * A question's options as the card shows them: those offered, in the order the answers above and the Segment give, then a retired option still saved (OFFERING_RETIRED),
 * so it shows until it is unticked.
 */
export function offeringOptionsWith(id: OfferingQuestionId, context: OfferingContext, chosen: readonly string[] = [], answers: OfferingAnswers = {}): readonly SegmentOption[] {
    let listed: readonly SegmentOption[] = offeringOptions(id, context, answers);
    if (id === "o20") {
        // (THE SEGMENT'S REACH ORDERS HOW IT IS SENT, a rural area puts the post and couriers first, working at home your own local delivery; never locked.)
        const ranked = [...new Set([...(context.reach ?? []).flatMap(reach => REACH_FIRST[reach] ?? []), ...(context.area === "1" || context.area === "2" ? ["postal", "courier"] : []),
            ...(context.workenv === "remote" ? ["local"] : [])])];
        listed = putFirst(listed, ranked);
    }
    const retired = (OFFERING_RETIRED[id] ?? []).filter(option => chosen.includes(option.id));
    return retired.length > 0 ? [...listed, ...retired] : listed;
}

/**
 * Who a question is about on a Segment whose buyer is Proxy (2026-11-09): how they get it and how long until they have it are the end user's; how they buy and pay,
 * and what matters most (O4, as K8), the buyer's. A Direct or Dual-Intent buyer (who uses it too) keeps the words as written. And the country in "made outside".
 */
export function offeringWho(id: OfferingQuestionId, label: string, context: Pick<OfferingContext, "endsUser" | "dual" | "country">, answers: OfferingAnswers = {}): string {
    if (id === "o26a") {
        const where = COUNTRY_WORDS[context.country ?? ""] ?? "your country";
        return first(answers, "o26") === "resell" ? "Is your supplier outside " + where + "?" : label.replace("{country}", where);
    }
    if (!context.endsUser || context.dual) {
        return label;
    }
    switch (id) {
        case "o15": return label.replace("until they have", "until your end users have");
        case "o29": return label.replace("do they get", "do your end users get");
        case "o28": return label.replace("do they buy", "do your buyers buy");
        case "o30": return label.replace("do they pay", "do your buyers pay");
        case "o39": return label.replace("do they book", "do your buyers book");
        // What matters most to the buyer, who chooses (owner, 2026-11-09), as K8 reads the buyer's B1.
        case "o4": return label.replace("your customers", "your buyers");
        default: return label;
    }
}

/** Positioning's differentiation, through the value crosswalk (Research 3, 5.2a), as O4's starting ticks (at most three). */
const CROSSWALK: Record<string, readonly string[]> = {
    cost: ["lower-price"],
    convenience: ["speed", "ease-and-convenience"],
    compliance: ["safety-and-low-risk", "trust-and-reputation"],
    premium: ["quality-and-results", "shared-values-or-identity"],
    // The nearest L1 options (owner, 2026-11-08): L1 has no option of their own.
    performance: ["quality-and-results", "expert-knowledge"],
    ecosystem: ["ease-and-convenience"],
    // Personal Service & Relationship (2026-11-08): Personalisation and Support.
    personal: ["a-service-made-for-them", "good-support"]
};
/**
 * The buyer's outcome (Positioning's question 9 until 2026-11-08; O4 is its one owner now, owner: "Move all three"), through the same crosswalk (Research 3, 5.2a): each of its four options has
 * its value in L1 already, so O4 needed no new option; a saved outcome starts O4's ticks after the differentiation's.
 */
const OUTCOME_CROSSWALK: Record<string, readonly string[]> = {
    savings: ["lower-price"],
    time: ["speed", "ease-and-convenience"],
    assurance: ["safety-and-low-risk", "trust-and-reputation"],
    prestige: ["quality-and-results", "shared-values-or-identity"]
};

/** A Digital product's one sale, put first by the answers before it (section 11). */
function digitalSaleStart(answers: OfferingAnswers, context: OfferingContext): string {
    const which = first(answers, "o32");
    if (first(answers, "o31") === "software") {
        if (isBusiness(context)) {
            return "seat";
        }
        return (answers.o33 ?? []).length > 0 && (answers.o33 ?? []).every(place => place === "browser") ? "access" : "copy";
    }
    return which === "fonts" ? "seat" : which === "stock" ? "credits" : ["course", "newsletter", "video"].includes(which) ? "access" : "copy";
}

/** The start of a question never answered, from the context and the answers shown above it; "" where it has none. */
function offeringStart(id: OfferingQuestionId, context: OfferingContext, answers: OfferingAnswers): string[] {
    const options = offeringOptions(id, context, answers);
    const offered = (option: string | undefined) => option !== undefined && options.some(entry => entry.id === option) ? [option] : [];
    switch (id) {
        case "o4": return [...new Set([...(context.differentiation ?? []).flatMap(entry => CROSSWALK[entry] ?? []), ...(context.outcome ?? []).flatMap(entry => OUTCOME_CROSSWALK[entry] ?? [])])].slice(0, 3);
        case "o31": return offered((isPhysical(context) ? physicalCodes(context) : digitalCodes(context)).start?.split(":")[0]);
        case "o32": {
            const start = (isPhysical(context) ? physicalCodes(context) : digitalCodes(context)).start;
            return start?.startsWith(first(answers, "o31") + ":") ? offered(start.split(":")[1]) : [];
        }
        // (Children in the Segment: minors are under 14 in GB and Ireland only.)
        case "o36": return context.children === "baby" || context.children === "child" || (context.children === "minor" && ["GB", "IE"].includes(context.country ?? "")) ? ["yes"] : ["no"];
        // (A toy's age group from the end user's age: a baby, under 3; a child or a teenager, 3 and over.)
        case "o37": return context.userAge === "baby" ? offered("under3") : ["child", "teen"].includes(context.userAge ?? "") ? offered("over3") : [];
        case "o34": return offered(serviceCodes(context).start?.split(":")[0]);
        case "o25": return isPhysical(context) ? [options[0]?.id ?? "item"] : isDigital(context) ? (first(answers, "o31") ? offered(digitalSaleStart(answers, context)) : []) : first(answers, "o34") ? offered(options[0]?.id) : [];
        case "o26": return offered(roleFromCodes(context.country ?? "", codesOf(context)).start);
        case "o26m": return ["own"];
        case "o26a": return ["no"];
        case "o26s": return ["you"];
        case "o27": return first(answers, "o31") + ":" + first(answers, "o32") === "home:furniture" ? ["after"] : ["before"];
        case "o35": return ["own"];
        case "o28": {
            if (isDigital(context)) {
                return first(answers, "o25") === "copy" ? ["once"] : first(answers, "o25") === "access" ? ["subscription"] : [];
            }
            return context.path === "habit" && isPhysical(context) ? ["subscription"] : ["once"];
        }
        case "o28f": return [options[0]?.id === "year" ? "year" : "month"];
        case "o29": return isPhysical(context) ? ["delivered"] : isDigital(context) ? (first(answers, "o25") === "copy" ? ["download"] : []) : [];
        case "o29d": return ["address"];
        case "o20": {
            // (THE SEGMENT'S REACH STARTS ONE (3.9; owner, 2026-11-17 08:38): a city, your own local delivery; a country, the post; several countries, a courier.)
            const sending: Readonly<Record<string, string>> = { city: "local", country: "postal", countries: "courier" };
            return offered((context.reach ?? []).map(reach => sending[reach]).find(Boolean));
        }
        case "o29p": return ["shop"];
        case "o29s": {
            // (On a phone or tablet, an app store; a Segment that buys on a marketplace, a marketplace; else your website.)
            return (answers.o33 ?? []).includes("phone") ? ["appstore"] : (context.marketplaces ?? []).length > 0 ? ["marketplace"] : ["website"];
        }
        case "o29w": {
            const where = serviceCodes(context).first.filter(entry => entry.includes(":")).map(entry => entry.split(":")[1]);
            return where.length === 1 ? where : [];
        }
        // (Their own booking page first, the most popular way to book; the plan "Booking an offering", section 2.)
        case "o39": return offered("page");
        case "o40": return (context.shopStart ?? []).filter(entry => options.some(option => option.id === entry));
        case "o38": return (context.payStart ?? []).filter(entry => options.some(option => option.id === entry));
        // (A project starts with a deposit; everything else is paid before they get it.)
        case "o30": return offered(isService(context) && first(answers, "o25") === "project" ? "deposit" : "before");
        default: return [];
    }
}

/** The questions whose ticks may be saved as none: unticked, they stay unticked rather than follow their start again (OFFERING_TICK_STARTS, foundationPage.ts). */
const TICK_STARTS: readonly string[] = ["o20", "o38", "o39", "o40"];

/**
 * The answers as the card shows them, in the card's order: an answer the card works out (offeringKept), else the one saved where the question is asked and its options
 * hold it, else its start. An answer to a question not asked, or an option not offered, is dropped.
 */
export function offeringShown(saved: OfferingAnswers, context: OfferingContext): OfferingAnswers {
    const shown: OfferingAnswers = {};
    for (const question of OFFERING_QUESTIONS) {
        const id = question.id;
        const kept = offeringKept(id, context, shown);
        if (kept !== null) {
            if (kept.length > 0) {
                shown[id] = kept;
            }
            continue;
        }
        // (Its own saved answer too: a saved tick no longer offered keeps its question shown until unticked, as Which shops sell it? on a people Segment.)
        if (!offeringAsks(id, context, id in saved ? { ...shown, [id]: saved[id] ?? [] } : shown)) {
            continue;
        }
        const offered = [...offeringOptions(id, context, { ...shown, [id]: saved[id] ?? [] }), ...(OFFERING_RETIRED[id] ?? [])].map(option => option.id);
        const chosen = (saved[id] ?? []).filter(entry => offered.includes(entry));
        const answered = id in saved && (chosen.length > 0 || TICK_STARTS.includes(id) && (saved[id] ?? []).length === 0);
        const value = answered ? chosen : offeringStart(id, context, shown);
        if (value.length > 0) {
            shown[id] = value;
            if (question.other && value.includes("other") && saved[id + "-other"]) {
                shown[id + "-other"] = saved[id + "-other"];
            }
        }
    }
    return shown;
}

/** The option's words for a printed answer (the documents and the export): the questions asked, not those the card works out. */
export function offeringAnswerLines(answers: OfferingAnswers, context: OfferingContext): { label: string; value: string }[] {
    const all = { ...context, worries: WORRIES.map(option => option.id) };
    return OFFERING_QUESTIONS.filter(question => (answers[question.id] ?? []).length > 0 && offeringKept(question.id, all, answers) === null).map(question => ({
        label: offeringWho(question.id, question.label, { country: context.country }, answers),
        value: (answers[question.id] ?? []).map(id => offeringOptionsWith(question.id, all, answers[question.id], answers).find(option => option.id === id)?.label ?? id).join(", ")
    }));
}

/* ---- The Value Proposition's draft (Questions 15, 1; the phrases, Research 3, 5.2d) ---- */

/** Each goal (L4, E1) after "and want to …", and each frustration (L3, E2) after "who …" (Research 3, 5.2d): hidden, only the draft reads them. */
const GOAL_PHRASES: Record<string, string> = {
    "get-easier-access": "get easier access", "express-who-they-are": "express themselves", "win-customers-or-earn-more": "grow their income",
    // (Stay within the rules merged into Meet a requirement, 2026-11-08: the phrase covers both.)
    "meet-a-requirement": "meet their obligations", "learn-something-new": "learn and grow",
    "save-time-money": "save time and money", "get-a-problem-fixed": "get a problem fixed", "enjoy-themselves": "enjoy themselves"
};
const FRUSTRATION_PHRASES: Record<string, string> = {
    "it-costs-too-much": "find it too costly", "it-takes-too-long": "wait too long", "the-quality-is-inconsistent": "get uneven results",
    "it-is-hard-to-find-someone-they-trust": "struggle to find someone they trust", "they-lack-the-know-how": "worry about getting it wrong",
    "they-have-no-time-or-capacity": "lack the time or people", "it-is-too-complicated": "find it too complicated"
};

/** The highest-rated option of a Profile question across the Segment's Profiles; ties, and ticks unrated, in the list's order. */
export function highestRated(profiles: readonly Record<string, string[]>[], id: "e1" | "e2" | "functional"): string | undefined {
    const question = PROFILE_QUESTIONS.find(entry => entry.id === id);
    if (!question) {
        return undefined;
    }
    let best: { option: string; point: number; order: number } | undefined;
    question.options.forEach((option, order) => {
        const ticked = profiles.filter(answers => (answers[id] ?? []).includes(option.id));
        if (ticked.length === 0) {
            return;
        }
        const point = Math.max(0, ...ticked.map(answers => profileRatings(answers, question)[option.id] ?? 0));
        if (!best || point > best.point) {
            best = { option: option.id, point, order };
        }
    });
    return best?.option;
}

/**
 * THE SUPPORT PROMISE (owner, 2026-11-17), on the Offering's relationship card (Customer Engagement): how soon customers hear back, the Segment's How fast do you reply?
 * (its Support & Communication; O16 until 2026-12-17); null with No set time or no answer.
 */
export function supportPromise(segmentAnswers: Readonly<Record<string, string[] | undefined>>): string | null {
    const words: Record<string, string> = { sameday: "the same day", oneday: "within one working day", fewdays: "within a few days" };
    const reply = words[segmentAnswers.reply?.[0] ?? ""];
    return reply ? "Support promise: you reply " + reply + "." : null;
}

/** The functional jobs (the Profile's Needs) in the draft, after "that" (Questions 15, 1; owner, 2026-11-17). */
const JOB_PHRASES: Readonly<Record<string, string>> = {
    organisation: "keeps things in order", integration: "works with the tools they already use", connection: "helps them reach other people",
    information: "gives them the answers they need", variety: "gives them more options"
};
/** The end user's outcome (E4) in the draft's closing sentence: "Their end users get comfort and ease." */
const OUTCOME_PHRASES: Readonly<Record<string, string>> = {
    enjoy: "enjoyment and fun", comfort: "comfort and ease", safety: "safety and care", learning: "learning and growth", belong: "looks and belonging", practical: "practical use"
};

/** How each form reads after "is" in the draft. */
const FORM_WORDS: Readonly<Record<string, string>> = { physical: "a physical product", digital: "a digital product", classes: "a class or course" };

/** "a physical product", "a class or course": the Offering's form (its Type, a skill learnt in a session or a course), else its Type, as it reads after "is". */
function formWords(offering: BusinessOfferingValue, answers: OfferingAnswers): string {
    const form = FORM_WORDS[offeringFormOf({ category: offering.category, questions: answers })];
    if (form) {
        return form;
    }
    const type = offering.category === "Other" ? "offering" : offering.category.toLowerCase();
    return (/^[aeiou]/i.test(type) ? "an " : "a ") + type;
}

/**
 * Whether the draft is offered (Questions 15, 1): the Segment has a name, a Profile has answered E2 or holds a functional need, and an Offering has a Type.
 */
export function draftOffered(segment: BusinessCustomerSegmentValue): boolean {
    return segment.name.trim().length > 0
        && segment.profiles.some(profile => (profile.questions?.e2 ?? []).length > 0 || profile.needs.functional.some(need => need.trim()))
        && segment.offerings.some(offering => offering.category.trim().length > 0);
}

/**
 * The draft sentence for one Offering (Questions 15, 1): "For [Segment] who [frustration] and want to [goal], [Offering] is [form] that offers [benefit], and
 * it stands out for [the clear opening]." The goal and frustration are the highest-rated across the Profiles, in their draft phrases; a blank whose
 * answer is missing stays in square brackets; with no clear opening the sentence ends after the benefit. A Segment with an end user reads "For [Segment] whose end users
 * [frustration] and want to [goal]": E1 and E2 are the end user's there (Questions 13, 2.1).
 */
export function valuePropositionDraft(segment: BusinessCustomerSegmentValue, offering: BusinessOfferingValue, answers: OfferingAnswers, context: OfferingContext,
    profileAnswers: readonly Record<string, string[]>[] = segment.profiles.map(profile => profile.questions ?? {}), userAnswers: readonly Record<string, string[]>[] = []): string {
    const profiles = [...profileAnswers];
    const goal = highestRated(profiles, "e1");
    const frustration = highestRated(profiles, "e2");
    // (THE JOB IT DOES (the Needs' functional ticks, the highest rated) and, with an end user, THE END USER'S OUTCOME (E4), the first ticked; owner, 2026-11-17.)
    const job = highestRated(profiles, "functional");
    const outcome = userAnswers.flatMap(entry => entry.outcome ?? []).find(id => OUTCOME_PHRASES[id]);
    const benefit = answers.o4?.[0];
    const name = offering.name.trim() || "[the Offering's name]";
    // A Segment with an end user (Proxy or Dual-Intent): the goal and the frustration are the end user's (Questions 13, 2.1), so the sentence says whose ("whose end users").
    const sentence = "For " + segment.name.trim() + (context.endsUser ? " whose end users " : " who ") + (frustration ? FRUSTRATION_PHRASES[frustration] ?? "[a frustration]" : "[a frustration]")
        + " and want to " + (goal ? GOAL_PHRASES[goal] ?? "[a goal]" : "[a goal]") + ", " + name + " is " + formWords(offering, answers)
        + " that " + (job && JOB_PHRASES[job] ? JOB_PHRASES[job] + " and " : "") + "offers " + (benefit ? valueInSentence(benefit) : "[its main benefit]");
    const clear = clearOpenings(profiles, segment.competitors.map(competitor => competitor.questions ?? {}));
    return sentence + (clear.length > 0 ? ", and it stands out for " + valueInSentence(clear[0]) : "") + "."
        + (context.endsUser && outcome ? " Their end users get " + OUTCOME_PHRASES[outcome] + "." : "");
}

/* ---- The Value Proposition's open items (Questions 15, 2) ---- */

/**
 * The values that do not match (the one function for both items, so the Value Proposition and the Review say the same): what the Profiles care about
 * (B1) that no Offering does best (O4), and what an Offering claims (O4) that no Profile cares about (B1).
 */
export function valueMismatch(profiles: readonly Record<string, string[]>[], offerings: readonly { name: string; answers: OfferingAnswers }[]): { unmet: string[]; unwanted: { offering: string; values: string[] }[] } {
    const cared = new Set(profiles.flatMap(answers => answers.b1 ?? []));
    const given = new Set(offerings.flatMap(offering => offering.answers.o4 ?? []));
    return {
        unmet: COMPETITOR_VALUES.map(value => value.id).filter(id => cared.has(id) && !given.has(id)),
        unwanted: offerings.map(offering => ({ offering: offering.name, values: (offering.answers.o4 ?? []).filter(id => !cared.has(id)) })).filter(entry => entry.values.length > 0)
    };
}

/** One open item: its kind (Questions 15's name) and what it says. */
export interface OpenItem {
    kind: "Unmet value" | "Unwanted benefit" | "Unanswered need" | "Unused offering" | "Worry left open";
    text: string;
    /** What it is about, in its own words (a value, a need, a worry): the Objective a draft names (openItemObjective). */
    about?: string;
}

/** An open item as an Objective's name (P9; owner, 2026-11-18 03:01, "All, P1 to P9"): "Lead on good support", "Address \"…\"", "Answer the worry about …"; null for the items that ask to undo, not to do. */
export function openItemObjective(item: OpenItem): string | null {
    const about = item.about ?? "";
    switch (item.kind) {
        case "Unmet value": return about ? "Lead on " + about.charAt(0).toLowerCase() + about.slice(1) : null;
        case "Unanswered need": return about ? "Address \"" + about + "\"" : null;
        case "Worry left open": return about ? "Answer the worry about " + about.charAt(0).toLowerCase() + about.slice(1) : null;
        default: return null;
    }
}

const valueWord = (id: string) => COMPETITOR_VALUES.find(value => value.id === id)?.label ?? id;
const worryWord = (id: string) => WORRIES.find(option => option.id === id)?.label ?? id;

/**
 * The open items of a Segment (Questions 15, 2): gaps between what its customers want and what its Offerings give, reminders not errors. `answers` are each
 * Offering's answers as its card shows them (offeringShown), in the Segment's order; `profileAnswers` each Profile's, as its card shows them (EffectiveAnswers.ts).
 */
export function valuePropositionOpenItems(segment: BusinessCustomerSegmentValue, answers: readonly OfferingAnswers[],
    profileAnswers: readonly Record<string, string[]>[] = segment.profiles.map(profile => profile.questions ?? {})): OpenItem[] {
    const profiles = [...profileAnswers];
    const named = (offering: BusinessOfferingValue, at: number) => offering.name.trim() || "Offering " + (at + 1);
    const items: OpenItem[] = [];
    const mismatch = valueMismatch(profiles, segment.offerings.map((offering, at) => ({ name: named(offering, at), answers: answers[at] ?? {} })));
    for (const value of mismatch.unmet) {
        items.push({ kind: "Unmet value", text: "Your Profiles care about " + valueWord(value) + ", and no Offering does it best.", about: valueWord(value) });
    }
    // An unwanted benefit is one the user ticked: O4's starting ticks (from the Differentiation) are not counted until saved (owner, 2026-11-08).
    const saved = segment.offerings.map((offering, at) => ({ name: named(offering, at), answers: { o4: (offering.questions?.o4 ?? []).filter(id => (answers[at]?.o4 ?? []).includes(id)) } }));
    for (const entry of valueMismatch(profiles, saved).unwanted) {
        items.push({ kind: "Unwanted benefit", text: entry.offering + " does " + entry.values.map(valueWord).join(" and ") + " best, which no Profile ticks as what matters most." });
    }
    const ticked = new Set(segment.offerings.flatMap(offering => offering.needsAddressed));
    const functional = businessSegmentFunctionalItems(segment);
    for (const item of functional) {
        if (!item.ids.some(id => ticked.has(id))) {
            items.push({ kind: "Unanswered need", text: "\"" + item.text + "\" is not addressed by any Offering.", about: item.text });
        }
    }
    const segmentIds = new Set(functional.flatMap(item => item.ids));
    segment.offerings.forEach((offering, at) => {
        if (offering.category.trim() && !offering.needsAddressed.some(id => segmentIds.has(id))) {
            items.push({ kind: "Unused offering", text: named(offering, at) + " addresses none of this Segment's needs." });
        }
    });
    const answered = new Set(answers.flatMap(entry => entry.o8 ?? []));
    // (Support is answered by any way to reach the business for help, the Segment's Support & Communication: owner, 2026-12-17.)
    if ((segment.questions?.help ?? []).length > 0) {
        answered.add(SUPPORT_WORRY);
    }
    const worries = [...new Set(profiles.flatMap(entry => entry.e3 ?? []))];
    for (const worry of WORRIES.map(option => option.id).filter(id => worries.includes(id) && !answered.has(id))) {
        items.push({ kind: "Worry left open", text: "Your Profiles worry about " + worryWord(worry) + ", and no Offering answers it.", about: worryWord(worry) });
    }
    return items;
}
