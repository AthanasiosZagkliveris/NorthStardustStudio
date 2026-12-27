import { asText } from "../answers/Readers.ts";
import { DEFAULT_STAGE_DURATIONS, stageEnds, type StageDurations } from "../BusinessStage.ts";

/*
    THE MISSION'S AND THE VISION'S QUESTIONS, PB14 TO PB19, AND THE VALUES' KINDS, PB13 (Questions 9, sections 8 and 9). The Mission & Vision card asks short
    free-text questions (owner, 2026-12-23: "Better create 2-3 free text questions, that would describe and help to define better the mission and vision"; his go
    the same day): the Mission's three parts, who, what and why (Questions 9, 3.1; BDC; Upmetrics), and the Vision's two, the customers' future and the business by
    then (BDC; Business Victoria). Each text's draft is written from its answers; the founder edits it freely. PB13 the kind of value that matters most in how
    the business works (the Competing Values Framework: Cameron and Quinn, 2011, University of Michigan), each tick starting a line of the Values. Saved in the
    Identity System: PB14 to PB19 in Definition (section 1) beside the Mission and the Vision, PB13 in Purpose (section 2) beside the Values.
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

/** The Mission's four questions above its text: who, what and why, PB14 to PB16, then who else it helps, PB19 (owner, 2026-12-26: Mission & Vision proposal, M2). */
export const MISSION_QUESTIONS: readonly PurposeQuestion[] = [
    { key: "missionWho", code: "PB14", label: "Who do you serve?", info: ["The people or businesses you work for, in your own words.", "Example: \"busy dog owners in Cork\"."] },
    { key: "missionWhat", code: "PB15", label: "What do you do for them?", info: ["What you make or do, in a few words.", "Example: \"walk and mind their dogs\"."] },
    { key: "missionWhy", code: "PB16", label: "Why does it matter to them?", info: ["What changes for them because of you.", "Example: \"their dogs stay happy while they work\"."] },
    { key: "missionAlso", code: "PB19", label: "Who else does your business help?", info: ["Anyone besides your customers whom your business does good for: your team, your suppliers or makers, your neighbourhood.", "Example: \"the farms we buy from, by paying fair prices\"."] }
];

/**
 * THE VISION'S YEAR (owner, 2026-12-26: Mission & Vision proposal, M3): the year the Growing window ends, the Opening Date plus the stages' months (5 years with the
 * default stages, BusinessStage.ts), and at least three years from today, the shortest Vision BDC names (BDC, 2023b); null with no Opening Date.
 */
export function visionYear(openingDate: string, durations: StageDurations = DEFAULT_STAGE_DURATIONS, today: Date = new Date()): number | null {
    const day = /^(\d{4})-(\d{2})-\d{2}$/.exec(openingDate.trim());
    if (!day) {
        return null;
    }
    const months = Number(day[1]) * 12 + Number(day[2]) - 1 + stageEnds(durations).growing;
    const soonest = today.getFullYear() * 12 + today.getMonth() + 36;
    return Math.floor(Math.max(months, soonest) / 12);
}

/** The Vision's two questions, PB17 and PB18, above its text; PB17 names the Vision's year where there is one (visionYear), "in five to ten years" where there is none. */
export function visionQuestions(year: number | null = null): readonly PurposeQuestion[] {
    return [
        { key: "visionCustomers", code: "PB17", label: "What will be different for your customers " + (year ? "by " + year : "in five to ten years") + "?", info: ["The future you work towards, as your customers will see it.", "Example: \"every dog owner in Cork will have a walker they trust\"."] },
        { key: "visionBusiness", code: "PB18", label: "What will your business be by then?", info: ["Its size, its place or what it is known for.", "Example: \"a team of six walkers with our own van\"."] }
    ];
}

/** The text box under each column's questions: the text the Business Plan prints (owner, 2026-12-26: Mission & Vision proposal, M1, in place of the optional Notes). */
export const STATEMENT_LABELS = { mission: "Mission statement", vision: "Vision statement" } as const;

