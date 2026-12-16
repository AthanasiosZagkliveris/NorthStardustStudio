import { SOURCES, type Source } from "../Sources.ts";
import { subdivisionOption } from "./LegalEntityJurisdictions.ts";

/*
    THE PUBLIC HOLIDAYS REGISTER (the merged time plan, wave 1, holidays 1; owner's go 2026-12-16 11:00 UTC+2, "Do what is the best"; Questions 19 s4.14):
    the one owner of every public holiday the app knows, one list per place, beside the figures register (LegalFigures.ts) and kept the same way. Each holiday
    is a RULE (a fixed date, the nth weekday of a month, a day counted from Easter) or, where a government sets it year by year, a list of DATES (New Zealand's
    Matariki, Victoria's AFL Grand Final Friday, Queensland's local show holidays). Each list cites its official page, the day it was read and its review.
    The app never fetches a calendar from the internet: it works the dates out itself, offline (owner, the holidays proposal, "Works without the internet").

    A holiday on a Saturday or Sunday is listed as the law lists it (the calendars show it) and takes no working hours. Where the law gives another day, the
    holiday names how (`moved`): "move" takes the holiday to the next weekday not already a holiday (GB, NZ, Ontario), "add" keeps the weekend day and adds that
    weekday (Australia), "sunday" moves it only from a Sunday, "us" takes a Saturday to the Friday before and a Sunday to the Monday after (US federal).

    Updating a list: read its source again, correct the rule or add the year's dates, set `checked` to the day of reading, and merge. `holidayListsDue` lists
    the lists whose review day has passed (the nightly "figures due" check, Research 25 s5.4).
*/

/** How a holiday that falls on a weekend gives a weekday (see above). */
type Moved = "move" | "add" | "sunday" | "us";

interface HolidayRule {
    name: string;
    /** The holiday's date in a year (YYYY-MM-DD), or null where it has none that year (not yet in law, or a yearly date not yet set). */
    on: (year: number) => string | null;
    moved?: Moved;
}

interface HolidayList {
    /** The place: "GB-ENG", "IE", "US", "CA", "CA-ON", "AU-QLD", "NZ", "NZ-WGN", "AU-QLD-BNE" (a local show holiday). */
    id: string;
    country: string;
    /** What a calendar or a note calls the place. */
    label: string;
    holidays: readonly HolidayRule[];
    /** What the "i" adds: a part-day or regional holiday the list does not hold. */
    note?: string;
    source: Source;
    /** The day the list was last read from its source (YYYY-MM-DD). */
    checked: string;
    /** Read again once a year on this day ("MM-DD"). */
    reviewOn: string;
}

/** One public holiday on one day. */
interface PublicHoliday {
    date: string;
    name: string;
    /** The weekday the law gives for a holiday that fell on a weekend. */
    substitute?: true;
    /** The list it comes from (`HolidayList.id`). */
    place: string;
}

/* ---------- Dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (year: number, month: number, day: number) => year + "-" + pad(month) + "-" + pad(day);
const dayOfWeek = (date: string) => new Date(date + "T00:00:00Z").getUTCDay();
function addDays(date: string, days: number): string {
    const at = new Date(date + "T00:00:00Z");
    at.setUTCDate(at.getUTCDate() + days);
    return at.toISOString().slice(0, 10);
}
const isWeekend = (date: string) => dayOfWeek(date) === 0 || dayOfWeek(date) === 6;

/** Easter Sunday (the Gregorian computus, Meeus/Jones/Butcher). */
export function easterSunday(year: number): string {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return iso(year, month, day);
}

const MON = 1, TUE = 2, THU = 4, FRI = 5;

/** A fixed day each year ("MM-DD"), from a first year where the law began. */
const fixed = (monthDay: string, since?: number) => (year: number) => since !== undefined && year < since ? null : year + "-" + monthDay;
/** The nth weekday of a month (n = -1: the last). */
const nth = (n: number, weekday: number, month: number) => (year: number) => {
    if (n > 0) {
        const first = iso(year, month, 1);
        return addDays(first, ((weekday - dayOfWeek(first) + 7) % 7) + (n - 1) * 7);
    }
    const last = addDays(iso(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1), -1);
    return addDays(last, -((dayOfWeek(last) - weekday + 7) % 7));
};
/** Days from Easter Sunday (-2 Good Friday, 1 Easter Monday). */
const easter = (days: number) => (year: number) => addDays(easterSunday(year), days);
/** The last given weekday before a day ("the Monday before May 25": Victoria Day). */
const weekdayBefore = (weekday: number, monthDay: string) => (year: number) => {
    const day = addDays(year + "-" + monthDay, -1);
    return addDays(day, -((dayOfWeek(day) - weekday + 7) % 7));
};
/** The given weekday on or after a day. */
const weekdayFrom = (weekday: number, monthDay: string, since?: number) => (year: number) => {
    if (since !== undefined && year < since) {
        return null;
    }
    const day = year + "-" + monthDay;
    return addDays(day, (weekday - dayOfWeek(day) + 7) % 7);
};
/** The Monday nearest a day (New Zealand's anniversary days). */
const mondayNearest = (monthDay: string) => (year: number) => {
    const day = year + "-" + monthDay;
    const back = (dayOfWeek(day) - MON + 7) % 7;
    return back <= 3 ? addDays(day, -back) : addDays(day, 7 - back);
};
/** A day the government sets year by year: only the years it has set. */
const dated = (dates: Readonly<Record<number, string>>) => (year: number) => dates[year] ? year + "-" + dates[year] : null;

