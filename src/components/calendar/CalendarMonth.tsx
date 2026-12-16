import { useEffect, useRef, useState } from "react";
import { DatePopupHead, useDatePopup } from "../interview/fields/DatePopup.tsx";
import { MONTH_LABELS as SHORT_MONTHS } from "../interview/fields/MonthYearPicker.tsx";
import DayButton from "../controls/DayButton.tsx";
import NavArrow from "../controls/NavArrow.tsx";
import type { CalendarTask } from "../../services/CalendarTaskService";
import type { WeekStart } from "../../services/PreferencesService.ts";
import { MONTH_LABELS, WEEKDAY_LABELS, WEEKDAY_NAMES, shiftDay, shiftMonth, tasksOnDate, toIsoDate } from "./calendarDates.ts";

/*
    THE CALENDAR'S MONTH (Research 21 C9; library contract "Calendar month", src/library/assets/calendarMonth.ts): the month and its arrows, the weekday names
    and six weeks of days. It draws and moves; what is chosen is its holder's (OrganizationCalendarPanel).
*/

// A day cell has room for three dots in a row before they fight the day number for space; past three, a "+N" badge (still counted, never dropped).
const MAX_VISIBLE_DOTS = 3;

interface CalendarMonthProps {
    /** The month in view: its year, and its month counted from 0. */
    year: number;
    month: number;
    weekStart: WeekStart;
    today: string;
    selected: string | null;
    /** What the funnel shows; a day's dots are its tasks' colours. */
    tasks: readonly CalendarTask[];
    /** A day pressed, or reached by the keys: its holder chooses it and brings its month into view. */
    onSelect: (iso: string) => void;
    /** The months to move by: the month before (-1) or after (1), or any number, from the month and year chooser. */
    onMonth: (delta: number) => void;
}

