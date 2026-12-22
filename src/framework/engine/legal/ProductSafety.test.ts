import { describe, expect, it } from "vitest";
import { namedSafetyKinds, safetyNote, safetyOfCode } from "./ProductSafety.ts";

/* PRODUCT SAFETY FROM THE ACTIVITY CODE (the Offering cards plan, section 10; owner, 2026-12-22 04:11 UTC+2). */
describe("product safety read from the activity code", () => {

    it("names a kind and the kinds its products often are, by the scheme of each country", () => {
        expect(safetyOfCode("GB", "32.40")).toEqual({ kinds: ["toys", "electrical"], named: true, trade: false });
        expect(safetyOfCode("GB", "13921")).toEqual({ kinds: ["textiles", "children", "protective", "furniture"], named: true, trade: false });
        expect(safetyOfCode("US", "325620")?.kinds).toEqual(["cosmetics"]);
        expect(safetyOfCode("AU", "4243")).toEqual({ kinds: ["toys", "electrical"], named: true, trade: true });
        expect(safetyOfCode("NZ", "C259110")?.kinds).toEqual(["jewellery"]);
    });

    it("lists every kind an open code can hold, and gives the seller's duties to a shop", () => {
        expect(safetyOfCode("GB", "47910")).toEqual({ kinds: ["toys", "children", "electrical", "cosmetics", "protective", "textiles", "furniture", "chemicals", "food-contact", "jewellery"], named: false, trade: true });
        expect(safetyOfCode("IE", "32.99")?.kinds).toEqual(["chemicals", "protective", "toys", "electrical"]);
        expect(safetyOfCode("US", "325611")?.kinds).toEqual(["cosmetics", "chemicals"]);
    });

    it("says nothing for a code outside the ten kinds, an empty code or a country without rules here", () => {
        expect(safetyOfCode("GB", "62012")).toBeNull();
        expect(safetyOfCode("US", "541512")).toBeNull();
        expect(safetyOfCode("GB", "")).toBeNull();
        expect(safetyOfCode("DE", "32.40")).toBeNull();
    });

    it("writes the i: a lead, a point a kind in the country's words, and the duties of the kind of code", () => {
        const toyShop = safetyNote("GB", "47650")!;
        expect(toyShop.lead).toBe("Products of this kind have safety rules of their own in Great Britain. Check them before the first sale.");
        expect(toyShop.points.map(point => point.title)).toEqual(["Toys", "Electrical and electronic goods", "As a shop or wholesaler"]);
        expect(toyShop.points[0].text).toContain("UKCA or CE mark");
        expect(toyShop.points[2].text).toContain("outside Great Britain make you the importer");
        expect(safetyNote("CA", "335")!.points[0].text).toContain("Canadian certification mark");
        expect(safetyNote("GB", "20420")!.points[0].text).not.toContain("UKCA");
    });

    it("gathers the organisation's named kinds for the Legal lines", () => {
        expect(namedSafetyKinds("GB", ["13921", "85520"])).toEqual({ kinds: ["textiles", "children", "protective", "furniture"], making: true, trade: false, open: false });
        expect(namedSafetyKinds("GB", ["47910"])).toEqual({ kinds: [], making: false, trade: true, open: true });
    });
});
