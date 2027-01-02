import { easterSunday } from "./PublicHolidays.ts";

/*
    THE YEAR'S PERIODS REGISTER (the proposal "Busy & quiet periods in the forecast", B1; owner's go 2027-01-02 17:30 UTC+2, "ok, start working on the
    proposal"; Questions 18 s3, Research 25): the gift periods, sale weeks, school terms, filing deadlines, budget year ends and festivals of each country, kept
    like the public holidays register beside it (PublicHolidays.ts). Each period is a RULE (a fixed date, the nth weekday of a month, days from Easter, days
    after US Thanksgiving) or, where a source sets it year by year, a list of DATES (Eid, Diwali, Lunar New Year, New Zealand's school terms). Each cites its
    page, the day it was read and its review day. The app works the dates out itself, offline.

    A period moves no month by itself: the official monthly figures (shoppingMonths.ts) carry the size. The register gives the Offering's months line its "i":
    which dates bring the buying, as its demand pattern (demandPattern.ts) names them.

    THE FESTIVALS NAMED (the chosen rule, an assumption the owner can change; the proposal, "The two rules chosen"): every religion the country's census counts as
    a group of its own has its festivals named, with its census share beside it. The grouping is the census's own, so the app sets no threshold. The US census
    asks no question on religion, so the US lists Christmas and Easter only through the shop figures. The app never asks a founder about customers' beliefs.

    Updating: read the source again, correct the rule or add the next year's dates, set `checked`, and merge. `yearPeriodsDue` lists the periods whose review
    day has passed (the nightly "figures due" check, Research 25 s5.4).
*/

/** What a period does to buying: gifts and sales lift it, school terms and deadlines time it, budget year ends time a public buyer's orders. */
export type PeriodKind = "gift" | "sale" | "school" | "deadline" | "budget" | "festival";

interface PeriodSource {
    publisher: string;
    title: string;
    url: string;
    /** The day the page was read (YYYY-MM-DD). */
    checked: string;
}

interface YearPeriodRule {
    id: string;
    name: string;
    kind: PeriodKind;
    countries: readonly string[];
    /** The first day in a year (YYYY-MM-DD), or null where the source has not set that year yet. */
    on: (year: number) => string | null;
    /** How many days it runs (1: one day). */
    days?: number;
    /** A list set year by year: the last day of each year's run, where it differs from `days`. */
    until?: (year: number) => string | null;
    /** The census group that keeps a festival, by country, with its share of the people (%). */
    share?: Readonly<Record<string, { group: string; percent: number }>>;
    /** Its page, or each country's. */
    source: PeriodSource | Readonly<Record<string, PeriodSource>>;
    /** Read again once a year on this day ("MM-DD"). */
    reviewOn: string;
}

/** One period in one year, as the "i" names it. */
interface YearPeriod {
    id: string;
    name: string;
    kind: PeriodKind;
    start: string;
    end: string;
    share?: { group: string; percent: number };
    source: PeriodSource;
}

/* ---------- Dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");
const dayOfWeek = (date: string) => new Date(date + "T00:00:00Z").getUTCDay();
function addDays(date: string, days: number): string {
    const at = new Date(date + "T00:00:00Z");
    at.setUTCDate(at.getUTCDate() + days);
    return at.toISOString().slice(0, 10);
}
const SUN = 0, MON = 1, THU = 4;
const fixed = (monthDay: string) => (year: number) => year + "-" + monthDay;
const nth = (n: number, weekday: number, month: number) => (year: number) => {
    const first = year + "-" + pad(month) + "-01";
    return addDays(first, ((weekday - dayOfWeek(first) + 7) % 7) + (n - 1) * 7);
};
const easter = (days: number) => (year: number) => addDays(easterSunday(year), days);
/** Days after US Thanksgiving, the fourth Thursday of November (1: Black Friday). */
const afterThanksgiving = (days: number) => (year: number) => addDays(nth(4, THU, 11)(year), days);
const dated = (dates: Readonly<Record<number, string>>) => (year: number) => dates[year] ? year + "-" + dates[year] : null;

/* ---------- Sources ---------- */

