import { SOURCES, type Source } from "../Sources.ts";

/*
    THE FIGURES THE LAW SETS (Research 25, section 5; owner, 2026-12-14 08:03 UTC+2: "a kind of mechanism/tool. Identifying existing information in the app,
    that are stored by the current laws, and circumstances. That way, the app could update these information faster"): the one owner of every figure a law,
    a regulator or a published standard sets and that changes over time. Each row holds its values DATED BY THE DAY EACH STARTS (a value runs until the next
    one starts, as OpenFisca's parameters do), its source, the day the values were read from it and the rhythm of its review. Code never holds such a figure
    itself: it asks the register for the value in force on the day it works for (`figureOn`), so a forecast month after a published change uses the new value.

    Updating a figure: read its source again, add or correct the dated value, set `checked` to the day of reading, and merge; the installed app takes it with the
    next deploy ("A new version of Tiles is ready"). The app never fetches the sources itself. `figuresDue` lists the rows whose review day has passed (the
    nightly check, Research 25 s5.4).
*/

/** How often a row is read again: once a year on a fixed day (the publisher's cycle, "MM-DD"), or a number of months after its last check. */
type Review = { yearlyOn: string } | { months: number };

/**
 * One dated value: in force from `from` (YYYY-MM-DD) until the next value's `from`. The values are never removed once past: together they are the figure's
 * log (owner, 2026-12-14 08:39 UTC+2: "for these changes should keep a log and track"), so a forecast reads the value of each of its months.
 */
interface DatedValue<T> {
    from: string;
    value: T;
    /** The day the value was published, where known (YYYY-MM-DD): a later value can be known long before it starts. */
    published?: string;
    /** false where `from` is only a day the value was found in force (the source gives no start): the "i" then says "In force on", not "In force from". */
    startKnown?: false;
}

export interface LegalFigure<T = unknown> {
    /** The figure, the same in every country ("minimum-wage"). */
    id: string;
    /** The country (ISO code). */
    country: string;
    /** What the "i" calls it. */
    label: string;
    /** What one value is: "per hour", "per year", "one time", "edition". */
    unit: string;
    /** Oldest first. */
    values: readonly DatedValue<T>[];
    /** What the "i" adds, where the figure has a variant the register does not hold (a region's or a small employer's rate). */
    note?: string;
    source: Source;
    /** The day the values were last read from the source (YYYY-MM-DD). */
    checked: string;
    review: Review;
}

/**
 * A minimum wage's bands: the hourly rate from each age up (the key is the youngest age a band covers, "0" for every age), and, where the law has one, the
 * apprentice rate (GB) or the starting-out and training rate (NZ), applied only where the card says so.
 */
type WageBands = Record<string, number>;

/** Every US state's own minimum (the federal row "US" applies beside it, the higher wins: `minimumWageOn`). The US Department of Labor's table, updated 1 July
 *  2026: the rate in force that day (its start not held); the state's own rate where it has none or a lower one, the federal rate taking over. */
function usState(state: string, values: DatedValue<WageBands>[], note?: string): LegalFigure<WageBands> {
    return {
        id: "minimum-wage", country: "US-" + state, label: "State minimum wage", unit: "per hour", values, note,
        source: SOURCES.usStateMinimumWage, checked: "2026-12-14",
        // (Most states change on 1 January: read again once the table shows them.)
        review: { yearlyOn: "01-02" }
    };
}

/** A country's consumption-tax registration threshold (VAT, GST, GST/HST), in its currency. */
function threshold(country: string, values: DatedValue<Record<string, number>>[], source: Source, reviewOn: string): LegalFigure<Record<string, number>> {
    return { id: "consumption-tax-threshold", country, label: "Registration threshold", unit: "per 12 months", values, source, checked: "2026-12-14", review: { yearlyOn: reviewOn } };
}

/** A company registry's fees, as checked on 2026-11-19 (Questions 10, section 2). */
function companyFees(country: string, value: DatedValue<Record<string, number>>, source: Source, review: Review): LegalFigure<Record<string, number>> {
    return { id: "company-fees", country, label: "Company registry fees", unit: "one time, yearly", values: [value], source, checked: "2026-11-19", review };
}

