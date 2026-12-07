import type { AssetContract } from "../contract.ts";

/**
 * The Calendar's entry (CalendarEntry.tsx; Research 21 C5, C9): one thing on a day, opened in the day by its name. Data only; the layout walk's row
 * calendar-entry measures it.
 */
export const calendarEntry: AssetContract = {
    name: "Calendar entry",
    kind: "calendar part",
    summary: "One entry of a day: closed, a row; open, a card with 12px room on every side, its title line on a band of its colour at 24% from side to side. A CardTitleRow with its kind, its time and its name (a TextLink that opens and closes it in the day, one entry open at a time); open, a card date shows Open page, Time and its own Note, a note its Time and words with its x at the title line's right end, placed by CardTitleRow. A 4px bar at its left in its colour.",
    component: "src/components/calendar/CalendarEntry.tsx",
    stylesheet: "src/styles/organization-calendar.css",
    alsoStylesheets: ["src/styles/card-title-row.css"],
    parts: [
        "title line (CardTitleRow: kind, time, name; an open note's x last)",
        "open part (Open page for a card date, Time, Note)"
    ],
    states: ["closed", "open", "hover", "focus"],
    variants: [
        { id: "card-date", context: ".org-calendar-task", note: "a date a card holds: Open page, its Time and its own Note" },
        { id: "note", context: ".org-calendar-task .org-calendar-note-open", note: "a dated note: its Time and words, and its x" }
    ],
    tokens: ["--capability-color", "--line-rule", "--card-padding", "--space-field"],
    geometry: {
        barWidth: 4,
        /** An open entry's room on every side, and between its fields (--card-padding, --space-field). */
        padding: 12,
        titleBandPercent: 24,
        /** The x's right edge against the title line's right end. */
        removeRightGapPx: 0,
        tolerancePx: 1
    },
    accessibility: {
        contrast: [
            { ink: "the name (a text link) against the panel", ground: "panel", min: 4.5 },
            { ink: "the bar in its colour against the panel", ground: "panel", min: 3 }
        ],
        focusRing: true,
        accessibleName: "the name, with aria-expanded; the x: Remove note"
    },
    uses: ["every entry of a chosen day", "an entry pressed in a period's list opens here, in its day"]
};
