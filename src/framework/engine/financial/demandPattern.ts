import type { OfferingAnswers, OfferingContext } from "../choices/OfferingQuestions.ts";
import type { BusinessCustomerSegmentValue, BusinessOfferingValue } from "../answers/AnswerBusinessFoundation.ts";
import { effectiveOfferingAnswers, effectiveSegmentAnswers, offeringContextOf } from "../answers/EffectiveAnswers.ts";
import type { SegmentIdentity } from "../SegmentContext.ts";
import type { PeriodKind } from "../legal/YearPeriods.ts";
import { seriesMonths, seriesSource, type ShopKind } from "./shoppingMonths.ts";

/*
    THE DEMAND PATTERN OF EACH OFFERING (the proposal "Busy & quiet periods in the forecast", B3; owner's go 2027-01-02 17:30 UTC+2; Questions 18 s3).

    The first answer that decides it, in this order (Research 1 s2.1: OpenStax Principles of Marketing 5.1, occasion and usage segmentation):
    1. Subscription: bought on a subscription, a standing order or a retainer. Renewals come every month.
    2. Level need: a Segment that buys out of a need (and not for sales, seasons or planned gifts), out of habit or urgently; a Health, Everyday Needs,
       Protection or Access main purpose; Baby items.
    3. Deadline-led: a Compliance main purpose, or a legal or accounting activity code.
    4. Budget-led: a business or public buyer.
    5. Term-led: an end user who is a minor, a Learning main purpose, or a skill they learn.
    6. Life-event-led: a wedding among the occasions (O41), whose months follow the country's marriages by month. New babies and birthdays, where they are
       the only occasions, stay level: births change little from month to month (CSO VSA19, NCHS NVSR 57(19)).
    7. Gift peak: a Gifting main purpose, a buyer who buys for someone else, jewellery or toys, a Segment that shops for sales, seasons or planned gifts,
       or a gift occasion (O41).
    8. Summer-led: an experience or treatment, an Entertainment or Social main purpose.
    9. Otherwise a product sold to people follows its kind's shop figures (the shop pattern, as the app did before), and anything else stays level.

    A pattern names the series the months take and the periods the months line's "i" names (YearPeriods.ts). Where the country publishes no series for it,
    the months stay level, and the "i" still names its dates. Only the main purpose (the first chosen) decides, as the purposes are the Organisation's.
*/

type DemandPatternId = "subscription" | "need" | "deadline" | "budget" | "term" | "lifeEvent" | "gift" | "summer" | "shop" | "level";

interface DemandPattern {
    id: DemandPatternId;
    /** The series its months take ("GB:home"), or null where they stay level. */
    series: string | null;
    /** The twelve factors, January to December, or null: level. */
    months: number[] | null;
    /** The kinds of period its "i" names. */
    periods: readonly PeriodKind[];
}

/** What decides the pattern: the Offering's context and answers, as its card shows them, and where its Segment's customers shop. */
interface PatternInput {
    context: OfferingContext;
    answers: OfferingAnswers;
    /** What makes the Segment's customers go shopping (Box 4, 3). */
    trigger?: readonly string[];
    /** The revenue stream charges again and again (a subscription or a retainer). */
    recurring?: boolean;
}

/** The kinds of shop each physical kind (O31) follows. */
const PHYSICAL_SERIES: Readonly<Record<string, ShopKind>> = {
    clothing: "clothing", home: "home", electronics: "home",
    jewellery: "other", art: "other", toys: "other", beauty: "other", craft: "other", sport: "other", pets: "other"
};

/** The occasions of O41 that are life events, and those that are gifts. */
const ALL_YEAR = ["newbaby", "birthday"];
const GIFT_OCCASIONS = ["christmas", "blackfriday", "mothers", "fathers", "valentines", "festival", "thanksgiving"];

/** The legal and accounting activity codes, by scheme: SIC and NACE 69, NAICS 5411 and 5412, ANZSIC 693. */
const DEADLINE_CODES: Readonly<Record<string, readonly string[]>> = { GB: ["69"], IE: ["69"], US: ["5411", "5412"], CA: ["5411", "5412"], AU: ["693"], NZ: ["693"] };

const PERIODS: Readonly<Record<DemandPatternId, readonly PeriodKind[]>> = {
    subscription: ["sale"], need: [], deadline: ["deadline"], budget: ["budget"], term: ["school"], lifeEvent: [], gift: ["gift", "sale", "festival"],
    summer: ["school"], shop: ["gift", "sale"], level: []
};

