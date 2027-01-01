/*
    THE USAGE COUNTS (Research 28; the owner's go of 2027-01-01 21:27 UTC+2, "start building the counter"; his pick D1 of 20:08 UTC+2).
    Decides which counts a device sends, and sends them to the app's own /api/count (functions/api/count.js), which adds 1 to a daily
    total. It keeps no identifier: only the week of the device's first opening, the last day it counted, whether it was marked as the
    owner's (?owner), whether an install was counted, the Yes or No where one is asked, and the Settings switch.
    Turned on with the Privacy Policy of 1 January 2027, which says what is counted (Research 28, s6). Only the store and web version at
    app.northstardust.studio counts, shows the welcome's line, asks the Yes or No or shows the Settings switch.
*/
import { EDITION } from "../data/edition";
import { isExampleOrganization } from "./ExampleOrganizations";

/** "active-week": the first opening of each week, so a week's devices and returners can be told (weeksSinceFirst 0 = a new device). */
type UsageEvent = "opened" | "active-week" | "installed" | "first-organisation" | "system-completed" | "document-exported";

/** Irish and other EU/EEA time zones: asked Yes or No first (owner's pick, 2027-01-01). Read on the device, never sent. */
const ASK_FIRST_ZONES = new Set([
    "Europe/Dublin", "Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores", "Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary",
    "Europe/Paris", "Europe/Brussels", "Europe/Amsterdam", "Europe/Luxembourg", "Europe/Berlin", "Europe/Busingen", "Europe/Vienna",
    "Europe/Rome", "Europe/Malta", "Europe/Athens", "Asia/Nicosia", "Asia/Famagusta", "Europe/Helsinki", "Europe/Mariehamn",
    "Europe/Tallinn", "Europe/Riga", "Europe/Vilnius", "Europe/Warsaw", "Europe/Prague", "Europe/Bratislava", "Europe/Budapest",
    "Europe/Ljubljana", "Europe/Zagreb", "Europe/Bucharest", "Europe/Sofia", "Europe/Copenhagen", "Europe/Stockholm",
    "Europe/Oslo", "Atlantic/Reykjavik", "Europe/Vaduz",
]);

const LIVE_HOST = "app.northstardust.studio";

export interface DeviceRecord {
    firstWeek?: number;      // the week (weekOf) of the first counted opening
    lastDay?: number;        // days since 1970 of the last counted opening
    lastWeek?: number;       // the week (weekOf) last counted as active
    owner?: boolean;         // marked with ?owner: never counted
    installed?: boolean;     // an install already counted
    answer?: "yes" | "no";   // the Yes or No, where asked
    off?: boolean;           // the Settings switch turned counting off
}

export interface Context {
    host: string;
    edition: "foundation" | "full";
    tauri: boolean;
    online: boolean;
    timeZone: string;
    search: string;          // location.search
    interacted: boolean;     // a press, tap or key since the app opened
    standalone: boolean;     // display-mode standalone (installed)
    now: Date;
}

export interface Count {
    event: UsageEvent;
    place: "browser" | "installed";
    weeksSinceFirst: number;
    source?: string;
    detail?: string;
}

const DAY = 86_400_000;
const dayOf = (d: Date) => Math.floor(d.getTime() / DAY);
/** Weeks from Monday 29 December 1969, so a week runs Monday to Sunday (ISO 8601), as the report reads it. */
const weekOf = (d: Date) => Math.floor((d.getTime() + 3 * DAY) / (7 * DAY));

/** Whether this device must be asked before anything is counted (and has not answered). */
export function mustAsk(ctx: Context, rec: DeviceRecord): boolean {
    return countsHere(ctx) && ASK_FIRST_ZONES.has(ctx.timeZone) && rec.answer === undefined && !rec.owner;
}