export const STATEMENT_INFO = ["Written for you from your answers above. Change it freely: the Business Plan prints this text."];

/** An answer as the drafts join it: its words as typed, without a final full stop. */
function part(value: unknown): string {
    return asText(value).trim().replace(/[.\s]+$/, "");
}

/** Names joined as a sentence says them: "A", "A and B", "A, B and C". */
function joined(names: readonly string[]): string {
    return names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

/**
 * The Mission's draft (Questions 9, section 9): "For [PB14], we [PB15], so that [PB16]. We also help [PB19]." The customers come first, so "they" and "their" in the
 * answers follow the people they mean (owner, 2026-12-26: Mission & Vision proposal, M4). A part left empty drops out ("We [PB15], so that [PB16]."; "We serve [PB14]."
 * with only PB14); "" with none.
 */
export function missionDraft(answers: Record<string, unknown>): string {
    const who = part(answers.missionWho);
    const what = part(answers.missionWhat);
    const why = part(answers.missionWhy);
    const also = part(answers.missionAlso);
    const lead = what ? (who ? "For " + who + ", we " : "We ") + what : who ? "We serve " + who : "";
    const first = lead ? lead + (why ? ", so that " + why : "") + "." : why ? "So that " + why + "." : "";
    return [first, also ? "We also help " + also + "." : ""].filter(Boolean).join(" ");
}

/** The Vision's draft (Questions 9, section 9): "By [year], [PB17]. We will be [PB18]." ("In five to ten years, ..." with no year: visionYear). A part left empty drops out; "" with neither. */
export function visionDraft(answers: Record<string, unknown>, year: number | null = null): string {
    const customers = part(answers.visionCustomers);
    const business = part(answers.visionBusiness);
    return [customers ? (year ? "By " + year + ", " : "In five to ten years, ") + customers + "." : "", business ? "We will be " + business + "." : ""].filter(Boolean).join(" ");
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

/** An official title made plain: lower case; no "n.e.c.", bracketed notes, "except ..." or "- ..." tails, "in (non-)specialised stores", "other"; "mfg" in full; "Retailers" and "Wholesalers" as their trade. */
function plainTitle(title: string): string {
    return lowerFirst(title
        .replace(/\s*\([^()]*\)/g, "")
        .replace(/,?\s*\bn\.?e\.?c\b\.?/gi, "")
        .replace(/\s+-\s+.*\s+-\s+(mfg|manufacturing)$/i, " $1")
        .replace(/\s+-\s+.*$/, "")
        .replace(/,?\s*\b(except|excluding|other than)\b.*$/i, "")
        .replace(/,?\s+in (non-)?speciali[sz]ed stores.*$/i, "")
        .replace(/,\s*in [a-z ]+$/i, "")
        .replace(/\bmfg\b/gi, "manufacturing")
        .replace(/(?:,\s*[A-Za-z]+)* or (?:repair|installation|rental|maintenance|servicing|hire|lease|wholesaling|retailing)$/i, "")
        .replace(/\s+/g, " ").trim())
        .replace(/\.$/, "")
        .replace(/\bmerchant wholesalers$/, "wholesale").replace(/\bwholesalers$/, "wholesale").replace(/\bretailers$/, "retail")
        .replace(/^(all )?other /, "").replace(/ (and|or) other /g, " $1 ")
        .replace(/\b(mining|quarrying|ranching|farming|growing|raising|breeding|manufacturing|processing|production)(?: and [a-z]+ing)+$/, "$1");
}

/** Things a title names in the singular that a sentence keeps singular ("makes ready-mix concrete", not "concretes"). */
const UNCOUNTED = /^(?:concrete|alcohol|food|furniture|gas|cotton|equipment|machinery|clothing|apparel|paper|paperboard|steel|iron|aluminium|glass|wallpaper|paint|software|timber|wood|oil|fuel|coal|cement|sugar|dairy|meat|fruit|juice|wine|beer|bread|water|electricity|jewellery|jewelry|leather|grain|wool|feed|seafood|fish|produce|ice|tobacco|stone|sand|gravel|asbestos|salt|milk|hardware|stationery|footwear|luggage|knitwear|millinery|signage|insulation|joinery|cabinetry|ammunition|rice|tea|coffee|flour|pasta|honey|poultry|pork|beef|lamb|seed|ware|pottery|scenery|silverware|machinery|wire|limestone|granite|sandstone|marble|slate|clay|cattle|sheep|livestock|deer|swine|aquaculture|shellfish|software|music|news|media|information)$/;

/** A word a title names before its trade, said as things: "truck" → trucks, "concrete" kept. */
function asThing(word: string): string {
    if (/s$/.test(word) || UNCOUNTED.test(word) || (/(?:ed|al|ic|ous|ive|ful|less|ary|ory)$/.test(word) && !/^(?:chemical|material|mineral|cereal|animal|vessel|signal|pedal|panel)$/.test(word))) return word;
    return /[^aeiou]y$/.test(word) ? word.slice(0, -1) + "ies" : /(?:x|ch|sh)$/.test(word) ? word + "es" : word + "s";
}

/** The things a title names before its trade, said as things: "household textile" → household textiles; in a list of two whose last thing is singular, both ("plastic bag and pouch" → plastic bags and pouches). */
function asThings(object: string): string {
    const lastWord = (item: string) => item.split(" ").pop() ?? "";
    const plural = (item: string) => item.replace(/[a-z-]+$/, asThing);
    const items = object.split(/(,\s*| and | or )/);
    const last = lastWord(items[items.length - 1]);
    if (asThing(last) === last) return object;
    if (items.every((item, index) => index % 2 === 1 || !item.includes(" "))) return items.map((item, index) => index % 2 === 0 ? asThing(item) : item).join("");
    if (items.length !== 3) return object.replace(/[a-z-]+$/, asThing);
    return items.map((item, index) => index % 2 === 0 ? plural(item) : item).join("");
}

/** A long list in a title said by its first two things ("flowers, plants, seeds, fertilisers, pet animals and pet food" → "flowers and plants"). */
function firstThings(object: string): string {
    object = object.replace(/^(?:all )?other /, "");
    const things = object.split(/,\s*|\s+and\s+/).map(thing => thing.trim()).filter(Boolean);
    return things.length > 3 ? things[0] + " and " + things[1] : object.replace(/,\s*and /g, " and ");
}

/** What an activity does, as a verb and its object ("Manufacture of soft furnishings" → makes soft furnishings). */
interface Doing { verb: string; object: string }

/** The verbs, in the order a sentence says them, with how each is said ("sells [X] wholesale"). */
const VERB_SAID: Readonly<Record<string, (object: string) => string>> = {
    make: object => "makes " + object, process: object => "processes " + object, grow: object => "grows " + object, raise: object => "raises " + object, mine: object => "mines " + object, extract: object => "extracts " + object, publish: object => "publishes " + object,
    build: object => "builds " + object, sell: object => "sells " + object, wholesale: object => "sells " + object + " wholesale", repair: object => "repairs " + object,
    rent: object => "rents out " + object, "work as": object => "works as " + object, generate: object => "generates " + object, run: object => "runs " + object, provide: object => "provides " + object, work: object => "works in " + object
};

/** Each kind of work a title can name, with the verb it is said by: "of" titles first ("Manufacture of X"), then trade-last titles ("X Manufacturing"), whose X is said as things. */
const OF_TITLES: readonly (readonly [RegExp, string])[] = [
    [/^(?:manufacture|manufacturing|production|making|preparation)(?: and \w+)? of (.+)$/, "make"],
    [/^(?:processing|preserving)(?: and \w+)? of (.+)$/, "process"],
    [/^(?:raising|breeding) of (.+)$/, "raise"],
    [/^(?:growing|farming) of (.+)$/, "grow"],
    [/^(?:mining|quarrying) of (.+)$/, "mine"],
    [/^extraction of (.+)$/, "extract"],
    [/^publishing of (.+)$/, "publish"],
    [/^(?:construction|building) of (.+)$/, "build"],
    [/^(?:retail )?sale of (.+)$/, "sell"],
    [/^agents involved in the sale of (.+)$/, "sell"],
    [/^wholesale(?: trade)? of (.+)$/, "wholesale"],
    [/^(?:repair|maintenance)(?: and (?:maintenance|installation))? of (.+)$/, "repair"],
    [/^(?:renting|rental|leasing|hiring)(?: and (?:leasing|hiring|renting))? of (.+)$/, "rent"],
    [/^(?:operation|activities|management) of (.+)$/, "run"]
];
const TRADE_TITLES: readonly (readonly [RegExp, string])[] = [
    [/^(.+?) (?:manufacturing|production|making)$/, "make"],
    [/^(.+?(?:cattle|sheep|pigs?|poultry|livestock|deer|horses?|goats?|chickens?|dairy cattle|beef|swine|animals|fish|shellfish|bees)) (?:farming|breeding|raising|ranching)$/, "raise"],
    [/^(.+?) (?:ranching|raising)$/, "raise"],
    [/^(.+?) (?:growing|farming|breeding)$/, "grow"],
    [/^(.+?) (?:mining|quarrying)$/, "mine"],
    [/^(.+?) publishing$/, "publish"],
    [/^(.+?) (?:construction|building)$/, "build"],
    [/^(.+?) generation$/, "generate"],
    [/^(.+?) (?:operation|operations|management)$/, "run"],
    [/^(.+?) (?:retail|retailing|stores|shops)$/, "sell"],
    [/^(.+?) (?:wholesale|wholesaling)$/, "wholesale"],
    [/^(.+?) (?:repair|repairs)(?: and maintenance)?$/, "repair"],
    [/^(.+?) (?:rental|renting|hiring|leasing)(?: and (?:leasing|hiring))?$/, "rent"]
];

/**
 * WHAT AN ACTIVITY DOES, from its official title in any of the six lists (owner, 2026-12-24: "simple and smooth"; "cover any different scenario"): the kind of
 * work as a plain verb (make, process, grow, raise, mine, extract, publish, build, sell, sell wholesale, repair, rent out, generate, run, provide) and its things, a long list by its first two;
 * a title that names a field of work and no verb is "works in" it ("works in road freight transport", "works in advertising" for "Advertising agencies").
 * Each part of a title with a semicolon is its own.
 */
function doingsOf(title: string): Doing[] {
    return title.split(/;\s*/).map(plainTitle).filter(Boolean).map((plain): Doing => {
        if (/^retail sale not in stores/.test(plain)) return { verb: "sell", object: "goods outside shops and markets" };
        for (const [pattern, verb] of OF_TITLES) {
            const match = pattern.exec(plain);
            if (match) return { verb, object: firstThings(match[1]) };
        }
        for (const [pattern, verb] of TRADE_TITLES) {
            const match = pattern.exec(plain);
            // "Support activities for mining" names a service, not the trade's things.
            if (match && !/\b(?:for|to|of|activities|services?)\b/.test(match[1])) return { verb, object: asThings(firstThings(match[1])) };
        }
        const service = /^(.+?) (?:services?|service activities|activities)$/.exec(plain);
        if (service) return { verb: "provide", object: service[1] + " services" };
        if (/(?:education|training|tuition|tutoring|consulting|consultancy|advice|care|design|treatment|therapy|research)$/.test(plain)) return { verb: "provide", object: plain };
        if (/(?:^| )(?:mills?|foundry|foundries|plants?|factory|factories|refinery|refineries|places?|stations?|terminals?|clubs?|associations?|hospitals?|schools?|restaurants?|bars?|cafes?|hotels?|farms?|centres?|centers?|studios?|galleries|gallery|museums?|theatres?|theaters?|salons?|workshops?)$/.test(plain)) return { verb: "run", object: asThings(plain) };
        const person = /^(?:[a-z-]+ )?[a-z-]*(?:er|or|ist|ian|ant|physician|surgeon|dentist|practitioner)$/.exec(plain);
        if (person) return { verb: "work as", object: article(plain) };
        const field = plain.replace(/ (?:agencies|agency|industry|carriers|firms|businesses|operators?|operations?|contractors?)$/, "");
        const named = / of$/.test(field) ? plain : field;
        return { verb: "work", object: (/^([a-z-]+ ){0,2}[a-z-]+ of /.test(named) ? "the " : "") + named };
    });
}

/** The activities said as what the business does: at most two activities, the things of one verb together ("makes bread and fresh pastry goods and provides cultural education"). */
function doingLine(work: readonly string[]): string {
    const doings = work.slice(0, 2).flatMap(doingsOf);
    const byVerb = new Map<string, string[]>();
    for (const doing of doings) {
        const things = byVerb.get(doing.verb) ?? [];
        if (!things.includes(doing.object)) things.push(doing.object);
        byVerb.set(doing.verb, things);
    }
    const said = (verb: string) => {
        const things = (byVerb.get(verb) ?? []).slice(0, 2);
        // One word said once: "physiotherapy and massage therapy services"; a list inside the last thing joins by comma: "bread, fresh pastry goods and cakes".
        if (things.length === 2 && things.every(thing => thing.endsWith(" services"))) return things[0].replace(/ services$/, "") + " and " + things[1];
        if (things.length === 2 && things[1].includes(" and ") && !things[0].includes(" and ")) return things[0] + ", " + things[1];
        return joined(things);
    };
    const verbs = Object.keys(VERB_SAID).filter(verb => byVerb.has(verb)).slice(0, 2);
    // Selling and selling wholesale share the one verb: "sells toys and games, and toy goods wholesale".
    if (verbs[0] === "sell" && verbs[1] === "wholesale") return "sells " + said("sell") + ", and " + said("wholesale") + " wholesale";
    return joined(verbs.map(verb => VERB_SAID[verb](said(verb))));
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
 * sentences, what the business is and does, then whom it sells to and what it helps them do. "[Name] is a [form] in [country] that [makes / sells / provides ...].
 * It sells to [audience], helping them [purposes]." A fact not given drops out; "" with none.
 */
export function missionContext(facts: MissionContextFacts): string {
    const name = facts.name.trim();
    // (A country outside the six lists ("Other") is not said.)
    const country = facts.country.trim() === "Other" ? "" : facts.country.trim();
    const where = country ? " in " + (/^United|Netherlands|Philippines/.test(country) ? "the " : "") + country : "";
    const doing = doingLine(facts.work.map(text => text.trim()).filter(Boolean));
    const sentences: string[] = [];
    if (name || doing) {
        const form = facts.form.trim();
        const is = form ? " is " + article(lowerFirst(form)) + where : where ? " is based" + where : "";
        sentences.push((name || "The business") + is + (doing ? (is ? " that " : " ") + doing : "") + ".");
    }
    const audience = [...new Set(facts.audience.map(id => AUDIENCE_SAID[id] ?? ""))].filter(Boolean);
    const whom = audience.length > 0 ? audience : [...new Set(facts.customers.map(id => CUSTOMERS_SAID[id] ?? ""))].filter(Boolean);
    const buying = buyingOf(facts.buying);
    const helping = [...new Set(facts.purposes.map(id => PURPOSE_SAID[id] ?? ""))].filter(Boolean);
    if (whom.length > 0) {
        sentences.push((/\bsells\b/.test(doing) ? "It serves " : "It sells to ") + joined(whom) + (buying ? " " + buying : "") + (helping.length > 0 ? ", helping them " + joined(helping) : "") + ".");
    } else if (helping.length > 0) {
        sentences.push("It helps its customers " + joined(helping) + ".");
    }
    return name || doing || whom.length > 0 ? sentences.join(" ") : "";
}
