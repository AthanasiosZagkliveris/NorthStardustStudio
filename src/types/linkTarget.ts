/**
 * WHERE AN INTERNAL LINK LANDS (Design 2 s10, "Every internal link opens the exact card"; owner, 2026-12-11: "I have already said to fix the internal links,
 * to open the cards, on the specific parts"): never a page alone where a card or a field holds what the link names. Opened by ONE part, openPlace
 * (components/interview/tiles/openPlace.ts), for the Calendar, Search, the Notes and the Workbook alike.
 *
 * - card: the page, then the card the page's tile holds (floating, as a press on its box opens it), then its field where `field` names one (the end of
 *   the field's key: "end-date", "payment-plan").
 * - field: the page, then the tile or card that holds the field, then the field (its key, FieldKeys.ts).
 * - setting: the Settings page at the row of this label (components/menu/settingsIndex.ts).
 * - page: a page alone, only where nothing on it is named (a Process's schedule, a log's row).
 * - taskbook: the Workbook's Taskbook, at its tab (Tasks, Leave, Activities or Log), the person's card and the row (the Taskbook, T4, T11).
 */
export type LinkTarget =
    | { kind: "card"; organizationId?: string; systemNumber: number; sectionNumber: number; card: string; field?: string }
    | { kind: "field"; organizationId?: string; key: string; anchors?: readonly string[] }
    | { kind: "setting"; organizationId?: string; label: string }
    | { kind: "page"; organizationId?: string; systemNumber: number; sectionNumber: number }
    | { kind: "taskbook"; organizationId?: string; tab: "tasks" | "leave" | "activities" | "log"; person: string; row: string };
