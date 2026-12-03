/*
    THE BETA QUESTIONNAIRE, VERSION 2 (Research 8, approved by the owner on 2026-12-02 01:38 UTC+2). Every question is one entry of this list: the pop-ups, the
    checks of what is answered and the sending are made from it, so changing, adding or removing a question is changing this file.

    Three parts (Research 8, section 1): the beginning, once on the device; each System, once, when its pages are all defined; and the end, once all four
    Systems are complete. A question's number (#, 1 to 27) and its code (B1, ID1, E9) are permanent; the version goes with every part sent, so answers to a
    changed questionnaire are never mixed with older ones.
*/

/** Raise it whenever a question, its words or its options change. */
export const BETA_QUESTIONNAIRE_VERSION = 2;

/** The parts, each its own pop-up and each sent on its own. */
export type BetaPart = "beginning" | "identity" | "brand" | "business" | "strategy" | "end";

/** The four Systems, in the app's order (their ids, data/systems.ts). */
export const SYSTEM_PARTS = ["identity", "brand", "business", "strategy"] as const;
export type SystemPart = typeof SYSTEM_PARTS[number];

/** The kinds of question, each drawn with one of the app's own controls (Research 8, section 8.1). */
export type BetaQuestionKind =
    | "consent"   // a tick (TickField); B5 opens its email box
    | "single"    // one choice (FittingRadioChoice)
    | "multi"     // ticks, up to `max` (TickField), kept in the order ticked
    | "appsUsed"  // ticks of known apps, and Other as one row of three cells (B2.1)
    | "scale"     // a rating 1 to 5 (RatingScale)
    | "group"     // several rows rated 1 to 5 (RatingScaleGroup)
    | "slider";   // one amount a month (BetaSlider, E9)

/** What the founder's answers and plan make known when a part opens: the documents and tools they opened (E1, E3). */
export interface BetaContext {
    documentsOpened: string[];
    toolsUsed: string[];
}

export interface BetaQuestion {
    /** # in Research 8: the order asked, 1 to 27. */
    number: number;
    /** No. in Research 8: B1, ID1, BU5, E9. */
    code: string;
    part: BetaPart;
    words: string;
    kind: BetaQuestionKind;
    options?: string[];
    /** For "multi": the most ticks. */
    max?: number;
    /** For "group": its rows, fixed or from what the founder opened. */
    rows?: string[];
    rowsFrom?: "documents" | "tools";
    /** For "scale" and "group": what 1 and 5 mean (said in the "i"). */
    lowWords?: string;
    highWords?: string;
    /** The heading band it starts, at the end (Research 8, "The end"). */
    heading?: string;
    /** Its "i" (Research 8, section 4). */
    info: string[];
    /** Shown only after an earlier answer (B2.1, E8, E9). */
    showIf?: (answers: Readonly<Record<string, BetaAnswer>>) => boolean;
    /** Every question must be answered, except where consent must stay a free choice (B5; GDPR). */
    optional?: boolean;
    /** B5: the email box it opens when ticked. */
    withEmail?: boolean;
}

/** The planning apps founders name most (marketing/04-pricing-strategy.md, sections 1 and 3). */
export const KNOWN_PLANNING_APPS = ["LivePlan", "Upmetrics", "IdeaBuddy", "Bizplan", "Enloop", "ProjectionHub", "PlanGuru"];

/** The tools whose use E3 asks about, as the summary of use records them (BetaQuestionnaireService.noteTool). */
export const BETA_TOOLS = ["Workbook", "Review", "Notes", "Calendar", "Search", "Focus", "Glossary", "Handbook", "Keyboard shortcuts", "Appearance"];

const NOT_YET_FULLY = { lowWords: "Not yet", highWords: "Fully" };

const B2_PLANNING_APP = "With a planning app";

