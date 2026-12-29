/* Part of FinancialModel.ts (FinancialModel.ts re-exports every part). */

import { type SourceId } from "../Sources.ts";
import { FUNDING_SCHEMES, type SchemeFacts } from "./fundingSchemeList.ts";
import { monthIndexOf } from "./CalculatedLines.ts";
import { type CostLine } from "./costs.ts";
import { fundingType, periodMonths, type PeriodFrequency } from "./lists.ts";
import { figureOn } from "../legal/LegalFigures.ts";
import { BUSINESS_PEOPLE_GROUP_IDS } from "../answers/AnswerBusinessCapability.ts";
import { type StrategyMonthValue } from "../answers/AnswerUtils.ts";

/*
    FUNDING YOU CAN APPLY FOR (owner, 2026-12-15 08:25 UTC+2: "create a filter on what funding the app user is able to apply for, according the information,
    or what he has to change to be able to apply"; Questions 20 s27). Each country's national schemes for new businesses, each rule read from the scheme's
    own official page (Sources.ts, checked 2026-12-15), checked against what the founder has already answered:

    - the organisation's country and legal form (Legal Entity), the opening date (how long it has traded at the plan's first month),
    - the people it pays (the founders and the staff on the pay lines, at their most), and the first year's revenue.

    A rule the answers break says what to change ("Not yet"). What the app does not hold (age, residence, credit, gross assets) is named as a check, never
    guessed. A scheme that has closed, or whose rules are not published, is left out: Australia's Industry Growth Program closed on 11 December 2026,
    and New Zealand's training fund pays for courses, not the plan. Amounts are shown, never matched against the gap: a founder can use several.
*/

export type { SchemeFacts };

type SchemeStanding = "open" | "not-yet";

interface SchemeResult {
    id: string;
    name: string;
    gives: string;
    standing: SchemeStanding;
    /** The rules the answers break: each what to change. */
    changes: string[];
    /** What the app cannot tell: each what to make sure of. */
    checks: string[];
    /** Every rule, as the scheme says it. */
    rules: string[];
    source: SourceId;
}

/** The schemes of the organisation's country, each open or not yet, with what to change and what to check. */
export function fundingYouCanApplyFor(facts: SchemeFacts): SchemeResult[] {
    return FUNDING_SCHEMES.filter(scheme => scheme.country === facts.country).map(scheme => {
        const changes = scheme.rules.filter(rule => rule.met(facts) === false).map(rule => rule.change);
        const checks = scheme.rules.filter(rule => rule.met(facts) === null).map(rule => rule.change);
        return {
            id: scheme.id,
            name: scheme.name,
            gives: scheme.gives,
            standing: changes.length > 0 ? "not-yet" : "open",
            changes,
            checks,
            rules: scheme.rules.map(rule => rule.rule),
            source: scheme.source
        };
    });
}

/** Whole months from the opening date (ISO) to the plan's first month; 0 when it opens on or after it, or is not set. */
export function tradingMonthsAt(openingDate: string, planStart: StrategyMonthValue): number {
    return Math.max(0, -(monthIndexOf(openingDate.trim(), planStart) ?? 0));
}

/** The people the business pays at most: each founder, and the staff on the team pay lines (their quantity). */
export function paidPeople(founders: number, lines: readonly CostLine[]): number {
    const staff = lines
        .filter(line => line.counted && line.place !== undefined && (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(line.groupId ?? "") && line.frequency === "monthly")
        .reduce((sum, line) => sum + Math.max(1, line.quantity ?? 1), 0);
    return founders + staff;
}

/*
    A LOAN CARD'S CONDITIONS (owner, 2026-12-28 21:51 UTC+2: "check conditions for the loan (do they provide a fixed, relative to something, or what?). Also make
    sure the requirements are filled, and also the funding cards would present them"; Questions 20 s27.1). A loan card named after one of the country's schemes
    ("Start Up Loan", "SBA Microloan") is held against the scheme's own terms: each of the card's Loan Terms the scheme sets says whether it fits, or what to
    check where the scheme leaves it to the lender. Who may borrow stays in Funding You Can Apply For: each fact has one owner.
*/

type ConditionStanding = "met" | "check" | "not-met";

interface LoanCondition {
    label: string;
    text: string;
    standing: ConditionStanding;
}

interface LoanConditions {
    scheme: string;
    conditions: LoanCondition[];
    send: readonly string[];
    source: SourceId;
}

const simple = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/s\b/g, "").trim();

/** The country's scheme a card is named after, where it has loan terms. */
export function loanSchemeOf(name: string, country: string) {
    const card = " " + simple(name) + " ";
    return FUNDING_SCHEMES.find(scheme => scheme.loan && scheme.country === country && card.includes(" " + simple(scheme.name) + " "));
}

