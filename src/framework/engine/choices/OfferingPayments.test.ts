import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { effectiveOfferingAnswers, offeringContextOf } from "../answers/EffectiveAnswers";
import { journeySuggestions } from "../JourneySuggestions";
import type { SegmentIdentity } from "../SegmentContext";
import { SEGMENT_QUESTIONS } from "./SegmentQuestions";
import { OFFERING_BOX_QUESTIONS, offeringAsks, offeringOptions, type OfferingContext } from "./OfferingQuestions";

/*
 * HOW YOU TAKE PAYMENTS, ON THE OFFERING (O38; the owner's pick 2026-12-23 23:22 UTC+2, "Move it to the Offering": asked beside How do they pay?, only for Offerings
 * sold directly by you, started from your last Offering's answer). The rules it had on the Segment (2026-12-14, I2 2026-12-19, 2.8) hold here.
 */

const people: SegmentIdentity = { relationships: ["b2c"], marketType: "single", audience: ["adult"], stage: "plan" };
const firms: SegmentIdentity = { relationships: ["b2b"], marketType: "single", audience: ["small"], buyerCategory: ["b2b:direct"], stage: "plan" };
const ids = (list: readonly { id: string }[]) => list.map(entry => entry.id);
const segmentOf = (questions: Record<string, string[]>, offerings: { category?: string; questions?: Record<string, string[]> }[]) => asBusinessFoundationValue({
    segments: [{ id: "s", name: "Customers", questions, profiles: [], offerings: offerings.map((entry, at) => ({ id: "o" + at, name: "Offering " + at, category: entry.category ?? "Service", questions: entry.questions ?? {} })) }]
}).segments[0];
const contextOf = (questions: Record<string, string[]>, identity: SegmentIdentity = firms, category = "Service") => {
    const segment = segmentOf(questions, [{ category }]);
    return offeringContextOf(segment.offerings[0], segment, identity);
};

