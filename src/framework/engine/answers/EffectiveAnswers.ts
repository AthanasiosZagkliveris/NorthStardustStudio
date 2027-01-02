/**
 * THE EFFECTIVE ANSWERS of a Segment, a Profile and an Offering (Questions 12, 13 and 16; owner, 2026-11-08: "App follows the docs"): what is saved where the user set it,
 * otherwise the starting value the card shows. Only the fields the user set are saved; every other field keeps following its source answers. The one place every reader
 * of Page 1's answers goes through, so they cannot drift apart:
 * - Page 1's cards and the Value Proposition's draft and open items (editors/foundation/useFoundationSubsections.tsx): the Profile's, its end user's and the Offering's
 *   answers, offeringContextOf and withFieldSet.
 * - The Business Plan (BusinessDocuments.ts): the Offering's answers. The export (ExportRenderers.ts): the Profile's, its end user's and the Offering's.
 * - The Review (OpenItems.ts): the Offering's O3.
 * - The later pages (specifications/03-business-system/README.md, "What each later page reads from Page 1"): offeringStartsById for Page 2's Customers Buy
 *   (engagement/useEngagementDemand.tsx), Page 3's Delivery (capability/useCapabilityActivityAndDelivery.tsx) and Page 5's revenue stream
 *   (FinancialSustainabilityEditor.tsx).
 * The Segment's answers (effectiveSegmentAnswers) are read here only, by offeringContextOf.
 */
import type { BusinessCustomerProfileValue, BusinessCustomerSegmentValue, BusinessOfferingValue } from "./AnswerBusinessFoundation.ts";
import { type OfferingAnswers, type OfferingContext, offeringFormOf, offeringOptions, offeringInSessions, offeringShown, SENDING_WEEKS } from "../choices/OfferingQuestions.ts";
import { profileShown, profileUserShown } from "../choices/ProfileQuestions.ts";
import { type SegmentIdentity, segmentContextFor, segmentIsBusiness, segmentPositioningShown } from "../SegmentContext.ts";
import type { CompetitorBusiness } from "../choices/CompetitorQuestions.ts";
import { type CompetitorMarketplaceFor, SEGMENT_QUESTIONS, type SegmentAnswers, type SegmentOption, competitorMarketplaceList, segmentOptions, segmentSettle, sellsDirectly } from "../choices/SegmentQuestions.ts";
import { sameTask } from "./sameTask.ts";

/**
 * WHERE HELP CAN REACH THE SEGMENT'S CUSTOMERS (the Support & Communication's tailored ticks; owner, 2026-12-17): its Profiles name a social platform (C2) or a
 * community (C3), and how much help they want before buying (D2). The Offerings are not read: the Offering never shapes the Segment (owner, 2026-12-26 22:47 UTC+2).
 * Undefined while the Segment has no Profile: every way is offered.
 */
export function segmentHelpReach(segment: BusinessCustomerSegmentValue): { social: boolean; community: boolean; wants: string[] } | undefined {
    if (segment.profiles.length === 0) {
        return undefined;
    }
    const named = (key: string) => segment.profiles.some(profile => (profile.questions?.[key] ?? []).length > 0);
    return {
        social: named("c2"),
        community: named("c3"),
        // (How much help the Profiles want before buying (D2): it orders the ways to reach you; owner's pick, 2026-12-19 12:49 UTC+2.)
        wants: [...new Set(segment.profiles.flatMap(profile => profile.questions?.d2 ?? []))]
    };
}

/** A Profile's answers as its card shows them: its own, with each start for a question it never answered. */
export const effectiveProfileAnswers = sameTask(function effectiveProfileAnswers(profile: BusinessCustomerProfileValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): SegmentAnswers {
    // (The Segment's answers as its card shows them, its starts included: B4, owner, 2026-11-17 08:38.)
    const context = segmentContextFor(identity, segmentIsBusiness(segment));
    // (Settled, a question with one option left set to it, as the card reads them: P1, the Profile plan.)
    return profileShown(profile.questions ?? {}, segmentSettle(segmentPositioningShown(segment.questions, identity, context, segment.competitors), context), context);
});

