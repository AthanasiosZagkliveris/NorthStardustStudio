/* The few Node APIs the tests use (see stylesheet.ts; generatedDocsStable.test.ts runs a docs script): the project
   carries no @types/node, and the app itself never touches Node. */
declare module "node:fs" {
    export function readFileSync(path: URL | string, encoding: "utf8"): string;
    export function readdirSync(path: URL | string, options?: { recursive: true }): string[];
    export function existsSync(path: URL | string): boolean;
}
declare module "node:url" {
    export function fileURLToPath(url: URL | string): string;
}
declare module "node:child_process" {
    export function spawnSync(command: string, args: string[], options: { cwd: string; encoding: "utf8"; env: Record<string, string | undefined> }): { status: number | null; stdout: string; stderr: string };
}
declare const process: { execPath: string; env: Record<string, string | undefined> };
