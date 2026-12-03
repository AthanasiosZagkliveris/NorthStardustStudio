/*
    THE BETA QUESTIONNAIRE ON THIS DEVICE, PART BY PART (Research 8, sections 2 and 8.2 to 8.3; version 2).

    Three kinds of pop-up, each part asked once on the device: the beginning, after the welcome; each System, when the first Organisation completes it (every
    page defined); the end, once the first Organisation completes all four Systems, when the founder closes the first document they opened or, if they open
    none, at their next visit. A part whose moment came is "due"; closed without Save it waits under "Questions waiting" in the Handbook's menu.

    Answers save as they are given (one record on this device). Each part's Save keeps it "waiting" and posts it to the app's own address (`/api/beta`, the
    Cloudflare Pages Function in functions/api/beta.js) with the device's random number, so the parts of one founder join in the report and say nothing about
    who they are; offline, or when the post fails, it waits and is sent as soon as the device is back online (the `online` event) or at the next start. A part
    goes only once the consent (B4) is given. The document downloads open once the end is saved. Nothing else leaves the device: no Organisation, no document.
*/

import { BETA_QUESTIONNAIRE_ON } from "../data/edition";
import { TurnstileService } from "./TurnstileService";
import {
    BETA_QUESTIONNAIRE_VERSION, BETA_TOOLS, SYSTEM_PARTS, isAnswered, isAsked, partQuestions,
    type BetaAnswer, type BetaContext, type BetaPart, type SystemPart
} from "../data/betaQuestionnaire";

export const BETA_KEY = "northstardust-beta-questionnaire";

/** The receiver, on the app's own address. */
const BETA_ENDPOINT = "/api/beta";

/** Said whenever the record changes (an answer, a part due, a send), so the open screens read it again. */
export const BETA_CHANGED_EVENT = "northstardust-beta-changed";

type PartStatus = "waiting" | "sent";

export interface BetaRecord {
    version: number;
    /** One random number made on this device: the parts of one founder join in the report. */
    device: string;
    /** By question code (B1, ID1, E9). */
    answers: Record<string, BetaAnswer>;
    /** Each pop-up's optional notes. */
    notes: Partial<Record<BetaPart, string>>;
    /** B5's email, sent only with its permission ticked. */
    email?: string;
    /** The parts whose moment came and that are not saved yet, in the order they came. */
    due: BetaPart[];
    /** The saved parts: waiting to be sent, or sent. */
    parts: Partial<Record<BetaPart, PartStatus>>;
    /** The facts from the plan sent with each part, as they stood at its Save. */
    facts: Partial<Record<BetaPart, Record<string, unknown>>>;
    /** What E1 and E3 ask about: the documents and the tools opened. */
    context: BetaContext;
    /** The Organisation that first completed all four Systems; its "Foundation is complete!" message shown. */
    foundationComplete?: string;
    /** The visit (page load) Foundation was completed in: the end opens at a later visit if no document is opened. */
    completedVisit?: string;
}

/** This page load: a later visit is another one. */
const VISIT = Math.random().toString(36).slice(2);