/**
 * The end user's own answers of a Profile (Questions 13, 2.1; owner, 2026-11-08), as its end-user part shows them: saved under `user.questions` (A8 is retired: the Segment's End user, 8 owns it; owner, 2026-11-17), with
 * E4 from the Segment's End user, 9 (itself started from Positioning's answer saved before) where never answered. Empty where the Segment has no end user. The end
 * user's E1, E2 and Needs are in `effectiveProfileAnswers` (the part they stand in: `profilePartOf`).
 */
export const effectiveProfileUserAnswers = sameTask(function effectiveProfileUserAnswers(profile: BusinessCustomerProfileValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): SegmentAnswers {
    const context = segmentContextFor(identity, segmentIsBusiness(segment));
    return profileUserShown(profile.user?.questions ?? {}, segmentSettle(segmentPositioningShown(segment.questions, identity, context, segment.competitors), context), context);
});

/** A Segment's answers as its card shows them: its own, with the Positioning answers saved before 2026-11-08 as the starts of its Differentiation (else its Competitors' K10 ticks) and its end user's outcome. */
export const effectiveSegmentAnswers = sameTask(function effectiveSegmentAnswers(segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): SegmentAnswers {
    return segmentPositioningShown(segment.questions, identity, segmentContextFor(identity, segmentIsBusiness(segment)), segment.competitors);
});

/**
 * What an Offering's questions follow: its Type, the business stage, the Segment's own Differentiation (K14; the Positioning one saved before is its start), the buyer's outcome saved on
 * Positioning before 2026-11-08 (O4 owns it now), where the Segment buys (O38), its Profiles' worries and the Organisation's country (O18's "i").
 */