const ordinalOf = (month: { month: string; year: string }) =>
    /^\d+$/.test(month.year) && /^\d+$/.test(month.month) ? Number(month.year) * 12 + Number(month.month) - 1 : null;

const percentText = (value: number) => (Math.round(value * 100) / 100).toString() + "%";

/** A loan card's conditions under its scheme's terms; null where the card is not a loan or names no scheme of its country. */
export function loanConditions(
    source: { name: string; type: string; amount: string; fees: string; loan: { rate: string; interestType: string; start: { month: string; year: string }; repaymentStart: { month: string; year: string }; frequency: string; payments: string; method: string } },
    country: string,
    money: (amount: number) => string
): LoanConditions | null {
    const scheme = loanSchemeOf(source.name, country);
    const terms = scheme?.loan;
    if (!scheme || !terms || fundingType(source.type)?.nature !== "debt") {
        return null;
    }
    const number = (text: string) => {
        const cleaned = text.replace(/[^0-9.-]/g, "");
        return cleaned === "" || Number.isNaN(Number(cleaned)) ? null : Number(cleaned);
    };
    const conditions: LoanCondition[] = [];
    const amount = number(source.amount);
    const range = (terms.least ? money(terms.least) + " to " : "Up to ") + money(terms.most) + (terms.perPerson ? " a person" : "");
    conditions.push(amount === null
        ? { label: "Amount", text: range, standing: "check" }
        : { label: "Amount", text: range, standing: amount <= terms.most && amount >= (terms.least ?? 0) ? "met" : "not-met" });

    if (terms.months) {
        const payments = number(source.loan.payments);
        const months = payments === null ? null : payments * periodMonths((source.loan.frequency || "monthly") as PeriodFrequency);
        const most = terms.months.most;
        const text = (terms.months.least ? terms.months.least / 12 + " to " : "Up to ") + most / 12 + " years of repayments";
        conditions.push({ label: "Term", text, standing: months === null ? "check" : months <= most && months >= (terms.months.least ?? 0) ? "met" : "not-met" });
    }

    const typed = number(source.loan.rate);
    const rate = terms.rate;
    if ("figure" in rate) {
        const start = source.loan.start;
        const day = ordinalOf(start) === null ? new Date().toISOString().slice(0, 10) : start.year + "-" + start.month + "-01";
        const held = figureOn<number>(rate.figure, country, day);
        conditions.push(held === null
            ? { label: "Rate", text: "Fixed by the scheme", standing: "check" }
            : { label: "Rate", text: percentText(held.value) + " fixed for the loan's life, the rate on the day it is applied for", standing: typed === held.value && source.loan.interestType === "fixed" ? "met" : "not-met" });
    } else if ("low" in rate) {
        conditions.push({ label: "Rate", text: "Each lender sets it, " + percentText(rate.low) + " to " + percentText(rate.high), standing: typed !== null && typed >= rate.low && typed <= rate.high ? "met" : "check" });
    } else if ("tied" in rate) {
        conditions.push({ label: "Rate", text: "Variable, " + rate.tied + ": type today's rate", standing: source.loan.interestType === "fixed" ? "not-met" : "check" });
    } else {
        conditions.push({ label: "Rate", text: "Set in the offer: type the offer's rate", standing: "check" });
    }

    if (terms.interestOnlyMonths) {
        const drawn = ordinalOf(source.loan.start);
        const first = ordinalOf(source.loan.repaymentStart);
        const gap = drawn === null || first === null ? null : first - drawn - 1;
        conditions.push({ label: "Interest only", text: "The first " + terms.interestOnlyMonths + " months", standing: gap === null ? "check" : gap >= terms.interestOnlyMonths ? "met" : "not-met" });
    }
    if (terms.method) {
        conditions.push({ label: "Repayment", text: "The same principal each month, with its interest", standing: source.loan.method === terms.method ? "met" : "not-met" });
    }
    if (terms.fees) {
        const fee = number(source.fees) ?? 0;
        if (terms.fees === "none") {
            conditions.push({ label: "Fees", text: "None", standing: fee > 0.005 ? "not-met" : "met" });
        } else {
            const due = amount === null ? null : Math.round(amount * terms.fees.percent) / 100;
            conditions.push({ label: "Fees", text: percentText(terms.fees.percent) + " of the loan" + (due === null ? "" : ", " + money(due)), standing: due !== null && Math.abs(fee - due) < 0.5 ? "met" : "not-met" });
        }
    }
    return { scheme: scheme.name, conditions, send: terms.send, source: terms.source };
}
