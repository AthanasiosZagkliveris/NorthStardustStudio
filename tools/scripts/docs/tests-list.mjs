/*
    EVERY TEST, WRITTEN FROM THE TESTS THEMSELVES (the tests review, 2026-12-11: the list was written by hand, so its counts drifted from the tests and
    every new test file meant editing it by hand). Collects every test with `vitest list` (no test runs) and writes the part of the tests guide from
    "## Every test, in detail" to its end: the count of each group and folder, then each file's tests under the describe blocks they stand in, in the
    words the tests use. The guide's first part, above that heading, is written by hand.

        npm run docs:tests          writes it (about a minute: Vitest collects every file)
        npm run docs:tests:check    fails where the guide is not what it would write (npm run verify and CI)
        node tools/scripts/docs/tests-list.mjs --from list.json [--check]   from a list already collected (npx vitest list --json=list.json), or from
                                                                            a run's report (npx vitest run --reporter=json --outputFile.json=list.json; CI)
*/

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const GUIDE = join(ROOT, "docs/10-testing/01-app-tests-guide.md");
const START = "## Every test, in detail";

/** The six groups, by the folder a test file stands in: the first whose test answers. Their headings are the guide's anchors. */
export const GROUPS = [
    { name: "Screens", test: path => path.startsWith("src/components/"), about: "Each test draws a part of a screen (a card, an editor, a field, a tile, a rail, the Menu or the Notes) in a test browser, then presses, types and reads it as a person would." },
    { name: "Business rules", test: path => path.startsWith("src/framework/engine/"), about: "Each test runs the app's logic without drawing anything: the questions and choices, the money, the legal and channel rules, the documents." },
    { name: "Saved data and examples", test: path => /^src\/(services|data|hooks)\//.test(path), about: "Saving and loading an Organisation, bringing old answers up to date, the two example businesses, the glossary places and the shared hooks." },
    { name: "Whole pages", test: path => path.startsWith("src/pages/"), about: "Each page opened as a whole; the example pages are compared with a saved snapshot, so an unplanned change to any page shows up." },
    { name: "Design system and docs", test: path => /^src\/(library|styles|docs|test)\//.test(path), about: "The look stays on the tokens, the design library agrees with the app, the documents name only what exists, and the house rules." },
    { name: "Content files", test: path => path.startsWith("src/framework/"), about: "The Systems' Markdown: every link reaches a real page and column, every shared field is registered, and each System's three files agree." }
];

/** Every test vitest collects: [{ file, titles }], `titles` its describe blocks then its own name. */
function collect(from) {
    let list;
    if (from) {
        list = JSON.parse(readFileSync(from, "utf8"));
        // (Or the report of the run itself (vitest run --reporter=json): CI writes it beside the unit tests, so the tests are not collected twice; the same
        // tests, the same words; owner, 2026-12-12, "other smart and efficient ways to optimise and speed up the checks".)
        if (list.testResults) {
            // (A test skipped on purpose (skipIf, a writer run by hand) is not in `vitest list`: left out here too.)
            list = list.testResults.flatMap(file => file.assertionResults.filter(test => !["skipped", "pending", "todo"].includes(test.status)).map(test => ({ file: file.name, name: [...test.ancestorTitles, test.title].join(" > ") })));
        }
    } else {
        const dir = mkdtempSync(join(tmpdir(), "tests-list-"));
        try {
            const out = join(dir, "list.json");
            execFileSync(process.platform === "win32" ? "npx.cmd" : "npx", ["vitest", "list", "--json=" + out], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"], shell: process.platform === "win32" });
            list = JSON.parse(readFileSync(out, "utf8"));
        } finally {
            rmSync(dir, { recursive: true, force: true });
        }
    }
    // (No test's own words hold " > ", the separator vitest puts between a describe block and what is in it.)
    return list.map(entry => ({ file: entry.file.replace(/\\/g, "/").slice(entry.file.replace(/\\/g, "/").indexOf("/src/") + 1), titles: entry.name.split(" > ") }));
}

const count = n => n.toLocaleString("en-GB");
const plural = (n, word) => count(n) + " " + word + (n === 1 ? "" : "s");

/** The generated part of the guide. */
export function write(tests) {
    // (Files in name order, as on a disk; the tests of a file in the order they are written.)
    const byFile = new Map();
    for (const test of tests) {
        if (!byFile.has(test.file)) {
            byFile.set(test.file, []);
        }
        byFile.get(test.file).push(test.titles);
    }
    const files = [...byFile.keys()].sort((a, b) => a.localeCompare(b, "en"));
    const groupOf = file => GROUPS.find(group => group.test(file)) ?? null;
    const lost = files.filter(file => !groupOf(file));
    if (lost.length) {
        throw new Error("A test file in no group (add its folder to GROUPS in tools/scripts/docs/tests-list.mjs): " + lost.join(", "));
    }
    const out = [START, ""];
    out.push("Written by `npm run docs:tests` from the tests themselves (`vitest list`); do not edit it by hand. Each test is listed in its own words under the describe blocks it stands in; `npm run docs:tests:check` (in `npm run verify` and CI) fails when a test is added, renamed or removed without this list.", "");
    out.push("**" + plural(tests.length, "test") + " in " + plural(files.length, "file") + ".**", "");
    out.push("| Group | Tests | Files |", "| --- | --- | --- |");
    for (const group of GROUPS) {
        const own = files.filter(file => groupOf(file) === group);
        out.push("| [" + group.name + "](#" + group.name.toLowerCase().replace(/ /g, "-") + "-every-test) | " + count(own.reduce((sum, file) => sum + byFile.get(file).length, 0)) + " | " + count(own.length) + " |");
    }
    out.push("");
    for (const group of GROUPS) {
        const own = files.filter(file => groupOf(file) === group);
        const n = own.reduce((sum, file) => sum + byFile.get(file).length, 0);
        out.push("## " + group.name + ": every test", "", plural(own.length, "file") + ", " + plural(n, "test") + ". " + group.about, "");
        const folders = [...new Set(own.map(file => file.slice(0, file.lastIndexOf("/") + 1)))];
        for (const folder of folders) {
            const inFolder = own.filter(file => file.slice(0, file.lastIndexOf("/") + 1) === folder);
            out.push("### " + folder + " (" + plural(inFolder.length, "file") + ", " + plural(inFolder.reduce((sum, file) => sum + byFile.get(file).length, 0), "test") + ")", "");
            for (const file of inFolder) {
                const own = byFile.get(file);
                out.push("#### " + file.slice(folder.length) + " (" + count(own.length) + ")", "");
                // (Each describe block once, with the number of tests under it, then what is in it, a level deeper.)
                let open = [];
                for (const titles of own) {
                    const blocks = titles.slice(0, -1);
                    let same = 0;
                    while (same < open.length && same < blocks.length && open[same] === blocks[same]) {
                        same++;
                    }
                    for (let depth = same; depth < blocks.length; depth++) {
                        const under = own.filter(other => blocks.slice(0, depth + 1).every((title, at) => other[at] === title) && other.length > depth + 1).length;
                        out.push("  ".repeat(depth) + "- **" + blocks[depth].trim() + "** (" + count(under) + ")");
                    }
                    open = blocks;
                    out.push("  ".repeat(blocks.length) + "- " + titles[titles.length - 1].trim());
                }
                out.push("");
            }
        }
    }
    return out.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const fromAt = process.argv.indexOf("--from");
    const generated = write(collect(fromAt > 0 ? process.argv[fromAt + 1] : null));
    const guide = readFileSync(GUIDE, "utf8").replace(/\r\n/g, "\n");
    const at = guide.indexOf("\n" + START + "\n");
    if (at < 0) {
        throw new Error("The guide has no \"" + START + "\" heading.");
    }
    const next = guide.slice(0, at + 1) + generated;
    if (process.argv.includes("--check")) {
        if (next !== guide) {
            console.error("docs/10-testing/01-app-tests-guide.md: its list of every test is not the tests' own: run npm run docs:tests and commit the guide.");
            process.exit(1);
        }
        console.log("The tests guide lists every test.");
    } else {
        writeFileSync(GUIDE, next);
        console.log("Written: docs/10-testing/01-app-tests-guide.md, every test.");
    }
}
