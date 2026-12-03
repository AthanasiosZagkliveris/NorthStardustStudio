/*
    WHAT THE FIRST VISIT SHOWS ONCE ON A DEVICE (Interface 12, sections 2 and 9): the invitation to the tour, the Organisations tour, the Capabilities tour, and the
    two hints on the spot (the first tile's, the first document's). The welcome itself is the Terms' agreement (TermsService). What was seen is kept on this
    device; storage that cannot be read means it is shown again next time. The Handbook's "Show the tour again" forgets both tours.
*/

import { EDITION, Edition } from "../data/edition";

/** What is shown once: the invitation, the two tours, the first tile's hint, the first document's hint. */
export type FirstTime = "invitation" | "organisations-tour" | "capabilities-tour" | "tile-hint" | "document-hint";

const KEYS: Record<FirstTime, string> = {
    "invitation": "northstardust-invitation-seen",
    "organisations-tour": "northstardust-organisations-tour-seen",
    "capabilities-tour": "northstardust-capabilities-tour-seen",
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

    /** Shown again: the Handbook's "Show the tour again". */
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

/** Said when the welcome is agreed, so the next part of the first visit follows (FirstVisitTour). */
export const FIRST_VISIT_NEXT_EVENT = "northstardust-first-visit-next";

/** Said by the Handbook's "Show the tour again": both tours play again from the Organisations screen. */
export const FIRST_VISIT_REPLAY_EVENT = "northstardust-first-visit-replay";
