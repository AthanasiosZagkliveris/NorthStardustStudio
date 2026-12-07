import type { ReactNode } from "react";
import AddButton from "../controls/AddButton.tsx";
import type { DateFormat } from "../../services/PreferencesService.ts";
import { isoToDisplay } from "../interview/fields/DateCellInput.tsx";

/*
    THE CALENDAR'S DAY (Research 21 C9; library contract "Calendar day list", src/library/assets/calendarDayList.ts): the chosen day's title with Today at its
    right end, what the day holds (its entries, CalendarEntry, given as children) or "Nothing on this date.", and "+ Add note" last.
*/

interface CalendarDayListProps {
    date: string;
    dateFormat: DateFormat;
    /** Shown while another day or month is in view: back to today. */
    onToday?: () => void;
    /** True when the day holds nothing. */
    empty: boolean;
    onAddNote: () => void;
    /** The day's entries, in their order. */
    children?: ReactNode;
}

export default function CalendarDayList({ date, dateFormat, onToday, empty, onAddNote, children }: CalendarDayListProps) {
    return (
        <div className="org-calendar-selected">

            <h3 className="org-calendar-selected-title">
                {isoToDisplay(date, dateFormat)}
                {/* (TODAY (Research 21, C3): back to today's month and day, at the right end of the chosen day's line, shown only while another day
                    or month is in view, as Apple Calendar keeps Today under its month.) */}
                {onToday && <AddButton className="org-calendar-today" onClick={onToday}>Today</AddButton>}
            </h3>

            {empty && <p className="org-calendar-selected-empty">Nothing on this date.</p>}

            {children}

            {/* (A note of the user's own on this day, after what it holds: the Notes panel's "+ Add note".) */}
            <AddButton className="org-calendar-day-add" onClick={onAddNote}>+ Add note</AddButton>

        </div>
    );
}
