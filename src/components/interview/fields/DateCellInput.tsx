import DayButton from "../../controls/DayButton.tsx";
import { QuietInput } from "../../controls/useQuietInput.tsx";
import { KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";

import { DatePopupHead, useDatePopup } from "./DatePopup.tsx";
import { DateFormat, PreferencesService, type WeekStart } from "../../../services/PreferencesService.ts";
import CalendarIcon from "./CalendarIcon.tsx";

interface DateCellInputProps {

    value: string;

    onChange: (value: string) => void;

    disabled?: boolean;

    /** The latest day it takes (an ISO day): a later one is refused. */
    max?: string;

    /** The earliest day it takes (an ISO day): an earlier one is refused. */
    min?: string;

    /**
     * Accessible name for the date text field -- see
     * InterviewInput.ariaLabel. Sourced from the Table column
     * title by DynamicTable; the field's own placeholder only
     * states the expected format, never which date it is.
     */
    ariaLabel?: string;

    /**
     * Stays empty until a day is chosen, where an empty date means "not changed" (the Taskbook's Move to: today there would move the work; owner, 2026-12-21:
     * "the cells does not show anything"). Every other date field shows today at first.
     */
    keepEmpty?: boolean;

}

/**
 * Converts an ISO date ("YYYY-MM-DD", the value the
 * Framework always stores) into the user's preferred
 * on-screen presentation. Exported for read-only date
 * displays elsewhere (OperationalLogEditor.tsx's own
 * read-only Date column, OrganizationCalendarPanel.tsx)
 * that need the same US/EU formatting but not this
 * component's editable text field.
 */
export function isoToDisplay(iso: string, format: DateFormat): string {

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());

    if (!match) {
        return "";
    }

    const [, year, month, day] = match;

    return format === "US" ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;

}

/**
 * Parses a typed date back into ISO ("YYYY-MM-DD"),
 * interpreting the two leading numbers according to
 * the user's preferred presentation. Returns null when
 * the text isn't (yet) a complete, valid date.
 */
function displayToIso(display: string, format: DateFormat): string | null {

    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(display.trim());

    if (!match) {
        return null;
    }

    const [, first, second, year] = match;

    const month = format === "US" ? first : second;
    const day = format === "US" ? second : first;

    const mm = month.padStart(2, "0");
    const dd = day.padStart(2, "0");

    const monthNum = Number(mm);
    const dayNum = Number(dd);

    if (monthNum < 1 || monthNum > 12) {
        return null;
    }

    // Real days-in-month, not a flat "1-31" -- catches things like
    // 04/31 (April only has 30 days) or 02/30 (never a real day),
    // and correctly allows/rejects Feb 29 depending on whether
    // `year` is actually a leap year. `new Date(year, monthNum, 0)`
    // is the standard trick for this: the Date constructor's own
    // month argument is 0-indexed, so passing `monthNum` (already
    // 1-indexed here) names the NEXT month, and day 0 of that next
    // month rolls back to the last real day of the month the user
    // actually typed -- leap years fall out of this for free since
    // it's the same `Date` engine every other date computation in
    // this app already relies on.
    const daysInMonth = new Date(Number(year), monthNum, 0).getDate();

    if (dayNum < 1 || dayNum > daysInMonth) {
        return null;
    }

    return `${year}-${mm}-${dd}`;

}

/**
 * THE SLASHES OF A DATE CELL ARE FIXED (owner, 2026-12-21: "the / in the calendar date cells should not be able to be deleted"),
 * as in the browser's own date box, MUI X's DateField and React Aria's DateField, where the separators are part of the cell and
 * only the figures are typed. What is typed is written again as day, month and year (or month, day and year), two, two and four
 * figures: a slash follows as soon as a part is full; a slash typed after one figure pads it ("1/" gives "01/"); any other
 * letter is left out. A pasted "1-2-2027" or "01.02.2027" comes in the same way. Without `pad` (a figure typed over a part,
 * a figure taken out) a short part stays short until the cell is left ("05/1/2027" takes a "2" to "05/12/2027").
 */
export function maskDateText(raw: string, pad = true): string {

    const parts = ["", "", ""];
    const most = [2, 2, 4];
    let index = 0;

    for (const letter of raw) {

        if (/\d/.test(letter)) {

            if (parts[index].length === most[index] && index < 2) {
                index += 1;
            }

            if (parts[index].length < most[index]) {
                parts[index] += letter;
            }

            if (parts[index].length === most[index] && index < 2) {
                index += 1;
            }

        } else if (/[/.\-\s]/.test(letter) && index < 2 && parts[index].length > 0) {

            if (pad) {
                parts[index] = parts[index].padStart(2, "0");
            }

            index += 1;

        }

    }

    let text = parts[0];

    if (index >= 1) {
        text += "/" + parts[1];
    }

    if (index >= 2) {
        text += "/" + parts[2];
    }

    return text;

}

