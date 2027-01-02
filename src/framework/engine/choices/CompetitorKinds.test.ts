import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "../answers/AnswerBusinessFoundation";
import { competitorKindOrder, competitorOfferOrder, competitorReachOrder, offeringContextOf } from "../answers/EffectiveAnswers";
import { segmentIdentityOf } from "../SegmentContext";
import { COMPETITOR_OFFER_OPTIONS, COMPETITOR_REACH_OPTIONS, competitorKindAsked, competitorKindOptions, competitorKindWording, competitorOfferText, competitorPriceUnits, competitorSettle, competitorWhichOptions,
    offeringCompetitors } from "./CompetitorQuestions";
import { marketplacesFor } from "./Marketplaces";
import { offeringOptions } from "./OfferingQuestions";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";

/*
 * WHAT A COMPETITOR OFFERS, DESCRIBED AS YOUR OFFERINGS ARE (owner, 2026-12-24 20:23 UTC+2, "Ok to both"; the plan "Competitor card: what they offer";
 * Questions 14, K17 and K18; Questions 20, 12): the Offering's own kinds on the Competitor card, read by the price matching, Per and the marketplaces; an
 * indirect competitor or a substitute matched by its needs whatever its Type; Pound, Yard, Square Foot and Gallon in the US only. Five scenarios and Lumen & Loom.
 */

const groups = (kind: string, offer: "physical" | "digital" | "service", country = "GB") =>
    marketplacesFor({ country, frame: "people", relations: [], answers: {}, offer, kind }).map(item => item.entry.group);
const firstGroup = (kind: string, offer: "physical" | "digital" | "service", country = "GB") => groups(kind, offer, country)[0];

describe("K17 and K18 ask the Offering's own lists (Questions 14, K17 and K18)", () => {
    it("asks the kinds of what they offer, and Which? for a product only", () => {
        expect(competitorKindOptions({ k1: ["Physical product"] }).map(option => option.id)).toContain("home");
        expect(competitorKindOptions({ k1: ["Digital product"] }).map(option => option.id)).toEqual(["read", "files", "software"]);
        expect(competitorKindOptions({ k1: ["Service"] }).map(option => option.id)).toEqual(["work", "task", "advice", "skill", "experience"]);
        expect(competitorKindAsked("direct", "k17", {})).toBe(false);
        expect(competitorKindAsked("indirect", "k17", { k1: ["Service"] })).toBe(true);
        expect(competitorKindAsked("direct", "k18", { k1: ["Service"], k17: ["skill"] })).toBe(false);
        expect(competitorKindAsked("substitutes", "k18", { k1: ["Physical product"], k17: ["home"] })).toBe(true);
        expect(competitorKindAsked("status-quo", "k17", { k1: ["Service"] })).toBe(false);
        expect(competitorWhichOptions({ k1: ["Physical product"], k17: ["home"] }).map(option => option.id)).toContain("soft");
    });

    it("words a service's kind by what customers have at the end, and a substitute's as an alternative", () => {
        expect(competitorKindWording("direct", { k1: ["Service"] })).toBe("What do customers have at the end?");
        expect(competitorKindWording("direct", { k1: ["Physical product"] })).toBe("What kind is it?");
        expect(competitorKindWording("substitutes", { k1: ["Digital product"] })).toBe("What kind of alternative is it?");
    });

    it("clears K17 and K18 when K1 changes to a Type they do not fit", () => {
        const settled = competitorSettle({ k1: ["Service"], k17: ["home"], k18: ["soft"] }, "direct");
        expect(settled.k17 ?? []).toEqual([]);
        expect(settled.k18 ?? []).toEqual([]);
        const kept = competitorSettle({ k1: ["Physical product"], k17: ["home"], k18: ["soft"] }, "direct");
        expect(kept.k17).toEqual(["home"]);
        expect(kept.k18).toEqual(["soft"]);
    });

    it("prints the kind in the plan's What they offer row", () => {
        expect(competitorOfferText({ k1: ["Service"], k17: ["skill"] })).toBe("Service, a skill they learn");
        expect(competitorOfferText({ k1: ["Physical product"], k17: ["home"], k18: ["soft"] })).toBe("Physical product, Home & living, Soft furnishings & bedding");
        expect(competitorOfferText({ k1: ["Digital product"] })).toBe("Digital product");
    });
});