export const BETA_QUESTIONS: BetaQuestion[] = [

    // The beginning: once on the device, after the welcome (Interface 12, section 3).
    {
        number: 1, code: "B1", part: "beginning", kind: "single", words: "Who is this plan for?",
        options: ["My own business", "Someone else's business (I advise, mentor or teach)", "A course or practice"],
        info: ["Choose the one closest to you.", "Advisers, mentors and teachers use TILES too; this helps us make it right for each."]
    },
    {
        number: 2, code: "B2", part: "beginning", kind: "single", words: "How did you plan a business before?",
        options: ["This is my first plan", B2_PLANNING_APP, "With a template (Word, Excel, a bank's or a course's form)", "With an adviser or accountant", "With my own notes"],
        info: ["Any plan counts: a full plan, a lender's form or a plan for a course.", "Choose the way you used most.", "It shows what founders use besides TILES, and how much help first-timers need."]
    },
    {
        number: 3, code: "B2.1", part: "beginning", kind: "appsUsed", words: "Which planning app did you use? Choose all that apply.",
        options: KNOWN_PLANNING_APPS,
        showIf: answers => answers.B2 === B2_PLANNING_APP,
        info: ["Tick every app you used.", "For another app, add its name, its monthly price and how you found it.", "It shows which apps founders compare TILES with."]
    },
    {
        number: 4, code: "B3", part: "beginning", kind: "single", words: "How did you hear about TILES?",
        options: ["LinkedIn", "Another social network", "A friend or colleague", "An adviser, course or support service", "A search engine", "An app store", "An online community or forum", "An article or blog"],
        info: ["The first place you heard of TILES.", "It shows us where to tell other founders about it."]
    },
    {
        number: 5, code: "B4", part: "beginning", kind: "consent", words: "TILES can use my answers, and the details of my plan shown with them, to improve the app.",
        info: ["Your plan itself stays on your device.", "Only your answers to these questions, and the details shown with each part, are sent.", "The Privacy Policy explains how they are kept, and for how long."]
    },
    {
        number: 6, code: "B5", part: "beginning", kind: "consent", words: "You can contact me about my answers.", optional: true, withEmail: true,
        info: ["Tick it if you are happy to hear from us about your answers.", "We use your email for this alone."]
    },

    // Identity.
    { number: 7, code: "ID1", part: "identity", kind: "scale", words: "Can you explain what your business does?", ...NOT_YET_FULLY, info: ["Think of telling a customer or a lender about your business today.", "Your rating shows whether Identity helped you put it into words."] },
    { number: 8, code: "ID2", part: "identity", kind: "scale", words: "Can you say what your business stands for?", ...NOT_YET_FULLY, info: ["Your purpose, your values and where you want the business to be.", "Your rating shows whether Identity helped you say it."] },
    { number: 9, code: "ID3", part: "identity", kind: "scale", words: "Do you know what it takes to set up your business legally?", ...NOT_YET_FULLY, info: ["The registrations, taxes and legal costs for your country and business.", "Your rating helps us check the rules for your country."] },
    { number: 10, code: "ID4", part: "identity", kind: "scale", words: "Can you show what each founder brings to the business?", ...NOT_YET_FULLY, info: ["Each founder's roles, experience and skills.", "Your rating shows whether Identity helped you present them."] },

    // Brand.
    { number: 11, code: "BR1", part: "brand", kind: "scale", words: "Will your business look and sound the same wherever people meet it?", ...NOT_YET_FULLY, info: ["Your website, your posts, your packaging, your emails.", "Your rating shows whether Brand gave you clear standards."] },

    // Business.
    { number: 12, code: "BU1", part: "business", kind: "scale", words: "Can you explain why customers will choose you?", ...NOT_YET_FULLY, info: ["Think of the people who will buy, and what makes them choose you.", "Your rating shows whether Business helped you see it."] },
    { number: 13, code: "BU2", part: "business", kind: "scale", words: "Do you know how you will win your customers?", ...NOT_YET_FULLY, info: ["How people will hear of you, choose you and buy.", "Your rating shows whether Business helped you plan it."] },
    { number: 14, code: "BU3", part: "business", kind: "scale", words: "Do you know what you need to start and run the business?", ...NOT_YET_FULLY, info: ["The people, things, activities and partners the business needs.", "Your rating shows whether Business helped you list them."] },
    { number: 15, code: "BU4", part: "business", kind: "scale", words: "Can you deliver everything you plan to sell?", ...NOT_YET_FULLY, info: ["Your time, your skills and the help you will need.", "Your rating shows whether Business helped you check it."] },
    { number: 16, code: "BU5", part: "business", kind: "scale", words: "Do you know when your business will make money?", ...NOT_YET_FULLY, info: ["Your sales, costs, funding and when you break even.", "Your rating shows whether Business helped you work it out."] },

    // Strategy.
    { number: 17, code: "ST1", part: "strategy", kind: "scale", words: "Do you know your next steps?", ...NOT_YET_FULLY, info: ["What you will do in the coming months, and in what order.", "Your rating shows whether Strategy gave you a clear direction."] },
    { number: 18, code: "ST2", part: "strategy", kind: "scale", words: "Can you tell whether your plan is on track?", ...NOT_YET_FULLY, info: ["The goals, dates and measures that show progress.", "Your rating shows whether Strategy helps you review your plan."] },

    // The end, once all four Systems are complete.
    {
        number: 19, code: "E1", part: "end", kind: "group", heading: "What TILES did for you", words: "How well does each document present your business?",
        rowsFrom: "documents", lowWords: "Poorly", highWords: "Very well",
        info: ["How clearly and convincingly the document shows your business to a reader.", "It shows which document to improve first."]
    },
    {
        number: 20, code: "E2", part: "end", kind: "group", words: "How much did TILES help you with each of these?",
        rows: ["Seeing my business as a whole", "Knowing my customers", "Knowing whether the money works", "Having a plan to act on"], lowWords: "Not at all", highWords: "A great deal",
        info: ["Rate each one for your plan.", "Strong ratings are what we keep; low ones show what to improve."]
    },
    {
        number: 21, code: "E3", part: "end", kind: "group", words: "How useful was each tool you used?",
        rowsFrom: "tools", lowWords: "Not useful", highWords: "Very useful",
        info: ["Only the tools you opened are listed.", "Your ratings show which tools to keep and which to improve."]
    },
    {
        number: 22, code: "E4", part: "end", kind: "multi", heading: "What it could do next", words: "Which features should TILES add next? Choose up to three.", max: 3,
        options: ["An AI assistant that suggests and checks answers", "Working on a plan with your team", "Saving to the cloud", "Templates for your industry", "A one-page summary", "A pitch deck", "TILES in your language", "Answering by voice", "A link to your accounting software"],
        info: ["Features TILES could add next.", "Your choices set the order in which they are built."]
    },
    {
        number: 23, code: "E5", part: "end", kind: "group", heading: "How it felt", words: "How did you feel while planning with TILES?",
        rows: ["Confused to Confident", "Stressed to Calm", "Lost to In control"], lowWords: "the first feeling", highWords: "the second",
        info: ["Choose a point between the two feelings on each row.", "Your ratings show whether TILES feels clear and calm to use."]
    },
    {
        number: 24, code: "E6", part: "end", kind: "group", words: "How easy and comfortable was TILES to use?",
        rows: ["Using TILES overall: Hard to Easy", "Reading the text: Hard to Easy", "Understanding the words: Hard to Easy", "After a session: Tired to Fresh", "Contrast and colours: Hard to see to Clear", "Text size: Too small to Comfortable", "The reading mode you used: Uncomfortable to Comfortable"],
        lowWords: "the first end", highWords: "the second",
        info: ["Think of using TILES overall, then reading, the words, the colours and the text size.", "Your ratings show where TILES needs to be easier on the eyes and the mind."]
    },
    {
        number: 25, code: "E7", part: "end", kind: "scale", words: "How much would you miss TILES if it were gone?", lowWords: "Not at all", highWords: "Very much",
        info: ["Imagine TILES were gone tomorrow.", "Your rating shows how much TILES matters to the founders who use it."]
    },
    {
        number: 26, code: "E8", part: "end", kind: "scale", heading: "How it compares, and what it is worth", words: "Was TILES more useful than what you used before?", lowWords: "Less useful", highWords: "Far more useful",
        showIf: answers => typeof answers.B2 === "string" && answers.B2 !== "This is my first plan" && answers.B2 !== "With my own notes",
        info: ["Compare with the app, template or help you used before.", "Your rating shows where TILES stands."]
    },
    {
        number: 27, code: "E9", part: "end", kind: "slider", words: "What would you pay each month for TILES?",
        showIf: answers => answers.B1 !== "A course or practice",
        info: ["Think of what TILES does for your business each month.", "Your answer helps set a fair monthly price after the Beta."]
    },

];

