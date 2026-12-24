import { asText } from "../answers/Readers.ts";

/*
    THE MISSION'S AND THE VISION'S QUESTIONS, PB14 TO PB18, AND THE VALUES' KINDS, PB13 (Questions 9, sections 8 and 9). The Mission & Vision card asks short
    free-text questions (owner, 2026-12-23: "Better create 2-3 free text questions, that would describe and help to define better the mission and vision"; his go
    the same day): the Mission's three parts, who, what and why (Questions 9, 3.1; BDC; Upmetrics), and the Vision's two, the customers' future and the business by
    then (BDC; Business Victoria). Each text's draft is written from its answers; the founder edits it freely. PB13 the kind of value that matters most in how
    the business works (the Competing Values Framework: Cameron and Quinn, 2011, University of Michigan), each tick starting a line of the Values. Saved in the
    Identity System: PB14 to PB18 in Definition (section 1) beside the Mission and the Vision, PB13 in Purpose (section 2) beside the Values.
*/

/** The most PB13 takes. */
export const VALUE_KINDS_MAX = 2;

export const PB13_LABEL = "What matters most in how you work?";

export const PB13_INFO = [
    "The kind of value your business holds to in its daily work.",
    "Each choice starts a line of your Values; finish it in your own words.",
    "Based on: the Competing Values Framework {cameronQuinnCulture}."
];

/** PB13's options: the four kinds of the Competing Values Framework, each with the word its Values line starts with. */
export const VALUE_KINDS = [
    { id: "collaborate", label: "Caring for people & working together", word: "Care" },
    { id: "create", label: "Making new & better things", word: "Craft" },
    { id: "compete", label: "Winning customers & results", word: "Results" },
    { id: "control", label: "Doing things right, every time", word: "Reliability" }
] as const;

/** A list of ids as saved: strings, each once, at most `max`, only the known ones where `known` is given. */
function asIds(value: unknown, max: number, known?: ReadonlySet<string>): string[] {
    return [...new Set((Array.isArray(value) ? value : []).map(asText).filter(id => id !== "" && (!known || known.has(id))))].slice(0, max);
}

export function asValueKinds(value: unknown): string[] {
    return asIds(value, VALUE_KINDS_MAX, new Set(VALUE_KINDS.map(kind => kind.id)));
}

/** A question of the card: its saved key, its code, its label and its "i" (Questions 9, section 9). */
interface PurposeQuestion {
    key: string;
    code: string;
    label: string;
    info: string[];
}

/** The Mission's three questions, PB14 to PB16, above its text. */
export const MISSION_QUESTIONS: readonly PurposeQuestion[] = [
    { key: "missionWho", code: "PB14", label: "Who do you serve?", info: ["The people or businesses you work for, in your own words.", "Example: \"busy dog owners in Cork\"."] },
    { key: "missionWhat", code: "PB15", label: "What do you do for them?", info: ["What you make or do, in a few words.", "Example: \"walk and mind their dogs\"."] },
    { key: "missionWhy", code: "PB16", label: "Why does it matter to them?", info: ["What changes for them because of you.", "Example: \"their dogs stay happy while they work\"."] }
];

/** The Vision's two questions, PB17 and PB18, above its text. */
export const VISION_QUESTIONS: readonly PurposeQuestion[] = [
    { key: "visionCustomers", code: "PB17", label: "What will be different for your customers in five to ten years?", info: ["The future you work towards, as your customers will see it.", "Example: \"every dog owner in Cork has a walker they trust\"."] },
    { key: "visionBusiness", code: "PB18", label: "What will your business be by then?", info: ["Its size, its place or what it is known for.", "Example: \"a team of six walkers with our own van\"."] }
];

/** An answer as the drafts join it: its words as typed, without a final full stop. */
function part(value: unknown): string {
    return asText(value).trim().replace(/[.\s]+$/, "");
}

