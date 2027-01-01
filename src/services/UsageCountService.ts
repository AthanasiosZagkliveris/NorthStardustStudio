/*
    PROTOTYPE (proposal "Counting visits, installs & openings of Tiles", M2 and M3; not built until the owner's word).
    Decides which counts a device sends. It keeps no identifier: only the week of the device's first opening, the last day it
    counted, whether it was marked as the owner's, whether it was counted as installed, and the person's answer where one is asked.
*/

export type UsageEvent = "opened" | "installed" | "first-organisation" | "system-completed" | "document-exported";

/** Irish and other EU/EEA time zones: asked Yes or No first (owner's pick, 2027-01-01). Read on the device, never sent. */
export const ASK_FIRST_ZONES = new Set([
    "Europe/Dublin", "Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores", "Europe/Madrid", "Africa/Ceuta", "Atlantic/Canary",
    "Europe/Paris", "Europe/Brussels", "Europe/Amsterdam", "Europe/Luxembourg", "Europe/Berlin", "Europe/Busingen", "Europe/Vienna",
    "Europe/Rome", "Europe/Malta", "Europe/Athens", "Asia/Nicosia", "Asia/Famagusta", "Europe/Helsinki", "Europe/Mariehamn",
    "Europe/Tallinn", "Europe/Riga", "Europe/Vilnius", "Europe/Warsaw", "Europe/Prague", "Europe/Bratislava", "Europe/Budapest",
    "Europe/Ljubljana", "Europe/Zagreb", "Europe/Bucharest", "Europe/Sofia", "Europe/Copenhagen", "Europe/Stockholm",
    "Europe/Oslo", "Atlantic/Reykjavik", "Europe/Vaduz",
]);

export const LIVE_HOST = "app.northstardust.studio";

export interface DeviceRecord {
    firstWeek?: number;      // weeks since 1970 of the first counted opening
    lastDay?: number;        // days since 1970 of the last counted opening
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
const weekOf = (d: Date) => Math.floor(d.getTime() / (7 * DAY));

/** Whether this device must be asked before anything is counted (and has not answered). */
export function mustAsk(ctx: Context, rec: DeviceRecord): boolean {
    return ASK_FIRST_ZONES.has(ctx.timeZone) && rec.answer === undefined && !rec.owner;
}

/** Whether anything may be counted on this device now. */
export function mayCount(ctx: Context, rec: DeviceRecord): boolean {
    if (ctx.host !== LIVE_HOST || ctx.edition !== "foundation" || ctx.tauri || !ctx.online) return false;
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
    if (ctx.standalone && !rec.installed) {
        counts.push({ event: "installed", place, weeksSinceFirst: week - firstWeek, source });
        next.installed = true;
    }
    return { counts, next };
}

/** A step in the founder's own Organisation; the two examples never count. */
export function stepCount(ctx: Context, rec: DeviceRecord, event: Exclude<UsageEvent, "opened" | "installed">, isExample: boolean, detail?: string): Count | null {
    if (isExample || !mayCount(ctx, rec)) return null;
    const week = weekOf(ctx.now);
    return { event, place: ctx.standalone ? "installed" : "browser", weeksSinceFirst: week - (rec.firstWeek ?? week), detail };
}
