import { ReactNode, useEffect, useRef, useState } from "react";

import TickBox from "./TickBox.tsx";
import { FILL_OFF } from "./fillOff.ts";

/**
 * AN OPTIONAL CELL ON ONE ROW (owner, 2026-12-07 11:26 UTC+2: "The Time should be optional, place a check box, also place the field horizontal (label next to
 * the cell)"): its tick, its label beside the tick, and, while ticked, its cell beside the label; unticked, the cell is not there. A note's Date and Time, a
 * Calendar card date's Time. The row wraps under its label where there is no room (tick-cell.css).
 */
export default function TickCell({ label, on, onTick, className, children }: {
    label: string;
    on: boolean;
    onTick: (next: boolean) => void;
    className?: string;
    /** The cell, shown while ticked. */
    children: ReactNode;
}) {
    return (
        <span className={"tick-cell" + (className ? " " + className : "")} data-part="tick-cell">
            <label className="tick-cell-label">
                <TickBox checked={on} onChange={(event) => onTick(event.target.checked)} />
                <span>{label}</span>
            </label>
            {on && children}
        </span>
    );
}

/**
 * A TIME OF DAY THAT IS OPTIONAL: a TickCell "Time" holding the time cell. Ticked, the cell opens empty and takes the focus, ready to type; unticked, the time
 * is taken off ("").
 */
export function TimeTick({ value, onChange, ariaLabel }: { value: string; onChange: (time: string) => void; ariaLabel: string }) {
    const [on, setOn] = useState(value !== "");
    const cell = useRef<HTMLInputElement | null>(null);
    const focusNext = useRef(false);
    useEffect(() => {
        if (value !== "") {
            setOn(true);
        }
    }, [value]);
    useEffect(() => {
        if (on && focusNext.current) {
            focusNext.current = false;
            cell.current?.focus();
        }
    }, [on]);
    return (
        <TickCell label="Time" on={on} onTick={(next) => {
            focusNext.current = next;
            setOn(next);
            if (!next && value !== "") {
                onChange("");
            }
        }}>
            <input ref={cell} type="time" {...FILL_OFF} className="interview-input tick-cell-time" aria-label={ariaLabel} value={value} onChange={(event) => onChange(event.target.value)} />
        </TickCell>
    );
}