/* ---------- The common holidays ---------- */

const newYear = (moved?: Moved): HolidayRule => ({ name: "New Year's Day", on: fixed("01-01"), moved });
const goodFriday: HolidayRule = { name: "Good Friday", on: easter(-2) };
const easterMonday: HolidayRule = { name: "Easter Monday", on: easter(1) };
const christmas = (moved?: Moved): HolidayRule => ({ name: "Christmas Day", on: fixed("12-25"), moved });
const boxing = (moved?: Moved, name = "Boxing Day"): HolidayRule => ({ name, on: fixed("12-26"), moved });

// Canada: the days most provinces share.
const victoriaDay: HolidayRule = { name: "Victoria Day", on: weekdayBefore(MON, "05-25") };
const canadaDay = (moved?: Moved, name = "Canada Day"): HolidayRule => ({ name, on: fixed("07-01"), moved });
const labourDayCa: HolidayRule = { name: "Labour Day", on: nth(1, MON, 9) };
const thanksgivingCa: HolidayRule = { name: "Thanksgiving", on: nth(2, MON, 10) };
const remembrance: HolidayRule = { name: "Remembrance Day", on: fixed("11-11") };
const truthAndReconciliation = (since: number): HolidayRule => ({ name: "National Day for Truth and Reconciliation", on: fixed("09-30", since) });
const februaryHoliday = (name: string): HolidayRule => ({ name, on: nth(3, MON, 2) });
const augustCivic = (name: string): HolidayRule => ({ name, on: nth(1, MON, 8) });
const caProvince = (code: string, label: string, holidays: HolidayRule[], source: Source, note?: string): HolidayList =>
    ({ id: "CA-" + code, country: "CA", label, holidays, note, source, checked: "2026-12-16", reviewOn: "11-01" });

// Australia: the days every state shares, each with its own weekend rule where the law gives one.
const australiaDay: HolidayRule = { name: "Australia Day", on: fixed("01-26"), moved: "move" };
const easterSaturday = (name = "Easter Saturday"): HolidayRule => ({ name, on: easter(-1) });
const easterSundayHoliday: HolidayRule = { name: "Easter Sunday", on: easter(0) };
const anzac = (moved?: Moved): HolidayRule => ({ name: "Anzac Day", on: fixed("04-25"), moved });
const kingsBirthdayJune: HolidayRule = { name: "King's Birthday", on: nth(2, MON, 6) };
const labourDayOctober: HolidayRule = { name: "Labour Day", on: nth(1, MON, 10) };
const auState = (code: string, label: string, holidays: HolidayRule[], note?: string): HolidayList =>
    ({ id: "AU-" + code, country: "AU", label, holidays, note, source: SOURCES.auPublicHolidays, checked: "2026-12-16", reviewOn: "11-01" });

// New Zealand's anniversary days, one list per region (Employment New Zealand's rules).
const nzRegion = (code: string, label: string, rule: HolidayRule["on"], note?: string): HolidayList =>
    ({ id: "NZ-" + code, country: "NZ", label, holidays: [{ name: label + " Anniversary Day", on: rule }], note, source: SOURCES.nzPublicHolidays, checked: "2026-12-16", reviewOn: "11-01" });

// Queensland's local show holidays, set each year by the Minister (qld.gov.au "Show holiday dates"); the City of Brisbane's by its rule.
const qldShow = (code: string, label: string, dates: Readonly<Record<number, string>>, name = label + " show holiday"): HolidayList =>
    ({ id: "AU-QLD-" + code, country: "AU", label, holidays: [{ name, on: dated(dates) }], source: SOURCES.qldShowHolidays, checked: "2026-12-16", reviewOn: "12-01" });
/** The Royal Queensland Show's Wednesday: the show starts on the first Friday in August, or the second where the first is before 5 August. */
const ekkaWednesday = (year: number) => {
    const firstFriday = nth(1, FRI, 8)(year)!;
    return addDays(firstFriday < iso(year, 8, 5) ? addDays(firstFriday, 7) : firstFriday, 5);
};

