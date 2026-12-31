import { describe, expect, it } from "vitest";
import { businessCountSource, competitorChannelOptions, competitorOpenings, competitorTypeLines, competitorTypesWorthACard, worthACardLine, competitorTable, needsLeft, NEED_OPENING, type CompetitorAnswers } from "./CompetitorQuestions";

const ids = (list: readonly { id: string }[]) => list.map(option => option.id);

describe("where they sell (K2) orders how they reach customers (K5), never hides (the competitor cards proposal, C5)", () => {
    it("puts In Person and Print & Mail first for a competitor in a city or town", () => {
        expect(ids(competitorChannelOptions([], "city")).slice(0, 2)).toEqual(["in-person", "print-mail"]);
    });
    it("puts the online channels first for a competitor anywhere online", () => {
        expect(ids(competitorChannelOptions([], "online")).slice(0, 5)).toEqual(["social-media", "community", "website", "marketplace", "referral-affiliates"]);
    });
    it("keeps today's order for any other area, or none", () => {
        expect(ids(competitorChannelOptions([], "region"))).toEqual(ids(competitorChannelOptions([])));
        expect(ids(competitorChannelOptions([], "country"))).toEqual(ids(competitorChannelOptions([])));
    });
    it("orders inside each group, so the Segment's own channels stay first with their headings", () => {
        const options = competitorChannelOptions(["website", "in-person"], "city");
        expect(ids(options).slice(0, 2)).toEqual(["in-person", "website"]);
        expect(options[0].heading).toBe("Your customers' channels");
        expect(options[2].id).toBe("print-mail");
        expect(options[2].heading).toBe("Others");
    });
    it("offers every channel whatever K2 says", () => {
        expect([...ids(competitorChannelOptions([], "online"))].sort()).toEqual([...ids(competitorChannelOptions([]))].sort());
    });
});

describe("a need they leave becomes an opening (K16 into K10, the competitor cards proposal, C6)", () => {
    const nester = [{ text: "Furnish her home to last", ids: ["n1"] }, { text: "Choose materials she can trace", ids: ["n2"] }];
    const learner = [{ text: "Learn to weave from scratch", ids: ["n3"] }];
    const needs = [nester, learner];
    const context = (others: CompetitorAnswers[] = []) => ({ profiles: [], others, needs });
    const needOpenings = (list: readonly { id: string }[]) => list.filter(opening => opening.id.startsWith("need:")).map(opening => opening.id);

    it("counts only the Profiles the competitor serves", () => {
        expect(needsLeft({ k16: ["n1"] }, needs).map(item => item.text)).toEqual(["Choose materials she can trace"]);
        expect(competitorOpenings({ k16: ["n1"] }, "direct", context()).find(opening => opening.id === "need:n2")?.label).toBe(NEED_OPENING + "Choose materials she can trace");
    });
    it("adds nothing while K16 is unanswered, or where every need of the Profiles served is met", () => {
        expect(needOpenings(competitorOpenings({}, "direct", context()))).toEqual([]);
        expect(needOpenings(competitorOpenings({ k16: ["n1", "n2"] }, "direct", context()))).toEqual([]);
    });
    it("puts a need no other competitor answering K16 meets first", () => {
        const openings = competitorOpenings({ k16: ["n1"], "k8-rating": ["lower-price:2"] }, "direct", context([{ k16: ["n1"] }]));
        expect(openings[0].id).toBe("need:n2");
    });
    it("keeps a need another competitor meets after the value openings", () => {
        const ids = competitorOpenings({ k16: ["n1"], "k8-rating": ["lower-price:2"] }, "direct", context([{ k16: ["n2"] }])).map(opening => opening.id);
        expect(ids.indexOf("better:lower-price")).toBeGreaterThanOrEqual(0);
        expect(ids.indexOf("need:n2")).toBeGreaterThan(ids.indexOf("better:lower-price"));
    });
    it("gives the status quo and an internal solution none", () => {
        expect(needOpenings(competitorOpenings({ k16: ["n1"] }, "status-quo", context()))).toEqual([]);
        expect(needOpenings(competitorOpenings({}, "internal", context()))).toEqual([]);
    });
    it("joins the Business Plan's competitor table once ticked", () => {
        const table = competitorTable([{ name: "Mill", type: "indirect", questions: { k16: ["n1"], k10: ["need:n2"] } }], { profiles: [], needs });
        expect(table.rows.find(row => row[0] === "Your openings")?.[1]).toBe(NEED_OPENING + "Choose materials she can trace");
    });
});

