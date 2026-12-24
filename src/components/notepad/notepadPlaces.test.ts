import { describe, expect, it } from "vitest";

import { currentFieldKey, pagePlace } from "./notepadPlaces";

/* A PAGE OF SEVERAL SECTIONS IS SAID WHERE IT STANDS (PageGroups.ts): its group's title and its place among the pages the rail shows -- a Glossary entry or a
   note saved on either of its sections names the one page. */
describe("a page said in words", () => {

    it("names the Business System's joined pages from either of their sections, each at its place among the rail's pages", () => {
        expect(pagePlace(3, 1)).toBe("3. Business System → 1. Foundation & Engagement");
        expect(pagePlace(3, 2)).toBe("3. Business System → 1. Foundation & Engagement");
        expect(pagePlace(3, 3)).toBe("3. Business System → 2. Infrastructure & Capability");
        expect(pagePlace(3, 4)).toBe("3. Business System → 3. Financials");
        expect(pagePlace(3, 5)).toBe("3. Business System → 3. Financials");
    });

    it("names the Identity System's one page from any of its sections, as the Brand System's is named", () => {
        expect(pagePlace(1, 1)).toBe("1. Identity System → Identity System");
        expect(pagePlace(1, 2)).toBe("1. Identity System → Identity System");
        expect(pagePlace(1, 3)).toBe("1. Identity System → Identity System");
        expect(pagePlace(2, 2)).toBe("2. Brand System → Brand System");
    });

});

describe("a note linked before a title was renamed (owner, 2026-12-24 01:18 UTC+2)", () => {
    it("reads the old title's words in the key as the new, so the link still opens its field", () => {
        expect(currentFieldKey("3.1:customer-segment-and-profile/seg-1/market-size-and-industry-outlook")).toBe("3.1:customer-segment-and-profile/seg-1/market-size-and-outlook");
        expect(currentFieldKey("3.1:customer-segment-and-profile/seg-1/profile-2-specific-personal-information-notes")).toBe("3.1:customer-segment-and-profile/seg-1/profile-2-personal-details-notes");
        expect(currentFieldKey("3.1:x/goals-and-desires")).toBe("3.1:x/goals");
        expect(currentFieldKey("3.1:x/my-goals-and-desires-list")).toBe("3.1:x/my-goals-list");
        expect(currentFieldKey("3.1:x/demographics")).toBe("3.1:x/demographics");
    });
});
