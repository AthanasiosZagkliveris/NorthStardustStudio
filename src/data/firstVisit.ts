/*
    THE WORDS OF THE FIRST VISIT (Interface 12, sections 3 to 5; their wording of 2026-12-03, owner 10:08 UTC+2: "every organisation has its own calendar. Check the
    wording, keep it simple, easily readable, and understandable"). The welcome, the invitation and each stop of the two tours: what it says (the information,
    sentences and bulleted lists) and what it asks (the action, set apart). On a phone every Click reads Tap, and a stop may say less (`phone`).
*/

/** What a card says: a sentence, or a list of things as bullets (Interface 12, section 8). */
export type CardSays = readonly (string | readonly string[])[];

/** What a card asks: one step, or steps as bullets. */
export type CardAsks = string | readonly string[] | undefined;

export interface StopWords {
    title: string;
    says: CardSays;
    asks: CardAsks;
    /** On a phone, where it differs beyond Click to Tap. */
    phone?: { says?: CardSays; asks?: CardAsks };
}

/** Click reads Tap on a phone (Interface 12, section 5, last paragraph). */
export function tapped<T extends CardSays | CardAsks>(words: T): T {
    const swap = (text: string) => text.replace(/Click/g, "Tap").replace(/click/g, "tap");
    if (words === undefined) {
        return words;
    }
    if (typeof words === "string") {
        return swap(words) as T;
    }
    return (words as readonly (string | readonly string[])[]).map(part => typeof part === "string" ? swap(part) : part.map(swap)) as unknown as T;
}

/** A stop's words on this device. */
export function stopWords(stop: StopWords, phone: boolean): { title: string; says: CardSays; asks: CardAsks } {
    if (!phone) {
        return stop;
    }
    return { title: stop.title, says: stop.phone?.says ?? tapped(stop.says), asks: stop.phone?.asks ?? tapped(stop.asks) };
}

export const WELCOME = {
    title: "Welcome to TILES",
    says: ["TILES is a guided framework for building your business’s foundation. Its questions connect to one another and light up the path that suits your business best, from your first decision to your business plan."] as CardSays
};

export const INVITATION: StopWords = {
    title: "Let’s take a short tour",
    says: ["TILES will guide you through the tools, documents and interface, so you can explore them and warm up before your first answer."],
    asks: "Click anywhere to begin."
};

/** The Organisations tour (Interface 12, section 4). */
export const ORGANISATIONS_TOUR: Record<string, StopWords> = {
    menu: { title: "Menu", says: ["Your Calendar and the reading modes are here."], asks: "Open the Menu." },
    calendar: { title: "Your Calendar", says: ["See the dates of all your Organisations in one place. Every Organisation has its own Calendar too."], asks: ["Open your Calendar.", "Close it with its ◀."] },
    appearance: { title: "Reading modes", says: ["Choose the look that is easiest on your eyes:", ["Light", "Sepia", "Dark", "Auto, to match your device"]], asks: ["Open the Menu.", "Choose a reading mode."] },
    handbook: { title: "Handbook", says: ["The Handbook holds your help:", ["the App Guide", "a Review of each Organisation", "the Glossary, and more"]], asks: ["Open the Handbook.", "Turn a page with its arrows.", "Close it."] },
    name: { title: "Your name", says: [], asks: "Type your name." },
    organisation: { title: "Your first Organisation", says: ["An Organisation is a business you plan."], asks: "Type its name." },
    add: { title: "Another Organisation", says: ["Plan as many Organisations as you like. Export saves each one as a file, and Import opens it again."], asks: "Click Add." },
    remove: { title: "Removing an Organisation", says: ["Hover over an icon to see its name."], asks: ["Click this x.", "Confirm to remove the Organisation."], phone: { says: [] } },
    examples: { title: "The examples", says: ["These two example Organisations are finished plans. Change anything you like. TILES resets them when it opens again, or now with Reload."], asks: "Open Lumen & Loom Studio." }
};

/** The Capabilities tour (Interface 12, section 5), in an example. */
export const CAPABILITIES_TOUR: Record<string, StopWords> = {
    menu: { title: "Menu", says: ["Your working tools are here:", ["Search", "Notes", "this Organisation’s Calendar", "Settings", "the reading modes"]], asks: "Open the Menu." },
    search: { title: "Search", says: ["Find any page, field, term or answer in seconds. Ctrl+K opens Search too."], asks: ["Click Search.", "Type a word.", "Close it."], phone: { says: ["Find any page, field, term or answer in seconds."] } },
    notes: { title: "Notes", says: ["Keep your thoughts beside your work. A note can link to a page, a card or a field."], asks: ["Open the Menu, then Notes.", "Click Add note and type a note.", "Close the panel."] },
    calendar: { title: "This Organisation’s Calendar", says: ["See every date of this Organisation, day by day, with your dated notes."], asks: ["Open the Menu, then Calendar.", "Click a day.", "Close it with its ◀."] },
    workbook: { title: "Workbook", says: ["The Workbook turns your answers into documents and shows what is left to do."], asks: ["Open a document and read it.", "Close the Workbook."] },
    capabilities: { title: "Capabilities", says: ["There are six Capabilities, each with its own Systems. Foundation comes first."], asks: "Click Foundation." },
    help: { title: "Help beside a title", says: ["An “i” beside a title or a label says what it means."], asks: ["Click the “i”.", "Click it again to close it."] },
    systems: { title: "The Systems", says: ["Build your foundation one card at a time. Saved shows that each edit is kept. In an example, changes last until TILES closes."], asks: "Open Identity and answer a question." }
};

/** The founder's own Organisation (Interface 12, section 5, under the table). */
export const OWN_ORGANISATION = {
    workbookBeta: "In the Beta, the documents open once all four Systems are complete.",
    systems: { title: "The Systems", says: ["Build your foundation one card at a time. Saved shows that each edit is kept."], asks: "Open Identity." } as StopWords
};

/** Until the "i" beside FOUNDATION is built (Interface 12, section 5): the ▷ with its earlier words. */
export const FOLDED_HELP: StopWords = { title: "Folded help", says: ["Unfold a ▷ beside a title to see what it means."], asks: ["Click it.", "Click it again to fold it."] };
