import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * A PERSON'S TASKS (the Taskbook, T3; owner, 2026-12-17 09:50 UTC+2, "Proposal go"; Workbook spec, "The section: Taskbook"): what a founder or a member of
 * staff has to do, each with its Due day and its Done tick. Kept on the person, as their Leave (`datesAway`), and shown in the Workbook's Taskbook and on the
 * Calendars. No hours and no cost: work that takes hours is an Activity (Questions 19 s4.7).
 */
export interface TaskValue {
    id: string;
    /** What is to be done, as typed ("" not yet typed). */
    name: string;
    /** ISO "YYYY-MM-DD", or "" not yet given. */
    due: string;
    done: boolean;
}

/** A new task: no words yet, due today (every date field takes today when it appears, layout rules s15). */
export function newTask(today: string): TaskValue {
    return { id: randomId("task"), name: "", due: today, done: false };
}

/** The rows as saved: each with an id, its words, its Due day (ISO or "") and its Done tick. */
export function asTasks(value: unknown): TaskValue[] {
    return (Array.isArray(value) ? value : []).map(entry => {
        const row = asObject(entry);
        return {
            id: asText(row.id) || randomId("task"),
            name: asText(row.name),
            due: isoDateText(row.due),
            done: row.done === true
        };
    });
}

/** The rows in their order: by Due day (a list with a date is ordered by it, layout rules s15), a row with no day last; the order kept between equals. */
export function tasksByDue<T extends { due: string }>(rows: readonly T[]): T[] {
    return rows.map((row, at) => ({ row, at }))
        .sort((a, b) => (a.row.due || "9999") < (b.row.due || "9999") ? -1 : (a.row.due || "9999") > (b.row.due || "9999") ? 1 : a.at - b.at)
        .map(entry => entry.row);
}
