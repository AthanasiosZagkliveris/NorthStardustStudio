import CardFrame from "../controls/CardFrame.tsx";
import CardTitleRow from "../controls/CardTitleRow.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import TickCell, { TimeTick } from "../controls/TickCell.tsx";
import NotesField from "../interview/fields/NotesField.tsx";
import type { CalendarTask } from "../../services/CalendarTaskService";

/*
    THE CALENDAR'S ENTRY (Research 21 C9; library contract "Calendar entry", src/library/assets/calendarEntry.ts): ONE WAY TO OPEN AN ENTRY (Research 21, C5).
    Open, it is a card: a CardFrame (its 12px room, its title band, its x). Its title line is a CardTitleRow: its kind, its time (before its words, as a calendar's entry) and its name, a TextLink that opens and closes it in the day;
    an open note's x at the line's right end, placed by CardTitleRow as every card's. Open: the link to where the date is (Design 2 s10: "Open card" opens its card
    at the date's field; "Open Settings" a key date's Settings row; "Open page" only a date with no card, a Process's or a log's), then its Time (optional,
    a tick) and its Notes. A note open in its day is the Notes' own card (NoteCard).
*/

interface CalendarEntryProps {
    task: CalendarTask;
    time?: string;
    open: boolean;
    onToggle: () => void;
    /** An open note's remove; a card date has none. */
    onRemove?: () => void;
    /** Opens where the date is (the task's `open`); a note has none. */
    onOpen?: () => void;
    onTime: (time: string) => void;
    /** A note's words, or a card date's own note. */
    text: string;
    onText: (next: string) => void;
    /** A task's Done tick (the Taskbook, T4): ticked here, it is ticked in the Taskbook too; absent for any other entry. */
    done?: boolean;
    onDone?: (done: boolean) => void;
}

/** What the link says: where it lands. */
function openWords(task: CalendarTask): string {
    switch (task.open?.kind) {
        case "card":
        case "field":
            return "Open card";
        case "setting":
            return "Open Settings";
        // (A task opens its row in the Taskbook; a day of leave, the person's Leave there.)
        case "taskbook":
            return task.open.tab === "tasks" ? "Open task" : "Open leave";
        default:
            return "Open page";
    }
}

export default function CalendarEntry({ task, time, open, onToggle, onRemove, onOpen, onTime, text, onText, done, onDone }: CalendarEntryProps) {
    return (
        <CardFrame framed={open} className={"org-calendar-task" + (open ? " org-calendar-task-open" : "")} style={{ "--capability-color": task.color } as React.CSSProperties}>

            <CardTitleRow className="org-calendar-task-line" onRemove={onRemove} removeLabel="Remove note">
                {task.label && <span className="org-calendar-task-kind">{task.label}</span>}
                {time && <span className="org-calendar-task-kind">{time}</span>}
                {/* (A note with no words has no name to show or press: its x and its fields say what it is; owner, 2026-12-07 09:45 UTC+2, "Whats the purpose
                    of the empty control?") */}
                {(!task.noteId || text.trim() !== "") && <TextLink
                    className="org-calendar-task-link"
                    title={task.noteId ? undefined : task.originLabel + " " + task.sectionTitle}
                    aria-expanded={open}
                    onClick={onToggle}
                >
                    {task.name ?? task.description}
                </TextLink>}
            </CardTitleRow>

            {open && (
                <div className={"org-calendar-task-annotation" + (task.noteId ? " org-calendar-note-open" : "")}>

                    {onOpen && <TextLink className="org-calendar-task-page" onClick={onOpen}>{openWords(task)}</TextLink>}

                    {/* A task's Done tick, the Taskbook's own (TickCell, as the Time's). */}
                    {onDone && <TickCell label="Done" on={done === true} onTick={onDone}>{null}</TickCell>}

                    {/* The time of day: optional, a tick with its label beside its cell (TickCell, as a note's). */}
                    <TimeTick ariaLabel={"Time of " + (task.name ?? task.description)} value={time ?? ""} onChange={onTime} />

                    <label className="org-calendar-task-annotation-notes">
                        <span>Notes</span>
                        <NotesField value={text} onChange={onText} />
                    </label>

                </div>
            )}

        </CardFrame>
    );
}