export default function CalendarMonth({ year, month, weekStart, today, selected, tasks, onSelect, onMonth }: CalendarMonthProps) {

    // (THE ARROW KEYS MOVE BETWEEN DAYS (Research 21, C6; WAI-ARIA date grid): the day reached is chosen and takes the focus once drawn.)
    const focusDay = useRef<string | null>(null);
    useEffect(() => {
        if (focusDay.current) {
            document.querySelector<HTMLElement>(`.org-calendar-day[data-iso="${focusDay.current}"]`)?.focus();
            focusDay.current = null;
        }
    });

    // (Arrows by day and week, Home and End to the week's ends, Page Up and Down by month: the WAI-ARIA date grid's keys.)
    function dayKey(event: React.KeyboardEvent, iso: string) {
        const weekday = (new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;
        const next = event.key === "ArrowLeft" ? shiftDay(iso, -1)
            : event.key === "ArrowRight" ? shiftDay(iso, 1)
            : event.key === "ArrowUp" ? shiftDay(iso, -7)
            : event.key === "ArrowDown" ? shiftDay(iso, 7)
            : event.key === "Home" ? shiftDay(iso, -weekday)
            : event.key === "End" ? shiftDay(iso, 6 - weekday)
            : event.key === "PageUp" ? shiftMonth(iso, -1)
            : event.key === "PageDown" ? shiftMonth(iso, 1)
            : null;
        if (next) {
            event.preventDefault();
            focusDay.current = next;
            onSelect(next);
        }
    }

    // SWIPE BETWEEN MONTHS (Research 21 C8, owner's choice 2026-12-07): on a touch screen a finger moving sideways on the month at least 60px, twice as far as up
    // or down, shows the next month (to the left) or the previous one (to the right), as Google, Apple and Outlook's calendars do; the page's own swipe
    // (usePhonePage) leaves the month to it (data-swipe-own).
    const swipe = useRef<{ x: number; y: number } | null>(null);
    function swipeStart(event: React.TouchEvent) {
        swipe.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }
    function swipeEnd(event: React.TouchEvent) {
        const from = swipe.current;
        swipe.current = null;
        if (!from || event.changedTouches.length === 0) {
            return;
        }
        const dx = event.changedTouches[0].clientX - from.x;
        const dy = event.changedTouches[0].clientY - from.y;
        if (Math.abs(dx) >= 60 && Math.abs(dx) >= 2 * Math.abs(dy)) {
            onMonth(dx < 0 ? 1 : -1);
        }
    }

    // (MONTH AND YEAR (owner, 2026-12-16 18:59 UTC+2, "I need a way to navigate per month and year"): the month's name opens the date cell's month list
    // (MonthYearPicker's card: the year's months, the arrows stepping a year, the double arrows ten years); a month chosen comes into view.)
    const [shownYear, setShownYear] = useState(year);
    const pickRef = useRef<HTMLButtonElement | null>(null);
    const picker = useDatePopup(pickRef);

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // (From the week's first day: how many days of the month before stand in the first row.)
    const lead = (new Date(year, month, 1).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;

    // (THE DAYS OF THE MONTHS AROUND, FADED (Research 21, C4): the first row's days before the 1st and the last rows' after the month's end, as every common
    // calendar shows them, so no row stands empty; pressing one goes to its month. Always six weeks (42 days), so the panel keeps one height from month to month.)
    const cells: Array<{ day: number; iso: string; outside: boolean }> = [];
    for (let before = lead; before > 0; before--) {
        const date = new Date(year, month, 1 - before);
        cells.push({ day: date.getDate(), iso: toIsoDate(date.getFullYear(), date.getMonth(), date.getDate()), outside: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({ day, iso: toIsoDate(year, month, day), outside: false });
    }
    for (let after = 1; cells.length < 42; after++) {
        const date = new Date(year, month + 1, after);
        cells.push({ day: date.getDate(), iso: toIsoDate(date.getFullYear(), date.getMonth(), date.getDate()), outside: true });
    }

    return (
        <>

            <div className="org-calendar-month-nav">
                <NavArrow className="page-arrow org-calendar-month-arrow" direction="previous" label="Previous month" onClick={() => onMonth(-1)} />
                <div className="org-calendar-month-pick" ref={picker.containerRef}>
                    <button ref={pickRef} type="button" className="org-calendar-month-label" aria-haspopup="dialog" aria-expanded={picker.open}
                        aria-label={"Choose the month and year: " + MONTH_LABELS[month] + " " + year} onClick={() => picker.toggle(() => setShownYear(year))}>
                        {MONTH_LABELS[month]} {year}
                    </button>
                    {picker.open && (
                        <div ref={picker.panelRef} className="date-cell-popup" style={picker.panelStyle} role="dialog" aria-label="Month and year">
                            <DatePopupHead
                                title={shownYear}
                                backLong={{ label: "Previous 10 years", onClick: () => setShownYear(at => at - 10) }}
                                back={{ label: "Previous year", onClick: () => setShownYear(at => at - 1) }}
                                forward={{ label: "Next year", onClick: () => setShownYear(at => at + 1) }}
                                forwardLong={{ label: "Next 10 years", onClick: () => setShownYear(at => at + 10) }}
                            />
                            <div className="date-cell-popup-grid date-cell-popup-months" role="grid">
                                {SHORT_MONTHS.map((short, index) => (
                                    <DayButton key={short} className="date-cell-popup-day" selected={index === month && shownYear === year}
                                        aria-label={MONTH_LABELS[index] + " " + shownYear}
                                        onClick={() => { picker.close(); onMonth((shownYear - year) * 12 + index - month); }}>
                                        {short}
                                    </DayButton>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <NavArrow className="page-arrow org-calendar-month-arrow" direction="next" label="Next month" onClick={() => onMonth(1)} />
            </div>

            <div className="org-calendar-grid org-calendar-weekday-row">
                {(weekStart === "monday" ? [...WEEKDAY_LABELS.slice(1), WEEKDAY_LABELS[0]] : WEEKDAY_LABELS).map(label => (
                    <div key={label} className="org-calendar-weekday">{label}</div>
                ))}
            </div>

            <div className="org-calendar-grid" data-swipe-own="" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
                {cells.map(cell => {
                    const dayTasks = cell.outside ? [] : tasksOnDate(tasks, cell.iso);
                    const visibleDots = dayTasks.slice(0, MAX_VISIBLE_DOTS);
                    const overflowCount = dayTasks.length - visibleDots.length;
                    return (
                        <DayButton
                            key={cell.iso}
                            className={"org-calendar-day" + (cell.outside ? " org-calendar-day-outside" : "")}
                            data-iso={cell.iso}
                            today={cell.iso === today}
                            selected={cell.iso === selected}
                            // (One day in the tab order, the chosen one; the arrow keys move from it: Research 21, C6.)
                            tabIndex={cell.iso === (selected ?? today) ? 0 : -1}
                            onKeyDown={(event) => dayKey(event, cell.iso)}
                            // (What a screen reader says: the whole day, today, and how many entries it holds.)
                            aria-label={WEEKDAY_NAMES[new Date(Number(cell.iso.slice(0, 4)), Number(cell.iso.slice(5, 7)) - 1, cell.day).getDay()] + " " + cell.day + " " + MONTH_LABELS[Number(cell.iso.slice(5, 7)) - 1] + " " + cell.iso.slice(0, 4)
                                + (cell.iso === today ? ", today" : "")
                                + (cell.outside ? "" : ", " + (dayTasks.length === 0 ? "nothing on it" : dayTasks.length === 1 ? "1 entry" : dayTasks.length + " entries"))}
                            onClick={() => onSelect(cell.iso)}
                        >
                            <span className="org-calendar-day-number">{cell.day}</span>
                            {dayTasks.length > 0 && (
                                <span className="org-calendar-day-dots">
                                    {visibleDots.map(task => (
                                        <span key={task.taskId} className="org-calendar-day-dot" style={{ backgroundColor: task.color }} />
                                    ))}
                                    {overflowCount > 0 && (
                                        <span className="org-calendar-day-dot-overflow">+{overflowCount}</span>
                                    )}
                                </span>
                            )}
                        </DayButton>
                    );
                })}
            </div>

        </>
    );

}
