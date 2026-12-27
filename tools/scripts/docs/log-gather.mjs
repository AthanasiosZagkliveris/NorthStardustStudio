/*
    THE LOG'S ENTRIES, ONE FILE EACH, GATHERED INTO RECORDS 1 (docs/standard.md, section 3, "A change is written in the log"; 2026-12-27).
    Every pull request used to add its row at the top of the log's table, in the same place, so any two open pull requests conflicted there and
    each conflict cost a full round of checks (GitHub does not use git's union merge when it decides whether a pull request conflicts). Now a pull
    request writes its entry as its own file in docs/09-records/log/, named `YYYY-MM-DD-what.md`, holding the one row it would have added
    (`| YYYY-MM-DD | **What changed** ... |`); two pull requests never touch the same file. Each night the nightly run opens the issue "Log
    entries to gather" while entries from an earlier day wait; the thread that fixes the nightly issues runs this script in a pull request of its
    own, which moves them into Records 1, newest on top, word for word, and deletes their files.

        npm run log:gather           moves every entry into Records 1 and deletes its file
        npm run log:check            fails where an entry is not one row dated as its name (in npm run docs:check)
        node tools/scripts/docs/log-gather.mjs --due [--date=YYYY-MM-DD]   exits 3 when an entry from before that day (today) waits (nightly)
*/

import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
export const FOLDER = "docs/09-records/log/";
const LOG = "docs/09-records/01-log.md";
const HEAD = "| Dates | What happened |\n|---|---|\n";
const NAME = /^(\d{4}-\d{2}-\d{2})-[a-z0-9-]+\.md$/;

/** The entries in a folder: their file names, dates and rows; and what is wrong with any of them. */
export function readEntries(folder) {
    const entries = [], problems = [];
    const names = existsSync(folder) ? readdirSync(folder).filter(name => name !== ".gitkeep").sort() : [];
    for (const name of names) {
        const entry = readEntry(name, readFileSync(join(folder, name), "utf8"));
        if (typeof entry === "string") problems.push(entry); else entries.push(entry);
    }
    return { entries, problems };
}

/** One entry from its file name and text, or what is wrong with it. */
export function readEntry(name, text) {
    const date = NAME.exec(name)?.[1];
    const row = text.replace(/\r\n/g, "\n").trim();
    if (!date) return FOLDER + name + ": the name is not YYYY-MM-DD-what.md (small letters, digits and hyphens)";
    if (row.includes("\n") || !row.startsWith("| " + date + " | ") || !row.endsWith(" |")) return FOLDER + name + ": not one row of the log's table dated " + date + " (\"| " + date + " | **What changed** ... |\")";
    return { name, date, row };
}

/** The log with the entries under its table's head: newest day on top, and within a day the order of their names reversed, as rows were added. */
export function gather(log, entries) {
    const at = log.indexOf(HEAD);
    if (at < 0) throw new Error(LOG + " has no \"" + HEAD.trim() + "\" table head.");
    const rows = [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.name.localeCompare(a.name)).map(entry => entry.row + "\n");
    return log.slice(0, at + HEAD.length) + rows.join("") + log.slice(at + HEAD.length);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const { entries, problems } = readEntries(join(ROOT, FOLDER));
    if (problems.length) {
        console.error("The log's entries do not hold:\n" + problems.map(problem => "  " + problem).join("\n"));
        process.exit(1);
    }
    if (process.argv.includes("--check")) {
        console.log("The log's entries waiting to be gathered: " + entries.length + ", each one row dated as its name.");
    } else if (process.argv.includes("--due")) {
        const day = process.argv.find(arg => arg.startsWith("--date="))?.slice(7) ?? new Date().toISOString().slice(0, 10);
        const due = entries.filter(entry => entry.date < day);
        if (!due.length) { console.log("No entry from before " + day + " waits."); process.exit(0); }
        console.log("These log entries, from before " + day + ", wait in `" + FOLDER + "`. Gather them into Records 1 in a pull request of their own: `npm run log:gather`, `npm run docs:check`, and merge once green (docs/standard.md, section 3).\n\n" + due.map(entry => "- `" + entry.name + "`").join("\n"));
        process.exit(3);
    } else {
        writeFileSync(join(ROOT, LOG), gather(readFileSync(join(ROOT, LOG), "utf8").replace(/\r\n/g, "\n"), entries));
        for (const entry of entries) rmSync(join(ROOT, FOLDER, entry.name));
        console.log("Gathered into " + LOG + ": " + entries.length + " entries.");
    }
}
