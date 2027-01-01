/*
    THE PAGES FUNCTIONS, TYPED FOR THE TESTS (functions/api/count.js and report.js). Kept here: Cloudflare Pages builds every file under functions/ as a
    route, so a .d.ts there breaks the deploy.
*/
declare module "*/functions/api/count.js" {
    export const KEEP_DAYS: number;
    export function onRequestPost(context: { request: Request & { cf?: { country?: string } }; env: { BETA_DB?: unknown } }): Promise<Response>;
}

declare module "*/functions/api/report.js" {
    export const WEEKS: number;
    export const LEAST_GROUP: number;
    export function mondayOf(day: string): string;
    export function groupsOf(rows: { n: number; [column: string]: unknown }[], column: string): [string, number][];
    export function weeksOf(rows: { week: string; event: string; weeks: number; n: number }[], today: string): { monday: string; fresh: number; active: number; opened: number; installed: number; returns: string[]; first: number; completed: number; exported: number }[];
    export function onRequestGet(context: { request: Request; env: { BETA_DB?: unknown; REPORT_KEY?: string } }): Promise<Response>;
}
