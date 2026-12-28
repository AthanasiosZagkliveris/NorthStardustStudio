import { describe, expect, it } from "vitest";

import { DemandSource, DemandValue, asDemandValue, withTypicalRates, createDemand, createDemandSource, demandChannelIds, demandResult, capacityCheck, limitWords, createDelivery, deliveryAllocation, deliveryEffort, WEEKS_PER_MONTH, offeringChannelRevenue, PLANNING_CEILING, asDeliveryMap, holdUpsText, offeringLimits, staffWithHours } from "./DemandCapacity.ts";
import { asFinancialSustainabilityValue, createRevenueStream, withDemand, type RevenueStreamValue } from "./financial/FinancialModel.ts";

/** Saved before several sources: one model and its inputs, read as it is on loading. */
function demand(model: string, inputs: Record<string, string>): DemandValue {
    return asDemandValue({ model, inputs });
}

function source(type: string, patch: Partial<DemandSource> = {}): DemandSource {
    return { ...createDemandSource(type), ...patch };
}

describe("demandResult: answers saved with one model", () => {

    it("gives nothing without a model", () => {
        expect(demandResult(undefined).expected).toBeNull();
        expect(demandResult(createDemand()).expected).toBeNull();
    });

    it("direct estimate", () => {
        expect(demandResult(demand("direct", { sales: "4" })).expected).toBe(4);
        expect(demandResult(demand("direct", {})).expected).toBeNull();
    });

    it("sales funnel: 40 prospects, 15% qualified, 25% buy gives 1.5", () => {
        const result = demandResult(demand("funnel", { prospects: "40", qualified: "15", buy: "25" }));
        expect(result.expected).toBe(1.5);
        expect(result.recurring).toBe(false);
        expect(result.working).toContain("1.5 a month");
    });

    it("sales funnel is incomplete without every figure", () => {
        expect(demandResult(demand("funnel", { prospects: "40", qualified: "15" })).expected).toBeNull();
    });

    it("referrals: 3 at 40% gives 1.2", () => {
        expect(demandResult(demand("referrals", { referrals: "3", buy: "40" })).expected).toBe(1.2);
    });

    it("repeat customers: 120 buying 3 times a year gives 30 a month", () => {
        expect(demandResult(demand("repeat", { customers: "120", perYear: "3" })).expected).toBe(30);
    });

    it("contracts: 12 bids, 25% won, 1 unit gives 0.25 a month", () => {
        const result = demandResult(demand("contracts", { bids: "12", win: "25", units: "1" }));
        // 12 * 0.25 * 1 / 12 = 0.25: two decimals keep it.
        expect(result.expected).toBeCloseTo(0.25, 5);
    });

    it("contracts: units default to 1", () => {
        expect(demandResult(demand("contracts", { bids: "24", win: "50" })).expected).toBe(1);
    });

    it("marketplace: 800 visitors at 2% gives 16", () => {
        expect(demandResult(demand("marketplace", { visitors: "800", buy: "2" })).expected).toBe(16);
    });

    it("subscription: 1 new at 5% cancelling levels at 20 active in about 45 months", () => {
        const result = demandResult(demand("subscription", { joining: "1", cancel: "5" }));
        expect(result.recurring).toBe(true);
        expect(result.expected).toBe(20);
        expect(result.monthsToNormal).toBe(45);
    });

    it("subscription with no cancellation has no level", () => {
        const result = demandResult(demand("subscription", { joining: "1", cancel: "0" }));
        expect(result.expected).toBeNull();
        expect(result.recurring).toBe(true);
        expect(result.joining).toBe(1);
    });

    it("a direct estimate becomes an Other figure; a funnel stays calculated", () => {
        expect(demand("direct", { sales: "4" }).sources[0]).toMatchObject({ type: "other", estimate: "4", calculate: false });
        expect(demand("funnel", { prospects: "40" }).sources[0]).toMatchObject({ type: "funnel", calculate: true });
    });

});

