import { SOURCES, type Source } from "../Sources.ts";
import { FIGURES_CHECKED } from "./figuresChecked.ts";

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
    /** An official estimate of a later value, not yet set in law (the Low Pay Commission's "central estimate"): never in force (`figureOn` skips it), used
     *  by `figureExpectedOn` for its year ahead of the law's formula and the trend (Research 25 s5.7, level 3). */
    estimate?: { source: Source };
}

/**
 * A yearly rise the law itself sets by a formula (Research 25 s5.7, level 2): on each anniversary of the last value, the value grows by the price rise of the
 * calendar year before, rounded up to `roundUpTo`, never falling. Until the prices are published, `forecast` holds the official inflation forecast for each
 * year (per cent), from `forecastSource`; a year the forecast does not reach falls back to the trend.
 */
interface Indexation {
    roundUpTo: number;
    forecast: Readonly<Record<string, number>>;
    law: Source;
    forecastSource: Source;
    /** What the "i" says the rise is: "the law's yearly rise by consumer prices, with the Bank of Canada's forecast". */
    basis: string;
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
    /** Parts of the value an official page of their own shows, not `source` (the US youth wage, on Fact Sheet #32): the nightly refresh reads those keys there. */
    alsoFrom?: { keys: readonly string[]; source: Source };
    /** Where the law sets the yearly rise by a formula. */
    indexation?: Indexation;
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

/** A country's standard consumption-tax rate (VAT, GST), in %. */
function taxRate(country: string, values: DatedValue<number>[], source: Source, reviewOn: string): LegalFigure<number> {
    return { id: "consumption-tax-rate", country, label: "Standard rate", unit: "%", values, source, checked: "2026-12-14", review: { yearlyOn: reviewOn } };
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

/**
 * The activity-code edition a country's Organisations are registered with, which the app's list follows (src/data/classifications). Never projected: a
 * newer edition is a note until the registry moves, then a new dated value and a new list. Read again every 6 months (Research 25 L1 to L5; owner,
 * 2026-12-14: "Maybe the activities code or names change too!").
 */
function edition(country: string, value: DatedValue<string>, note: string, source: Source, checked: string): LegalFigure<string> {
    return { id: "activity-codes", country, label: "Activity codes", unit: "edition", values: [value], note, source, checked, review: { months: 6 } };
}

/** The week and day past which an hour is overtime, and what it is paid (the register's `overtime-week`). */
interface OvertimeRule { hours: number; times: number; dayHours?: number; doubleHours?: number; ofMinimum?: boolean; dayUnder?: number; leastStaff?: number }

/**
 * A figure the law sets that the app reads in one sentence or date, found in force on the day it was read (2026-12-27). Its start is not known, so it is held
 * from 2000 (`startKnown: false`): a plan's earlier months read it too, and the "i" says "In force on" the day it was read.
 */
function figure<T>(id: string, country: string, label: string, unit: string, value: T, source: Source, review: Review, note?: string): LegalFigure<T> {
    return { id, country, label, unit, values: [{ from: "2000-01-01", startKnown: false, value }], note, source, checked: "2026-12-27", review };
}

/** The rows as written; `LEGAL_FIGURES` adds the day each was last read again by the refresh (figuresChecked.ts). */
const ROWS: readonly LegalFigure[] = [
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
        // (For the federally regulated sectors (banks, telecoms, transport between provinces); a province's own rate applies to everyone else (a later row).)
        values: [
            { from: "2025-04-01", value: { "0": 17.75 } },
            { from: "2026-04-01", value: { "0": 18.15 } }
        ],
        source: SOURCES.caFederalMinimumWage,
        // (Canada Labour Code s178.1: each 1 April, by the ratio of the previous calendar year's average Consumer Price Index to the year before's, rounded up
        // to the nearest $0.05, never lower. The Bank of Canada's October 2026 projection: CPI inflation 2.9% in 2026, 3.1% in 2027, 2.2% in 2028.)
        indexation: {
            roundUpTo: 0.05,
            forecast: { "2026": 2.9, "2027": 3.1, "2028": 2.2 },
            law: SOURCES.caLabourCodeMinimumWage,
            forecastSource: SOURCES.bankOfCanadaMprOctober2026,
            basis: "the law's yearly rise by consumer prices, with the Bank of Canada's forecast"
        },
        checked: "2026-12-14",
        // (The Bank of Canada's projection changes each quarter (January, April, July, October); the new rate is announced before 1 April.)
        review: { months: 3 }
    },
    // THE CONSUMPTION-TAX REGISTRATION THRESHOLD, over 12 months (Questions 10, section 2: LegalSuggestions reads it). "0" the one threshold; Ireland's
    // "services" (and mixed) and "goods". Reviewed yearly, after each country's budget.
    threshold("GB", [{ from: "2024-04-01", value: { "0": 90000 } }], SOURCES.ukRegisterForVat, "12-01"),
    threshold("IE", [{ from: "2025-01-01", value: { services: 42500, goods: 85000 } }], SOURCES.ieBudget2025Summary, "11-01"),
    threshold("CA", [{ from: "1991-01-01", value: { "0": 30000 } }], SOURCES.caGstHstRegistrants, "05-01"),
    threshold("AU", [{ from: "2007-07-01", value: { "0": 75000 } }], SOURCES.auGstRegistration, "06-01"),
    threshold("NZ", [{ from: "2009-04-01", value: { "0": 60000 } }], SOURCES.nzGstRegistration, "06-01"),
    // THE CONSUMPTION TAX'S STANDARD RATE, in % (a marketplace's fee carries it where the marketplace charges it and the business is not registered:
    // ChannelFeeData's `feeTax`, owner 2026-12-14 10:27 UTC+2). Canada's is the 5% GST: the HST provinces' higher rate is not held. Reviewed yearly, after each budget.
    taxRate("GB", [{ from: "2011-01-04", value: 20 }], SOURCES.ukVatRates, "12-01"),
    taxRate("IE", [{ from: "2021-03-01", value: 23 }], SOURCES.ieCurrentVatRates, "11-01"),
    taxRate("CA", [{ from: "2008-01-01", value: 5 }], SOURCES.caGstHstWhichRate, "05-01"),
    taxRate("AU", [{ from: "2000-07-01", value: 10 }], SOURCES.auNzGstCompared, "06-01"),
    taxRate("NZ", [{ from: "2010-10-01", value: 15 }], SOURCES.auNzGstCompared, "06-01"),
    // CANADA BY PROVINCE (the law by place proposal P2; the CRA's own table, read 2026-12-27): the HST provinces' rate, GST and the province's part in one, where the
    // business works (PlaceOfWork.ts; figureWhere falls back to the 5% GST of "CA"). Nova Scotia's provincial part fell to 9% on 1 April 2025. Reviewed after each
    // spring budget.
    ...([["NB", [{ from: "2016-07-01", value: 15 }]], ["NL", [{ from: "2016-07-01", value: 15 }]], ["NS", [{ from: "2013-04-01", startKnown: false, value: 15 }, { from: "2025-04-01", value: 14 }]],
        ["ON", [{ from: "2013-04-01", startKnown: false, value: 13 }]], ["PE", [{ from: "2016-10-01", value: 15 }]]] as [string, DatedValue<number>[]][])
        .map(([province, values]) => ({ ...taxRate("CA-" + province, values, SOURCES.caGstHstRates, "05-01"), label: "HST rate", checked: "2026-12-27" })),
    // THE PROVINCE'S OWN SALES TAX, beside the 5% GST, in the four provinces that keep one (PST in British Columbia and Saskatchewan, RST in Manitoba, QST in
    // Quebec), from the same table: each registered for with the province, for its own suggestion (LegalSuggestions.ts "CA-PST").
    ...([["BC", 7], ["MB", 7], ["SK", 6], ["QC", 9.975]] as [string, number][]).map(([province, value]) =>
        figure("provincial-sales-tax", "CA-" + province, "Provincial sales tax", "%", value, SOURCES.caGstHstRates, { yearlyOn: "05-01" })),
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
    {
        // (The survival budget's least for each dependant, as a cost (owner, 2026-12-14 13:26-13:27 UTC+2, "not about incomes but expenses"): Universal Credit's
        // amount for each child or young person in education, and the lower addition for a disabled child, read from the same page as the standard allowance.)
        id: "uc-child-amounts",
        country: "GB",
        label: "Universal Credit amounts for a child",
        unit: "per month",
        values: [{ from: "2026-04-06", value: { child: 303.94, "disabled-child-lower": 164.79 } }],
        source: SOURCES.ukUniversalCreditAmounts,
        checked: "2026-12-14",
        review: { yearlyOn: "12-01" }
    },
    // THE LEAST TO LIVE ON OUTSIDE THE UK (owner, 2026-12-14 14:12 UTC+2: "The survival budget is required only in the UK, but should work for all the
    // countries"): each country's official figure, as published (a week, a fortnight or a month: the survival budget turns it into a month), for one person,
    // a couple, and each child where the government sets an amount. Ireland, Australia, New Zealand: the state's jobseeker payment (as the UK's Universal
    // Credit); the United States: the IRS Collection Financial Standards, by the household's size (rent apart, as the budget asks it). Canada has no one
    // national figure (its Market Basket Measure is by region and family): the founder types their own.
    {
        id: "living-least", country: "IE", label: "Jobseeker's Allowance (aged 25 or over)", unit: "per week",
        note: "A couple: the personal rate and the increase for a qualified adult.",
        // (The two rates as the page gives them, so the refresh finds each: a couple's is their sum, survivalBudget.ts.)
        values: [{ from: "2026-01-01", value: { single: 254, adultIncrease: 168.6 } }],
        source: SOURCES.ieBudget2026SocialWelfare, checked: "2026-12-27", review: { yearlyOn: "10-15" }
    },
    {
        id: "child-least", country: "IE", label: "Child Support Payment", unit: "per week",
        note: "A child under 12, and a child aged 12 and over.",
        values: [{ from: "2026-01-01", value: { child: 58, young: 78 } }],
        source: SOURCES.ieBudget2026SocialWelfare, checked: "2026-12-14", review: { yearlyOn: "10-15" }
    },
    {
        id: "living-least", country: "AU", label: "JobSeeker Payment", unit: "per fortnight",
        note: "A couple: twice the partnered rate.",
        values: [{ from: "2026-09-20", value: { single: 824.9, couple: 1510.2 } }],
        source: SOURCES.auDssRatesSeptember2026, checked: "2026-12-14", review: { yearlyOn: "03-20" }
    },
    {
        // (The page gives no start: the rates found in force on the day read.)
        id: "child-least", country: "AU", label: "Family Tax Benefit Part A (maximum rate)", unit: "per fortnight",
        note: "A child 0 to 12, and a child 13 to 19 in secondary study.",
        values: [{ from: "2026-12-14", startKnown: false, value: { child: 227.36, young: 295.82 } }],
        source: SOURCES.auFamilyTaxBenefitA, checked: "2026-12-14", review: { yearlyOn: "06-15" }
    },
    {
        id: "living-least", country: "NZ", label: "Jobseeker Support (after tax)", unit: "per week",
        values: [{ from: "2026-04-01", value: { single: 372.55, couple: 633.94 } }],
        source: SOURCES.nzBenefitRatesApril2026, checked: "2026-12-14", review: { yearlyOn: "03-01" }
    },
    {
        id: "child-least", country: "NZ", label: "Family Tax Credit", unit: "per week",
        note: "The first or only child, then each next child.",
        values: [{ from: "2026-04-01", value: { child: 151.91, "child-next": 123.78 } }],
        source: SOURCES.nzBenefitRatesApril2026, checked: "2026-12-14", review: { yearlyOn: "03-01" }
    },
    {
        id: "living-least", country: "US", label: "IRS National Standards for living expenses", unit: "per month",
        note: "By the household's size: food, housekeeping supplies, clothing, personal care and other items. Each person after four adds the last amount.",
        values: [{ from: "2026-06-29", value: { "1": 867, "2": 1558, "3": 1857, "4": 2176, extra: 397 } }],
        source: SOURCES.usIrsNationalStandards, checked: "2026-12-14", review: { yearlyOn: "05-01" }
    },
    // THE LEAST PAID LEAVE A YEAR (the time budget, T2; owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.8): an employee's weeks of
    // paid leave a year, which a Staff card's Time Off never goes under; a founder types their own. In weeks of the person's own working week. The United
    // States has no federal paid leave (0, the "i" says so). Canada's is Ontario's, as the provinces set their own. Each read from its page on the day.
    { id: "annual-leave-least", country: "GB", label: "Statutory holiday entitlement", unit: "weeks a year", note: "Bank holidays can be counted in it.",
        values: [{ from: "2026-12-15", startKnown: false, value: 5.6 }], source: SOURCES.ukHolidayEntitlement, checked: "2026-12-15", review: { months: 12 } },
    { id: "annual-leave-least", country: "IE", label: "Statutory annual leave", unit: "weeks a year", note: "The public holidays are on top.",
        values: [{ from: "2026-12-15", startKnown: false, value: 4 }], source: SOURCES.ieAnnualLeave, checked: "2026-12-15", review: { months: 12 } },
    { id: "annual-leave-least", country: "US", label: "Federal paid leave", unit: "weeks a year", note: "No federal law requires paid vacation or paid public holidays: they are agreed with each employee.",
        values: [{ from: "2026-12-15", startKnown: false, value: 0 }], source: SOURCES.usVacationLeave, checked: "2026-12-15", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA", label: "Vacation time (Ontario)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top. Other provinces set their own.",
        values: [{ from: "2026-12-15", startKnown: false, value: 2 }], source: SOURCES.onVacation, checked: "2026-12-15", review: { months: 12 } },
    { id: "annual-leave-least", country: "AU", label: "Annual leave (National Employment Standards)", unit: "weeks a year", note: "The public holidays are on top.",
        values: [{ from: "2026-12-15", startKnown: false, value: 4 }], source: SOURCES.auAnnualLeave, checked: "2026-12-15", review: { months: 12 } },
    { id: "annual-leave-least", country: "NZ", label: "Annual holidays", unit: "weeks a year", note: "After 12 months with the employer. The public holidays are on top.",
        values: [{ from: "2026-12-15", startKnown: false, value: 4 }], source: SOURCES.nzAnnualHolidays, checked: "2026-12-15", review: { months: 12 } },
    // THE LEAST PAID LEAVE BY PROVINCE AND TERRITORY (the law by place proposal; coordinator, 2026-12-27): the weeks after the first year, read from each
    // government's own page on the day. Ontario's stays the "CA" row above, for a business with no province.
    { id: "annual-leave-least", country: "CA-AB", label: "Vacation time (Alberta)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.abVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-BC", label: "Vacation time (British Columbia)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.bcVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-MB", label: "Vacation time (Manitoba)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.mbVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-NB", label: "Vacation time (New Brunswick)", unit: "weeks a year", note: "Three weeks after eight years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.nbPublicHolidays, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-NL", label: "Vacation time (Newfoundland and Labrador)", unit: "weeks a year", note: "Three weeks after 15 years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.nlVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-NS", label: "Vacation time (Nova Scotia)", unit: "weeks a year", note: "Three weeks after eight years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.nsVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-PE", label: "Vacation time (Prince Edward Island)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.peVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-QC", label: "Vacation time (Quebec)", unit: "weeks a year", note: "Three weeks after three years. In the first year, a day for each month worked. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.qcVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-SK", label: "Vacation time (Saskatchewan)", unit: "weeks a year", note: "Four weeks after ten years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 3 }], source: SOURCES.skVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-NT", label: "Vacation time (Northwest Territories)", unit: "weeks a year", note: "Three weeks from the sixth year. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.ntEmploymentStandards, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-NU", label: "Vacation time (Nunavut)", unit: "weeks a year", note: "Three weeks after five years. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.nuGeneralHolidays, checked: "2026-12-27", review: { months: 12 } },
    { id: "annual-leave-least", country: "CA-YT", label: "Vacation time (Yukon)", unit: "weeks a year", note: "Two weeks at every length of service. The public holidays are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: 2 }], source: SOURCES.ytVacation, checked: "2026-12-27", review: { months: 12 } },
    // THE WEEK OVERTIME STARTS AFTER (holidays 9, the merged time plan; owner, 2026-12-16 11:00 UTC+2, "Do what is the best"; Questions 19 s4.20): the hours a
    // week an employee works before each further hour is paid at `times` their regular rate. The United States' federal week (the Fair Labor Standards Act)
    // and Ontario's (Canada's rows are Ontario's, as the provinces set their own). Great Britain, Ireland, Australia and New Zealand set no overtime rate in law
    // (an Australian award may): no row, so no Staff card there pays more for its Working Hours.
    { id: "overtime-week", country: "US", label: "Overtime (Fair Labor Standards Act)", unit: "hours a week", note: "For employees not exempt. Some states also count a day's hours.",
        values: [{ from: "2026-12-16", startKnown: false, value: { hours: 40, times: 1.5 } }], source: SOURCES.usOvertime, checked: "2026-12-16", review: { months: 12 } },
    // THE EMPLOYER'S OWN TAX ON PAY, NATIONAL (Questions 19 s4.28; plan "Staff cards", PR 2): read by EmployerCosts.ts, a line of its own beside the pay. A
    // state's, a province's or a sector's comes with the place rules into the same lines. Australia sets none nationally (payroll tax is each state's).
    { id: "employer-tax", country: "GB", label: "Employer's National Insurance", unit: "per year", note: "15% of each employee's pay above the Secondary Threshold. The Employment Allowance takes the first of it off each tax year.",
        values: [{ from: "2025-04-06", value: { rate: 15, threshold: 5000, allowance: 10500 } }], source: SOURCES.gbEmployerRates2026, checked: "2026-12-27", review: { yearlyOn: "01-15" } },
    { id: "employer-tax", country: "IE", label: "Employer's PRSI", unit: "per week", note: "Class A: the lower rate up to the weekly band, the higher above it. None under the floor.",
        values: [
            { from: "2026-01-01", value: { lower: 9, higher: 11.25, band: 552, floor: 38 } },
            { from: "2026-10-01", value: { lower: 9.15, higher: 11.4, band: 552, floor: 38 } }
        ], source: SOURCES.iePrsiGuide2026, checked: "2026-12-27", review: { yearlyOn: "10-15" } },
    { id: "employer-tax", country: "US", label: "Employer's Social Security, Medicare & FUTA", unit: "per year", note: "Social Security up to the wage base, Medicare on all pay, FUTA on the first $7,000 after the full state credit.",
        values: [
            { from: "2026-01-01", value: { socialSecurity: 6.2, base: 184500, medicare: 1.45, futa: 0.6, futaBase: 7000 } },
            { from: "2027-01-01", value: { socialSecurity: 6.2, base: 192300, medicare: 1.45, futa: 0.6, futaBase: 7000 } }
        ], source: SOURCES.usSocialSecurityBase, checked: "2026-12-27", review: { yearlyOn: "10-20" } },
    { id: "employer-tax", country: "CA", label: "Employer's CPP, CPP2 & EI", unit: "per year", note: "CPP above the basic exemption up to the YMPE, CPP2 up to the YAMPE, EI at 1.4 times the employee's rate up to the maximum insurable earnings. Quebec's QPP and QPIP are the province's.",
        values: [
            { from: "2026-01-01", value: { cpp: 5.95, exemption: 3500, ympe: 74600, cpp2: 4, yampe: 85000, ei: 1.63, eiQc: 1.3, mie: 68900, eiTimes: 1.4 } },
            { from: "2027-01-01", value: { cpp: 5.75, exemption: 3500, ympe: 76700, cpp2: 4, yampe: 87400, ei: 1.64, eiQc: 1.29, mie: 70800, eiTimes: 1.4 } }
        ], source: SOURCES.caCppRates, checked: "2026-12-27", review: { yearlyOn: "11-15" } },
    // THE EMPLOYER'S PENSION DUTY, NATIONAL (Questions 19 s4.28, PR 2 S2): read by EmployerCosts.ts. The United States and Canada set none beyond the CPP above.
    // HOLIDAY PAY ON HOURS THAT CHANGE (Questions 19 s4.29): a % of the pay of an irregular hours worker in Great Britain (rolled-up holiday pay, leave years from
    // 1 April 2024), of an Irish employee's hours worked (8%, the WRC), and New Zealand's pay-as-you-go 8% (irregular work, or a genuine fixed term under 12 months).
    { id: "holiday-pay-rate", country: "GB", label: "Rolled-up holiday pay", unit: "% of pay", note: "Irregular hours and part-year workers, leave years from 1 April 2024.",
        values: [{ from: "2024-04-01", value: 12.07 }], source: SOURCES.gbHolidayPayReforms2024, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "IE", label: "Annual leave on hours worked", unit: "% of hours worked", note: "8% of the hours worked in a leave year, at most 4 working weeks.",
        values: [{ from: "2026-12-27", startKnown: false, value: 8 }], source: SOURCES.ieAnnualLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "NZ", label: "Pay-as-you-go holiday pay", unit: "% of gross earnings", note: "Irregular or intermittent work, or a genuine fixed term under 12 months. Never less than 8%.",
        values: [{ from: "2026-12-27", startKnown: false, value: 8 }], source: SOURCES.nzPayAsYouGoHolidayPay, checked: "2026-12-27", review: { months: 12 } },
    // VACATION PAY IN CANADA (the law by place proposal; coordinator, 2026-12-27): a % of gross pay. A steady contract's pay runs on through its vacation,
    // so EmployerCosts.ts adds it only to the pay of hours that change, as for Great Britain. Ontario's is the "CA" row, for a business with no province.
    { id: "holiday-pay-rate", country: "CA", label: "Vacation pay (Ontario)", unit: "% of pay", note: "6% once the vacation is three weeks, after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.onVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-AB", label: "Vacation pay (Alberta)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.abVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-BC", label: "Vacation pay (British Columbia)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.bcVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-MB", label: "Vacation pay (Manitoba)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.mbVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-NB", label: "Vacation pay (New Brunswick)", unit: "% of pay", note: "6% after eight years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.nbPublicHolidays, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-NL", label: "Vacation pay (Newfoundland and Labrador)", unit: "% of pay", note: "6% after 15 years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.nlVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-NS", label: "Vacation pay (Nova Scotia)", unit: "% of pay", note: "6% from the eighth year.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.nsVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-PE", label: "Vacation pay (Prince Edward Island)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.peVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-QC", label: "Vacation pay (Quebec)", unit: "% of pay", note: "6% after three years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.qcVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-SK", label: "Vacation pay (Saskatchewan)", unit: "% of pay", note: "3/52 of pay, and 4/52 (7.69%) after ten years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 5.77 }], source: SOURCES.skVacation, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-NT", label: "Vacation pay (Northwest Territories)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.ntEmploymentStandards, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-NU", label: "Vacation pay (Nunavut)", unit: "% of pay", note: "6% after five years.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.nuGeneralHolidays, checked: "2026-12-27", review: { months: 12 } },
    { id: "holiday-pay-rate", country: "CA-YT", label: "Vacation pay (Yukon)", unit: "% of pay", note: "4% at every length of service.",
        values: [{ from: "2026-12-27", startKnown: false, value: 4 }], source: SOURCES.ytVacation, checked: "2026-12-27", review: { months: 12 } },
    // THE OWNERS' OWN CONTRIBUTIONS (Questions 19 s4.30): what an owner who takes drawings pays personally on their share of the profit, read by
    // ownContributions.ts. Great Britain's Class 4 (Class 2 is treated as paid from £7,105 of profit); the United States' self-employment tax on 92.35% of the
    // net earnings, at both halves of the Social Security and Medicare rates of the employer-tax row; Canada's both halves of CPP and CPP2 read from the
    // employer-tax row too, so no figure is held twice.
    { id: "self-employed-contributions", country: "GB", label: "Class 4 National Insurance", unit: "per year", note: "6% of profits between the Lower and Upper Profits Limits, 2% above.",
        values: [{ from: "2024-04-06", value: { lower: 12570, upper: 50270, main: 6, additional: 2 } }], source: SOURCES.gbSelfEmployedNi, checked: "2026-12-27", review: { yearlyOn: "01-15" } },
    { id: "self-employed-contributions", country: "US", label: "Self-employment tax", unit: "per year", note: "On 92.35% of the net earnings, once they come to $400 or more: Social Security 12.4% up to the wage base, Medicare 2.9% on all.",
        values: [{ from: "2026-01-01", startKnown: false, value: { share: 92.35, least: 400 } }], source: SOURCES.usSelfEmploymentTax, checked: "2026-12-27", review: { yearlyOn: "10-20" } },
    // THE WEEKLY HOURS THE LAW HOLDS (Questions 19 s4.32; plan "Staff cards", PR 4 S5): a hard limit where `hard` is true -- Ireland's 48 a week on average,
    // the Northwest Territories' and Nunavut's 60 a week (10 a day) -- so a Staff card's Working Hours take no more; elsewhere the law's week, for the "i".
    { id: "weekly-hours", country: "GB", label: "Maximum weekly working hours", unit: "hours a week", note: "On average, normally over 17 weeks. The worker may opt out.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 48, hard: false, averaged: "17 weeks" } }], source: SOURCES.gbMaximumWeeklyHours, checked: "2026-12-27", review: { months: 12 } },
    { id: "weekly-hours", country: "IE", label: "Maximum average working week", unit: "hours a week", note: "On average over 4 months, 6 for seasonal work.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 48, hard: true, averaged: "4 months" } }], source: SOURCES.ieHoursAndWages, checked: "2026-12-27", review: { months: 12 } },
    { id: "weekly-hours", country: "CA-NT", label: "Maximum hours of work", unit: "hours a week", note: "10 a day and 60 a week without an extended hours order.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 60, hard: true, day: 10 } }], source: SOURCES.ntEmploymentStandards, checked: "2026-12-27", review: { months: 12 } },
    { id: "weekly-hours", country: "CA-NU", label: "Maximum hours of work", unit: "hours a week", note: "10 a day and 60 a week (Labour Standards Act, s. 5) without a permit.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 60, hard: true, day: 10 } }], source: SOURCES.nuGeneralHolidays, checked: "2026-12-27", review: { months: 12 } },
    { id: "weekly-hours", country: "AU", label: "Maximum weekly hours (National Employment Standards)", unit: "hours a week", note: "For a full-time employee, plus reasonable additional hours.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 38, hard: false } }], source: SOURCES.auMaximumWeeklyHours, checked: "2026-12-27", review: { months: 12 } },
    { id: "weekly-hours", country: "NZ", label: "Maximum hours in the employment agreement", unit: "hours a week", note: "Not counting overtime, unless the employer and employee agree otherwise.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, hard: false } }], source: SOURCES.nzHoursOfWork, checked: "2026-12-27", review: { months: 12 } },
    // PAID SICK LEAVE, NATIONAL (Questions 19 s4.32): Sick is kept in the Log, never planned, so it is named in the Working Hours "i" only. The United States'
    // and each Canadian province's are the place rules'.
    { id: "sick-pay", country: "GB", label: "Statutory Sick Pay", unit: "per week", note: "Paid by the employer, for up to 28 weeks.",
        values: [{ from: "2026-04-06", startKnown: false, value: { weekly: 123.25, weeks: 28 } }], source: SOURCES.gbStatutorySickPay, checked: "2026-12-27", review: { yearlyOn: "01-15" } },
    { id: "sick-pay", country: "IE", label: "Statutory sick leave", unit: "days a year", note: "Certified sick days at 70% of the usual daily pay, at most €110 a day, after 13 weeks' service.",
        values: [{ from: "2024-01-01", value: { days: 5, share: 70, cap: 110, serviceWeeks: 13 } }], source: SOURCES.ieSickLeave, checked: "2026-12-27", review: { yearlyOn: "11-15" } },
    { id: "sick-pay", country: "AU", label: "Paid sick & carer's leave", unit: "days a year", note: "For full-time employees, pro rata for part-time. Casuals get none paid.",
        values: [{ from: "2026-12-27", startKnown: false, value: { days: 10 } }], source: SOURCES.auSickCarersLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "NZ", label: "Sick leave", unit: "days a year", note: "After 6 months with the same employer. Unused days roll over to at most 20.",
        values: [{ from: "2026-12-27", startKnown: false, value: { days: 10, afterMonths: 6, most: 20 } }], source: SOURCES.nzSickLeave, checked: "2026-12-27", review: { months: 12 } },
    // PAID SICK LEAVE BY STATE AND PROVINCE (the law by place proposal; coordinator, 2026-12-27): the most hours a year the law makes an employer give
    // and the hours worked that earn one, read from each state's own page on the day. Named in the Working Hours "i" only, as above. Washington sets no
    // yearly limit, so its row holds the rate alone. British Columbia's and Quebec's are paid days.
    { id: "sick-pay", country: "US-AK", label: "Paid sick leave (Alaska)", unit: "hours a year", note: "At 15 or more full-time staff. Below that, 40 hours a year.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 56, per: 30 } }], source: SOURCES.usAkSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-AZ", label: "Paid sick leave (Arizona)", unit: "hours a year", note: "At 15 or more staff. Below that, 24 hours a year.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usAzSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-CA", label: "Paid sick leave (California)", unit: "hours a year", note: "Or 5 days a year, whichever is more. Usable from the 90th day.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usCaSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-CO", label: "Paid sick leave (Colorado)", unit: "hours a year", note: "At every employer, whatever its size.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 48, per: 30 } }], source: SOURCES.usCoSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-CT", label: "Paid sick leave (Connecticut)", unit: "hours a year", note: "At 11 or more staff in 2026, and at every employer from 1 January 2027. Usable from the 120th day.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usCtSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-IL", label: "Paid sick leave (Illinois)", unit: "hours a year", note: "Paid leave at every employer, usable for any reason. Chicago and Cook County set their own.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 40 } }], source: SOURCES.usIlSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-MA", label: "Paid sick leave (Massachusetts)", unit: "hours a year", note: "Paid at 11 or more staff. Below that, the 40 hours are unpaid.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usMaSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-MD", label: "Paid sick leave (Maryland)", unit: "hours a year", note: "Paid at 15 or more staff. Below that, the hours are unpaid. Usable after the first 106 days.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usMdSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-ME", label: "Paid sick leave (Maine)", unit: "hours a year", note: "Paid leave usable for any reason, at more than 10 staff. Usable after 120 days.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 40 } }], source: SOURCES.usMeSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-MI", label: "Paid sick leave (Michigan)", unit: "hours a year", note: "At 11 or more staff. At 10 or fewer, 40 hours a year. Usable from the 120th day.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 72, per: 30 } }], source: SOURCES.usMiSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-MN", label: "Paid sick leave (Minnesota)", unit: "hours a year", note: "For anyone expected to work 80 hours a year in Minnesota. The balance may be held at 80 hours.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 48, per: 30 } }], source: SOURCES.usMnSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-NE", label: "Paid sick leave (Nebraska)", unit: "hours a year", note: "At 20 or more staff. At 11 to 19 staff, 40 hours a year. Below 11, none.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 56, per: 30 } }], source: SOURCES.usNeSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-NJ", label: "Paid sick leave (New Jersey)", unit: "hours a year", note: "At every employer, whatever its size.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usNjSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-NM", label: "Paid sick leave (New Mexico)", unit: "hours a year", note: "At every private employer.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 64, per: 30 } }], source: SOURCES.usNmSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-NV", label: "Paid sick leave (Nevada)", unit: "hours a year", note: "Paid leave usable for any reason, at 50 or more staff. Usable from the 90th day.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 52 } }], source: SOURCES.usNvSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-NY", label: "Paid sick leave (New York)", unit: "hours a year", note: "At 100 or more staff. At 5 to 99 staff, 40 hours. At 4 or fewer, 40 hours, unpaid where the net income is $1 million or less.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 56, per: 30 } }], source: SOURCES.usNySickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-OR", label: "Paid sick leave (Oregon)", unit: "hours a year", note: "Paid at 10 or more Oregon staff, or 6 with a site in Portland. Below that, the hours are unpaid.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 30 } }], source: SOURCES.usOrSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-RI", label: "Paid sick leave (Rhode Island)", unit: "hours a year", note: "Paid at 18 or more staff. Below that, the hours are unpaid.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 35 } }], source: SOURCES.usRiSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-VT", label: "Paid sick leave (Vermont)", unit: "hours a year", note: "For staff aged 18 or over who work 18 hours a week or more on average.",
        values: [{ from: "2026-12-27", startKnown: false, value: { hours: 40, per: 52 } }], source: SOURCES.usVtSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "US-WA", label: "Paid sick leave (Washington)", unit: "hours a year", note: "At every employer. Up to 40 unused hours carry over. Usable from the 90th day.",
        values: [{ from: "2026-12-27", startKnown: false, value: { per: 40 } }], source: SOURCES.usWaSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "CA-BC", label: "Paid sick leave (British Columbia)", unit: "days a year", note: "After 90 days with the employer, at regular pay. 3 unpaid days are on top.",
        values: [{ from: "2026-12-27", startKnown: false, value: { days: 5 } }], source: SOURCES.bcSickLeave, checked: "2026-12-27", review: { months: 12 } },
    { id: "sick-pay", country: "CA-QC", label: "Paid sick days (Quebec)", unit: "days a year", note: "After 3 months' service, in each calendar year.",
        values: [{ from: "2026-12-27", startKnown: false, value: { days: 2 } }], source: SOURCES.qcSickLeave, checked: "2026-12-27", review: { months: 12 } },
    // STATUTORY MATERNITY PAY (Great Britain, Questions 19 s4.29): 90% of average weekly earnings for 6 weeks, then the flat rate or 90% if lower, to 39 weeks;
    // the employer claims back 92%, or 109% under Small Employers' Relief (Class 1 National Insurance of £45,000 or less in the last tax year).
    { id: "maternity-pay", country: "GB", label: "Statutory Maternity Pay", unit: "per week", note: "Claimed back from HMRC: 92%, or 109% for a small employer (Recover statutory payments, GOV.UK).",
        values: [{ from: "2026-04-06", startKnown: false, value: { flat: 194.32, share: 90, firstWeeks: 6, weeks: 39, reclaim: 92, smallReclaim: 109, smallLimit: 45000 } }], source: SOURCES.gbMaternityPayEmployers, checked: "2026-12-27", review: { yearlyOn: "02-01" } },
    { id: "employer-pension", country: "GB", label: "Workplace pension", unit: "per year", note: "At least 3% of pay between the lower and upper limits, for a worker earning at least £10,000 a year.",
        values: [{ from: "2026-04-06", startKnown: false, value: { rate: 3, lower: 6240, upper: 50270, trigger: 10000 } }], source: SOURCES.gbWorkplacePensionPay, checked: "2026-12-27", review: { yearlyOn: "01-15" } },
    { id: "employer-pension", country: "IE", label: "MyFutureFund", unit: "per year", note: "For an employee aged 23 to 60 earning €20,000 or more with no pension through payroll. Pay over €80,000 is not counted.",
        values: [
            { from: "2026-01-01", value: { rate: 1.5, cap: 80000, trigger: 20000 } },
            { from: "2029-01-01", value: { rate: 3, cap: 80000, trigger: 20000 } },
            { from: "2032-01-01", value: { rate: 4.5, cap: 80000, trigger: 20000 } },
            { from: "2035-01-01", value: { rate: 6, cap: 80000, trigger: 20000 } }
        ], source: SOURCES.ieMyFutureFund, checked: "2026-12-27", review: { yearlyOn: "10-15" } },
    { id: "employer-pension", country: "AU", label: "Super guarantee", unit: "per year", note: "12% of ordinary time earnings, up to the maximum contribution base.",
        values: [
            { from: "2025-07-01", value: { rate: 12, cap: 250000 } },
            { from: "2026-07-01", value: { rate: 12, cap: 270830 } }
        ], source: SOURCES.auSuperGuarantee, checked: "2026-12-27", review: { yearlyOn: "05-15" } },
    { id: "employer-pension", country: "NZ", label: "KiwiSaver employer contribution", unit: "per year", note: "The compulsory rate on a member's gross pay.",
        values: [{ from: "2026-04-01", value: { rate: 3.5 } }], source: SOURCES.nzKiwiSaverRate, checked: "2026-12-27", review: { yearlyOn: "02-01" } },
    // NEW ZEALAND'S ACC WORK LEVY (Questions 19 s4.28): the levy year's Working Safer levy and the maximum liable earnings; each classification unit's rate is in
    // src/data/levies (ACC's levy rates table, from the guidebook the owner uploaded 2026-12-27). ACC's site refuses a machine, so the nightly refresh hands it to a person.
    { id: "acc-work-levy", country: "NZ", label: "ACC work levy", unit: "per $100 of liable earnings", note: "The classification unit's rate plus WorkSafe's Working Safer levy, up to the maximum liable earnings ($156,641 from 1 April 2026, Inland Revenue IR335).",
        values: [{ from: "2026-04-01", value: { workingSafer: 0.08, maxLiable: 156641 } }], source: SOURCES.nzAccLevyGuidebook, checked: "2026-12-27", review: { yearlyOn: "03-01" } },
    // THE SALARY LEVEL FOR THE OVERTIME EXEMPTION (US, Questions 19 s4.27): a salaried manager or professional paid under it is owed overtime; in the Pay "i".
    { id: "salary-level", country: "US", label: "Salary level for the overtime exemption", unit: "per week",
        values: [{ from: "2026-12-27", startKnown: false, value: 684 }], source: SOURCES.usSalaryLevel, checked: "2026-12-27", review: { months: 12 } },
    { id: "overtime-week", country: "CA", label: "Overtime pay (Ontario)", unit: "hours a week", note: "Other provinces set their own week.",
        values: [{ from: "2026-12-16", startKnown: false, value: { hours: 44, times: 1.5 } }], source: SOURCES.onOvertime, checked: "2026-12-16", review: { months: 12 } },
    // OVERTIME BY THE PLACE WHERE THE BUSINESS WORKS (the law by place proposal P2 and P3, G1 and G10; read with figureWhere, the place's row first, "CA" being
    // Ontario's): the week, and where the place sets one the day (`dayHours`), past which each hour is paid at `times` the regular rate, past `doubleHours` at twice it.
    // New Brunswick and Newfoundland and Labrador pay `times` the minimum wage (`ofMinimum`); Nevada's daily overtime holds only under an hourly pay of `dayUnder`;
    // Alaska's only for an employer of `leastStaff` or more. The Staff card prices the week (overtimeOf); the Taskbook its days (taskbookCosts).
    ...([
        ["CA-AB", "Overtime (Alberta)", { hours: 44, times: 1.5, dayHours: 8 }, SOURCES.abOvertime, "The greater of the hours past 8 a day or 44 a week."],
        ["CA-BC", "Overtime (British Columbia)", { hours: 40, times: 1.5, dayHours: 8, doubleHours: 12 }, SOURCES.bcOvertime, "Past 8 hours a day or 40 a week, double past 12 a day."],
        ["CA-MB", "Overtime (Manitoba)", { hours: 40, times: 1.5, dayHours: 8 }, SOURCES.mbOvertime, "Past 8 hours a day or 40 a week."],
        ["CA-NB", "Overtime (New Brunswick)", { hours: 44, times: 1.5, ofMinimum: true }, SOURCES.nbOvertime, "Past 44 hours a week, at least 1.5 times the minimum wage."],
        ["CA-NL", "Overtime (Newfoundland and Labrador)", { hours: 40, times: 1.5, ofMinimum: true }, SOURCES.nlOvertime, "Past 40 hours a week, at least 1.5 times the minimum wage."],
        ["CA-NS", "Overtime (Nova Scotia)", { hours: 48, times: 1.5 }, SOURCES.nsOvertime, "Past 48 hours a week."],
        ["CA-PE", "Overtime (Prince Edward Island)", { hours: 44, times: 1.5 }, SOURCES.peOvertime, "Past 44 hours a week."],
        ["CA-QC", "Overtime (Quebec)", { hours: 40, times: 1.5 }, SOURCES.qcOvertime, "Past 40 hours a week."],
        ["CA-SK", "Overtime (Saskatchewan)", { hours: 40, times: 1.5, dayHours: 8 }, SOURCES.skOvertime, "Past 8 hours a day (10 on a schedule of 10-hour days) or 40 a week."],
        ["CA-NT", "Overtime (Northwest Territories)", { hours: 40, times: 1.5, dayHours: 8 }, SOURCES.ntOvertime, "Past 8 hours a day or 40 a week."],
        ["CA-NU", "Overtime (Nunavut)", { hours: 40, times: 1.5, dayHours: 8 }, SOURCES.nuOvertime, "Past 8 hours a day or 40 a week."],
        ["CA-YT", "Overtime (Yukon)", { hours: 40, times: 1.5, dayHours: 8 }, SOURCES.ytOvertime, "Past 8 hours a day or 40 a week."],
        ["US-CA", "Overtime (California)", { hours: 40, times: 1.5, dayHours: 8, doubleHours: 12 }, SOURCES.usCaOvertime, "Past 8 hours a day or 40 a week, double past 12 a day."],
        ["US-AK", "Overtime (Alaska)", { hours: 40, times: 1.5, dayHours: 8, leastStaff: 4 }, SOURCES.usAkOvertime, "Past 8 hours a day or 40 a week, for an employer of 4 or more employees."],
        ["US-CO", "Overtime (Colorado)", { hours: 40, times: 1.5, dayHours: 12 }, SOURCES.usCoOvertime, "Past 12 hours a day or 40 a week."],
        ["US-NV", "Overtime (Nevada)", { hours: 40, times: 1.5, dayHours: 8, dayUnder: 18 }, SOURCES.usNvOvertime, "Past 40 hours a week, and past 8 hours a day for pay under $18.00 an hour."]
    ] as [string, string, OvertimeRule, Source, string][]).map(([key, label, value, source, note]) =>
        ({ ...figure("overtime-week", key, label, "hours a week", value, source, { months: 12 }, note), checked: "2026-12-27" })),
    // QUEBEC'S OWN EMPLOYER CONTRIBUTIONS (the law by place proposal P2, G3 and G14; EmployerCosts.ts, place QC): the QPP in place of the CPP (the base and
    // first additional rate together, above the basic exemption up to the maximum pensionable earnings, and the second additional rate up to the additional
    // maximum), the QPIP employer premium up to its maximum insurable earnings, and the Health Services Fund on the whole payroll (its rate for a payroll of
    // $1 million or less, other than primary and manufacturing: `hsfSmall`).
    { id: "employer-tax", country: "CA-QC", label: "Employer's QPP, QPIP & Health Services Fund", unit: "per year", note: "QPP in place of the CPP, QPIP up to its maximum insurable earnings, the Health Services Fund on all pay (1.65% for a payroll of $1 million or less).",
        values: [
            { from: "2026-01-01", value: { qpp: 6.3, exemption: 3500, mpe: 74600, qpp2: 4, ampe: 85000, qpip: 0.602, qpipMie: 103000, hsfSmall: 1.65 } },
            { from: "2027-01-01", value: { qpp: 6.3, exemption: 3500, mpe: 76700, qpp2: 4, ampe: 87400, qpip: 0.602, qpipMie: 106000, hsfSmall: 1.65 } }
        ], source: SOURCES.qcEmployerRates2026, checked: "2026-12-27", review: { yearlyOn: "11-15" } },
    // THE COMPANY REGISTRY'S FEES (Questions 10, section 2, GB1/GB2, CA1/CA2, AU1/AU2, NZ1/NZ2: LegalStarts reads them): forming the company, and its yearly
    // filing (the confirmation statement, the annual return or review). Ireland's wait for their official pages (Questions 10, section 5).
    companyFees("GB", { from: "2026-11-19", startKnown: false, value: { formation: 100, annual: 50 } }, SOURCES.ukCompaniesHouseFees, { months: 12 }),
    companyFees("CA", { from: "2026-11-19", startKnown: false, value: { formation: 200, annual: 12 } }, SOURCES.caCorporationsCanadaFees, { months: 12 }),
    { ...companyFees("AU", { from: "2026-07-01", value: { formation: 636, annual: 342 } }, SOURCES.auBusinessChangesJuly2026, { yearlyOn: "06-15" }), checked: "2026-12-27" },
    // (Ireland: the Schedule's electronic-form fees, items 1 and 18 -- a company's registration €50, an annual return delivered in time €20; neither is
    // taken on paper. Read on the Irish Statute Book, as the CRO's own pages refuse an automated reader.)
    { ...companyFees("IE", { from: "2026-12-29", startKnown: false, value: { formation: 50, annual: 20 } }, SOURCES.ieCompaniesFees2025, { months: 12 }), checked: "2026-12-29" },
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
    { ...province("PE", [{ from: "2026-10-01", value: { "0": 17.3 } }, { from: "2027-04-01", value: { "0": 17.6 } }], SOURCES.peMinimumWage, "01-01"), checked: "2026-12-27" },
    province("QC", [{ from: "2026-05-01", value: { "0": 16.6 } }], SOURCES.qcMinimumWage, "02-01"),
    province("SK", [{ from: "2026-10-01", value: { "0": 15.7 } }], SOURCES.skMinimumWage, "07-01"),
    province("YT", [{ from: "2026-04-01", value: { "0": 18.51 } }], SOURCES.ytMinimumWage, "02-01"),
    {
        id: "minimum-wage",
        country: "US",
        label: "Federal minimum wage",
        unit: "per hour",
        // (The youth rate: under 20, for the first 90 calendar days of the job, where no state or local law sets more (Fact Sheet #32; Questions 19 s4.27).)
        values: [{ from: "2009-07-24", value: { "0": 7.25, youth: 4.25 } }],
        source: SOURCES.usStateMinimumWage,
        // (The state table shows $7.25 only: the youth wage is read on its own fact sheet.)
        alsoFrom: { keys: ["youth"], source: SOURCES.usYouthMinimumWage },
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
    usState("FL", [{ from: "2026-07-01", startKnown: false, value: { "0": 14 } }, { from: "2026-09-30", value: { "0": 15 } }]), // (Florida: $15.00 from 30 September 2026, the US Department of Labor's table, read 2026-12-27.)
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
    // THE ACTIVITY-CODE EDITIONS (Research 25 s2.2, L1 to L5): the edition the registry uses, the newer one and its status as the note.
    edition("GB", { from: "2008-01-01", value: "UK SIC 2007" },
        "UK SIC 2026 is published by the ONS for statistics. Companies House keeps SIC 2007 until the law changes", SOURCES.ukSicCodes, "2026-12-27"),
    edition("IE", { from: "2008-01-01", value: "NACE Rev. 2" },
        "the Companies Act 2014 names NACE Rev. 2. The CSO uses NACE Rev. 2.1 for statistics from 2026", SOURCES.ieCsoNace, "2026-12-14"),
    edition("US", { from: "2022-01-01", value: "NAICS 2022" },
        "NAICS 2027 was proposed in July 2026, for use once adopted", SOURCES.usNaics2022, "2026-12-14"),
    edition("CA", { from: "2026-10-23", startKnown: false, value: "NAICS Canada 2022 v1.0" },
        "NAICS Canada 2027 is in revision", SOURCES.caNaics2022, "2026-12-14"),
    edition("AU", { from: "2026-10-23", startKnown: false, value: "ANZSIC 2006 Revision 2.0" },
        "the ABS is reviewing ANZSIC", SOURCES.auAnzsic2006, "2026-10-23"),
    edition("NZ", { from: "2022-04-01", value: "BIC Code List 2022" },
        "the BIC list is updated each year. A later list is still to obtain", SOURCES.nzBic2022, "2026-10-23"),
    edition("default", { from: "2026-10-23", startKnown: false, value: "ISIC Rev. 4" },
        "ISIC Rev. 5 was endorsed by the UN Statistical Commission in 2023 and 2024", SOURCES.isicRev4, "2026-12-27"),
    // THE FIGURES ONCE HELD ONLY IN A SENTENCE (Research 25 F4, F5, F16 to F21; the refresh proposal R1, owner's go 2026-12-27 07:19 UTC+2): each sentence
    // reads its figure here, so the nightly refresh watches it like every other row. (Found in force on the day of reading: the pages give no start.)
    // THE START UP LOAN'S RATE (a loan card's conditions, Questions 20 s27.1; Research 25 s2 line "Not held as figures", now held): fixed for the life of the
    // loan at the rate on the day it is applied for. 6% from the scheme's start in 2012 (its day not given), 7.5% for applications from 6 April 2026.
    { id: "start-up-loan-rate", country: "GB", label: "Start Up Loan interest rate, fixed", unit: "% a year", values: [{ from: "2012-01-01", startKnown: false, value: 6 }, { from: "2026-04-06", value: 7.5 }], source: SOURCES.startUpLoansRateChange, checked: "2026-12-28", review: { months: 12 } },
    figure("data-protection-fee", "GB", "Data protection fee, smallest tier", "per year", { fee: 52, directDebitOff: 5 }, SOURCES.dataProtectionFee, { months: 12 }),
    figure("company-tax-deadlines", "GB", "Company Tax Return and Corporation Tax", "after the accounting period", { returnMonths: 12, payMonths: 9, payDays: 1 }, SOURCES.companyTaxReturns, { months: 12 }),
    figure("confirmation-statement", "GB", "Confirmation statement", "each period", { months: 12, fileDays: 14 }, SOURCES.confirmationStatement, { months: 12 }),
    figure("psc-change-days", "GB", "People with significant control: a change reported", "days", 14, SOURCES.pscGuidance, { months: 12 }),
    figure("paye-earliest", "GB", "PAYE registration, earliest before the first payday", "months", 2, SOURCES.registerEmployer, { months: 12 }),
    figure("beneficial-owner-deadlines", "IE", "Register of Beneficial Ownership", "after incorporation, after a change", { fileMonths: 5, changeDays: 14 }, SOURCES.rboFaqs, { months: 12 }),
    figure("holiday-premium", "CA", "Pay for a public holiday worked (Ontario's, for every province)", "times the regular rate", 1.5, SOURCES.ontarioPublicHolidays, { months: 12 }),
    figure("holiday-premium", "NZ", "Pay for a public holiday worked", "times the regular rate", 1.5, SOURCES.nzPublicHolidayPay, { months: 12 },
        "the Employment Leave Act 2026 replaces the Holidays Act 2003 from 6 August 2028"),
    // HOW LONG THE BOOKS ARE KEPT (the bookkeeping proposal B6; Research 25 F35): each tax office's own rule, read by the Bookkeeping card's "i" (channels/bookkeeping.ts).
    // A UK company keeps them 6 years from the end of its financial year, a UK sole trader at least 5 years after the 31 January deadline; Australia's ATO asks
    // 5 years of every business and names ASIC's 7 for a company.
    figure("records-years", "GB", "Business records kept, a company", "years", 6, SOURCES.ukCompanyRecords, { months: 12 }),
    figure("records-years-self", "GB", "Business records kept, a sole trader or partner", "years", 5, SOURCES.ukSelfEmployedRecordsLength, { months: 12 }),
    figure("records-years", "IE", "Business records kept", "years", 6, SOURCES.ieRecordsLength, { months: 12 }),
    figure("records-years", "US", "Business records kept, as the rule", "years", 3, SOURCES.usRecordsLength, { months: 12 }),
    figure("records-years", "CA", "Business records kept", "years", 6, SOURCES.caRecordsLength, { months: 12 }),
    figure("records-years", "AU", "Business records kept", "years", { business: 5, company: 7 }, SOURCES.auRecordKeeping, { months: 12 }),
    figure("records-years", "NZ", "Business records kept", "years", 7, SOURCES.nzRecordKeeping, { months: 12 }),
    // THE DAYS THE RETURNS ARE DUE (the bookkeeping proposal, change 4; Research 25 F36), read by legal/returnDays.ts for the duty cards' boxes and Key dates.
    // VAT or GST: the period in months and the day after it (GB 1 month and 7 days; IE the 19th of the next month, the 23rd filed on ROS; NZ the 28th of the
    // next month, 7 May and 15 January for the periods to 31 March and 30 November; AU each quarter's own day; CA an annual filer's 3 months, 15 June for an
    // individual with a 31 December year end). Year end: months after it, and the day of that month where the law names one; or a fixed day after the
    // year end the law expects (AU's 30 June, NZ's 31 March); an individual's return a fixed day after the tax year.
    // MAKING TAX DIGITAL FOR INCOME TAX (the bookkeeping proposal, change 6; Research 25 F37): a sole trader whose qualifying income (the business's turnover)
    // passes the line in a tax year uses it from the 6 April a year after that tax year ends. Each value is in force from the day its users start: £50,000
    // for 2024 to 2025 (from 6 April 2026), £30,000 for 2025 to 2026 (from 6 April 2027), £20,000 for 2026 to 2027 (from 6 April 2028).
    {
        id: "mtd-income-tax",
        country: "GB",
        label: "Making Tax Digital for Income Tax, qualifying income over",
        unit: "per tax year",
        values: [{ from: "2026-04-06", value: 50_000 }, { from: "2027-04-06", value: 30_000 }, { from: "2028-04-06", value: 20_000 }],
        source: SOURCES.ukMtdIncomeTaxEligibility,
        checked: "2027-01-02",
        review: { months: 12 }
    },
    figure("vat-return-days", "GB", "VAT Return", "months and days", { periodMonths: 3, dueMonths: 1, dueDays: 7 }, SOURCES.ukVatReturnDeadlines, { months: 12 }),
    figure("vat-return-days", "IE", "VAT return (VAT3)", "day of the next month", { periodMonths: 2, dueDay: 19, onlineDay: 23 }, SOURCES.ieVatPayable, { months: 12 }),
    figure("vat-return-days", "CA", "GST/HST return, an annual filer", "months after the year end", { annualMonths: 3, selfDue: "06-15" }, SOURCES.caGstHstDeadlines, { months: 12 }),
    figure("vat-return-days", "AU", "Business activity statement (BAS)", "day", { quarters: { "09": "10-28", "12": "02-28", "03": "04-28", "06": "07-28" } }, SOURCES.auBasDueDates, { months: 12 }),
    figure("vat-return-days", "NZ", "GST return", "day of the next month", { periodMonths: 2, dueDay: 28, moved: { "03-31": "05-07", "11-30": "01-15" } }, SOURCES.nzFilingGst, { months: 12 }),
    figure("accounts-deadline", "GB", "Annual accounts to Companies House", "months after the year end", { months: 9, firstMonths: 21 }, SOURCES.ukAccountsDeadlines, { months: 12 }),
    figure("company-return-day", "IE", "Corporation Tax return (CT1)", "day of the month after the year end", { months: 9, day: 23 }, SOURCES.ieCorporationTaxFiling, { months: 12 }),
    figure("company-return-day", "US", "Corporation income tax return (Form 1120)", "day of the month after the year end", { months: 4, day: 15 }, SOURCES.usInstructions1120, { months: 12 }),
    figure("s-corporation-return-day", "US", "S corporation income tax return (Form 1120-S)", "day of the month after the year end", { months: 3, day: 15 }, SOURCES.usInstructions1120S, { months: 12 }),
    figure("company-return-day", "CA", "T2 corporation income tax return", "months after the year end", { months: 6 }, SOURCES.caT2Deadline, { months: 12 }),
    figure("company-return-day", "AU", "Company tax return, lodged by the company", "day after a 30 June year end", { yearEnd: "06-30", due: "02-28" }, SOURCES.auIncomeTaxReturn, { months: 12 }),
    figure("company-return-day", "NZ", "Companies income tax return (IR4)", "day after a 31 March balance date", { yearEnd: "03-31", due: "07-07" }, SOURCES.nzReturnsDue7July, { months: 12 }),
    figure("partnership-return-day", "US", "Partnership return (Form 1065)", "day of the month after the year end", { months: 3, day: 15 }, SOURCES.usInstructions1065, { months: 12 }),
    figure("individual-return-day", "GB", "Self Assessment tax return, online", "day after the tax year", { taxYearEnd: "04-05", due: "01-31" }, SOURCES.ukSelfAssessmentDeadlines, { months: 12 }),
    figure("individual-return-day", "IE", "Income tax return (Form 11)", "day after the tax year", { taxYearEnd: "12-31", due: "10-31" }, SOURCES.ieFilingTaxReturn, { months: 12 }),
    figure("individual-return-day", "US", "Individual income tax return (Form 1040)", "day after the tax year", { taxYearEnd: "12-31", due: "04-15" }, SOURCES.usWhenToFile, { months: 12 }),
    figure("individual-return-day", "CA", "Income tax and benefit return, self-employed", "day after the tax year", { taxYearEnd: "12-31", due: "06-15" }, SOURCES.caSelfEmployedDeadlines, { months: 12 }),
    figure("individual-return-day", "AU", "Individual tax return, lodged yourself", "day after the income year", { taxYearEnd: "06-30", due: "10-31" }, SOURCES.auIncomeTaxReturn, { months: 12 }),
    figure("individual-return-day", "NZ", "Individual income tax return (IR3)", "day after the tax year", { taxYearEnd: "03-31", due: "07-07" }, SOURCES.nzReturnsDue7July, { months: 12 }),
    figure("employers-liability-cover", "GB", "Employers' liability insurance, least cover", "per claim", 5_000_000, SOURCES.employersLiability, { months: 12 }),
    // SMALL BUSINESS RATE RELIEF BY NATION (the law by place proposal P4, G4), read for the nation where the business works (PlaceOfWork.ts, figureWhere): England's
    // as "GB"; Wales's and Scotland's from their governments' pages; Northern Ireland's, by net annual value, from its regulations (amended to £15,000 from 2013).
    figure("rate-relief", "GB", "Small business rate relief (England)", "rateable value", { none: 12_000, taper: 15_000 }, SOURCES.smallBusinessRateRelief, { yearlyOn: "04-01" }),
    figure("rate-relief", "GB-WLS", "Small business rates relief (Wales)", "rateable value", { none: 6_000, taper: 12_000 }, SOURCES.walesRateRelief, { yearlyOn: "04-01" }),
    figure("rate-relief", "GB-SCT", "Small Business Bonus Scheme (Scotland)", "rateable value", { none: 12_000, quarter: 15_000, taper: 20_000 }, SOURCES.scotlandRateRelief, { yearlyOn: "04-01" }),
    figure("privacy-turnover", "AU", "Privacy Act, small business line", "annual turnover", 3_000_000, SOURCES.oaicSmallBusiness, { months: 12 }),
    figure("rate-relief", "GB-NIR", "Small Business Rate Relief (Northern Ireland)", "net annual value", { half: 2_000, quarter: 5_000, fifth: 15_000 }, SOURCES.niRateRelief, { yearlyOn: "04-01" }),
    figure("hallmark-weights", "GB", "Hallmarking, least weight", "grams", { gold: 1, silver: 7.78, platinum: 0.5, palladium: 1 }, SOURCES.hallmarkingSummary, { months: 12 }),
    figure("hallmark-weights", "IE", "Hallmarking, least weight", "grams", { gold: 0, silver: 0, platinum: 0, palladium: 0 }, SOURCES.ieHallmarkingAct, { months: 12 },
        "every item, whatever it weighs"),
    figure("cancel-days", "GB", "Right to cancel a sale at a distance", "days", 14, SOURCES.ukCancellationPeriod, { months: 12 }),
    figure("cancel-days", "IE", "Right to cancel a sale at a distance", "days", 14, SOURCES.euCancellationPeriod, { months: 12 }),
    figure("importer-details-until", "GB", "Importer details on the packaging of a toy or protective equipment from the EEA", "last day", "2027-12-31", SOURCES.gbToysImporterDetails, { months: 6 }),
];

/**
 * The figures register: each row with the later of its own `checked` and the day the refresh last read its page and found the value held (Research 25 s5.8,
 * tools/scripts/figures/read.mjs), so a row read again by a machine is due for review a full rhythm later, as one a person read.
 */
export const LEGAL_FIGURES: readonly LegalFigure[] = ROWS.map(row => {
    const read = FIGURES_CHECKED[row.id + "|" + row.country];
    return read && read > row.checked ? { ...row, checked: read } : row;
});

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

/** A place's own row where it has one (a state's or province's, "US-CA", "CA-BC"), else the country's; undefined where neither is held. */
export function legalFigureWhere(id: string, country: string, place: string): LegalFigure | undefined {
    return (place ? legalFigure(id, country + "-" + place) : undefined) ?? legalFigure(id, country);
}

/** A place's own value where it has one (a state's or province's row, "US-CA", "CA-BC"), else the country's: figureOn for the place where the business works. */
export function figureWhere<T = unknown>(id: string, country: string, place: string, date: Date | string): { value: T; from: string; until: string | null } | null {
    return (place ? figureOn<T>(id, country + "-" + place, date) : null) ?? figureOn<T>(id, country, date);
}

/** The value in force on a day, with the day it started and the day the next starts (null when none is known yet); null before the first value or where there is no row. */
export function figureOn<T = unknown>(id: string, country: string, date: Date | string): { value: T; from: string; until: string | null } | null {
    const figure = legalFigure(id, country);
    const day = dayOf(date);
    if (!figure) {
        return null;
    }
    const published = figure.values.filter(entry => !entry.estimate);
    const index = published.filter(entry => entry.from <= day).length - 1;
    if (index < 0) {
        return null;
    }
    return { value: published[index].value as T, from: published[index].from, until: published[index + 1]?.from ?? null };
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

/** What an expected value rests on, from the best supported (Research 25 s5.7; owner, 2026-12-14 10:04 UTC+2: "prioritise 1st the published, and then the
 *  backed and labelled"): the law's formula with the official forecast, an official estimate, the trend of the last rises. */
type Basis = "published" | "formula" | "estimate" | "trend";
const BASIS_ORDER: readonly Basis[] = ["published", "formula", "estimate", "trend"];

/**
 * THE VALUE EXPECTED ON A DAY (Research 25 s5.7): the published value while one is in force. After the last published value has run a year, each later
 * year (on the same day of the year as the last change) takes the best supported value there is: an official estimate for that year where one is held; else,
 * where the law sets the rise by a formula, the formula with the official inflation forecast for the year before; else the trend, the average yearly rise of
 * the last three published changes, band by band. Values are shown to two decimals. `expected` says whether the value is expected, `basis` on what it rests
 * (the weakest step taken); the "i" and the Review say "expected" beside it. null where `figureOn` is null; a value that is not a figure (an edition's name)
 * is never projected.
 */
export function figureExpectedOn<T = unknown>(id: string, country: string, date: Date | string): { value: T; from: string; expected: boolean; basis: Basis } | null {
    const inForce = figureOn<T>(id, country, date);
    const figure = legalFigure(id, country);
    if (!inForce || !figure) {
        return null;
    }
    const asPublished = { value: inForce.value, from: inForce.from, expected: false, basis: "published" as Basis };
    const day = dayOf(date);
    const [year, month, dayOfMonth] = inForce.from.split("-").map(Number);
    const anniversary = (years: number) => dayOf(new Date(year + years, month - 1, dayOfMonth));
    let years = 0;
    while ((inForce.until === null || anniversary(years + 1) < inForce.until) && anniversary(years + 1) <= day) {
        years++;
    }
    const last = bandsOf(inForce.value);
    if (inForce.until !== null || years === 0 || !last) {
        return asPublished;
    }
    const published = figure.values.filter(entry => !entry.estimate);
    const recent = published.slice(-(TREND_CHANGES + 1)).map(entry => bandsOf(entry.value));
    const trendable = recent.length >= 2 && recent.every(entry => entry !== null);
    let current = { ...last };
    let basis: Basis = "published";
    const weaker = (step: Basis) => {
        basis = BASIS_ORDER.indexOf(step) > BASIS_ORDER.indexOf(basis) ? step : basis;
    };
    for (let step = 1; step <= years; step++) {
        const stepYear = year + step;
        const estimate = figure.values.find(entry => entry.estimate && Number(entry.from.slice(0, 4)) === stepYear);
        const inflation = figure.indexation?.forecast[String(stepYear - 1)];
        if (estimate && bandsOf(estimate.value)) {
            current = { ...bandsOf(estimate.value)! };
            weaker("estimate");
        } else if (figure.indexation && inflation !== undefined) {
            const unit = figure.indexation.roundUpTo;
            for (const band of Object.keys(current)) {
                // (Rounded up to the law's step, never lower; the small allowance keeps a product like 18.15 x 1.029 from rounding up a step too far.)
                current[band] = Math.max(current[band], Math.ceil(current[band] * (1 + inflation / 100) / unit - 1e-9) * unit);
            }
            weaker("formula");
        } else if (trendable) {
            for (const band of Object.keys(current)) {
                const rises = recent.slice(1).map((entry, index) => entry![band] / recent[index]![band]);
                current[band] *= rises.reduce((sum, ratio) => sum + ratio, 0) / rises.length;
            }
            weaker("trend");
        } else {
            return asPublished;
        }
    }
    const shown: Record<string, number> = {};
    for (const band of Object.keys(current)) {
        shown[band] = Math.round(current[band] * 100) / 100;
    }
    return { value: (typeof inForce.value === "number" ? shown[""] : shown) as T, from: anniversary(years), expected: true, basis };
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

/**
 * THE TWO MINIMUMS A STAFF CARD'S PAY IS HELD TO (owner, 2026-12-14: "Cannot go lower that the minimum ... If the wadges are above the legal (above 21) no need
 * to ask anything ... between ... just appear a warning message"): `lowest`, the lowest rate the law allows anyone on the day (the youngest band, the
 * apprentice rate, New Zealand's starting-out rate), and `adult`, the rate for the oldest band. null where the register holds no rate for the country.
 */
export function minimumWageRange(country: string, date: Date | string, region?: string): { lowest: number; adult: number } | null {
    const bandsIn = (key: string) => figureExpectedOn<WageBands>("minimum-wage", key, date)?.value;
    const national = bandsIn(country);
    const regional = region ? bandsIn(country + "-" + region) : undefined;
    const ages = [...new Set([...Object.keys(national ?? {}), ...Object.keys(regional ?? {})].filter(key => /^\d+$/.test(key)).map(Number))];
    const adult = minimumWageOn(country, date, 200, { region });
    // (The US youth rate holds only where the state's own rate is no higher than the federal one: Fact Sheet #32.)
    const youthAllowed = adult !== null && national?.["0"] !== undefined && adult <= national["0"];
    const rates = [
        ...ages.map(age => minimumWageOn(country, date, age, { region })),
        minimumWageOn(country, date, 16, { region, apprentice: { firstYear: true } }),
        // (A rate the card names, as New Zealand's starting-out and training rate, is in the national bands under its own key.)
        ...Object.entries(national ?? {}).filter(([key]) => !/^\d+$/.test(key) && key !== "apprentice" && (key !== "youth" || youthAllowed)).map(([, rate]) => rate)
    ].filter((rate): rate is number => rate !== null);
    return adult === null || rates.length === 0 ? null : { lowest: Math.min(...rates, adult), adult };
}

/**
 * THE AGE READ FROM THE PAY (Questions 19 s4.27; owner, 2026-12-14, Questions 20 s19: "No need any age band"): the oldest age band whose minimum the pay an hour
 * meets, named as the law names it ("18 to 20", "21 and over"), so no age is asked. null where the pay meets the adult rate (nothing to say), is under every
 * rate, or the country holds one rate.
 */
export function payBandOf(country: string, date: Date | string, hourly: number | null, region?: string): string | null {
    const bands = figureExpectedOn<WageBands>("minimum-wage", country, date)?.value;
    const adult = minimumWageOn(country, date, 200, { region });
    if (!bands || hourly === null || adult === null || Math.round(hourly * 100) >= Math.round(adult * 100)) {
        return null;
    }
    const ages = Object.keys(bands).filter(key => /^\d+$/.test(key)).map(Number).sort((a, b) => a - b);
    const met = ages.filter(age => (minimumWageOn(country, date, age, { region }) ?? Infinity) * 100 <= Math.round(hourly * 100) + 0.5);
    if (met.length === 0 || ages.length < 2) {
        return null;
    }
    const from = met[met.length - 1];
    const next = ages[ages.indexOf(from) + 1];
    return next === undefined ? from + " and over" : from === 0 ? "under " + next : next - 1 === from ? String(from) : from + " to " + (next - 1);
}

/**
 * THE LEAST PAY IN THE PERIOD TYPED (Questions 19 s4.27): an hour's rate as a week's, a month's or a year's for the card's Working Hours a month; the rate an
 * hour where the pay is Per hour, or the hours are not known.
 */
export function payInPeriod(hourly: number, frequency: string, hoursAMonth = ""): { amount: number; per: "an hour" | "a week" | "a month" | "a year" } {
    const hours = Number.parseFloat(hoursAMonth.replace(/,/g, ""));
    const months = frequency === "weekly" ? 12 / 52 : frequency === "monthly" ? 1 : frequency === "annually" ? 12 : 0;
    if (!(months > 0) || !(hours > 0)) {
        return { amount: hourly, per: "an hour" };
    }
    return { amount: Math.ceil(hourly * hours * months * 100) / 100, per: frequency === "weekly" ? "a week" : frequency === "monthly" ? "a month" : "a year" };
}

/**
 * THE DAY A STARTING RATE ENDS (Questions 19 s4.27), counted from the card's Start date: New Zealand's starting-out rate after 6 months of the job
 * (Employment New Zealand), the US youth wage after 90 calendar days (Fact Sheet #32). null where the country has none or the Start date is not typed.
 */
export function startingRateEnds(country: string, start: string): { day: string; band: "starting-out" | "youth" } | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
        return null;
    }
    const [year, month, day] = start.split("-").map(Number);
    if (country === "NZ") {
        const last = new Date(year, month - 1 + 6 + 1, 0).getDate();
        return { day: dayOf(new Date(year, month - 1 + 6, Math.min(day, last))), band: "starting-out" };
    }
    if (country === "US") {
        return { day: dayOf(new Date(year, month - 1, day + 90)), band: "youth" };
    }
    return null;
}

/**
 * THE PAY "i" OF A STAFF CARD, BY COUNTRY (Questions 19 s4.27; owner, 2026-12-27 07:49 UTC+2: "even the helpful information should be tailored to each country"):
 * what the country's own law adds to its minimum wage, with its source. Empty where it adds nothing.
 */
export function payNotes(country: string, date: Date | string): ({ text: string; source?: undefined } | { text?: undefined; source: Source })[] {
    switch (country) {
        case "GB": return [{ text: "An apprentice under 19, or in the first year of the apprenticeship, can be paid the apprentice rate." }];
        case "NZ": return [{ text: "The starting-out rate holds for a 16 or 17 year old in their first 6 months with you, and the training rate for an employee on recognised training." }];
        case "US": {
            const level = figureOn<number>("salary-level", "US", date)?.value ?? (legalFigure("salary-level", "US")?.values[0].value as number | undefined);
            return [
                { text: "The youth wage, $4.25 an hour, holds for an employee under 20 in their first 90 calendar days, where the state sets no more." },
                { source: SOURCES.usYouthMinimumWage },
                ...(level ? [{ text: "A salaried manager or professional is owed overtime unless paid at least $" + level + " a week." }, { source: SOURCES.usSalaryLevel }] : [])
            ];
        }
        case "AU": return [{ text: "Most jobs are covered by a modern award, whose rates by age and level can be higher: type the award's rate." }, { source: SOURCES.auAboutAwards }];
        default: return [];
    }
}

/** A Staff card's pay an hour: its price where it is paid Per hour, a Monthly price over the hours a month they give; null where neither is known. */
export function hourlyPayOf(cost: { price: string; frequency: string; unit: string }, hoursAMonth = ""): number | null {
    const price = Number.parseFloat(cost.price.replace(/,/g, ""));
    const hours = Number.parseFloat(hoursAMonth.replace(/,/g, ""));
    if (!(price > 0)) {
        return null;
    }
    if (cost.frequency === "per-unit" && cost.unit === "hour") {
        return price;
    }
    const month = payAMonth(cost, hoursAMonth);
    return month !== null && hours > 0 ? month / hours : null;
}

/**
 * A STAFF CARD'S PAY A MONTH (Questions 19 s4.27), whatever period it is typed in: an hour's pay times the Working Hours a month, a week's x 52 / 12, a year's / 12,
 * a month's as it is. null where it is not a pay of these, or an hour's pay has no hours.
 */
export function payAMonth(cost: { price: string; frequency: string; unit: string }, hoursAMonth = ""): number | null {
    const price = Number.parseFloat(cost.price.replace(/,/g, ""));
    const hours = Number.parseFloat(hoursAMonth.replace(/,/g, ""));
    if (!(price > 0)) {
        return null;
    }
    switch (cost.frequency) {
        case "per-unit": return cost.unit === "hour" && hours > 0 ? price * hours : null;
        case "weekly": return price * 52 / 12;
        case "monthly": return price;
        case "annually": return price / 12;
        default: return null;
    }
}

/**
 * THE PERIODS A COUNTRY'S PAY IS TYPED IN (Questions 19 s4.27; owner, 2026-12-27 04:31 UTC+2: "type the payment per hr, month, year (whatever works for each
 * country)"): Great Britain pays by the hour, the month or the year (GOV.UK's National Minimum Wage pay reference period is at most a month); Ireland by all four
 * (Revenue's PAYE weekly and monthly bands); the United States, Canada, Australia and New Zealand by the hour, the week or the year. A card's own saved period
 * stays offered.
 */
export function staffPayPeriods(country: string): readonly string[] {
    switch (country) {
        case "GB": return ["per-unit", "monthly", "annually"];
        case "IE": return ["per-unit", "weekly", "monthly", "annually"];
        case "US": case "CA": case "AU": case "NZ": return ["per-unit", "weekly", "annually"];
        default: return ["per-unit", "weekly", "monthly", "annually"];
    }
}

/**
 * A pay against those minimums: "below" the lowest (raised to it), "under-adult" between the two (legal only for younger staff or apprentices: a warning),
 * else "ok". An hourly pay of null (a monthly pay with no hours) is not judged.
 */
export function payAgainstMinimum(hourly: number | null, range: { lowest: number; adult: number } | null): "below" | "under-adult" | "ok" {
    if (hourly === null || range === null || !(hourly > 0)) {
        return "ok";
    }
    // (To the penny: £12.705 typed is not under £12.71.)
    const pence = Math.round(hourly * 100);
    return pence < Math.round(range.lowest * 100) ? "below" : pence < Math.round(range.adult * 100) ? "under-adult" : "ok";
}

/**
 * WORKING HOURS OVER THE LAW'S WEEK (holidays 9; Questions 19 s4.20): a Staff card's Working Hours a month as a week (52 weeks over 12 months), the hours of
 * it past the country's overtime week, and what those hours add a month: each paid at `times` the regular rate, of which the pay already holds one time.
 * null where the country sets no overtime week, the hours stay within it or the pay an hour is not known.
 */
export function overtimeOf(cost: { price: string; frequency: string; unit: string }, hoursAMonth: string, country: string, date: Date | string, place = ""): { weekly: number; limit: number; times: number; overMonth: number; extra: number } | null {
    const week = overtimeRuleOf(country, place, date);
    const hours = Number.parseFloat(hoursAMonth.replace(/,/g, ""));
    if (!week || !(hours > 0)) {
        return null;
    }
    const weekly = hours * 12 / 52;
    const hourly = hourlyPayOf(cost, hoursAMonth);
    if (weekly <= week.hours + 0.005 || hourly === null) {
        return null;
    }
    const overMonth = (weekly - week.hours) * 52 / 12;
    return { weekly, limit: week.hours, times: week.times, overMonth, extra: Math.round(overMonth * overtimePremium(week, hourly, country, place, date) * 100) / 100 };
}

/** The overtime rule where the business works (the place's row first, the country's after: "CA" is Ontario's); null where the law sets none. */
export function overtimeRuleOf(country: string, place: string, date: Date | string): OvertimeRule | null {
    for (const key of place ? [country + "-" + place, country] : [country]) {
        const figure = legalFigure("overtime-week", key);
        if (figure) {
            return figureOn<OvertimeRule>("overtime-week", key, date)?.value ?? (figure.values[0].value as OvertimeRule);
        }
    }
    return null;
}

/** What an overtime hour adds over its pay at the regular rate: `times` less one of it, or, where the rule pays `times` the minimum wage, what that is above it. */
export function overtimePremium(rule: OvertimeRule, hourly: number, country: string, place: string, date: Date | string): number {
    if (rule.ofMinimum) {
        const least = minimumWageRange(country, date, place)?.adult ?? 0;
        return Math.max(0, least * rule.times - hourly);
    }
    return hourly * (rule.times - 1);
}

/** A day as the app shows it: "1 Apr 2026". */
function shownDay(day: string): string {
    return new Date(day + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * The least paid leave an employee has a year, in weeks (the time budget, T2; Questions 19 s4.8): a Staff card's Time Off never goes under it. The value in
 * force on the day, or the one read on the register's day where the day is earlier (the law held then is not in the register); null where none is held.
 */
export function leastTimeOffWeeks(country: string, date: Date | string, place = ""): number | null {
    const figure = legalFigureWhere("annual-leave-least", country, place);
    if (!figure) {
        return null;
    }
    return figureOn<number>("annual-leave-least", figure.country, date)?.value ?? (figure.values[0].value as number);
}

/** One dated part of a figure as an "i" lays it out (Interface 9 s8.9): its heading, then one row a value, each led by whom it is for. */
export interface FigurePeriod {
    /** "From 1 Apr 2026", "In force on 19 Nov 2026", "Expected from 1 Apr 2028"; empty for a lone value whose start the source does not give. */
    heading: string;
    /** One value a row: whom it is for first ("21 and over"), then the value ("£12.71"); a figure of one value has an empty label. */
    rows: { label: string; value: string }[];
    /** What an expected value rests on, a sentence under its rows. */
    basis?: string;
}

/** A law's figure laid out for the "i" (Interface 9 s8.9): drawn by InfoNote as its name, dated parts with one value a row, then its lines. */
export interface FigurePoint { title: string; figure: { periods: FigurePeriod[]; note?: string; checked?: string } }

/**
 * THE DATED PARTS OF A FIGURE (Research 25 s5.3; Interface 9 s8.9, owner 2026-12-27: "The information should be well structured. The app pays attention to
 * accessibility and to people with dyslexia and other reading problems"): the value in force on the day under the day it started, then the next published value
 * under its own day, or, after the last published one, the expected value under "Expected from" with what it rests on. `rows` writes one value as rows, whom
 * each is for first. Empty where the register holds no value on that day.
 */
export function figurePeriods<T>(id: string, country: string, date: Date | string, rows: (value: T) => { label: string; value: string }[]): FigurePeriod[] {
    const figure = legalFigure(id, country);
    const inForce = figureOn<T>(id, country, date);
    const expected = figureExpectedOn<T>(id, country, date);
    if (!figure || !inForce || !expected) {
        return [];
    }
    if (expected.expected) {
        const published = figure.values.filter(entry => !entry.estimate).length;
        const basis = expected.basis === "formula" ? figure.indexation!.basis
            : expected.basis === "estimate" ? "The " + figure.values.filter(entry => entry.estimate && entry.from <= expected.from).reverse()[0].estimate!.source.publisher + "'s estimate"
            : "The average of the last " + Math.min(TREND_CHANGES, published - 1) + " rises";
        return [{ heading: "Expected from " + shownDay(expected.from), rows: rows(expected.value), basis: basis.charAt(0).toUpperCase() + basis.slice(1) + "." }];
    }
    const next = inForce.until ? figure.values.find(entry => entry.from === inForce.until) : undefined;
    // (A value whose start the source does not give has no day of its own to head it: alone, it stands under no heading, the check day saying when it was
    // found in force; beside a next value it reads "In force on" that day.)
    const unknown = figure.values.find(entry => entry.from === inForce.from)?.startKnown === false;
    const start = unknown ? (next ? "In force on " + shownDay(figure.checked) : "") : "From " + shownDay(inForce.from);
    return [
        { heading: start, rows: rows(inForce.value) },
        ...(next ? [{ heading: "From " + shownDay(next.from), rows: rows(next.value as T) }] : [])
    ];
}

/** The day a figure's row was last checked, as the "i" says it: "Checked 14 Dec 2026." Empty where there is no row. */
export function figureChecked(id: string, country: string): string {
    const figure = legalFigure(id, country);
    return figure ? "Checked " + shownDay(figure.checked) + "." : "";
}

/**
 * WHAT A FIGURE'S DATES SAY IN ONE LINE, for a list that has no room for rows (the Workbook's Review): the same parts as `figurePeriods`, each its own short
 * sentence. `shown` writes one value as the place shows it ("£12.71"). Empty where the register holds no value on that day.
 *   "In force from 1 Apr 2026. From 1 Apr 2027: £13.21. Checked 14 Dec 2026."
 *   "Expected from 1 Apr 2028. The average of the last 3 rises. Checked 14 Dec 2026."
 */
export function figureNote<T>(id: string, country: string, date: Date | string, shown: (value: T) => string): string {
    const periods = figurePeriods<T>(id, country, date, value => [{ label: "", value: shown(value) }]);
    if (!periods.length) {
        return "";
    }
    const [first, next] = periods;
    const opening = first.basis ? first.heading + ". " + first.basis : first.heading ? first.heading.replace(/^From /, "In force from ") + "." : "In force on " + shownDay(legalFigure(id, country)!.checked) + ".";
    return opening + (next ? " " + next.heading + ": " + next.rows[0].value + "." : "") + " " + figureChecked(id, country);
}

/**
 * The day a row is next due for review: the first review day after its last check, or, where sooner, the day its next dated value starts (a published one
 * or an official estimate, after the last check). A law whose change date is known is read on that day, so a page a machine cannot read reaches a person
 * then too (owner, 2026-12-27: "if we know when they are going to change ... the best is to check it on that date. Otherwise checks could run periodically").
 */
export function nextReview(figure: LegalFigure): string {
    const periodic = periodicReview(figure);
    const change = figure.values.map(entry => entry.from).filter(from => from > figure.checked).sort()[0];
    return change && change < periodic ? change : periodic;
}

/** The first review day after a row's last check, from its review period alone. */
function periodicReview(figure: LegalFigure): string {
    const [year, month, day] = figure.checked.split("-").map(Number);
    if ("months" in figure.review) {
        // (Kept inside its month: a row checked on 31 August is due on the last day of February, not in March.)
        const last = new Date(year, month - 1 + figure.review.months + 1, 0).getDate();
        return dayOf(new Date(year, month - 1 + figure.review.months, Math.min(day, last)));
    }
    const sameYear = year + "-" + figure.review.yearlyOn;
    return sameYear > figure.checked ? sameYear : (year + 1) + "-" + figure.review.yearlyOn;
}

/** The rows whose review day has come (on or before `today`), soonest first. */
export function figuresDue(today: Date | string, figures: readonly LegalFigure[] = LEGAL_FIGURES): LegalFigure[] {
    const day = dayOf(today);
    return figures.filter(figure => nextReview(figure) <= day).sort((a, b) => nextReview(a).localeCompare(nextReview(b)));
}
