import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "./answers/AnswerBusinessFoundation";
import { offeringStartsById } from "./answers/EffectiveAnswers";
import { createDemand, demandFieldShown, marketShareLine } from "./DemandCapacity";
import { demandSuggestions } from "./JourneySuggestions";
import { withDemand } from "./financial/FinancialModel";
import type { SegmentIdentity } from "./SegmentContext";

/* Sales Forecast reads the answers (the open decisions and gaps, Group 4d, item 23; owner, 2026-11-17). */

const foundation = (questions: Record<string, string[]> = {}) => ({
    segments: [{ id: "s", name: "Makers", questions: {}, profiles: [], offerings: [{ id: "o", name: "Kit", category: "Physical product", questions }] }]
});

describe("the typical ranges in a rate's i", () => {
    const buy = { key: "buy", help: "The share of visitors who buy.", placeholder: "e.g. 2" };
    it("gives online shop visitors the shops' range, its reference last, and the typical figure as the placeholder", () => {
        const shown = demandFieldShown("marketplace", buy, [{ category: "Website", name: "Online Store" }]);
        // (The Zurich survey leads, three studies of shops' own data support it: owner, 2026-12-28 14:36 UTC+2, "Yes"; Research 1 s2.1, the journal rule.)
        expect(shown.placeholder).toBe("e.g. 2");
        expect(shown.help).toHaveLength(3);
        expect(shown.help[1]).toBe("About 2 in 100 visits end in a sale. A careful start, from studies of online shops between 2015 and 2022. Change it when you know your own.");
        expect(shown.help[2]).toBe("Based on: a survey of 369 online shops {onlineRetailerSurvey2022}, {mobileConversionGap}, {shopperIntentPrediction}, {inStoreMarketingConversion}.");
    });
    it("gives a shop's visitors none", () => {
        expect(demandFieldShown("marketplace", buy, [{ category: "In Person", name: "Studio / Shop" }])).toEqual({ help: [buy.help], placeholder: "e.g. 2" });
    });
    it("gives the tenders won theirs, and a Bristol consultancy's funnel the textbook's whole-funnel line, its placeholder kept: no study supports a landing page rate", () => {
        // (B8: the Buy (%) "i" names 1 or 2 customers from 20 prospects, OpenStax Entrepreneurship 8.6; the figure stays the founder's.)
        expect(demandFieldShown("funnel", { key: "buy", help: "h", placeholder: "e.g. 25" }, [])).toEqual({ help: ["h", "Across the whole funnel, about 1 or 2 customers come from 20 prospects.", "Based on: {prospectsToCustomers}."], placeholder: "e.g. 25" });
        expect(demandFieldShown("funnel", { key: "prospects", help: "h", placeholder: "e.g. 40" }, [{ category: "Website", name: "Landing Page" }])).toEqual({ help: ["h"], placeholder: "e.g. 40" });
        expect(demandFieldShown("contracts", { key: "win", help: "h", placeholder: "e.g. 25" }, []).help[1]).toBe("Small firms win about 1 tender in 4.");
    });
});

describe("the market-size check", () => {
    it("says the customers a year as a share of the market's band, never changing a figure", () => {
        expect(marketShareLine({ expected: 100, joining: null, recurring: false }, "boutique")).toBe("Your expected customers are 2% of the market you described.");
        expect(marketShareLine({ expected: 2, joining: null, recurring: false }, "mass")).toBe("Your expected customers are under 1% of the market you described.");
        expect(marketShareLine({ expected: 20, joining: 5, recurring: true }, "micro")).toBe("Your expected customers are 6% of the market you described.");
        expect(marketShareLine({ expected: 5, joining: null, recurring: false }, undefined)).toBeNull();
        // (B9: past an equal share with the direct competitors, 100% / (direct + 1), the line names it; a crowded rating of 4 or 5 adds one sentence.)
        expect(marketShareLine({ expected: 30, joining: null, recurring: false }, "micro", { direct: 2 })).toBe("Your expected customers are 36% of the market you described, above an equal share among 3 businesses (33%). A new business usually wins a smaller share.");
        expect(marketShareLine({ expected: 20, joining: null, recurring: false }, "micro", { direct: 2 })).toBe("Your expected customers are 24% of the market you described.");
        expect(marketShareLine({ expected: 30, joining: null, recurring: false }, "micro", { direct: 2, crowded: 4 })).toBe("Your expected customers are 36% of the market you described, above an equal share among 3 businesses (33%). In a crowded market a new business usually wins a smaller share.");
        expect(marketShareLine({ expected: 2, joining: null, recurring: false }, "micro", { direct: 1, crowded: 5 })).toBe("Your expected customers are 2% of the market you described. In a crowded market a new business usually starts with less than an equal share.");
    });
});

describe("the Identity answers in the source suggestions", () => {
    it("proposes Contracts or tenders where the business sells to government", () => {
        const segment = asBusinessFoundationValue(foundation()).segments[0];
        const government: SegmentIdentity = { relationships: ["b2g"], marketType: "single", audience: [], stage: "manage" };
        expect(demandSuggestions(segment, "o", [], { sources: [] }, government).map(row => row.type)).toContain("contracts");
        expect(demandSuggestions(segment, "o", [], { sources: [] }).map(row => row.type)).not.toContain("contracts");
    });
});