describe("demandResult: several customer sources", () => {

    it("adds the sources: a funnel of 0.9 and referrals of 0.6 give 1.5", () => {
        const result = demandResult({
            ...createDemand(),
            sources: [
                source("funnel", { calculate: true, inputs: { prospects: "24", qualified: "15", buy: "25" } }),
                source("referrals", { calculate: true, inputs: { referrals: "1.5", buy: "40" } })
            ]
        });
        expect(result.sources.map(part => part.expected)).toEqual([0.9, 0.6]);
        expect(result.expected).toBe(1.5);
        expect(result.working).toContain("Together about 1.5 a month");
    });

    it("a source can be a figure, whatever its type", () => {
        const result = demandResult({ ...createDemand(), sources: [source("funnel", { estimate: "2", inputs: { prospects: "40" } })] });
        expect(result.expected).toBe(2);
    });

    it("an incomplete source is left out, the others still count", () => {
        const result = demandResult({
            ...createDemand(),
            sources: [source("other", { estimate: "1" }), source("funnel", { calculate: true, inputs: { prospects: "40" } }), source("")]
        });
        expect(result.expected).toBe(1);
        expect(result.sources[1].expected).toBeNull();
    });

    it("repeat customers come from the customers the other sources bring", () => {
        const result = demandResult({
            ...createDemand(),
            sources: [
                source("repeat", { calculate: true, inputs: { again: "30", times: "2" } }),
                source("marketplace", { calculate: true, inputs: { visitors: "800", buy: "2" } })
            ]
        });
        // 16 a month won, 30% buy twice more: 9.6 repeat sales a month.
        expect(result.sources[0].expected).toBe(9.6);
        expect(result.expected).toBe(25.6);
    });

    it("the recommended come from the customers the other sources win, and join the base repeat purchases come from (P2)", () => {
        const result = demandResult({
            ...createDemand(),
            sources: [
                source("recommended", { inputs: { recommend: "10", buy: "50" } }),
                source("marketplace", { calculate: true, inputs: { visitors: "1000", buy: "2" } }),
                source("repeat", { calculate: true, inputs: { again: "50", often: "annually" } })
            ]
        });
        // 20 a month won, 10% recommend and half of those buy: 1 more; repeat from the 21: 10.5.
        expect(result.sources.map(entry => entry.expected)).toEqual([1, 20, 10.5]);
        expect(result.expected).toBe(31.5);
        expect(demandResult({ ...createDemand(), sources: [source("recommended", { inputs: { recommend: "10", buy: "50" } })] }).expected).toBeNull();
    });

    it("repeat customers need another source to count", () => {
        const result = demandResult({ ...createDemand(), sources: [source("repeat", { calculate: true, inputs: { again: "30" } })] });
        expect(result.expected).toBeNull();
    });

    it("a recurring Offering: the sources give new clients, cancellations the active ones", () => {
        const result = demandResult({
            ...createDemand(),
            recurring: true,
            cancel: "10",
            sources: [
                source("other", { estimate: "0.3" }),
                source("referrals", { calculate: true, inputs: { referrals: "0.5", buy: "40" } }),
                source("repeat", { estimate: "5" })
            ]
        });
        // Repeat purchases are not counted for a subscription.
        expect(result.sources).toHaveLength(2);
        expect(result.joining).toBe(0.5);
        expect(result.expected).toBe(5);
        expect(result.monthsToNormal).toBe(22);
    });

    it("keeps the sources through saving and loading", () => {
        const saved = { ...createDemand(), recurring: true, cancel: "10", sources: [source("other", { estimate: "0.5", basis: "Half of builds" })] };
        expect(asDemandValue(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    });

});

describe("capacity: the founders' hours", () => {

    const founder = { id: "f", name: "Founder" };

    it("a founder has no limit: the check reports their hours without a capacity or a shortfall (Questions 19 s4.19)", () => {
        const check = capacityCheck([founder], { build: [2, 60] }, { build: { ...createDelivery(), hours: { f: "18" } } }, 2)!;
        expect(check.founders[0].other).toEqual([36, 1080]);
        expect(check).not.toHaveProperty("available");
        expect(check.founders[0]).not.toHaveProperty("firstShortfall");
    });

    it("before a person starts, the others who deliver the Offering do their part (Questions 19 s4.6)", () => {
        const delivery = { build: { ...createDelivery(), hours: { f: "2", apprentice: "3" } } };
        const check = capacityCheck([founder], { build: [10, 10, 10] }, delivery, 3, new Set(), { apprentice: "Apprentice" }, { apprentice: 130 }, { apprentice: 2 })!;
        // Months 1 and 2: the founder weaves the apprentice's 3 hours too, 10 x 5 = 50; month 3: 10 x 2 = 20.
        expect(check.founders[0].other).toEqual([50, 50, 20]);
        expect(check.external).toEqual([{ id: "apprentice", name: "Apprentice", hours: [0, 0, 30], peak: 30, available: 130 }]);
    });

    it("after a person's End date, the others who deliver the Offering do their part again (K1)", () => {
        const delivery = { build: { ...createDelivery(), hours: { f: "2", apprentice: "3" } } };
        const check = capacityCheck([founder], { build: [10, 10, 10] }, delivery, 3, new Set(), { apprentice: "Apprentice" }, { apprentice: 130 }, {}, { apprentice: 0 })!;
        expect(check.founders[0].other).toEqual([20, 50, 50]);
        expect(check.external[0].hours).toEqual([30, 0, 0]);
    });

    it("the staff with hours a month they can give, from the Offering's and the organisation's Human Resources cards", () => {
        expect(staffWithHours({
            offering: { resources: [{ id: "a", category: "hr", hoursAvailable: "130", startDate: "2027-01-01" }, { id: "b", category: "materials", hoursAvailable: "", startDate: "" }] },
            resources: { hr: [{ slots: [{ id: "c", hoursAvailable: "", startDate: "" }, { id: "d", hoursAvailable: "40", startDate: "" }] }] }
        })).toEqual([{ id: "a", hours: 130, startDate: "2027-01-01" }, { id: "d", hours: 40, startDate: "" }]);
    });

    it("counts only the staff named on a Delivery card when the Delivery cards are given (a receptionist delivers no Offering)", () => {
        const delivery = { o1: { ...createDelivery(), hours: { a: "1.5" } } };
        expect(staffWithHours({
            offering: { resources: [{ id: "a", category: "hr", hoursAvailable: "52", startDate: "2027-01-01" }] },
            resources: { hr: [{ slots: [{ id: "reception", hoursAvailable: "120", startDate: "" }] }] },
            delivery
        })).toEqual([{ id: "a", hours: 52, startDate: "2027-01-01" }]);
    });

    it("recurring work comes first; external hours are not capacity", () => {
        const delivery = {
            retainer: { ...createDelivery(), hours: { f: "6" } },
            build: { ...createDelivery(), hours: { f: "18", dev: "12" } }
        };
        const check = capacityCheck(
            [founder],
            { retainer: [5.5, 5.5], build: [2, 3] },
            delivery, 2, new Set(["retainer"]), { dev: "Developer" }
        )!;
        // 5.5 clients x 6 h = 33 h committed; 96 - 33 = 63 h remaining.
        expect(check.committed[0]).toBe(33);
        expect(check.founders[0].recurring[0]).toBe(33);
        // The build's founder hours only: 2 x 18 = 36.
        expect(check.founders[0].other[0]).toBe(36);
        expect(check.needed[0]).toBe(69);
        // The developer's 12 h a build is beside the capacity, not in it.
        expect(check.external).toEqual([{ id: "dev", name: "Developer", hours: [24, 36], peak: 36, available: null }]);
    });

    it("flat monthly sales (no seasons yet, Questions 18, 2.3): the busiest month is the first at the level, with no shortfall and whole figures", () => {
        const flat = capacityCheck([founder], { build: [3, 3, 3, 3] }, { build: { ...createDelivery(), hours: { f: "18" } } }, 4)!;
        // 3 builds x 18 h = 54 h of 96, the same each month: the first month is the busiest.
        expect([flat.peak, flat.peakIndex]).toEqual([54, 0]);
        expect(flat.founders[0].peakIndex).toBe(0);
        // No sales yet: nothing needed, no shortfall, no figure that is not a number.
        const none = capacityCheck([founder], { build: [0, 0, 0, 0] }, { build: { ...createDelivery(), hours: { f: "18" } } }, 4)!;
        expect([none.peak, none.peakIndex]).toEqual([0, 0]);
        expect(none.needed.every(Number.isFinite)).toBe(true);
    });

    it("effort from before the split counts on its first deliverer", () => {
        expect(deliveryAllocation({ ...createDelivery(), effort: "30", deliverers: ["f"] })).toEqual({ f: 30 });
        expect(deliveryEffort({ ...createDelivery(), hours: { f: "18", dev: "12" } })).toBe(30);
    });

});

describe("hours a week or a month", () => {

    it("a week is 52 / 12 of a month", () => {
        expect(WEEKS_PER_MONTH).toBeCloseTo(4.333, 3);
    });

    it("a retainer's weekly hours per client count as monthly", () => {
        const retainer = { ...createDelivery(), hours: { f: "1.5" }, mode: "monthly" as const, period: "week" as const };
        expect(deliveryAllocation(retainer).f).toBeCloseTo(6.5, 5);
        // Per unit, a week is not a period: the hours stand.
        expect(deliveryAllocation({ ...retainer, mode: "unit" }).f).toBe(1.5);
    });

});

describe("numbers as typed", () => {

    it("reads a single comma or point as the decimal separator", () => {
        const funnel = (buy: string) => demandResult(demand("funnel", { prospects: "100", qualified: "10", buy })).expected;
        expect(funnel("12,5")).toBe(1.25);
        expect(funnel("12.5")).toBe(1.25);
        expect(funnel("12.500")).toBe(1.25);
    });

    it("reads numbers glued together by other characters as nothing", () => {
        expect(demandResult(demand("referrals", { referrals: "2x 30", buy: "50" })).expected).toBeNull();
    });

});

describe("guards for figures saved before the limits", () => {

    it("reads a percentage within 0 to 100", () => {
        expect(demandResult(demand("referrals", { referrals: "10", buy: "150" })).expected).toBe(10);
    });

    it("stops a count at its maximum", () => {
        expect(demandResult(demand("marketplace", { visitors: "5000000", buy: "1" })).expected).toBe(10000);
    });

    it("counts Repeat Purchases Each and Units per Contract of 0 as not entered: 1", () => {
        expect(demandResult(demand("contracts", { bids: "12", win: "50", units: "0" })).expected).toBe(0.5);
    });

});

describe("the channels that bring an Offering's customers, from its sources (owner, 2026-11-12: \"Fill it from the sources\")", () => {

    it("are each source's channel, once, in the sources' order; a source with no channel adds none", () => {
        const sources = [createDemandSource("funnel", "linkedin"), createDemandSource("referrals"), createDemandSource("marketplace", "store"), createDemandSource("other", "linkedin")];
        expect(demandChannelIds({ sources })).toEqual(["linkedin", "store"]);
    });

    it("read each source's channel as saved, and keep the ticks saved before readable but not counted", () => {
        const value = asDemandValue({ sources: [{ id: "a", type: "funnel", channelId: "linkedin" }, { id: "b", type: "referrals" }], channelIds: ["slack"] });
        expect(value.sources.map(source => source.channelId)).toEqual(["linkedin", ""]);
        expect(value.channelIds).toEqual(["slack"]);
        expect(demandChannelIds(value)).toEqual(["linkedin"]);
    });

});

describe("offeringChannelRevenue (owner, 2026-11-14 20:25)", () => {
    it("files each Customer Source's expected sales x price x items under the subchannel it names", () => {
        const value = { ...createDemand(), sources: [source("other", { channelId: "c1", estimate: "6" })] };
        const out = offeringChannelRevenue({ o1: value }, [{ offeringId: "o1", price: "224", itemsPerOrder: "" }], [{ id: "c1", category: " Online Store ", name: "Own website" }]);
        expect(out).toEqual({ o1: { ["Online Store\u0001Own website"]: 1344 } });
        expect(offeringChannelRevenue({ o1: value }, [{ offeringId: "o1", price: "", itemsPerOrder: "" }], [{ id: "c1", category: "Online Store", name: "Own website" }])).toEqual({});
    });
});

describe("Capacity & Delivery, Questions 19 (owner, 2026-11-17)", () => {

    it("a session's hours are shared by its customers (DV6); a batch's set-up is spread over its units, each person in proportion (DV9, DV10)", () => {
        const session = { ...createDelivery(), hours: { maya: "3.2", tutor: "0.8" }, perSession: "8" };
        expect(deliveryAllocation(session)).toEqual({ maya: 0.4, tutor: 0.1 });
        const batch = { ...createDelivery(), hours: { maya: "3", priya: "1" }, batchSetup: "4", batchUnits: "8" };
        // (0.5 h of set-up a unit: 0.375 to Maya, 0.125 to Priya.)
        expect(deliveryAllocation(batch)).toEqual({ maya: 3.375, priya: 1.125 });
        // (Monthly work has neither sessions nor batches.)
        expect(deliveryAllocation({ ...session, mode: "monthly" })).toEqual({ maya: 3.2, tutor: 0.8 });
    });

    it("the hours a person beside the founders can give", () => {
        expect(PLANNING_CEILING).toBe(0.85);
        const check = capacityCheck(
            [{ id: "f1", name: "Ann" }],
            { o1: [80, 90] },
            { o1: { ...createDelivery(), hours: { f1: "1", ana: "0.25" } } },
            2, new Set(), { ana: "Ana Ruiz" }, { ana: 20 }
        )!;
        expect(check.founders[0].other).toEqual([80, 90]);
        expect(check.external).toEqual([{ id: "ana", name: "Ana Ruiz", hours: [20, 22.5], peak: 22.5, available: 20 }]);
    });

    it("what can hold up delivery is read and said (DV12); a saved Constraints text is kept as saved until the card moves it", () => {
        // (DV7 and DV8 retired 2026-12-20: a saved equipment hold-up is read as an Other row in the founder's words.)
        const saved = asDeliveryMap({ o1: { holdUps: ["equipment", "materials", "nonsense"], equipmentId: "loom", holdsAtOnce: "3", supplierId: "yarn", holdUpsOther: ["Hand fringing"] } }).o1;
        expect(saved.holdUps).toEqual(["materials", "other"]);
        expect(saved.holdUpsOther).toEqual(["Equipment or a workspace, holds 3 at once", "Hand fringing"]);
        const names: Record<string, string> = { yarn: "Linen yarn" };
        expect(holdUpsText(saved, id => names[id] ?? "")).toBe("Linen yarn, Equipment or a workspace, holds 3 at once, Hand fringing");
        expect(holdUpsText({ ...saved, holdUps: ["other"] }, () => "")).toBe("Equipment or a workspace, holds 3 at once, Hand fringing");
        expect(holdUpsText({ ...createDelivery(), constraints: "Three floor looms." }, () => "")).toBe("Three floor looms.");
    });

});

describe("one owner for the build-up (Questions 20, 15.1; 2026-11-21)", () => {

    const recurring = { ...createDemand(), recurring: true, cancel: "10", sources: [source("other", { estimate: "0.5", basis: "Half of builds" })] };
    const typed = { ...createRevenueStream(), offeringId: "retainer", volume: "9", development: "gradual" as RevenueStreamValue["development"], initialVolume: "1", rampMonths: "6" };
    const streamOf = (demand: DemandValue | undefined, stream = typed) =>
        withDemand({ ...asFinancialSustainabilityValue(undefined), streams: [stream] }, demand ? { retainer: demand } : undefined).streams[0];

    it("builds a recurring Offering up as its Demand works it out: the clients of the first month to the level, in its months", () => {
        expect(streamOf(recurring)).toMatchObject({ volume: "5", development: "gradual", initialVolume: "0.5", rampMonths: "22" });
    });

    it("keeps the stream's own build-up where Demand gives no months (a one-off Offering, or no cancelling), and a month-by-month list always", () => {
        const oneOff = { ...createDemand(), sources: [source("other", { estimate: "3", basis: "Three a month" })] };
        expect(streamOf(oneOff)).toMatchObject({ volume: "3", development: "gradual", initialVolume: "1", rampMonths: "6" });
        expect(streamOf({ ...recurring, cancel: "" })).toMatchObject({ development: "gradual", initialVolume: "1", rampMonths: "6" });
        expect(streamOf(recurring, { ...typed, development: "detailed" })).toMatchObject({ development: "detailed" });
        expect(streamOf(undefined)).toEqual(typed);
    });

});

describe("What limits an Offering's sales (owner, 2026-12-14 07:40 UTC+2)", () => {

    it("lists each resource one sale uses with the sales a month it allows, the smallest first; a founder sets no limit (Questions 19 s4.19)", () => {
        const delivery = { ...createDelivery(), hours: { f1: "5", p1: "2" }, duration: "2" };
        // (A machine: what its Production activity cards make a month (Questions 19 s4.24).)
        const limits = offeringLimits(delivery, [{ id: "p1", name: "Maker Yard", hoursAvailable: 40 }], { name: "Loom", sales: 2 });
        expect(limits.map(entry => [entry.kind, entry.name, entry.sales])).toEqual([
            ["equipment", "Loom", 2],
            ["person", "Maker Yard", 20]
        ]);
    });

    it("leaves out a resource whose figures are not given", () => {
        const delivery = { ...createDelivery(), hours: { f1: "5", p1: "2" } };
        expect(offeringLimits(delivery, [{ id: "p1", name: "Maker Yard", hoursAvailable: null }], null).map(entry => entry.kind)).toEqual([]);
    });

});

/* Questions 17, 7.5 (approved 2026-12-15, C5): customers who come after another Offering. */
describe("demandResult: After another Offering", () => {
    const made = (type: string, inputs: Record<string, string>) => ({ ...createDemandSource(type), calculate: true, inputs });
    const audit = { ...createDemand(), sources: [made("funnel", { prospects: "24", qualified: "15", buy: "25" }), made("referrals", { referrals: "1.5", buy: "40" })] };
    const build = { ...createDemand(), sources: [made("crosssell", { from: "audit", rate: "40" })] };
    const retainer = { ...createDemand(), recurring: true, cancel: "5", sources: [made("crosssell", { from: "build", rate: "50" })] };
    const all = { audit, build, retainer };

    it("follows the other Offering's sales, its new clients for a retainer", () => {
        expect(demandResult(build, all).expected).toBe(0.6);
        expect(demandResult(retainer, all).joining).toBe(0.3);
        expect(demandResult(build, all).working).toContain("40% go on to this one");
    });

    it("not counted without the plan, without an Offering chosen, or where it leads back", () => {
        expect(demandResult(build).expected).toBeNull();
        expect(demandResult({ ...build, sources: [made("crosssell", { rate: "40" })] }, all).expected).toBeNull();
        const loop = { ...createDemand(), sources: [made("crosssell", { from: "back", rate: "50" })] };
        const back = { ...createDemand(), sources: [made("crosssell", { from: "loop", rate: "50" })] };
        expect(demandResult(loop, { loop, back }).expected).toBeNull();
    });

    it("always worked out: an entered figure is not read", () => {
        const typed = { ...createDemand(), sources: [{ ...made("crosssell", { from: "audit", rate: "40" }), calculate: false, estimate: "9" }] };
        expect(demandResult(typed, { ...all, typed }).expected).toBe(0.6);
    });
});

/* Questions 18, section 3, R7 (approved 2026-12-15): sales limited by capacity. */
describe("demandResult: Capacity", () => {
    it("sells the share of the capacity filled", () => {
        const cafe = { ...createDemand(), sources: [{ ...createDemandSource("capacity"), calculate: true, inputs: { capacity: "120", filled: "60" } }] };
        expect(demandResult(cafe).expected).toBe(72);
        expect(demandResult(cafe).working).toContain("60% filled");
        expect(demandResult({ ...cafe, sources: [{ ...cafe.sources[0], inputs: { capacity: "120" } }] }).expected).toBeNull();
    });
});

/* Questions 18, section 3, R1 (approved 2026-12-15): how often a repeat customer comes back. */
describe("demandResult: Repeat customers by how often they come back", () => {
    const won = { ...createDemandSource("marketplace"), calculate: true, inputs: { visitors: "1000", buy: "10" } };
    const repeat = (inputs: Record<string, string>) => ({ ...createDemand(), sources: [won, { ...createDemandSource("repeat"), calculate: true, inputs }] });
    it("buys the purchases of their first year", () => {
        expect(demandResult(repeat({ again: "30", often: "monthly" })).expected).toBe(100 + 360);
        expect(demandResult(repeat({ again: "30", often: "annually" })).expected).toBe(130);
        expect(demandResult(repeat({ again: "30", often: "monthly" })).working).toContain("30% buy again monthly within their first year");
        // (Concise (owner, 2026-12-28): a yearly buyer buys once more; the base said once, "won".)
        expect(demandResult(repeat({ again: "30", often: "annually" })).working).toContain("of the 100 a month won, 30% buy once more within their first year: about 30 a month");
    });
    it("reads Repeat Purchases Each where saved before", () => {
        expect(demandResult(repeat({ again: "30", times: "2" })).expected).toBe(160);
    });
});

/* Questions 18, section 3, C1/R8 and R6 (approved 2026-12-15): a Visitors source by place. */
describe("demandResult: Visitors by place", () => {
    it("adds a line for each place: visitors x Buy (%), or stockists x orders x units", () => {
        const byPlace = { ...createDemandSource("marketplace"), calculate: true, byPlace: true, inputs: { "visitors:store": "525", "buy:store": "1.1", "visitors:stall": "100", "buy:stall": "4", "stockists:shops": "6", "orders:shops": "1", "units:shops": "4" } };
        expect(demandResult({ ...createDemand(), sources: [byPlace] }).expected).toBe(Math.round((5.775 + 4 + 24) * 100) / 100);
        // (A place not fully typed is left out; the blended figures are not read by place.)
        expect(demandResult({ ...createDemand(), sources: [{ ...byPlace, inputs: { "visitors:store": "525", visitors: "900", buy: "50" } }] }).expected).toBeNull();
        expect(asDemandValue({ sources: [byPlace] }).sources[0].byPlace).toBe(true);
    });
});

describe("the limit line", () => {
    it("has no verb to agree with a plural name (owner, 2026-12-28)", () => {
        expect(limitWords({ kind: "equipment", name: "Second-hand floor looms", sales: 24 })).toBe("Second-hand floor looms: at most about 24 a month of this Offering alone");
        expect(limitWords({ kind: "person", name: "Ana", sales: 9 })).toBe("Ana's hours: at most about 9 a month of this Offering alone");
    });
});

describe("the online shop's rate filled in (owner, 2026-12-28 14:36 UTC+2, \"Yes\": 2%, explained in the \"i\", the founder changes it)", () => {
    const channels = [
        { id: "shop", category: "Website", name: "Online Store" },
        { id: "landing", category: "Website", name: "Landing Page" },
        { id: "etsy", category: "Marketplace", name: "Etsy" },
        { id: "studio", category: "In Person", name: "Studio / Shop" }
    ];
    const source = (patch: Partial<DemandSource>): DemandSource => ({ id: "a", type: "marketplace", calculate: true, estimate: "", inputs: { visitors: "900" }, basis: "", channelId: "shop", ...patch });
    const value = (sources: DemandSource[]): DemandValue => ({ sources, recurring: false, cancel: "", channelIds: [], assumptions: "" });

    it("gives a Norwich candle maker's own web shop 2%, so its 900 visitors a month sell about 18", () => {
        const filled = withTypicalRates({ candle: value([source({})]) }, channels);
        expect(filled.candle.sources[0].inputs.buy).toBe("2");
        expect(demandResult(filled.candle).expected).toBe(18);
    });

    it("keeps a rate the founder typed, and leaves Etsy, a studio and a landing page empty", () => {
        const kept = withTypicalRates({ o: value([source({ inputs: { visitors: "900", buy: "3.5" } })]) }, channels);
        expect(kept.o.sources[0].inputs.buy).toBe("3.5");
        for (const channelId of ["etsy", "studio", "landing"]) {
            expect(withTypicalRates({ o: value([source({ channelId })]) }, channels).o.sources[0].inputs.buy, channelId).toBeUndefined();
        }
        expect(withTypicalRates({ o: value([source({ type: "funnel" })]) }, channels).o.sources[0].inputs.buy).toBeUndefined();
    });

    it("fills the web shop's place of a source by place, and leaves the studio's", () => {
        const byPlace = source({ byPlace: true, channelIds: ["shop", "studio"], inputs: { "visitors:shop": "500", "visitors:studio": "200" } });
        const filled = withTypicalRates({ o: value([byPlace]) }, channels).o.sources[0].inputs;
        expect(filled["buy:shop"]).toBe("2");
        expect(filled["buy:studio"]).toBeUndefined();
    });
});
