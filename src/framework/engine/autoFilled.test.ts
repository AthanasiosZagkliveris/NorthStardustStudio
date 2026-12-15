import { describe, expect, it } from "vitest";
import { capacityCeiling, createDemand, createDemandSource, demandBasisDraft } from "./DemandCapacity";

/* The fields that start from earlier answers, P1 to P9 (owner, 2026-11-18 03:01: "All, P1 to P9"). */

describe("P1 and P2: a source's Basis draft and what the founders' hours allow", () => {
    it("drafts the Basis from the source's own working", () => {
        const demand = { ...createDemand(), sources: [{ ...createDemandSource("other"), id: "s1", estimate: "10" }] };
        expect(demandBasisDraft(demand, "s1")).toMatch(/^[A-Z].*10.*\.$/);
        expect(demandBasisDraft({ ...createDemand(), sources: [{ ...createDemandSource("other"), id: "s2" }] }, "s2")).toBe("");
    });
    it("says how many a month the founders' delivery hours allow of one Offering", () => {
        const founders = [{ id: "f1", name: "A", hours: "160", deliveryHours: "80", deliveryShare: "" }, { id: "f2", name: "B", hours: "160", deliveryHours: "40", deliveryShare: "" }];
        const delivery = { hours: { f1: "4", f2: "2", partner: "5" } } as never;
        expect(capacityCeiling(founders, delivery)).toBe(20);
        expect(capacityCeiling(founders, undefined)).toBeNull();
    });
});

describe("P9: an Objective's drafts", () => {
    it("names an Objective from each open item and each uncovered skill", async () => {
        const { openItemObjective } = await import("./choices/OfferingQuestions");
        expect(openItemObjective({ kind: "Unmet value", text: "", about: "Good support" })).toBe("Lead on good support");
        expect(openItemObjective({ kind: "Worry left open", text: "", about: "The price or their budget" })).toBe("Answer the worry about the price or their budget");
        expect(openItemObjective({ kind: "Unwanted benefit", text: "" })).toBeNull();
        const { InterviewSession } = await import("../interview");
        const { frameworkRegistry } = await import("./FrameworkRegistry");
        const { strategyObjectiveDrafts } = await import("./BusinessDocuments");
        const quill = (await import("../../data/examples/quillfield-automation-llc.json")).default as unknown as { systems: Record<string, never> };
        const load = (number: number, id: string) => InterviewSession.fromJSON(quill.systems[String(number)] ?? ({ responses: [] } as never), frameworkRegistry.getFramework(id));
        const drafts = strategyObjectiveDrafts({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: "Quillfield" } as never);
        // (Quillfield's Value Propositions are complete and its skills covered: nothing to draft, so no link shows.)
        expect(drafts).toEqual([]);
        expect(new Set(drafts).size).toBe(drafts.length);
    });
});