describe("How do you take payments? on the Offering (Questions 16, O38)", () => {
    it("leaves the Segment and stands before How do they pay? in Purchase & Delivery", () => {
        expect(SEGMENT_QUESTIONS.some(entry => entry.id === "pay")).toBe(false);
        const delivery = OFFERING_BOX_QUESTIONS.delivery;
        expect(delivery.indexOf("o38")).toBe(delivery.indexOf("o30") - 1);
    });

    it("is asked only where they buy from you yourself: online, in your own shop, at markets or directly, or nothing said yet", () => {
        expect(offeringAsks("o38", contextOf({ setting: ["marketplace"] }), {})).toBe(false);
        // (In a shop: your own takes the money, another business's takes it for you; each Offering's Which shops sell it?, O40, since 2026-12-24.)
        expect(offeringAsks("o38", contextOf({ setting: ["shop"] }), { o40: ["stockists", "resellers"] })).toBe(false);
        expect(offeringAsks("o38", contextOf({ setting: ["shop"] }), { o40: ["own", "stockists"] })).toBe(true);
        expect(offeringAsks("o38", contextOf({ setting: ["shop", "markets"] }), {})).toBe(true);
        expect(offeringAsks("o38", contextOf({ setting: ["direct"] }), {})).toBe(true);
        expect(offeringAsks("o38", contextOf({}), {})).toBe(true);
        // (A saved answer where they no longer buy from you is not shown.)
        const segment = segmentOf({ setting: ["marketplace"] }, [{ questions: { o38: ["card"] } }]);
        expect(effectiveOfferingAnswers(segment.offerings[0], segment, firms).o38).toBeUndefined();
    });

    it("is not asked of a download only a marketplace or an app store hands over, which take the payment", () => {
        const digital = contextOf({ setting: ["online"] }, people, "Digital product");
        expect(offeringAsks("o38", digital, { o29: ["download"], o29s: ["marketplace", "appstore"] })).toBe(false);
        expect(offeringAsks("o38", digital, { o29: ["download"], o29s: ["website", "marketplace"] })).toBe(true);
    });

    it("offers invoicing to business customers only, no Cash where they buy online only, and no Buy Now, Pay Later for minors", () => {
        expect(ids(offeringOptions("o38", contextOf({ setting: ["own"] }, people)))).toEqual(["card", "wallet", "cash", "bnpl", "transfer"]);
        expect(ids(offeringOptions("o38", contextOf({ setting: ["own"] })))).toEqual(["card", "wallet", "cash", "bnpl", "invoicepo", "transfer"]);
        expect(ids(offeringOptions("o38", contextOf({ setting: ["online"] })))).not.toContain("cash");
        expect(ids(offeringOptions("o38", contextOf({ setting: ["online", "marketplace"] })))).not.toContain("cash");
        expect(ids(offeringOptions("o38", contextOf({ setting: ["online", "own"] })))).toContain("cash");
        expect(ids(offeringOptions("o38", contextOf({ age: ["minor"], setting: ["own"] }, { ...people, audience: ["young"] })))).not.toContain("bnpl");
    });

    it("starts from the Segment for the first Offering: Digital wallets online, Invoice or purchase order where a manager or procurement decides", () => {
        const first = (questions: Record<string, string[]>, identity: SegmentIdentity = firms) => {
            const segment = segmentOf(questions, [{}]);
            return effectiveOfferingAnswers(segment.offerings[0], segment, identity).o38;
        };
        expect(first({ setting: ["online"] }, people)).toEqual(["wallet"]);
        expect(first({ setting: ["own"] }, people)).toBeUndefined();
        expect(first({ authorise: ["executive"] })).toEqual(["invoicepo"]);
        expect(first({ setting: ["online"], authorise: ["procurement"] })).toEqual(["wallet", "invoicepo"]);
        expect(first({ authorise: ["solo"] })).toBeUndefined();
        // (F2: Enterprise sets Large, which starts Formal procurement, and so Invoice or purchase order.)
        expect(first({ orgtype: ["private"] }, { ...firms, audience: ["enterprise"] })).toEqual(["invoicepo"]);
    });

    it("starts each later Offering from the one before it, and keeps a chosen answer", () => {
        const segment = segmentOf({ setting: ["online"] }, [{ questions: { o38: ["card", "transfer"] } }, {}, { questions: { o38: ["wallet"] } }, {}]);
        expect(segment.offerings.map(offering => effectiveOfferingAnswers(offering, segment, firms).o38)).toEqual([["card", "transfer"], ["card", "transfer"], ["wallet"], ["wallet"]]);
    });

    it("offers On invoice terms in How do they pay? only where this Offering takes invoices", () => {
        const context: OfferingContext = contextOf({ setting: ["direct"] });
        expect(ids(offeringOptions("o30", context, { o25: ["project"], o38: ["invoicepo"] }))).toContain("invoice");
        expect(ids(offeringOptions("o30", context, { o25: ["project"], o38: ["card"] }))).not.toContain("invoice");
    });

    it("makes each way a Direct Payment channel for the Offerings that take it", () => {
        const segment = segmentOf({ setting: ["shop"] }, [{ questions: { o40: ["own"], o38: ["card"] } }, { questions: { o40: ["own"], o38: ["card", "bnpl"] } }]);
        const purchase = journeySuggestions(segment, firms).filter(entry => entry.stage === "purchase" && entry.category === "Direct Payment");
        expect(purchase.map(entry => [entry.name, entry.offeringIds])).toEqual([["Card", ["o0", "o1"]], ["Payment Link", ["o1"]]]);
        const marketplace = segmentOf({ setting: ["marketplace"] }, [{ questions: { o38: ["card"] } }]);
        expect(journeySuggestions(marketplace, firms).some(entry => entry.category === "Direct Payment")).toBe(false);
    });
});
