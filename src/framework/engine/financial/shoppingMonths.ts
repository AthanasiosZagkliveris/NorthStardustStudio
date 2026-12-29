/*
 * THE YEAR'S SHOPPING PATTERN (owner, 2026-12-29 01:01 UTC+2: "sales forecast during a year, based on special days and periods (christmas, etc)"; his go 01:05
 * UTC+2, "Start working on it"; Questions 18 s3, M1).
 *
 * How a country's shoppers spread their spending on goods for the home over the calendar months, from the official retail figures not adjusted for the
 * seasons: Christmas, Black Friday and the sales show in them as they fall in each country. A Physical product sold to people (a Segment that is not of
 * businesses) follows the pattern. Its yearly total stays the same, because the twelve factors average one. The months an event card runs keep their own
 * sales on top (withDated), so a fair is never counted twice. Sales to businesses, services and subscriptions stay level.
 *
 * Only a series read from the country's own statistics office is used. A country without one stays level, and the "i" says so.
 */

/** One country's series: the monthly figures, January to December, for each year read, and its source. */
interface ShoppingSeries {
    years: readonly (readonly number[])[];
    source: string;
}

const SERIES: Readonly<Record<string, ShoppingSeries>> = {
    // ONS, Retail Sales Index, household goods, value, not seasonally adjusted (EAWP), 2023 to 2025. Opened 28 December 2026.
    GB: {
        years: [
            [96.5, 92.2, 94.3, 97.5, 95.6, 93.7, 98.6, 97.1, 96.3, 104.6, 130.4, 114.8],
            [96.0, 92.4, 94.6, 93.6, 95.7, 90.7, 96.8, 93.6, 95.8, 104.9, 121.2, 123.4],
            [95.2, 97.1, 96.3, 100.0, 95.3, 95.1, 101.9, 97.9, 99.4, 109.3, 130.4, 120.9]
        ],
        source: "Office for National Statistics, Retail Sales Index, household goods, not seasonally adjusted, 2023 to 2025"
    },
    // US Census Bureau, Monthly Retail Trade, furniture and home furnishings stores (NAICS 442), not adjusted, $ million, 2023 to 2025. Opened 28 December 2026.
    US: {
        years: [
            [10747, 10286, 11636, 10451, 11081, 10845, 10498, 11195, 10557, 10157, 11383, 10965],
            [9255, 9600, 10214, 9772, 10507, 9950, 10462, 10949, 10369, 10504, 11644, 11800],
            [9826, 9821, 10860, 10509, 10997, 10368, 11075, 10941, 10232, 10475, 11068, 11175]
        ],
        source: "US Census Bureau, Monthly Retail Trade, furniture and home furnishings stores, not adjusted, 2023 to 2025"
    }
};

/**
 * The twelve factors, January to December, that spread a level month over the year for the country: each year's months over that year's average, then
 * the years averaged. Null where the country has no series, so its sales stay level.
 */
export function shoppingMonths(country: string): number[] | null {
    const series = SERIES[country];
    if (!series) {
        return null;
    }
    const factors = new Array<number>(12).fill(0);
    series.years.forEach(year => {
        const average = year.reduce((sum, value) => sum + value, 0) / 12;
        year.forEach((value, month) => { factors[month] += value / average / series.years.length; });
    });
    return factors;
}

/** The line under Expected Sales for a Physical product sold to people: how the months spread, or that they stay level and why. */
export function shoppingMonthsLine(country: string): string {
    const source = shoppingMonthsSource(country);
    return source
        ? "Busy and quiet months follow how shoppers here spend on goods for the home, the year's total the same (" + source + ")."
        : "Every month sells the same: the official monthly figures for this country are not in Tiles yet.";
}

/** The source of the country's pattern, for the "i"; null where its sales stay level. */
export function shoppingMonthsSource(country: string): string | null {
    return SERIES[country]?.source ?? null;
}
