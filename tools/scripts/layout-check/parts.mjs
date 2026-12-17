/*
    THE PARTS A ROW CHECKS (owner, 2026-12-10: "The idea was to create design system, to do faster the checks"; "Every fix, should be part of the design
    system"): each row of the rule table belongs to the shared parts its measure reads. They are found, not written by hand: the class names the measure (or
    act) looks for, and the files of the app that define (a stylesheet) or draw (a component) those classes. A pull request then runs only the rows of the
    parts its files change (CHECK_CHANGED, run.mjs and walk.mjs), once in each screen group; a change to a file every part shares runs every row; the nightly
    run walks every row at every size.

        node tools/scripts/layout-check/parts.mjs              lists each row's files
        node tools/scripts/layout-check/parts.mjs --changed    lists the rows the branch's changes (against origin/main) run
        node tools/scripts/layout-check/parts.mjs --both SHA   after main was taken in on the green head SHA: "redraw" or "reuse" (screens.yml)
        node tools/scripts/layout-check/parts.mjs --check      fails where a row cites no document or reads no part (npm run lint:rows)
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { RULES } from "./rules.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** One size in each screen group (Design 2 s4, "Text sizes by screen group": Phone, upright and on its side; Tablet, upright and sideways; Laptop; Monitor). */
export const GROUP_SIZES = ["phone", "sideways", "tablet-upright", "tablet", "laptop", "window-1920x950"];

/** Files every part shares: a change to one of them runs every row. */
export const SHARED = [
    /^src\/styles\/(global|app|colors|colors\.generated|components\.generated|number-cell|title-band|section-band)\.css$/,
    /^src\/styles\/tokens\//,
    /^src\/library\//,
    /^src\/components\/controls\//,
    /^src\/(main|App)\.tsx$/,
    /^tools\/scripts\/layout-check\/(walk|run|parts)\.mjs$/,
    /^package(-lock)?\.json$/,
    /^vite\.config\.ts$/,
    /^index\.html$/,
    // WHAT EVERY PAGE DRAWS (2026-12-17, PRs 609 and 611: both changed only the examples and the engine, ran 6 and 43 rows, and left main red; owner:
    // "is there any way to avoid this faults?"): the examples the walk seeds, the app's data, the Systems' own content (their Answer, Questions and Help
    // files) and the framework that turns answers into cards. They name no class, so no row can be found from them, yet they change which cards, fields
    // and lines every page shows: every row.
    /^src\/data\//,
    /^src\/assets\/(system-(answers|questions|help)\/)?[^/]+\.md$/,
    /^src\/framework\//,
];

/** The checks' own files, read row by row: an edit to a row or to a measure or act reaches only the rows that use it (checkEdits). */
const CHECK_FILES = /^tools\/scripts\/layout-check\/(rules|measures|acts)\.mjs$/;

