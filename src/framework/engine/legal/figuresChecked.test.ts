import { describe, expect, it, vi } from "vitest";

// (A reading of the GB minimum wage after the row's own check, and one of the GB VAT threshold before it.)
vi.mock("./figuresChecked.ts", () => ({ FIGURES_CHECKED: { "minimum-wage|GB": "2027-02-01", "consumption-tax-threshold|GB": "2026-01-01" } }));

const { legalFigure, nextReview } = await import("./LegalFigures.ts");

/* THE DAY EACH ROW WAS READ AGAIN (Research 25 s5.8; the refresh proposal R2): the register takes the later of its own check and the refresh's reading. */
describe("the refresh's readings in the register", () => {
    it("moves a row's check to the day the refresh found its value on the page, and so its next review", () => {
        expect(legalFigure("minimum-wage", "GB")!.checked).toBe("2027-02-01");
        expect(nextReview(legalFigure("minimum-wage", "GB")!) > "2027-02-01").toBe(true);
    });
    it("keeps a row's own check where the reading is older", () => {
        expect(legalFigure("consumption-tax-threshold", "GB")!.checked).toBe("2026-12-14");
    });
});
