/**
 * THE FILL-OFF LINT (owner, 2026-12-12: "Why do I get a password for Bitwarden on these kind of cells?"; Design 2 s6, "Cells are not login fields"): every cell one
 * types an answer into carries FILL_OFF (src/components/controls/fillOff.ts), so no password manager offers to fill it. An <input> or <textarea> drawn in src
 * without `{...FILL_OFF}` fails here, but for the boxes one does not type into (a tick, a choice, a slider, a file). `QuietInput` adds FILL_OFF itself.
 *
 *   npm run lint:fill
 *
 * It also fails a typed cell whose written id, name, class, placeholder, title or accessible name holds a login word (username, login, email, password ...),
 * which a password manager reads as a login field whatever opt-out the cell carries.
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
// (NO LOGIN WORD IN A TYPED CELL'S NAMES (owner, 2026-12-14: Bitwarden's icon still in the Landing's name box, `id="user-name-input"`): a password manager reads a
// box's id, name, class, placeholder, title and accessible name, joined without hyphens, underscores or spaces, and takes a box holding a login word for a login
// field whatever opt-out it carries (Bitwarden honours data-bwignore only where its user switches that on). Every <input>/<textarea> and every shared typed
// part is read for its written words. The Beta pop-up's email box is an email and keeps its words (its walk exception is `data-login-words-allowed`).)
const LOGIN_WORDS = ["username", "userid", "customerid", "loginid", "login", "email", "password", "passwd", "benutzername", "benutzerid"];
const TYPED_PARTS = /<(input|textarea|TextBox|TextField|NumberCell|CardNameInput|DateCellInput|QuietInput)(?=[\s/>])/g;
const NAMED_BY = /\b(id|name|className|placeholder|title|aria-label|ariaLabel)=(?:"([^"]*)"|\{\s*["'`]([^"'`]*)["'`]\s*\})/g;
for (const file of listCode(SRC)) {
    if (/BetaPopups\.tsx$/.test(file)) {
        continue;
    }
    const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, found => found.replace(/[^\n]/g, " "));
    for (const match of text.matchAll(TYPED_PARTS)) {
        const tag = openingTag(text, match.index);
        if (NOT_TYPED.test(tag)) {
            continue;
        }
        for (const named of tag.matchAll(NAMED_BY)) {
            const words = (named[2] ?? named[3] ?? "").toLowerCase().replace(/[\s_-]/g, "");
            const hit = LOGIN_WORDS.find(word => words.includes(word));
            if (hit) {
                const line = text.slice(0, match.index).split("\n").length;
                findings.push(path.relative(SRC, file) + ":" + line + "  <" + match[1] + "> " + named[1] + " holds the login word \"" + hit + "\"");
            }
        }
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