function randomDevice(): string {
    try {
        return crypto.randomUUID();
    } catch {
        return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
}

function fresh(): BetaRecord {
    return { version: BETA_QUESTIONNAIRE_VERSION, device: randomDevice(), answers: {}, notes: {}, due: [], parts: {}, facts: {}, context: { documentsOpened: [], toolsUsed: [] } };
}

let cached: BetaRecord | null = null;

function read(): BetaRecord {
    try {
        const saved = JSON.parse(localStorage.getItem(BETA_KEY) ?? "null") as BetaRecord | null;
        // (A record of another version starts again: version 1's answers are never mixed with these.)
        if (saved && saved.version === BETA_QUESTIONNAIRE_VERSION && typeof saved.answers === "object" && typeof saved.device === "string") {
            return { ...fresh(), ...saved, context: { ...{ documentsOpened: [], toolsUsed: [] }, ...saved.context } };
        }
    } catch {
        // Unreadable: a fresh record.
    }
    const made = fresh();
    try {
        localStorage.setItem(BETA_KEY, JSON.stringify(made));
        return made;
    } catch {
        // Storage that cannot be written: one record for this page.
        cached = cached ?? made;
        return cached;
    }
}

function write(record: BetaRecord, say = true): void {
    cached = record;
    try {
        localStorage.setItem(BETA_KEY, JSON.stringify(record));
    } catch {
        // Not kept: the answers live while the page is open.
    }
    if (say) {
        window.dispatchEvent(new Event(BETA_CHANGED_EVENT));
    }
}

/** A plain email shape: something@something.something. */
function looksLikeEmail(text: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

/** The questions of a part this founder is asked. */
export function askedQuestions(part: BetaPart, record: BetaRecord) {
    return partQuestions(part).filter(question => isAsked(question, record.answers, record.context));
}

/** The answers still to give before a part's Save: its required questions unanswered, and B5's email once permission is ticked. */
export function missingAnswers(part: BetaPart, record: BetaRecord): string[] {
    const missing: string[] = [];
    for (const question of askedQuestions(part, record)) {
        if (!question.optional && !isAnswered(question, record.answers[question.code], record.context)) {
            missing.push(question.code);
        }
        if (question.withEmail && record.answers[question.code] === true && !looksLikeEmail(record.email ?? "")) {
            missing.push(question.code + ":email");
        }
    }
    return missing;
}

/** Whether a part has been asked: saved, or due. */
function reached(record: BetaRecord, part: BetaPart): boolean {
    return record.parts[part] !== undefined || record.due.includes(part);
}

let sending: Promise<void> | null = null;

/** The parts that came due before the pop-ups' host was there to open them (the end at the start of a visit). */
let pending: BetaPart[] = [];

/** Opened from "Questions waiting", or at its moment: the pop-up host listens. */
export const BETA_OPEN_EVENT = "northstardust-beta-open";

export const BetaQuestionnaireService = {

    read,

    /** One answer given (or cleared, with `undefined`). A saved part's answers stay as sent. */
    answer(code: string, value: BetaAnswer | undefined): void {
        const record = read();
        const question = partQuestions("beginning").concat(...SYSTEM_PARTS.map(partQuestions), partQuestions("end")).find(candidate => candidate.code === code);
        if (question && record.parts[question.part]) {
            return;
        }
        const answers = { ...record.answers };
        if (value === undefined) {
            delete answers[code];
        } else {
            answers[code] = value;
        }
        write({ ...record, answers });
    },

    email(text: string): void {
        const record = read();
        if (!record.parts.beginning) {
            write({ ...record, email: text });
        }
    },

    notes(part: BetaPart, text: string): void {
        const record = read();
        if (!record.parts[part]) {
            write({ ...record, notes: { ...record.notes, [part]: text } });
        }
    },

    /** A part's moment came (the beginning after the welcome; a System completed; the end): it is due, once. Says whether it became due now. */
    reach(part: BetaPart): boolean {
        const record = read();
        if (reached(record, part)) {
            return false;
        }
        write({ ...record, due: [...record.due, part] });
        pending = [...pending, part];
        window.dispatchEvent(new CustomEvent(BETA_OPEN_EVENT, { detail: part }));
        return true;
    },

    /** The parts waiting under "Questions waiting": due and not saved. */
    waiting(on: boolean = BETA_QUESTIONNAIRE_ON): BetaPart[] {
        return on ? read().due.filter(part => !read().parts[part]) : [];
    },

    /** The parts that came due and are not opened yet: taken by the pop-ups' host. */
    toOpen(): BetaPart[] {
        const parts = pending;
        pending = [];
        return parts;
    },

    /** Opens a waiting part's pop-up again ("Questions waiting"). */
    open(part: BetaPart): void {
        window.dispatchEvent(new CustomEvent(BETA_OPEN_EVENT, { detail: part }));
    },

    /** A document opened (its name, for E1), during the Beta. */
    noteDocument(name: string): void {
        const record = read();
        if (!record.foundationComplete || record.parts.end || record.context.documentsOpened.includes(name)) {
            return;
        }
        write({ ...record, context: { ...record.context, documentsOpened: [...record.context.documentsOpened, name] } });
    },

    /** A tool opened (for E3): one of BETA_TOOLS. */
    noteTool(tool: string): void {
        const record = read();
        if (!BETA_TOOLS.includes(tool) || record.parts.end || record.context.toolsUsed.includes(tool)) {
            return;
        }
        write({ ...record, context: { ...record.context, toolsUsed: [...record.context.toolsUsed, tool] } }, false);
    },

    /**
     * What the founder's Organisation has completed: each System completed for the first time is due (its questions); all four, the first time, gives
     * "Foundation is complete!" (returns "foundation" so the caller shows it). Examples never count: they are finished plans already.
     */
    noteCompleted(organizationId: string, completed: readonly SystemPart[]): "foundation" | null {
        for (const part of SYSTEM_PARTS) {
            if (completed.includes(part)) {
                BetaQuestionnaireService.reach(part);
            }
        }
        const record = read();
        if (SYSTEM_PARTS.every(part => completed.includes(part)) && !record.foundationComplete) {
            write({ ...record, foundationComplete: organizationId, completedVisit: VISIT });
            return "foundation";
        }
        return null;
    },

    /** Whether the Business and Financial Documents show: always outside the Beta; in it, once the Organisation has completed all four Systems. */
    documentsShown(completed: readonly SystemPart[], on: boolean = BETA_QUESTIONNAIRE_ON): boolean {
        return !on || SYSTEM_PARTS.every(part => completed.includes(part));
    },

    /** Whether the documents' tiles flash: Foundation complete, and no document opened yet. */
    documentsFlash(on: boolean = BETA_QUESTIONNAIRE_ON): boolean {
        const record = read();
        return on && !!record.foundationComplete && record.context.documentsOpened.length === 0 && !record.parts.end;
    },

    /** The first document opened was closed: the end is due. */
    documentClosed(on: boolean = BETA_QUESTIONNAIRE_ON): void {
        const record = read();
        if (on && record.foundationComplete && record.context.documentsOpened.length > 0) {
            BetaQuestionnaireService.reach("end");
        }
    },

    /** Whether the document downloads are open: always outside the Beta; in it, once the end is saved. */
    downloadsOpen(on: boolean = BETA_QUESTIONNAIRE_ON): boolean {
        return !on || read().parts.end !== undefined;
    },

    /** Save pressed: every required answer given, the part waits to be sent and goes now if the device is online. */
    save(part: BetaPart, facts: Record<string, unknown> = {}): boolean {
        const record = read();
        if (record.parts[part] || missingAnswers(part, record).length > 0) {
            return false;
        }
        write({ ...record, due: record.due.filter(entry => entry !== part), parts: { ...record.parts, [part]: "waiting" }, facts: { ...record.facts, [part]: facts } });
        void BetaQuestionnaireService.flush();
        return true;
    },

    /** Posts the waiting parts (online only, one post at a time, once B4 is given); a part stays waiting when its post fails. */
    flush(): Promise<void> {
        if (sending) {
            return sending;
        }
        const record = read();
        const waiting = (Object.keys(record.parts) as BetaPart[]).filter(part => record.parts[part] === "waiting");
        if (waiting.length === 0 || record.answers.B4 !== true || (typeof navigator !== "undefined" && navigator.onLine === false)) {
            return Promise.resolve();
        }
        sending = (async () => {
            for (const part of waiting) {
                const now = read();
                // (Only what the founder answered goes: that part's answers, its notes, the facts shown with it and, with B5, the email.)
                const answers = Object.fromEntries(partQuestions(part).filter(question => now.answers[question.code] !== undefined).map(question => [question.code, now.answers[question.code]]));
                const body = {
                    version: now.version, device: now.device, part, consent: true, answers,
                    ...(now.notes[part]?.trim() ? { notes: now.notes[part]!.trim() } : {}),
                    facts: now.facts[part] ?? {},
                    ...(part === "beginning" && now.answers.B5 === true && now.email ? { email: now.email.trim() } : {})
                };
                try {
                    // (The human check's token is asked for now, as the part goes: Turnstile, where this build has its site key.)
                    const token = await TurnstileService.token();
                    const response = await fetch(BETA_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(token ? { ...body, token } : body) });
                    if (!response.ok) {
                        return;
                    }
                    // (Only the receiver's own receipt counts: any other page that answers is not the receiver.)
                    const reply = await response.json().catch(() => ({})) as { receipt?: unknown };
                    if (typeof reply.receipt !== "string" || reply.receipt === "") {
                        return;
                    }
                    const after = read();
                    write({ ...after, parts: { ...after.parts, [part]: "sent" } });
                } catch {
                    return;
                }
            }
        })().finally(() => { sending = null; });
        return sending;
    },

    /**
     * At the start of the app: waiting parts go now, and again whenever the device comes back online; Foundation completed at an earlier visit with no
     * document opened makes the end due; the tools opened are noted (E3).
     */
    start(on: boolean = BETA_QUESTIONNAIRE_ON): void {
        if (!on) {
            return;
        }
        window.addEventListener("online", () => void BetaQuestionnaireService.flush());
        const record = read();
        if (record.foundationComplete && record.completedVisit !== VISIT && !reached(record, "end")) {
            BetaQuestionnaireService.reach("end");
        }
        document.addEventListener("click", event => {
            const tool = toolPressed(event.target);
            if (tool) {
                BetaQuestionnaireService.noteTool(tool);
            }
        }, true);
        document.addEventListener("keydown", event => {
            if ((event.ctrlKey || event.metaKey) && event.key.length === 1) {
                BetaQuestionnaireService.noteTool("Keyboard shortcuts");
            }
        }, true);
        void BetaQuestionnaireService.flush();
    },

};

/** The tool a press opened, by the name of what was pressed (the header's buttons, the Menu's options, the Handbook's tabs). */
export function toolPressed(target: EventTarget | null): string | null {
    const element = target instanceof Element ? target.closest("button, [role=menuitem], [role=menuitemradio], [role=tab], a") : null;
    if (!element) {
        return null;
    }
    const name = (element.getAttribute("aria-label") ?? element.textContent ?? "").trim();
    return BETA_TOOLS.find(tool => name === tool || name.startsWith(tool + " ") || name.startsWith(tool + ":")) ?? null;
}
