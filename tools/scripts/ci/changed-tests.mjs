/*
    ONLY THE TESTS A CHANGE REACHES (owner, 2026-12-27 14:58 UTC+2: "if a change is on a specific part and knowing that it cannot effect some other
    parts, we could avoid to tests them all, but only the involved parts. And every night runs a total check anyways"). A pull request runs the tests
    whose files import, directly or through other files, a file the change touched: the code's own chain, read by Vitest from the imports (`vitest
    list --changed`), so a change to the Financials reaches the Financials' tests and a change to the Legal Entity reaches every part that reads it.
    Always run as well: the test files that read the disk themselves (a document, a stylesheet, an example file), which no import shows. Everything
    runs on a push to main (every merge), and on a pull request that changes what every test stands on (the packages, the test set-up, the configs).

        node tools/scripts/ci/changed-tests.mjs [base]    runs the tests (base: the commit before the change; HEAD^1 by default, the pull request's
                                                          merge commit's first parent, main as it stood) and writes /tmp/tests.json, the report
                                                          tools/scripts/docs/tests-list.mjs reads; prints "partial" or "all" on its last line.
*/

import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const REPORT = "/tmp/tests.json";
const base = process.argv[2] ?? "HEAD^1";

/** What every test stands on: a change here runs them all. */
const EVERYTHING = [/^package(-lock)?\.json$/, /^vite(st)?\.config\.ts$/, /^tsconfig[^/]*\.json$/, /^src\/test\//, /^src\/vite-env\.d\.ts$/, /^\.github\/workflows\/ci\.yml$/,
    /^tools\/scripts\/ci\/changed-tests\.mjs$/];

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" });
const changed = git("diff", "--name-only", base, "HEAD").split("\n").filter(Boolean);
const onMain = process.env.GITHUB_EVENT_NAME === "push";
const reporters = ["--reporter=default", "--reporter=json", "--outputFile.json=" + REPORT];
const vitest = args => execFileSync("npx", ["vitest", ...args], { cwd: ROOT, stdio: "inherit" });

if (onMain || changed.some(path => EVERYTHING.some(pattern => pattern.test(path)))) {
    console.log("Every test: " + (onMain ? "a push to main" : "the change touches what every test stands on") + ".");
    vitest(["run", ...reporters]);
    console.log("all");
    process.exit(0);
}

/** Every test file under src/. */
function testFiles(dir = join(ROOT, "src")) {
    return readdirSync(dir).flatMap(name => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? testFiles(path) : /\.test\.tsx?$/.test(name) ? [path] : [];
    });
}

// (The files the imports reach from the change, and those that read the disk.)
const reached = JSON.parse(execFileSync("npx", ["vitest", "list", "--filesOnly", "--json", "--changed", base], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }))
    .map(entry => entry.file);
const readers = testFiles().filter(path => /\b(readFileSync|readdirSync)\b/.test(readFileSync(path, "utf8")));
const files = [...new Set([...reached, ...readers])].map(path => relative(ROOT, path)).sort();

console.log("Tests reached by the change (" + changed.length + " files changed): " + reached.length + " test files, and " + readers.length + " that read the disk.");
if (files.length) {
    vitest(["run", ...reporters, ...files]);
} else {
    writeFileSync(REPORT, JSON.stringify({ testResults: [] }));
}
console.log("partial");
