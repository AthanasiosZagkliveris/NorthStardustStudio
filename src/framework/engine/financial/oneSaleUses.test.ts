import { describe, expect, it } from "vitest";
import { oneSaleUses, saleUseText } from "./offeringCosts.ts";

describe("oneSaleUses", () => {
    const card = (name: string, price: string, frequency: string, unit = "", extra = {}) => ({ name, price, frequency, unit, ...extra });

    it("lists what each sale pays for, largest first, the percents last", () => {
        const uses = oneSaleUses([
            card("Shopify Payments", "2", "percent-revenue"),
            card("Packaging", "2.20", "per-unit", "piece"),
            card("Yarn", "26", "per-unit", "piece"),
            card("Courier", "7.50", "per-unit", "order"),
            card("Klaviyo", "20", "monthly")
        ]);
        expect(uses.map(use => saleUseText(use, amount => "£" + amount.toFixed(2)))).toEqual([
            "Yarn £26.00", "Courier £7.50 an order", "Packaging £2.20", "Shopify Payments 2% of the price"
        ]);
    });

    it("leaves out assets bought and dated project payments, and multiplies a partner's part of an hour", () => {
        const uses = oneSaleUses([
            card("Looms", "2400", "per-unit", "machine", { purchase: true }),
            card("Pitch", "60", "per-project", "", { dated: true }),
            card("Finisher", "23.50", "per-unit", "hour", { quantity: "0.4", multiply: true })
        ]);
        expect(uses).toEqual([{ name: "Finisher", amount: 9.4, per: "sale" }]);
    });

    it("reads a fee the Channel Fee Table charges as charged: its rate and its fixed fee an order (owner, 2026-12-17)", () => {
        const uses = oneSaleUses([card("Card fees – Shopify Payments", "", "percent-revenue", "", { charged: { percent: 2.5, perOrder: 0.25 } })]);
        expect(uses.map(use => saleUseText(use, amount => "£" + amount.toFixed(2)))).toEqual(["Card fees – Shopify Payments 2.5% of the price and £0.25 an order"]);
    });

    // (Change 10, owner's go 2027-01-02 17:40 UTC+2: a rate typed is the founder's own deal and replaces the table's rate; the table's fixed fee still counts.)
    it("a rate typed on a fee card replaces the table's rate, and the table's fixed fee an order still counts", () => {
        const uses = oneSaleUses([card("Card fees – Shopify Payments", "2", "percent-revenue", "", { charged: { percent: 2.5, perOrder: 0.25 } })]);
        expect(uses.map(use => saleUseText(use, amount => "£" + amount.toFixed(2)))).toEqual(["Card fees – Shopify Payments 2% of the price and £0.25 an order"]);
    });
});