describe("an indirect competitor or a substitute is matched by its needs, never by its Type (Questions 20, 12)", () => {
    const offerings = [
        { id: "throws", category: "Physical product", needsAddressed: ["warm"], questions: { o31: ["home"], o32: ["soft"] } },
        { id: "workshops", category: "Service", needsAddressed: ["learn"], questions: { o34: ["skill"] } }
    ];
    it("keeps an indirect competitor of another Type with the Offering whose needs it meets", () => {
        const app = { id: "app", type: "indirect", questions: { k1: ["Digital product"], k15: ["5", "15", "User"], k16: ["learn"] } };
        expect(offeringCompetitors([app], offerings, "workshops").competitors.map(entry => entry.id)).toEqual(["app"]);
        expect(offeringCompetitors([app], offerings, "throws").competitors).toEqual([]);
    });
    it("still drops a direct competitor of another Type", () => {
        const rival = { id: "rival", type: "direct", questions: { k1: ["Digital product"], k15: ["5", "15"], k16: ["learn"] } };
        expect(offeringCompetitors([rival], offerings, "workshops").competitors).toEqual([]);
    });
    it("puts a direct competitor with the Offering of its kind, before the needs it shares", () => {
        const two = [
            { id: "cushions", category: "Physical product", needsAddressed: ["warm", "gift"], questions: { o31: ["home"], o32: ["decor"] } },
            { id: "throws", category: "Physical product", needsAddressed: ["warm"], questions: { o31: ["home"], o32: ["soft"] } }
        ];
        const mill = { id: "mill", type: "direct", questions: { k1: ["Physical product"], k17: ["home"], k18: ["soft"], k15: ["40", "120", "Product"], k16: ["warm", "gift"] } };
        expect(offeringCompetitors([mill], two, "throws").competitors.map(entry => entry.id)).toEqual(["mill"]);
        expect(offeringCompetitors([mill], two, "cushions").competitors).toEqual([]);
        // (Unanswered, as before: the most needs shared.)
        const plain = { id: "plain", type: "direct", questions: { k1: ["Physical product"], k15: ["40", "120", "Product"], k16: ["warm", "gift"] } };
        expect(offeringCompetitors([plain], two, "cushions").competitors.map(entry => entry.id)).toEqual(["plain"]);
        expect(offeringCompetitors([plain], two, "throws").competitors).toEqual([]);
    });
});

describe("Per: the kind's units first, the US units in the US only (Questions 14, K15)", () => {
    it("offers Pound, Yard, Square Foot and Gallon only in the US", () => {
        for (const country of ["GB", "IE", "CA", "AU", "NZ"]) {
            for (const unit of ["Pound", "Yard", "Square Foot", "Gallon"]) {
                expect(competitorPriceUnits("Physical product", country)).not.toContain(unit);
                expect(competitorPriceUnits("", country)).not.toContain(unit);
            }
        }
        expect(competitorPriceUnits("Physical product", "US").slice(2, 6)).toEqual(["Pound", "Yard", "Square Foot", "Gallon"]);
        expect(competitorPriceUnits("Service", "GB")).toEqual(expect.arrayContaining(["Page", "Image", "Word"]));
    });
    it("keeps every unit where no country is given, so a saved one stays readable", () => {
        expect(competitorPriceUnits()).toEqual(expect.arrayContaining(["Pound", "Yard", "Square Foot", "Gallon"]));
    });
    it("puts the kind's own units first", () => {
        expect(competitorPriceUnits("Service", "GB", "skill").slice(0, 3)).toEqual(["Participant", "Session", "Hour"]);
        expect(competitorPriceUnits("Service", "GB", "experience").slice(0, 2)).toEqual(["Session", "Participant"]);
        expect(competitorPriceUnits("Service", "GB", "task").slice(0, 3)).toEqual(["Hour", "Day", "Project"]);
        expect(competitorPriceUnits("Service", "GB", "work").slice(0, 4)).toEqual(["Project", "Word", "Page", "Image"]);
        expect(competitorPriceUnits("Service", "GB", "advice").slice(0, 3)).toEqual(["Hour", "Session", "Project"]);
        expect(competitorPriceUnits("Digital product", "GB", "files:templates").slice(0, 2)).toEqual(["Product", "User"]);
        expect(competitorPriceUnits("Digital product", "GB", "software").slice(0, 2)).toEqual(["User", "Client"]);
        expect(competitorPriceUnits("Physical product", "GB", "craft:yarn").slice(0, 3)).toEqual(["Metre", "Kilogram", "Product"]);
        expect(competitorPriceUnits("Physical product", "US", "craft:yarn").slice(0, 3)).toEqual(["Yard", "Pound", "Product"]);
        expect([...competitorPriceUnits("Service", "GB", "skill")].sort()).toEqual([...competitorPriceUnits("Service", "GB")].sort());
    });
});

