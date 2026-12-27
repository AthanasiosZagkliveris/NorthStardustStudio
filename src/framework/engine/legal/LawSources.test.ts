import { describe, expect, it } from "vitest";
import { incomeTaxOfPlace, lawReference } from "./LawSources.ts";
import { leastSource } from "../financial/survivalBudget.ts";

// (Interface 9 s8 item 5: a statement of a country's law in an "i" cites that country's official page; owner, 2026-12-15.)
describe("the country law behind an \"i\"", () => {

    it("cites an official page for income tax and employer costs in each of the six countries", () => {
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
            for (const law of ["income-tax", "employer-costs"] as const) {
                const [point] = lawReference(law, country);
                expect(point.title).toBe("Source");
                expect(point.source.url).toMatch(/^https:\/\/(www\.)?(gov\.uk|revenue\.ie|gov\.ie|irs\.gov|canada\.ca|ato\.gov\.au|ird\.govt\.nz)\//);
            }
        }
    });

    it("cites nothing where the app holds no page for the country", () => {
        expect(lawReference("income-tax", "DE")).toEqual([]);
    });

    it("cites the least to live on from the register's own source", () => {
        expect(leastSource("GB")?.url).toContain("gov.uk");
        expect(leastSource("US")?.url).toContain("irs.gov");
        expect(leastSource("CA")).toBeUndefined();
    });

    // (Scotland's own Income Tax bands, the law by place proposal P4, G7.)
    it("names Scotland's Income Tax for a business working in Scotland only", () => {
        expect(incomeTaxOfPlace("GB", "SCT")[0]).toBe("In Scotland, a sole trader's or partner's Income Tax follows Scotland's own bands and rates.");
        expect(incomeTaxOfPlace("GB", "ENG")).toEqual([]);
        expect(incomeTaxOfPlace("CA", "SCT")).toEqual([]);
    });
});
