/**
 * THE GENERATED DOCUMENTS HOLD NOTHING THAT CHANGES BY ITSELF (docs/standard.md, section 2, item 2; 2026-12-27).
 * The indexes (docs/README.md, docs/index.md, the README of each design shelf), the questions register (Questions 6) and the list of
 * every test (Testing 1) are written by scripts and committed. They used to carry the date of each document's last commit, the day they
 * were written, the commit the register reflected and the totals of the tests; every pull request rewrote those lines, so two pull
 * requests that changed different documents conflicted in them and each conflict cost a full round of checks. This test fails where:
 * 1. the indexes are not what `npm run docs:index` writes on another day without the history (no date or commit is read);
 * 2. the questions register names a commit;
 * 3. adding a test to one file changes a line of the tests list outside that file's own part.
 */
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
// @ts-expect-error: a plain script, without types
import { partsOf, write } from "../../tools/scripts/docs/tests-list.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
// (Another day: every new Date() without a value is 2031-06-15.)
const LATER = "data:text/javascript," + encodeURIComponent("const D = Date; globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [Date.UTC(2031, 5, 15)])); } static now() { return Date.UTC(2031, 5, 15); } };");

describe("the generated documents hold nothing that changes by itself", () => {
    it("the indexes are the same on another day and without the history", () => {
        const run = spawnSync(process.execPath, ["--import", LATER, "tools/scripts/docs/write-index.mjs", "--check"], {
            cwd: ROOT, encoding: "utf8", env: { ...process.env, GIT_DIR: "/nonexistent", GIT_CEILING_DIRECTORIES: "/" }
        });
        expect(run.stderr + run.stdout).toContain("are what npm run docs:index writes");
        expect(run.status).toBe(0);
    });

    it("the questions register names no commit", () => {
        const register = readFileSync(ROOT + "docs/05-questions/06-questions-register.md", "utf8");
        expect(register).not.toMatch(/at commit `/);
    });

    it("a new test changes only its own file's part of the tests list", () => {
        const test = (file: string, title: string) => ({ file, titles: ["block", title] });
        const before = [test("src/components/a.test.tsx", "one"), test("src/components/b.test.tsx", "two"), test("src/framework/engine/financial/c.test.ts", "three")];
        const after = [...before, test("src/components/b.test.tsx", "four")];
        const parts = (text: string) => text.split(/\n(?=#### )/);
        const [old, now] = [parts(write(before)), parts(write(after))];
        expect(now.length).toBe(old.length);
        const changed = now.map((part, at) => part === old[at] ? null : part.split("\n")[0]).filter(Boolean);
        expect(changed).toEqual(["#### b.test.tsx (2)"]);
    });

    it("a run of some files writes the same list, keeping every other file's part as written", () => {
        // (A pull request runs only the tests its change reaches: tools/scripts/ci/changed-tests.mjs, then tests-list.mjs --partial.)
        const test = (file: string, ...titles: string[]) => ({ file, titles });
        const all = [test("src/components/workbook/a.test.tsx", "block", "one"), test("src/components/workbook/a.test.tsx", "block", "inner", "two"),
            test("src/framework/engine/financial/c.test.ts", "three"), test("src/framework/engine/legal/d.test.ts", "four")];
        const whole = write(all);
        const kept = new Map([...partsOf(whole)].filter(([file]) => file !== "src/framework/engine/financial/c.test.ts"));
        expect(write(all.filter(entry => entry.file === "src/framework/engine/financial/c.test.ts"), kept)).toBe(whole);
        // (A test renamed in the file that ran shows; the parts kept stay word for word.)
        expect(write([test("src/framework/engine/financial/c.test.ts", "three again")], kept)).not.toBe(whole);
    });
});