/** Every question of a part, in the order asked. */
export function partQuestions(part: BetaPart): BetaQuestion[] {
    return BETA_QUESTIONS.filter(question => question.part === part);
}

/** Every question, in the order asked. */
export function allBetaQuestions(): BetaQuestion[] {
    return BETA_QUESTIONS;
}

/** B2.1's answer: the known apps ticked, and Other's three cells. */
export interface AppsUsedAnswer {
    apps: string[];
    other?: { name: string; monthly?: number; experience?: number };
}

/** E9's answer: the amount a month and the currency's code. */
export interface SliderAnswer {
    amount: number;
    currency: string;
}

/** One answer: a choice's words, ticks' words in the order ticked, a rating, rows' ratings, the apps used, an amount; consent is true when ticked. */
export type BetaAnswer = string | string[] | number | boolean | Record<string, number> | AppsUsedAnswer | SliderAnswer;

/** The rows of a rating group for this founder. */
export function groupRows(question: BetaQuestion, context: BetaContext): string[] {
    if (question.rowsFrom === "documents") {
        return context.documentsOpened;
    }
    if (question.rowsFrom === "tools") {
        return BETA_TOOLS.filter(tool => context.toolsUsed.includes(tool));
    }
    return question.rows ?? [];
}

/** Whether a question is asked of this founder: its condition, and a rating group with rows to rate (E1 with no document opened, E3 with no tool, are left out). */
export function isAsked(question: BetaQuestion, answers: Readonly<Record<string, BetaAnswer>>, context: BetaContext): boolean {
    if (question.showIf && !question.showIf(answers)) {
        return false;
    }
    return question.kind !== "group" || groupRows(question, context).length > 0;
}