/** A slash typed, or a date pasted or dropped in, pads a one-figure part; a figure typed or taken out does not. */
function padsPart(input: InputEvent): boolean {
    return input.inputType === "insertFromPaste" || input.inputType === "insertFromDrop" || /[/.\-\s]/.test(input.data ?? "");
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
/** The week's day names from the first day the person chose (Research 21, C1). */
export const weekdaysFrom = (start: WeekStart) => start === "sunday" ? ["Su", ...WEEKDAYS.slice(0, 6)] : WEEKDAYS;
export const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const pad = (n: number) => String(n).padStart(2, "0");
export const isoOf = (year: number, month: number, day: number) => `${year}-${pad(month)}-${pad(day)}`;

/**
 * A date cell: one long cell with
 *  - the date typed straight into it, shown in whichever presentation is selected;
 *  - the calendar button INSIDE the cell, at its right end, where a dropdown has its arrow (a 32px box button);
 *  - a popup of its own under the cell, a calendar list that works as a dropdown does (it opens on the cell, closes
 *    on a choice, on Escape and on a click elsewhere). The browser's own date picker is not used.
 *
 * The US (MM/DD/YYYY) / EU (DD/MM/YYYY) toggle lives once on the column's header; this component just reacts to it.
 * The stored value always stays ISO ("YYYY-MM-DD").
 */
export default function DateCellInput({

    value,

    onChange,

    disabled = false,

    max,

    min,

    ariaLabel,

    keepEmpty = false

}: DateCellInputProps) {

    const [format, setFormat] = useState<DateFormat>(PreferencesService.getDateFormat());
    const [weekStart, setWeekStart] = useState<WeekStart>(PreferencesService.getWeekStart());
    const [text, setText] = useState<string>(() => isoToDisplay(value, format));

    // The month the popup shows (the first of it), not yet a choice.
    const [shown, setShown] = useState<{ year: number; month: number }>(() => monthOf(value));

    const cellRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    // Where the caret goes once the written-again text is in the box.
    const caret = useRef<number | null>(null);

    useLayoutEffect(() => {

        if (caret.current !== null && inputRef.current && document.activeElement === inputRef.current) {
            inputRef.current.setSelectionRange(caret.current, caret.current);
        }

        caret.current = null;

    }, [text]);

    /** Writes what is in the box again with its fixed slashes. */
    function type(raw: string, at: number, pad = false) {

        const masked = maskDateText(raw, pad);

        // (The caret stands where what stood before it ends once written again: "1/" gives "01/", the caret after the slash.)
        caret.current = Math.min(maskDateText(raw.slice(0, at), pad).length, masked.length);
        setText(masked);

        // (The same text: React writes nothing, so the box is set back here.)
        if (masked === text && inputRef.current) {
            inputRef.current.value = masked;
            inputRef.current.setSelectionRange(caret.current, caret.current);
        }

    }

    /** Backspace just after a slash takes the figure before it; Delete just before a slash takes the figure after it. The slash stays. */
    function keyDown(event: KeyboardEvent<HTMLInputElement>) {

        const box = event.currentTarget;
        const start = box.selectionStart ?? 0;

        if (start !== (box.selectionEnd ?? 0)) {
            return;
        }

        if (event.key === "Backspace" && start > 0 && text[start - 1] === "/") {
            event.preventDefault();
            // (At the end the slash goes with the figure; "17/12/" gives "17/1".)
            const rest = text.slice(start);
            type(text.slice(0, start - 2) + (rest ? "/" + rest : ""), Math.max(0, start - 2));
        } else if (event.key === "Delete" && text[start] === "/") {
            event.preventDefault();
            type(text.slice(0, start + 1) + text.slice(start + 2), start + 1);
        }

    }

    const { open, close, toggle: togglePopup, containerRef, panelRef, panelStyle } = useDatePopup(cellRef);

    useEffect(() => {

        return PreferencesService.subscribe(() => {
            setFormat(PreferencesService.getDateFormat());
            setWeekStart(PreferencesService.getWeekStart());
        });

    }, []);

    useEffect(() => {

        setText(isoToDisplay(value, format));

    }, [value, format]);

    // A date field shows the current day by default: an empty one takes today (or the nearest day it allows) when it appears.
    useEffect(() => {

        if (value || disabled || keepEmpty) {
            return;
        }

        const now = new Date();
        let day = isoOf(now.getFullYear(), now.getMonth() + 1, now.getDate());

        if (max && day > max) {
            day = max;
        }

        if (min && day < min) {
            day = min;
        }

        onChange(day);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    function commit() {

        if (text.trim().length === 0) {
            onChange("");
            return;
        }

        const iso = displayToIso(text, format);

        if (iso && !(max && iso > max) && !(min && iso < min)) {
            onChange(iso);
        } else {
            // Not a complete/valid date -- revert to the last
            // known-good value rather than storing garbage.
            setText(isoToDisplay(value, format));
        }

    }

    function toggle() {

        if (disabled) {
            return;
        }

        togglePopup(() => setShown(monthOf(value)));

    }

    function choose(iso: string) {
        onChange(iso);
        close();
    }

    function step(months: number) {

        setShown(previous => {
            const index = previous.year * 12 + (previous.month - 1) + months;
            return { year: Math.floor(index / 12), month: (index % 12) + 1 };
        });

    }


    // From the week's first day (Monday unless Sunday was chosen): the weekday of the 1st, then the days of the month.
    const lead = (new Date(shown.year, shown.month - 1, 1).getDay() + (weekStart === "sunday" ? 7 : 6)) % 7;
    const days = new Date(shown.year, shown.month, 0).getDate();
    const cells: (number | null)[] = [
        ...Array.from({ length: lead }, () => null),
        ...Array.from({ length: days }, (_entry, index) => index + 1)
    ];

    const todayNow = new Date();
    const todayIso = isoOf(todayNow.getFullYear(), todayNow.getMonth() + 1, todayNow.getDate());

    const refused = (iso: string) => !!((max && iso > max) || (min && iso < min));

    return (

        <div className="date-cell" ref={containerRef}>

            <div className="date-cell-field" ref={cellRef}>

                {/* (Written into the page again only when it changes: QuietInput.) */}
                <QuietInput

                    type="text"

                    inputMode="numeric"

                    className="date-cell-input"

                    data-part="cell date"

                    aria-label={ariaLabel}

                    placeholder={format === "US" ? "MM/DD/YYYY" : "DD/MM/YYYY"}

                    maxLength={10}

                    disabled={disabled}

                    ref={inputRef}

                    value={text}

                    onChange={(event) => type(event.target.value, event.target.selectionStart ?? event.target.value.length, padsPart(event.nativeEvent as InputEvent))}

                    onKeyDown={keyDown}

                    onBlur={commit}

                />

                <button

                    type="button"

                    className="date-cell-calendar-button"

                    aria-label="Open calendar"

                    aria-expanded={open}

                    aria-haspopup="dialog"

                    disabled={disabled}

                    onClick={toggle}

                >
                    <CalendarIcon />
                </button>

            </div>

            {open && (

                <div ref={panelRef} className="date-cell-popup" style={panelStyle} role="dialog" aria-label="Calendar">

                    <DatePopupHead
                        title={<>{MONTH_NAMES[shown.month - 1]} {shown.year}</>}
                        backLong={{ label: "Previous year", onClick: () => step(-12) }}
                        back={{ label: "Previous month", onClick: () => step(-1) }}
                        forward={{ label: "Next month", onClick: () => step(1) }}
                        forwardLong={{ label: "Next year", onClick: () => step(12) }}
                    />

                    <div className="date-cell-popup-grid" role="grid">

                        {weekdaysFrom(weekStart).map(name => (
                            <span key={name} className="date-cell-popup-weekday" role="columnheader">{name}</span>
                        ))}

                        {cells.map((day, index) => {

                            if (day === null) {
                                return <span key={"blank-" + index} />;
                            }

                            const iso = isoOf(shown.year, shown.month, day);

                            return (
                                <DayButton
                                    key={iso}
                                    className="date-cell-popup-day"
                                    selected={iso === value}
                                    today={iso === todayIso}
                                    disabled={refused(iso)}
                                    onClick={() => choose(iso)}
                                >
                                    {day}
                                </DayButton>
                            );

                        })}

                    </div>


                </div>

            )}

        </div>

    );

}

/** The month a value falls in (this month when it holds no day). */
function monthOf(iso: string): { year: number; month: number } {

    const match = /^(\d{4})-(\d{2})-\d{2}$/.exec((iso ?? "").trim());

    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }

    const now = new Date();

    return { year: now.getFullYear(), month: now.getMonth() + 1 };

}
