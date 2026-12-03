/**
 * A PART OF THE APP FROM AN OLDER RELEASE: a page opened before a new release asks, when a lazily loaded part is first needed (the Calendar, Notes, Search ...),
 * for that part's file from ITS release; the new release no longer has it, and the browser answers "Failed to fetch dynamically imported module". The app is
 * not broken: it is out of date. It reloads itself once, so it comes back as the new release, instead of showing the error screen. A second failure within
 * the guard's time is a real one (the network is down, a file is missing from the release), and the error screen shows it.
 */

import { AppInstallService } from "../../services/AppInstallService.ts";

/** The browsers' words for a lazily loaded part (or its stylesheet) that could not be fetched: Chromium, Firefox, Safari and Vite's preloader. */
const STALE = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError/i;

/** Where the time of the last reload is kept for this tab (session storage: one tab's reload never holds back another's). */
export const STALE_RELOAD_KEY = "tiles-stale-part-reload";

/** Within this time after a reload of this kind, a second failure shows the error screen rather than reloading again (no reload loop). */
export const STALE_RELOAD_GUARD_MS = 10_000;

export function isStalePartError(error: unknown): boolean {
    if (!error) {
        return false;
    }
    const text = error instanceof Error ? error.name + ": " + error.message : String(error);
    return STALE.test(text);
}

/** Reloads the page for a part from an older release, once within the guard's time. True when it reloads. (The app's own Reload: with the new
 *  release's service worker first when one waits, so the page does not come back as the old release from its cache.) */
export function reloadForStalePart(now: number = Date.now(), reload: () => void = () => void AppInstallService.reload()): boolean {
    let last = 0;
    try {
        last = Number(sessionStorage.getItem(STALE_RELOAD_KEY) ?? 0) || 0;
    } catch {
        // (No session storage: the guard cannot be kept, so no reload either -- the error screen and its Reload stay.)
        return false;
    }
    if (now - last < STALE_RELOAD_GUARD_MS) {
        return false;
    }
    try {
        sessionStorage.setItem(STALE_RELOAD_KEY, String(now));
    } catch {
        return false;
    }
    reload();
    return true;
}