describe("Marketplace: the kind's groups first (Questions 14, K5)", () => {
    it("orders the groups by K17, before the main offer's", () => {
        expect(firstGroup("skill", "service")).toBe("classes");
        expect(groups("skill", "service").indexOf("courses")).toBeLessThan(groups("skill", "service").indexOf("services"));
        expect(firstGroup("experience", "service")).toBe("classes");
        expect(firstGroup("task", "service")).toBe("services");
        expect(firstGroup("advice", "service")).toBe("services");
        expect(firstGroup("read:course", "digital")).toBe("courses");
        expect(firstGroup("software", "digital")).toBe("downloads");
    });
});

describe("five scenarios", () => {
    it("1. Glasgow knitted baby blankets (B2C) against a wool shop's knitting kits (substitute): per metre first, every unit in the country's own measures", () => {
        expect(competitorPriceUnits("Physical product", "GB", "craft:yarn")[0]).toBe("Metre");
        expect(competitorPriceUnits("Physical product", "GB", "craft:yarn")).not.toContain("Yard");
        expect(competitorOfferText({ k1: ["Physical product"], k17: ["toys"], k18: ["baby"] })).toBe("Physical product, Toys, games & baby, Baby items");
    });
    it("2. Austin Figma UI kits (B2C designers) against another kit seller (direct): per product, the US units offered, downloads first", () => {
        expect(competitorPriceUnits("Digital product", "US", "files:templates")[0]).toBe("Product");
        expect(competitorPriceUnits("Digital product", "US")).toContain("Pound");
        expect(firstGroup("files", "digital", "US")).toBe("downloads");
    });
    it("3. Brisbane mobile dog grooming (B2C) against a grooming salon (direct, an experience): per session, classes and services first", () => {
        expect(competitorPriceUnits("Service", "AU", "experience")[0]).toBe("Session");
        expect(competitorPriceUnits("Service", "AU")).not.toContain("Gallon");
        expect(groups("experience", "service", "AU").slice(0, 1)).toEqual(["classes"]);
    });
    it("4. Hamilton NZ payroll app (B2B) against a bookkeeper (indirect, advice): kept by the needs it meets, though a service", () => {
        const app = [{ id: "payroll", category: "Digital product", needsAddressed: ["pay-staff"], questions: { o31: ["software"], o32: ["finance"] } }];
        const bookkeeper = { id: "bookkeeper", type: "indirect", questions: { k1: ["Service"], k17: ["advice"], k15: ["50", "120", "Hour"], k16: ["pay-staff"] } };
        expect(offeringCompetitors([bookkeeper], app, "payroll").competitors.map(entry => entry.id)).toEqual(["bookkeeper"]);
        expect(competitorPriceUnits("Digital product", "NZ", "software").slice(0, 2)).toEqual(["User", "Client"]);
    });
    it("5. Calgary Spanish lessons (B2C) against a language app (substitute, software) and a language school (direct, a skill): per participant for the school", () => {
        expect(competitorPriceUnits("Service", "CA", "skill")[0]).toBe("Participant");
        expect(firstGroup("skill", "service", "CA")).toBe("classes");
        const lessons = [{ id: "lessons", category: "Service", needsAddressed: ["speak"], questions: { o34: ["skill"] } }];
        const duo = { id: "duo", type: "substitutes", questions: { k1: ["Digital product"], k17: ["software"], k15: ["0", "13", "User", "month"], k16: ["speak"] } };
        expect(offeringCompetitors([duo], lessons, "lessons").competitors.map(entry => entry.id)).toEqual(["duo"]);
    });
});

