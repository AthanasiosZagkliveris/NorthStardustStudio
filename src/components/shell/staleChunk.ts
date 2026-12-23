/**
 * A PART OF THE APP FROM AN OLDER RELEASE: a page opened before a new release asks, when a lazily loaded part is first needed (the Calendar, Notes, Search,
 * the tour ...), for that part's file from ITS release; the new release no longer has it, and the browser answers "Failed to fetch dynamically imported
 * module". The app is not broken: it is out of date. It reloads itself as the new release instead of showing the error screen, and the saved
 * Organisations are never touched (they are in IndexedDB and local storage, which no step below clears).
 *
 * - Once a page has started such a reload, every later failure in the same page waits for it too (two parts often fail together, e.g. the tour and the
 *   Beta questions after the first draw): no error screen while the page is reloading.
 * - First try: the app's own Reload, with the new release's service worker when one waits.
 * - Second try, when the reloaded page is still out of date (the old service worker served the old release again): the app's kept offline files and its
 *   service worker are let go, and the page loads straight from the server. Only online: offline the kept files are the only copy of the app.
 *   The part that failed is also fetched again from the server, past the browser's own store: a part asked for in the minute a release went live can
 *   come back as the app's page instead (the host answers an unknown file with the page), and the browser and the offline files keep that answer
 *   under the part's name, so every later load failed again (owner's report 2026-12-23, BetaPopups; reproduced with a release swap).
 * - After that, within the guard's time, a failure is a real one (a file missing from the release) and the error screen shows it: no reload loop.
 */

import { AppInstallService } from "../../services/AppInstallService.ts";

/** The browsers' words for a lazily loaded part (or its stylesheet) that could not be fetched: Chromium, Firefox, Safari and Vite's preloader. */
const STALE = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError/i;

/** Where this tab keeps the time of its first reload of this kind and how many it has made (session storage: one tab's reloads never hold back another's). */
export const STALE_RELOAD_KEY = "tiles-stale-part-reload";

/** Within this time after the first reload of this kind, the tries are counted together. */
export const STALE_RELOAD_GUARD_MS = 30_000;

/** The reloads within the guard's time: the app's Reload, then a load straight from the server. */
const STALE_RELOAD_TRIES = 2;

/** This page has already started a reload of this kind. */
let underWay = false;

export function isStalePartError(error: unknown): boolean {
    if (!error) {
        return false;
    }
    const text = error instanceof Error ? error.name + ": " + error.message : String(error);
    return STALE.test(text);
}

/** This page is already reloading for a part from an older release: any error now waits for the reload rather than showing the error screen. */
export function staleReloadUnderWay(): boolean {
    return underWay;
}

/** (Tests: a new page.) */
export function forgetStaleReload(): void {
    underWay = false;
}

function readTries(now: number): { since: number; tries: number } {
    const kept = sessionStorage.getItem(STALE_RELOAD_KEY) ?? "";
    const [since, tries] = kept.split(":").map(Number);
    if (!since || !(now - since < STALE_RELOAD_GUARD_MS)) {
        return { since: now, tries: 0 };
    }
    return { since, tries: tries || 1 };
}

/** The address of the part that failed, when the browser names it (Chromium and Firefox do; Safari does not). */
export function partAddress(error: unknown): string | null {
    const text = error instanceof Error ? error.message : String(error ?? "");
    return text.match(/https?:\/\/[^\s"']+/)?.[0] ?? null;
}

/** Lets go of the app's offline files and its service worker, fetches the failed part afresh, then loads the page from the server. The saved
 *  Organisations stay. */
async function loadFromServer(part: string | null): Promise<void> {
    try {
        if ("caches" in window) {
            const names = await caches.keys();
            await Promise.all(names.filter(name => name.startsWith("workbox-precache")).map(name => caches.delete(name)));
        }
        if ("serviceWorker" in navigator) {
            const registrations = await navigator.serviceWorker.getRegistrations();
            await Promise.all(registrations.map(registration => registration.unregister()));
        }
        if (part) {
            await fetch(part, { cache: "reload" });
        }
    } catch {
        // (Whatever could not be let go, the reload still goes ahead.)
    }
    window.location.reload();
}

/** Reloads the page for a part from an older release (see the top). True when the page is reloading, now or already. */
export function reloadForStalePart(
    error?: unknown,
    now: number = Date.now(),
    reload: () => void = () => void AppInstallService.reload(),
    fromServer: (part: string | null) => void = part => void loadFromServer(part),
): boolean {
    if (underWay) {
        return true;
    }
    let tries: { since: number; tries: number };
    try {
        tries = readTries(now);
    } catch {
        // (No session storage: the tries cannot be counted, so no reload either -- the error screen and its Reload stay.)
        return false;
    }
    if (tries.tries >= STALE_RELOAD_TRIES || (tries.tries === 1 && !navigator.onLine)) {
        return false;
    }
    try {
        sessionStorage.setItem(STALE_RELOAD_KEY, `${tries.since}:${tries.tries + 1}`);
    } catch {
        return false;
    }
    underWay = true;
    if (tries.tries === 0) {
        reload();
    } else {
        fromServer(partAddress(error));
    }
    return true;
}