export const offeringContextOf = sameTask(function offeringContextOf(offering: BusinessOfferingValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): OfferingContext {
    const worries = [...new Set(segment.profiles.flatMap(profile => effectiveProfileAnswers(profile, segment, identity).e3 ?? []))];
    const differentiation = effectiveSegmentAnswers(segment, identity).differentiation ?? [];
    const context = segmentContextFor(identity, segmentIsBusiness(segment));
    // (The Segment's answers as the card shows them, its starts included, settled; the frame tells O18's "i" a business Segment.)
    const settled = segmentSettle(segmentPositioningShown(segment.questions, identity, context, segment.competitors), context);
    // (HOW YOU TAKE PAYMENTS, on each Offering since 2026-12-23 (O38): asked where they buy from you yourself; no cash where they buy only online; started from the
    // Offering before this one in the Segment, else from the Segment: Digital wallets where they buy online, Invoice or purchase order where a manager or
    // procurement decides.)
    const setting = settled.setting ?? [];
    const sellsDirect = sellsDirectly(settled);
    const onlineOnly = setting.includes("online") && setting.every(id => id === "online" || id === "marketplace");
    const at = segment.offerings.findIndex(entry => entry.id === offering.id);
    const previous = at > 0 ? effectiveOfferingAnswers(segment.offerings[at - 1], segment, identity) : undefined;
    const before = previous?.o38;
    // (Which shops sell it? (O40, 2026-12-24) starts from the Offering before it.)
    const shopStart = previous?.o40 ?? [];
    const decides = settled.authorise ?? [];
    const payStart = before ?? [...(setting.includes("online") ? ["wallet"] : []), ...(decides.includes("procurement") || decides.includes("executive") ? ["invoicepo"] : [])];
    const marketplaces = (settled.setting ?? []).includes("marketplace") ? settled.marketplaces ?? [] : [];
    // (O4 and O8 in the order the Profiles weigh their values (B1) and worries (E3), each tick by its rating, 1 unrated: 2.11, the second batch of the review.)
    const weights = (id: "b1" | "e3" | "e1") => {
        const out: Record<string, number> = {};
        for (const profile of segment.profiles) {
            const answers = effectiveProfileAnswers(profile, segment, identity);
            const rated = Object.fromEntries((answers[id + "-rating"] ?? []).map(entry => entry.split(":")).map(([key, point]) => [key, Number(point) || 1]));
            for (const key of answers[id] ?? []) {
                out[key] = (out[key] ?? 0) + (rated[key] ?? 1);
            }
        }
        return out;
    };
    // (Children in the Segment, for a Physical product's kind and Is it made for children?: the user's age, a parent or family buyer, customers who are minors.)
    const userAge = settled["u-age"]?.[0] ?? "";
    const parent = (context.relations ?? []).some(id => ["rel:parent", "rel:caregiver", "rel:family"].includes(id));
    const children = userAge === "baby" ? "baby" as const : ["child", "teen"].includes(userAge) || parent ? "child" as const : (settled.age ?? []).includes("minor") ? "minor" as const : undefined;
    // (WHO BUYS, from Positioning and the Segment (the proposal "What is it? after Which?", 2026-12-22): the buyer's category of the Segment's own relationship, the
    // scale, the life stages, the relationships, the ages and the purposes: they order the card's options and keep Is it made for children? where they say.)
    const models = context.frame === "people" ? ["b2c"] : ["b2b", "b2g", "g2b"];
    const categories = (identity?.buyerCategory ?? []).filter(id => models.includes(id.split(":")[0])).map(id => id.split(":")[1]);
    const buyer = categories.length === 1 && ["direct", "proxy", "dual"].includes(categories[0]) ? categories[0] as "direct" | "proxy" | "dual" : undefined;
    const who = {
        ...(buyer ? { buyer } : {}), scales: context.scales ?? [], lifeStages: context.lifeStages ?? [], userStages: context.userStages ?? [], relations: context.relations ?? [],
        ...(settled.age?.[0] ? { segmentAge: settled.age[0] } : {}), ...(userAge ? { userAge } : {}), purposes: identity?.purpose ?? []
    };
    return { ...(children ? { children } : {}), ...who, reach: settled.reach ?? [], area: settled.area?.[0] ?? "", workenv: settled.workenv?.[0] ?? "", industry: settled.industry?.[0] ?? "", path: settled.path?.[0] ?? "", trigger: settled.trigger ?? [], workincome: settled.workincome?.[0] ?? "", valueWeights: weights("b1"), worryWeights: weights("e3"), goalWeights: weights("e1"), type: offering.category, stage: identity?.stage, differentiation, outcome: identity?.outcome ?? [], sellsDirect, onlineOnly, buysAt: setting, shopStart, payStart, ...(marketplaces.length > 0 ? { marketplaces } : {}), worries, country: identity?.country, activityCode: identity?.activityCode, activityCodes: identity?.activityCodes ?? [], frame: context.frame, ...(context.endsUser ? { endsUser: true } : {}), ...(context.dual ? { dual: true } : {}) };
});

/** An Offering's answers as its card shows them: its own, with each start for a question it never answered. */
export const effectiveOfferingAnswers = sameTask(function effectiveOfferingAnswers(offering: BusinessOfferingValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): OfferingAnswers {
    return offeringShown(offering.questions ?? {}, offeringContextOf(offering, segment, identity));
});

/* ---- What the later pages start from (specifications/03-business-system/README.md, "What each later page reads from Page 1"; phase 5f, 2026-11-09) ---- */

