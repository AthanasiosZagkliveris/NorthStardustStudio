import type { Source } from "../Sources.ts";
import { subdivisionOption } from "./LegalEntityJurisdictions.ts";

/*
    THE BREAKS THE LAW SETS IN A WORKING DAY (Research 27 s5; Research 25 F15; the breaks build plan, owner's go 2026-12-27 01:00 UTC+2, "Build Breaks and Show
    by team member"): one rule for each country, US state, Canadian province and territory that sets a break for adults, each with its government's page and the
    day it was read. A place with no rule of its own takes its country's (a US state with none: no break; a Canadian place not chosen: Ontario's).

    A rule has three parts. The MEAL is the break the Taskbook's shared break holds: its least length is the longest tier the day reaches (Ireland: 15 minutes
    over 4:30 Hrs, 30 over 6). `within` and `notFirst` are its limits: it starts no later than `within` Hrs into a person's day, and no sooner than `notFirst`.
    The RESTS (short breaks, paid where the law says) and a FURTHER MEAL on a long day are laid by the app itself, around the shared break.

    Updating a rule: read its page again, correct it, set `checked`, and merge (Research 25 s5).
*/

/** One tier of a break: due once the day passes `after` Hrs (a rule "for 6 hours or more" is written 5.99). */
interface BreakTier {
    after: number;
    minutes: number;
}

export interface BreakRule {
    /** The meal break's tiers, in order: the longest the day reaches is its least length. */
    meal: readonly BreakTier[];
    /** The most Hrs a person works before the meal starts. */
    within?: number;
    /** The fewest Hrs a person works before the meal may start. */
    notFirst?: number;
    /** The short rests the app lays itself, each due past its `after`. */
    rests: readonly (BreakTier & { paid: boolean })[];
    /** A further meal on a long day, laid by the app. */
    more: readonly BreakTier[];
    /** The rule in a sentence or two, for the "i" (Interface 9). */
    rule: string;
    source: Source;
}

const read = "2026-12-26";
const src = (authors: string, title: string, url: string, year = "n.d."): Source => ({ authors: [authors], year, title, publisher: authors, url, checked: read });
const none: readonly never[] = [];
const meal = (after: number, minutes: number, rule: string, source: Source, extra: Partial<BreakRule> = {}): BreakRule => ({ meal: [{ after, minutes }], rests: none, more: none, rule, source, ...extra });

