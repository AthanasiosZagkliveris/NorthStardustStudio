import { describe, expect, it } from "vitest";
import { asBusinessFoundationValue } from "./foundationPage.ts";

/** A pack's items, one row each (Questions 16, O25; owner, 2026-12-22 23:48 UTC+2). */
describe("a pack's items", () => {
    const offeringOf = (offering: Record<string, unknown>) => asBusinessFoundationValue({ segments: [{ name: "Gift buyers", offerings: [{ name: "Candle set", ...offering }] }] }).segments[0]?.offerings[0];

    it("reads a pack saved with one item and its number as its first row", () => {
        expect(offeringOf({ packItem: "Candle", packCount: "2" })?.packItems).toEqual([{ item: "Candle", count: "2" }]);
    });

    it("keeps every row, different items in different amounts, a row being typed too", () => {
        const rows = [{ item: "Candle", count: "4" }, { item: "Box of matches", count: "1" }, { item: "", count: "" }];
        expect(offeringOf({ packItems: rows })?.packItems).toEqual(rows);
    });

    it("has no rows where nothing was typed", () => {
        expect(offeringOf({})?.packItems).toBeUndefined();
    });
});
