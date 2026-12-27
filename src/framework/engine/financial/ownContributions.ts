import { figureOn, legalFigure } from "../legal/LegalFigures.ts";
import type { Source } from "../Sources.ts";
import { parseDecimal } from "./Amounts.ts";

/*
    THE OWNERS' OWN CONTRIBUTIONS (Questions 19 s4.30; plan "Staff cards", PR 4 S7): where the owners take drawings (a sole trader, a partnership, an LLC), each
    one pays their own social contributions on their share of the profit, personally. They are not a cost of the business, so the profit and loss leaves them
    out; the forecast shows them in a table of their own, so the drawings can be planned to cover them.

    - Great Britain: Class 4 National Insurance, 6% of the profit between the Lower and Upper Profits Limits and 2% above (Class 2 is treated as paid).
    - United States: self-employment tax, on 92.35% of the net earnings once that comes to $400: Social Security at both halves (12.4%) up to the wage base, and
      Medicare at both halves (2.9%) on all of it; the rates and the base are the employer-tax row's.
    - Canada: both halves of CPP above the basic exemption up to the YMPE, and of CPP2 up to the YAMPE, from the employer-tax row. Quebec's QPP is the
      province's: both halves of the QPP and QPP2, from Quebec's own row (the law by place proposal P2).
    - Ireland, Australia and New Zealand: none here.

    Worked out on each plan year's profit, as the forecast's income tax is: accrued month by month on the year's profit so far, so the months of a year add up to
    the year's contributions, and nothing on a loss.
*/

interface Founder { id: string; name: string; ownership: string }

interface OwnContributions {
    /** "Class 4 National Insurance". */
    label: string;
    /** One row an owner: their contributions, month by month. */
    owners: { id: string; name: string; values: number[] }[];
    source: Source;
}

type Rates = Record<string, number>;

function ratesOn(id: string, country: string, day: string): Rates | null {
    return figureOn<Rates>(id, country, day)?.value ?? ((legalFigure(id, country)?.values[0]?.value as Rates | undefined) ?? null);
}

/** A year's contributions on a profit share, by country; null where the app holds none. */
function yearly(country: string, place: string, day: string): ((profit: number) => number) | null {
    if (country === "GB") {
        const rates = ratesOn("self-employed-contributions", "GB", day);
        return rates ? profit => (Math.max(0, Math.min(profit, rates.upper) - rates.lower) * rates.main + Math.max(0, profit - rates.upper) * rates.additional) / 100 : null;
    }
    if (country === "US") {
        const own = ratesOn("self-employed-contributions", "US", day);
        const employer = ratesOn("employer-tax", "US", day);
        return own && employer ? profit => {
            const earnings = Math.max(0, profit) * own.share / 100;
            return earnings < own.least ? 0 : (Math.min(earnings, employer.base) * employer.socialSecurity * 2 + earnings * employer.medicare * 2) / 100;
        } : null;
    }
    if (country === "CA" && place !== "QC") {
        const rates = ratesOn("employer-tax", "CA", day);
        return rates ? profit => (Math.max(0, Math.min(profit, rates.ympe) - rates.exemption) * rates.cpp * 2 + Math.max(0, Math.min(profit, rates.yampe) - rates.ympe) * rates.cpp2 * 2) / 100 : null;
    }
    if (country === "CA" && place === "QC") {
        const rates = ratesOn("employer-tax", "CA-QC", day);
        return rates ? profit => (Math.max(0, Math.min(profit, rates.mpe) - rates.exemption) * rates.qpp * 2 + Math.max(0, Math.min(profit, rates.ampe) - rates.mpe) * rates.qpp2 * 2) / 100 : null;
    }
    return null;
}

/** Each owner's share of the profit (0 to 1): their Ownership, else equal shares. */
export function profitShares(founders: readonly Founder[]): Record<string, number> {
    const typed = founders.map(founder => Math.max(0, parseDecimal(founder.ownership.replace("%", "")) ?? 0));
    const total = typed.reduce((sum, share) => sum + share, 0);
    return Object.fromEntries(founders.map((founder, at) => [founder.id, total > 0 ? typed[at] / total : 1 / founders.length]));
}

/**
 * The owners' own contributions on the profit before tax, month by month (plan months from `start`), or null where the country holds none or no owner is named.
 */
export function ownContributions(country: string, place: string, founders: readonly Founder[], profit: readonly number[], start: { month: string; year: string }): OwnContributions | null {
    const figureId = country === "GB" || country === "US" ? "self-employed-contributions" : "employer-tax";
    const figure = legalFigure(figureId, country === "CA" && place === "QC" ? "CA-QC" : country);
    if (!figure || founders.length === 0 || yearly(country, place, start.year + "-" + String(start.month).padStart(2, "0") + "-15") === null) {
        return null;
    }
    const shares = profitShares(founders);
    const owners = founders.map(founder => ({ id: founder.id, name: founder.name.trim() || "Owner", values: profit.map(() => 0) }));
    for (let from = 0; from < profit.length; from += 12) {
        const first = Number(start.year) * 12 + Number(start.month) - 1 + from;
        const day = Math.floor(first / 12) + "-" + String(first % 12 + 1).padStart(2, "0") + "-15";
        const due = yearly(country, place, day)!;
        owners.forEach(owner => {
            let toDate = 0;
            let accrued = 0;
            for (let index = from; index < Math.min(from + 12, profit.length); index++) {
                toDate += profit[index] * shares[owner.id];
                // (Rounded as a running total, so a year's months add up to its contributions to the penny.)
                const owed = Math.round(due(toDate) * 100);
                owner.values[index] = (owed - accrued) / 100;
                accrued = owed;
            }
        });
    }
    const label = country === "GB" ? "Class 4 National Insurance" : country === "US" ? "Self-employment tax" : place === "QC" ? "QPP contributions, both halves" : "CPP contributions, both halves";
    return { label, owners, source: figure.source };
}
