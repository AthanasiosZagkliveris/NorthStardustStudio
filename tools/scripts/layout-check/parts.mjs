/*
    THE PARTS A ROW CHECKS (owner, 2026-12-10: "The idea was to create design system, to do faster the checks"; "Every fix, should be part of the design
    system"): each row of the rule table belongs to the shared parts its measure reads. They are found, not written by hand: the class names the measure (or
    act) looks for, and the files of the app that define (a stylesheet) or draw (a component) those classes. A pull request then runs only the rows of the
    parts its files change (CHECK_CHANGED, run.mjs and walk.mjs), once in each screen group; a change to a file every part shares runs every row; the nightly
    run walks every row at every size.

        node tools/scripts/layout-check/parts.mjs              lists each row's files
        node tools/scripts/layout-check/parts.mjs --changed    lists the rows the branch's changes (against origin/main) run
        node tools/scripts/layout-check/parts.mjs --check      fails where a row cites no document or reads no part (npm run lint:rows)
*/

import { readFileSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { RULES } from "./rules.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** One size in each screen group (AI 9 s4, "Text sizes by screen group": Phone, upright and on its side; Tablet, upright and sideways; Laptop; Monitor). */
export const GROUP_SIZES = ["phone", "sideways", "tablet-upright", "tablet", "laptop", "window-1920x950"];

/** Files every part shares: a change to one of them runs every row. */
export const SHARED = [
    /^src\/styles\/(global|app|colors|colors\.generated|components\.generated|number-cell|title-band|section-band)\.css$/,
    /^src\/styles\/tokens\//,
    /^src\/library\//,
    /^src\/components\/controls\//,
    /^src\/(main|App)\.tsx$/,
    /^tools\/scripts\/layout-check\/(walk|run|rules|measures|acts|parts)\.mjs$/,
    /^package(-lock)?\.json$/,
    /^vite\.config\.ts$/,
    /^index\.html$/,
];

/** Files no row reads: a change to them alone runs no layout row. */
const NOT_DRAWN = [/^docs\//, /\.md$/, /\.test\.tsx?$/, /\.snap$/, /^\.github\//, /^tools\/(?!scripts\/layout-check\/)/, /^src-tauri\//, /^functions\//, /^public\/(?!.*\.css$)/];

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

/** The files the branch changes, against main. */
export function changedFiles(base = process.env.CHECK_BASE ?? "origin/main") {
    return execSync("git diff --name-only " + base + "...HEAD", { cwd: ROOT, encoding: "utf8" }).split("\n").map(line => line.trim()).filter(Boolean);
}

/** The rows a set of changed files runs: every row where a shared file changed; else the rows whose parts changed; none for documents and tests alone. */
export function rowsForChanges(files) {
    const drawn = files.filter(file => !NOT_DRAWN.some(pattern => pattern.test(file)));
    if (drawn.some(file => SHARED.some(pattern => pattern.test(file)))) {
        return { all: true, rows: RULES, drawn };
    }
    // (A row whose measure reads every control of a kind, whatever part draws it (`parts: "shared"`), runs on any change the app draws.)
    const rows = RULES.filter(row => row.parts === "shared" ? drawn.length > 0 : !row.by || typeof row.by !== "string" && filesOf(row.by).some(file => drawn.includes(file)));
    return { all: false, rows, drawn };
}

/** Rows that cite no document, or whose measure reads no part of the app. */
export function unowned() {
    const out = [];
    for (const row of RULES) {
        if (!row.by) {
            out.push(row.id + ": its measure is not exported (rules.mjs names a function measures.mjs or acts.mjs does not export)");
            continue;
        }
        if (!/\b(AI \d+ s\d+|Library \d+|Interface \d+|Questions \d+|Records \d+|Research \d+|docs\/)/.test(row.doc)) {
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
    } else if (process.argv.includes("--changed")) {
        const files = changedFiles();
        const { all, rows, drawn } = rowsForChanges(files);
        console.log(files.length + " files changed, " + drawn.length + " drawn; " + (all ? "a shared file: every row" : rows.length + " rows") + ": " + rows.map(row => row.id).join(" "));
    } else {
        for (const row of RULES) {
            console.log(row.id + ": " + (typeof row.by === "string" ? "(desktop act)" : filesOf(row.by).join(", ")));
        }
    }
}
