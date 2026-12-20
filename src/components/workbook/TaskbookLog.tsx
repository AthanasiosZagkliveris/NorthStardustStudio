import { useState } from "react";

import CardBody, { type CardPart } from "../interview/cards/CardBody.tsx";
import { BusinessAddButton, OptionalNote } from "../interview/cards/BusinessCardFields.tsx";
import DateCellInput from "../interview/fields/DateCellInput.tsx";
import TextLink from "../interview/fields/TextLink.tsx";
import NumberCell from "../controls/NumberCell.tsx";
import TextField from "../controls/TextField.tsx";
import TickField from "../controls/TickField.tsx";
import TimeCell from "../controls/TimeCell.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../controls/numberInput.ts";
import { addDays } from "../../framework/engine/capability/activityPlacement.ts";
import { dayWords, newLogRecord, recordsNewestFirst, type LogRecordValue } from "../../framework/engine/capability/taskbookLog.ts";

/** How many days back the Log shows at first, and how many more each "Show earlier" adds. */
const SHOWN_DAYS = 14;
const MORE_DAYS = 28;

/** What a record is, before its name: a task's, a day of leave's, a session's and added work's word. */
function recordWord(record: LogRecordValue): string {
    return record.kind === "task" ? "Task: " : record.kind === "leave" ? "Leave: " : record.kind === "session" ? "Session: " : "";
}

/**
 * A PERSON'S LOG (the Taskbook, T13; taskbookLog.ts): their records, newest day first, the last two weeks at first and four weeks more each time "Show
 * earlier" is pressed. A record of work keeps the hours worked, its start and end, Done and its Notes; a task's record its Done and its Notes; a day of leave its
 * Notes. "+ Add Record" takes unplanned work, on yesterday until its date is changed.
 */
export default function PersonLog({ personId, personName, records, today, onChange }: {
    personId: string;
    personName: string;
    /** The person's records. */
    records: readonly LogRecordValue[];
    today: string;
    onChange: (next: LogRecordValue[]) => void;
}) {
    const [days, setDays] = useState(SHOWN_DAYS);
    const since = addDays(today, -days);
    const ordered = recordsNewestFirst(records);
    const shown = ordered.filter(record => record.date >= since);
    const earlier = ordered.length > shown.length;
    const set = (id: string, patch: Partial<LogRecordValue>) => onChange(records.map(record => record.id === id ? { ...record, ...patch } : record));

    const parts: CardPart[] = [];
    let day = "";
    for (const record of shown) {
        if (record.date !== day) {
            day = record.date;
            parts.push(...(parts.length ? [{ line: true as const }] : []), { shared: <p className="business-capability-total taskbook-log-day" key={"day:" + day}>{dayWords(day)}</p> });
        }
        const name = record.name || "Unnamed work";
        const what = name + " on " + dayWords(record.date) + " for " + personName;
        const work = record.kind === "activity" || record.kind === "session" || record.kind === "added";
        parts.push({
            field: record.kind === "added" ? "Added work" : recordWord(record) + name,
            id: record.id,
            side: true,
            by: "business",
            control: (
                <span className="taskbook-record">
                    {record.kind === "added" && (
                        <>
                            <TextField className="interview-input" value={record.name} onChange={(text) => set(record.id, { name: text })} ariaLabel={"Added work for " + personName + " name"} list={false} />
                            <DateCellInput ariaLabel={what + " date"} value={record.date} onChange={(date) => set(record.id, { date: date && date < today ? date : record.date })} />
                        </>
                    )}
                    {work && (
                        <>
                            <label className="taskbook-day">
                                <span className="taskbook-day-name">Hours</span>
                                <NumberCell limits={NUMBER_LIMITS.hoursDay} className="taskbook-hours" aria-label={what + " hours worked"} title={record.planned ? "Planned " + record.planned : undefined} placeholder="0" value={record.hours} onChange={(event) => set(record.id, { hours: limitedNumberText(event.target.value, record.hours, NUMBER_LIMITS.hoursDay) })} />
                            </label>
                            <label className="taskbook-day">
                                <span className="taskbook-day-name">Start</span>
                                <TimeCell ariaLabel={what + " start"} value={record.start} onChange={(start) => set(record.id, { start })} />
                            </label>
                            <label className="taskbook-day">
                                <span className="taskbook-day-name">End</span>
                                <TimeCell ariaLabel={what + " end"} value={record.end} onChange={(end) => set(record.id, { end })} />
                            </label>
                        </>
                    )}
                    {record.kind !== "leave" && (
                        <TickField className="taskbook-done" aria-label={what + " done"} checked={record.done} onChange={(event) => set(record.id, { done: event.target.checked })}>
                            <span>Done</span>
                        </TickField>
                    )}
                    {record.kind === "added" && (
                        <TextLink aria-label={"Take away " + what} onClick={() => onChange(records.filter(entry => entry.id !== record.id))}>Take away</TextLink>
                    )}
                </span>
            )
        }, { shared: <OptionalNote key={record.id + ":notes"} label="Notes" ariaLabel={what + " notes"} value={record.note} onChange={(note) => set(record.id, { note })} /> });
    }

    return (
        <>
            {parts.length > 0 ? <CardBody parts={parts} /> : <p className="glossary-empty">No records in the last {days} days.</p>}
            {earlier && (
                <p className="business-capability-total">
                    <TextLink aria-label={"Show earlier records for " + personName} onClick={() => setDays(current => current + MORE_DAYS)}>Show earlier</TextLink>
                </p>
            )}
            <BusinessAddButton label="Record" onAdd={() => onChange([...records, newLogRecord(personId, addDays(today, -1))])} />
        </>
    );
}