const first = (answers: OfferingAnswers, id: string) => answers[id]?.[0] ?? "";

/** The Offering's demand pattern (see above). */
export function demandPattern({ context, answers, trigger = [], recurring = false }: PatternInput): DemandPattern {
    const country = context.country ?? "";
    const purpose = context.purposes?.[0] ?? "";
    const kind = first(answers, "o31");
    const which = first(answers, "o32");
    const occasions = answers.o41 ?? [];
    const people = context.frame !== "business";
    const codes = (context.activityCodes ?? []).map(code => code.replace(/\D/g, ""));
    const product = context.type === "Physical product" || context.type === "Digital product";
    // (The shop series of a product: the physical kind's, a digital product's online shops'.)
    const shopSeries = context.type === "Physical product" && PHYSICAL_SERIES[kind] ? country + ":" + PHYSICAL_SERIES[kind]
        : context.type === "Digital product" ? country + ":online" : null;
    const id = ((): DemandPatternId => {
        if (recurring || first(answers, "o28") === "subscription" || first(answers, "o25") === "retainer") {
            return "subscription";
        }
        if ((trigger.includes("need") && !trigger.includes("seasonal")) || context.path === "habit" || context.path === "urgent"
            || ["health", "everyday", "protection", "access"].includes(purpose) || which === "baby") {
            return "need";
        }
        if (purpose === "compliance" || codes.some(code => (DEADLINE_CODES[country] ?? []).some(prefix => code.startsWith(prefix)))) {
            return "deadline";
        }
        if (!people) {
            return "budget";
        }
        if (context.children === "minor" || (context.userStages ?? []).includes("age:minor") || context.segmentAge === "minor" || purpose === "learning" || first(answers, "o34") === "skill") {
            return "term";
        }
        if (occasions.includes("wedding") || (occasions.length > 0 && occasions.every(entry => ALL_YEAR.includes(entry)))) {
            return "lifeEvent";
        }
        if (purpose === "gifting" || context.buyer === "proxy" || ["jewellery", "toys"].includes(kind) || trigger.includes("seasonal") || occasions.some(entry => GIFT_OCCASIONS.includes(entry))) {
            return "gift";
        }
        if (first(answers, "o34") === "experience" || purpose === "entertainment" || purpose === "social") {
            return "summer";
        }
        return product && shopSeries ? "shop" : "level";
    })();
    const series = id === "gift" || id === "shop" ? shopSeries
        : id === "deadline" ? country + ":accounting"
            : id === "term" ? country + ":classes"
                : id === "summer" ? country + ":recreation"
                    : id === "lifeEvent" && occasions.includes("wedding") ? country + ":weddings" : null;
    const months = series ? seriesMonths(series) : null;
    return { id, series: months ? series : null, months, periods: PERIODS[id] };
}

/** The source of a pattern's months, for the "i"; null where they stay level. */
function patternSource(pattern: DemandPattern): string | null {
    return pattern.series ? seriesSource(pattern.series) : pattern.id === "lifeEvent" ? BIRTHS_SOURCE : null;
}

/** Why birthdays and new babies stay level: births by month stay within a tenth of the average month. */
const BIRTHS_SOURCE = "Central Statistics Office, births by month of occurrence (VSA19), 2022 to 2024, and National Center for Health Statistics, National Vital Statistics Reports 57(19), births by month, 2008";

/** An Offering's demand pattern from the answers as the cards show them: its own, its Segment's and the Organisation's (the country the plan sells in). */
export function offeringDemandPattern(offering: BusinessOfferingValue, segment: BusinessCustomerSegmentValue, identity: SegmentIdentity | undefined, country: string, recurring = false): DemandPattern {
    const context = offeringContextOf(offering, segment, identity);
    return demandPattern({
        context: { ...context, country: context.country || country },
        answers: effectiveOfferingAnswers(offering, segment, identity),
        trigger: effectiveSegmentAnswers(segment, identity).trigger ?? [],
        recurring
    });
}

/* ==========================================================
   The months line under Expected Sales (B4)
========================================================== */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** What each series counts, in the line's words. */
const SERIES_WORDS: Readonly<Record<string, string>> = {
    clothing: "clothing shops", home: "home goods shops", other: "gift & hobby shops", online: "online shops",
    accounting: "accountants", classes: "classes & lessons", recreation: "days out & recreation", weddings: "weddings"
};

