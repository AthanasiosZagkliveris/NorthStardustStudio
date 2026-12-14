/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { figureOn } from "../legal/LegalFigures.ts";
import { parseAmount } from "./Amounts.ts";

/*
    THE SURVIVAL BUDGET (owner, 2026-12-14, the preview rounds 09:13 to 13:39 UTC+2; Questions 20 s18): the least each owner needs from the business a month
    to live on, as Start Up Loans' Personal Survival Budget asks it. UK only: a lender asks for it by name there alone (13:26 UTC+2). One per owner.

    - Lives: alone or with a partner, the household's costs, and with a partner the owner's half counts; with parents, family or in a shared home, the owner's
      own share only.
    - Dependants: each kind with how many.
    - Income: the owner's own money coming in a month (a partner's earnings are not counted: the half is).
    - Living Costs: fixed rows, nothing else (13:35 UTC+2): Rent or mortgage; Living expenses, at least the Universal Credit standard allowance (alone or
      with a partner); and one row for each kind of dependant counted, at least Universal Credit's amount for that many. A row never counts below its least.
    - Debts: each with what remains, the months left and the repayment a month.
    - Minimum pay = the living costs (or the owner's half) + the debt repayments - the income, never below 0.
*/

export const LIVES = ["alone", "partner", "family", "shared"] as const;
export type Lives = typeof LIVES[number];
export const DEPENDANT_KINDS = ["child", "young", "disabledChild", "cared", "adult"] as const;
export type DependantKind = typeof DEPENDANT_KINDS[number];

export interface SurvivalRow { id: string; type: string; amount: string }
export interface SurvivalDebt { id: string; type: string; owed: string; months: string; month: string }

export interface SurvivalBudgetValue {
    lives: Lives | "";
    dependantsOn: boolean;
    dependants: SurvivalRow[];
    incomeOn: boolean;
    income: SurvivalRow[];
    rent: string;
    /** Living expenses as typed; "" until changed (it shows its least). */
    everyday: string;
    /** A dependant row's amount as typed, by kind; "" shows its least. */
    dependantCosts: Partial<Record<DependantKind, string>>;
    debtsOn: boolean;
    debts: SurvivalDebt[];
    notes: string;
}

export function createSurvivalBudget(): SurvivalBudgetValue {
    return { lives: "", dependantsOn: false, dependants: [], incomeOn: false, income: [], rent: "", everyday: "", dependantCosts: {}, debtsOn: false, debts: [], notes: "" };
}

const text = (value: unknown) => typeof value === "string" ? value : "";
const rows = (value: unknown): SurvivalRow[] => Array.isArray(value)
    ? value.filter(entry => entry && typeof entry === "object").map((entry, at) => ({ id: text(entry.id) || "row-" + at, type: text(entry.type), amount: text(entry.amount) }))
    : [];

/** A saved budget, read safely: anything missing or of the wrong shape is empty. */
export function asSurvivalBudget(value: unknown): SurvivalBudgetValue {
    const source = value && typeof value === "object" ? value as Record<string, unknown> : {};
    const costs = source.dependantCosts && typeof source.dependantCosts === "object" ? source.dependantCosts as Record<string, unknown> : {};
    return {
        lives: (LIVES as readonly string[]).includes(text(source.lives)) ? text(source.lives) as Lives : "",
        dependantsOn: source.dependantsOn === true,
        dependants: rows(source.dependants),
        incomeOn: source.incomeOn === true,
        income: rows(source.income),
        rent: text(source.rent),
        everyday: text(source.everyday),
        dependantCosts: Object.fromEntries(DEPENDANT_KINDS.filter(kind => typeof costs[kind] === "string").map(kind => [kind, costs[kind] as string])),
        debtsOn: source.debtsOn === true,
        debts: Array.isArray(source.debts)
            ? source.debts.filter(entry => entry && typeof entry === "object").map((entry, at) => ({ id: text(entry.id) || "debt-" + at, type: text(entry.type), owed: text(entry.owed), months: text(entry.months), month: text(entry.month) }))
            : [],
        notes: text(source.notes)
    };
}

const amount = (value: string | undefined) => parseAmount(value ?? "") ?? 0;

/** The least for living expenses: Universal Credit's standard allowance for one person or a couple aged 25 or over; nothing with family or in a shared home. */
export function everydayLeast(budget: SurvivalBudgetValue, date: Date | string): number {
    if (budget.lives !== "alone" && budget.lives !== "partner") {
        return 0;
    }
    const allowance = figureOn<Record<string, number>>("uc-standard-allowance", "GB", date)?.value;
    return allowance?.[budget.lives === "partner" ? "couple-25" : "single-25"] ?? 0;
}

/** Each kind of dependant counted, how many, and the least its row counts. A disabled child: the child amount and the lower addition. Adults: no figure. */
export function dependantRows(budget: SurvivalBudgetValue, date: Date | string): { kind: DependantKind; count: number; least: number }[] {
    if (!budget.dependantsOn) {
        return [];
    }
    const child = figureOn<Record<string, number>>("uc-child-amounts", "GB", date)?.value ?? {};
    const rate: Record<DependantKind, number> = {
        child: child.child ?? 0,
        young: child.child ?? 0,
        disabledChild: (child.child ?? 0) + (child["disabled-child-lower"] ?? 0),
        cared: 0,
        adult: 0
    };
    return DEPENDANT_KINDS
        .map(kind => ({ kind, count: budget.dependants.filter(row => row.type === kind).reduce((sum, row) => sum + Math.max(0, Math.round(amount(row.amount))), 0) }))
        .filter(entry => entry.count > 0)
        .map(entry => ({ ...entry, least: Math.round(entry.count * rate[entry.kind] * 100) / 100 }));
}

export interface SurvivalResult {
    /** The household's living costs a month, each row at least its least. */
    living: number;
    /** With a partner, the owner's half; else the living costs. */
    share: number;
    half: boolean;
    debts: number;
    income: number;
    /** What the owner needs from the business a month: never below 0. */
    minimumPay: number;
    /** What the income leaves over, where it covers everything. */
    spare: number;
}

export function survivalResult(budget: SurvivalBudgetValue, date: Date | string): SurvivalResult {
    const everyday = Math.max(amount(budget.everyday), everydayLeast(budget, date));
    const dependants = dependantRows(budget, date).reduce((sum, row) => sum + Math.max(amount(budget.dependantCosts[row.kind]), row.least), 0);
    const living = amount(budget.rent) + everyday + dependants;
    const half = budget.lives === "partner";
    // (Each figure to the penny before the next step uses it, so the lines shown add up to the result shown.)
    const round = (value: number) => Math.round(value * 100) / 100;
    const share = round(half ? living / 2 : living);
    const debts = round(budget.debtsOn ? budget.debts.reduce((sum, debt) => sum + amount(debt.month), 0) : 0);
    const income = round(budget.incomeOn ? budget.income.reduce((sum, row) => sum + amount(row.amount), 0) : 0);
    const balance = round(share + debts - income);
    return { living: round(living), share, half, debts, income, minimumPay: Math.max(0, balance), spare: Math.max(0, -balance) };
}
