import { describe, expect, it } from "vitest";

import { DemandSource, DemandValue, asDemandValue, createDemand, createDemandSource, demandChannelIds, demandResult, capacityCheck, createDelivery, deliveryAllocation, deliveryEffort, founderDeliveryHours, WEEKS_PER_MONTH, founderWorkingHours, offeringChannelRevenue, PLANNING_CEILING, asDeliveryMap, holdUpsText, offeringCount, offeringLimits, seasonFactors, staffWithHours } from "./DemandCapacity.ts";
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

    const founder = { id: "f", name: "Founder", hours: "160", activityHours: 64 };

    it("works the delivery hours out: working, less Time Off's share, less the ongoing activities (Questions 19 s4.9)", () => {
        expect(founderDeliveryHours(founder)).toBe(96);
        expect(founderDeliveryHours({ name: "Off", hours: "156", timeOff: "4" })).toBe(144);
        expect(founderDeliveryHours({ name: "Both", hours: "156", timeOff: "4", activityHours: 44 })).toBe(100);
        expect(founderDeliveryHours({ name: "None", hours: "" })).toBeNull();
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
        expect(check.founders[0].available - check.founders[0].recurring[0]).toBe(63);
        // The build's founder hours only: 2 x 18 = 36.
        expect(check.founders[0].other[0]).toBe(36);
        expect(check.needed[0]).toBe(69);
        // The developer's 12 h a build is beside the capacity, not in it.
        expect(check.external).toEqual([{ id: "dev", name: "Developer", hours: [24, 36], peak: 36, available: null }]);
        expect(check.available).toBe(96);
        expect(check.firstShortfall).toBeNull();
    });

    it("a founder over their hours is a shortfall, from that month", () => {
        const check = capacityCheck([founder], { build: [2, 6] },
            { build: { ...createDelivery(), hours: { f: "18" } } }, 2)!;
        expect(check.firstShortfall).toBe(1);
    });

    it("flat monthly sales (no seasons yet, Questions 18, 2.3): the busiest month is the first at the level, with no shortfall and whole figures", () => {
        const flat = capacityCheck([founder], { build: [3, 3, 3, 3] }, { build: { ...createDelivery(), hours: { f: "18" } } }, 4)!;
        // 3 builds x 18 h = 54 h of 96, the same each month: the first month is the busiest.
        expect([flat.peak, flat.peakIndex, flat.firstShortfall]).toEqual([54, 0, null]);
        expect([flat.founders[0].peakIndex, flat.founders[0].firstAboveCeiling]).toEqual([0, null]);
        // No sales yet: nothing needed, no shortfall, no figure that is not a number.
        const none = capacityCheck([founder], { build: [0, 0, 0, 0] }, { build: { ...createDelivery(), hours: { f: "18" } } }, 4)!;
        expect([none.peak, none.peakIndex, none.firstShortfall]).toEqual([0, 0, null]);
        expect(none.needed.every(Number.isFinite)).toBe(true);
    });

    it("effort from before the split counts on its first deliverer", () => {
        expect(deliveryAllocation({ ...createDelivery(), effort: "30", deliverers: ["f"] })).toEqual({ f: 30 });
        expect(deliveryEffort({ ...createDelivery(), hours: { f: "18", dev: "12" } })).toBe(30);
    });

});