const READ = "2027-01-02";
const SHOP_SERIES: Readonly<Record<string, PeriodSource>> = {
    GB: { publisher: "Office for National Statistics", title: "Retail sales, Great Britain, not seasonally adjusted", url: "https://www.ons.gov.uk/businessindustryandtrade/retailindustry/datasets/retailsalesindexreferencetables", checked: "2026-12-28" },
    IE: { publisher: "Central Statistics Office", title: "Retail Sales Index (RSM08), value unadjusted", url: "https://data.cso.ie/table/RSM08", checked: "2026-12-29" },
    US: { publisher: "US Census Bureau", title: "Monthly Retail Trade, sales not adjusted", url: "https://www.census.gov/retail/sales.html", checked: "2026-12-28" },
    CA: { publisher: "Statistics Canada", title: "Retail trade sales by industry (20-10-0056-01), unadjusted", url: "https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2010005601", checked: "2026-12-29" },
    AU: { publisher: "Australian Bureau of Statistics", title: "Mid-year sales boost retail turnover", url: "https://www.abs.gov.au/media-centre/media-releases/mid-year-sales-boost-retail-turnover", checked: "2026-12-29" },
    NZ: { publisher: "Stats NZ", title: "Electronic card transactions, actual values by industry group", url: "https://www.stats.govt.nz/information-releases/electronic-card-transactions-november-2026/", checked: "2026-12-29" }
};
const CENSUS: Readonly<Record<string, PeriodSource>> = {
    GB: { publisher: "Office for National Statistics", title: "Religion, England and Wales: Census 2021", url: "https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/religion/bulletins/religionenglandandwales/census2021", checked: "2026-12-29" },
    IE: { publisher: "Central Statistics Office", title: "Census 2022, population by religion (F5071)", url: "https://data.cso.ie/table/F5071", checked: READ },
    CA: { publisher: "Statistics Canada", title: "The Canadian census: religion, The Daily, 26 October 2022", url: "https://www150.statcan.gc.ca/n1/daily-quotidien/221026/dq221026b-eng.htm", checked: "2026-12-29" },
    AU: { publisher: "Australian Bureau of Statistics", title: "2021 Census shows changes in Australia's religious diversity", url: "https://www.abs.gov.au/media-centre/media-releases/2021-census-shows-changes-australias-religious-diversity", checked: "2026-12-29" },
    NZ: { publisher: "Stats NZ", title: "2023 Census, religious affiliation", url: "https://www.stats.govt.nz/tools/aotearoa-data-explorer/", checked: READ }
};
/** The festival dates set each year, from a university's calendar of observances. */
const OBSERVANCES: PeriodSource = { publisher: "Toronto Metropolitan University", title: "Religious, Indigenous and spiritual observances: 2027 calendar", url: "https://www.torontomu.ca/humanrights/religious-indigenous-and-spiritual-observances/2027-calendar/", checked: READ };
const US_FEATURES: PeriodSource = { publisher: "US Census Bureau", title: "Facts for Features", url: "https://www.census.gov/newsroom/facts-for-features.html", checked: READ };

/** The census groups and their festivals (share of the people, %). The Christian share names Easter: Christmas is a gift period in every country. */
const CHRISTIAN = { GB: { group: "Christian", percent: 46.2 }, IE: { group: "Christian", percent: 75.9 }, CA: { group: "Christian", percent: 53.3 }, AU: { group: "Christian", percent: 43.9 }, NZ: { group: "Christian", percent: 34.7 } };
const MUSLIM = { GB: { group: "Muslim", percent: 6.5 }, IE: { group: "Muslim", percent: 1.6 }, CA: { group: "Muslim", percent: 4.9 }, AU: { group: "Muslim", percent: 3.2 }, NZ: { group: "Muslim", percent: 1.4 } };
const HINDU = { GB: { group: "Hindu", percent: 1.7 }, IE: { group: "Hindu", percent: 0.6 }, CA: { group: "Hindu", percent: 2.3 }, AU: { group: "Hindu", percent: 2.7 }, NZ: { group: "Hindu", percent: 2.8 } };
const SIKH = { GB: { group: "Sikh", percent: 0.9 }, CA: { group: "Sikh", percent: 2.1 }, AU: { group: "Sikh", percent: 0.8 }, NZ: { group: "Sikh", percent: 1.1 } };
const BUDDHIST = { GB: { group: "Buddhist", percent: 0.5 }, IE: { group: "Buddhist", percent: 0.2 }, CA: { group: "Buddhist", percent: 1.0 }, AU: { group: "Buddhist", percent: 2.4 }, NZ: { group: "Buddhist", percent: 0.9 } };
const JEWISH = { GB: { group: "Jewish", percent: 0.5 }, CA: { group: "Jewish", percent: 0.9 }, AU: { group: "Jewish", percent: 0.4 }, NZ: { group: "Jewish", percent: 0.1 } };
const ORTHODOX = { IE: { group: "Orthodox", percent: 2.0 } };
const festivalSource = (share: Readonly<Record<string, unknown>>): PeriodSource => ({ ...OBSERVANCES, title: OBSERVANCES.title + ", with each census's share (" + Object.keys(share).map(country => CENSUS[country]?.publisher).join(", ") + ")" });

