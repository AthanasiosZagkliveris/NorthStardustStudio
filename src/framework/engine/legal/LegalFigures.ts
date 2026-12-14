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
    source: Source;
    /** The day the values were last read from the source (YYYY-MM-DD). */
    checked: string;
    review: Review;
}

/** The UK minimum wage's age bands (gov.uk): 21 and over (the National Living Wage), 18 to 20, under 18, and the apprentice rate. */
interface MinimumWageBands {
    "21+": number;
    "18-20": number;
    "under-18": number;
    apprentice: number;
}

export const LEGAL_FIGURES: readonly LegalFigure[] = [
    {
        id: "minimum-wage",
        country: "GB",
        label: "Minimum wage",
        unit: "per hour",
        // (The rates from 1 April 2027 were published with the 2026 Budget and are already on the page.)
        values: [
            { from: "2024-04-01", value: { "21+": 11.44, "18-20": 8.6, "under-18": 6.4, apprentice: 6.4 } satisfies MinimumWageBands },
            { from: "2025-04-01", value: { "21+": 12.21, "18-20": 10, "under-18": 7.55, apprentice: 7.55 } satisfies MinimumWageBands },
            { from: "2026-04-01", value: { "21+": 12.71, "18-20": 10.85, "under-18": 8, apprentice: 8 } satisfies MinimumWageBands },
            { from: "2027-04-01", value: { "21+": 13.21, "18-20": 11.27, "under-18": 8.31, apprentice: 8.31 } satisfies MinimumWageBands, published: "2026-10-28" }
        ],
        source: SOURCES.ukMinimumWage,
        checked: "2026-12-14",
        // (Announced in the autumn Budget, in force each 1 April: read again each December.)
        review: { yearlyOn: "12-01" }
    }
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
 * The hourly minimum wage that applies on a day to someone of an age (gov.uk: the apprentice rate for an apprentice under 19, or 19 or over in the first year of
 * the apprenticeship; otherwise the rate for the age), as expected on that day (`figureExpectedOn`). null where the country has no row yet.
 */
export function minimumWageOn(country: string, date: Date | string, age: number, apprentice?: { firstYear: boolean }): number | null {
    const bands = figureExpectedOn<MinimumWageBands>("minimum-wage", country, date)?.value;
    if (!bands) {
        return null;
    }
    if (apprentice && (age < 19 || apprentice.firstYear)) {
        return bands.apprentice;
    }
    return age >= 21 ? bands["21+"] : age >= 18 ? bands["18-20"] : bands["under-18"];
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
