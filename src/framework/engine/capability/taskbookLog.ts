import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * THE LOG (the Taskbook, T13; owner, 2026-12-18 09:46 UTC+2: "anything that has already past the current date should exist as a record to a log book, with an
 * option to edit it"; Workbook spec, "The section: Taskbook"): once a day has passed, each activity placed on it, each task due on it and each day of leave
 * becomes a record, written once with what was planned, so a later change to the plan never rewrites the past. A record keeps the hours actually worked, the
 * start and end, Done and a note; "+ Add Record" takes unplanned work. Kept on the Organisation's document, by person.
 */
type LogRecordKind = "activity" | "session" | "task" | "leave" | "added";

export interface LogRecordValue {
    id: string;
    personId: string;
    /** ISO "YYYY-MM-DD". */
    date: string;
    kind: LogRecordKind;
    /** The activity's, the session Offering's, the task's or the leave's id; "" for an added record. */
    ref: string;
    /** Its name as it was that day ("" for an added record not yet named). */
    name: string;
    /** The hours the plan had that day (0 for a task or leave). */
    planned: number;
    /** The hours worked, as typed (the planned hours at first). */
    hours: string;
    /** "HH:MM", or "". */
    start: string;
    end: string;
    done: boolean;
    note: string;
}

export interface TaskbookLogValue {
    /** The last day written into the Log ("" none yet). */
    loggedTo: string;
    records: LogRecordValue[];
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const KINDS: readonly LogRecordKind[] = ["activity", "session", "task", "leave", "added"];

/** The Log as saved: its last day and its records (none where nothing is saved). */
export function asTaskbookLog(value: unknown): TaskbookLogValue {
    const saved = asObject(value);
    return {
        loggedTo: isoDateText(saved.loggedTo),
        records: (Array.isArray(saved.records) ? saved.records : []).map(entry => {
            const row = asObject(entry);
            const kind = asText(row.kind) as LogRecordKind;
            const planned = Number(row.planned);
            return {
                id: asText(row.id) || randomId("record"),
                personId: asText(row.personId),
                date: isoDateText(row.date),
                kind: KINDS.includes(kind) ? kind : "added",
                ref: asText(row.ref),
                name: asText(row.name),
                planned: Number.isFinite(planned) && planned > 0 ? planned : 0,
                hours: asText(row.hours),
                start: TIME.test(asText(row.start)) ? asText(row.start) : "",
                end: TIME.test(asText(row.end)) ? asText(row.end) : "",
                done: row.done === true,
                note: asText(row.note)
            };
        }).filter(record => record.personId !== "" && record.date !== "")
    };
}

/** A new record of unplanned work, on the given day. */
export function newLogRecord(personId: string, date: string): LogRecordValue {
    return { id: randomId("record"), personId, date, kind: "added", ref: "", name: "", planned: 0, hours: "", start: "", end: "", done: true, note: "" };
}

/** Hours as the Log keeps them: at most two decimals, no trailing zeros ("0.42", "2.5", "3"). */
export function hoursText(hours: number): string {
    return String(Math.round(hours * 100) / 100);
}

/** Hours as the Taskbook shows them: a whole number as it is, else exactly two decimals (app-wide, "2.10"). */
export function hoursFigure(hours: number): string {
    const rounded = Math.round(hours * 100) / 100;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

/** The records in the Log's order: newest day first, within a day by start (a record with none last), then as written. */
export function recordsNewestFirst(records: readonly LogRecordValue[]): LogRecordValue[] {
    return records.map((record, at) => ({ record, at }))
        .sort((a, b) => b.record.date.localeCompare(a.record.date) || (a.record.start || "99").localeCompare(b.record.start || "99") || a.at - b.at)
        .map(entry => entry.record);
}

const WEEKDAY_WORDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_WORDS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A day in words, as the Taskbook writes it: "Thu 17 Dec 2026". */
export function dayWords(date: string): string {
    const [year, month, day] = date.split("-").map(Number);
    return WEEKDAY_WORDS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] + " " + day + " " + MONTH_WORDS[month - 1] + " " + year;
}