describe("Lumen & Loom", () => {
    const json = JSON.parse(lumenText) as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> };
    const segment = asBusinessFoundationValue(json.systems["3"].responses.find(response => response.sectionNumber === 1)!.value).segments[0];
    const identity = segmentIdentityOf((json.systems["1"].responses[2].value as { organisation: Parameters<typeof segmentIdentityOf>[0] }).organisation);
    const byName = (name: string) => segment.competitors.find(entry => entry.name === name)!;

    it("matches the hand weaver with the Throws and the weaving studio with the Workshops", () => {
        const throws = segment.offerings.find(entry => entry.name === "Handwoven Throws")!;
        const workshops = segment.offerings.find(entry => entry.name === "Needle Weaving Workshops")!;
        const names = (id: string) => offeringCompetitors(segment.competitors, segment.offerings, id).competitors.map(entry => entry.name);
        expect(names(throws.id)).toContain("Hearth Handwoven");
        expect(names(workshops.id)).toContain("Greater Love Studio");
        expect(names(throws.id)).not.toContain("Greater Love Studio");
        expect(competitorOfferText(byName("Greater Love Studio").questions ?? {})).toBe("Service, a skill they learn");
    });

    it("puts the kinds your activity code names first for a direct competitor, every kind kept", () => {
        const answers = { k1: ["Physical product"] };
        const list = competitorKindOptions(answers);
        const context = offeringContextOf({ id: "x", name: "", needsAddressed: [], category: "Physical product", categoryOther: "", description: {} }, segment, identity);
        const first = offeringOptions("o31", context)[0].id;
        const direct = competitorKindOrder(list, "direct", answers, segment, identity, "o31");
        expect(direct[0].id).toBe(first);
        expect(direct.map(option => option.id).sort()).toEqual(list.map(option => option.id).sort());
    });

    it("puts the kind and which of your Offerings first for an indirect competitor and a substitute too (owner, 2026-12-31)", () => {
        const kinds = competitorKindOrder(competitorKindOptions({ k1: ["Physical product"] }), "indirect", { k1: ["Physical product"] }, segment, identity, "o31");
        expect(kinds[0].id).toBe("home");
        const answers = { k1: ["Physical product"], k17: ["home"] };
        expect(competitorKindOrder(competitorWhichOptions(answers), "substitutes", answers, segment, identity, "o32")[0].id).toBe("soft");
        const service = competitorKindOrder(competitorKindOptions({ k1: ["Service"] }), "indirect", { k1: ["Service"] }, segment, identity, "o31");
        expect(service[0].id).toBe("skill");
        expect(competitorKindOrder(competitorKindOptions({ k1: ["Digital product"] }), "indirect", { k1: ["Digital product"] }, segment, identity, "o31"))
            .toEqual([...competitorKindOptions({ k1: ["Digital product"] })]);
    });

    it("puts your Offerings' Types first in What do they offer? for a direct competitor only", () => {
        expect(competitorOfferOrder(COMPETITOR_OFFER_OPTIONS, "direct", segment).map(option => option.id)).toEqual(["Physical product", "Service", "Digital product"]);
        expect(competitorOfferOrder(COMPETITOR_OFFER_OPTIONS, "indirect", segment)).toEqual([...COMPETITOR_OFFER_OPTIONS]);
    });
    it("puts your Segment's own reach first in Where do they sell?, every place kept", () => {
        const order = competitorReachOrder(COMPETITOR_REACH_OPTIONS, segment).map(option => option.id);
        expect(order[0]).toBe("city");
        expect([...order].sort()).toEqual(COMPETITOR_REACH_OPTIONS.map(option => option.id).sort());
    });
});
