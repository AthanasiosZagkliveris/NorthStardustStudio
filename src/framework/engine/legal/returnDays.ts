/**
 * THE DAYS THE RETURNS ARE DUE (the bookkeeping proposal, change 4; Research 25 F36; Questions 10 s11): the next day each return falls due, worked out from the
 * figures register (LegalFigures.ts) and the Organisation's own dates: the Year End for a company's accounts and returns (yearEnd.ts), the country's tax year
 * for an individual's return, the VAT card's Start date for the VAT or GST periods. One function for every reader: the duty card's box and its Type "i"
 * (useRegistrationCards.tsx) and Key dates (KeyDates.ts).
 *
 * The months are counted as the law counts them (periodEndIso, Companies Act 2006 s443). A return the register holds no day for (a US sales tax, set by each
 * state; an Australian or New Zealand company with a year end the law does not expect) has none: the card shows no day rather than a guess.
 */
import { periodEndIso } from "../BusinessStage.ts";
import type { Source } from "../Sources.ts";
import { figureOn, legalFigure } from "./LegalFigures.ts";
import { COMPANY_FORM } from "./LegalFacts.ts";

/** What a return is, for its due day. */
export type ReturnKind = "vat" | "accounts" | "company-tax-return" | "company-tax-paid" | "company-return" | "partnership-return" | "individual-return";

/** The next due day of one return. */
export interface ReturnDue {
    kind: ReturnKind;
    /** The day it is due (ISO). */
    date: string;
    /** The last day of the period it covers (ISO). */
    periodEnd: string;
    /** The rule behind the day, in words: "9 months after the year end". */
    rule: string;
    /** The register's row the day is read from, for its label and the day it was checked. */
    figure: { id: string; country: string };
    source: Source;
}

/** What the days read: the Organisation's country and legal form, its founders, its first Year End and registration, and its VAT card. */
export interface ReturnFacts {
    country: string;
    legalForm: string;
    /** How many founders the Legal Entity names (a US LLC with several members files as a partnership). */
    founders: number;
    /** The Organisation's Registration Date (ISO, or ""). */
    registered: string;
    /** The company's first Year End (yearEndOf), or "". */
    yearEnd: string;
    /** The VAT or GST card: registered, from its Start date (ISO, or ""). */
    vat: { registered: boolean; start: string };
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (year: number, month: number, day: number) => year + "-" + pad(month) + "-" + pad(day);

function addDays(date: string, days: number): string {
    const day = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10)) + days));
    return iso(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate());
}

/** A given day of the month some months after a date (the 23rd of the ninth month). */
function dayOfMonthAfter(date: string, months: number, day: number): string {
    const total = Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1 + months;
    return iso(Math.floor(total / 12), (total % 12) + 1, day);
}

/** The first day on a "MM-DD" after a date. */
function nextOn(date: string, monthDay: string): string {
    const year = Number(date.slice(0, 4));
    const same = year + "-" + monthDay;
    return same > date ? same : (year + 1) + "-" + monthDay;
}

/** The first of a run of periods whose due day is today or later; `periodEnd(n)` gives the nth period's end, `due` its day (null: none). */
function firstAhead(today: string, periodEnd: (n: number) => string, due: (end: string, n: number) => string | null): { date: string; periodEnd: string } | null {
    for (let n = 0; n < 400; n++) {
        const end = periodEnd(n);
        const date = due(end, n);
        if (date && date >= today) {
            return { date, periodEnd: end };
        }
    }
    return null;
}

