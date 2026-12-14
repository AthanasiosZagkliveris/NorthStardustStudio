/**
 * THE READING LINT (owner, 2026-12-14: "Is this the best way to present it for people with dyslexia?", "Already I have a rule regarding accessibility. I thought
 * you had checked it already across the whole app."; Design 2 s16, "Reading for everyone"): what the app draws is read by people with dyslexia, low numeracy
 * or low vision. This lint fails what can be found in the code:
 *
 *   - a slant: `font-style: italic` or `oblique` in a stylesheet, or `fontStyle: "italic"` in a component (an emphasis is bold; global.css sets the elements
 *     a browser slants by default upright);
 *
 *   npm run lint:reading
 *
 * The Design library's catalogue (src/library) draws Design 7's text samples as they are listed, one of them slanted; it is a catalogue of assets, not a
 * screen of the app, and is left out. No baseline.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const SRC = fileURLToPath(new URL("../../../src/", import.meta.url));
const CATALOGUE = path.join(SRC, "library") + path.sep;

function listFiles(dir) {
    return readdirSync(dir).flatMap(name => {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
            return full + path.sep === CATALOGUE ? [] : listFiles(full);
        }
        return /\.(css|tsx|ts)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
    });
}

/** The file's text with its comments blanked (their lines kept), so a rule named in a comment is not a finding. */
function codeOf(file) {
    const text = readFileSync(file, "utf8");
    const blank = found => found.replace(/[^\n]/g, " ");
    return file.endsWith(".css")
        ? text.replace(/\/\*[\s\S]*?\*\//g, blank)
        : text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, blank);
}

const SLANT = [
    { test: /font-style\s*:\s*(italic|oblique)/g, say: "a slanted text (font-style)" },
    { test: /fontStyle\s*:\s*["'`](italic|oblique)/g, say: "a slanted text (fontStyle)" }
];

const findings = [];
for (const file of listFiles(SRC)) {
    const code = codeOf(file);
    for (const { test, say } of SLANT) {
        for (const match of code.matchAll(test)) {
            const line = code.slice(0, match.index).split("\n").length;
            findings.push(path.relative(SRC, file) + ":" + line + "  " + say + ": Design 2 s16, \"Reading for everyone\" (no italics)");
        }
    }
}

if (findings.length > 0) {
    console.error("lint:reading: " + findings.length + " finding(s)\n" + findings.join("\n"));
    process.exit(1);
}
console.log("lint:reading: no slanted text in the app.");
