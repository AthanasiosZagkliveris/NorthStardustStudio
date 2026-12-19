import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * A PERSON'S TASKS AS SAVED BEFORE 2026-12-19 (the Taskbook, T3, 2026-12-17): what a founder or a member of staff had to do, each with its Due day and its
 * Done tick, kept on the person. Since the organisation planner (owner, 2026-12-19 12:46 UTC+2: the Taskbook only arranges card hours) a task is a One-off
 * Activity card, its Start and End dates the Due day: the reader turns each saved task into one (AnswerBusinessCapability, withTasksAsActivities).
 */
export interface TaskValue {
    id: string;
    /** What is to be done, as typed ("" not yet typed). */
    name: string;
    /** ISO "YYYY-MM-DD", or "" not yet given. */
    due: string;
    done: boolean;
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
