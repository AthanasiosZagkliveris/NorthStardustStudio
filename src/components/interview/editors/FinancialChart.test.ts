import { describe, expect, it } from "vitest";

import { breakEvenSeries, cashSummary, chartTicks, labelledMonths, profitSummary } from "./FinancialChart.tsx";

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

    it("takes the break-even from the Profit & Loss: revenue against the costs, the first month revenue covers them", () => {
        const table = { rows: [{ label: "Revenue", values: [0, 500, 1200, 1500] }, { label: "Operating profit", values: [-800, -500, 100, 400] }] };
        expect(breakEvenSeries(table)).toEqual({ revenue: [0, 500, 1200, 1500], costs: [800, 1000, 1100, 1100], month: 3 });
        expect(breakEvenSeries({ rows: [{ label: "Revenue", values: [0, 100] }, { label: "Operating profit", values: [-50, -20] }] }).month).toBeNull();
    });

    it("says the deepest loss and the month the profit holds from", () => {
        const format = (amount: number) => (amount < 0 ? "-£" : "£") + Math.abs(amount);
        expect(profitSummary(["A", "B", "C", "D"], [-800, -500, 100, 400], format)).toBe("The deepest loss is -£800 in A. In profit every month from C.");
        expect(profitSummary(["A", "B"], [10, 20], format)).toBe("Every month is in profit.");
        expect(profitSummary(["A", "B"], [10, -20], format)).toBe("The deepest loss is -£20 in B. The plan ends in a loss.");
    });

});