describe("hours a week or a month", () => {

    it("weekly hours become monthly at 52 / 12 weeks a month", () => {
        expect(WEEKS_PER_MONTH).toBeCloseTo(4.333, 3);
        const weekly = { name: "F", hours: "40", activityHours: 78, period: "week" as const };
        expect(founderWorkingHours(weekly)).toBeCloseTo(173.33, 2);
        expect(founderDeliveryHours(weekly)).toBeCloseTo(95.33, 2);
        // A year's: a twelfth a month.
        const yearly = { name: "F", hours: "1920", activityHours: 60, period: "year" as const };
        expect(founderWorkingHours(yearly)).toBe(160);
        expect(founderDeliveryHours(yearly)).toBe(100);
        // Given a month, or before the choice existed: unchanged.
        expect(founderDeliveryHours({ name: "F", hours: "160", activityHours: 64 })).toBe(96);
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

    it("never gives fewer than no delivery hours", () => {
        expect(founderDeliveryHours({ name: "F", hours: "100", activityHours: 150 })).toBe(0);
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

    it("each founder's first month above the 85% ceiling, and the hours a person beside the founders can give", () => {
        expect(PLANNING_CEILING).toBe(0.85);
        const check = capacityCheck(
            [{ id: "f1", name: "Ann", hours: "100" }],
            { o1: [80, 90] },
            { o1: { ...createDelivery(), hours: { f1: "1", ana: "0.25" } } },
            2, new Set(), { ana: "Ana Ruiz" }, { ana: 20 }
        )!;
        expect(check.founders[0].firstAboveCeiling).toBe(1);
        expect(check.founders[0].firstShortfall).toBeNull();
        expect(check.external).toEqual([{ id: "ana", name: "Ana Ruiz", hours: [20, 22.5], peak: 22.5, available: 20 }]);
    });

    it("what can hold up delivery is read and said (DV12); a saved Constraints text is kept as saved until the card moves it", () => {
        const saved = asDeliveryMap({ o1: { holdUps: ["equipment", "materials", "nonsense"], equipmentId: "loom", holdsAtOnce: "3", supplierId: "yarn", holdUpsOther: ["Hand fringing"] } }).o1;
        expect(saved.holdUps).toEqual(["equipment", "materials"]);
        const names: Record<string, string> = { loom: "Floor looms", yarn: "Linen yarn" };
        expect(holdUpsText(saved, id => names[id] ?? "")).toBe("Floor looms, holds 3 at once; Linen yarn");
        expect(holdUpsText({ ...saved, holdUps: ["other"] }, () => "")).toBe("Hand fringing");
        expect(holdUpsText({ ...createDelivery(), constraints: "Three floor looms." }, () => "")).toBe("Three floor looms.");
    });

    it("counts an Offering's sales in words: a plural name counts itself, any other name counts orders", () => {
        expect(offeringCount(1, "Bespoke Commissions")).toBe("1 Bespoke Commission");
        expect(offeringCount(3, "Bespoke Commissions")).toBe("3 Bespoke Commissions");
        expect(offeringCount(3, "Trade Collection")).toBe("3 Trade Collection orders");
        expect(offeringCount(1, "Trade Collection")).toBe("1 Trade Collection order");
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

    const founder = { id: "f1", name: "Ana", hours: "160", activityHours: 60 };

    it("lists each resource one sale uses with the sales a month it allows, the smallest first", () => {
        const delivery = { ...createDelivery(), hours: { f1: "5", p1: "2" }, duration: "2", holdUps: ["equipment"], holdsAtOnce: "1" };
        const limits = offeringLimits([founder], delivery, [{ id: "p1", name: "Maker Yard", hoursAvailable: 40 }], "Loom");
        expect(limits.map(entry => [entry.kind, entry.name, entry.sales])).toEqual([
            ["equipment", "Loom", 2],
            ["founders", "Ana", 20],
            ["person", "Maker Yard", 20]
        ]);
    });

    it("counts each founder apart, by their own hours a unit, and the hours given to no one founder by the founders together (K1)", () => {
        const ben = { id: "f2", name: "Ben", hours: "160", activityHours: 60 };
        // (Ana gives 10 hours a sale of her 100: 10 a month, though the two together have 200.)
        expect(offeringLimits([founder, ben], { ...createDelivery(), hours: { f1: "10" } }, [], "").map(entry => [entry.name, entry.sales])).toEqual([["Ana", 10]]);
        // (5 hours a sale by anyone: 200 / 5 = 40 together; Ben's own 2 hours allow 50.)
        expect(offeringLimits([founder, ben], { ...createDelivery(), hours: { f2: "2", "": "3" } }, [], "").map(entry => [entry.name, entry.sales])).toEqual([["Founders' hours", 40], ["Ben", 50]]);
    });

    it("leaves out a resource whose figures are not given", () => {
        const delivery = { ...createDelivery(), hours: { f1: "5", p1: "2" }, holdUps: ["equipment"] };
        expect(offeringLimits([founder], delivery, [{ id: "p1", name: "Maker Yard", hoursAvailable: null }], "Loom").map(entry => entry.kind)).toEqual(["founders"]);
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
        expect(demandResult(repeat({ again: "30", often: "monthly" })).working).toContain("monthly through their first year");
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

describe("seasons", () => {

    it("reads nothing until a month is typed, then blank months count as usual", () => {
        expect(seasonFactors(createDemand())).toBeNull();
        const seasons = ["", "0", "150", "", "", "", "", "", "", "", "", ""];
        expect(seasonFactors({ ...createDemand(), seasons })).toEqual([1, 0, 1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
    });

});
