/*
    THE WELCOME AND THE FIRST-TIME HINTS, EACH SHOWN ONCE ON A DEVICE (PR 206; Interface 12 replaces the welcome with the tours; owner, 2026-12-02 13:38 UTC+2: "update all the documents and
    code"). The welcome follows the Terms message on the first visit; a hint stands at the first tile opened and at the first document opened. What was seen is
    kept on this device, as the Terms agreement is (TermsService); storage that cannot be read means it is shown again next time. The Handbook's "Show the
    welcome again" forgets the welcome.
*/

import { EDITION, Edition } from "../data/edition";

/** What is shown once: the welcome, the first tile's hint, the first document's hint. */
export type FirstTime = "welcome" | "tile-hint" | "document-hint";

const KEYS: Record<FirstTime, string> = {
    "welcome": "northstardust-welcome-seen",
    "tile-hint": "northstardust-tile-hint-seen",
    "document-hint": "northstardust-document-hint-seen"
};

export const WelcomeService = {

    /** Whether this device has seen it. */
    seen(what: FirstTime): boolean {
        try {
            return localStorage.getItem(KEYS[what]) === "1";
        } catch {
            return false;
        }
    },

    markSeen(what: FirstTime): void {
        try {
            localStorage.setItem(KEYS[what], "1");
        } catch {
            // Not remembered: shown again next time.
        }
    },

    /** Shown again: the Handbook's "Show the welcome again". */
    forget(what: FirstTime): void {
        try {
            localStorage.removeItem(KEYS[what]);
        } catch {
            // Nothing kept to forget.
        }
    },

    /** Whether to show it now: the web and store version (where the Terms are asked), until seen. */
    mustShow(what: FirstTime, edition: Edition = EDITION): boolean {
        return edition === "foundation" && !WelcomeService.seen(what);
    }

};