describe("K15 and P7: what competitors charge", () => {
    it("keeps From and To as typed, drops an old Not known yet, and spans the Segment's competitors", async () => {
        const { competitorSettle, competitorsPriceRange, competitorTable } = await import("./choices/CompetitorQuestions");
        expect(competitorSettle({ k15: ["40", "120"] }, "direct").k15).toEqual(["40", "120"]);
        expect(competitorSettle({ k15: ["40", "120"], "k15-unknown": ["yes"] }, "direct")).toEqual({ k15: ["40", "120"] });
        // (Not asked of the status quo: its answer goes.)
        expect(competitorSettle({ k15: ["40", "120"] }, "status-quo").k15).toBeUndefined();
        expect(competitorsPriceRange([{ type: "direct", questions: { k15: ["40", "120"] } }, { type: "indirect", questions: { k15: ["90", "300"] } }, { type: "direct", questions: { "k15-unknown": ["yes"] } }]))
            .toMatchObject({ low: 40, high: 300, byNeeds: false });
        expect(competitorsPriceRange([{ type: "direct", questions: {} }])).toBeNull();
        // K16 (Questions 20, 15.3): only the competitors meeting at least one of the Offering's needs count; while none ticks K16, every one does.
        const rivals = [
            { type: "direct", name: "Loomcraft", questions: { k15: ["1800", "5000"], k16: ["need-a"] } },
            { type: "indirect", name: "Market stall", questions: { k15: ["15", "60"], k16: ["need-b"] } },
            { type: "direct", name: "Atelier", questions: { k15: ["2000", "6000"], k16: ["need-a", "need-b"] } }
        ];
        expect(competitorsPriceRange(rivals, ["need-a"])).toEqual({ low: 1800, high: 6000, names: ["Loomcraft", "Atelier"], byNeeds: true, left: [], turned: false });
        expect(competitorsPriceRange(rivals, ["need-b"])).toEqual({ low: 15, high: 6000, names: ["Market stall", "Atelier"], byNeeds: true, left: [], turned: false });
        expect(competitorsPriceRange(rivals, ["need-c"])).toBeNull();
        expect(competitorsPriceRange(rivals.map(rival => ({ ...rival, questions: { k15: rival.questions.k15 } })), ["need-a"])).toMatchObject({ low: 15, high: 6000, byNeeds: false });
        expect(competitorsPriceRange(rivals, [])).toMatchObject({ low: 15, high: 6000, byNeeds: false });
        // PER (owner, 2026-12-15): kept through saving; beside a price per a unit, only ranges per that unit (or typed before Per was asked) count.
        expect(competitorSettle({ k15: ["30", "80", "Product"] }, "direct").k15).toEqual(["30", "80", "Product"]);
        expect(competitorSettle({ k15: ["30", "80", "Metre"] }, "direct").k15).toEqual(["30", "80"]);
        const perUnit = [
            { type: "direct", name: "Mill, an order", questions: { k15: ["1500", "6000", "Project"] } },
            { type: "direct", name: "Mill, a piece", questions: { k15: ["30", "80", "Product"] } },
            { type: "direct", name: "Older", questions: { k15: ["50", "90"] } }
        ];
        expect(competitorsPriceRange(perUnit, undefined, { unit: "Product" })).toMatchObject({ low: 30, high: 90, names: ["Mill, a piece", "Older"], left: [{ name: "Mill, an order", why: "per project" }] });
        // (P2: a year turned into a month; a price paid once left out beside a monthly one; an Other unit by its name. P5: the tax taken off.)
        const seats = [
            { type: "direct", name: "Yearly", questions: { k15: ["120", "192", "User", "year"] } },
            { type: "direct", name: "Monthly", questions: { k15: ["10", "16", "User", "month"] } },
            { type: "direct", name: "Lifetime", questions: { k15: ["300", "", "User", "once"] } }
        ];
        expect(competitorsPriceRange(seats, undefined, { unit: "User", frequency: "monthly" })).toMatchObject({ low: 10, high: 16, turned: true, left: [{ name: "Lifetime", why: "paid once" }] });
        const patios = [{ type: "direct", name: "Pavers", questions: { k15: ["15", "35", "Other", "", "Square foot"] } }, { type: "direct", name: "Decks", questions: { k15: ["20", "40", "Other", "", "linear foot"] } }];
        expect(competitorsPriceRange(patios, undefined, { unit: "Other", unitOther: "square foot" })).toMatchObject({ low: 15, high: 35, left: [{ name: "Decks", why: "per linear foot" }] });
        expect(competitorsPriceRange([{ type: "direct", name: "Cafe", questions: { k15: ["3.60", "4.20", "Product"] } }], undefined, { unit: "Product", taxOff: 20 })).toMatchObject({ low: 3, high: 3.5 });
        expect(competitorSettle({ k15: ["10", "16", "User", "month"] }, "direct").k15).toEqual(["10", "16", "User", "month"]);
        expect(competitorSettle({ k15: ["10", "16", "Product", "month"] }, "direct").k15).toEqual(["10", "16", "Product"]);
        expect(competitorsPriceRange(perUnit)).toMatchObject({ low: 30, high: 6000 });
        const { competitorPriceText } = await import("./choices/CompetitorQuestions");
        expect(competitorPriceText({ k15: ["30", "80", "Product"] }, "£")).toBe("£30 to £80 per product");
        expect(competitorPriceText({ k15: ["30", "80"] }, "£")).toBe("£30 to £80");
        expect(competitorPriceText({ k15: ["10", "16", "User", "month"] }, "$")).toBe("$10 to $16 per user a month");
        expect(competitorPriceText({ k15: ["15", "35", "Other", "", "Square foot"] }, "$")).toBe("$15 to $35 per square foot");
        // (K16 is kept through saving, as ids; not asked of the status quo.)
        expect(competitorSettle({ k16: ["need-a", "need-a", "need-b"] }, "direct").k16).toEqual(["need-a", "need-b"]);
        expect(competitorSettle({ k16: ["need-a"] }, "status-quo").k16).toBeUndefined();
        const table = competitorTable([{ name: "A", type: "direct", questions: { k15: ["40", "120"] } }], { profiles: [], reach: undefined, currencySymbol: "£" });
        expect(table.rows.find(row => row[0] === "What they charge")).toEqual(["What they charge", "£40 to £120"]);
    });
});
