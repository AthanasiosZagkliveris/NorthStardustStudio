import { describe, expect, it } from "vitest";
import { offeringAsks, offeringKept, offeringOptions, offeringShown, type OfferingContext } from "./OfferingQuestions.ts";
import { offeringOrder } from "../legal/OfferingActivities.ts";

/* THE PLAN "NARROWING THE OFFERING CARD FROM THE SEGMENT AND THE ACTIVITY CODES" (owner's go 2026-12-23 01:09 UTC+2): one test per step, then its five scenarios. */
const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
const physical = (codes: string[], more: Partial<OfferingContext> = {}): OfferingContext => ({ type: "Physical product", country: "GB", activityCodes: codes, ...more });
const digital = (country: string, codes: string[], more: Partial<OfferingContext> = {}): OfferingContext => ({ type: "Digital product", country, activityCodes: codes, ...more });
const service = (country: string, codes: string[], more: Partial<OfferingContext> = {}): OfferingContext => ({ type: "Service", country, activityCodes: codes, ...more });

describe("narrowing the Offering card", () => {
    it("N2: the end result by the codes' trade group, consultancy keeping a skill", () => {
        expect(ids(offeringOptions("o34", service("GB", ["85520"])))).toEqual(expect.arrayContaining(["skill", "experience"]));
        expect(ids(offeringOptions("o34", service("GB", ["85520"])))).toHaveLength(2);
        expect(new Set(ids(offeringOptions("o34", service("US", ["541512"]))))).toEqual(new Set(["work", "task", "advice"]));
        expect(new Set(ids(offeringOptions("o34", service("IE", ["70.22"]))))).toEqual(new Set(["work", "task", "advice", "skill"]));
        expect(ids(offeringOptions("o34", service("GB", ["96090"])))).toHaveLength(5);
        // (A saved answer stays.)
        expect(ids(offeringOptions("o34", service("US", ["541512"]), { o34: ["experience"] }))).toContain("experience");
    });
    it("N3 and N6: a Digital product's kind and Which? by the code", () => {
        expect(offeringKept("o31", digital("GB", ["58290"]))).toEqual(["software"]);
        expect(offeringKept("o31", digital("US", ["541512"]))).toBeNull();
        expect(ids(offeringOptions("o31", digital("US", ["541512"])))).toHaveLength(3);
        expect(offeringKept("o32", digital("GB", ["58110"]), { o31: ["read"] })).toEqual(["book"]);
        expect(offeringKept("o32", digital("GB", ["74100"]), { o31: ["files"] })).toBeNull();
    });
    it("N4 and N8: an amount only for goods sold by measure, with their measures", () => {
        expect(ids(offeringOptions("o25", physical(["13921"]), { o31: ["home"], o32: ["soft"] }))).toEqual(["item", "pack"]);
        expect(ids(offeringOptions("o25", physical(["32990"]), { o31: ["craft"], o32: ["beads"] }))).toContain("amount");
        expect(ids(offeringOptions("o25", physical(["32990"]), { o31: ["home"] }))).toContain("amount");
        expect(ids(offeringOptions("o25", physical(["32990"]), { o31: ["home"], o32: ["soft"], o25: ["amount"] }))).toContain("amount");
        expect(ids(offeringOptions("o25m", physical(["32990"]), { o31: ["craft"], o32: ["yarn"], o25: ["amount"] }))).toEqual(["length", "weight"]);
        expect(offeringKept("o25m", physical(["32990"]), { o31: ["craft"], o32: ["beads"], o25: ["amount"] })).toEqual(["weight"]);
    });
    it("N5: a Service's ways to pay by its one sale; a Digital pack of credits is paid before", () => {
        const pay = (sale: string) => ids(offeringOptions("o30", service("GB", []), { o25: [sale] }));
        expect(pay("project")).toEqual(["before", "deposit", "stages", "after"]);
        expect(pay("hours")).toEqual(["before", "deposit", "after"]);
        expect(pay("course")).toEqual(["before", "deposit", "instalments"]);
        expect(offeringKept("o30", service("GB", []), { o25: ["session"], o28: ["subscription"] })).toEqual(["before"]);
        expect(offeringKept("o30", service("GB", []), { o25: ["share"] })).toEqual(["after"]);
        expect(offeringKept("o30", digital("GB", []), { o25: ["credits"], o28: ["once"] })).toEqual(["before"]);
        expect(ids(offeringOptions("o30", service("GB", [], { pay: ["invoicepo"] }), { o25: ["course"] }))).toContain("invoice");
    });
    it("N7: something to read, watch or listen to is a copy or access, and a seat for a business", () => {
        expect(ids(offeringOptions("o25", digital("GB", []), { o31: ["read"] })).sort()).toEqual(["access", "copy"]);
        expect(ids(offeringOptions("o25", digital("GB", [], { frame: "business" }), { o31: ["read"] })).sort()).toEqual(["access", "copy", "seat"]);
        expect(ids(offeringOptions("o25", digital("GB", []), { o31: ["files"] }))).toHaveLength(4);
    });
    it("N9: a Service project is bought once", () => {
        expect(offeringKept("o28", service("GB", []), { o25: ["project"] })).toEqual(["once"]);
    });
    it("N10: no locker for a business Segment of larger firms", () => {
        const large = physical(["32990"], { frame: "business", scales: ["mid"] });
        expect(offeringKept("o29d", large, { o29: ["delivered"] })).toEqual(["address"]);
        expect(offeringKept("o29d", physical(["32990"], { frame: "business", scales: ["solo", "mid"] }), { o29: ["delivered"] })).toBeNull();
    });
    it("N11: an app store only for software on a phone or tablet", () => {
        expect(ids(offeringOptions("o29s", digital("GB", []), { o31: ["read"] }))).toEqual(["website", "marketplace"]);
        expect(ids(offeringOptions("o29s", digital("GB", []), { o31: ["software"], o33: ["phone"] }))).toContain("appstore");
        expect(ids(offeringOptions("o29s", digital("GB", []), { o31: ["read"], o29s: ["appstore"] }))).toContain("appstore");
    });
    it("keeps a saved option on the card as shown", () => {
        expect(offeringShown({ o25: ["amount"], o31: ["home"], o32: ["soft"] }, physical(["32990"])).o25).toEqual(["amount"]);
    });
});