/** Whether this copy of the app counts at all: the store and web version at its own address (never a preview copy, the full build or Tauri). */
function countsHere(ctx: Context): boolean {
    return ctx.host === LIVE_HOST && ctx.edition === "foundation" && !ctx.tauri;
}

/** Whether anything may be counted on this device now. */
export function mayCount(ctx: Context, rec: DeviceRecord): boolean {
    if (!countsHere(ctx) || !ctx.online) return false;
    if (rec.owner || rec.off) return false;
    if (ASK_FIRST_ZONES.has(ctx.timeZone) && rec.answer !== "yes") return false;
    return true;
}

/** ?owner marks the device as the owner's: nothing is stored beyond the mark, nothing is sent from then on. */
export function applyOwnerMark(ctx: Context, rec: DeviceRecord): DeviceRecord {
    return new URLSearchParams(ctx.search).has("owner") ? { owner: true } : rec;
}

/** The counts of an opening: at most one "opened" a day, after a first press, tap or key; an install once. */
export function openingCounts(ctx: Context, rec: DeviceRecord): { counts: Count[]; next: DeviceRecord } {
    if (!mayCount(ctx, rec) || !ctx.interacted) return { counts: [], next: rec };
    const today = dayOf(ctx.now);
    const week = weekOf(ctx.now);
    const firstWeek = rec.firstWeek ?? week;
    const place = ctx.standalone ? "installed" : "browser";
    const source = new URLSearchParams(ctx.search).get("source") ?? undefined;
    const counts: Count[] = [];
    const next: DeviceRecord = { ...rec, firstWeek };
    if (rec.lastDay !== today) {
        counts.push({ event: "opened", place, weeksSinceFirst: week - firstWeek, source });
        next.lastDay = today;
    }
    if (rec.lastWeek !== week) {
        counts.push({ event: "active-week", place, weeksSinceFirst: week - firstWeek, source });
        next.lastWeek = week;
    }
    if (ctx.standalone && !rec.installed) {
        counts.push({ event: "installed", place, weeksSinceFirst: week - firstWeek, source });
        next.installed = true;
    }
    return { counts, next };
}

/** A step in the founder's own Organisation; the two examples never count. */
export function stepCount(ctx: Context, rec: DeviceRecord, event: Exclude<UsageEvent, "opened" | "active-week" | "installed">, isExample: boolean, detail?: string): Count | null {
    if (isExample || !mayCount(ctx, rec)) return null;
    const week = weekOf(ctx.now);
    return { event, place: ctx.standalone ? "installed" : "browser", weeksSinceFirst: week - (rec.firstWeek ?? week), detail };
}

/* ---------------------------------------------------------------- on the device ---------------------------------------------------------------- */

/** On since the Privacy Policy of 1 January 2027 names the counts (Research 28, s6). `VITE_COUNTS=off` turns it off for a local check. */
// (import.meta.env exists in the Vite build and the tests; the Node scripts that read the data files have none.)
export const USAGE_COUNTS_ON: boolean = import.meta.env?.VITE_COUNTS !== "off";

const KEY = "northstardust-usage-counts";
const COUNT_URL = "/api/count";
/** The build that sends (its commit, set by vite.config.ts), so a count can be read by version. */
declare const __APP_BUILD__: string | undefined;
const VERSION = typeof __APP_BUILD__ === "string" ? __APP_BUILD__ : "dev";

type Listener = () => void;
const listeners = new Set<Listener>();

function read(): DeviceRecord {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
        return saved && typeof saved === "object" ? saved as DeviceRecord : {};
    } catch {
        return {};
    }
}

function write(rec: DeviceRecord): void {
    localStorage.setItem(KEY, JSON.stringify(rec));
    listeners.forEach(listener => listener());
}

let interacted = false;

function context(): Context {
    const standalone = (typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches)
        || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return {
        host: location.hostname,
        edition: EDITION,
        tauri: "__TAURI_INTERNALS__" in window,
        online: navigator.onLine !== false,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
        search: location.search,
        interacted,
        standalone,
        now: new Date()
    };
}

