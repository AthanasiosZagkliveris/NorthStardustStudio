import { useEffect, useRef, useState } from "react";

import DayButton from "../../controls/DayButton.tsx";
import CalendarIcon from "./CalendarIcon.tsx";
import { DatePopupHead, useDatePopup } from "./DatePopup.tsx";
import { isoOf, MONTH_NAMES, weekdaysFrom } from "./DateCellInput.tsx";
import { PreferencesService, type WeekStart } from "../../../services/PreferencesService.ts";

const SHORT_MONTHS = MONTH_NAMES.map(name => name.slice(0, 3));

/** A period in words, as a booking shows it: "26 to 30 Jan 2026", "31 Aug to 3 Sep 2027", "30 Dec 2026 to 2 Jan 2027", one day "26 Jan 2026". */
export function periodWords(from: string, to: string): string {
    const parts = (iso: string) => { const [year, month, day] = iso.split("-").map(Number); return { year, month, day }; };
    if (!from) {
        return "";
    }
    const a = parts(from);
    const b = parts(to && to >= from ? to : from);
    const end = b.day + " " + SHORT_MONTHS[b.month - 1] + " " + b.year;
    if (from === (to || from)) {
        return end;
    }
    if (a.year !== b.year) {
        return a.day + " " + SHORT_MONTHS[a.month - 1] + " " + a.year + " to " + end;
    }
    return (a.month === b.month ? String(a.day) : a.day + " " + SHORT_MONTHS[a.month - 1]) + " to " + end;
}

/**
 * THE PERIOD CELL (owner, 2026-12-21: "a new period calendar control, that would need a single field, similar to the booking apps, and would book that days.
 * This control, would be only the calendar icon, and next to it would be recorded the day/s"): the date cell's calendar button alone, the period chosen in
 * words beside it. Its popup is the date cell's (`useDatePopup`, `DatePopupHead`, `DayButton`): the first day pressed starts the period, the second ends it
 * (before the first, they swap) and closes it; the days between are marked. Empty, it waits for a period: `waiting` names it "Choose the days".
 */
export default function PeriodCell({ from, to, onChange, min, max, disabled = false, ariaLabel, words }: {
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
    /** The earliest and latest days it takes (ISO): others are refused. */
    min?: string;
    max?: string;
    disabled?: boolean;
    ariaLabel: string;
    /** What stands beside the button where no day is chosen yet. */
    words?: string;
}) {
    const [weekStart, setWeekStart] = useState<WeekStart>(PreferencesService.getWeekStart());
    const [shown, setShown] = useState(() => monthOf(from || min || ""));
    const [start, setStart] = useState("");
    const [over, setOver] = useState("");
    const cellRef = useRef<HTMLDivElement | null>(null);
    const { open, close, toggle, containerRef, panelRef, panelStyle } = useDatePopup(cellRef);

    useEffect(() => PreferencesService.subscribe(() => setWeekStart(PreferencesService.getWeekStart())), []);

    const step = (months: number) => setShown(previous => {
        const index = previous.year * 12 + (previous.month - 1) + months;
        return { year: Math.floor(index / 12), month: (index % 12) + 1 };
    });
    const press = (iso: string) => {
        if (!start) {
            setStart(iso);
            return;
        }
        const [a, b] = iso < start ? [iso, start] : [start, iso];
        setStart("");
        setOver("");
        onChange(a, b);
        close();
    };

    const lead = (new Date(shown.year, shown.month - 1, 1).getDay() + (weekStart === "sunday" ? 7 : 6)) % 7;
    const days = new Date(shown.year, shown.month, 0).getDate();
    const now = new Date();
    const todayIso = isoOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
    // (The period marked: the one being chosen (its first day to the day under the pointer), else the one saved.)
    const [lo, hi] = start ? [start < (over || start) ? start : over, start < (over || start) ? over || start : start] : [from, to || from];
    const text = from ? periodWords(from, to) : words ?? "";

    return (
        <div className="period-cell" ref={containerRef} data-part="period-cell">
            <div className="period-cell-field" ref={cellRef}>
                <button
                    type="button"
                    className="date-cell-calendar-button period-cell-button"
                    aria-label={ariaLabel + (from ? ": " + periodWords(from, to) : "")}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    disabled={disabled}
                    onClick={() => toggle(() => { setStart(""); setOver(""); setShown(monthOf(from || min || "")); })}
                >
                    <CalendarIcon />
                </button>
            </div>
            {text && <span className="period-cell-words">{text}</span>}
            {open && (
                <div ref={panelRef} className="date-cell-popup" style={panelStyle} role="dialog" aria-label={ariaLabel}>
                    <DatePopupHead
                        title={<>{MONTH_NAMES[shown.month - 1]} {shown.year}</>}
                        backLong={{ label: "Previous year", onClick: () => step(-12) }}
                        back={{ label: "Previous month", onClick: () => step(-1) }}
                        forward={{ label: "Next month", onClick: () => step(1) }}
                        forwardLong={{ label: "Next year", onClick: () => step(12) }}
                    />
                    <div className="date-cell-popup-grid" role="grid">
                        {weekdaysFrom(weekStart).map(name => <span key={name} className="date-cell-popup-weekday" role="columnheader">{name}</span>)}
                        {Array.from({ length: lead }, (_entry, index) => <span key={"blank-" + index} />)}
                        {Array.from({ length: days }, (_entry, index) => {
                            const iso = isoOf(shown.year, shown.month, index + 1);
                            const ends = iso === lo || iso === hi;
                            return (
                                <DayButton
                                    key={iso}
                                    className="date-cell-popup-day"
                                    selected={!!lo && ends}
                                    today={iso === todayIso}
                                    disabled={!!((min && iso < min) || (max && iso > max))}
                                    data-range={lo && hi && iso > lo && iso < hi ? "between" : undefined}
                                    onMouseEnter={() => start && setOver(iso)}
                                    onClick={() => press(iso)}
                                >
                                    {index + 1}
                                </DayButton>
                            );
                        })}
                    </div>
                    <p className="date-cell-popup-note" aria-live="polite">{start ? "Now press the last day" : "Press the first day"}</p>
                </div>
            )}
        </div>
    );
}

function monthOf(iso: string): { year: number; month: number } {
    const match = /^(\d{4})-(\d{2})/.exec(iso);
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
}