/** The rules, by place: a country code, or the country and the state's or province's code ("US-CA", "CA-ON"). */
const BREAK_RULES: Readonly<Record<string, BreakRule>> = {
    GB: meal(6, 20, "Staff who work more than 6 hours a day take at least one 20-minute break during the day, never at its start or end. Under-18s take 30 minutes when they work more than 4:30 hours. Their contract says whether it is paid.",
        src("GOV.UK", "Rest breaks at work", "https://www.gov.uk/rest-breaks-work/exceptions"), { notFirst: 0.25 }),
    IE: { meal: [{ after: 4.5, minutes: 15 }, { after: 6, minutes: 30 }], within: 4.5, rests: none, more: none,
        rule: "Staff take at least 15 minutes after 4:30 hours, and 30 minutes in all after 6 hours. A break at the end of the day does not count. The law does not require it to be paid.",
        source: src("Irish Statute Book", "Organisation of Working Time Act 1997, section 12", "https://www.irishstatutebook.ie/eli/1997/act/20/section/12/enacted/en/html", "1997") },
    AU: meal(5, 30, "Most awards give a 30-minute unpaid meal break once a person works more than 5 hours. The award or agreement sets the exact break.",
        src("Fair Work Ombudsman", "Breaks", "https://www.fairwork.gov.au/employment-conditions/hours-of-work-breaks-and-rosters/breaks"), { within: 5 }),
    NZ: { meal: [{ after: 4, minutes: 30 }], rests: [{ after: 1.99, minutes: 10, paid: true }, { after: 6, minutes: 10, paid: true }, { after: 9.99, minutes: 10, paid: true }], more: none,
        rule: "Staff get a paid 10-minute rest break from 2 hours, an unpaid 30-minute meal break over 4 hours, a second rest break over 6 hours and a third from 10 hours. Agree the times together. Where you cannot, you set them.",
        source: src("Employment New Zealand", "Rest and breaks", "https://employment.govt.nz/pay-and-hours/hours-and-breaks/rest-and-breaks") },
    // (The US: no federal break; each state's own, Research 27 s5.2.)
    "US-CA": { meal: [{ after: 5, minutes: 30 }], within: 5, rests: [{ after: 3.5, minutes: 10, paid: true }, { after: 6, minutes: 10, paid: true }, { after: 10, minutes: 10, paid: true }], more: [{ after: 10, minutes: 30 }],
        rule: "Staff take a 30-minute meal break that starts by the end of the 5th hour, a second over 10 hours, and a paid 10-minute rest break for every 4 hours.",
        source: src("California Department of Industrial Relations", "Meal periods", "https://www.dir.ca.gov/dlse/faq_mealperiods.htm") },
    "US-CO": { meal: [{ after: 5, minutes: 30 }], within: 5, rests: [{ after: 2, minutes: 10, paid: true }, { after: 6, minutes: 10, paid: true }, { after: 10, minutes: 10, paid: true }], more: none,
        rule: "Staff take a 30-minute meal break for more than 5 hours in a row, and a paid 10-minute rest break for every 4 hours.",
        source: src("Colorado Department of Labor and Employment", "INFO #4: Meal and rest periods", "https://cdle.colorado.gov/sites/cdle/files/info_%234_meal_and_rest_periods_09.15.25.pdf", "2025") },
    "US-CT": meal(7.49, 30, "Staff who work 7:30 hours in a row take a 30-minute meal break, after the first 2 hours and before the last 2.",
        src("Connecticut General Assembly", "Part-time employment; Lunch breaks", "https://www.cga.ct.gov/PS98/rpt/olr/htm/98-R-1197.htm", "1998"), { notFirst: 2 }),
    "US-DE": meal(7.49, 30, "Staff who work 7:30 hours in a row take a 30-minute meal break, after the first 2 hours and before the last 2.",
        src("Delaware Division of Industrial Affairs", "Are meal breaks required in Delaware?", "https://industrialaffairs.delaware.gov/en-us/knowledgebase-employee/are-meal-breaks-required-in-delaware"), { notFirst: 2 }),
    "US-IL": { meal: [{ after: 7.49, minutes: 20 }], within: 5, rests: none, more: [{ after: 11.99, minutes: 20 }],
        rule: "Staff who work 7:30 hours take a 20-minute meal break that starts within the first 5 hours, and another for 12 hours.",
        source: src("Illinois Department of Labor", "One Day Rest in Seven Act: FAQ", "https://labor.illinois.gov/faqs/odrisa-faq.html") },
    "US-KY": { meal: none, rests: [{ after: 2, minutes: 10, paid: true }, { after: 6, minutes: 10, paid: true }, { after: 10, minutes: 10, paid: true }], more: none,
        rule: "Staff take a meal break of \"a reasonable period\" between the 3rd and 5th hour, with no minutes set, and a paid 10-minute rest break for every 4 hours.",
        source: src("Kentucky Education and Labor Cabinet", "Wages and hours", "https://elc.ky.gov/workplace-standards/Pages/Wages-and-Hours.aspx") },
    "US-ME": meal(6, 30, "Staff take 30 minutes, paid or unpaid, after 6 hours.", src("Maine Department of Labor", "Frequently asked questions", "https://www.maine.gov/labor/labor_laws/faq/index.shtml")),
    "US-MD": { meal: [{ after: 3.99, minutes: 15 }, { after: 6, minutes: 30 }], rests: none, more: none,
        rule: "Retail employers with 50 or more staff give 15 minutes for 4 to 6 hours in a row and 30 minutes over 6. Other employers set none.",
        source: src("Maryland Division of Labor and Industry", "Shift breaks: the Healthy Retail Employee Act FAQs", "https://www.dllr.state.md.us/labor/wages/essretailfaqs.shtml") },
    "US-MA": meal(6, 30, "Staff who work more than 6 hours take a 30-minute meal break.", src("Mass.gov", "Breaks and time off", "https://www.mass.gov/guides/breaks-and-time-off")),
    "US-MN": { meal: [{ after: 5.99, minutes: 30 }], rests: [{ after: 3.99, minutes: 15, paid: true }, { after: 7.99, minutes: 15, paid: true }], more: none,
        rule: "Since 1 January 2026, staff get a paid 15-minute rest break for every 4 hours in a row, and a 30-minute meal break for 6 hours or more in a row.",
        source: src("Minnesota Department of Labor and Industry", "New minimum-wage rates, changes to meal and rest break laws take effect Jan. 1, 2026", "https://www.dli.mn.gov/news/new-minimum-wage-rates-changes-meal-and-rest-break-laws-take-effect-jan-1-2026", "2025") },
    "US-NE": meal(7.99, 30, "In assembly plants, workshops and mechanical work only, staff take a 30-minute meal break off the premises in each 8-hour shift.",
        src("Nebraska Legislature", "Revised Statute 48-212", "https://nebraskalegislature.gov/laws/statutes.php?statute=48-212")),
    "US-NV": { meal: [{ after: 7.99, minutes: 30 }], rests: [{ after: 3.49, minutes: 10, paid: true }, { after: 6.99, minutes: 10, paid: true }, { after: 10.99, minutes: 10, paid: true }], more: none,
        rule: "Staff take a 30-minute meal break for 8 hours in a row, and a paid 10-minute rest break from 3:30 hours, a second from 7 and a third from 11.",
        source: src("Nevada Office of the Labor Commissioner", "Meals and rest periods", "https://labor.nv.gov/uploadedFiles/labornvgov/content/Employer/Meals%20and%20Rest%20Periods%2011.2023.pdf", "2023") },
    "US-NH": meal(5, 30, "Staff take a 30-minute meal break after 5 hours in a row, unless they can eat while working.",
        src("New Hampshire General Court", "RSA 275:30-a", "https://gc.nh.gov/rsa/html/XXIII/275/275-mrg.htm"), { within: 5 }),
    "US-NY": meal(6, 30, "Staff who work a day of more than 6 hours that runs through midday take a 30-minute meal break between 11:00 and 14:00. 20 minutes more between 17:00 and 19:00 for a day from before 11:00 to after 19:00.",
        src("New York State Department of Labor", "Guidelines for meal periods", "https://dol.ny.gov/ls443-guidelines-meal-periods")),
    "US-ND": meal(5, 30, "Staff take a 30-minute meal break for a shift over 5 hours when 2 or more staff are on duty. The employee may waive it.",
        src("North Dakota Department of Labor and Human Rights", "Wage and hour FAQ", "https://www.nd.gov/labor/wage-and-hour-faq")),
    "US-OR": { meal: [{ after: 5.99, minutes: 30 }], rests: [{ after: 2, minutes: 10, paid: true }, { after: 5.99, minutes: 10, paid: true }, { after: 10, minutes: 10, paid: true }], more: none,
        rule: "Staff take a 30-minute meal break for 6 hours or more, and a paid 10-minute rest break for every 4 hours.",
        source: src("Oregon Bureau of Labor and Industries", "Meals and breaks", "https://www.oregon.gov/boli/workers/Pages/meals-and-breaks.aspx") },
    "US-RI": { meal: [{ after: 5.99, minutes: 20 }, { after: 7.99, minutes: 30 }], rests: none, more: none,
        rule: "Staff take a 20-minute meal break in a 6-hour shift and 30 minutes in an 8-hour shift. Not where fewer than 3 people are on the shift.",
        source: src("Rhode Island General Assembly", "Gen. Laws s.28-3-14", "https://webserver.rilegislature.gov/Statutes/TITLE28/28-3/28-3-14.htm") },
    "US-TN": meal(5.99, 30, "Staff take 30 minutes for 6 hours in a row, not in the first hour.",
        src("Tennessee Department of Labor and Workforce Development", "Wages and breaks", "https://www.tn.gov/workforce/employees/labor-laws/labor-laws-redirect/wages-breaks.html"), { notFirst: 1 }),
    "US-VT": { meal: none, rests: none, more: none, rule: "Staff get \"reasonable opportunities\" to eat and use the toilet. The law sets no minutes.",
        source: src("Vermont General Assembly", "21 V.S.A. s.304", "https://legislature.vermont.gov/statutes/section/21/005/00304") },
    "US-WA": { meal: [{ after: 5, minutes: 30 }], within: 5, notFirst: 2, rests: [{ after: 3, minutes: 10, paid: true }, { after: 7, minutes: 10, paid: true }, { after: 11, minutes: 10, paid: true }], more: none,
        rule: "Staff take a 30-minute meal break over 5 hours, starting in the 2nd to 5th hour, and a paid 10-minute rest break for every 4 hours, never more than 3 hours without one.",
        source: src("Washington State Department of Labor & Industries", "Rest breaks, meal periods and schedules", "https://lni.wa.gov/workers-rights/workplace-policies/rest-breaks-meal-periods-and-schedules") },
    "US-WV": meal(5.99, 20, "Staff take a 20-minute meal break for 6 hours or more.", src("West Virginia Legislature", "Code s.21-3-10a", "https://code.wvlegislature.gov/pdf/21-3-10A/")),
    // (Canada: each province's and territory's own, Research 27 s5.3.)
    "CA-AB": meal(5, 30, "Staff take a 30-minute break, paid or unpaid, after the first 5 hours, and two for a day of 10 hours or more.",
        src("Government of Alberta", "Hours of work and rest", "https://www.alberta.ca/hours-work-rest"), { within: 5, more: [{ after: 9.99, minutes: 30 }] }),
    "CA-BC": meal(5, 30, "Staff take a 30-minute meal break so they never work more than 5 hours in a row.",
        src("Government of British Columbia", "Hours of work", "https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/hours"), { within: 5 }),
    "CA-MB": meal(5, 30, "Staff take a 30-minute break after every 5 hours in a row.", src("Government of Manitoba", "Hours of work and breaks", "https://gov.mb.ca/labour/standards/print,doc,hours-and-breaks,factsheet.html"), { within: 5 }),
    "CA-NB": meal(5, 30, "Staff take a 30-minute break after each 5 hours in a row.", src("WorkSafeNB", "Food and rest period: effect of short break", "https://www.worksafenb.ca/policy-and-legal/legal/interpretations/food-rest-period-effect-of-short-break"), { within: 5 }),
    "CA-NL": meal(5, 60, "Staff take a 1-hour break after each 5 hours in a row, unless their contract sets another.",
        src("House of Assembly Newfoundland and Labrador", "Labour Standards Act", "https://assembly.nl.ca/Legislation/sr/statutes/l02.htm"), { within: 5 }),
    "CA-NT": meal(5, 30, "Staff take a 30-minute break after 5 hours in a row.", src("Government of the Northwest Territories", "Employment standards fact sheet", "https://www.ece.gov.nt.ca/en/content/employment-standards-fact-sheet"), { within: 5 }),
    "CA-NS": meal(5, 30, "Staff take a 30-minute break so they never work more than 5 hours in a row.", src("Government of Nova Scotia", "Breaks, period of rest", "https://novascotia.ca/lwd/employmentrights/hours.asp"), { within: 5 }),
    "CA-NU": { meal: none, rests: none, more: none, rule: "The Labour Standards Act sets no break during the day.", source: src("Government of Nunavut", "Labour Standards Act", "https://gov.nu.ca/sites/default/files/labour_standards_act.pdf") },
    "CA-ON": meal(5, 30, "Staff take a 30-minute eating period so they never work more than 5 hours in a row. By agreement it can be two parts that add up to 30 minutes.",
        src("Government of Ontario", "Your guide to the Employment Standards Act: hours of work", "https://www.ontario.ca/document/your-guide-employment-standards-act-0/hours-work"), { within: 5 }),
    "CA-PE": meal(5, 30, "Staff take a 30-minute break every 5 hours in a row. Paid if it is split.",
        src("Government of Prince Edward Island", "Breaks: meal and rest periods", "https://www.princeedwardisland.ca/en/information/workforce-and-advanced-learning/breaks-meal-and-rest-periods"), { within: 5 }),
    "CA-QC": meal(5, 30, "Staff take a 30-minute meal break after 5 hours in a row. It is paid if they must stay at their workstation.",
        src("CNESST", "Time worked, breaks and 3-hour indemnity", "https://www.cnesst.gouv.qc.ca/en/working-conditions/work-schedule-and-termination-employment/work-schedule/presence-work-breaks-and-weekly-rest-period"), { within: 5 }),
    "CA-SK": meal(5, 30, "Staff take a 30-minute meal break within every 5 hours.",
        src("Government of Saskatchewan", "Work schedules and breaks", "https://www.saskatchewan.ca/business/employment-standards/work-schedules-modified-work-arrangements-and-permits/work-schedules-and-breaks"), { within: 5 }),
    "CA-YT": meal(5, 30, "Staff take a 30-minute break so they never work more than 5 hours in a row (6 on a day over 10 hours).",
        src("Government of Yukon", "Employment standards: general fact sheet", "https://yukon.ca/sites/yukon.ca/files/cs/cs-general-fact-sheet-employment-standards.pdf"), { within: 5 })
};

