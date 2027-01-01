/** The usage counts' report (report.js), typed for the tests. */
export const WEEKS: number;
export const LEAST_GROUP: number;
export function mondayOf(day: string): string;
export function groupsOf(rows: { n: number; [column: string]: unknown }[], column: string): [string, number][];
export function weeksOf(rows: { week: string; event: string; weeks: number; n: number }[], today: string): { monday: string; fresh: number; active: number; opened: number; installed: number; returns: string[]; first: number; completed: number; exported: number }[];
export function onRequestGet(context: { request: Request; env: { BETA_DB?: unknown; REPORT_KEY?: string } }): Promise<Response>;
