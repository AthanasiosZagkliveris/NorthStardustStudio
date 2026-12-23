import { describe, expect, it } from "vitest";
import { offeringAsks, offeringInfo, offeringKept, offeringOptions, offeringShown, physicalSafetyKinds, type OfferingContext } from "./OfferingQuestions.ts";
import { purposeRelevance } from "../PurposeRelevance.ts";
import { purposesFitCodes, purposesFromCodes, whatFromCodes } from "../legal/OfferingActivities.ts";

/*
    THE PROPOSAL "WHAT IS IT? AFTER WHICH?" (owner's go 2026-12-22 17:33 UTC): What is it? (O37) by country and code, the lines of each group, Is it made for children?
    from who buys, the B2C and B2B order on every card, and the purposes. Each case is one of the proposal's tests.
*/
const ids = (options: readonly { id: string }[]) => options.map(option => option.id);
const physical = (country: string, more: Partial<OfferingContext> = {}): OfferingContext => ({ type: "Physical product", country, ...more });

describe("What is it? (O37)", () => {
    it("is asked only where the group changes a line in the country", () => {
        const soft = { o31: ["home"], o32: ["soft"] };
        expect(offeringAsks("o37", physical("GB"), soft)).toBe(true);
        expect(ids(offeringOptions("o37", physical("GB"), soft))).toEqual(["cushions", "curtains", "bedding"]);
        // (Ireland, Canada and New Zealand have no rule that splits soft furnishings.)
        expect(offeringAsks("o37", physical("IE"), soft)).toBe(false);
        // (Sligo: Ireland has no bicycle rule of its own; Auckland: New Zealand no nickel rule.)
        expect(offeringAsks("o37", physical("IE"), { o31: ["sport"], o32: ["fitness"] })).toBe(false);
        expect(offeringAsks("o37", physical("NZ"), { o31: ["jewellery"], o32: ["fashion"] })).toBe(false);
        // (Seventeen Which? options ask nothing more: candles, for one.)
        expect(offeringAsks("o37", physical("GB"), { o31: ["home"], o32: ["candles"] })).toBe(false);
    });
    it("offers For collectors in GB and Ireland only, and children's coats in the US for a product made for children", () => {
        expect(ids(offeringOptions("o37", physical("GB"), { o31: ["toys"], o32: ["toys"] }))).toEqual(["under3", "over3", "collectors"]);
        expect(ids(offeringOptions("o37", physical("AU"), { o31: ["toys"], o32: ["toys"] }))).toEqual(["under3", "over3"]);
        // (Leicester: the drawstring group is US-only.)
        expect(ids(offeringOptions("o37", physical("GB"), { o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }))).toEqual(["nightwear", "other"]);
        expect(ids(offeringOptions("o37", physical("US"), { o31: ["clothing"], o32: ["clothes"], o36: ["yes"] }))).toEqual(["nightwear", "outerwear", "other"]);
        expect(ids(offeringOptions("o37", physical("US"), { o31: ["clothing"], o32: ["clothes"], o36: ["no"] }))).toEqual(["nightwear", "other"]);
    });
    it("narrows to the groups a code names, and keeps one left alone", () => {
        // (Austin roller blind maker, US 337920: soft furnishings, then Curtains & blinds, kept.)
        const austin = physical("US", { activityCodes: ["337920"] });
        const shown = offeringShown({}, austin);
        expect(shown.o31).toEqual(["home"]);
        expect(shown.o32).toEqual(["soft"]);
        expect(offeringKept("o37", austin, shown)).toEqual(["curtains"]);
        expect(ids(offeringOptions("o37", physical("US", { activityCodes: ["314120"] }), { o31: ["home"], o32: ["soft"] }))).toEqual(["curtains", "bedding"]);
        // (UK 13.92/1 keeps all three: the official notes don't split them.)
        expect(whatFromCodes("GB", ["13921"], "home:soft")).toEqual({ first: [], narrow: [] });
        expect(offeringAsks("o37", physical("GB", { activityCodes: ["13921"] }), { o31: ["home"], o32: ["soft"] })).toBe(true);
        // (Rotorua blanket weaver: kind, Which? and the group kept; New Zealand asks none, so only the code's group stands.)
        expect(whatFromCodes("NZ", ["C133330"], "home:soft").narrow).toEqual(["bedding"]);
        // (US 327110 puts Ceramic first but narrows nothing; UK 23.41 keeps Ceramic.)
        expect(whatFromCodes("US", ["327110"], "home:tableware")).toEqual({ first: ["ceramic"], narrow: [] });
        expect(offeringKept("o37", physical("GB", { activityCodes: ["23410"] }), { o31: ["home"], o32: ["tableware"] })).toEqual(["ceramic"]);
    });
    it("starts a toy's age group from the end user's age", () => {
        expect(offeringShown({ o31: ["toys"], o32: ["toys"] }, physical("GB", { userAge: "baby" })).o37).toEqual(["under3"]);
        expect(offeringShown({ o31: ["toys"], o32: ["toys"] }, physical("GB", { userAge: "child" })).o37).toEqual(["over3"]);
    });
});