/** Matariki's dates, 2022 to 2052 (Te Kāhui o Matariki Public Holiday Act 2022, Schedule 1). */
const MATARIKI: Readonly<Record<number, string>> = {
    2022: "06-24", 2023: "07-14", 2024: "06-28", 2025: "06-20", 2026: "07-10", 2027: "06-25", 2028: "07-14", 2029: "07-06", 2030: "06-21",
    2031: "07-11", 2032: "07-02", 2033: "06-24", 2034: "07-07", 2035: "06-29", 2036: "07-18", 2037: "07-10", 2038: "06-25", 2039: "07-15",
    2040: "07-06", 2041: "07-19", 2042: "07-11", 2043: "07-03", 2044: "06-24", 2045: "07-07", 2046: "06-29", 2047: "07-19", 2048: "07-03",
    2049: "06-25", 2050: "07-15", 2051: "06-30", 2052: "06-21"
};

export const HOLIDAY_LISTS: readonly HolidayList[] = [

    /* ---- United Kingdom (Banking and Financial Dealings Act 1971; GOV.UK "UK bank holidays") ---- */
    {
        id: "GB-ENG", country: "GB", label: "England & Wales",
        holidays: [
            newYear("move"), goodFriday, easterMonday,
            { name: "Early May bank holiday", on: nth(1, MON, 5) },
            { name: "Spring bank holiday", on: nth(-1, MON, 5) },
            { name: "Summer bank holiday", on: nth(-1, MON, 8) },
            christmas("move"), boxing("move")
        ],
        source: SOURCES.ukBankHolidays, checked: "2026-12-16", reviewOn: "12-01"
    },
    {
        id: "GB-SCT", country: "GB", label: "Scotland",
        holidays: [
            newYear("move"), { name: "2nd January", on: fixed("01-02"), moved: "move" }, goodFriday,
            { name: "Early May bank holiday", on: nth(1, MON, 5) },
            { name: "Spring bank holiday", on: nth(-1, MON, 5) },
            { name: "Summer bank holiday", on: nth(1, MON, 8) },
            // (A one-off holiday the King proclaimed; GOV.UK lists it among Scotland's 2026 holidays.)
            { name: "World Cup bank holiday", on: dated({ 2026: "06-15" }) },
            { name: "St Andrew's Day", on: fixed("11-30"), moved: "move" },
            christmas("move"), boxing("move")
        ],
        source: SOURCES.ukBankHolidays, checked: "2026-12-16", reviewOn: "12-01"
    },
    {
        id: "GB-NIR", country: "GB", label: "Northern Ireland",
        holidays: [
            newYear("move"), { name: "St Patrick's Day", on: fixed("03-17"), moved: "move" }, goodFriday, easterMonday,
            { name: "Early May bank holiday", on: nth(1, MON, 5) },
            { name: "Spring bank holiday", on: nth(-1, MON, 5) },
            { name: "Battle of the Boyne (Orangemen's Day)", on: fixed("07-12"), moved: "move" },
            { name: "Summer bank holiday", on: nth(-1, MON, 8) },
            christmas("move"), boxing("move")
        ],
        source: SOURCES.ukBankHolidays, checked: "2026-12-16", reviewOn: "12-01"
    },

    /* ---- Ireland (Organisation of Working Time Act 1997, Schedule 2; the WRC). No day moves: a holiday on a day off gives another benefit, not a day. ---- */
    {
        id: "IE", country: "IE", label: "Ireland",
        holidays: [
            newYear(),
            // (From 2023: the first Monday in February, or 1 February where it is a Friday.)
            { name: "St Brigid's Day", on: (year) => year < 2023 ? null : dayOfWeek(iso(year, 2, 1)) === FRI ? iso(year, 2, 1) : nth(1, MON, 2)(year) },
            { name: "St Patrick's Day", on: fixed("03-17") }, easterMonday,
            { name: "May bank holiday", on: nth(1, MON, 5) },
            { name: "June bank holiday", on: nth(1, MON, 6) },
            { name: "August bank holiday", on: nth(1, MON, 8) },
            { name: "October bank holiday", on: nth(-1, MON, 10) },
            christmas(), boxing(undefined, "St Stephen's Day")
        ],
        source: SOURCES.iePublicHolidays, checked: "2026-12-16", reviewOn: "12-01"
    },

    /* ---- United States: the 11 federal holidays (5 U.S.C. 6103; OPM). A private employer need not close on them; states add their own. ---- */
    {
        id: "US", country: "US", label: "United States (federal)",
        holidays: [
            newYear("us"),
            { name: "Birthday of Martin Luther King, Jr.", on: nth(3, MON, 1) },
            { name: "Washington's Birthday", on: nth(3, MON, 2) },
            { name: "Memorial Day", on: nth(-1, MON, 5) },
            { name: "Juneteenth National Independence Day", on: fixed("06-19", 2021), moved: "us" },
            { name: "Independence Day", on: fixed("07-04"), moved: "us" },
            { name: "Labor Day", on: nth(1, MON, 9) },
            { name: "Columbus Day", on: nth(2, MON, 10) },
            { name: "Veterans Day", on: fixed("11-11"), moved: "us" },
            { name: "Thanksgiving Day", on: nth(4, THU, 11) },
            christmas("us")
        ],
        note: "The federal holidays. A private employer need not close on them, and each state adds its own.",
        source: SOURCES.usFederalHolidays, checked: "2026-12-16", reviewOn: "12-01"
    },

    /* ---- Canada: the federal list (Canada Labour Code), then each province and territory, each from its own government's page ---- */
    {
        id: "CA", country: "CA", label: "Canada (federal)",
        holidays: [newYear(), goodFriday, victoriaDay, canadaDay(), labourDayCa, truthAndReconciliation(2021), thanksgivingCa, remembrance, christmas(), boxing()],
        note: "The Canada Labour Code's holidays, for a federally regulated business; every other business follows its province's.",
        source: SOURCES.caFederalHolidays, checked: "2026-12-16", reviewOn: "11-01"
    },
    caProvince("ON", "Ontario", [newYear("move"), februaryHoliday("Family Day"), goodFriday, victoriaDay, canadaDay("move"), labourDayCa, thanksgivingCa, christmas("move"), boxing("move")], SOURCES.onPublicHolidays),
    caProvince("BC", "British Columbia", [newYear(), februaryHoliday("Family Day"), goodFriday, victoriaDay, canadaDay(), augustCivic("B.C. Day"), labourDayCa, truthAndReconciliation(2023), thanksgivingCa, remembrance, christmas()], SOURCES.bcStatHolidays),
    caProvince("AB", "Alberta", [newYear(), februaryHoliday("Alberta Family Day"), goodFriday, victoriaDay, canadaDay("sunday"), labourDayCa, thanksgivingCa, remembrance, christmas()], SOURCES.abGeneralHolidays),
    caProvince("SK", "Saskatchewan", [newYear(), februaryHoliday("Family Day"), goodFriday, victoriaDay, canadaDay(), augustCivic("Saskatchewan Day"), labourDayCa, thanksgivingCa, remembrance, christmas()], SOURCES.skPublicHolidays),
    caProvince("MB", "Manitoba", [newYear(), februaryHoliday("Louis Riel Day"), goodFriday, victoriaDay, canadaDay(), labourDayCa, { ...truthAndReconciliation(2023), name: "Orange Shirt Day (National Day for Truth and Reconciliation)" }, thanksgivingCa, christmas()], SOURCES.mbGeneralHolidays),
    caProvince("QC", "Quebec", [
        newYear(),
        // (Good Friday or Easter Monday, at the employer's option: the list holds Good Friday.)
        goodFriday, { name: "National Patriots' Day", on: weekdayBefore(MON, "05-25") },
        { name: "Quebec National Holiday", on: fixed("06-24"), moved: "sunday" }, canadaDay("sunday"), labourDayCa, thanksgivingCa, christmas()
    ], SOURCES.qcStatHolidays, "Good Friday or Easter Monday, at the employer's option: the list holds Good Friday."),
    caProvince("NB", "New Brunswick", [newYear(), februaryHoliday("Family Day"), goodFriday, canadaDay(), augustCivic("New Brunswick Day"), labourDayCa, remembrance, christmas()], SOURCES.nbPublicHolidays),
    caProvince("NS", "Nova Scotia", [newYear(), februaryHoliday("Nova Scotia Heritage Day"), goodFriday, canadaDay(), labourDayCa, christmas()], SOURCES.nsHolidayPay,
        "Remembrance Day is under its own Act, not a paid holiday of the Labour Standards Code."),
    caProvince("PE", "Prince Edward Island", [newYear(), februaryHoliday("Islander Day"), goodFriday, canadaDay(), labourDayCa, truthAndReconciliation(2022), remembrance, christmas()], SOURCES.pePaidHolidays),
    caProvince("NL", "Newfoundland and Labrador", [newYear(), goodFriday, canadaDay(undefined, "Memorial Day"), labourDayCa, remembrance, christmas()], SOURCES.nlPublicHolidays),
    caProvince("YT", "Yukon", [newYear(), goodFriday, victoriaDay, { name: "National Indigenous Peoples Day", on: fixed("06-21") }, canadaDay(), { name: "Discovery Day", on: nth(3, MON, 8) }, labourDayCa, truthAndReconciliation(2023), thanksgivingCa, remembrance, christmas()], SOURCES.ytGeneralHolidays),
    caProvince("NT", "Northwest Territories", [newYear(), goodFriday, victoriaDay, { name: "National Indigenous Peoples Day", on: fixed("06-21") }, canadaDay(), augustCivic("Civic Holiday"), labourDayCa, truthAndReconciliation(2022), thanksgivingCa, remembrance, christmas()], SOURCES.ntStatHolidays),
    caProvince("NU", "Nunavut", [newYear(), goodFriday, { ...victoriaDay, name: "Victoria Day (the Sovereign's birthday)" }, canadaDay(), { name: "Nunavut Day", on: fixed("07-09") }, augustCivic("Civic Holiday"), labourDayCa, truthAndReconciliation(2022), thanksgivingCa, remembrance, christmas()], SOURCES.nuGeneralHolidays),

    /* ---- Australia: each state and territory (Fair Work Ombudsman's yearly lists) ---- */
    auState("NSW", "New South Wales", [newYear("add"), australiaDay, goodFriday, easterSaturday(), easterSundayHoliday, easterMonday, anzac("add"), kingsBirthdayJune, labourDayOctober, christmas("add"), boxing("add")]),
    auState("VIC", "Victoria", [
        newYear("add"), australiaDay, { name: "Labour Day", on: nth(2, MON, 3) }, goodFriday, easterSaturday("Saturday before Easter Sunday"), easterSundayHoliday, easterMonday, anzac(), kingsBirthdayJune,
        // (Set each year from the AFL's fixture: the Friday before the Grand Final.)
        { name: "Friday before the AFL Grand Final", on: dated({ 2025: "09-26", 2026: "09-25" }) },
        { name: "Melbourne Cup", on: nth(1, TUE, 11) }, christmas("add"), boxing("add")
    ], "Some regional areas hold Melbourne Cup Day on another day. The AFL Grand Final Friday is set each year once the AFL fixes the final."),
    auState("QLD", "Queensland", [newYear("add"), australiaDay, goodFriday, easterSaturday("The day after Good Friday"), easterSundayHoliday, easterMonday, anzac("sunday"), { name: "Labour Day", on: nth(1, MON, 5) }, { name: "King's Birthday", on: nth(1, MON, 10) }, christmas("add"), boxing("add")],
        "Christmas Eve from 6pm is a part-day holiday. Each local area also has a show holiday."),
    auState("SA", "South Australia", [newYear("add"), australiaDay, { name: "Adelaide Cup Day", on: nth(2, MON, 3) }, goodFriday, easterSaturday(), easterSundayHoliday, easterMonday, anzac(), kingsBirthdayJune, labourDayOctober, christmas("add"), boxing("add", "Proclamation Day")],
        "Christmas Eve and New Year's Eve from 7pm are part-day holidays."),
    auState("WA", "Western Australia", [newYear("add"), australiaDay, { name: "Labour Day", on: nth(1, MON, 3) }, goodFriday, easterSundayHoliday, easterMonday, anzac("add"), { name: "Western Australia Day", on: nth(1, MON, 6) }, { name: "King's Birthday", on: nth(-1, MON, 9) }, christmas("add"), boxing("add")],
        "Some regional areas hold the King's Birthday on another day."),
    auState("TAS", "Tasmania", [newYear("add"), australiaDay, { name: "Eight Hours Day", on: nth(2, MON, 3) }, goodFriday, easterMonday, anzac(), kingsBirthdayJune, christmas("add"), boxing("move")],
        "Hobart's Regatta and Show days and the north's Recreation Day are held in their own areas."),
    auState("ACT", "Australian Capital Territory", [newYear("add"), australiaDay, { name: "Canberra Day", on: nth(2, MON, 3) }, goodFriday, easterSaturday(), easterSundayHoliday, easterMonday, anzac("add"), { name: "Reconciliation Day", on: weekdayFrom(MON, "05-27", 2018) }, kingsBirthdayJune, labourDayOctober, christmas("add"), boxing("add")]),
    auState("NT", "Northern Territory", [newYear("add"), australiaDay, goodFriday, easterSaturday(), easterSundayHoliday, easterMonday, anzac("sunday"), { name: "May Day", on: nth(1, MON, 5) }, kingsBirthdayJune, { name: "Picnic Day", on: nth(1, MON, 8) }, christmas("add"), boxing("add")],
        "Christmas Eve and New Year's Eve from 7pm are part-day holidays."),

    // Queensland's show holidays: the City of Brisbane's by its rule, the largest other areas by the year's published dates.
    { id: "AU-QLD-BNE", country: "AU", label: "City of Brisbane", holidays: [{ name: "Royal Queensland Show (Ekka)", on: ekkaWednesday }], source: SOURCES.qldPublicHolidays, checked: "2026-12-16", reviewOn: "12-01" },
    qldShow("RQS", "Logan, Moreton Bay, Redland & Gladstone", { 2026: "08-10", 2027: "08-09" }, "Royal Queensland Show holiday"),
    qldShow("GCT", "Gold Coast", { 2026: "08-28", 2027: "08-27" }),
    qldShow("TWB", "Toowoomba", { 2026: "03-27", 2027: "04-16" }),
    qldShow("IPS", "Ipswich", { 2026: "05-15", 2027: "05-14" }),
    qldShow("CNS", "Cairns", { 2026: "07-17", 2027: "07-16" }),
    qldShow("TSV", "Townsville", { 2026: "07-06", 2027: "07-05" }),
    qldShow("MKY", "Mackay", { 2026: "06-18", 2027: "06-17" }),
    qldShow("ROK", "Rockhampton", { 2026: "06-11", 2027: "06-10" }),
    qldShow("BDB", "Bundaberg", { 2026: "05-28", 2027: "05-27" }),
    qldShow("FRC", "Fraser Coast", { 2026: "05-22", 2027: "05-21" }),
    qldShow("NSA", "Noosa", { 2026: "09-11", 2027: "09-10" }),

    /* ---- New Zealand (Holidays Act 2003; Employment New Zealand): a holiday on a weekend is taken on the next weekday (Mondayised) ---- */
    {
        id: "NZ", country: "NZ", label: "New Zealand",
        holidays: [
            newYear("move"), { name: "Day after New Year's Day", on: fixed("01-02"), moved: "move" }, { name: "Waitangi Day", on: fixed("02-06"), moved: "move" },
            goodFriday, easterMonday, anzac("move"),
            { name: "King's Birthday", on: nth(1, MON, 6) },
            // (Te Kāhui o Matariki Public Holiday Act 2022, Schedule 1: the dates to 2052.)
            { name: "Matariki", on: dated(MATARIKI) },
            { name: "Labour Day", on: nth(4, MON, 10) },
            christmas("move"), boxing("move")
        ],
        source: SOURCES.nzPublicHolidays, checked: "2026-12-16", reviewOn: "11-01"
    },
    nzRegion("AUK", "Auckland", mondayNearest("01-29"), "Also kept in Northland, Waikato, Bay of Plenty and Gisborne."),
    nzRegion("WGN", "Wellington", mondayNearest("01-22"), "Also kept in Manawatū-Whanganui and the Wairarapa."),
    nzRegion("NSN", "Nelson", mondayNearest("02-01"), "Also kept in Tasman and Buller."),
    nzRegion("TKI", "Taranaki", nth(2, MON, 3)),
    nzRegion("HKB", "Hawke's Bay", (year) => addDays(nth(4, MON, 10)(year)!, -3)),
    nzRegion("MBH", "Marlborough", (year) => addDays(nth(4, MON, 10)(year)!, 7)),
    // (The second Friday after the first Tuesday in November: Christchurch's Show Day.)
    nzRegion("CAN", "Canterbury", (year) => addDays(nth(1, TUE, 11)(year)!, 10)),
    nzRegion("STC", "South Canterbury", nth(4, MON, 9)),
    nzRegion("WTL", "Westland", mondayNearest("12-01")),
    // (The Monday nearest 23 March, the Tuesday after where it is Easter Monday.)
    nzRegion("OTA", "Otago", (year) => {
        const monday = mondayNearest("03-23")(year)!;
        return monday === addDays(easterSunday(year), 1) ? addDays(monday, 1) : monday;
    }),
    nzRegion("STL", "Southland", easter(2)),
    nzRegion("CIT", "Chatham Islands", mondayNearest("11-30"))
];

