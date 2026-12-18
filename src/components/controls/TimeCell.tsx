import type { Ref } from "react";

import { FILL_OFF } from "./fillOff.ts";

/**
 * THE TIME CELL: every time of day the app asks (a note's Time, a Calendar card date's Time, the Taskbook's opening hours, start times and records) is this
 * one cell, the date cell's width (tick-cell.css, `tick-cell-time`; Design 2 s15, "A note's Date and Time"). The browser's own time box, so its keys and
 * the reader's clock (12 or 24 hours) are the device's.
 */
export default function TimeCell({ value, ariaLabel, onChange, disabled, cellRef }: {
    value: string;
    ariaLabel: string;
    onChange: (time: string) => void;
    disabled?: boolean;
    cellRef?: Ref<HTMLInputElement>;
}) {
    return <input ref={cellRef} type="time" {...FILL_OFF} className="interview-input tick-cell-time" data-part="time-cell" aria-label={ariaLabel} disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} />;
}