/** A Canadian province's or territory's general minimum wage; its review day just before its usual announcement. */
function province(code: string, values: DatedValue<WageBands>[], source: Source, reviewOn: string): LegalFigure<WageBands> {
    return { id: "minimum-wage", country: "CA-" + code, label: "Provincial minimum wage", unit: "per hour", values, source, checked: "2026-12-14", review: { yearlyOn: reviewOn } };
}

export const LEGAL_FIGURES: readonly LegalFigure[] = [
    {
        id: "minimum-wage",
        country: "GB",
        label: "Minimum wage",
        unit: "per hour",
        // (21 and over: the National Living Wage; 18 to 20; under 18 (16 and 17, above school age). The rates from 1 April 2027 were published in October 2026.)
        values: [
            { from: "2024-04-01", value: { "21": 11.44, "18": 8.6, "16": 6.4, apprentice: 6.4 } },
            { from: "2025-04-01", value: { "21": 12.21, "18": 10, "16": 7.55, apprentice: 7.55 } },
            { from: "2026-04-01", value: { "21": 12.71, "18": 10.85, "16": 8, apprentice: 8 } },
            { from: "2027-04-01", value: { "21": 13.21, "18": 11.27, "16": 8.31, apprentice: 8.31 }, published: "2026-10-28" }
        ],
        source: SOURCES.ukMinimumWage,
        checked: "2026-12-14",
        // (Announced in the autumn Budget, in force each 1 April: read again each December.)
        review: { yearlyOn: "12-01" }
    },
    {
        id: "minimum-wage",
        country: "IE",
        label: "Minimum wage",
        unit: "per hour",
        // (20 and over the full rate; 19 at 90%, 18 at 80%, under 18 at 70% (the Low Pay Commission's report, s1), to the cent. €14.94 from 1 January 2027: the
        // Commission's recommendation of July 2026, set in Budget 2027.)
        values: [
            { from: "2025-01-01", value: { "20": 13.5, "19": 12.15, "18": 10.8, "0": 9.45 } },
            { from: "2026-01-01", value: { "20": 14.15, "19": 12.74, "18": 11.32, "0": 9.91 } },
            { from: "2027-01-01", value: { "20": 14.94, "19": 13.45, "18": 11.95, "0": 10.46 } }
        ],
        source: SOURCES.ieLowPayCommission2026,
        checked: "2026-12-14",
        // (Recommended each July, set in the October Budget, in force each 1 January.)
        review: { yearlyOn: "11-01" }
    },
    {
        id: "minimum-wage",
        country: "NZ",
        label: "Minimum wage",
        unit: "per hour",
        // (The adult rate from 16; the starting-out and training rate where the card says so. Not for those under 16.)
        values: [
            { from: "2025-04-01", value: { "16": 23.5, "starting-out": 18.8 } },
            { from: "2026-04-01", value: { "16": 23.95, "starting-out": 19.16 } }
        ],
        source: SOURCES.nzMinimumWage,
        checked: "2026-12-14",
        // (Set by order each year, in force each 1 April, announced early in the year.)
        review: { yearlyOn: "02-01" }
    },
    {
        id: "minimum-wage",
        country: "AU",
        label: "National Minimum Wage",
        unit: "per hour",
        // (The adult rate. Junior, apprentice and award rates are the award's: the "i" says so.)
        values: [
            { from: "2025-07-01", value: { "0": 24.95 } },
            { from: "2026-07-01", value: { "0": 26.44 } }
        ],
        source: SOURCES.auAnnualWageReview2026,
        checked: "2026-12-14",
        // (The Fair Work Commission's annual wage review, decided in June, in force each 1 July.)
        review: { yearlyOn: "06-15" }
    },
    {
        id: "minimum-wage",
        country: "CA",
        label: "Federal minimum wage",
        unit: "per hour",
        // (For the federally regulated sectors (banks, telecoms, transport between provinces); a province's own rate applies to everyone else (a later row).
        // Raised each 1 April by the previous year's average Consumer Price Index.)
        values: [
            { from: "2025-04-01", value: { "0": 17.75 } },
            { from: "2026-04-01", value: { "0": 18.15 } }
        ],
        source: SOURCES.caFederalMinimumWage,
        checked: "2026-12-14",
        review: { yearlyOn: "03-01" }
    },
    // THE CONSUMPTION-TAX REGISTRATION THRESHOLD, over 12 months (Questions 10, section 2: LegalSuggestions reads it). "0" the one threshold; Ireland's
    // "services" (and mixed) and "goods". Reviewed yearly, after each country's budget.
    threshold("GB", [{ from: "2024-04-01", value: { "0": 90000 } }], SOURCES.ukRegisterForVat, "12-01"),
    threshold("IE", [{ from: "2025-01-01", value: { services: 42500, goods: 85000 } }], SOURCES.ieBudget2025Summary, "11-01"),
    threshold("CA", [{ from: "1991-01-01", value: { "0": 30000 } }], SOURCES.caGstHstRegistrants, "05-01"),
    threshold("AU", [{ from: "2007-07-01", value: { "0": 75000 } }], SOURCES.auGstRegistration, "06-01"),
    threshold("NZ", [{ from: "2009-04-01", value: { "0": 60000 } }], SOURCES.nzGstRegistration, "06-01"),
    // THE UNIVERSAL CREDIT STANDARD ALLOWANCE, a month (the floor of a founder's Personal Survival Budget, Questions 20 s13; Start Up Loans): a single person under
    // 25 or 25 and over, a couple both under 25 or either 25 and over. Uprated each April with the first assessment period from 6 April.
    {
        id: "uc-standard-allowance",
        country: "GB",
        label: "Universal Credit standard allowance",
        unit: "per month",
        values: [{ from: "2026-04-06", value: { "single-under-25": 338.58, "single-25": 424.9, "couple-under-25": 528.34, "couple-25": 666.97 } }],
        source: SOURCES.ukUniversalCreditAmounts,
        checked: "2026-12-14",
        // (Announced with the autumn Budget: read again each December.)
        review: { yearlyOn: "12-01" }
    },
    // THE COMPANY REGISTRY'S FEES (Questions 10, section 2, GB1/GB2, CA1/CA2, AU1/AU2, NZ1/NZ2: LegalStarts reads them): forming the company, and its yearly
    // filing (the confirmation statement, the annual return or review). Ireland's wait for their official pages (Questions 10, section 5).
    companyFees("GB", { from: "2026-11-19", startKnown: false, value: { formation: 100, annual: 50 } }, SOURCES.ukCompaniesHouseFees, { months: 12 }),
    companyFees("CA", { from: "2026-11-19", startKnown: false, value: { formation: 200, annual: 12 } }, SOURCES.caCorporationsCanadaFees, { months: 12 }),
    companyFees("AU", { from: "2026-07-01", value: { formation: 636, annual: 342 } }, SOURCES.auBusinessChangesJuly2026, { yearlyOn: "06-15" }),
    companyFees("NZ", { from: "2026-11-19", startKnown: false, value: { formation: 136.55, annual: 57.2 } }, SOURCES.nzCompaniesOfficeFees, { months: 12 }),
    // THE CANADIAN PROVINCES AND TERRITORIES (each from its own government's page, read 2026-12-14): a province's rate applies to every employer but the
    // federally regulated ones, which pay the federal rate above (`minimumWageOn`). Values held from the first one confirmed on the page.
    province("AB", [{ from: "2018-10-01", value: { "0": 15 } }], SOURCES.albertaMinimumWage, "10-01"),
    province("BC", [{ from: "2025-06-01", value: { "0": 17.85 } }, { from: "2026-06-01", value: { "0": 18.25 } }], SOURCES.bcMinimumWage, "04-01"),
    province("MB", [{ from: "2026-10-01", value: { "0": 16.4 } }], SOURCES.mbMinimumWage, "08-01"),
    province("NB", [{ from: "2025-04-01", value: { "0": 15.65 } }, { from: "2026-04-01", value: { "0": 15.9 } }], SOURCES.nbMinimumWage, "02-15"),
    province("NL", [{ from: "2025-04-01", value: { "0": 16 } }, { from: "2026-04-01", value: { "0": 16.35 } }], SOURCES.nlMinimumWage, "02-15"),
    province("NS", [{ from: "2026-04-01", value: { "0": 16.75 } }, { from: "2026-10-01", value: { "0": 17 } }], SOURCES.nsMinimumWage, "02-01"),
    province("NT", [{ from: "2026-09-01", value: { "0": 17.2 } }], SOURCES.ntMinimumWage, "07-01"),
    province("NU", [{ from: "2025-09-01", value: { "0": 19.75 } }, { from: "2026-09-01", value: { "0": 20.17 } }], SOURCES.nuMinimumWage, "07-31"),
    province("ON", [{ from: "2025-10-01", value: { "0": 17.6 } }, { from: "2026-10-01", value: { "0": 17.95 } }], SOURCES.onMinimumWage, "04-01"),
    province("PE", [{ from: "2026-10-01", value: { "0": 17.3 } }, { from: "2027-04-01", value: { "0": 17.6 } }], SOURCES.peMinimumWage, "01-01"),
    province("QC", [{ from: "2026-05-01", value: { "0": 16.6 } }], SOURCES.qcMinimumWage, "02-01"),
    province("SK", [{ from: "2026-10-01", value: { "0": 15.7 } }], SOURCES.skMinimumWage, "07-01"),
    province("YT", [{ from: "2026-04-01", value: { "0": 18.51 } }], SOURCES.ytMinimumWage, "02-01"),
    {
        id: "minimum-wage",
        country: "US",
        label: "Federal minimum wage",
        unit: "per hour",
        values: [{ from: "2009-07-24", value: { "0": 7.25 } }],
        source: SOURCES.usStateMinimumWage,
        checked: "2026-12-14",
        review: { yearlyOn: "01-02" }
    },
    usState("AK", [{ from: "2026-07-01", startKnown: false, value: { "0": 14 } }]),
    usState("AZ", [{ from: "2026-07-01", startKnown: false, value: { "0": 15.15 } }]),
    usState("AR", [{ from: "2026-07-01", startKnown: false, value: { "0": 11 } }]),
    usState("CA", [{ from: "2026-07-01", startKnown: false, value: { "0": 16.9 } }]),
    usState("CO", [{ from: "2026-07-01", startKnown: false, value: { "0": 15.16 } }]),
    usState("CT", [{ from: "2026-07-01", startKnown: false, value: { "0": 16.94 } }]),
    usState("DE", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("DC", [{ from: "2026-07-01", startKnown: false, value: { "0": 18.4 } }]),
    usState("FL", [{ from: "2026-07-01", startKnown: false, value: { "0": 14 } }]),
    usState("GA", [{ from: "2026-07-01", startKnown: false, value: { "0": 5.15 } }], "the federal $7.25 applies to employers under the federal law"),
    usState("HI", [{ from: "2026-07-01", startKnown: false, value: { "0": 16 } }]),
    usState("ID", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("IL", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("IN", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("IA", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("KS", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("KY", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("ME", [{ from: "2026-07-01", startKnown: false, value: { "0": 15.1 } }]),
    usState("MD", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("MA", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("MI", [{ from: "2026-07-01", startKnown: false, value: { "0": 13.73 } }, { from: "2027-01-01", value: { "0": 15 } }], "$15.00 from 1 January 2027"),
    usState("MN", [{ from: "2026-07-01", startKnown: false, value: { "0": 11.41 } }]),
    usState("MO", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("MT", [{ from: "2026-07-01", startKnown: false, value: { "0": 10.85 } }], "$4.00 for businesses outside the federal law with sales of $110,000 or less"),
    usState("NE", [{ from: "2026-07-01", startKnown: false, value: { "0": 15 } }]),
    usState("NV", [{ from: "2026-07-01", startKnown: false, value: { "0": 12 } }]),
    usState("NH", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("NJ", [{ from: "2026-07-01", startKnown: false, value: { "0": 15.92 } }], "$15.23 for employers of fewer than 6 and seasonal work"),
    usState("NM", [{ from: "2026-07-01", startKnown: false, value: { "0": 12 } }]),
    usState("NY", [{ from: "2026-07-01", startKnown: false, value: { "0": 16 } }], "$17.00 in New York City, Nassau, Suffolk and Westchester"),
    usState("NC", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("ND", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("OH", [{ from: "2026-07-01", startKnown: false, value: { "0": 11 } }], "$7.25 for employers with gross receipts under $405,000"),
    usState("OK", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }], "$2.00 for employers with fewer than 10 full-time employees and sales of $100,000 or less"),
    usState("OR", [{ from: "2026-07-01", startKnown: false, value: { "0": 15.55 } }], "$16.80 in the Portland metro area, $14.55 in non-urban counties"),
    usState("PA", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("RI", [{ from: "2026-07-01", startKnown: false, value: { "0": 16 } }]),
    usState("SD", [{ from: "2026-07-01", startKnown: false, value: { "0": 11.85 } }]),
    usState("TX", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("UT", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("VT", [{ from: "2026-07-01", startKnown: false, value: { "0": 14.42 } }]),
    usState("VA", [{ from: "2026-07-01", startKnown: false, value: { "0": 12.77 } }]),
    usState("WA", [{ from: "2026-07-01", startKnown: false, value: { "0": 17.13 } }]),
    usState("WV", [{ from: "2026-07-01", startKnown: false, value: { "0": 8.75 } }]),
    usState("WI", [{ from: "2026-07-01", startKnown: false, value: { "0": 7.25 } }]),
    usState("WY", [{ from: "2026-07-01", startKnown: false, value: { "0": 5.15 } }], "the federal $7.25 applies to employers under the federal law"),
];

/** A day as YYYY-MM-DD (a Date by its own calendar day, as the forecast's months are). */
function dayOf(date: Date | string): string {
    if (typeof date === "string") {
        return date.slice(0, 10);
    }
    const two = (n: number) => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate());
}

/** The register's row for a figure in a country; undefined where the app holds none. */
export function legalFigure(id: string, country: string): LegalFigure | undefined {
    return LEGAL_FIGURES.find(figure => figure.id === id && figure.country === country);
}

/** The value in force on a day, with the day it started and the day the next starts (null when none is known yet); null before the first value or where there is no row. */
export function figureOn<T = unknown>(id: string, country: string, date: Date | string): { value: T; from: string; until: string | null } | null {
    const figure = legalFigure(id, country);
    const day = dayOf(date);
    if (!figure) {
        return null;
    }
    const index = figure.values.filter(entry => entry.from <= day).length - 1;
    if (index < 0) {
        return null;
    }
    return { value: figure.values[index].value as T, from: figure.values[index].from, until: figure.values[index + 1]?.from ?? null };
}

/** How many past changes the expected rise is the average of (Research 25 s5.7). */
const TREND_CHANGES = 3;

/** A number, or each band of a value by bands, as numbers; null where the value is not a figure (an edition's name). */
function bandsOf(value: unknown): Record<string, number> | null {
    if (typeof value === "number") {
        return { "": value };
    }
    if (value && typeof value === "object" && Object.values(value).every(entry => typeof entry === "number")) {
        return value as Record<string, number>;
    }
    return null;
}

/**
 * THE VALUE EXPECTED ON A DAY (Research 25 s5.7): the published value while one is in force; after the last published value has run a year, the expected
 * value -- each later year (on the same day of the year as the last change) grows by the average yearly rise of the last three published changes, band by
 * band, to two decimals. `expected` says which it is; the "i" and the Review say "expected" beside a projected value. null where `figureOn` is null or the
 * figure is not a number (an edition is never projected).
 */
export function figureExpectedOn<T = unknown>(id: string, country: string, date: Date | string): { value: T; from: string; expected: boolean } | null {
    const inForce = figureOn<T>(id, country, date);
    const figure = legalFigure(id, country);
    if (!inForce || !figure || inForce.until !== null) {
        return inForce && { value: inForce.value, from: inForce.from, expected: false };
    }
    const day = dayOf(date);
    const [year, month, dayOfMonth] = inForce.from.split("-").map(Number);
    let years = 0;
    while (dayOf(new Date(year + years + 1, month - 1, dayOfMonth)) <= day) {
        years++;
    }
    const last = bandsOf(inForce.value);
    const recent = figure.values.slice(-(TREND_CHANGES + 1)).map(entry => bandsOf(entry.value));
    if (years === 0 || !last || recent.length < 2 || recent.some(entry => entry === null)) {
        return { value: inForce.value, from: inForce.from, expected: false };
    }
    const projected: Record<string, number> = {};
    for (const band of Object.keys(last)) {
        const rises = recent.slice(1).map((entry, index) => entry![band] / recent[index]![band]);
        const rise = rises.reduce((sum, ratio) => sum + ratio, 0) / rises.length;
        projected[band] = Math.round(last[band] * rise ** years * 100) / 100;
    }
    return {
        value: (typeof inForce.value === "number" ? projected[""] : projected) as T,
        from: dayOf(new Date(year + years, month - 1, dayOfMonth)),
        expected: true
    };
}

/**
 * The hourly minimum wage that applies on a day to someone of an age, as expected on that day (`figureExpectedOn`): the band for the age (the highest
 * youngest-age at or below it); in the UK the apprentice rate for an apprentice under 19, or 19 or over in the first year (gov.uk); in the US the higher of the
 * federal rate and the state's (`region`, e.g. "CA"); in Canada the province's (`region`, e.g. "ON"), else the federal rate. null where the register holds no rate for the country (or the age is under every band).
 */
export function minimumWageOn(country: string, date: Date | string, age: number, options: { apprentice?: { firstYear: boolean }; region?: string } = {}): number | null {
    const bandsIn = (key: string) => figureExpectedOn<WageBands>("minimum-wage", key, date)?.value;
    const forAge = (bands: WageBands | undefined) => {
        if (!bands) {
            return null;
        }
        if (options.apprentice && bands.apprentice !== undefined && (age < 19 || options.apprentice.firstYear)) {
            return bands.apprentice;
        }
        const from = Object.keys(bands).filter(key => /^\d+$/.test(key)).map(Number).filter(youngest => youngest <= age);
        return from.length ? bands[String(Math.max(...from))] : null;
    };
    const national = forAge(bandsIn(country));
    const regional = options.region ? forAge(bandsIn(country + "-" + options.region)) : null;
    // (In Canada the province's rate replaces the federal one, which covers only the federally regulated sectors; in the US the higher of the two applies.)
    if (country === "CA" && regional !== null) {
        return regional;
    }
    return national === null ? regional : regional === null ? national : Math.max(national, regional);
}

/** A day as the app shows it: "1 Apr 2026". */
function shownDay(day: string): string {
    return new Date(day + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * WHAT THE "i" SAYS OF A FIGURE (Research 25 s5.3): one sentence after the help text, beside the Source link -- when the value in force started, the next value
 * where one is published (or, after the last published one, that the value is expected and on what basis), and when it was checked. `shown` writes one value as
 * the place shows it ("£12.71"). Empty where the register holds no value on that day.
 *   "In force from 1 Apr 2026; £13.21 from 1 Apr 2027. Checked 14 Dec 2026."
 *   "Expected from 1 Apr 2028, the average of the last 3 rises. Checked 14 Dec 2026."
 */
export function figureNote<T>(id: string, country: string, date: Date | string, shown: (value: T) => string): string {
    const figure = legalFigure(id, country);
    const inForce = figureOn<T>(id, country, date);
    const expected = figureExpectedOn<T>(id, country, date);
    if (!figure || !inForce || !expected) {
        return "";
    }
    const checked = " Checked " + shownDay(figure.checked) + ".";
    if (expected.expected) {
        return "Expected from " + shownDay(expected.from) + ", the average of the last " + Math.min(TREND_CHANGES, figure.values.length - 1) + " rises." + checked;
    }
    const start = figure.values.find(entry => entry.from === inForce.from)?.startKnown === false ? "In force on " + shownDay(figure.checked) : "In force from " + shownDay(inForce.from);
    const next = inForce.until ? figure.values.find(entry => entry.from === inForce.until) : undefined;
    return start + (next ? "; " + shown(next.value as T) + " from " + shownDay(next.from) : "") + "." + checked;
}

/** The day a row is next due for review: the first review day after its last check. */
export function nextReview(figure: LegalFigure): string {
    const [year, month, day] = figure.checked.split("-").map(Number);
    if ("months" in figure.review) {
        return dayOf(new Date(year, month - 1 + figure.review.months, day));
    }
    const sameYear = year + "-" + figure.review.yearlyOn;
    return sameYear > figure.checked ? sameYear : (year + 1) + "-" + figure.review.yearlyOn;
}

/** The rows whose review day has come (on or before `today`), soonest first. */
export function figuresDue(today: Date | string, figures: readonly LegalFigure[] = LEGAL_FIGURES): LegalFigure[] {
    const day = dayOf(today);
    return figures.filter(figure => nextReview(figure) <= day).sort((a, b) => nextReview(a).localeCompare(nextReview(b)));
}
