/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { figureOn, legalFigure } from "../legal/LegalFigures.ts";
import type { Source } from "../Sources.ts";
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

const LIVES = ["alone", "partner", "family", "shared"] as const;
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

/** The day the budget's figures are read on: today, when it goes to a lender, or the plan's first month where that is later. */
export function survivalDay(planStart: { month: string; year: string }, today = new Date().toISOString().slice(0, 10)): string {
    const month = Number(planStart.month);
    const year = Number(planStart.year);
    const start = month >= 1 && month <= 12 && year > 0 ? year + "-" + String(month).padStart(2, "0") + "-01" : "";
    return start > today ? start : today;
}

/* THE LEAST TO LIVE ON, BY COUNTRY (owner, 2026-12-14 14:12 UTC+2: "should work for all the countries"): the UK's Universal Credit amounts; Ireland's, Australia's
   and New Zealand's jobseeker payment and child amounts (`living-least`, `child-least`); the United States' IRS National Standards by household size; Canada
   none (no one national figure). Each turned into a month from the unit it is published in. */
const MONTHS_OF: Record<string, number> = { "per month": 1, "per week": 52 / 12, "per fortnight": 26 / 12 };
const pennies = (value: number) => Math.round(value * 100) / 100;

function monthlyFigure(id: string, country: string, date: Date | string): Record<string, number> {
    const figure = legalFigure(id, country);
    const value = figureOn<Record<string, number>>(id, country, date)?.value;
    const factor = figure ? MONTHS_OF[figure.unit] ?? 1 : 1;
    return value ? Object.fromEntries(Object.entries(value).map(([key, amount]) => [key, amount * factor])) : {};
}

/** The IRS National Standards for a household of `persons` (each after four adds `extra`). */
function usHousehold(persons: number, date: Date | string): number {
    const table = monthlyFigure("living-least", "US", date);
    return persons <= 4 ? table[String(persons)] ?? 0 : (table["4"] ?? 0) + (persons - 4) * (table.extra ?? 0);
}

const adultsOf = (budget: SurvivalBudgetValue) => budget.lives === "partner" ? 2 : 1;

/** The least for living expenses: one person or a couple, from the country's figure; nothing with family or in a shared home, or where the country has none. */
export function everydayLeast(budget: SurvivalBudgetValue, date: Date | string, country = "GB"): number {
    if (budget.lives !== "alone" && budget.lives !== "partner") {
        return 0;
    }
    if (country === "GB") {
        const allowance = figureOn<Record<string, number>>("uc-standard-allowance", "GB", date)?.value;
        return allowance?.[budget.lives === "partner" ? "couple-25" : "single-25"] ?? 0;
    }
    if (country === "US") {
        return pennies(usHousehold(adultsOf(budget), date));
    }
    // (A couple: the row's own couple rate, or the personal rate with the increase for a qualified adult, Ireland's as its page gives them.)
    const rates = monthlyFigure("living-least", country, date);
    return pennies(budget.lives === "partner" ? rates.couple ?? (rates.adultIncrease !== undefined ? (rates.single ?? 0) + rates.adultIncrease : 0) : rates.single ?? 0);
}

/** The name of the country's least to live on, for the "i" ("Universal Credit standard allowance"); "" where it has none. */
export function leastName(country: string): string {
    return country === "GB" ? legalFigure("uc-standard-allowance", "GB")?.label ?? "" : legalFigure("living-least", country)?.label ?? "";
}

/** The official page of the country's least to live on, for the "i"'s reference (Interface 9 s8 item 5); undefined where it has none. */
export function leastSource(country: string): Source | undefined {
    return (country === "GB" ? legalFigure("uc-standard-allowance", "GB") : legalFigure("living-least", country))?.source;
}

const CHILD_KINDS: readonly DependantKind[] = ["child", "young", "disabledChild"];

/** Each kind of dependant counted, how many, and the least its row counts. Adults who rely on the owner have no figure anywhere. */
export function dependantRows(budget: SurvivalBudgetValue, date: Date | string, country = "GB"): { kind: DependantKind; count: number; least: number }[] {
    if (!budget.dependantsOn) {
        return [];
    }
    const counted = DEPENDANT_KINDS
        .map(kind => ({ kind, count: budget.dependants.filter(row => row.type === kind).reduce((sum, row) => sum + Math.max(0, Math.round(amount(row.amount))), 0) }))
        .filter(entry => entry.count > 0);
    const children = counted.filter(entry => CHILD_KINDS.includes(entry.kind));
    const childCount = children.reduce((sum, entry) => sum + entry.count, 0);
    // (Each child kind's share of a household-wide amount (the US), the last taking what is left so the rows add up to it.)
    const shared = (total: number) => {
        let left = pennies(total);
        return new Map(children.map((entry, at) => {
            const share = at === children.length - 1 ? left : pennies(total * entry.count / childCount);
            left = pennies(left - share);
            return [entry.kind, share];
        }));
    };
    let leastOf: (kind: DependantKind, count: number) => number = () => 0;
    if (country === "GB") {
        const child = figureOn<Record<string, number>>("uc-child-amounts", "GB", date)?.value ?? {};
        const rate = (kind: DependantKind) => kind === "disabledChild" ? (child.child ?? 0) + (child["disabled-child-lower"] ?? 0) : child.child ?? 0;
        leastOf = (kind, count) => pennies(count * rate(kind));
    } else if (country === "US") {
        const shares = shared(usHousehold(adultsOf(budget) + childCount, date) - usHousehold(adultsOf(budget), date));
        leastOf = (kind) => shares.get(kind) ?? 0;
    } else if (country === "NZ") {
        // (The first child the first child's amount, each next child the next amount, in the list's order.)
        const rates = monthlyFigure("child-least", "NZ", date);
        let seen = 0;
        const totals = new Map(children.map(entry => {
            const first = seen === 0 ? 1 : 0;
            seen += entry.count;
            return [entry.kind, pennies(first * (rates.child ?? 0) + (entry.count - first) * (rates["child-next"] ?? 0))];
        }));
        leastOf = (kind) => totals.get(kind) ?? 0;
    } else {
        const rates = monthlyFigure("child-least", country, date);
        leastOf = (kind, count) => pennies(count * ((kind === "young" ? rates.young : rates.child) ?? 0));
    }
    return counted.map(entry => ({ ...entry, least: CHILD_KINDS.includes(entry.kind) ? leastOf(entry.kind, entry.count) : 0 }));
}

interface SurvivalResult {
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

export function survivalResult(budget: SurvivalBudgetValue, date: Date | string, country = "GB"): SurvivalResult {
    const everyday = Math.max(amount(budget.everyday), everydayLeast(budget, date, country));
    const dependants = dependantRows(budget, date, country).reduce((sum, row) => sum + Math.max(amount(budget.dependantCosts[row.kind]), row.least), 0);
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
