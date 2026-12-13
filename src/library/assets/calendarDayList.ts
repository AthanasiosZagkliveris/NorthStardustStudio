import type { AssetContract } from "../contract.ts";

/**
 * The Calendar's day (CalendarDayList.tsx; Research 21 C3, C9): the chosen day's title with Today, what the day holds and "+ Add note". Data only; the layout
 * walk's row calendar-day-list measures it.
 */
export const calendarDayList: AssetContract = {
    name: "Calendar day list",
    kind: "calendar part",
    summary: "The chosen day's date as its title, with the AddButton Today at the title's right end while another day or month is in view; then the day's entries (Calendar entry) in time order, or \"Nothing on this date.\"; then \"+ Add note\" last.",
    component: "src/components/calendar/CalendarDayList.tsx",
    stylesheet: "src/styles/shell/organization-calendar.css",
    parts: [
        "title (the date in the reader's format; Today at its right end)",
        "entries (Calendar entry, by time), or the empty line",
        "\"+ Add note\" (AddButton), last"
    ],
    states: ["rest", "open"],
    variants: [
        { id: "day", context: ".org-calendar-selected", note: "under the month, on every Calendar" }
    ],
    tokens: ["--gap-8", "--text-subtle"],
    geometry: {
        /** Today's right edge against the title's right end. */
        todayRightGapPx: 0,
        tolerancePx: 1
    },
    accessibility: {
        contrast: [
            { ink: "the title and the empty line against the panel", ground: "panel", min: 4.5 }
        ],
        focusRing: true,
        accessibleName: "the buttons' own words: Today, + Add note"
    },
    uses: ["an Organisation's Calendar", "Your Calendar on the Organisations screen"]
};
