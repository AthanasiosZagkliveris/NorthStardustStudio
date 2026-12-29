import { describe, expect, test } from "vitest";
import { InterviewSession } from "../../interview";
import { businessForecast, readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import { giftsOf } from "../DemandCapacity.ts";
import { eventRuns } from "./eventSales.ts";
import { streamVolumes } from "./revenue.ts";
import { stockWarning, stockYear, wholeUnits, type OfferingStockLine } from "./stockLine.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";
import quillfieldText from "../../../data/examples/quillfield-automation-llc.json?raw";

function foundationOf(text: string) {
    const example = JSON.parse(text) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
    const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
    return readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
}

/** A stock line from the plan's first month, opening with `opening` units, each month making `made` and selling `sold`. */
function line(opening: number, made: number, sold: number[]): OfferingStockLine {
    let stock = opening;
    return {
        offeringId: "o", openingIndex: 0, opening,
        months: sold.map(want => {
            const start = stock;
            const available = start + made;
            const out = Math.min(want, available);
            stock = available - out;
            return { start, made, sold: out, given: 0, end: stock, short: Math.max(0, want - available) };
        })
    };
}

const planStart = { month: "04", year: "2025" };

describe("the stock line (the doc Stock in Tiles, S1, S3, S4, S7)", () => {
    test("Lumen: the Handmade Chelsea stand runs every November from 2025, so its sales come in November", () => {
        const f = foundationOf(lumenText);
        const runs = eventRuns(f.capability!);
        expect(runs.perYear).toBe(1);
        expect("dated" in runs && runs.dated.slice(0, 2)).toEqual([{ month: { month: "11", year: "2025" }, share: 1 }, { month: { month: "11", year: "2026" }, share: 1 }]);
    });

    test("Lumen: 17 throws ready at the opening; the weaving fills the opening hours (Questions 19 s4.35), so the first year makes more than the expected sales take, and the stock says so", () => {
        const f = foundationOf(lumenText);
        const throws = Object.values(f.stock)[0];
        expect(Object.keys(f.stock)).toHaveLength(1);
        expect(throws.opening).toBe(17);
        const year = stockYear(throws);
        expect(wholeUnits(year.made)).toBe(267);
        expect(wholeUnits(year.sold)).toBe(142);
        expect(year.firstShort).toBeNull();
        expect(stockWarning(year, f.financial!.planStart)).toBe("More are made than the expected sales take: make fewer, sell more or give some away.");
    });

    test("more are made than the sales take every month: the stock grows, and it says so", () => {
        expect(stockWarning(stockYear(line(4, 5, Array(12).fill(3))), planStart)).toBe("More are made than the expected sales take: make fewer, sell more or give some away.");
    });

    test("Quillfield makes nothing, so it has no stock line", () => {
        expect(foundationOf(quillfieldText).stock).toEqual({});
    });

    test("the sales need more than the stock holds: it runs out, and says in which month", () => {
        const year = stockYear(line(4, 2, [3, 3, 3, 3, 3, 3]));
        expect(stockWarning(year, planStart)).toBe("Runs out in August 2025 and misses about 2 sales in the first year: make more, or expect fewer sales.");
    });

    test("making as much as the sales take gives no warning", () => {
        expect(stockWarning(stockYear(line(4, 3, Array(12).fill(3))), planStart)).toBeNull();
    });

    test("gifts are read from the Free Sample place's Given Away / Month, by Offering", () => {
        const demand = { o: { recurring: false, sources: [{ type: "marketplace", byPlace: true, inputs: { "given:channel-free": "3", "buy:channel-free": "10" } }] } };
        expect(giftsOf(demand as unknown as Parameters<typeof giftsOf>[0])).toEqual({ o: 3 });
    });
});

describe("money follows stock (the doc Stock in Tiles, S2)", () => {
    test("Lumen: the yarn is bought for the throws made, and what is not yet sold is Inventory", () => {
        const example = JSON.parse(lumenText) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
        const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
        const sessions = { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings };
        const f = foundationOf(lumenText);
        const inventory = f.calculated!.inventory;
        const total = (values: readonly number[]) => values.reduce((sum, amount) => sum + amount, 0);
        expect(total(inventory.bought)).toBeGreaterThan(0);
        expect(Math.round(total(inventory.orders.map(order => order.amount)))).toBe(Math.round(total(inventory.bought)));
        const { forecast } = businessForecast(sessions);
        const row = (label: string) => forecast.cashFlow.rows.find(entry => entry.label === label)?.values ?? [];
        expect(total(row("Stock bought"))).toBeCloseTo(-total(inventory.bought.slice(0, forecast.months.length)), 0);
        const held = forecast.balanceSheet.rows.find(entry => entry.label === "Inventory")!.values;
        const months = forecast.months.length;
        const expected = total([inventory.purchased, inventory.absorbed, inventory.bought].map(values => total(values.slice(0, months))))
            - total([inventory.released, inventory.used, inventory.given].map(values => total(values.slice(0, months))));
        expect(held[months - 1]).toBeCloseTo(expected, 0);
    });
});

describe("a stock card priced on its supplier's card (main status Partners & Suppliers)", () => {
    test("Lumen with its yarn priced on a yarn supplier's card: the yarn is still ordered for the throws made, from that supplier", () => {
        const example = JSON.parse(lumenText) as { systems: Record<string, { responses: { value?: { offering?: { resources?: Record<string, unknown>[]; providers?: Record<string, unknown>[] } } }[] }> };
        const offering = example.systems["3"].responses.map(response => response.value?.offering).find(entry => entry?.resources && entry.providers)!;
        const yarn = offering.resources!.find(slot => slot.id === "resource-c1ehnp3b")!;
        const courier = offering.providers!.find(partner => partner.id === "partner-lnroyal1")!;
        offering.providers!.push({ ...courier, id: "partner-lm-yarn", name: "Yarn – the mill", group: "materials-stock", costOption: "", leadWeeks: "1",
            cost: { ...(yarn.cost as object) }, startDate: yarn.startDate, offeringIds: ["offering-nvfuu2km"] });
        Object.assign(yarn, { status: "partners-suppliers", providerId: "partner-lm-yarn", cost: { price: "", frequency: "", frequencyOther: "", unit: "", currency: "" } });
        const inventory = foundationOf(JSON.stringify(example)).calculated!.inventory;
        const fromMill = inventory.orders.filter(order => order.lineId.split(":")[0] === "partner-lm-yarn");
        expect(fromMill.length).toBeGreaterThan(0);
        expect(fromMill.every(order => order.supplierId === "partner-lm-yarn")).toBe(true);
        expect(inventory.orderedLineIds.some(id => id.split(":")[0] === "partner-lm-yarn")).toBe(true);
    });
});

describe("what is made each month follows the Taskbook (the sales plan's D2, owner's go 2026-12-28 15:30 UTC+2: \"follow it for calculating precisely the stocks\")", () => {
    // (Lumen's plan starts in February 2025 and opens in April: April 2025 is month 2.)
    const made = () => Object.values(foundationOf(lumenText).stock)[0].months.map(month => month.made);
    test("Lumen: the weeks of leave make less (26 to 29 August 2025, 26 to 30 January 2026)", () => {
        const months = made();
        expect(months[6]).toBe(18);
        expect(months[6]).toBeLessThan(months[5]);
        expect(months[11]).toBe(17);
        expect(months[11]).toBeLessThan(months[10]);
    });
    test("Lumen: the cards in turn each make their own months, the build-up's from April to October 2025, the settled card's from November, each filling the opening hours", () => {
        const months = made();
        expect(months.slice(2, 9)).toEqual([22, 21, 24, 25, 18, 24, 25]);
        expect(months[9]).toBe(20);
        expect(Math.min(...months.slice(12, 21))).toBeGreaterThanOrEqual(21);
    });
});

describe("the money sells no more than the stock holds (the sales plan's D3; owner, 2026-12-28 15:03 UTC+2: \"sales cannot be more that the number that the organisation can produse\")", () => {
    test("Lumen with three times the Etsy visits: the stock runs short, and the revenue counts only the throws it serves", () => {
        const f = foundationOf(lumenText.replace('"visitors:channel-lnetsy01": "1100"', '"visitors:channel-lnetsy01": "3300"'));
        const line = Object.values(f.stock)[0];
        const missed = line.months.reduce((sum, month) => sum + month.short, 0);
        expect(missed).toBeGreaterThan(50);
        const sold = line.months.reduce((sum, month) => sum + month.sold, 0);
        const counted = f.revenuePage.streams.filter(stream => stream.offeringId === line.offeringId)
            .reduce((sum, stream) => sum + streamVolumes(stream, f.financial!.planStart).slice(0, line.months.length).reduce((all, volume) => all + volume, 0), 0);
        expect(Math.round(counted * 100) / 100).toBe(Math.round(sold * 100) / 100);
    });
    test("Lumen as it is: the stock serves every expected sale until the third year's fair, then holds back a few throws (the sales forecast through the year, Questions 18 s3)", () => {
        const f = foundationOf(lumenText);
        const held = f.revenuePage.streams.find(stream => stream.held)?.held ?? [];
        // (Plan month 34 is November 2027: the growing sales and the fair take more than the looms make, so the stock runs out.)
        expect(held.slice(0, 33).every(share => share === 1)).toBe(true);
        const line = Object.values(f.stock)[0];
        const missed = line.months.reduce((sum, month) => sum + month.short, 0);
        expect(missed).toBeGreaterThan(0);
        expect(missed).toBeLessThan(10);
    });
});

// (The delivery and supplier terms' S2, owner's pick 2026-12-29 00:26 UTC+2, with S1: a supplier's Delivery charge and Free over on the stock line's orders,
// paid on its terms from the delivery.)
describe("a supplier's delivery charge and when its orders are paid (supplier terms S1, S2)", () => {
    function lumenWith(extras: Record<string, string>, paid?: string) {
        const example = JSON.parse(lumenText) as { name: string; globalSettings?: unknown; systems: Record<string, { responses: Record<string, { value: { offering: { providers: unknown[]; resources: { id: string; extraStatuses: unknown[] }[] } } }> }> };
        const capability = example.systems["3"].responses["2"].value;
        const courier = capability.offering.providers[0] as Record<string, unknown>;
        capability.offering.providers.push({ ...courier, id: "mill", name: "Yarn: a mill", group: "producers-wholesalers", costOption: "", leadWeeks: "4", extras, ...(paid ? { paid } : {}),
            offeringIds: ["offering-nvfuu2km"], cost: { price: "0", frequency: "per-unit", frequencyOther: "", unit: "kg", currency: "" } });
        capability.offering.resources.find(slot => slot.id === "resource-c1ehnp3b")!.extraStatuses = [{ id: "s", status: "partners-suppliers", providerId: "mill", activityId: "" }];
        const text = JSON.stringify(example);
        const load = (number: number, id: string) => InterviewSession.fromJSON((JSON.parse(text) as { systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> }).systems[String(number)], frameworkRegistry.getFramework(id));
        const sessions = { identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings };
        const f = foundationOf(text) as unknown as { capability: { offering: { providers: { id: string }[]; resources: { id: string; extraStatuses: unknown }[] } }; calculated: NonNullable<ReturnType<typeof foundationOf>["calculated"]> };
        return { inventory: f.calculated.inventory, forecast: businessForecast(sessions).forecast };
    }

    test("each month's orders pay the charge once, none where their value reaches Free over", () => {
        const { inventory } = lumenWith({ "delivery-charge": "9" });
        const months = new Set(inventory.orders.filter(order => order.supplierId === "mill").map(order => order.month));
        expect(months.size).toBeGreaterThan(0);
        expect(inventory.deliveries).toHaveLength(months.size);
        expect(inventory.deliveries.every(delivery => delivery.amount === 9)).toBe(true);
        const free = lumenWith({ "delivery-charge": "9", "free-over": "1" }).inventory;
        expect(free.deliveries).toHaveLength(0);
    });

    test("the orders are paid when delivered, their Weeks to deliver after they are placed, or as the supplier's terms say from then, and the balance sheet still balances", () => {
        const bought = (forecast: ReturnType<typeof lumenWith>["forecast"]) => forecast.cashFlow.rows.find(entry => entry.label === "Stock bought")!.values;
        const onDelivery = lumenWith({});
        const later = lumenWith({}, "after-30");
        const first = onDelivery.inventory.orders.find(order => order.supplierId === "mill")!;
        // (Placed in one month, delivered the next: 4 Weeks to deliver.)
        expect(first.arrives).toBe(first.month + 1);
        // (The mill's orders paid when delivered, or a month after, the other stock cards' when placed, as before.)
        const due = (inventory: ReturnType<typeof lumenWith>["inventory"], month: number, after: number) => inventory.orders
            .filter(order => (order.supplierId === "mill" ? order.arrives + after : order.month) === month).reduce((sum, order) => sum + order.amount, 0);
        [first.month, first.month + 1, first.month + 2].forEach(month => {
            expect(bought(onDelivery.forecast)[month]).toBeCloseTo(-due(onDelivery.inventory, month, 0), 2);
            expect(bought(later.forecast)[month]).toBeCloseTo(-due(later.inventory, month, 1), 2);
        });
        [onDelivery, later].forEach(({ forecast }) => {
            const assets = forecast.balanceSheet.rows.find(entry => entry.label === "Total assets")!.values;
            const claims = forecast.balanceSheet.rows.find(entry => entry.label === "Total liabilities and equity")!.values;
            assets.forEach((amount, index) => expect(amount).toBeCloseTo(claims[index], 2));
        });
    });

    test("the delivery charge is a cost of sales in the month delivered, paid on the supplier's terms", () => {
        const sales = (forecast: ReturnType<typeof lumenWith>["forecast"]) => forecast.profitAndLoss.rows.find(entry => entry.label === "Cost of sales (variable costs)")!.values;
        const without = lumenWith({});
        const charged = lumenWith({ "delivery-charge": "9" }, "after-30");
        const delivery = charged.inventory.deliveries[0];
        expect(sales(charged.forecast)[delivery.arrives] - sales(without.forecast)[delivery.arrives]).toBeCloseTo(9 * charged.inventory.deliveries.filter(entry => entry.arrives === delivery.arrives).length, 2);
        const assets = charged.forecast.balanceSheet.rows.find(entry => entry.label === "Total assets")!.values;
        const claims = charged.forecast.balanceSheet.rows.find(entry => entry.label === "Total liabilities and equity")!.values;
        assets.forEach((amount, index) => expect(amount).toBeCloseTo(claims[index], 2));
    });
});
