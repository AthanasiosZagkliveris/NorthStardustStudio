const DATE_FORMAT_KEY = "northstardust-date-format";
const USER_NAME_KEY = "northstardust-user-name";
const WEEK_START_KEY = "northstardust-week-start";

export type DateFormat = "US" | "EU";

/** The first day of a week in every month grid: Monday unless the person chose Sunday (UK and European practice, ISO 8601; Research 21, C1). */
export type WeekStart = "monday" | "sunday";

type Listener = () => void;

const listeners = new Set<Listener>();

function readDateFormat(): DateFormat {

    // (Day first unless the person chose month first: the app is written in UK English -- owner, 2026-11-30, round 16, "Recorded 11/30/2026" read as a US date.)
    return localStorage.getItem(DATE_FORMAT_KEY) === "US" ? "US" : "EU";

}

function readUserName(): string {

    return localStorage.getItem(USER_NAME_KEY) ?? "";

}

/**
 * Stores small, app-wide user preferences (the
 * preferred date presentation, and the single User
 * Name -- one user per App, see Landing.tsx) in
 * localStorage, and notifies subscribers whenever a
 * preference changes so every open Date field --
 * regardless of which Section/Table it lives in --
 * can update immediately.
 */
export const PreferencesService = {

    /**
     * Returns the user's preferred date presentation:
     * "US" (MM/DD/YYYY) or "EU" (DD/MM/YYYY).
     */
    getDateFormat(): DateFormat {

        return readDateFormat();

    },

    /**
     * Sets the user's preferred date presentation.
     */
    setDateFormat(format: DateFormat): void {

        localStorage.setItem(DATE_FORMAT_KEY, format);

        listeners.forEach(listener => listener());

    },

    /**
     * Toggles between "US" and "EU" date presentation.
     */
    toggleDateFormat(): DateFormat {

        const next: DateFormat = readDateFormat() === "US" ? "EU" : "US";

        PreferencesService.setDateFormat(next);

        return next;

    },

    /** The first day of the week in the Calendar and the date popups (Research 21, C1). */
    getWeekStart(): WeekStart {

        return localStorage.getItem(WEEK_START_KEY) === "sunday" ? "sunday" : "monday";

    },

    setWeekStart(start: WeekStart): void {

        localStorage.setItem(WEEK_START_KEY, start);

        listeners.forEach(listener => listener());

    },

    /**
     * Returns the App's single User Name (there is only
     * ever one -- see Landing.tsx), or "" if none has
     * been entered yet.
     */
    getUserName(): string {

        return readUserName();

    },

    /**
     * Sets the App's single User Name.
     */
    setUserName(name: string): void {

        localStorage.setItem(USER_NAME_KEY, name);

        listeners.forEach(listener => listener());

    },

    /**
     * Subscribes to preference changes. Returns an
     * unsubscribe function.
     */
    subscribe(listener: Listener): () => void {

        listeners.add(listener);

        return () => {
            listeners.delete(listener);
        };

    }

};
