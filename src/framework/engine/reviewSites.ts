import type { BusinessCustomerSegmentValue } from "./answers/AnswerBusinessFoundation.ts";
import type { BusinessChannelValue } from "./businessFoundation/engagementReaders.ts";
import { REVIEW_PLATFORMS, industryOfActivity } from "./choices/CompetitorQuestions.ts";
import { writtenInNames } from "./choices/SegmentQuestions.ts";
import type { SegmentIdentity } from "./SegmentContext.ts";

/*
    THE ONLINE REVIEWS SUBCHANNEL'S SITES (owner, 2026-12-19 03:20-03:26 UTC+2, the channels plan I13; Questions 17 s3):

      - one subchannel, "Review Sites", not one for each site, as "Messaging apps" is one;
      - Google always first: most customers read reviews there;
      - then the review sites the founder ticked for the Segment's competitors (Questions 14, K6, with the names written under Other), each only where it also
        fits the founder's own Offerings and channels, "to avoid mistakes";
      - the list follows the Profile and Competitor answers: the card has no ticks of its own; the founder changes it there.

    Google lists a business on its map only where it meets customers in person, at its place or theirs (Google Business Profile guidelines): for a founder
    who works only online, the card says so beside Google.
*/

/** One site the Review Sites card lists, with what it says beside it. */
interface ReviewSite {
    label: string;
    /** Google for a founder with no in-person contact: it lists only businesses that meet their customers in person. */
    onlineOnly?: boolean;
}

/** The In Person subchannels where the founder meets customers face to face. */
const MEETS_IN_PERSON = (channels: readonly BusinessChannelValue[]) => channels.some(channel => channel.category === "In Person");

/**
 * Whether a competitor's review site fits this founder (I13): a social or marketplace site only where the founder is there; a software directory only for a
 * Digital product; Trustpilot only with a website; a hospitality, building or agency site only for that industry; a local listing only where they meet in
 * person; a country's own only in that country.
 */
function fits(id: string, segment: BusinessCustomerSegmentValue, channels: readonly BusinessChannelValue[], identity?: SegmentIdentity): boolean {
    const industry = identity?.country && identity.activityCode ? industryOfActivity(identity.country, identity.activityCode) : undefined;
    const has = (category: string, name?: string) => channels.some(channel => channel.category === category && (name === undefined || channel.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase()));
    switch (id) {
        case "google":
            return true;
        case "facebook":
            return has("Social Media", "Facebook");
        case "marketplace":
            return has("Marketplace");
        case "trustpilot":
            return has("Website");
        case "g2": case "capterra": case "app-store": case "omr":
            return segment.offerings.some(offering => offering.category === "Digital product");
        case "tripadvisor":
            return industry === "hospitality" || industry === "arts";
        case "booking": case "airbnb": case "opentable": case "food-delivery": case "tabelog":
            return industry === "hospitality";
        case "houzz": case "trade-directory":
            return industry === "construction";
        case "clutch":
            return industry === "professional" || industry === "software";
        case "apple-maps": case "yelp": case "bbb":
            return MEETS_IN_PERSON(channels);
        case "productreview":
            return identity?.country === "AU";
        default:
            return false;
    }
}

/** The sites the Review Sites card lists for a Segment: Google, then the competitors' that fit, in the review list's order, then the names written under Other. */
export function reviewSitesOf(segment: BusinessCustomerSegmentValue, channels: readonly BusinessChannelValue[], identity?: SegmentIdentity): ReviewSite[] {
    const ticked = new Set(segment.competitors.flatMap(competitor => competitor.questions?.k6 ?? []));
    const sites: ReviewSite[] = [{ label: "Google", ...(MEETS_IN_PERSON(channels) ? {} : { onlineOnly: true }) }];
    REVIEW_PLATFORMS.filter(platform => platform.id !== "google" && ticked.has(platform.id) && fits(platform.id, segment, channels, identity))
        .forEach(platform => sites.push({ label: platform.label }));
    const written = segment.competitors.flatMap(competitor => (competitor.questions?.k6 ?? []).includes("other") ? writtenInNames(competitor.questions?.["k6-other"]) : []);
    written.forEach(name => {
        if (!sites.some(site => site.label.toLocaleLowerCase() === name.toLocaleLowerCase())) {
            sites.push({ label: name });
        }
    });
    return sites;
}
