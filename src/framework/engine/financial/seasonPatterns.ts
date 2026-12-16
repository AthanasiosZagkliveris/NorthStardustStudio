import { schemeKeyOf } from "../ActivityClassification.ts";
import { SOURCES, type Source } from "../Sources.ts";
import type { BusinessCustomerSegmentValue } from "../answers/AnswerBusinessFoundation.ts";
import { effectiveProfileAnswers } from "../answers/EffectiveAnswers.ts";

/**
 * USUAL MONTHS BY KIND OF BUSINESS (S1 of the merged time and cost plan, 2026-12-16; Questions 19 s4.22): a new business has no past sales, so its Seasons
 * row starts from the published pattern of its kind of business, the way statistics offices measure it to take it out of their headline figures. The
 * patterns are the U.S. Census Bureau's 2026 factors for retail and food services (1.00 a usual month, January first). Weather-led patterns move six
 * months in Australia and New Zealand; Christmas-led ones do not. Kinds of business the Census does not measure have no pattern: their row stays usual.
 */
interface SeasonPattern {
    id: string;
    /** The kind of business, as the Seasons line names it: "From the pattern for <name>". */
    name: string;
    /** January first. */
    factors: readonly number[];
    /** Follows the weather (gardens, building), so it moves six months south of the equator. */
    weather?: boolean;
}

export const SEASON_PATTERNS: readonly SeasonPattern[] = [
    { id: "clothing", name: "clothing shops", factors: [0.756, 0.804, 0.961, 0.934, 1.046, 0.944, 0.994, 1.030, 0.892, 0.973, 1.103, 1.556] },
    { id: "jewellery", name: "jewellery shops", factors: [0.779, 0.913, 0.831, 0.876, 1.059, 0.896, 0.865, 0.861, 0.867, 0.913, 0.977, 2.147] },
    { id: "hobby", name: "sports, hobby, toy and book shops", factors: [0.842, 0.789, 0.953, 0.902, 0.988, 0.992, 0.998, 1.088, 0.947, 0.949, 1.079, 1.450] },
    { id: "home", name: "furniture and home furnishings shops", factors: [0.903, 0.901, 1.017, 0.970, 1.017, 0.995, 1.022, 1.018, 1.016, 1.002, 1.057, 1.075] },
    { id: "garden", name: "building and garden suppliers", factors: [0.819, 0.788, 1.005, 1.112, 1.134, 1.128, 1.075, 1.007, 0.999, 1.039, 0.950, 0.945], weather: true },
    { id: "food-shops", name: "food and drink shops", factors: [0.993, 0.904, 0.983, 0.974, 1.037, 0.987, 1.030, 1.008, 0.977, 1.016, 1.000, 1.083] },
    { id: "health", name: "health and personal care shops", factors: [0.975, 0.921, 1.014, 0.988, 0.987, 1.002, 0.994, 0.982, 1.009, 1.040, 0.967, 1.123] },
    { id: "online", name: "online and mail-order shops", factors: [0.909, 0.873, 0.987, 0.970, 0.977, 0.987, 0.996, 0.959, 0.952, 1.007, 1.121, 1.274] },
    { id: "food-service", name: "cafés, restaurants and bars", factors: [0.922, 0.909, 1.028, 1.002, 1.076, 1.020, 1.029, 1.032, 0.990, 1.034, 0.953, 1.000] },
    { id: "general", name: "general shops", factors: [0.917, 0.865, 0.986, 0.958, 1.042, 0.979, 1.001, 1.022, 0.943, 1.019, 1.045, 1.214] }
];

export const SEASON_PATTERN_SOURCE: Source = SOURCES.censusSeasonalFactors;

/**
 * Activity code beginnings, by scheme, for each pattern: those who make the goods and those who sell them. Checked in order, the longest beginning first
 * within a scheme; the first match wins. SIC and NACE (GB, IE, and ISIC elsewhere) share their divisions; NAICS 2017 and 2022 codes both match.
 */