describe("the lines of each group", () => {
    it("fixes the four wrong results of the whole Which?", () => {
        // (Lumen's throws: no furniture fire line.)
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["soft"], o37: ["bedding"] }).kinds).toEqual(["textiles"]);
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["soft"], o37: ["cushions"] }).kinds).toEqual(["textiles", "furniture"]);
        // (A wooden chopping board: no ceramics line, the general food contact line.)
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["tableware"], o37: ["other"] })).toMatchObject({ kinds: [], lines: ["food-other"] });
        // (A child's T-shirt: no children's nightwear line.)
        expect(physicalSafetyKinds("GB", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"], o37: ["other"] }).kinds).toEqual(["textiles"]);
        // (A dining table: no upholstered furniture line, and in Australia no toppling line.)
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["furniture"], o37: ["tables"] }).kinds).toEqual([]);
        expect(physicalSafetyKinds("AU", { o31: ["home"], o32: ["furniture"], o37: ["tables"] }).kinds).toEqual([]);
        expect(physicalSafetyKinds("AU", { o31: ["home"], o32: ["furniture"], o37: ["storage"] }).kinds).toEqual(["furniture"]);
        expect(physicalSafetyKinds("US", { o31: ["home"], o32: ["furniture"], o37: ["storage"] }).lines).toEqual(["storage-tipping"]);
    });
    it("says the new lines where their country has them", () => {
        expect(physicalSafetyKinds("US", { o31: ["home"], o32: ["soft"], o37: ["curtains"] }).lines).toEqual(["blind-cords"]);
        expect(physicalSafetyKinds("GB", { o31: ["home"], o32: ["soft"], o37: ["curtains"] }).lines).toEqual([]);
        // (Ballarat: the AU bicycle line; Calgary: the CA cribs line; Whitby: no toy line for collectors.)
        expect(physicalSafetyKinds("AU", { o31: ["sport"], o32: ["fitness"], o37: ["bicycles"] }).lines).toEqual(["bicycles"]);
        expect(physicalSafetyKinds("CA", { o31: ["toys"], o32: ["baby"], o37: ["sleep"] })).toMatchObject({ kinds: [], lines: ["cribs"] });
        expect(physicalSafetyKinds("AU", { o31: ["toys"], o32: ["baby"], o37: ["sleep"] }).kinds).toEqual(["children"]);
        expect(physicalSafetyKinds("GB", { o31: ["toys"], o32: ["toys"], o37: ["collectors"] }).kinds).toEqual([]);
        expect(physicalSafetyKinds("GB", { o31: ["toys"], o32: ["toys"], o37: ["under3"] }).kinds).toEqual(["toys"]);
        // (Perth children's pyjamas: the AU nightwear standard.)
        expect(physicalSafetyKinds("AU", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"], o37: ["nightwear"] }).kinds).toEqual(["children", "textiles"]);
        expect(physicalSafetyKinds("US", { o31: ["clothing"], o32: ["clothes"], o36: ["yes"], o37: ["outerwear"] }).lines).toEqual(["drawstrings"]);
    });
});