/** A list by its id. */
function holidayList(id: string): HolidayList | undefined {
    return HOLIDAY_LISTS.find(list => list.id === id);
}

/** One list's holidays in one year, the weekend rules applied, in date order. */
function listYear(list: HolidayList, year: number): PublicHoliday[] {
    const days = list.holidays.flatMap(rule => {
        const date = rule.on(year);
        return date ? [{ rule, date }] : [];
    });
    const out: PublicHoliday[] = [];
    // (The days that stay where they are, first: a moved one never lands on them.)
    const taken = new Set(days.filter(day => !day.rule.moved || !isWeekend(day.date)).map(day => day.date));
    for (const { rule, date } of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
        const weekend = isWeekend(date);
        if (!weekend || !rule.moved) {
            out.push({ date, name: rule.name, place: list.id });
            continue;
        }
        if (rule.moved === "us") {
            out.push({ date: addDays(date, dayOfWeek(date) === 6 ? -1 : 1), name: rule.name, substitute: true, place: list.id });
            continue;
        }
        if (rule.moved === "sunday" && dayOfWeek(date) !== 0) {
            out.push({ date, name: rule.name, place: list.id });
            continue;
        }
        if (rule.moved === "add") {
            out.push({ date, name: rule.name, place: list.id });
        }
        let next = addDays(date, 1);
        while (isWeekend(next) || taken.has(next)) {
            next = addDays(next, 1);
        }
        taken.add(next);
        out.push({ date: next, name: rule.name, substitute: true, place: list.id });
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Every holiday of the given lists from one day to another, both included (YYYY-MM-DD), in date order. A day two lists share is given once (a show holiday
 * never doubles a state's). A US holiday moved to the Friday before 1 January belongs to the year it falls in.
 */
export function publicHolidaysBetween(listIds: readonly string[], from: string, to: string): PublicHoliday[] {
    const seen = new Set<string>();
    const out: PublicHoliday[] = [];
    for (const id of listIds) {
        const list = holidayList(id);
        if (!list) {
            continue;
        }
        for (let year = Number(from.slice(0, 4)) - 1; year <= Number(to.slice(0, 4)) + 1; year++) {
            for (const holiday of listYear(list, year)) {
                if (holiday.date >= from && holiday.date <= to && !seen.has(holiday.date + "|" + holiday.name)) {
                    seen.add(holiday.date + "|" + holiday.name);
                    out.push(holiday);
                }
            }
        }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
}

/** The weekdays (Monday to Friday) that are public holidays between two days: the working days they take, each counted once. */
export function holidayWeekdays(listIds: readonly string[], from: string, to: string): string[] {
    return [...new Set(publicHolidaysBetween(listIds, from, to).map(holiday => holiday.date).filter(date => !isWeekend(date)))];
}

/** The day a list is next due for review: its review day after the day it was last checked. */
export function holidayListReview(list: HolidayList): string {
    const checkedYear = Number(list.checked.slice(0, 4));
    return (list.checked.slice(5) < list.reviewOn ? checkedYear : checkedYear + 1) + "-" + list.reviewOn;
}

/** The lists whose review day has come (read again from their source: the nightly "figures due" check, Research 25 s5.4). */
export function holidayListsDue(today: Date | string, lists: readonly HolidayList[] = HOLIDAY_LISTS): HolidayList[] {
    const day = typeof today === "string" ? today : today.toISOString().slice(0, 10);
    return lists.filter(list => holidayListReview(list) <= day);
}

/* ---------- Whose holidays: the place read from the Legal Entity (holidays 2; Questions 19 s4.15) ---------- */

// (GOV.UK and Royal Mail's postcode areas: BT is Northern Ireland; these areas are Scotland. TD15, Berwick-upon-Tweed, is England.)
const SCOTTISH_AREAS = ["AB", "DD", "DG", "EH", "FK", "G", "HS", "IV", "KA", "KW", "KY", "ML", "PA", "PH", "TD", "ZE"];

/** Australia Post's postcode ranges of each state and territory, the first that holds the postcode. */
const AU_RANGES: readonly [string, number, number][] = [
    ["ACT", 200, 299], ["ACT", 2600, 2618], ["ACT", 2900, 2920], ["NT", 800, 999], ["NSW", 1000, 2999],
    ["VIC", 3000, 3999], ["VIC", 8000, 8999], ["QLD", 4000, 4999], ["QLD", 9000, 9999], ["SA", 5000, 5999], ["WA", 6000, 6999], ["TAS", 7000, 7999]
];

/** Queensland's show areas by postcode: the largest areas only, as near as a postcode tells (a postcode can cross a council's edge). */
const QLD_SHOW_RANGES: readonly [string, number, number][] = [
    ["RQS", 4114, 4114], ["RQS", 4123, 4133], ["RQS", 4157, 4165], ["RQS", 4019, 4022], ["RQS", 4500, 4521], ["RQS", 4680, 4680],
    ["BNE", 4000, 4179], ["GCT", 4208, 4230], ["IPS", 4300, 4306], ["TWB", 4350, 4350], ["NSA", 4565, 4567], ["FRC", 4650, 4659], ["BDB", 4670, 4670],
    ["ROK", 4700, 4702], ["MKY", 4737, 4740], ["TSV", 4810, 4818], ["CNS", 4865, 4879]
];

/** New Zealand Post's postcode ranges by the anniversary day kept there. */
const NZ_RANGES: readonly [string, number, number][] = [
    ["CIT", 8942, 8942], ["AUK", 110, 4099], ["HKB", 4100, 4299], ["TKI", 4300, 4399], ["WGN", 4400, 6999], ["NSN", 7000, 7199], ["MBH", 7200, 7299],
    ["WTL", 7800, 7819], ["NSN", 7820, 7899], ["STC", 7900, 7999], ["CAN", 7300, 8999], ["OTA", 9000, 9599], ["STL", 9600, 9899]
];

const inRanges = (ranges: readonly [string, number, number][], code: number) => ranges.find(([, from, to]) => code >= from && code <= to)?.[0];

/** The last four-digit number in an address: an Australian or New Zealand postcode. */
const fourDigits = (address: string) => [...address.matchAll(/(?<!\d)(\d{4})(?!\d)/g)].map(match => Number(match[1])).pop();

/**
 * Whose public holidays an organisation keeps: the lists of its place, read from answers already given (the merged time plan, holidays 2; owner, 2026-12-16
 * 10:49 UTC+2, "check what could be automatically be answered"). GB's nation, Australia's state and Queensland's show area, and New Zealand's anniversary
 * region come from the postcode in the address; the US state and the Canadian province are already asked. null where the postcode is needed and missing,
 * or the country is not one of the six.
 */
export function holidayPlaceOf(country: string, subdivisionCode: string, address: string): { lists: string[]; label: string } | null {
    const label = (ids: string[]) => ids.map(id => holidayList(id)?.label ?? id).join(", ");
    const place = (ids: string[]) => ({ lists: ids, label: label(ids) });
    switch (country) {
        case "GB": {
            const area = /\b([A-Z]{1,2})(\d[A-Z\d]?)\s*\d[A-Z]{2}\b/i.exec(address);
            if (!area) {
                return null;
            }
            const letters = area[1].toUpperCase();
            const nation = letters === "BT" ? "GB-NIR" : SCOTTISH_AREAS.includes(letters) && !(letters === "TD" && area[2] === "15") ? "GB-SCT" : "GB-ENG";
            return place([nation]);
        }
        case "IE":
        case "US":
            return place([country]);
        case "CA":
            return place([holidayList("CA-" + subdivisionCode) ? "CA-" + subdivisionCode : "CA"]);
        case "AU": {
            const code = fourDigits(address);
            const state = code === undefined ? undefined : inRanges(AU_RANGES, code);
            if (code === undefined || !state) {
                return null;
            }
            const show = state === "QLD" ? inRanges(QLD_SHOW_RANGES, code) : undefined;
            return place(["AU-" + state, ...(show ? ["AU-QLD-" + show] : [])]);
        }
        case "NZ": {
            const code = fourDigits(address);
            const region = code === undefined ? undefined : inRanges(NZ_RANGES, code);
            return region ? place(["NZ", "NZ-" + region]) : null;
        }
        default:
            return null;
    }
}

/** The place of a Legal Entity's organisation (its country, the state or province chosen, the address): holidayPlaceOf with the answers as saved. */
export function holidayPlaceOfOrganisation(organisation: { country: string; subdivision: string; addressLine1: string }): { lists: string[]; label: string } | null {
    return holidayPlaceOf(organisation.country, subdivisionOption(organisation.country, organisation.subdivision)?.code ?? "", organisation.addressLine1);
}

/* ---------- Whose holidays on the user's own Calendar: the place the device's time zone tells (holidays 3; Questions 19 s4.16) ---------- */

/**
 * The public holidays of where the user is, from the place their device's time zone tells (BrowserRegion.ts zonePlace; owner, 2026-12-16 10:40 UTC+2).
 * Where the zone is kept in one state, province or nation, that one. Where it is kept in more, the place of an organisation in one of them (the first
 * given), else the country's national list (Canada), or the zone's first place where the country has none (England & Wales; New South Wales). An
 * organisation in the same place also gives its show day or anniversary region. null for a zone outside the six countries.
 */
export function deviceHolidayPlace(zone: { country: string; subdivisions: readonly string[] } | null, organisations: readonly ({ lists: string[]; label: string } | null)[] = []): { lists: string[]; label: string } | null {
    if (!zone) {
        return null;
    }
    const label = (ids: string[]) => ids.map(id => holidayList(id)?.label ?? id).join(", ");
    const place = (ids: string[]) => ({ lists: ids, label: label(ids) });
    const prefix = zone.country === "NZ" ? "NZ-" : zone.country + "-";
    const candidates = zone.subdivisions.length ? zone.subdivisions.map(code => prefix + code) : [zone.country];
    const own = organisations.find(entry => entry && (candidates.includes(entry.lists[0]) || (zone.country === "NZ" && candidates.includes(entry.lists[1] ?? ""))));
    if (own) {
        return place(own.lists);
    }
    if (zone.country === "NZ") {
        return place(zone.subdivisions.length === 1 ? ["NZ", candidates[0]] : ["NZ"]);
    }
    if (candidates.length === 1 || !holidayList(zone.country)) {
        return place([candidates[0]]);
    }
    return place([zone.country]);
}
