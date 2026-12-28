import { describe, expect, test } from "vitest";
import { asLegalEntityValue } from "../answers/AnswerUtils.ts";
import { lossPool, lossReliefCap } from "./FinancialModel.ts";
import { profitTaxName } from "./FinancialForecast.ts";

/*
    A LOSS CARRIED FORWARD, AND THE TAX'S NAME (Questions 20 s31; Research 25): in all six countries a business's earlier losses reduce its later taxed
    profit, at most 80% of a year's profit in the United States (IRS); the tax on a company's profit is named as its tax authority names it.
*/

describe("a loss carried forward", () => {

    test.each(["GB", "IE", "CA", "AU", "NZ"])("%s: the whole of a later profit can be relieved", (country) => {
        const losses = lossPool(lossReliefCap(country));
        losses.close(-10000);
        expect(losses.taxable(6000)).toBe(0);
        losses.close(6000);
        expect(losses.held).toBe(4000);
        expect(losses.taxable(9000)).toBe(5000);
    });

    test("US: at most 80% of a year's profit (IRS, Publication 536)", () => {
        const losses = lossPool(lossReliefCap("US"));
        losses.close(-10000);
        expect(losses.taxable(6000)).toBeCloseTo(1200, 6);
        losses.close(6000);
        expect(losses.held).toBeCloseTo(5200, 6);
    });

    test("a loss is never taxed, and `taxable` uses nothing up until the period closes", () => {
        const losses = lossPool(1);
        losses.close(-500);
        expect(losses.taxable(-200)).toBe(0);
        expect(losses.taxable(300)).toBe(0);
        expect(losses.held).toBe(500);
    });

});

describe("the tax on profit, named by the legal form", () => {

    const entity = (country: string, legalForm: string) =>
        asLegalEntityValue({ organisation: { country, legalForm } });

    test.each([
        ["GB", "Ltd", "Corporation tax"],
        ["IE", "LTD", "Corporation tax"],
        ["US", "C-Corp", "Corporation income tax"],
        ["CA", "Corporation", "Corporation income tax"],
        ["AU", "Pty Ltd", "Company tax"],
        ["NZ", "Ltd", "Income tax"]
    ])("%s %s: %s", (country, legalForm, name) => {
        expect(profitTaxName(entity(country, legalForm))).toBe(name);
    });

    test("a sole trader, a partnership or no form yet: Income tax", () => {
        expect(profitTaxName(entity("GB", ""))).toBe("Income tax");
    });

});