/** Page 5's Charged (REVENUE_CHARGES' ids) for a subscription's How often?. */
const CHARGED_OF_OFTEN: Readonly<Record<string, "weekly" | "monthly" | "quarterly" | "annually">> = { week: "weekly", month: "monthly", quarter: "quarterly", year: "annually" };
/** The units one sale can be per, by What is one sale? (the first is the start); an amount by its measure and country (UNITS_OF_MEASURE). */
const UNITS_BY_SALE: Readonly<Record<string, readonly string[]>> = {
    item: ["Product"], pack: ["Product"], copy: ["Product"], credits: ["Product", "Order"], access: ["Client", "User"], seat: ["User", "Client"],
    project: ["Project", "Day", "Hour"], words: ["Word", "Page", "Image"], hours: ["Hour", "Day"], session: ["Session", "Participant", "Hour"], course: ["Participant"],
    retainer: ["Client"], share: ["Order", "Product"]
};
const UNITS_OF_MEASURE: Readonly<Record<string, { metric: string; us: string }>> = {
    weight: { metric: "Kilogram", us: "Pound" }, length: { metric: "Metre", us: "Yard" }, area: { metric: "Square Metre", us: "Square Foot" }, volume: { metric: "Litre", us: "Gallon" }
};
/** Page 3's Calendar Time in weeks for each How long band: the band's upper end (Straight away and Longer start nothing). */
const O15_WEEKS: Readonly<Record<string, string>> = { week: "1", weeks: "4", months: "13" };

/** What an Offering's later cards start from: each field is there only where Page 1's answer says it. */
export interface OfferingStarts {
    /** Page 2, Sales Forecast, Customers Buy: true is "Every month, until they cancel". */
    recurring?: boolean;
    /** Page 3, Delivery, Delivered. */
    deliveryMode?: "unit" | "monthly";
    /** Page 3, Delivery, Calendar Time (days), for an Offering delivered per unit. */
    calendarDays?: string;
    /** Page 5, the revenue stream's Charged. */
    charged?: "per-sale" | "per-project" | "weekly" | "monthly" | "quarterly" | "annually";
    /** Page 5, the revenue stream's Per (REVENUE_UNITS), from What is one sale? (owner, 2026-11-19 21:44 UTC+2: "Check which parts can be auto-filled by previous answers"). */
    unit?: string;
    /** Page 5, the revenue stream's Payment Timing (PAYMENT_TIMINGS' ids; When earned, "", is the default and starts nothing). */
    paymentTiming?: "upfront" | "completion" | "split" | "milestone";
    /** Page 5, the revenue stream's Paid After / Rest After (months): one month on invoice terms (owner, 2026-11-22 20:35 UTC+2, the Revenue Streams analysis). */
    paymentDelay?: string;
    /** Whether How do they pay? is answered (or worked out): Page 5's Payment Timing is then its record (paymentTiming, or When earned where it gives none). */
    paymentTimingAnswered?: boolean;
    /** Delivered in sessions (a session or a course, a live online session): the Delivery card asks DV6, customers in one session. */
    sessions?: boolean;
    /** Made in batches (a Physical product made before the order): the Delivery card asks DV9 and DV10. */
    batches?: boolean;
    /** The units one sale can be per: one is the stream's Per as a record, more a choice among them (owner, 2026-12-16 17:12 UTC). */
    units?: string[];
    /** The free trial's days (How do they pay?, After a free trial): the Sales Forecast counts paying customers from its end. */
    trialDays?: number;
    /** Another business does the work (Who does the work?): the Delivery card asks no team hours for it. */
    doneByOther?: boolean;
}

/**
 * The starts an Offering gives its cards on Pages 2, 3 and 5, from its answers as its card shows them (What is one sale?, How do they buy it?, How often?, How do they
 * pay?, How long until they have it?). A later page shows them on a card it has not saved yet and saves them with the first thing written there; what that page saved wins.
 */
