import { describe, expect, it } from "vitest";

import { cashSummary, chartTicks, labelledMonths } from "./FinancialChart.tsx";

describe("the one chart part (Design 2 s14, One chart part for every money chart)", () => {

    it("puts gridlines at round amounts inside the range, zero among them", () => {
        expect(chartTicks(-4200, 12000)).toEqual([0, 5000, 10000]);
        expect(chartTicks(-6000, 12000)).toEqual([-5000, 0, 5000, 10000]);
        expect(chartTicks(0, 1)).toEqual([0, 1]);
    });

    it("labels a month each quarter, each half year past 36 months, and always the last", () => {
        expect(labelledMonths(12)).toEqual([0, 3, 6, 11]);
        expect(labelledMonths(48)).toEqual([0, 6, 12, 18, 24, 30, 36, 47]);
    });

    it("says where cash is lowest and the months it marks, in order", () => {
        const month = (n: number, balance: number) => ({ month: n, label: "M" + n, inflow: 0, outflow: 0, loanRepayment: 0, balance });
        const format = (amount: number) => (amount < 0 ? "-£" : "£") + Math.abs(amount);
        expect(cashSummary([month(1, 100), month(2, -50), month(3, 20)], format, [{ month: 3, label: "Break even", tone: "good" }, { month: 2, label: "Funds run out", tone: "risk" }]))
            .toBe("Cash is lowest in M2, at -£50. Funds run out in M2. Break even in M3.");
        expect(cashSummary([], format)).toBe("No months to show yet.");
    });

});