const ALL = ["GB", "IE", "US", "CA", "AU", "NZ"] as const;

/* ---------- The register ---------- */

export const YEAR_PERIODS: readonly YearPeriodRule[] = [
    // Gift periods and sale weeks: the shop figures show them in every country.
    { id: "christmas", name: "Christmas", kind: "gift", countries: ALL, on: fixed("12-01"), until: fixed("12-24"), source: SHOP_SERIES, reviewOn: "12-01" },
    { id: "black-friday", name: "Black Friday to Cyber Monday", kind: "sale", countries: ALL, on: afterThanksgiving(1), days: 4, source: SHOP_SERIES, reviewOn: "12-01" },
    { id: "boxing-day", name: "Boxing Day & January sales", kind: "sale", countries: ["GB", "CA", "AU", "NZ"], on: fixed("12-26"), days: 14, source: SHOP_SERIES, reviewOn: "12-01" },
    { id: "st-stephens-day", name: "St Stephen's Day & January sales", kind: "sale", countries: ["IE"], on: fixed("12-26"), days: 14, source: SHOP_SERIES.IE, reviewOn: "12-01" },
    { id: "eofy-sales", name: "End of financial year sales", kind: "sale", countries: ["AU"], on: fixed("06-01"), until: fixed("06-30"), source: SHOP_SERIES.AU, reviewOn: "12-01" },
    { id: "thanksgiving-us", name: "Thanksgiving", kind: "gift", countries: ["US"], on: nth(4, THU, 11), source: US_FEATURES, reviewOn: "12-01" },
    { id: "thanksgiving-ca", name: "Thanksgiving", kind: "gift", countries: ["CA"], on: nth(2, MON, 10), source: SHOP_SERIES.CA, reviewOn: "12-01" },
    { id: "valentines-us", name: "Valentine's Day", kind: "gift", countries: ["US"], on: fixed("02-14"), source: US_FEATURES, reviewOn: "12-01" },
    { id: "mothers-day-us", name: "Mother's Day", kind: "gift", countries: ["US"], on: nth(2, SUN, 5), source: US_FEATURES, reviewOn: "12-01" },
    { id: "fathers-day-us", name: "Father's Day", kind: "gift", countries: ["US"], on: nth(3, SUN, 6), source: US_FEATURES, reviewOn: "12-01" },
    { id: "halloween-us", name: "Halloween", kind: "gift", countries: ["US"], on: fixed("10-31"), source: US_FEATURES, reviewOn: "12-01" },
    // Festivals, for each religion the census counts as a group of its own.
    { id: "easter", name: "Easter", kind: "festival", countries: ["GB", "IE", "CA", "AU", "NZ"], on: easter(0), share: CHRISTIAN, source: festivalSource(CHRISTIAN), reviewOn: "12-01" },
    { id: "orthodox-christmas", name: "Orthodox Christmas", kind: "festival", countries: ["IE"], on: fixed("01-07"), share: ORTHODOX, source: festivalSource(ORTHODOX), reviewOn: "12-01" },
    { id: "eid-al-fitr", name: "Eid al-Fitr", kind: "festival", countries: Object.keys(MUSLIM), on: dated({ 2027: "03-09" }), share: MUSLIM, source: festivalSource(MUSLIM), reviewOn: "12-01" },
    { id: "eid-al-adha", name: "Eid al-Adha", kind: "festival", countries: Object.keys(MUSLIM), on: dated({ 2027: "05-16" }), share: MUSLIM, source: festivalSource(MUSLIM), reviewOn: "12-01" },
    { id: "diwali", name: "Diwali", kind: "festival", countries: Object.keys(HINDU), on: dated({ 2027: "10-29" }), share: HINDU, source: festivalSource(HINDU), reviewOn: "12-01" },
    { id: "vaisakhi", name: "Vaisakhi", kind: "festival", countries: Object.keys(SIKH), on: dated({ 2027: "04-14" }), share: SIKH, source: festivalSource(SIKH), reviewOn: "12-01" },
    { id: "vesak", name: "Vesak", kind: "festival", countries: Object.keys(BUDDHIST), on: dated({ 2027: "05-20" }), share: BUDDHIST, source: festivalSource(BUDDHIST), reviewOn: "12-01" },
    { id: "hanukkah", name: "Hanukkah", kind: "festival", countries: Object.keys(JEWISH), on: dated({ 2027: "12-25" }), days: 8, share: JEWISH, source: festivalSource(JEWISH), reviewOn: "12-01" },
    // School terms: New Zealand's are set by the Gazette. Elsewhere each council, state or board sets its own.
    { id: "nz-term", name: "School terms", kind: "school", countries: ["NZ"], on: dated({ 2027: "01-28", 2028: "01-31" }), until: dated({ 2027: "12-17", 2028: "12-15" }),
        source: { publisher: "New Zealand Gazette", title: "2027 and 2028 School Term Dates (2025-sl5849)", url: "https://gazette.govt.nz/notice/id/2025-sl5849", checked: "2026-12-31" }, reviewOn: "12-01" },
    // Filing deadlines for people's own tax returns.
    { id: "filing-gb", name: "Self Assessment deadline", kind: "deadline", countries: ["GB"], on: fixed("01-31"),
        source: { publisher: "GOV.UK", title: "Self Assessment tax returns: deadlines", url: "https://www.gov.uk/self-assessment-tax-returns/deadlines", checked: READ }, reviewOn: "12-01" },
    { id: "filing-ie", name: "Form 11 deadline", kind: "deadline", countries: ["IE"], on: fixed("10-31"),
        source: { publisher: "Revenue", title: "Pay and file", url: "https://www.revenue.ie/en/self-assessment-and-self-employment/filing-your-tax-return/index.aspx", checked: READ }, reviewOn: "12-01" },
    { id: "filing-us", name: "Tax Day", kind: "deadline", countries: ["US"], on: fixed("04-15"),
        source: { publisher: "Internal Revenue Service", title: "When to file", url: "https://www.irs.gov/filing/individuals/when-to-file", checked: READ }, reviewOn: "12-01" },
    { id: "filing-ca", name: "Tax filing deadline", kind: "deadline", countries: ["CA"], on: fixed("04-30"),
        source: { publisher: "Canada Revenue Agency", title: "Important dates for individuals", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/important-dates-individuals.html", checked: READ }, reviewOn: "12-01" },
    { id: "filing-au", name: "Tax return deadline", kind: "deadline", countries: ["AU"], on: fixed("10-31"),
        source: { publisher: "Australian Taxation Office", title: "Due dates by month", url: "https://www.ato.gov.au/tax-and-super-professionals/for-tax-professionals/prepare-and-lodge/due-dates-by-month", checked: READ }, reviewOn: "12-01" },
    { id: "filing-nz", name: "Tax return deadline", kind: "deadline", countries: ["NZ"], on: fixed("07-07"),
        source: { publisher: "Inland Revenue", title: "Due dates", url: "https://www.ird.govt.nz/index/all-due-dates", checked: READ }, reviewOn: "12-01" },
    // Government budget years: public buyers place orders before they close.
    { id: "budget-gb", name: "Government year end", kind: "budget", countries: ["GB", "CA"], on: fixed("03-31"),
        source: { publisher: "GOV.UK", title: "Managing Public Money: the financial year", url: "https://www.gov.uk/government/publications/managing-public-money", checked: READ }, reviewOn: "12-01" },
    { id: "budget-us", name: "Federal year end", kind: "budget", countries: ["US"], on: fixed("09-30"),
        source: { publisher: "USAspending.gov", title: "Federal fiscal year", url: "https://www.usaspending.gov/", checked: READ }, reviewOn: "12-01" },
    { id: "budget-au", name: "Government year end", kind: "budget", countries: ["AU", "NZ"], on: fixed("06-30"),
        source: { publisher: "Australian Government", title: "Budget", url: "https://budget.gov.au/", checked: READ }, reviewOn: "12-01" },
    { id: "budget-ie", name: "Government year end", kind: "budget", countries: ["IE"], on: fixed("12-31"),
        source: { publisher: "Government of Ireland", title: "Budget", url: "https://www.gov.ie/en/campaigns/budget/", checked: READ }, reviewOn: "12-01" }
];

/** The periods of the kinds asked, for a country in a year, in date order. A list set year by year is left out for a year its source has not set. */
export function yearPeriods(country: string, year: number, kinds: readonly PeriodKind[]): YearPeriod[] {
    return YEAR_PERIODS.filter(rule => rule.countries.includes(country) && kinds.includes(rule.kind)).flatMap(rule => {
        const start = rule.on(year);
        if (!start) {
            return [];
        }
        const end = rule.until?.(year) ?? addDays(start, (rule.days ?? 1) - 1);
        const share = rule.share?.[country];
        return [{ id: rule.id, name: rule.name, kind: rule.kind, start, end, ...(share ? { share } : {}), source: sourceOf(rule, country) }];
    }).sort((a, b) => a.start.localeCompare(b.start));
}

/** A period's page for a country. */
function sourceOf(rule: YearPeriodRule, country: string): PeriodSource {
    return "url" in rule.source ? rule.source as PeriodSource : (rule.source as Readonly<Record<string, PeriodSource>>)[country];
}

/** The day a period is next due for review: its review day after the day it was last read. */
function yearPeriodReview(rule: YearPeriodRule): string {
    const checked = rule.countries.map(country => sourceOf(rule, country).checked).sort()[0];
    const year = Number(checked.slice(0, 4));
    return (checked.slice(5) < rule.reviewOn ? year : year + 1) + "-" + rule.reviewOn;
}

/** The periods whose review day has come (read again from their source: the nightly "figures due" check, Research 25 s5.4). */
export function yearPeriodsDue(today: string): YearPeriodRule[] {
    return YEAR_PERIODS.filter(rule => yearPeriodReview(rule) <= today);
}

/* ==========================================================
   Platform sale weeks (B6)
========================================================== */

/*
    A PLATFORM'S OWN SALE (the proposal, B6): a marketplace that runs its own sale weeks shows their dates and terms in its channel's "i", with the country's
    rule on showing a reduction. The forecast does not assume the founder joins. The platform's own page is the source for its own event (Research 1 s2.1), and
    each regulator's for the price rule.
*/
interface PlatformSale {
    platform: string;
    name: string;
    /** Each year's first and last day ("MM-DD"), as the platform announces them. */
    dates: Readonly<Record<number, readonly [string, string]>>;
    terms: string;
    source: PeriodSource;
}

const PLATFORM_SALES: readonly PlatformSale[] = [
    { platform: "Etsy", name: "Cyber Specials", dates: { 2026: ["11-23", "12-01"] }, terms: "Shops join with at least 25% off.",
        source: { publisher: "Etsy", title: "Join Etsy's Cyber Sale", url: "", checked: "2026-12-29" } }
];

/** How a reduction may be shown, by country, where the regulator's page was read. */
const REDUCTION_RULES: Readonly<Record<string, { text: string; source: PeriodSource }>> = {
    GB: { text: "The higher price applies for at least 30 days before the sale, and the sale lasts no longer than that.",
        source: { publisher: "Competition and Markets Authority", title: "Discount and reference pricing principles", url: "https://assets.publishing.service.gov.uk/media/66ab4347a3c2a28abb50db3c/Discount_and_reference_pricing_principles.pdf", checked: "2026-12-29" } },
    IE: { text: "A reduction on goods shows the prior price, the lowest in the 30 days before it.",
        source: { publisher: "Competition and Consumer Protection Commission", title: "Price reductions", url: "https://www.ccpc.ie/business/help-for-business/guidelines-for-business/price-reductions/", checked: "2026-12-29" } }
};

/** The "i" points of a channel named after a platform with its own sale: the latest dates it announced, its terms, and the country's rule on reductions. */
export function platformSalePoints(channelName: string, country: string): { title: string; text: string }[] {
    const sale = PLATFORM_SALES.find(entry => entry.platform.toLowerCase() === channelName.trim().toLowerCase());
    if (!sale) {
        return [];
    }
    const year = Math.max(...Object.keys(sale.dates).map(Number));
    const [from, to] = sale.dates[year];
    const day = (monthDay: string) => Number(monthDay.slice(3)) + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(monthDay.slice(0, 2)) - 1];
    const rule = REDUCTION_RULES[country];
    return [
        { title: sale.platform + " " + sale.name, text: day(from) + " to " + day(to) + " " + year + ". " + sale.terms + " Joining is your choice: the Sales Forecast counts your usual prices." },
        ...(rule ? [{ title: "Showing a reduction", text: rule.text }] : []),
        { title: "Source", text: sale.source.publisher + ", " + sale.source.title + (rule ? ". " + rule.source.publisher + ", " + rule.source.title : "") }
    ];
}
