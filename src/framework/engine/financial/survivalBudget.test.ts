import { describe, expect, it } from "vitest";
import { asSurvivalBudget, createSurvivalBudget, dependantRows, everydayLeast, survivalResult } from "./survivalBudget.ts";

const day = "2026-12-14";
const budget = (patch: object) => ({ ...createSurvivalBudget(), ...patch });

describe("the survival budget", () => {

    it("starts living expenses at the Universal Credit standard allowance, one person or a couple, none with family or in a shared home", () => {
        expect(everydayLeast(budget({ lives: "alone" }), day)).toBe(424.9);
        expect(everydayLeast(budget({ lives: "partner" }), day)).toBe(666.97);
        expect(everydayLeast(budget({ lives: "family" }), day)).toBe(0);
        expect(everydayLeast(budget({ lives: "shared" }), day)).toBe(0);
    });

    it("makes one row for each kind of dependant counted, at the government's amount for that many", () => {
        const rows = dependantRows(budget({ dependantsOn: true, dependants: [{ id: "a", type: "child", amount: "2" }, { id: "b", type: "disabledChild", amount: "1" }, { id: "c", type: "adult", amount: "1" }] }), day);
        expect(rows).toEqual([
            { kind: "child", count: 2, least: 607.88 },
            { kind: "disabledChild", count: 1, least: 468.73 },
            { kind: "adult", count: 1, least: 0 }
        ]);
        expect(dependantRows(budget({ dependantsOn: false, dependants: [{ id: "a", type: "child", amount: "2" }] }), day)).toEqual([]);
    });

    it("counts the owner's half with a partner, adds the debts, takes away the income, never below 0", () => {
        const lumen = budget({ lives: "partner", rent: "950", dependantsOn: true, dependants: [{ id: "a", type: "child", amount: "2" }], incomeOn: true, income: [{ id: "i", type: "earnings", amount: "1200" }], debtsOn: true, debts: [{ id: "d", type: "card", owed: "2400", months: "27", month: "90" }] });
        expect(survivalResult(lumen, day)).toEqual({ living: 2224.85, share: 1112.43, half: true, debts: 90, income: 1200, minimumPay: 2.43, spare: 0 });
        expect(survivalResult({ ...lumen, income: [{ id: "i", type: "earnings", amount: "1500" }] }, day).spare).toBe(297.57);
    });

    it("never counts a row below its least: a lower typed amount counts as the least", () => {
        expect(survivalResult(budget({ lives: "alone", everyday: "300" }), day).living).toBe(424.9);
        expect(survivalResult(budget({ lives: "alone", everyday: "500" }), day).living).toBe(500);
    });

    it("reads a saved budget safely", () => {
        expect(asSurvivalBudget({ lives: "moon", dependants: "x", debts: [{ type: "card" }] })).toEqual({ ...createSurvivalBudget(), debts: [{ id: "debt-0", type: "card", owed: "", months: "", month: "" }] });
    });

});