describe("Ready from (every Offering has one since 2026-12-22, the Offering cards plan, section 5.8)", () => {
    it("moves Begins to the month it is ready where that is later than the opening, else the Opening Date's month", () => {
        const page = { streams: [{ offeringId: "o", start: { month: "3", year: "2027" } }] } as never;
        const ready = (month: string) => ({ o: { ...createDemand(), readyFrom: { month, year: "2027" } } });
        const start = (demand: object, opening = "2027-01-15") => (withDemand(page, demand as never, foundation(), opening) as { streams: { start: { month: string; year: string } }[] }).streams[0].start;
        expect(start(ready("6"))).toEqual({ month: "6", year: "2027" });
        expect(start(ready("1"))).toEqual({ month: "01", year: "2027" });
        expect(start({ o: createDemand() })).toEqual({ month: "01", year: "2027" });
        // (With no Opening Date, Ready From alone.)
        expect(start(ready("6"), "")).toEqual({ month: "6", year: "2027" });
    });
    it("starts paying customers once a free trial ends, its days to the nearest month", () => {
        const page = { streams: [{ offeringId: "o", start: { month: "", year: "" } }] } as never;
        const trial = { segments: [{ ...foundation({ o30: ["trial"] }).segments[0], offerings: [{ id: "o", name: "Kit", category: "Digital product", trialDays: "30", questions: { o28: ["subscription"], o30: ["trial"] } }] }] };
        expect((withDemand(page, { o: createDemand() } as never, trial, "2027-01-15") as { streams: { start: { month: string; year: string } }[] }).streams[0].start).toEqual({ month: "02", year: "2027" });
    });
});

describe("the time to buy moves the first sales (P1)", () => {
    const signed = {
        segments: [{ id: "s", name: "Firms", questions: { authorise: ["executive"] }, profiles: [], offerings: [{ id: "o", name: "Audit", category: "Service", questions: {} }] }]
    };
    const page = { streams: [{ offeringId: "o", start: { month: "", year: "" } }] } as never;
    const sources = [{ id: "f", type: "funnel", calculate: true, estimate: "", inputs: {}, basis: "", channelId: "" }];
    const funnel = { o: { ...createDemand(), sources } };
    const start = (demand: object, planStart?: { month: string; year: string }) =>
        (withDemand(page, demand as never, signed, "2027-02-01", planStart) as { streams: { start: { month: string; year: string } }[] }).streams[0].start;
    it("starts a Sales funnel's sales the shorter time to buy after the plan's first month, where the plan starts with the business", () => {
        expect(start(funnel, { month: "01", year: "2027" })).toEqual({ month: "03", year: "2027" });
        // (A sooner first contact gives no earlier sales than the opening.)
        expect(start(funnel, { month: "10", year: "2026" })).toEqual({ month: "02", year: "2027" });
    });
    it("moves nothing where the plan starts after the opening, the buyers decide at once, or no funnel or tender wins it", () => {
        expect(start(funnel, { month: "05", year: "2027" })).toEqual({ month: "02", year: "2027" });
        expect(start(funnel)).toEqual({ month: "02", year: "2027" });
        expect(start({ o: { ...createDemand(), sources: [{ id: "v", type: "marketplace", calculate: true, estimate: "", inputs: {}, basis: "", channelId: "" }] } }, { month: "01", year: "2027" })).toEqual({ month: "02", year: "2027" });
    });
    it("starts an Offering ready after the opening the time to buy after its Ready From", () => {
        expect(start({ o: { ...funnel.o, readyFrom: { month: "6", year: "2027" } } }, { month: "01", year: "2027" })).toEqual({ month: "08", year: "2027" });
    });
});

describe("Per from the Offering's answers", () => {
    const units = (questions: Record<string, string[]>) => offeringStartsById(asBusinessFoundationValue({
        segments: [{ id: "s", name: "Makers", questions: {}, profiles: [], offerings: [{ id: "o", name: "Kit", category, questions }] }]
    }).segments, "o").units;
    let category = "Physical product";
    it("leaves one unit where what one sale is (O25) says it, a choice only where it leaves one", () => {
        expect(units({ o25: ["item"] })).toEqual(["Product"]);
        category = "Service";
        expect(units({ o34: ["work"], o25: ["session"] })).toEqual(["Session", "Participant", "Hour"]);
        expect(units({ o34: ["skill"], o25: ["session"] })).toEqual(["Participant", "Session"]);
        expect(units({ o34: ["work"], o25: ["project"] })).toEqual(["Project", "Day", "Hour"]);
        expect(units({ o34: ["task"], o25: ["retainer"] })).toEqual(["Client"]);
        expect(units({ o34: ["work"], o25: ["words"] })).toEqual(["Word", "Page", "Image"]);
    });
});
