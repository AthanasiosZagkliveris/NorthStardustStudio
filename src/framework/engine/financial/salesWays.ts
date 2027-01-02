/**
 * WAYS THAT FIT (the proposal "Busy & quiet periods in the forecast", B11; Questions 18 s3): eight ways that raise a new business's sales, each scored 0 to 10
 * for one Offering from its answers, the three strongest named in one line under the months line. A read-only suggestion: nothing is ticked or changed, and
 * the founder decides what to do in the Theme cards.
 *
 * A score is five parts of 0 to 2:
 * - Fit: 2 where an answer makes the way certain (a studio place, a fair card, a free sample, a referral source, a retainer), 1 where the way's evidence applies
 *   to this kind of customer, 0 where it does not apply. A fit of 0 makes the score 0.
 * - Evidence: 2 where a source studies this kind of business (online shops for goods sold online, small firms' tenders), else 1.
 * - Start: 2 for a way that works from the first day, 1 for one that needs customers first.
 * - Cost: 2 for time the founder already has or a place already paid, 1 for a stand, a discount, platform fees or gifts, 0 for a discount on a premium price.
 * - Lasting: 2 for a way that keeps adding for months, 1 for some months after, 0 for a rise borrowed from later weeks.
 *
 * Start and Lasting follow each way's evidence (Sources.ts): presence (storeAsBillboard), samples (freeSampleEffects), referrals (referrals) and repeat
 * (prospectsToCustomers) keep adding for months, and a promotion borrows from the weeks after (promotionStockpiling).
 */
import type { BusinessCustomerSegmentValue } from "../answers/AnswerBusinessFoundation.ts";
import { effectiveOfferingAnswers, effectiveSegmentAnswers } from "../answers/EffectiveAnswers.ts";
import { segmentContextFor, segmentIsBusiness, type SegmentIdentity } from "../SegmentContext.ts";
import { isEventChannel } from "./eventSales.ts";

type SalesWayId = "presence" | "promotions" | "samples" | "referrals" | "repeat" | "crossSell" | "online" | "events";

interface SalesWay {
    id: SalesWayId;
    label: string;
    /** The Expected Sales figure the way moves. */
    moves: string;
    parts: { fit: number; evidence: number; start: number; cost: number; lasting: number };
    score: number;
}

/** The eight ways in their order, with the figure each moves and its fixed Start and Lasting. */
const WAYS: readonly { id: SalesWayId; label: string; moves: string; start: number; lasting: number }[] = [
    { id: "presence", label: "Presence", moves: "Visitors / Month & Growth / Year", start: 2, lasting: 2 },
    { id: "promotions", label: "Promotions", moves: "Buy (%) for a few weeks", start: 2, lasting: 0 },
    { id: "samples", label: "Samples", moves: "new customers & their buying again", start: 2, lasting: 2 },
    { id: "referrals", label: "Referrals", moves: "Recommended by customers & Referrals", start: 1, lasting: 2 },
    { id: "repeat", label: "Repeat", moves: "Buy Again (%) & Comes Back", start: 1, lasting: 2 },
    { id: "crossSell", label: "Cross-sell", moves: "Cross-sell Rate (%)", start: 1, lasting: 1 },
    { id: "online", label: "Online", moves: "online places' Visitors & Buy (%)", start: 2, lasting: 1 },
    { id: "events", label: "Events", moves: "event months, Stockists & Contracts", start: 2, lasting: 1 }
];

interface SalesWaysInput {
    segment: BusinessCustomerSegmentValue;
    offeringId: string;
    identity?: SegmentIdentity;
    /** The Offering's customer sources: their kinds, whether it renews. */
    demand?: { sources: readonly { type: string }[]; recurring?: boolean };
    /** The Segment's channels that serve the Offering (its own or all Offerings'). */
    channels: readonly { category: string; name: string }[];
}

