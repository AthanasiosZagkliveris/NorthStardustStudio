/**
 * THE YEAR END (the bookkeeping proposal, change 3; owner, 2026-12-31 21:27 UTC+2, "cool, so do like this": the Year End on the Organisation card, companies
 * only, filled with the law's default; Specifications, the Legal Entity, "The Year End").
 *
 * A company's first year end: the day its first accounts and company tax return run to, and the due days count from (duty cards, Key dates). Where the law
 * sets it, it is filled in: a UK company's first accounting reference date, New Zealand's balance date and Australia's standard income year. Ireland, the US
 * and Canada leave the company to choose, so the founder types it. A sole trader or partnership is not asked: it uses its country's tax year.
 */
import { COMPANY_FORM } from "./LegalFacts.ts";
import { SOURCES, type Source } from "../Sources.ts";

/** Whether the Year End is asked: a company (an LLC or LTC files through its members, as a sole trader or partnership does). */
export function yearEndApplies(legalForm: string): boolean {
    return COMPANY_FORM.test(legalForm) && !/\((?:LLC|LTC)\)/.test(legalForm);
}

const iso = (year: number, month: number, day: number) => year + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0");
const lastDay = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** The first day on a fixed month and day after a date (31 March, 30 June). */
function nextOn(date: string, month: number, day: number): string {
    const year = Number(date.slice(0, 4));
    const same = iso(year, month, day);
    return same > date ? same : iso(year + 1, month, day);
}

/**
 * The law's first year end for a company registered on `registered`, with the page that says it; null where the company chooses (IE, US, CA) or the day is not
 * known yet. GB: the last day of the month in which the anniversary of incorporation falls (Companies House). NZ: 31 March, the balance date an IRD number
 * starts with (Inland Revenue). AU: 30 June, the standard income year (ATO).
 */
export function lawsYearEnd(country: string, registered: string): { date: string; source: Source } | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(registered)) {
        return null;
    }
    const year = Number(registered.slice(0, 4));
    const month = Number(registered.slice(5, 7));
    switch (country) {
        case "GB": return { date: iso(year + 1, month, lastDay(year + 1, month)), source: SOURCES.ukFirstAccountingReferenceDate };
        case "NZ": return { date: nextOn(registered, 3, 31), source: SOURCES.nzBalanceDates };
        case "AU": return { date: nextOn(registered, 6, 30), source: SOURCES.auSubstitutedAccountingPeriod };
        default: return null;
    }
}

/** The company's first year end: the one typed, else the law's; "" where neither is known or the legal form is not asked. */
export function yearEndOf(entity: { organisation: { country: string; legalForm: string }; formation: { date: string; yearEnd: string } }): string {
    if (!yearEndApplies(entity.organisation.legalForm)) {
        return "";
    }
    return entity.formation.yearEnd.trim() || (lawsYearEnd(entity.organisation.country, entity.formation.date)?.date ?? "");
}
