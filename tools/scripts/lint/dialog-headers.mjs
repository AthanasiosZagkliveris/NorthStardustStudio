/**
 * THE DIALOG-HEADER LINT (owner, 2026-12-11: "As I have said, any update should be part of the design system. I can see that, there are dialogue cards, that do
 * not follow it"; Design 2 s8, "The dialog header"): every dialog's header -- its title band, the path of the dialogs and views it was opened from, its Back -- is
 * drawn by the one shared part, `DialogHeading` (src/components/interview/tiles/DialogLevels.tsx), which reads the path from `DialogPathContext`. A component
 * that draws a title band of its own (`data-part="dialog-title"`), or the header's pieces (`dialog-heading*` classes), outside that part fails here. The walk
 * row "dialog-header-shared" checks the same in what the app draws.
 *
 *   npm run lint:dialogs
 *
 * No baseline: the shared part is the only place.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const SRC = fileURLToPath(new URL("../../../src/", import.meta.url));
const OWNER = path.join("components", "interview", "tiles", "DialogLevels.tsx");

/** Bands named "dialog-title" that are not a dialog's header, each with its reason. */
const NOT_A_HEADER = {
    // (The Inventory's and the Completed report's bar: their count and view controls, laid on the title band's look; it holds no title and no path.)
    [path.join("components", "interview", "tiles", "ReportFrame.tsx")]: "the report's bar (its count and view controls, no title)"
};

function listCode(dir) {
    return readdirSync(dir).flatMap(name => {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
            return listCode(full);
        }
        return /\.(tsx|ts)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
    });
}

/** The code of a file without its comments (their words name the classes too). */
function code(text) {
    return text
        .replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, " "))
        .replace(/(^|[^:"'`])\/\/[^\n]*/g, (match, before) => before + " ".repeat(match.length - before.length));
}

const BAND = /data-part=(?:"|\{\s*"|\{\s*`)[^"`]*\bdialog-title\b/g;
const PIECES = /["'` ]dialog-heading(?:-[a-z-]+)?\b/g;

const findings = [];
for (const file of listCode(SRC)) {
    const where = path.relative(SRC, file);
    if (where === OWNER) {
        continue;
    }
    const text = code(readFileSync(file, "utf8"));
    const lineOf = at => text.slice(0, at).split("\n").length;
    for (const match of text.matchAll(BAND)) {
        if (!NOT_A_HEADER[where]) {
            findings.push(where + ":" + lineOf(match.index) + "  draws a dialog's title band of its own: draw it with DialogHeading (band)");
        }
    }
    for (const match of text.matchAll(PIECES)) {
        findings.push(where + ":" + lineOf(match.index) + "  draws a piece of the dialog header (" + match[0].trim().replace(/^["'`]/, "") + "): only DialogHeading draws them");
    }
}

if (findings.length) {
    console.error(findings.join("\n"));
    console.error(findings.length + " dialog header(s) not drawn by the shared part (Design 2 s8, \"The dialog header\").");
    process.exit(1);
}
console.log("lint:dialogs: every dialog header is drawn by DialogHeading.");