/** Names joined as a sentence says them: "A", "A and B", "A, B and C". */
function joined(names: readonly string[]): string {
    return names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

/**
 * The Mission's draft (Questions 9, section 9): "We [PB15] for [PB14], so that [PB16]." A part left empty drops out ("We [PB15], so that [PB16]."; "We serve [PB14]."
 * with only PB14); "" with none.
 */
export function missionDraft(answers: Record<string, unknown>): string {
    const who = part(answers.missionWho);
    const what = part(answers.missionWhat);
    const why = part(answers.missionWhy);
    if (!who && !what && !why) {
        return "";
    }
    const lead = what ? "We " + what + (who ? " for " + who : "") : who ? "We serve " + who : "";
    return lead ? lead + (why ? ", so that " + why : "") + "." : "So that " + why + ".";
}

/** The Vision's draft (Questions 9, section 9): "In five to ten years, [PB17]. We will be [PB18]." A part left empty drops out; "" with neither. */
export function visionDraft(answers: Record<string, unknown>): string {
    const customers = part(answers.visionCustomers);
    const business = part(answers.visionBusiness);
    return [customers ? "In five to ten years, " + customers + "." : "", business ? "We will be " + business + "." : ""].filter(Boolean).join(" ");
}

/** The Values' draft (Questions 9, section 8): one line a kind ticked, its word then a colon, for the founder to finish ("Care: "). */
export function valuesDraft(kinds: readonly string[]): string {
    return VALUE_KINDS.filter(kind => kinds.includes(kind.id)).map(kind => kind.word + ": ").join("\n");
}

/** The Principles' draft (Questions 9, section 8): one "We always ..." line under each Value, the Value's word before it. */
export function principlesDraft(values: readonly string[]): string {
    return values.map(line => line.split(":")[0].trim()).filter(Boolean).map(word => word + ": We always ").join("\n");
}

/** The Manifesto's draft (Questions 9, section 8): "We are for [the Values' words]." and the Philosophy's first sentence. */
export function manifestoDraft(values: readonly string[], philosophy: string): string {
    const words = values.map(line => line.split(":")[0].trim().toLowerCase()).filter(Boolean);
    const first = (philosophy.trim().match(/^[^.!?]*[.!?]/)?.[0] ?? "").trim();
    return [words.length > 0 ? "We are for " + joined(words) + "." : "", first].filter(Boolean).join(" ");
}

/** The facts the Mission's paragraph is written from: the Organisation's answers in the app's words, the Positioning's as their saved ids (Questions 9, section 9.1). */
interface MissionContextFacts {
    name: string;
    /** The legal form in everyday words ("Private limited company", "Sole Proprietorship"). */
    form: string;
    country: string;
    /** The activities' official titles, the primary first; else the typed main activity. */
    work: readonly string[];
    /** The Positioning's relationships: "b2c", "b2b". */
    customers: readonly string[];
    /** The Positioning's audience ids: "adult", "smb". */
    audience: readonly string[];
    /** How they buy: "direct", "proxy", "dual". */
    buying: readonly string[];
    /** The offering's purpose ids: "creation", "productivity". */
    purposes: readonly string[];
}

/** Words as a sentence says them mid-way: each word in lower case but an abbreviation ("Computer Systems Design Services" → "computer systems design services", "LLC" kept). */
const lowerFirst = (words: string) => words.split(" ").map(word => /^[A-Z][a-z]/.test(word) ? word.toLowerCase() : word).join(" ");
/** "a" or "an" as the words are said: "an LLC", "a private limited company". */
const article = (words: string) => ((/^[A-Z]{2,}\b/.test(words) ? /^[AEFHILMNORSX]/.test(words) : /^[aeiou]/i.test(words)) ? "an " : "a ") + words;

/**
 * An activity's official title as a sentence says it, for the six countries' lists: lower case; no "n.e.c.", bracketed notes, "except ..." or "- ..." tails; a
 * semicolon as "and"; a trade's name as its trade ("Meat Retailers" → "meat retail", "Office Equipment Merchant Wholesalers" → "office equipment wholesale");
 * "Other ..." as the work itself ("Other Education" → "education"); New Zealand's "... service" as "... services"; "the" before a title that names a kind of work ("the manufacture of soft furnishings", "the retail sale of toys").
 */
function workWords(title: string): string {
    const plain = lowerFirst(title
        .replace(/\s*\([^()]*\)/g, "")
        .replace(/,?\s*n\.e\.c\.?/gi, "")
        .replace(/\s+-\s+.*$/, "")
        .replace(/,\s*(except|excluding)\b.*$/i, "")
        .replace(/;\s*/g, " and ")
        .replace(/\s+/g, " ").trim())
        .replace(/\.$/, "")
        .replace(/\bmerchant wholesalers$/, "wholesale").replace(/\bwholesalers$/, "wholesale").replace(/\bretailers$/, "retail")
        .replace(/ service$/, " services").replace(/^(all )?other /, "");
    return /^([a-z-]+ ){0,2}[a-z-]+ of /.test(plain) ? "the " + plain : plain;
}

/** The activities said in a line: one; two as "A, as well as B"; more as "A, as well as B and other activities" (official titles hold their own "and"s and commas). */
function workLine(work: readonly string[]): string {
    return work.length <= 1 ? work.join("") : work[0] + ", as well as " + work[1] + (work.length > 2 ? " and other activities" : "");
}

/** Whom it sells to, by the Positioning's audience (an age band or a business size, never a job: owner, 2026-12-23). */
const AUDIENCE_SAID: Readonly<Record<string, string>> = {
    solo: "freelancers", smb: "small businesses", mid: "mid-sized companies", enterprise: "large organisations",
    young: "young adults", adult: "adults", senior: "older people"
};
/** Whom it sells to where no audience is chosen, by the relationship. */
const CUSTOMERS_SAID: Readonly<Record<string, string>> = { b2c: "people", b2b: "businesses" };
/** How they buy, said only where they buy for someone else. */
const BUYING_SAID: Readonly<Record<string, string>> = { proxy: "who buy for someone else", dual: "who buy for themselves and for others" };
/** One way of buying said, the widest: buying for themselves and for others covers buying for someone else. */
const buyingOf = (ids: readonly string[]) => ids.includes("dual") || (ids.includes("proxy") && ids.includes("direct")) ? BUYING_SAID.dual : ids.includes("proxy") ? BUYING_SAID.proxy : "";
/** What it helps them do, by the offering's purpose. */
const PURPOSE_SAID: Readonly<Record<string, string>> = {
    learning: "learn new skills", health: "look after their health", gifting: "find the right gift", entertainment: "enjoy themselves", social: "connect with others",
    productivity: "work more efficiently", growth: "grow their business", creation: "express their creativity", everyday: "meet their everyday needs",
    protection: "protect what matters to them", compliance: "meet their obligations", access: "get the support they need"
};

/**
 * THE MISSION'S PARAGRAPH (owner, 2026-12-24: "autogenerate a paragraph at the mission, from the organisation and positioning as information. And place it on the
 * top of that part"; the same day: "look like as a paragraph, read and flow naturally, without brackets and overexplanations. Simple and smooth."): two plain
 * sentences, what the business is and does, then whom it sells to and what it helps them do. "[Name] is a [form] in [country], working in [the activities]. It
 * sells to [audience], helping them [purposes]." A fact not given drops out; "" with none.
 */
export function missionContext(facts: MissionContextFacts): string {
    const name = facts.name.trim();
    // (A country outside the six lists ("Other") is not said.)
    const country = facts.country.trim() === "Other" ? "" : facts.country.trim();
    const where = country ? " in " + (/^United|Netherlands|Philippines/.test(country) ? "the " : "") + country : "";
    const work = [...new Set(facts.work.map(workWords).filter(Boolean))];
    const sentences: string[] = [];
    if (name || work.length > 0) {
        const form = facts.form.trim();
        const is = form ? " is " + article(lowerFirst(form)) + where : where ? " is based" + where : "";
        const doing = work.length > 0 ? (is ? ", working in " : " works in ") + workLine(work) : "";
        sentences.push((name || "The business") + is + doing + ".");
    }
    const audience = [...new Set(facts.audience.map(id => AUDIENCE_SAID[id] ?? ""))].filter(Boolean);
    const whom = audience.length > 0 ? audience : [...new Set(facts.customers.map(id => CUSTOMERS_SAID[id] ?? ""))].filter(Boolean);
    const buying = buyingOf(facts.buying);
    const helping = [...new Set(facts.purposes.map(id => PURPOSE_SAID[id] ?? ""))].filter(Boolean);
    if (whom.length > 0) {
        sentences.push("It sells to " + joined(whom) + (buying ? " " + buying : "") + (helping.length > 0 ? ", helping them " + joined(helping) : "") + ".");
    } else if (helping.length > 0) {
        sentences.push("It helps its customers " + joined(helping) + ".");
    }
    return name || work.length > 0 || whom.length > 0 ? sentences.join(" ") : "";
}
