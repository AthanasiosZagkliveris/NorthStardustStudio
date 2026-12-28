import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { segmentMarketplaceOptions } from "../answers/EffectiveAnswers";
import { segmentIdentityOf } from "../SegmentContext";
import { COMPETITOR_SUBCHANNELS, competitorOffer, competitorPriceUnits, competitorSubchannelOrder, type CompetitorChannelContext } from "./CompetitorQuestions";
import { marketplacesFor } from "./Marketplaces";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";

/*
 * THE COMPETITOR'S DROP-DOWNS (owner's go 2026-12-24 17:18 UTC+2, "Go on"; the plan reviewed and tested at 16:55 UTC+2; Questions 14, K5): the lists of How do
 * they reach customers? ordered by what they offer (K1, their main offer), the Segment's kind and its customers' own answers, never hidden; an indirect
 * competitor's marketplaces follow only the customers. Five scenarios and Lumen & Loom.
 */

const order = (channel: string, context: CompetitorChannelContext, profiles: Record<string, string[]>[] = []) =>
    competitorSubchannelOrder(channel, COMPETITOR_SUBCHANNELS[channel], profiles, context).map(option => option.id);

describe("What do they offer? orders their lists, never hides (Questions 14, K5)", () => {
    it("reads K1 as the kind of main offer", () => {
        expect(competitorOffer({ k1: ["Physical product"] })).toBe("physical");
        expect(competitorOffer({ k1: ["Digital product"] })).toBe("digital");
        expect(competitorOffer({ k1: ["Service"] })).toBe("service");
        expect(competitorOffer({})).toBeUndefined();
    });

    it("puts the Website, Retail & Wholesale and Samples & Trials that fit first, and keeps every option", () => {
        expect(order("website", { offer: "service" })[0]).toBe("booking-registration-page");
        expect(order("website", { offer: "physical" })[0]).toBe("online-store");
        expect(order("retail-wholesale", { offer: "service" }).slice(0, 2)).toEqual(["concession-shop-in-shop", "reseller"]);
        expect(order("samples-trials", { offer: "digital" }).slice(0, 2)).toEqual(["free-trial", "demo"]);
        expect(order("samples-trials", { offer: "service" }).slice(0, 2)).toEqual(["taster-session-free-class", "demo"]);
        for (const channel of ["website", "retail-wholesale", "samples-trials"]) {
            expect([...order(channel, { offer: "service" })].sort()).toEqual(COMPETITOR_SUBCHANNELS[channel].map(option => option.id).sort());
        }
    });

    it("leaves a list in its own order while nothing speaks for it", () => {
        for (const channel of ["website", "email", "phone-messaging", "online-live", "retail-wholesale", "referral-affiliates", "advertising", "print-mail", "samples-trials"]) {
            expect(order(channel, {})).toEqual(COMPETITOR_SUBCHANNELS[channel].map(option => option.id));
        }
    });
});

describe("the customers' own answers order the rest (Questions 14, K5)", () => {
    it("Advertising follows the adverts they see; Print & Mail and Referral & Affiliates where they discover and how they share", () => {
        expect(order("advertising", { segment: { advertising: ["outdoor", "radio"] } }).slice(0, 2)).toEqual(["radio", "billboard-outdoor"]);
        expect(order("advertising", { segment: { advertising: ["journals"] } })[0]).toBe("newspaper-magazine");
        expect(order("print-mail", { segment: { discover: ["post"] } }).slice(0, 2)).toEqual(["direct-mail", "catalogue-brochure"]);
        expect(order("referral-affiliates", { segment: { discover: ["creators"] } })[0]).toBe("influencer-ambassador");
        expect(order("referral-affiliates", { segment: { share: ["friends"] } })[0]).toBe("customer-referral");
    });

    it("Phone & Messaging puts the phone call first where a Profile compares options by one", () => {
        expect(order("phone-messaging", {}, [{ d1: ["a-phone-call"] }])[0]).toBe("phone-call");
        expect(order("phone-messaging", {}, [{ d1: ["a-video-call"] }])).toEqual(COMPETITOR_SUBCHANNELS["phone-messaging"].map(option => option.id));
    });

    it("never reads the founder's own answers: Email stays in its order whatever How do you keep in touch? says", () => {
        expect(order("email", { segment: { keep: ["newsletter", "auto"] } })).toEqual(COMPETITOR_SUBCHANNELS.email.map(option => option.id));
    });
});

describe("Marketplace: the main offer's groups first; an indirect competitor follows only the customers", () => {
    it("orders the groups by the main offer", () => {
        const groups = (offer?: "physical" | "digital" | "service") => marketplacesFor({ country: "GB", frame: "people", relations: [], answers: {}, offer }).map(item => item.entry.id);
        expect(groups("service").indexOf("classbento")).toBeLessThan(groups("service").indexOf("etsy"));
        expect(groups("digital").indexOf("gumroad")).toBeLessThan(groups("digital").indexOf("etsy"));
        expect([...groups("service")].sort()).toEqual([...groups()].sort());
    });
});

