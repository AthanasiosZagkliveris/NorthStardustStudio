import { describe, expect, it } from "vitest";

import { COMPETITOR_INFO, competitorOfferTaken, competitorOwnKind, competitorWithOffering, offeringCompetitors, COMPETITOR_SUBCHANNELS, competitorMarketplaces, competitorPriceUnits, competitorReviewRows, competitorSubchannelOrder, reviewPlatformOrder } from "./CompetitorQuestions";
import { groupOf } from "../../../components/interview/fields/infoGroups";

// The Competitor card plan (owner's go 2026-12-24 13:37 UTC+2; Questions 14): hide only what an earlier answer makes impossible, otherwise order.
const ids = (rows: readonly { id: string }[]) => rows.map(row => row.id);
const order = reviewPlatformOrder("GB", "");
const allRows = { first: order.first, rest: [...order.rest] };
const everything = { first: [...order.first, ...order.rest], rest: [] };

describe("the Competitor card plan", () => {

    it("1: what they offer rules out review platforms: no app store for a physical product; no food delivery, table booking or stays for a digital product", () => {
        expect(ids(competitorReviewRows(everything, { k1: ["Physical product"] }, []))).not.toContain("app-store");
        const digital = ids(competitorReviewRows(everything, { k1: ["Digital product"] }, []));
        for (const id of ["food-delivery", "opentable", "booking", "airbnb"]) {
            expect(digital).not.toContain(id);
        }
        expect(ids(competitorReviewRows(everything, { k1: ["Service"] }, []))).toContain("app-store");
        // (A platform ticked stays shown.)
        expect(ids(competitorReviewRows(everything, { k1: ["Physical product"], k6: ["app-store"] }, []))).toContain("app-store");
    });

    it("1: no app store among a physical product's marketplaces, a chosen one kept", () => {
        const list = [{ id: "etsy" }, { id: "apple" }, { id: "googleplay" }];
        expect(ids(competitorMarketplaces(list, { k1: ["Physical product"] }, []))).toEqual(["etsy"]);
        expect(ids(competitorMarketplaces(list, { k1: ["Physical product"] }, ["apple"]))).toEqual(["etsy", "apple"]);
        expect(ids(competitorMarketplaces(list, { k1: ["Digital product"] }, []))).toHaveLength(3);
    });

    it("2: Marketplace is the first review row where the Segment buys on a marketplace", () => {
        expect(ids(competitorReviewRows(allRows, {}, ["marketplace"]))[0]).toBe("marketplace");
        expect(ids(competitorReviewRows(allRows, {}, ["own"]))[0]).toBe("google");
    });

    it("3: the social media the Profiles tick come first, the most ticked first, and none is lost", () => {
        const list = COMPETITOR_SUBCHANNELS["social-media"];
        const ordered = ids(competitorSubchannelOrder("social-media", list, [{ c2: ["tiktok", "pinterest"] }, { c2: ["pinterest"] }]));
        expect(ordered.slice(0, 2)).toEqual(["pinterest", "tiktok"]);
        expect(ordered).toHaveLength(list.length);
    });

    it("4: the price units that fit what they offer come first, every unit kept", () => {
        expect(competitorPriceUnits("Service").slice(0, 3)).toEqual(["Hour", "Session", "Client"]);
        expect(competitorPriceUnits("Physical product").slice(0, 2)).toEqual(["Product", "Order"]);
        expect(competitorPriceUnits("Digital product")[0]).toBe("User");
        expect(competitorPriceUnits("Service")).toHaveLength(competitorPriceUnits().length);
    });
});

describe("the one tailoring rule on the Competitor card (Questions 2, 3.1)", () => {
    it("every question that puts options first says so in its \"i\", in the group drawn from previous parts", () => {
        for (const id of ["k1", "k2", "k5", "k6", "k8", "k9", "k15", "k17", "k18"] as const) {
            expect(COMPETITOR_INFO[id].some(point => groupOf(point) === "before"), id).toBe(true);
        }
    });
});

describe("questions, options & limits per type (the plan of 2027-01-01, P1 to P4)", () => {
    const throws = { id: "o-throws", name: "Throws", category: "Physical product", questions: { o31: ["home"], o32: ["soft"] } };
    const classes = { id: "o-classes", name: "Classes", category: "Service", questions: { o34: ["skill"] } };

    it("P1 and P2: a direct competitor takes its Type, kind and which from the Offering it names, and the only Offering is chosen for it", () => {
        expect(competitorWithOffering({}, "direct", [throws])).toEqual({ k19: ["o-throws"], k1: ["Physical product"], k17: ["home"], k18: ["soft"] });
        expect(competitorWithOffering({ k19: ["o-classes"], k18: ["soft"] }, "direct", [throws, classes])).toEqual({ k19: ["o-classes"], k1: ["Service"], k17: ["skill"] });
        expect(competitorOfferTaken({ k19: ["o-throws"] }, "direct", [throws, classes])).toBe(true);
        // (Two Offerings and none named: nothing is taken, and K1 to K18 are asked as before.)
        expect(competitorOfferTaken({}, "direct", [throws, classes])).toBe(false);
        // (An Offering that has gone is cleared.)
        expect(competitorWithOffering({ k19: ["o-gone"] }, "indirect", [throws, classes])).toEqual({});
    });

    it("P3: an indirect competitor or a substitute is not offered the Offering's own kind at its finest level", () => {
        expect(competitorOwnKind({ k19: ["o-throws"], k1: ["Physical product"], k17: ["home"] }, "indirect", [throws, classes])).toEqual({ k18: "soft" });
        expect(competitorOwnKind({ k19: ["o-classes"], k1: ["Service"] }, "substitutes", [throws, classes])).toEqual({ k17: "skill" });
        // (Another Type or another kind: nothing is left out.)
        expect(competitorOwnKind({ k19: ["o-throws"], k1: ["Physical product"], k17: ["electronics"] }, "indirect", [throws])).toEqual({});
        expect(competitorOwnKind({ k19: ["o-throws"], k1: ["Digital product"] }, "indirect", [throws])).toEqual({});
        expect(competitorOwnKind({ k19: ["o-throws"], k1: ["Physical product"], k17: ["home"] }, "direct", [throws])).toEqual({});
    });

    it("P4: a competitor that names an Offering is counted with that Offering alone on Financials", () => {
        const rival = { name: "Warm", type: "indirect", questions: { k19: ["o-throws"], k15: ["80", "90", "Product"] } };
        expect(offeringCompetitors([rival], [throws, classes], "o-throws").competitors).toHaveLength(1);
        expect(offeringCompetitors([rival], [throws, classes], "o-classes").competitors).toHaveLength(0);
    });
});