describe("the Type's \"i\" speaks to this business (the competitor cards proposal, C1)", () => {
    const lumen = { country: "GB", activityCode: "13921", activityTitle: "Manufacture of soft furnishings", reach: "city", business: false, offerTypes: ["Physical product", "Service"], crowded: 3 };
    it("names the activity code, what is sold and where for a direct competitor", () => {
        expect(competitorTypeLines(lumen).direct).toBe("Here: other businesses with your activity code, SIC 13921 Manufacture of soft furnishings, selling a physical product or a service to customers in your city or town.");
        expect(competitorTypeLines({ country: "US", activityCode: "541512", offerTypes: ["Service"], reach: "region" }).direct)
            .toBe("Here: other businesses with your activity code, NAICS 541512, selling a service to customers in your state or region.");
        expect(competitorTypeLines({}).direct).toBe("Here: other businesses selling what you sell to customers.");
    });
    it("names the Types the Offerings are not for an indirect competitor, and none where all three are sold or none is known", () => {
        expect(competitorTypeLines(lumen).indirect).toBe("Here: a digital product that meets the same need.");
        expect(competitorTypeLines({ offerTypes: ["Service"] }).indirect).toBe("Here: a physical or digital product that meets the same need.");
        expect(competitorTypeLines({ offerTypes: ["Physical product", "Digital product", "Service"] }).indirect).toBeUndefined();
        expect(competitorTypeLines({}).indirect).toBeUndefined();
    });
    it("reads an internal solution as DIY for people and as staff or spreadsheets for businesses", () => {
        expect(competitorTypeLines(lumen).internal).toBe("Here: your customers do it themselves.");
        expect(competitorTypeLines({ business: true }).internal).toBe("Here: your customers' own staff, tools or spreadsheets.");
    });
    it("calls the status quo the main competitor only in an open market", () => {
        expect(competitorTypeLines({ crowded: 1 })["status-quo"]).toBe("In an open market, this is often your main competitor.");
        expect(competitorTypeLines({ crowded: 2 })["status-quo"]).toBeDefined();
        expect(competitorTypeLines(lumen)["status-quo"]).toBeUndefined();
    });
    it("points to each of the six countries' official business counts, and to none elsewhere (C4)", () => {
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
            expect(businessCountSource(country)?.url).toMatch(/^https:\/\//);
        }
        expect(businessCountSource("DE")).toBeUndefined();
    });
});

describe("the Competitors dialog names the Types worth a card (the competitor cards proposal, C2)", () => {
    const labels = { direct: "Direct competitor", indirect: "Indirect competitor", substitutes: "Substitute", internal: "Internal solution", "status-quo": "Status quo" };
    it("asks a B2C product Segment for a direct and an indirect competitor or a substitute only", () => {
        expect(competitorTypesWorthACard([], { offerTypes: ["Physical product"], crowded: 3 }, labels)).toEqual(["Direct competitor", "Indirect competitor or Substitute"]);
    });
    it("adds the internal solution for a service, and both for business customers", () => {
        expect(competitorTypesWorthACard(["direct", "indirect"], { offerTypes: ["Service"], crowded: 3 }, labels)).toEqual(["Internal solution"]);
        expect(competitorTypesWorthACard(["direct", "substitutes"], { business: true, offerTypes: ["Service"], crowded: 4 }, labels)).toEqual(["Internal solution", "Status quo"]);
    });
    it("asks for the status quo in an open market, and a direct competitor only if there are any at crowded 1", () => {
        expect(competitorTypesWorthACard([], { crowded: 1 }, labels)).toEqual(["Direct competitor, if there are any", "Indirect competitor or Substitute", "Status quo"]);
        expect(competitorTypesWorthACard(["direct", "indirect"], { crowded: 2 }, labels)).toEqual(["Status quo"]);
    });
    it("names nothing once every likely Type has a card", () => {
        expect(worthACardLine(competitorTypesWorthACard(["direct", "indirect", "substitutes", "internal", "status-quo"], { business: true, crowded: 1 }, labels))).toBe("");
        expect(worthACardLine(["Internal solution", "Status quo"])).toBe("Worth a card here: Internal solution and Status quo.");
        expect(worthACardLine(["A", "B", "C"])).toBe("Worth a card here: A, B and C.");
    });
});
