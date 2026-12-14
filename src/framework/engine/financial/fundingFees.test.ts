import { describe, expect, test } from "vitest";
import { asFinancialFoundationValue, cashTimeline, createFundingSource, fundingFee, type FundingSourceValue } from "./FinancialModel.ts";

/*
    WHAT RAISING IT COSTS (Questions 20 s22): a source's fees, paid when its money arrives -- out of the opening money where it was in hand when the plan starts,
    else in the month of its first arrival -- and only a confirmed source's.
*/

const START = { month: "01", year: "2027" };

function loan(status: FundingSourceValue["status"], month?: { month: string; year: string }, fees = "300"): FundingSourceValue {
    return {
        ...createFundingSource("external"), type: "bank-loan", amount: "10000", status, fees,
        // (A loan arrives when it is drawn: its Loan Terms' start.)
        loan: { ...createFundingSource("external").loan, start: month ?? { month: "", year: "" } }
    };
}

describe("a source's fees", () => {

    test("money in hand when the plan starts: the fee comes out of the opening money", () => {
        expect(fundingFee(loan("received"), START)).toEqual({ month: 0, amount: 300 });
        const plan = asFinancialFoundationValue({ planStart: START, planYears: "1", funding: [loan("received")] });
        expect(cashTimeline(plan, [], plan.funding).opening).toBeCloseTo(9700, 6);
    });

    test("money still to come: the fee is paid in the month it arrives", () => {
        expect(fundingFee(loan("approved", { month: "03", year: "2027" }), START)).toEqual({ month: 3, amount: 300 });
        const plan = asFinancialFoundationValue({ planStart: START, planYears: "1", funding: [loan("approved", { month: "03", year: "2027" })] });
        const { timeline } = cashTimeline(plan, [], plan.funding);
        expect(timeline[2].inflow).toBeCloseTo(10000, 6);
        expect(timeline[2].outflow).toBeCloseTo(300, 6);
    });

    test("planned money has no fee yet; an empty cell is none", () => {
        expect(fundingFee(loan("planned", { month: "03", year: "2027" }), START)).toBeNull();
        expect(fundingFee(loan("received", undefined, ""), START)).toBeNull();
    });

});
