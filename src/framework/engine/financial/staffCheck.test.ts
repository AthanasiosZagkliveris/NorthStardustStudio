import { describe, expect, it } from "vitest";
import { staffCardIds, staffCheck, withoutStaff } from "./staffCheck.ts";
import type { CalculatedResult } from "./CalculatedLines.ts";
import type { CostLine } from "./FinancialModel.ts";
import type { CashMonth } from "./position.ts";

/* THE MONEY CHECK (Questions 19 s4.31): each Staff card's full cost a month against break even and the cash, with the Staff cards and without them. */

const line = (fields: Partial<CostLine>): CostLine => ({
    id: "x", name: "x", origin: "infrastructure", sourceLabel: "", group: "operating", behaviour: "fixed", offeringIds: [], offeringId: "",
    amountText: "", amount: 0, quantity: null, unitAmount: null, currency: "GBP", counted: true, frequency: "monthly", frequencyOther: "",
    sourceFrequency: "monthly", month: { month: "", year: "" }, fixedPart: null, variablePerUnit: null, asset: "", own: null, sourcePath: [],
    startDate: "", endDate: "", place: "infrastructure", ...fields
} as CostLine);

const start = { month: "1", year: "2027" };
// A Swansea plant nursery's grower from March, £2,400 a month, with £350 of overtime; the founder's own pay is no Staff card.
const LINES = [
    line({ id: "grower", name: "Grower", groupId: "delivery-team", amount: 2400, amountText: "2400", startDate: "2027-03-01", month: { month: "3", year: "2027" } }),
    line({ id: "grower:overtime", name: "Grower: overtime", amount: 350, amountText: "350", startDate: "2027-03-01", month: { month: "3", year: "2027" } }),
    line({ id: "salary-owner", name: "Owner", groupId: "delivery-team", amount: 1500, amountText: "1500" }),
    line({ id: "rent", name: "Glasshouse", groupId: "premises-utilities", amount: 900, amountText: "900" })
];
const calculated = { employerLines: [{ id: "grower:employer:ni", cardId: "grower", ruleId: "ni", name: "Grower: Employer's National Insurance", values: [0, 0, ...new Array(34).fill(337.5)] }] } as unknown as CalculatedResult;
const timeline = (balances: number[]): CashMonth[] => balances.map((balance, at) => ({ month: at + 1, label: "", inflow: 0, outflow: 0, loanRepayment: 0, balance }));

describe("staffCheck", () => {
    it("finds the Staff cards with their extra hours, never the founders' pay", () => {
        expect([...staffCardIds(LINES)]).toEqual(["grower"]);
        expect(withoutStaff(LINES).map(entry => entry.id)).toEqual(["salary-owner", "rent"]);
    });

    it("gives each card's full cost a month from its Start date", () => {
        const check = staffCheck(LINES, calculated, start, 12, { breakEvenMonth: 6, revenueTimeline: timeline(new Array(12).fill(1000)) }, { breakEvenMonth: 6 })!;
        expect(check.cards).toEqual([{ id: "grower", name: "Grower", pay: 2750, employer: 337.5, from: 3 }]);
        expect(check.short).toBe(false);
    });

    it("is short when the Staff cards move break even later, or the cash below zero once they are paid", () => {
        const balances = [500, 200, -100, 300, 400, 500, 600, 700, 800, 900, 1000, 1100];
        const later = staffCheck(LINES, calculated, start, 12, { breakEvenMonth: 9, revenueTimeline: timeline(new Array(12).fill(1000)) }, { breakEvenMonth: 6 })!;
        expect(later.short).toBe(true);
        const low = staffCheck(LINES, calculated, start, 12, { breakEvenMonth: 6, revenueTimeline: timeline(balances) }, { breakEvenMonth: 6 })!;
        expect(low.short).toBe(true);
        expect(low.lowest).toEqual({ month: 3, balance: -100 });
        const never = staffCheck(LINES, calculated, start, 12, { breakEvenMonth: null, revenueTimeline: timeline(new Array(12).fill(1000)) }, { breakEvenMonth: 11 })!;
        expect(never.short).toBe(true);
    });

    it("says nothing with no Staff card", () => {
        expect(staffCheck(withoutStaff(LINES), calculated, start, 12, { breakEvenMonth: 6, revenueTimeline: [] }, { breakEvenMonth: 6 })).toBeNull();
    });
});
