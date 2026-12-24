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

/** The facts the Mission's paragraph is written from, in the words the app shows: the Organisation's and the Positioning's answers (Questions 9, section 9.1). */
interface MissionContextFacts {
    name: string;
    /** The legal form in everyday words ("Private limited company", "Sole Trader"). */
    form: string;
    country: string;
    /** The activities' titles, the primary first; else the typed main activity. */
    work: readonly string[];
    /** Who buys: "consumers", "businesses". */
    customers: readonly string[];
    /** The Positioning's audience words ("Workers / Professionals"). */
    audience: readonly string[];
    /** How they buy: "direct", "proxy", "dual". */
    buying: readonly string[];
    /** The offering's purposes ("Creation & Expression"). */
    purposes: readonly string[];
}

/** Words as a sentence says them mid-way: each word in lower case but an abbreviation ("Computer Systems Design Services" → "computer systems design services", "LLC" kept). */
const lowerFirst = (words: string) => words.split(" ").map(word => /^[A-Z][a-z]/.test(word) ? word.toLowerCase() : word).join(" ");
/** "a" or "an" as the words are said: "an LLC", "a private limited company". */
const article = (words: string) => ((/^[A-Z]{2,}\b/.test(words) ? /^[AEFHILMNORSX]/.test(words) : /^[aeiou]/i.test(words)) ? "an " : "a ") + words;
const BUYING_WORDS: Readonly<Record<string, string>> = { direct: "who buy for themselves", proxy: "who buy for someone else", dual: "who buy for themselves and for others" };

/**
 * THE MISSION'S PARAGRAPH (owner, 2026-12-24: "autogenerate a paragraph at the mission, from the organisation and positioning as information. And place it on the
 * top of that part"): what the business is, does and whom it sells to, said from the Organisation's and the Positioning's answers, read-only, at the top of
 * the Mission's column, so the founder answers PB14 to PB16 with it in view. A fact not given drops out; "" with none.
 */
export function missionContext(facts: MissionContextFacts): string {
    const name = facts.name.trim();
    const sentences: string[] = [];
    const where = facts.country.trim() ? " in " + (/^United|Netherlands|Philippines/.test(facts.country.trim()) ? "the " : "") + facts.country.trim() : "";
    if (name || facts.form.trim()) {
        sentences.push((name || "The business") + (facts.form.trim() ? " is " + article(lowerFirst(facts.form.trim())) + where : where ? " is based" + where : "") + ".");
    }
    const work = facts.work.map(text => lowerFirst(text.trim())).filter(Boolean);
    if (work.length > 0) {
        sentences.push("Its work: " + joined(work) + ".");
    }
    const customers = facts.customers.filter(Boolean);
    if (customers.length > 0) {
        const audience = facts.audience.filter(Boolean);
        const buying = facts.buying.map(id => BUYING_WORDS[id] ?? "").filter(Boolean);
        sentences.push("It sells to " + joined(customers) + (audience.length > 0 ? " (" + joined(audience) + ")" : "") + (buying.length > 0 ? " " + joined([...new Set(buying)]) : "") + ".");
    }
    const purposes = facts.purposes.filter(Boolean);
    if (purposes.length > 0) {
        sentences.push("What it offers is for " + joined(purposes.map(text => text.toLowerCase())) + ".");
    }
    return sentences.length > 0 && (name || work.length > 0 || customers.length > 0) ? sentences.join(" ") : "";
}