/** The screen group of Design 2, s4: a phone (600px or under, or under 480px tall), a tablet (touch), a laptop, a monitor (1800px or more). */
export function screenGroup(width: number, height: number, touch: boolean): "phone" | "tablet" | "laptop" | "monitor" {
    if (width <= 600 || height < 480) return "phone";
    if (width >= 1800) return "monitor";
    return touch ? "tablet" : "laptop";
}

function send(count: Count): void {
    const touch = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    const body = JSON.stringify({ ...count, group: screenGroup(window.innerWidth, window.innerHeight, touch), version: VERSION });
    // (Sent once, never queued: a count that fails is lost, as an offline opening is; keepalive lets it leave as the page closes.)
    void fetch(COUNT_URL, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
}

/** The opening's counts, once the first press, tap or key has come. */
function countOpening(): void {
    const { counts, next } = openingCounts(context(), read());
    if (counts.length > 0) {
        write(next);
        counts.forEach(send);
    }
}

export const UsageCounts = {

    subscribe(listener: Listener): () => void {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    },

    /** At start (main.tsx): ?owner marks the device, then the opening counts after the first press, tap or key. */
    start(): void {
        if (!USAGE_COUNTS_ON) return;
        const ctx = context();
        const rec = read();
        const marked = applyOwnerMark(ctx, rec);
        if (marked !== rec) write(marked);
        const first = () => {
            interacted = true;
            ["pointerdown", "keydown"].forEach(type => window.removeEventListener(type, first, true));
            countOpening();
        };
        ["pointerdown", "keydown"].forEach(type => window.addEventListener(type, first, true));
        // (An install counts at the browser's own signal too, and then again at nothing: the device keeps that it was counted.)
        window.addEventListener("appinstalled", () => {
            const now = read();
            if (now.installed || !mayCount(context(), now)) return;
            write({ ...now, installed: true });
            const week = weekOf(new Date());
            send({ event: "installed", place: "browser", weeksSinceFirst: week - (now.firstWeek ?? week) });
        });
    },

    /** A step in the founder's own Organisation (never in the two examples). */
    step(event: Exclude<UsageEvent, "opened" | "active-week" | "installed">, organization: { id: string; name: string } | null | undefined, detail?: string): void {
        if (!USAGE_COUNTS_ON || !organization) return;
        const count = stepCount(context(), read(), event, isExampleOrganization(organization.id, organization.name), detail);
        if (count) send(count);
    },

    /** Whether the Yes or No is asked now (an Irish or EU time zone, not answered yet). */
    mustAsk(): boolean {
        return USAGE_COUNTS_ON && mustAsk(context(), read());
    },

    /** The answer to the Yes or No. A Yes counts this opening at once, when a press, tap or key has come. */
    answer(yes: boolean): void {
        write({ ...read(), answer: yes ? "yes" : "no" });
        if (yes && interacted) countOpening();
    },

    /** Whether the welcome says that TILES counts (shown where nothing is asked first). */
    noticeShown(): boolean {
        const ctx = context();
        return USAGE_COUNTS_ON && countsHere(ctx) && !ASK_FIRST_ZONES.has(ctx.timeZone);
    },

    /** The Settings switch: on unless turned off, or answered No where asked. */
    isOn(): boolean {
        const rec = read();
        if (rec.owner) return false;
        return ASK_FIRST_ZONES.has(context().timeZone) ? rec.answer === "yes" && !rec.off : !rec.off;
    },

    setOn(on: boolean): void {
        const rec = read();
        write(ASK_FIRST_ZONES.has(context().timeZone) ? { ...rec, answer: on ? "yes" : "no", off: !on } : { ...rec, off: !on });
    },

    /** Whether Settings shows the switch. */
    shown(): boolean {
        return USAGE_COUNTS_ON && countsHere(context()) && !read().owner;
    }
};