describe("the plan's five scenarios", () => {
    it("Glasgow web developer, SIC 62012", () => {
        expect(offeringOrder("GB", ["62012"]).types).toEqual(["Digital product", "Service"]);
        expect(new Set(ids(offeringOptions("o34", service("GB", ["62012"]))))).toEqual(new Set(["work", "task", "advice"]));
        expect(ids(offeringOptions("o30", service("GB", ["62012"]), { o25: ["project"] }))).toHaveLength(4);
    });
    it("Toronto wheel-throwing classes, NAICS 611610", () => {
        expect(offeringOrder("CA", ["611610"]).types).toEqual(["Service"]);
        expect(new Set(ids(offeringOptions("o34", service("CA", ["611610"]))))).toEqual(new Set(["skill", "experience"]));
        expect(ids(offeringOptions("o30", service("CA", ["611610"]), { o25: ["course"] }))).toEqual(["before", "deposit", "instalments"]);
    });
    it("Dublin podcast studio, NACE 59.20", () => {
        expect(offeringOrder("IE", ["59.20"]).types).toEqual(["Digital product", "Service"]);
        expect(offeringKept("o31", digital("IE", ["59.20"]))).toEqual(["read"]);
        expect(ids(offeringOptions("o34", service("IE", ["59.20"])))).toHaveLength(5);
    });
    it("Christchurch window cleaner, ANZSIC N731110", () => {
        expect(offeringOrder("NZ", ["N731110"]).types).toEqual(["Service"]);
        expect(offeringKept("o34", service("NZ", ["N731110"]))).toEqual(["task"]);
        expect(offeringAsks("o34", service("NZ", ["N731110"]))).toBe(false);
        expect(ids(offeringOptions("o30", service("NZ", ["N731110"]), { o25: ["hours"] }))).toEqual(["before", "deposit", "after"]);
    });
    it("Leeds candle maker, SIC 32990", () => {
        expect(offeringOrder("GB", ["32990"]).types).toEqual(["Physical product"]);
        expect(ids(offeringOptions("o25", physical(["32990"]), { o31: ["home"], o32: ["decor"] }))).toEqual(["item", "pack"]);
    });
});
