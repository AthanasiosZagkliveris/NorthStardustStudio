/**
 * THE FILL-OFF LINT (owner, 2026-12-12: "Why do I get a password for Bitwarden on these kind of cells?"; Design 2 s6, "Cells are not login fields"): every cell one
 * types an answer into carries FILL_OFF (src/components/controls/fillOff.ts), so no password manager offers to fill it. An <input> or <textarea> drawn in src
 * without `{...FILL_OFF}` fails here, but for the boxes one does not type into (a tick, a choice, a slider, a file). `QuietInput` adds FILL_OFF itself.
 *
 *   npm run lint:fill
 *
 * No baseline: every typed cell takes it.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const SRC = fileURLToPath(new URL("../../../src/", import.meta.url));
const NOT_TYPED = /\btype=["'{]+(checkbox|radio|range|file|button|submit|reset|hidden|color|image)\b/;

function listCode(dir) {
    return readdirSync(dir).flatMap(name => {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
            return listCode(full);
        }
        return name.endsWith(".tsx") && !/\.test\.tsx$/.test(name) ? [full] : [];
    });
}

/** The opening tag that starts at `from` (braces counted, so an arrow inside a handler does not end it). */
function openingTag(text, from) {
    let depth = 0;
    for (let at = from; at < text.length; at += 1) {
        const char = text[at];
        if (char === "{") depth += 1;
        else if (char === "}") depth -= 1;
        else if (char === ">" && depth === 0) return text.slice(from, at + 1);
    }
    return text.slice(from);
}

const findings = [];
for (const file of listCode(SRC)) {
    // (Comments blanked, their lines kept, so a <textarea> named in a comment is not a cell.)
    const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, found => found.replace(/[^\n]/g, " "));
    for (const match of text.matchAll(/<(input|textarea)(?=[\s/>])/g)) {
        const tag = openingTag(text, match.index);
        if (NOT_TYPED.test(tag) || tag.includes("FILL_OFF")) {
            continue;
        }
        // (QuietInput's own <input>, which adds FILL_OFF to every typed box it draws.)
        if (/useQuietInput\.tsx$/.test(file)) {
            continue;
        }
        const line = text.slice(0, match.index).split("\n").length;
        findings.push(path.relative(SRC, file) + ":" + line + "  <" + match[1] + "> without {...FILL_OFF}");
    }
}
const quiet = readFileSync(path.join(SRC, "components", "controls", "useQuietInput.tsx"), "utf8");
if (!quiet.includes("{...FILL_OFF}")) {
    findings.push("components/controls/useQuietInput.tsx  QuietInput no longer adds FILL_OFF to a typed box");
}

if (findings.length > 0) {
    console.error("Cells a password manager could take for a login field (Design 2 s6, \"Cells are not login fields\"):\n" + findings.join("\n"));
    process.exit(1);
}
console.log("lint:fill: every typed cell carries FILL_OFF.");