export function offeringStarts(offering: BusinessOfferingValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined): OfferingStarts {
    const answers = effectiveOfferingAnswers(offering, segment, identity);
    const sale = answers.o25?.[0] ?? "";
    const buy = answers.o28?.[0] ?? "";
    const recurring = buy === "subscription" ? true : buy === "once" ? false : undefined;
    const starts: OfferingStarts = {};
    if (recurring !== undefined) {
        starts.recurring = recurring;
        starts.deliveryMode = recurring ? "monthly" : "unit";
    }
    const weeks = O15_WEEKS[answers.o15?.[0] ?? ""];
    if (weeks && recurring !== true) {
        // (LESS THE SENDING (B1; owner, 2026-11-17 08:38): How long is the time until the customer has it, so the making takes what the sending leaves -- at least a
        // week -- and an untouched card never says it takes longer than customers expect.)
        const sending = Math.max(0, ...(answers.o20 ?? []).map(way => SENDING_WEEKS[way] ?? 0));
        starts.calendarDays = String(Math.round(Math.max(1, Number(weeks) - sending) * 7));
    }
    if (recurring) {
        starts.charged = CHARGED_OF_OFTEN[answers.o28f?.[0] ?? ""] ?? "monthly";
    } else if (recurring === false) {
        starts.charged = sale === "project" ? "per-project" : "per-sale";
    }
    // (WHAT ONE SALE IS, the stream's Per (owner, 2026-12-16 17:12 UTC: "the revenue stream cards requires already given information"): by What is one sale?; anything
    // bought on a subscription is per Client (a digital one per User too); an amount per its measure, in the country's units.)
    const measure = UNITS_OF_MEASURE[answers.o25m?.[0] ?? ""];
    const units = recurring ? (sale === "seat" ? ["User", "Client"] : offering.category === "Digital product" ? ["Client", "User"] : ["Client"])
        : sale === "amount" ? (measure ? (identity?.country === "US" ? [measure.us, measure.metric] : [measure.metric]) : undefined)
            // (A class is sold per participant first.)
            : offeringFormOf({ category: offering.category, questions: answers }) === "classes" ? ["Participant", "Session"] : UNITS_BY_SALE[sale];
    if (units) {
        starts.units = [...units];
        starts.unit = units[0];
    }
    // When they pay: in stages or in instalments is Milestones on a charge paid once, and When earned (no start) on a recurring one.
    const when = answers.o30?.[0] ?? "";
    const timing = when === "before" || when === "trial" ? "upfront" : when === "deposit" ? "split" : when === "after" || when === "invoice" ? "completion"
        : (when === "stages" || when === "instalments") && recurring !== true ? "milestone" : undefined;
    if (timing) {
        starts.paymentTiming = timing;
    }
    if (when !== "") {
        starts.paymentTimingAnswered = true;
    }
    // (On invoice terms, "for example 30 days": the money comes a month after the sale.)
    if (when === "invoice") {
        starts.paymentDelay = "1";
    }
    const trial = Number.parseInt(offering.trialDays ?? "", 10);
    if (when === "trial" && trial > 0) {
        starts.trialDays = trial;
    }
    // (Questions 19, DV6 and DV9/DV10; owner, 2026-11-17: a session or a course; made before the order, in batches.)
    if (offeringInSessions(answers)) {
        starts.sessions = true;
    }
    if (offering.category === "Physical product" && answers.o27?.[0] === "before" && offeringIsPhysical(offering, segment, identity)) {
        starts.batches = true;
    }
    if (offering.category === "Service" && answers.o35?.[0] === "other") {
        starts.doneByOther = true;
    }
    return starts;
}

/**
 * DESIGN FOR PHONES FIRST (owner, 2026-11-17): every Profile of the Segment (at least one) finds and buys on a smartphone only (C1, as each card shows it); the
 * Main Website's card on Customer Engagement says so.
 */
export function segmentPhonesOnly(segment: BusinessCustomerSegmentValue, identity?: SegmentIdentity): boolean {
    const devices = segment.profiles.map(profile => effectiveProfileAnswers(profile, segment, identity).c1 ?? []);
    return devices.length > 0 && devices.every(list => list.length === 1 && list[0] === "phone");
}