/** Files no row reads: a change to them alone runs no layout row. */
const NOT_DRAWN = [/^docs\//, /^(?!src\/assets\/).*\.md$/, /\.test\.tsx?$/, /^src\/framework\/.*\.json$/, /\.snap$/, /^\.github\//, /^tools\/(?!scripts\/layout-check\/)/, /^src-tauri\//, /^functions\//, /^public\/(?!.*\.css$)/];

const walkFiles = (dir, out = []) => {
    for (const name of readdirSync(dir)) {
        const path = dir + "/" + name;
        if (statSync(path).isDirectory()) walkFiles(path, out);
        else if (/\.(css|tsx|ts)$/.test(name) && !/\.test\./.test(name)) out.push(path);
    }
    return out;
};

let sources = null;
const appSources = () => sources ??= walkFiles(ROOT + "src").map(path => ({ file: path.slice(ROOT.length), text: readFileSync(path, "utf8") }));

/** The checks' own functions, by name, from the measure and act modules' text (so a measure's helpers count as the measure). */
const CHECK_SOURCE = ["measures.mjs", "acts.mjs"].map(name => readFileSync(new URL("./" + name, import.meta.url), "utf8")).join("\n");
const bodyOf = name => {
    const start = CHECK_SOURCE.search(new RegExp("\\n(?:export )?(?:async )?function " + name + "\\("));
    if (start < 0) return "";
    const rest = CHECK_SOURCE.slice(start + 1);
    const end = rest.slice(1).search(/\n(?:export )?(?:async )?function |\n(?:export )?const [A-Z_]+ = /);
    return end < 0 ? rest : rest.slice(0, end + 1);
};
const FUNCTIONS = new Set([...CHECK_SOURCE.matchAll(/\n(?:export )?(?:async )?function (\w+)\(/g)].map(match => match[1]));
/** A measure's text with the text of every function of the checks it calls, three calls deep. */
const textOf = by => {
    const seen = new Set([by.name]);
    let text = String(by);
    let next = [text];
    for (let depth = 0; depth < 3; depth += 1) {
        const found = [];
        for (const piece of next) {
            for (const [, name] of piece.matchAll(/\b([a-zA-Z]\w+)\b/g)) {
                if (seen.has(name) || !FUNCTIONS.has(name)) continue;
                seen.add(name);
                const body = bodyOf(name);
                if (body) found.push(body);
            }
            for (const [, name] of piece.matchAll(/\b([A-Z][A-Z_]{3,})\b/g)) {
                if (seen.has(name)) continue;
                seen.add(name);
                const match = new RegExp("\\n(?:export )?const " + name + " = ([^\\n]+)").exec(CHECK_SOURCE);
                if (match) found.push(match[1]);
            }
        }
        text += "\n" + found.join("\n");
        next = found;
    }
    return text;
};

/** The class names a measure or act looks for: every ".name" in its source's strings, its helpers' too. */
export function classesOf(by) {
    const text = textOf(by);
    const names = new Set();
    for (const match of text.matchAll(/\.([a-z][a-z0-9]*(?:-[a-z0-9]+)+|[a-z]{4,})\b(?![(\w-])/g)) {
        names.add(match[1]);
    }
    return [...names].filter(name => !/^(length|style|text|width|height|left|right|push|some|every|find|filter|slice|trim|matches|closest|join|split|includes|catch|then|parent|value|from|test|replace|round|abs|max|min|floor|ceil|bottom|top|size|name|rule|detail|sizes|evaluate|locator|first|count|click|hover|keyboard|mouse|press|textContent|innerText|children|entries|keys|values|forEach|reduce|concat|startsWith|endsWith|getAttribute|dataset|classList|contains|indexOf|map|flat|sort|reverse|shift|unshift|pop|fontSize|fontWeight|letterSpacing|textTransform|toFixed|has|get|set|add|delete|clear|apply|call|bind)$/.test(name));
}

const memo = new Map();
/** The app's files that define or draw a measure's classes. */
export function filesOf(by) {
    if (memo.has(by)) return memo.get(by);
    const classes = classesOf(by);
    const files = new Set();
    for (const { file, text } of appSources()) {
        for (const name of classes) {
            // (A one-word class is looked for in the stylesheets only: in a component, "document" or "label" is a word, not a class.)
            const pattern = file.endsWith(".css") ? new RegExp("\\." + name + "(?![\\w-])") : name.includes("-") ? new RegExp("[\"'` ]" + name + "(?![\\w-])") : null;
            if (pattern?.test(text)) {
                files.add(file);
                break;
            }
        }
    }
    const list = [...files].sort();
    memo.set(by, list);
    return list;
}

const lines = command => execSync(command, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n").map(line => line.trim()).filter(Boolean);

/** The files the branch changes, against main. */
export function changedFiles(base = process.env.CHECK_BASE ?? "origin/main") {
    return lines("git diff --name-only " + base + "...HEAD");
}

/** The branch's own change as two commits, from and to (the fork from main, the branch's head), for checkEdits. */
const branchRange = (base = process.env.CHECK_BASE ?? "origin/main", head = process.env.CHECK_PR_HEAD || "HEAD") => ({ from: lines("git merge-base " + base + " " + head)[0], to: head });

/**
    WHAT AN EDIT TO THE CHECKS REACHES (owner, 2026-12-12: "do also online research regarding other smart and efficient ways to optimise and speed up the
    checks"): nearly every fix adds its row to rules.mjs and its measure to measures.mjs, so reading those files as shared ran every row on nearly every pull
    request. Read row by row instead: a changed row line of RULES, and every changed function or constant of measures.mjs and acts.mjs, then the rows whose
    measure (with its helpers, textOf) names one. A change outside those (an import, the sizes, a constant of the table) is everything: null.
*/
function checkEdits(ranges) {
    const ids = new Set();
    const names = new Set();
    for (const { from, to } of ranges) {
        for (const file of lines("git diff --name-only " + from + " " + to).filter(file => CHECK_FILES.test(file))) {
            const text = (() => { try { return execSync("git show " + to + ":" + file, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n"); } catch { return null; } })();
            if (!text) continue;
            const changed = [];
            for (const line of execSync("git diff -U0 " + from + " " + to + " -- " + file, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n")) {
                const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line);
                if (!hunk) continue;
                const start = Number(hunk[1]);
                const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
                // (Lines only taken away: the line after them is where they were.)
                for (let n = start; n < start + Math.max(count, 1); n += 1) changed.push(n);
            }
            if (file.endsWith("rules.mjs")) {
                const first = text.findIndex(line => line.startsWith("export const RULES = ["));
                const last = text.findIndex((line, index) => index > first && line.startsWith("];"));
                const covered = text.findIndex(line => line.startsWith("export const COVERED = {"));
                for (const n of changed) {
                    const line = text[n - 1] ?? "";
                    const id = /^ {4}\{ id: "([^"]+)"/.exec(line);
                    if (n - 1 > first && n - 1 < last && (id || /^\s*(\/\/.*)?$/.test(line))) {
                        if (id) ids.add(id[1]);
                    } else if (!(covered >= 0 && n - 1 >= covered) && !/^\s*(\/\/.*|\*.*|\/\*.*)?$/.test(line)) {
                        if (process.env.PARTS_DEBUG) console.error("everything: " + file + ":" + n + " " + line);
                        return null;
                    }
                }
            } else {
                const starts = text.map((line, index) => [index, /^(?:export )?(?:async )?(?:function|const|let) (\w+)/.exec(line)?.[1]]).filter(([, name]) => name);
                for (const n of changed) {
                    const owner = starts.filter(([index]) => index <= n - 1).pop();
                    if (!owner) {
                        // (Comments, and the import lines: a name taken in is used by a function that changed with it.)
                        if (/^\s*(\/\/.*|\*.*|\/\*.*)?$|^import /.test(text[n - 1] ?? "")) continue;
                        if (process.env.PARTS_DEBUG) console.error("everything: " + file + ":" + n + " " + text[n - 1]);
                        return null;
                    }
                    names.add(owner[1]);
                }
            }
        }
    }
    const word = name => new RegExp("\\b" + name + "\\b");
    return RULES.filter(row => ids.has(row.id) || (row.by && typeof row.by !== "string" && [...names].some(name => row.by.name === name || word(name).test(textOf(row.by)))));
}

/**
    The rows a set of changed files runs: every row where a shared file changed; else the rows whose parts changed, and the rows an edit to the checks
    reaches (`ranges`: the commits the files changed between; without them an edit to the checks runs every row); none for documents and tests alone.
*/
export function rowsForChanges(files, ranges = null) {
    const drawn = files.filter(file => !NOT_DRAWN.some(pattern => pattern.test(file)));
    const edited = drawn.some(file => CHECK_FILES.test(file)) ? (ranges ? checkEdits(ranges) : null) : [];
    if (edited === null || drawn.some(file => SHARED.some(pattern => pattern.test(file)))) {
        return { all: true, rows: RULES, drawn };
    }
    // (A row whose measure reads every control of a kind, whatever part draws it (`parts: "shared"`), runs on any change the app draws.)
    const app = drawn.filter(file => !CHECK_FILES.test(file));
    const rows = RULES.filter(row => edited.includes(row) || (row.parts === "shared" ? app.length > 0 : !row.by || typeof row.by !== "string" && filesOf(row.by).some(file => app.includes(file))));
    return { all: false, rows, drawn };
}

/**
    AFTER MAIN WAS TAKEN IN (owner, 2026-12-12: "Does the check understand if the change in the main effect the other tasks, or it requires all the open
    requests to rerun blindly?"): a pull request green on its last head re-checks only what both its own change and main's new commits reach. `since` is the
    green head; main's side is everything main gained since that head left it, with whatever the merge itself changed (a conflict resolved), so it is never
    smaller than what came in. The rows: those both sides run (a shared file on one side gives the other side's rows). The screens are drawn again where
    the rows meet, or both sides change the same drawn file, or one side changes a file every part shares while the other draws anything.
*/
function mainSince(since, head = process.env.CHECK_PR_HEAD || "HEAD^2", main = process.env.CHECK_BASE || "HEAD^1") {
    const fork = lines("git merge-base " + since + " " + main)[0];
    const files = [...new Set([...lines("git diff --name-only " + fork + " " + main), ...lines("git diff --name-only " + since + " " + head)])].sort();
    return { files, ranges: [{ from: fork, to: main }, { from: since, to: head }] };
}

function bothSides(prFiles, mainSide, prRanges = [branchRange()]) {
    const pr = rowsForChanges(prFiles, prRanges);
    const main = rowsForChanges(mainSide.files, mainSide.ranges);
    const ids = new Set(main.rows.map(row => row.id));
    const rows = pr.drawn.length && main.drawn.length ? pr.rows.filter(row => ids.has(row.id)) : [];
    const sameFiles = pr.drawn.filter(file => main.drawn.includes(file) && !CHECK_FILES.test(file));
    const shared = side => side.drawn.some(file => SHARED.some(pattern => pattern.test(file)));
    const app = side => side.drawn.some(file => !CHECK_FILES.test(file));
    // (The rows that read every control of a kind (`parts: "shared"`) meet on any two drawn changes: for the screens, only the rows of a part count.)
    const redraw = rows.some(row => row.parts !== "shared") || sameFiles.length > 0 || (shared(pr) && app(main)) || (shared(main) && app(pr));
    return { all: false, rows, drawn: redraw ? pr.drawn : [], sameFiles, redraw };
}

/**
    ON MAIN, AFTER A MERGE (2026-12-17; the branch rule no longer asks a pull request to be up to date, owner 2026-12-16): the merged change (HEAD^1..HEAD)
    was checked on its own, not with main's commits it never took in (CHECK_AFTER_MERGE: where it left main). Those two together are checked once, on main:
    the rows both reach, as after main moves. None where it had every commit of main.
*/
function afterMerge(fork) {
    const before = lines("git rev-parse HEAD^1")[0];
    const mainSide = { files: lines("git diff --name-only " + fork + " " + before), ranges: [{ from: fork, to: before }] };
    return { after: fork, ...bothSides(lines("git diff --name-only " + before + " HEAD"), mainSide, [{ from: before, to: "HEAD" }]) };
}

/**
    The rows this run checks: the branch's own (CHECK_CHANGED), or, after main was taken in on a green head (CHECK_SINCE_GREEN), those both sides reach, or,
    on main after a merge (CHECK_AFTER_MERGE), those the merged change and main's commits it never saw both reach.
*/
export function rowsForRun() {
    if (process.env.CHECK_AFTER_MERGE) return afterMerge(process.env.CHECK_AFTER_MERGE);
    const files = changedFiles();
    const since = process.env.CHECK_SINCE_GREEN;
    return since ? { since, ...bothSides(files, mainSince(since)) } : rowsForChanges(files, [branchRange()]);
}

/** Rows that cite no document, or whose measure reads no part of the app. */
export function unowned() {
    const out = [];
    for (const row of RULES) {
        if (!row.by) {
            out.push(row.id + ": its measure is not exported (rules.mjs names a function measures.mjs or acts.mjs does not export)");
            continue;
        }
        if (!/\b(AI \d+ s\d+|Design \d+|Library \d+|Interface \d+|Questions \d+|Records \d+|Research \d+|docs\/)/.test(row.doc)) {
            out.push(row.id + ": its doc cites no document section");
        }
        if (typeof row.by !== "string" && row.parts !== "shared" && !filesOf(row.by).length) {
            out.push(row.id + ": its measure reads no part of the app (no class it looks for is defined or drawn in src/)");
        }
    }
    return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    if (process.argv.includes("--check")) {
        const problems = unowned();
        problems.forEach(problem => console.error(problem));
        console.log(problems.length ? problems.length + " rows not owned by a document and a part." : "Every row cites its document and reads its parts (" + RULES.length + " rows).");
        process.exit(problems.length ? 1 : 0);
    } else if (process.argv.includes("--both")) {
        // (node parts.mjs --both <green head>: "redraw" or "reuse", for the screen comparison; screens.yml.)
        const since = process.argv[process.argv.indexOf("--both") + 1];
        const result = bothSides(changedFiles(), mainSince(since));
        console.error("Since " + since + ": " + result.rows.length + " rows and " + result.sameFiles.length + " drawn files on both sides.");
        console.log(result.redraw ? "redraw" : "reuse");
    } else if (process.argv.includes("--changed")) {
        const files = changedFiles();
        const { all, rows, drawn } = rowsForChanges(files, [branchRange()]);
        console.log(files.length + " files changed, " + drawn.length + " drawn; " + (all ? "a shared file: every row" : rows.length + " rows") + ": " + rows.map(row => row.id).join(" "));
    } else {
        for (const row of RULES) {
            console.log(row.id + ": " + (typeof row.by === "string" ? "(desktop act)" : filesOf(row.by).join(", ")));
        }
    }
}
