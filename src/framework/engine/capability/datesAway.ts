import { asObject, asText, randomId } from "../answers/Readers.ts";
import { isoDateText } from "./paymentPlans.ts";

/**
 * DATES AWAY (the merged time plan, holidays 4; owner, 2026-12-16 10:49 UTC+2, "Create but do not use the extra leaves (sick etc)"; Questions 19 s4.17): the
 * days a founder or a member of staff is away, each with its kind. Information only (owner, 2026-12-16 16:09 UTC+2, Questions 19 s4.21): they stand on the
 * Calendars, never in a plan or a price.
 */
export type DateAwayKind = "holiday" | "sick" | "parental" | "training" | "other";

export const DATE_AWAY_KINDS: readonly { id: DateAwayKind; label: string }[] = [
    { id: "holiday", label: "Holiday" },
    { id: "sick", label: "Sick" },
    { id: "parental", label: "Parental" },
    { id: "training", label: "Training" },
    { id: "other", label: "Other" }
];

export interface DateAwayValue {
    id: string;
    /** ISO "YYYY-MM-DD", or "" not yet typed. */
    from: string;
    /** ISO "YYYY-MM-DD"; "" is the From day alone. */
    to: string;
    kind: DateAwayKind;
}

/** The rows as saved: each with an id, its dates (ISO or ""), its kind (Holiday where unknown). */
export function asDatesAway(value: unknown): DateAwayValue[] {
    return (Array.isArray(value) ? value : []).map(entry => {
        const row = asObject(entry);
        const kind = asText(row.kind);
        return {
            id: asText(row.id) || randomId("away"),
            from: isoDateText(row.from),
            to: isoDateText(row.to),
            kind: DATE_AWAY_KINDS.some(option => option.id === kind) ? kind as DateAwayKind : "holiday"
        };
    });
}