const rating = (value: unknown, top = 5): boolean => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= top;

/** Whether an answer counts as given for its question. */
export function isAnswered(question: BetaQuestion, answer: BetaAnswer | undefined, context: BetaContext = { documentsOpened: [], toolsUsed: [] }): boolean {
    switch (question.kind) {
        case "consent":
            return answer === true;
        case "single":
            return typeof answer === "string" && (question.options ?? []).includes(answer);
        case "multi":
            return Array.isArray(answer) && answer.length > 0 && (question.max === undefined || answer.length <= question.max);
        case "appsUsed": {
            const apps = answer as AppsUsedAnswer | undefined;
            if (!apps || typeof apps !== "object" || !Array.isArray(apps.apps)) {
                return false;
            }
            const other = apps.other;
            const otherDone = !other || (other.name.trim() !== "" && rating(other.experience, 10));
            return (apps.apps.length > 0 || other !== undefined) && otherDone;
        }
        case "scale":
            return rating(answer);
        case "group": {
            const rows = groupRows(question, context);
            const values = answer as Record<string, number> | undefined;
            return !!values && typeof values === "object" && rows.every(row => rating(values[row]));
        }
        case "slider": {
            const price = answer as SliderAnswer | undefined;
            return !!price && typeof price === "object" && typeof price.amount === "number" && typeof price.currency === "string";
        }
    }
}

/** E9's range in a currency, in whole units (Research 8, E9): pounds, euros, and 10 to 40 for the four dollars; any other currency in US dollars. */
export function sliderRange(currency: string | undefined): { currency: string; symbol: string; name: string; low: number; high: number } {
    switch (currency) {
        case "GBP": return { currency: "GBP", symbol: "£", name: "pounds", low: 8, high: 30 };
        case "EUR": return { currency: "EUR", symbol: "€", name: "euros", low: 9, high: 35 };
        case "CAD": return { currency: "CAD", symbol: "CA$", name: "Canadian dollars", low: 10, high: 40 };
        case "AUD": return { currency: "AUD", symbol: "A$", name: "Australian dollars", low: 10, high: 40 };
        case "NZD": return { currency: "NZD", symbol: "NZ$", name: "New Zealand dollars", low: 10, high: 40 };
        default: return { currency: "USD", symbol: "$", name: "US dollars", low: 10, high: 40 };
    }
}