describe("Is it made for children?, from who buys", () => {
    const furniture = { o31: ["home"], o32: ["furniture"] };
    it("keeps it where Positioning and the Segment say", () => {
        // (B2C Direct: the Segment's age; with none, the buyer's life stage.)
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "direct", segmentAge: "established" }), furniture)).toEqual(["no"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "direct", segmentAge: "minor" }), furniture)).toEqual(["yes"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "direct", lifeStages: ["adult", "senior"] }), furniture)).toEqual(["no"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "direct", lifeStages: ["young"] }), furniture)).toBeNull();
        // (B2C Proxy: the user's age; with none, the end user's life stage.)
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "proxy", userAge: "child" }), furniture)).toEqual(["yes"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "proxy", userStages: ["age:adult"] }), furniture)).toEqual(["no"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "proxy", userStages: ["age:minor", "age:adult"] }), furniture)).toBeNull();
        // (Dual-Intent, F3 (the plan "Segment card & Business System unlock", 2026-12-23): a minor on either side is Yes; both sides adult or senior, No; else asked.)
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "dual", segmentAge: "established", userStages: ["age:adult"] }), furniture)).toEqual(["no"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "dual", lifeStages: ["adult"], userAge: "child" }), furniture)).toEqual(["yes"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "dual", segmentAge: "minor", userStages: ["age:adult"] }), furniture)).toEqual(["yes"]);
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "dual", lifeStages: ["young"], userStages: ["age:adult"] }), furniture)).toBeNull();
        // (Dual-Intent with nothing to read: asked. Coventry: the Employer kept as No; any other business asked, Yes first for education.)
        expect(offeringKept("o36", physical("GB", { frame: "people", buyer: "dual" }), furniture)).toBeNull();
        expect(offeringKept("o36", physical("GB", { frame: "business", relations: ["rel:employer"] }), furniture)).toEqual(["no"]);
        const nursery = physical("GB", { frame: "business", relations: ["rel:institution"], industry: "education" });
        expect(offeringKept("o36", nursery, furniture)).toBeNull();
        expect(ids(offeringOptions("o36", nursery, furniture))[0]).toBe("yes");
        expect(ids(offeringOptions("o36", physical("GB", { frame: "business", industry: "hospitality" }), furniture))[0]).toBe("no");
    });
});

describe("B2C and B2B on every Offering card", () => {
    it("orders a Physical product's options by the scale, the relationship and the industry", () => {
        expect(ids(offeringOptions("o25", physical("GB", { frame: "business", scales: ["mid"] })))).toEqual(["pack", "amount", "item"]);
        expect(ids(offeringOptions("o25", physical("GB", { frame: "business", scales: ["solo"] })))[0]).toBe("item");
        expect(ids(offeringOptions("o20", physical("GB", { frame: "business", scales: ["enterprise"] }), { o29: ["delivered"] }))[0]).toBe("freight");
        expect(ids(offeringOptions("o31", physical("GB", { frame: "business", relations: ["rel:employer"] }))).slice(0, 2)).toEqual(["clothing", "sport"]);
        // (Galway hotel tableware: Home & living, then Kitchen & tableware and Ceramic.)
        const hotel = physical("IE", { frame: "business", industry: "hospitality" });
        expect(ids(offeringOptions("o31", hotel))[0]).toBe("home");
        expect(ids(offeringOptions("o32", hotel, { o31: ["home"] }))[0]).toBe("tableware");
        // (A Segment of people keeps today's order.)
        expect(ids(offeringOptions("o25", physical("GB", { frame: "people", scales: ["mid"] })))).toEqual(["item", "pack", "amount"]);
    });
    it("orders a Digital product's and a Service's", () => {
        const digital = (more: Partial<OfferingContext>): OfferingContext => ({ type: "Digital product", country: "GB", frame: "business", ...more });
        expect(ids(offeringOptions("o28f", digital({ scales: ["smb"] }), { o28: ["subscription"] }))[0]).toBe("week");
        expect(ids(offeringOptions("o28f", digital({ scales: ["mid"] }), { o28: ["subscription"] }))[0]).toBe("year");
        // (Limerick school timetable app: an institution, Learning first.)
        expect(ids(offeringOptions("o32", digital({ relations: ["rel:institution"] }), { o31: ["software"] }))[0]).toBe("learning");
        const service = (more: Partial<OfferingContext>): OfferingContext => ({ type: "Service", country: "GB", frame: "business", ...more });
        // (Swindon office plant care: Mid-Market, a retainer first, at their site first.)
        expect(ids(offeringOptions("o25", service({ scales: ["mid"] }), { o34: ["task"] }))[0]).toBe("retainer");
        expect(ids(offeringOptions("o29w", service({ buyer: "direct" }), { o29: ["inperson"] }))[0]).toBe("theirs");
        // (Halifax fractional bookkeeper: a solopreneur, a task and hours first.)
        expect(ids(offeringOptions("o34", service({ scales: ["solo"] })))[0]).toBe("task");
        expect(ids(offeringOptions("o25", service({ scales: ["solo"] }), { o34: ["task"] }))[0]).toBe("hours");
        // (Kilkenny brand designer: a business serving its clients, work made for them, and the "i" on the rights.)
        expect(ids(offeringOptions("o34", service({ relations: ["rel:serving"] })))[0]).toBe("work");
        expect(offeringInfo("o34", service({ relations: ["rel:serving"] })).some(line => line.includes("the rights you give"))).toBe(true);
    });
    it("says the given licence, the work-only rule and the public body's 30 days", () => {
        const digital = (more: Partial<OfferingContext>): OfferingContext => ({ type: "Digital product", country: "GB", ...more });
        expect(offeringInfo("o25", digital({ frame: "people" })).some(line => line.startsWith("A personal and a business licence"))).toBe(true);
        expect(offeringInfo("o25", digital({ frame: "business", relations: ["rel:intermediary"] })).some(line => line.startsWith("A licence to resell it"))).toBe(true);
        expect(offeringInfo("o25", digital({ frame: "business", relations: ["rel:serving"] })).some(line => line.startsWith("A licence for each client"))).toBe(true);
        expect(offeringInfo("o31", physical("GB", { frame: "business", buyer: "direct" })).some(line => line.includes("only for use at work"))).toBe(true);
        expect(offeringInfo("o31", physical("GB", { frame: "business", buyer: "proxy" })).some(line => line.includes("only for use at work"))).toBe(false);
        const service: OfferingContext = { type: "Service", country: "GB", frame: "business", scales: ["enterprise"] };
        expect(offeringInfo("o30", service, { o38: ["invoicepo"] }).some(line => line.includes("within 30 days"))).toBe(true);
    });
});