const monthWords = (months: number) => months + (months === 1 ? " month" : " months");
const ordinal = (day: number) => day + (day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayMonth = (monthDay: string) => Number(monthDay.slice(3, 5)) + " " + MONTHS[Number(monthDay.slice(0, 2)) - 1];

/** Whether the legal form files as a company (an LLP, LLC and LTC file through their members). */
function filesAsCompany(form: string): boolean {
    return COMPANY_FORM.test(form) && !/\((?:LLP|LLC|LTC)\)/.test(form);
}

/** Whether the return of a US business is a partnership's: a partnership, or an LLC with several members. */
function usPartnership(facts: ReturnFacts): boolean {
    return facts.country === "US" && (/Partnership/.test(facts.legalForm) || (/\(LLC\)/.test(facts.legalForm) && facts.founders > 1));
}

function source(id: string, country: string): Source {
    return legalFigure(id, country)!.source;
}

/** The year ends of a company, the first one and each year after it. */
const yearEnds = (first: string) => (n: number) => n === 0 ? first : periodEndIso(first, 12 * n);

/** The next due day of the VAT or GST return, from the VAT card's Start date; null where the register holds no day for the country (US sales tax) or the facts are missing. */
function vatDue(facts: ReturnFacts, today: string): ReturnDue | null {
    const { country } = facts;
    const start = facts.vat.start;
    if (!facts.vat.registered || !ISO.test(start)) {
        return null;
    }
    const figure = figureOn<Record<string, unknown>>("vat-return-days", country, today)?.value;
    if (!figure) {
        return null;
    }
    const make = (found: { date: string; periodEnd: string } | null, rule: string): ReturnDue | null => found ? { kind: "vat", ...found, rule, figure: { id: "vat-return-days", country }, source: source("vat-return-days", country) } : null;
    // (Periods of some months from the Start date's month, each ending on a month's last day, as every VAT and GST period does.)
    const fromStart = (months: number) => (n: number) => addDays(dayOfMonthAfter(start, months * (n + 1), 1), -1);
    switch (country) {
        case "GB": {
            const { periodMonths, dueMonths, dueDays } = figure as { periodMonths: number; dueMonths: number; dueDays: number };
            return make(firstAhead(today, fromStart(periodMonths), end => addDays(periodEndIso(end, dueMonths), dueDays)),
                monthWords(dueMonths) + " and " + dueDays + " days after each " + periodMonths + "-month period, counted from the VAT registration's Start date");
        }
        case "IE": {
            // (Revenue's periods are fixed: January and February, March and April, and so on.)
            const { periodMonths, dueDay, onlineDay } = figure as { periodMonths: number; dueDay: number; onlineDay: number };
            const first = iso(Number(start.slice(0, 4)), 1, 1);
            const periods = (n: number) => addDays(dayOfMonthAfter(first, periodMonths * (n + 1), 1), -1);
            return make(firstAhead(today, periods, end => end >= start ? dayOfMonthAfter(end, 1, dueDay) : null),
                "the " + ordinal(dueDay) + " of the month after each " + periodMonths + "-month period, the " + ordinal(onlineDay) + " when filed on ROS");
        }
        case "NZ": {
            const { periodMonths, dueDay, moved } = figure as { periodMonths: number; dueDay: number; moved: Record<string, string> };
            return make(firstAhead(today, fromStart(periodMonths), end => moved[end.slice(5)] ? nextOn(end, moved[end.slice(5)]) : dayOfMonthAfter(end, 1, dueDay)),
                "the " + ordinal(dueDay) + " of the month after each " + periodMonths + "-month period (the period to 31 March on 7 May, to 30 November on 15 January)");
        }
        case "AU": {
            const { quarters } = figure as { quarters: Record<string, string> };
            const quarterEnd = (n: number) => {
                // (The quarters end in March, June, September and December.)
                const startQuarter = Math.floor((Number(start.slice(5, 7)) - 1) / 3);
                const total = Number(start.slice(0, 4)) * 4 + startQuarter + n;
                const year = Math.floor(total / 4);
                const month = (total % 4) * 3 + 3;
                return addDays(iso(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1), -1);
            };
            return make(firstAhead(today, quarterEnd, end => nextOn(end, quarters[end.slice(5, 7)]!)), "the ATO's day for each quarter: 28 October, 28 February, 28 April and 28 July");
        }
        case "CA": {
            // (An annual filer, as a business with taxable supplies up to the register's line is assigned.)
            const { annualMonths, selfDue } = figure as { annualMonths: number; selfDue: string };
            if (filesAsCompany(facts.legalForm)) {
                if (!ISO.test(facts.yearEnd)) {
                    return null;
                }
                return make(firstAhead(today, yearEnds(facts.yearEnd), end => end >= start ? periodEndIso(end, annualMonths) : null), monthWords(annualMonths) + " after the year end, for an annual filer");
            }
            const calendar = (n: number) => (Number(start.slice(0, 4)) + n) + "-12-31";
            return make(firstAhead(today, calendar, end => nextOn(end, selfDue)), dayMonth(selfDue) + " after the calendar year, for an annual filer");
        }
        default:
            return null;
    }
}

/** The next due day of a company's or a member's year-end return. */
function yearEndDue(kind: Exclude<ReturnKind, "vat">, facts: ReturnFacts, today: string): ReturnDue | null {
    const { country } = facts;
    const company = filesAsCompany(facts.legalForm);
    const ends = ISO.test(facts.yearEnd) ? yearEnds(facts.yearEnd) : null;
    const due = (id: string, figureCountry: string, found: { date: string; periodEnd: string } | null, rule: string): ReturnDue | null =>
        found ? { kind, ...found, rule, figure: { id, country: figureCountry }, source: source(id, figureCountry) } : null;
    if (kind === "individual-return") {
        if (company || usPartnership(facts)) {
            return null;
        }
        const figure = figureOn<{ taxYearEnd: string; due: string }>("individual-return-day", country, today)?.value;
        if (!figure) {
            return null;
        }
        const first = Number(today.slice(0, 4)) - 2;
        return due("individual-return-day", country, firstAhead(today, n => (first + n) + "-" + figure.taxYearEnd, end => nextOn(end, figure.due)),
            dayMonth(figure.due) + " after the tax year that ends on " + dayMonth(figure.taxYearEnd));
    }
    if (kind === "partnership-return") {
        const figure = usPartnership(facts) ? figureOn<{ months: number; day: number }>("partnership-return-day", "US", today)?.value : undefined;
        if (!figure) {
            return null;
        }
        const first = Number(today.slice(0, 4)) - 2;
        return due("partnership-return-day", "US", firstAhead(today, n => (first + n) + "-12-31", end => dayOfMonthAfter(end, figure.months, figure.day)),
            "the " + ordinal(figure.day) + " day of the " + ordinal(figure.months) + " month after the tax year, a calendar year");
    }
    if (!company || !ends) {
        return null;
    }
    if (country === "GB" && (kind === "accounts" || kind === "company-tax-return" || kind === "company-tax-paid")) {
        if (kind === "accounts") {
            const { months, firstMonths } = figureOn<{ months: number; firstMonths: number }>("accounts-deadline", "GB", today)!.value;
            // (First accounts over 12 months: 21 months from incorporation, or 3 months after the year end where that is later; Companies House.)
            const longFirst = ISO.test(facts.registered) && periodEndIso(facts.registered, 12) < facts.yearEnd;
            const accountsDue = (end: string, n: number) => {
                if (n === 0 && longFirst) {
                    const fromStart = periodEndIso(facts.registered, firstMonths);
                    const fromEnd = periodEndIso(end, 3);
                    return fromStart > fromEnd ? fromStart : fromEnd;
                }
                return periodEndIso(end, months);
            };
            return due("accounts-deadline", "GB", firstAhead(today, ends, accountsDue), monthWords(months) + " after the year end (the first accounts " + firstMonths + " months after registering)");
        }
        const { returnMonths, payMonths, payDays } = figureOn<{ returnMonths: number; payMonths: number; payDays: number }>("company-tax-deadlines", "GB", today)!.value;
        return kind === "company-tax-return"
            ? due("company-tax-deadlines", "GB", firstAhead(today, ends, end => periodEndIso(end, returnMonths)), monthWords(returnMonths) + " after the year end")
            : due("company-tax-deadlines", "GB", firstAhead(today, ends, end => addDays(periodEndIso(end, payMonths), payDays)), monthWords(payMonths) + " and " + payDays + " day after the year end");
    }
    if (kind !== "company-return") {
        return null;
    }
    const sCorporation = country === "US" && /S Corporation/.test(facts.legalForm);
    const id = sCorporation ? "s-corporation-return-day" : "company-return-day";
    const figure = figureOn<{ months?: number; day?: number; yearEnd?: string; due?: string }>(id, country, today)?.value;
    if (!figure) {
        return null;
    }
    if (figure.yearEnd && figure.due) {
        // (A fixed day after the year end the law expects: Australia's 30 June, New Zealand's 31 March. Another year end has its own day, not held here.)
        const expected = figure.yearEnd;
        const dueOn = figure.due;
        return facts.yearEnd.slice(5) === expected
            ? due(id, country, firstAhead(today, ends, end => nextOn(end, dueOn)), dayMonth(dueOn) + " after a year end on " + dayMonth(expected))
            : null;
    }
    const months = figure.months ?? 0;
    return figure.day
        ? due(id, country, firstAhead(today, ends, end => dayOfMonthAfter(end, months, figure.day!)), "the " + ordinal(figure.day) + " day of the " + ordinal(months) + " month after the year end")
        : due(id, country, firstAhead(today, ends, end => periodEndIso(end, months)), monthWords(months) + " after the year end");
}

/** The next due day of a return, from today (ISO); null where the register holds none for this business or its dates are missing. */
export function nextReturnDue(kind: ReturnKind, facts: ReturnFacts, today: string): ReturnDue | null {
    return kind === "vat" ? vatDue(facts, today) : yearEndDue(kind, facts, today);
}

/** The return a duty card stands for, by the rule that made it (Questions 10); "" for a card with no due day of its own. */
export function returnKindOfRule(rule: string): Exclude<ReturnKind, "vat" | "company-tax-paid"> | "" {
    switch (rule) {
        case "GB3": return "accounts";
        case "GB6": return "company-tax-return";
        case "IE6": case "US11": case "CA5": case "AU5": case "NZ5": return "company-return";
        case "US12": return "partnership-return";
        case "GB21": case "IE7": case "US13": case "CA6": case "AU6": case "NZ6": return "individual-return";
        default: return "";
    }
}
