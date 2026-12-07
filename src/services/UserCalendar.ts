import type { CalendarTaskAnnotation } from "./OrganizationService";

/*
    THE APP USER'S OWN CALENDAR (owner, 2026-11-23 15:32 UTC+2: "Place a Calendar option in the Menu, in the landing page. This will be the App Users Calendar. So every
    organization will have its own. and the User will have also its own."): opened from the Landing page's Menu, it holds the user's general notes that stand on a day
    (the Notepad's, made with no Organisation open) and the times and words the user adds to its days. It is kept in this browser, apart from every Organisation's.
*/

/** The Calendar's owner on the Landing page: the user, not an Organisation. */
export const USER_CALENDAR_ID = "app-user";

const KEY = "northstardust-user-calendar";

/**
 * EACH ORGANISATION ITS OWN COLOUR on the user's Calendar (Research 21 C7, owner's choice 2026-12-07): as a personal calendar draws each of its calendars in its
 * own colour (Google Calendar's "My calendars", Apple Calendar, Outlook), the Organisation in the app's list order takes the action markers' hues (global.css s7),
 * the six cool ones then the six warm ones, cycling past twelve; at the mark lightness (--theme-mark-ink, >= 3:1) in every reading mode.
 */
export function organizationColor(index: number): string {
    const slot = ((index % 12) + 12) % 12;
    return "hsl(var(--" + (slot < 6 ? "shared" : "resource") + "-hue-" + (slot % 6 + 1) + ") var(--theme-mark-ink))";
}

/** The user's own times and words on the Calendar's dates. */
export function loadUserAnnotations(): Record<string, CalendarTaskAnnotation> {
    try {
        const raw = window.localStorage.getItem(KEY);
        const value = raw ? JSON.parse(raw) : {};
        return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, CalendarTaskAnnotation> : {};
    } catch {
        return {};
    }
}

/** Sets (or, with both blank, clears) one of the user's annotations. */
export function saveUserAnnotation(taskId: string, annotation: CalendarTaskAnnotation): void {
    const all = loadUserAnnotations();
    if (!(annotation.time ?? "").trim() && !(annotation.notes ?? "").trim()) {
        delete all[taskId];
    } else {
        all[taskId] = annotation;
    }
    try {
        window.localStorage.setItem(KEY, JSON.stringify(all));
    } catch {
        // (A browser that keeps nothing: the words last until the Calendar is closed.)
    }
}