describe("the purposes", () => {
    it("order every Offering card after the activity code", () => {
        const learning: OfferingContext = { type: "Service", country: "GB", purposes: ["learning"] };
        expect(ids(offeringOptions("o34", learning))[0]).toBe("skill");
        expect(ids(offeringOptions("o31", physical("GB", { purposes: ["gifting"] })))[0]).toBe("jewellery");
        // (The code names the trade: it stays first.)
        expect(ids(offeringOptions("o31", physical("GB", { purposes: ["gifting"], activityCodes: ["13921"] })))[0]).toBe("home");
    });
    it("come first from the activity code", () => {
        expect(purposesFromCodes("GB", ["13921", "85520"])).toEqual(["everyday", "learning"]);
        expect(purposesFromCodes("US", ["541512"])).toEqual(["productivity", "growth"]);
        expect(purposesFromCodes("NZ", ["Q851110"])).toEqual(["health"]);
    });
    it("leave Gifting out for B2B Direct Buyers at every scale, and keep it possible for Dual-Intent", () => {
        const at = (category: string, scale: string) => purposeRelevance({ models: ["b2b"], categories: ["b2b:" + category], relationships: [], businessScales: [scale] })?.gifting;
        for (const scale of ["smb", "mid", "enterprise"]) {
            expect(at("direct", scale)).toBe(0);
            expect(at("dual", scale)).toBe(1);
            expect(at("proxy", scale)).toBe(2);
        }
        expect(at("direct", "solo")).toBe(0);
        // (B2C keeps its table: Proxy a main purpose.)
        expect(purposeRelevance({ models: ["b2c"], categories: ["b2c:proxy"], relationships: [] })?.gifting).toBe(2);
    });
});

describe("the purposes the activity codes fit (owner, 2026-12-22 18:54 UTC)", () => {
    it("Lumen's weaving and craft teaching fit eight purposes, Creation & Expression among them", () => {
        const fits = purposesFitCodes("GB", ["13921", "85520"]);
        expect(fits).toContain("creation");
        expect([...(fits ?? [])].sort()).toEqual(["creation", "entertainment", "everyday", "gifting", "health", "learning", "protection", "social"]);
    });
    it("Quillfield's systems design fits Productivity and not Everyday Needs", () => {
        const fits = purposesFitCodes("US", ["541512"]);
        expect(fits).toContain("productivity");
        expect(fits).not.toContain("everyday");
    });
    it("a shop, software or no code fits every purpose", () => {
        expect(purposesFitCodes("GB", ["47910"])).toBeNull();
        expect(purposesFitCodes("GB", ["13921", "58290"])).toBeNull();
        expect(purposesFitCodes("GB", [])).toBeNull();
    });
});