/** The answers of the Offering with this id as its card shows them, wherever it is on Page 1; none where there is no such Offering. */
export function offeringAnswersById(segments: readonly BusinessCustomerSegmentValue[], offeringId: string, identity?: SegmentIdentity): OfferingAnswers {
    const segment = segments.find(entry => entry.offerings.some(offering => offering.id === offeringId));
    const offering = segment?.offerings.find(entry => entry.id === offeringId);
    return segment && offering ? effectiveOfferingAnswers(offering, segment, identity) : {};
}

/** The starts of the Offering with this id, wherever it is on Page 1; none where there is no such Offering. */
export function offeringStartsById(segments: readonly BusinessCustomerSegmentValue[], offeringId: string, identity?: SegmentIdentity): OfferingStarts {
    const segment = segments.find(entry => entry.offerings.some(offering => offering.id === offeringId));
    const offering = segment?.offerings.find(entry => entry.id === offeringId);
    return segment && offering ? offeringStarts(offering, segment, identity) : {};
}

/**
 * Whether an Offering has a physical item (Questions 2, 11.7): a Physical product, or an Offering with no Type yet (or Other), which may have one; a Service or a
 * Digital product has none. The segment and identity are kept for the readers that pass them.
 */
export function offeringIsPhysical(offering: BusinessOfferingValue, _segment?: BusinessCustomerSegmentValue, _identity?: SegmentIdentity): boolean {
    return offering.category !== "Service" && offering.category !== "Digital product";
}

/**
 * The saved answers with one field set by the user: the field, its ratings and its Other text are taken from `next` (the answers as shown, changed); every other
 * field stays as saved, so a field never set keeps following its start.
 */
export function withFieldSet(saved: SegmentAnswers, next: SegmentAnswers, field: string): SegmentAnswers {
    const result: SegmentAnswers = { ...saved };
    for (const key of [field, field + "-rating", field + "-other"]) {
        if (key in next) {
            result[key] = next[key];
        } else {
            delete result[key];
        }
    }
    return result;
}

/**
 * THE MARKETPLACES A COMPETITOR'S CHANNELS OFFER (K5; owner, 2026-12-22 22:43 UTC+2): the Segment's own list, "Which marketplaces do your customers shop on?",
 * with its filters (the Offerings' Types, the app stores for a phone or tablet app, the country), Other left out; a saved tick no longer offered stays shown. For a
 * competitor (K5), its main offer orders the groups and an indirect competitor's list follows only the customers (competitorMarketplaceList).
 */
export function segmentMarketplaceOptions(segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined, chosen: readonly string[] = [], competitor?: CompetitorMarketplaceFor): SegmentOption[] {
    const question = SEGMENT_QUESTIONS.find(entry => entry.id === "marketplaces");
    if (!question) {
        return [];
    }
    const context = segmentContextFor(identity, segmentIsBusiness(segment));
    // (A competitor's own: its main offer orders the groups, and an indirect one follows only the customers: competitorMarketplaceList.)
    const offered = competitor ? competitorMarketplaceList(effectiveSegmentAnswers(segment, identity), context, competitor)
        : segmentOptions(question, effectiveSegmentAnswers(segment, identity), context, false).filter(option => option.id !== "other");
    const saved = question.options.filter(option => chosen.includes(option.id) && !offered.some(entry => entry.id === option.id));
    return [...offered, ...saved];
}

/**
 * K17 AND K18 IN ORDER (Questions 14; the plan "Competitor card: what they offer, described as your Offerings are", rule 3): a direct competitor sells what you
 * sell, so the kinds your activity code and Segment put first on an Offering of that Type come first; every option stays offered. Another type of competitor
 * sells another kind by definition: its list keeps its own order.
 */
