import type { AssetContract } from "../contract.ts";

/**
 * The optional cell on one row (TickCell.tsx; owner, 2026-12-07 11:26 UTC+2: "The Time should be optional, place a check box, also place the field horizontal
 * (label next to the cell)"). Data only.
 */
export const tickCell: AssetContract = {
    name: "Tick cell",
    kind: "field part",
    summary: "An optional cell on one row: its tick (TickBox), its label beside the tick, and, while ticked, its cell beside the label, 8px apart; unticked, no cell. Where the row has no room the cell wraps under the label. TimeTick is the Time of day: ticked, an empty time cell as wide as a date cell (--control-date) takes the focus; unticked, the time is taken off. A note's Date and Time, a Calendar card date's Time.",
    component: "src/components/controls/TickCell.tsx",
    stylesheet: "src/styles/controls/tick-cell.css",
    parts: ["tick", "label", "cell (while ticked: open; unticked: closed)"],
    states: ["closed", "open", "hover", "focus"],
    variants: [
        { id: "date", context: ".notepad-note .notepad-date", note: "a note's Date: ticked, today, the day to pick beside the label" },
        { id: "time", context: ".tick-cell .tick-cell-time", note: "a Time of day, optional: a note's once it has a day, a Calendar card date's" }
    ],
    tokens: ["--gap-8", "--font-body", "--control-date", "--card-cell-height"],
    geometry: {
        /** Between the tick, the label and the cell. */
        gapPx: 8,
        tolerancePx: 1
    },
    accessibility: {
        contrast: [
            { ink: "the label against the card", ground: "panel", min: 4.5 }
        ],
        focusRing: true,
        accessibleName: "the tick: its label's words; the cell: its own name (Note date, Note time, Time of <entry>)"
    },
    uses: ["a note's Date and Time (Notes panel and a Calendar day)", "a Calendar card date's Time"]
};
