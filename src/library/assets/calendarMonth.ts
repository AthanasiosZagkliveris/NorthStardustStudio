import type { AssetContract } from "../contract.ts";

/**
 * The Calendar's month (CalendarMonth.tsx; Research 21 C1, C4, C6, C8, C9): the month and its arrows, the weekday names and six weeks of days. Data only; the
 * layout walk's rows calendar-month and phone-calendar measure it (tools/scripts/layout-check/rules.mjs).
 */
export const calendarMonth: AssetContract = {
    name: "Calendar month",
    kind: "calendar part",
    summary: "The month in view with its arrows, seven weekday names from the week's first day (Monday unless Sunday is chosen) and six weeks of days, the days of the months around faded; one day in the tab order, moved by the arrow keys, Home, End, Page Up and Page Down; a sideways swipe changes the month.",
    component: "src/components/calendar/CalendarMonth.tsx",
    stylesheet: "src/styles/shell/organization-calendar.css",
    parts: [
        "month line (NavArrow, the month and year, NavArrow)",
        "weekday names (seven, from the week's first day)",
        "days (DayButton, 42: the month's own and the faded days around it; today ringed, the chosen one filled; up to three dots and a \"+N\")"
    ],
    states: ["rest", "hover", "focus"],
    variants: [
        { id: "organisation", context: ".org-calendar-panel", note: "an Organisation's Calendar: its dots in each card date's Capability colour" },
        { id: "user", context: ".org-calendar-panel (Your Calendar)", note: "Your Calendar: each Organisation's dots in its own colour (organizationColor, Research 21 C7)" }
    ],
    tokens: ["--gap-4", "--text-faint", "--bg-primary", "--bg-primary-selected"],
    geometry: {
        weeks: 6,
        daysPerWeek: 7,
        dotSize: 6,
        dotsShown: 3,
        /** A swipe changes the month past this many px sideways, at least twice its move up or down. */
        swipeMinPx: 60,
        swipeRatio: 2
    },
    accessibility: {
        contrast: [
            { ink: "a day's number against the panel", ground: "panel", min: 4.5 },
            { ink: "a faded day's number against the panel", ground: "panel", min: 3 }
        ],
        focusRing: true,
        accessibleName: "each day in full: \"Thursday 10 December 2026, today, 2 entries\" (or \"nothing on it\")",
        criteria: [
            { id: "2.1.1", name: "Keyboard", how: "one tab stop, the chosen day; the WAI-ARIA date grid's keys move it" },
            { id: "2.5.1", name: "Pointer Gestures", how: "the swipe has the month arrows beside it, single presses" }
        ]
    },
    uses: ["an Organisation's Calendar", "Your Calendar on the Organisations screen"]
};
