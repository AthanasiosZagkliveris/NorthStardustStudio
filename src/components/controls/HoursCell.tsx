import { FocusEvent, InputHTMLAttributes, forwardRef, useState } from "react";
import { FILL_OFF } from "./fillOff.ts";
import { hoursStep, keptHoursText, shownHoursText, typedHoursText } from "./hoursInput.ts";

/**
 * THE TIME CELL FOR A LENGTH OF TIME (owner, 2026-12-21: "It would be the Time cell, it will have hr, and minutes 00:00 in this form. When minutes go over
 * 60 then the hr gets 1. The hours could get more than 2 digits number but no decimal."): every cell where hours are typed -- an activity's hours, Working
 * Hours, the hours a partner can give, an Offering's hours by person, a session, a batch's set-up, a production run -- is this one component. It shows
 * hh:mm (01:30, 125:00), its figure aligned right as a number cell's; the user types hours, a colon and minutes ("1:30", or "2" for 02:00; on a phone's number keypad, which has no colon, the point stands for it), and on leaving it
 * minutes of 60 or more go into the hours (00:75 turns into 01:15). The answer it keeps is the hours as a decimal ("1.5"), so every sum reads it as before.
 *
 * ITS WIDTH COMES FROM ITS MOST HOURS (hoursInput.ts, `HOURS_LIMITS`): `hoursStep` gives XS for up to 3 digits of hours (730:00) and Code for 4 (8760:00, a year's or a one-off's), drawn by number-cell.css as
 * every number cell's (`data-size`). Not the time-of-day cell (`TimeCell`), which takes a clock time.
 */
const HoursCell = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode" | "value" | "onChange" | "placeholder"> & {
    /** The kept answer: hours as a decimal ("1.5"). */
    value: string;
    /** Called with the kept answer as it is typed. */
    onChange: (hours: string) => void;
    /** The most hours the cell takes (`HOURS_LIMITS`). */
    maxHours: number;
}>(function HoursCell({ value, onChange, maxHours, className, onFocus, onBlur, ...rest }, ref) {
    // (While the cell has the focus it shows what was typed, so the caret never jumps; at rest, the kept hours as hh:mm.)
    const [typed, setTyped] = useState<string | null>(null);
    return (
        <input
            ref={ref}
            type="text"
            {...FILL_OFF}
            data-part="cell figure hours"
            data-size={hoursStep(maxHours)}
            inputMode="decimal"
            placeholder="00:00"
            {...rest}
            value={typed ?? shownHoursText(value)}
            onChange={(event) => {
                // (A phone's number keypad has a point and no colon: a point or a comma typed stands for the colon.)
                const next = typedHoursText(event.target.value.replace(/[.,]/g, ":"), typed ?? "", maxHours);
                setTyped(next);
                onChange(keptHoursText(next, maxHours));
            }}
            onFocus={(event: FocusEvent<HTMLInputElement>) => { setTyped(shownHoursText(value)); onFocus?.(event); }}
            onBlur={(event: FocusEvent<HTMLInputElement>) => { setTyped(null); onBlur?.(event); }}
            className={"interview-input number-cell hours-cell" + (className ? " " + className : "")}
        />
    );
});

export default HoursCell;