/** Why a pattern with no months stays level, in the line's words. */
const LEVEL_WHY: Readonly<Record<DemandPatternId, string>> = {
    subscription: "renewals come each month",
    need: "a need is bought all year",
    budget: "business buyers buy all year",
    lifeEvent: "birthdays and new babies come all year",
    level: "nothing in the answers sets a season",
    deadline: "the official monthly figures here give no pattern for this work",
    term: "the official monthly figures here give no pattern for classes",
    summer: "the official monthly figures here give no pattern for days out",
    gift: "the official monthly figures here give no pattern for this kind",
    shop: "the official monthly figures here give no pattern for this kind"
};

/** A day as the "i" writes it: "29 Oct 2027". */
const dayWords = (date: string) => Number(date.slice(8, 10)) + " " + SHORT[Number(date.slice(5, 7)) - 1] + " " + date.slice(0, 4);

/** One point of the months line's "i": a sentence, or a title and its text. */
type MonthsPoint = string | { title: string; text: string };

/**
 * THE MONTHS LINE (B4): one line under Expected Sales on how the Offering's sales spread over the year, and its "i": the busiest and quietest months with their
 * size, the periods its pattern names (YearPeriods.ts) in the year given, each with its census share where it is a festival, the last day to order for
 * Christmas where it is sent, the months with closed days (B5), and the figures' source.
 */
export function monthsLine(pattern: DemandPattern, periods: readonly { name: string; start: string; end: string; share?: { group: string; percent: number } }[], extra: { days?: number; closed?: readonly string[] } = {}): { line: string; points: MonthsPoint[] } {
    const points: MonthsPoint[] = ["How this Offering's sales spread over the year. The year's total stays the same."];
    let line: string;
    if (pattern.months && pattern.series) {
        const high = pattern.months.indexOf(Math.max(...pattern.months));
        const low = pattern.months.indexOf(Math.min(...pattern.months));
        const words = SERIES_WORDS[pattern.series.split(":")[1]] ?? "this kind";
        line = "Busiest in " + MONTHS[high] + ", quietest in " + MONTHS[low] + ", as the official monthly figures for " + words + " here show.";
        points.push({ title: "Busiest", text: MONTHS[high] + ", " + Math.round((pattern.months[high] - 1) * 100) + "% above an average month" });
        points.push({ title: "Quietest", text: MONTHS[low] + ", " + Math.round((1 - pattern.months[low]) * 100) + "% below an average month" });
    } else {
        line = "Every month sells the same, as " + LEVEL_WHY[pattern.id] + ".";
    }
    for (const period of periods) {
        const when = period.start === period.end ? dayWords(period.start) : dayWords(period.start) + " to " + dayWords(period.end);
        points.push({ title: period.name, text: when + (period.share ? " (" + period.share.group + ", " + period.share.percent + "% of people here)" : "") });
    }
    // (A physical product sent for Christmas: the last day to order, its delivery time before Christmas Eve.)
    const christmas = periods.find(period => period.name === "Christmas");
    if (extra.days && extra.days > 0 && christmas) {
        const year = Number(christmas.end.slice(0, 4));
        const last = new Date(Date.UTC(year, 11, 24 - extra.days));
        points.push({ title: "Last day to order for Christmas", text: dayWords(last.toISOString().slice(0, 10)) });
    }
    // (Closed days (B5): the months where walk-in sales stop.)
    if (extra.closed && extra.closed.length > 0) {
        points.push({ title: "Closed days", text: "Sales made in person stop on them, in " + extra.closed.map(month => MONTHS[Number(month.slice(5, 7)) - 1]).join(", ") + ". Online and posted sales go on." });
    }
    // (Weddings: the sale counts in the wedding's month, when the work is done (IFRS 15). A booking taken ahead brings its deposit earlier.)
    if (pattern.series?.endsWith(":weddings")) {
        points.push({ title: "Booked ahead", text: "Each sale counts in the month of the wedding, when the work is done. A booking taken months ahead brings its deposit in earlier." });
    }
    const source = patternSource(pattern);
    if (source) {
        points.push({ title: "Source", text: source });
    }
    return { line, points };
}