export function competitorKindOrder<T extends SegmentOption>(list: readonly T[], type: string, answers: Readonly<Record<string, readonly string[] | undefined>>,
    segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined, id: "o31" | "o32"): T[] {
    const offer = (answers.k1 ?? [])[0] ?? "";
    if (list.length === 0 || offer === "") {
        return [...list];
    }
    // (YOUR OFFERINGS' OWN KINDS FIRST (owner, 2026-12-31 20:39 UTC+2, "the offer, kind and which cannot be tailored?"): a direct or indirect competitor or a
    // substitute meets the same need of the same customers, so the kind and which the Segment's Offerings of that Type chose lead, for every type.)
    const question = offer === "Service" ? "o34" : id;
    const kind = (answers.k17 ?? [])[0] ?? "";
    const own = segment.offerings.filter(offering => offering.category === offer && (id === "o31" || (offering.questions?.o31 ?? [])[0] === kind))
        .map(offering => (offering.questions?.[question] ?? [])[0] ?? "").filter(Boolean);
    // (A direct competitor sells what you sell: the kinds your activity code and Segment put first on an Offering of that Type follow.)
    const coded = type === "" || type === "direct"
        ? offeringOptions(question, offeringContextOf({ id: "competitor-kind", name: "", needsAddressed: [], category: offer, categoryOther: "", description: {} }, segment, identity),
            id === "o32" ? { o31: [kind] } : {}).map(option => option.id)
        : [];
    const first = [...new Set([...own, ...coded])];
    const at = (option: T) => first.includes(option.id) ? first.indexOf(option.id) : first.length;
    return list.map((option, position) => ({ option, position })).sort((a, b) => at(a.option) - at(b.option) || a.position - b.position).map(entry => entry.option);
}

/** K2's order: every type that asks it serves the same customers (the Types' definitions), so the Segment's own reach comes first. An order only. */
export function competitorReachOrder<T extends SegmentOption>(list: readonly T[], segment: BusinessCustomerSegmentValue): T[] {
    const reach = segment.questions.reach ?? [];
    const at = (option: T) => reach.includes(option.id) ? 0 : 1;
    return list.map((option, position) => ({ option, position })).sort((a, b) => at(a.option) - at(b.option) || a.position - b.position).map(entry => entry.option);
}

/** K1's order: a direct competitor sells the same kind of offering (the Type's definition), so the Types of the Segment's Offerings come first. An order only. */
export function competitorOfferOrder<T extends SegmentOption>(list: readonly T[], type: string, segment: BusinessCustomerSegmentValue): T[] {
    if (type !== "" && type !== "direct") {
        return [...list];
    }
    const own = segment.offerings.map(offering => offering.category ?? "").filter(Boolean);
    const at = (option: T) => own.includes(option.id) ? 0 : 1;
    return list.map((option, position) => ({ option, position })).sort((a, b) => at(a.option) - at(b.option) || a.position - b.position).map(entry => entry.option);
}

/**
 * WHAT THE COMPETITOR TYPES READ FROM THE BUSINESS (the competitor cards proposal, C1 and C2): the Organisation's country and first activity, the Segment's reach,
 * whether its customers are businesses, its crowded rating and its Offerings' Types. The activity's title is the caller's, once its register has loaded.
 */
export function competitorBusinessOf(segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined, activityTitle?: string): CompetitorBusiness {
    const crowded = Number(segment.questions.competition?.[0] ?? 0);
    return {
        country: identity?.country ?? "",
        activityCode: identity?.activityCode ?? "",
        ...(activityTitle ? { activityTitle } : {}),
        reach: segment.questions.reach?.[0] ?? "",
        // (Who the Segment's customers are, as its questions are written: Positioning's relationships, then the Segment's own box.)
        business: segmentContextFor(identity, segmentIsBusiness(segment)).frame === "business",
        offerTypes: [...new Set(segment.offerings.map(offering => offering.category ?? "").filter(Boolean))],
        ...(crowded > 0 ? { crowded } : {})
    };
}