const MATCHES: Readonly<Record<"sic" | "naics" | "anzsic", readonly (readonly [string, string])[]>> = {
    sic: [
        ["4771", "clothing"], ["4772", "clothing"], ["14", "clothing"], ["15", "clothing"],
        ["4777", "jewellery"], ["3212", "jewellery"], ["3213", "jewellery"],
        ["476", "hobby"], ["323", "hobby"], ["324", "hobby"],
        ["4759", "home"], ["4753", "home"], ["1392", "home"], ["1393", "home"], ["31", "home"],
        ["4752", "garden"], ["813", "garden"], ["41", "garden"], ["42", "garden"], ["43", "garden"],
        ["472", "food-shops"], ["4711", "food-shops"], ["10", "food-shops"], ["11", "food-shops"],
        ["4773", "health"], ["4774", "health"], ["4775", "health"], ["2042", "health"],
        ["4791", "online"],
        ["56", "food-service"],
        ["47", "general"]
    ],
    naics: [
        ["448", "clothing"], ["4581", "clothing"], ["4582", "clothing"], ["315", "clothing"], ["316", "clothing"],
        ["44831", "jewellery"], ["45831", "jewellery"], ["33991", "jewellery"],
        ["451", "hobby"], ["4591", "hobby"], ["4592", "hobby"], ["33992", "hobby"], ["33993", "hobby"],
        ["442", "home"], ["449", "home"], ["314", "home"], ["337", "home"],
        ["444", "garden"], ["5617", "garden"], ["23", "garden"],
        ["445", "food-shops"], ["311", "food-shops"], ["312", "food-shops"],
        ["446", "health"], ["456", "health"], ["3256", "health"],
        ["4541", "online"],
        ["722", "food-service"],
        ["452", "general"], ["455", "general"], ["453", "general"], ["459", "general"]
    ],
    anzsic: [
        ["425", "clothing"], ["135", "clothing"],
        ["4253", "jewellery"], ["2591", "jewellery"],
        ["424", "hobby"], ["2592", "hobby"],
        ["421", "home"], ["2511", "home"], ["2512", "home"], ["2513", "home"], ["2519", "home"], ["1333", "home"],
        ["4231", "garden"], ["4232", "garden"], ["30", "garden"], ["31", "garden"], ["32", "garden"],
        ["41", "food-shops"], ["11", "food-shops"], ["12", "food-shops"],
        ["4271", "health"],
        ["431", "online"],
        ["45", "food-service"],
        ["42", "general"]
    ]
};

/** The pattern the Organisation's activity code points to, in the country's scheme; null where none matches. */
export function seasonPatternOf(country: string, activityCode: string): SeasonPattern | null {
    const digits = (activityCode ?? "").replace(/[^0-9]/g, "");
    if (digits.length < 2) {
        return null;
    }
    const key = schemeKeyOf(country);
    const scheme = key === "us" || key === "ca" ? "naics" : key === "au" || key === "nz" ? "anzsic" : "sic";
    const matches = [...MATCHES[scheme]].sort((a, b) => b[0].length - a[0].length);
    const id = matches.find(([start]) => digits.startsWith(start))?.[1];
    return SEASON_PATTERNS.find(pattern => pattern.id === id) ?? null;
}

/** South of the equator, where weather-led patterns move six months. */
const SOUTH = ["AU", "NZ"];

/** The pattern's 12 months for the country, as whole percentages (100 a usual month), January first: the Seasons row's cells. */
export function seasonPatternCells(pattern: SeasonPattern, country: string): string[] {
    const shift = pattern.weather && SOUTH.includes(country) ? 6 : 0;
    return Array.from({ length: 12 }, (_, at) => String(Math.round(pattern.factors[(at + shift) % 12] * 100)));
}

/** Whether a Segment's customers buy around seasons and holidays: one of its Profiles says so (D3, as its card shows it). */
export function segmentIsSeasonal(segment: BusinessCustomerSegmentValue): boolean {
    return segment.profiles.some(profile => (effectiveProfileAnswers(profile, segment, undefined).d3 ?? []).includes("around-seasons-holidays"));
}

/** Where the Organisation is and what it does: its country and its first activity code, as the Legal Entity records them or as the cards read them. */
export interface SeasonPlace {
    country?: string;
    activities?: readonly { code: string }[];
    activityCode?: string;
}

/**
 * The Seasons row an Offering starts from: its kind of business's pattern for the country, where its Segment's customers buy around seasons and holidays
 * and the activity code points to a pattern; null otherwise (a usual row).
 */
export function offeringSeasonStart(segments: readonly BusinessCustomerSegmentValue[], offeringId: string, place: SeasonPlace | undefined): { pattern: SeasonPattern; cells: string[] } | null {
    const segment = segments.find(entry => entry.offerings.some(offering => offering.id === offeringId));
    if (!segment || !place || !segmentIsSeasonal(segment)) {
        return null;
    }
    const country = place.country ?? "";
    const pattern = seasonPatternOf(country, place.activities?.[0]?.code ?? place.activityCode ?? "");
    return pattern ? { pattern, cells: seasonPatternCells(pattern, country) } : null;
}
