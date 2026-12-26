import type { Ref } from "react";

import { FILL_OFF } from "./fillOff.ts";

/**
 * THE TIME CELL: every time of day the app asks (a note's Time, a Calendar card date's Time, the Taskbook's opening hours, start times and records) is this
 * one cell, the date cell's width (tick-cell.css, `tick-cell-time`; Design 2 s15, "A note's Date and Time"). The browser's own time box, so its keys and
 * the reader's clock (12 or 24 hours) are the device's.
 *
 * A cell with a window (`least`, `latest`: the Taskbook's break, which the law keeps inside its hours; owner, 2026-12-27 00:28 UTC+2, "without the warnings but
 * with limits only") gives the browser its min and max and, once the cell is left, brings a time outside it to the nearest end (Design 4, "The time cell").
 */
export default function TimeCell({ value, ariaLabel, onChange, disabled, cellRef, least = "", latest = "" }: {
    value: string;
    ariaLabel: string;
    onChange: (time: string) => void;
    disabled?: boolean;
    cellRef?: Ref<HTMLInputElement>;
    /** The earliest time it takes ("HH:MM", "" none). */
    least?: string;
    /** The latest time it takes ("HH:MM", "" none). */
    latest?: string;
}) {
    const kept = (time: string) => !time ? time : least && time < least ? least : latest && time > latest ? latest : time;
    return (
        <input ref={cellRef} type="time" {...FILL_OFF} className="interview-input tick-cell-time" data-part="time-cell" aria-label={ariaLabel} disabled={disabled} value={value}
            min={least || undefined} max={latest || undefined}
            onChange={(event) => onChange(event.target.value)}
            onBlur={(event) => { const time = kept(event.target.value); if (time !== event.target.value) onChange(time); }} />
    );
}
