import { describe, expect, it } from "vitest";
import { reviewSitesOf } from "./reviewSites.ts";
import type { BusinessCustomerSegmentValue } from "./answers/AnswerBusinessFoundation.ts";
import type { BusinessChannelValue } from "./businessFoundation/engagementReaders.ts";

/* THE ONLINE REVIEWS CARD'S SITES (owner, 2026-12-19 03:20-03:26 UTC+2, the channels plan I13; Questions 17, "The channels plan, Part A"). */
describe("the review sites the Online Reviews card lists", () => {
    const channel = (category: string, name: string) => ({ category, name }) as BusinessChannelValue;
    const segment = (k6: string[], offerings: string[] = ["Physical product"], other: string[] = []) => ({
        competitors: [{ questions: { k6, ...(other.length > 0 ? { "k6-other": other } : {}) } }],
        offerings: offerings.map(category => ({ category }))
    }) as unknown as BusinessCustomerSegmentValue;
    const labels = (sites: ReturnType<typeof reviewSitesOf>) => sites.map(site => site.label);

    it("puts Google first, always, and says it lists only a business that meets its customers in person", () => {
        expect(reviewSitesOf(segment([]), [channel("In Person", "Studio / Shop")])).toEqual([{ label: "Google" }]);
        expect(reviewSitesOf(segment([]), [channel("Website", "Main Website")])).toEqual([{ label: "Google", onlineOnly: true }]);
    });
    it("adds the competitors' sites only where they fit the founder's Offerings and channels, to avoid mistakes", () => {
        const sites = labels(reviewSitesOf(segment(["trustpilot", "facebook", "g2", "yelp"]), [channel("Website", "Online Store")]));
        // (No Facebook channel, no digital product, no in-person contact: Trustpilot alone, beside Google.)
        expect(sites).toEqual(["Google", "Trustpilot"]);
        const more = labels(reviewSitesOf(segment(["trustpilot", "facebook", "g2", "yelp"], ["Digital product"]), [channel("Social Media", "Facebook"), channel("In Person", "Event / Talk")]));
        expect(more).toEqual(expect.arrayContaining(["Google", "Facebook", "G2", "Yelp"]));
        expect(more).not.toContain("Trustpilot");
    });
    it("follows the names written under the competitors' Other, once each", () => {
        expect(labels(reviewSitesOf(segment(["other"], ["Service"], ["Houzz Pro", "google"]), []))).toEqual(["Google", "Houzz Pro"]);
    });
});