describe("What do they charge? Per follows what they offer, every unit kept (Questions 14, K15)", () => {
    it("puts a service's participant and its words, pages and images among its first units", () => {
        const service = competitorPriceUnits("Service", "GB");
        expect(service.slice(0, 9)).toEqual(["Hour", "Session", "Client", "Participant", "Project", "Day", "Word", "Page", "Image"]);
    });
    it("puts a physical product's measures next, in the country's units as an Offering's amount (O25)", () => {
        expect(competitorPriceUnits("Physical product", "GB").slice(0, 6)).toEqual(["Product", "Order", "Kilogram", "Metre", "Square Metre", "Litre"]);
        expect(competitorPriceUnits("Physical product", "US").slice(0, 6)).toEqual(["Product", "Order", "Pound", "Yard", "Square Foot", "Gallon"]);
    });
    it("puts Client among a digital product's first units, for a subscription per account", () => {
        expect(competitorPriceUnits("Digital product", "CA").slice(0, 3)).toEqual(["User", "Product", "Client"]);
    });
    it("keeps every unit for every offer", () => {
        for (const offer of ["Physical product", "Digital product", "Service", ""]) {
            expect([...competitorPriceUnits(offer, "US")].sort()).toEqual([...competitorPriceUnits()].sort());
        }
    });
});

describe("five scenarios", () => {
    it("1. Bristol refill cleaning products (B2C) against a supermarket's eco range: the stockists and a free sample first, billboards as their customers see them", () => {
        expect(order("retail-wholesale", { offer: "physical" })[0]).toBe("retail-stockist");
        expect(order("samples-trials", { offer: "physical" })[0]).toBe("free-sample");
        expect(order("advertising", { segment: { advertising: ["outdoor"] } })[0]).toBe("billboard-outdoor");
        expect(competitorPriceUnits("Physical product", "GB")).toContain("Litre");
    });
    it("2. Denver dog-training app (B2C) against a local trainer (indirect, a service): the Booking Page and a taster first, Rover among its marketplaces", () => {
        expect(order("website", { offer: "service" })[0]).toBe("booking-registration-page");
        expect(order("samples-trials", { offer: "service" })[0]).toBe("taster-session-free-class");
        const list = marketplacesFor({ country: "US", frame: "people", relations: [], answers: {}, offer: "service" }).map(item => item.entry.id);
        expect(list).toContain("rover");
    });
    it("3. Perth mobile bike repair (B2C) against a bike shop: a concession first, every shop kept", () => {
        expect(order("retail-wholesale", { offer: "service" })).toEqual(["concession-shop-in-shop", "reseller", "retail-stockist", "distributor", "wholesale-account"]);
    });
    it("4. Ottawa translation for small firms (B2B) against translation software: the reseller and a free trial first", () => {
        expect(order("retail-wholesale", { offer: "digital", business: true }).slice(0, 3)).toEqual(["reseller", "wholesale-account", "distributor"]);
        expect(order("samples-trials", { offer: "digital", business: true })[0]).toBe("free-trial");
        // (A rival translation agency, a service, charges per word.)
        expect(competitorPriceUnits("Service", "CA").indexOf("Word")).toBeLessThan(9);
    });
    it("5. Limerick craft spirits for bars (B2B) against another distillery: wholesale and a free sample first, trade magazines as newspapers and magazines", () => {
        expect(order("retail-wholesale", { offer: "physical", business: true }).slice(0, 2)).toEqual(["wholesale-account", "distributor"]);
        expect(order("samples-trials", { offer: "physical", business: true }).slice(0, 2)).toEqual(["free-sample", "demo"]);
        expect(order("advertising", { segment: { advertising: ["journals"] } })[0]).toBe("newspaper-magazine");
    });
});

describe("Lumen & Loom: Mill-woven designer throws, an indirect competitor", () => {
    const json = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
    const segment = asBusinessFoundationValue(json.systems["3"].responses.find(response => response.sectionNumber === 1)!.value).segments[0];
    const identity = segmentIdentityOf((json.systems["1"].responses[2].value as { organisation: Parameters<typeof segmentIdentityOf>[0] }).organisation);

    it("as a physical product, puts the product marketplaces first and the class bookings last", () => {
        const list = segmentMarketplaceOptions(segment, identity, [], { offer: "physical", indirect: true }).map(option => option.id);
        const firstOther = list.findIndex(id => !["etsy", "folksy", "noths", "amazon", "ebay", "tiktok", "faire", "onbuy", "wolfbadger", "trademe"].includes(id));
        expect(list.slice(0, firstOther)).toEqual(expect.arrayContaining(["etsy", "noths"]));
        expect(list.indexOf("classbento")).toBeGreaterThan(firstOther - 1);
    });

    it("as a digital product, is offered the download marketplaces your codes would not bring, first", () => {
        const own = segmentMarketplaceOptions(segment, identity).map(option => option.id);
        const digital = segmentMarketplaceOptions(segment, identity, [], { offer: "digital", indirect: true });
        expect(own).not.toContain("gumroad");
        expect(digital.map(option => option.id)).toContain("gumroad");
        expect(digital[0].heading).toBe("Downloads & digital products");
    });

    it("keeps the Segment's own list for a direct competitor", () => {
        const direct = segmentMarketplaceOptions(segment, identity, [], { offer: "physical" }).map(option => option.id);
        expect([...direct].sort()).toEqual([...segmentMarketplaceOptions(segment, identity).map(option => option.id)].sort());
    });
});