export function salesWays(input: SalesWaysInput): SalesWay[] {
    const { segment, offeringId, identity, demand, channels } = input;
    const offering = segment.offerings.find(entry => entry.id === offeringId);
    if (!offering) {
        return [];
    }
    const answers = effectiveSegmentAnswers(segment, identity);
    const own = effectiveOfferingAnswers(offering, segment, identity);
    const business = segmentContextFor(identity, segmentIsBusiness(segment)).frame === "business";
    const sources = (demand?.sources ?? []).map(source => source.type);
    const path = answers.path ?? [];
    const has = (category: string) => channels.some(channel => channel.category.trim() === category);
    const place = channels.some(channel => channel.category.trim() === "In Person" && !isEventChannel(channel));
    const event = channels.some(isEventChannel) || sources.includes("contracts") || channels.some(channel => /stockist/i.test(channel.name));
    const marketplace = has("Marketplace");
    // (Online is certain where the sale itself happens online: a marketplace, an online store or a booking page. A website that brings enquiries is a funnel.)
    const store = marketplace || channels.some(channel => channel.category.trim() === "Website" && ["Online Store", "Booking / Registration Page"].includes(channel.name.trim()));
    const renews = demand?.recurring === true || ["subscription"].includes((own.o28 ?? [])[0] ?? "") || ["retainer"].includes((own.o25 ?? [])[0] ?? "");
    const course = ["session", "course"].includes((own.o25 ?? [])[0] ?? "");
    const goods = offering.category === "Physical product";
    const premium = (answers.differentiation ?? []).includes("premium");

    // (Fit: certain (2) from the answers of Table 6, suggested (1) from Table 5, else 0.)
    const fit: Record<SalesWayId, number> = {
        presence: place ? 2 : 0,
        promotions: business ? 0 : 1,
        samples: has("Samples & Trials") ? 2 : goods ? 0 : 1,
        referrals: sources.includes("referrals") || has("Referral & Affiliates") || path.includes("validator") ? 2 : 1,
        repeat: renews || path.includes("habit") ? 2 : 1,
        crossSell: sources.includes("crosssell") || course ? 2 : 1,
        online: store || (!business && path.includes("researcher")) ? 2 : 1,
        events: event ? 2 : 1
    };
    const evidence: Record<SalesWayId, number> = {
        presence: 1, promotions: 1, samples: 1, referrals: 1, repeat: 1, crossSell: 1,
        online: goods && store ? 2 : 1,
        events: sources.includes("contracts") ? 2 : 1
    };
    const cost: Record<SalesWayId, number> = {
        presence: 2, promotions: premium ? 0 : 1, samples: 1, referrals: 2, repeat: 2, crossSell: 2,
        online: marketplace ? 1 : 2,
        events: 1
    };
    return WAYS.map(way => {
        const lasting = way.id === "repeat" ? (renews || path.includes("habit") ? 2 : 1) : way.lasting;
        const parts = { fit: fit[way.id], evidence: evidence[way.id], start: way.start, cost: cost[way.id], lasting };
        const score = parts.fit === 0 ? 0 : parts.fit + parts.evidence + parts.start + parts.cost + parts.lasting;
        return { id: way.id, label: way.label, moves: way.moves, parts, score };
    });
}

/**
 * The three strongest ways that fit, highest first. Between equal scores a way that works from the first day leads, as a new business has no customers yet,
 * then the ways' own order.
 */
function topWays(ways: readonly SalesWay[]): SalesWay[] {
    return ways.filter(way => way.score > 0).map((way, at) => ({ way, at }))
        .sort((a, b) => b.way.score - a.way.score || b.way.parts.start - a.way.parts.start || a.at - b.at).slice(0, 3).map(entry => entry.way);
}

/** The line under the months line and its "i": the three strongest ways, then how a score is made and the figure each way moves. */
export function salesWaysLine(ways: readonly SalesWay[]): { line: string; points: string[] } | null {
    const top = topWays(ways);
    if (top.length === 0) {
        return null;
    }
    return {
        line: "Ways that fit: " + top.map(way => way.label + " " + way.score).join(", ") + ".",
        points: [
            "Eight ways raise a new business's sales. Each gets a score from 0 to 10 from your answers.",
            ...top.map(way => way.label + " moves " + way.moves + "."),
            "Each score adds five parts, each 0, 1 or 2.",
            "Fit: your answers make the way certain, suit it or rule it out. A way ruled out scores 0.",
            "Evidence: studies of this kind of business, or of the way in general.",
            "Start: the way works from the first day, or needs customers first.",
            "Cost: time you already have, or a stand, a discount, fees or gifts.",
            "Lasting: the way keeps adding for months, or borrows sales from later weeks.",
            "A main way scores 9 or 10. A strong one scores 7 or 8.",
            "Based on: {storeAsBillboard}, {freeSampleEffects}, {referrals}, {promotionStockpiling}, {prospectsToCustomers}."
        ]
    };
}