/** The US federal sentence: no break in federal law; a short break given is paid, a meal is not (29 C.F.R. 785.18 and 785.19). */
const US_FEDERAL: BreakRule = { meal: none, rests: none, more: none,
    rule: "No federal law requires a break. A break of 5 to 20 minutes, when given, is paid. A meal break of 30 minutes or more, free from work, is unpaid.",
    source: src("U.S. Department of Labor", "Breaks and meal periods", "https://www.dol.gov/node/21820") };

/**
 * The break rule of a place: its state's or province's where it has one, else its country's (a US state with none: the federal sentences, no break; a Canadian
 * place not chosen: Ontario's, Research 26 gap G1); none for a country outside the six.
 */
export function breakRuleOf(country: string, subdivision = ""): BreakRule | null {
    const code = subdivision ? subdivisionOption(country, subdivision)?.code ?? "" : "";
    if (code && BREAK_RULES[country + "-" + code]) {
        return BREAK_RULES[country + "-" + code];
    }
    if (country === "US") return US_FEDERAL;
    if (country === "CA") return BREAK_RULES["CA-ON"];
    return BREAK_RULES[country] ?? null;
}

/** The least meal break for a day of `hours` Hrs under a rule, in minutes: the longest tier the day passes (0: none due). */
export function leastBreak(rule: BreakRule | null, hours: number): number {
    return (rule?.meal ?? []).filter(tier => hours > tier.after + 0.005).reduce((most, tier) => Math.max(most, tier.minutes), 0);
}
