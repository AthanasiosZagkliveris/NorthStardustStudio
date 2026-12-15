import { describe, expect, it } from "vitest";

import { asBusinessCapabilityValue, asLegalEntityValue } from "./answers/AnswerUtils";
import { survivalMinimum } from "./answers/AnswerLegal";
import { asFinancialFoundationValue, consolidateCosts } from "./financial/FinancialModel";
import { expenseNature } from "./financial/FinancialForecast";

/* THE OWNER'S MINIMUM PAY AND THE PERSONAL SURVIVAL BUDGET (Questions 20, section 13, step 2 and decision (d); Start Up Loans). */

const legalFounder = (id: string, name: string, extra: object = {}) => ({ id, name, ownership: "100", capital: "", roles: [""], experience: "", ...extra });

function linesFor(salary: string, budget: object, financial: object = {}) {
    const legalEntity = asLegalEntityValue({ organisation: { country: "GB" }, founders: [legalFounder("ann", "Ann Lee", budget)] });
    const capability = asBusinessCapabilityValue({ ...asBusinessCapabilityValue(undefined), founders: [{ id: "ann", name: "Ann Lee", salary, period: "", startDate: "2027-01-01" }] });
    return consolidateCosts(asFinancialFoundationValue(financial), { legalEntity, capability, resourceGroupLabels: {}, subsectionLabels: {}, currency: "GBP", foundersLinked: true });
}

describe("the Personal Survival Budget", () => {

    it("gives the household's costs less its income, never below nothing, and nothing with no costs typed", () => {
        expect(survivalMinimum({ householdIncome: "900", householdCosts: "2,100" })).toBe(1200);
        expect(survivalMinimum({ householdCosts: "1500" })).toBe(1500);
        expect(survivalMinimum({ householdIncome: "3000", householdCosts: "2000" })).toBe(0);
        expect(survivalMinimum({ householdIncome: "900", householdCosts: "" })).toBeNull();
        expect(survivalMinimum({})).toBeNull();
    });

    it("is kept on the Legal Entity's founder only once typed: a founder saved before stays as it was", () => {
        const before = asLegalEntityValue({ founders: [legalFounder("ann", "Ann Lee")] }).founders[0];
        expect("householdIncome" in before).toBe(false);
        const typed = asLegalEntityValue({ founders: [legalFounder("ann", "Ann Lee", { householdIncome: "900", householdCosts: "2100" })] }).founders[0];
        expect([typed.householdIncome, typed.householdCosts]).toEqual(["900", "2100"]);
    });
});

describe("the owner's minimum pay in Costs", () => {

    it("is a monthly line of its own, under Founders, read as founders' pay, where no salary is set", () => {
        const line = linesFor("", { householdIncome: "900", householdCosts: "2100" }).find(entry => entry.id === "owner-pay-ann");
        expect(line?.name).toBe("Owner's minimum pay: Ann Lee");
        expect(line?.amount).toBe(1200);
        expect(line?.frequency).toBe("monthly");
        expect(line?.startDate).toBe("2027-01-01");
        expect(line && expenseNature(line)).toBe("Staff and subcontractors");
    });

    it("is not counted where the founder has a salary, nor where the household needs nothing from the business", () => {
        expect(linesFor("1800", { householdCosts: "2100" }).some(entry => entry.id === "owner-pay-ann")).toBe(false);
        expect(linesFor("", { householdIncome: "3000", householdCosts: "2100" }).some(entry => entry.id === "owner-pay-ann")).toBe(false);
        expect(linesFor("", {}).some(entry => entry.id.startsWith("owner-pay-"))).toBe(false);
    });

    it("reads the owner's Survival Budget tile where there is one (Questions 20 s18): its Minimum Pay, before the founder's card", () => {
        const survival = { ann: { lives: "alone", rent: "800", incomeOn: true, income: [{ id: "i", type: "earnings", amount: "500" }] } };
        const loan = [{ type: "bank-loan" }];
        const line = linesFor("", { householdCosts: "2100" }, { survival, funding: loan }).find(entry => entry.id === "owner-pay-ann");
        // (Rent £800 and the living expenses at least £424.90, less £500 of income.)
        expect(line?.amount).toBe(724.9);
        expect(linesFor("1800", {}, { survival, funding: loan }).some(entry => entry.id === "owner-pay-ann")).toBe(false);
        // (Without a loan the budget is not asked, so it does not count: the founder's card's household does.)
        expect(linesFor("", { householdCosts: "2100" }, { survival }).find(entry => entry.id === "owner-pay-ann")?.amount).not.toBe(724.9);
    });
});
