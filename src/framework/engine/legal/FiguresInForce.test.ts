import { describe, expect, it, vi } from "vitest";
// (The register as written: the day the nightly refresh last read each row, figuresChecked.ts, moves every night, and is tested in figuresChecked.test.ts.)
vi.mock("./figuresChecked.ts", () => ({ FIGURES_CHECKED: {} }));
import { figuresInForce } from "./FiguresInForce.ts";

describe("figures in force for an Organisation (Research 25 s6, R5)", () => {

    it("lists a UK Organisation's minimum wage bands, VAT threshold and registry fees, each with when it came into force and was checked", () => {
        const texts = figuresInForce("GB", "", "2026-12-14").map(figure => figure.text);
        expect(texts).toEqual([
            "Minimum wage, per hour: £12.71 (21 and over), £10.85 (18 to 20), £8.00 (16 to 17), £8.00 (apprentices). In force from 1 Apr 2026; £13.21 (21 and over), £11.27 (18 to 20), £8.31 (16 to 17), £8.31 (apprentices) from 1 Apr 2027. Checked 14 Dec 2026.",
            "VAT registration threshold, per 12 months: £90,000. In force from 1 Apr 2024. Checked 14 Dec 2026.",
            "Company registry fees: £100 to register, £50 a year. In force on 19 Nov 2026. Checked 19 Nov 2026.",
            "Activity codes: UK SIC 2007; UK SIC 2026 is published by the ONS for statistics; Companies House keeps SIC 2007 until the law changes. In force from 1 Jan 2008. Checked 14 Dec 2026."
        ]);
        expect(figuresInForce("GB", "", "2026-12-14").every(figure => figure.source.startsWith("https://"))).toBe(true);
    });

    it("adds the state's or province's own rate, and gives the same rows to every Organisation in one country", () => {
        const ny = figuresInForce("US", "New York", "2026-12-14");
        expect(ny.map(figure => figure.key)).toEqual(["US", "US-NY", "US"]);
        expect(ny[1].text).toContain("$16.00; $17.00 in New York City");
        expect(figuresInForce("CA", "Ontario", "2026-12-14").map(figure => figure.key)).toEqual(["CA", "CA-ON", "CA", "CA", "CA"]);
        expect(figuresInForce("GB", "", "2026-12-14")).toEqual(figuresInForce("GB", "", "2026-12-14"));
    });

    it("says an expected value and its basis once the published ones run out", () => {
        expect(figuresInForce("CA", "", "2027-06-01")[0].text).toBe("Federal minimum wage, per hour: CA$18.70. Expected from 1 Apr 2027, the law's yearly rise by consumer prices, with the Bank of Canada's forecast. Checked 14 Dec 2026.");
    });

    it("holds nothing for a country the register has no rows for", () => {
        expect(figuresInForce("FR", "", "2026-12-14")).toEqual([]);
    });
});
