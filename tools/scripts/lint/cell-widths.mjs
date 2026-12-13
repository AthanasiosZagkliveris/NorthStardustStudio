/**
 * THE CELL-WIDTH LINT (owner, 2026-12-08: "All the cells (input, calender, dropdrow, etc) should have specific sizes according to their use and
 * place. If every cell has its own size, the app would lack of design consistency"): a cell takes its width step from what it holds (Design 7,
 * VAR019 width step; Design 2 s4), drawn by its own stylesheet. A rule in any other stylesheet that sets a cell's width (width, min-width,
 * max-width, flex-basis, inline-size) is a page writing its own size: this lint fails it.
 *
 *   npm run lint:cells             fail on a finding beyond the baseline
 *   node tools/scripts/lint/cell-widths.mjs --all   list every finding
 *   node tools/scripts/lint/cell-widths.mjs --write-baseline   only while the sweep (step 4) moves the places onto the steps; the baseline ends empty
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const STYLES = fileURLToPath(new URL("../../../src/styles/", import.meta.url));
const BASELINE = fileURLToPath(new URL("./cell-widths-baseline.json", import.meta.url));

/** The class of each cell -> the stylesheets that own its width. */
const CELLS = {
    "number-cell": ["number-cell.css"],
    "option-picker": ["option-picker.css", "global.css"],
    "option-picker-trigger": ["option-picker.css"],
    "date-cell-input": ["20-costs-summary-and-date-cell.css"],
    "month-picker": ["20-costs-summary-and-date-cell.css"]
};

/** What sets a width. */
const WIDTH = /^(width|min-width|max-width|flex-basis|inline-size|min-inline-size|max-inline-size)$/;
/** What lets the cell fill its column or its track, or lets it shrink in it (Design 2 s4: "a control that fills its column, its container, or one track of the grid"): not a size of its own. */
const FILL = /^(100%|auto|0|0px|none|min-content|max-content|fit-content|stretch|unset|initial|inherit)(\s*!important)?$/;

function listCss(dir) {
    return readdirSync(dir).flatMap(name => {
        const full = path.join(dir, name);
        return statSync(full).isDirectory() ? listCss(full) : name.endsWith(".css") ? [full] : [];
    });
}

/** The rules of a stylesheet: [{ selector, body, line }], media blocks entered. */
function rules(text) {
    const clean = text.replace(/\/\*[\s\S]*?\*\//g, match => match.replace(/[^\n]/g, " "));
    const found = [];
    let depth = 0;
    let start = 0;
    const stack = [];
    for (let at = 0; at < clean.length; at += 1) {
        const char = clean[at];
        if (char === "{") {
            stack.push({ header: clean.slice(start, at).trim(), from: at + 1 });
            start = at + 1;
            depth += 1;
        } else if (char === "}") {
            const open = stack.pop();
            depth -= 1;
            if (open && !open.header.startsWith("@")) {
                found.push({ selector: open.header, body: clean.slice(open.from, at), line: clean.slice(0, open.from).split("\n").length });
            }
            start = at + 1;
        } else if (char === ";" && depth === 0) {
            start = at + 1;
        }
    }
    return found;
}

/** A selector cut at its top-level `sep` (commas, or the spaces and combinators between compounds), never inside brackets. */
function splitTop(selector, isSep) {
    const parts = [];
    let depth = 0;
    let from = 0;
    for (let at = 0; at < selector.length; at += 1) {
        const char = selector[at];
        if (char === "(" || char === "[") {
            depth += 1;
        } else if (char === ")" || char === "]") {
            depth -= 1;
        } else if (depth === 0 && isSep(char)) {
            parts.push(selector.slice(from, at));
            from = at + 1;
        }
    }
    parts.push(selector.slice(from));
    return parts.map(part => part.trim()).filter(Boolean);
}

/** The classes a part of a selector styles: the last compound's (what the rule is about, not what it stands under), the alternatives of an :is() or :where() in it
 *  counted, a class it only excludes (:not) or asks for inside (:has) not. */
function targets(selectorPart) {
    const last = splitTop(selectorPart, char => /[\s>+~]/.test(char)).pop() ?? "";
    const kept = last.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, "");
    // (An alternative of an :is() or :where() is a selector of its own: what it styles is ITS last compound, not what it stands under.)
    const alternatives = [];
    const own = kept.replace(/:(is|where|matches)\(((?:[^()]|\([^()]*\))*)\)/g, (match, kind, inner) => {
        splitTop(inner, char => char === ",").forEach(alternative => alternatives.push(...targets(alternative)));
        return "";
    });
    return [...[...own.matchAll(/\.([A-Za-z0-9_-]+)/g)].map(match => match[1]), ...alternatives];
}

const findings = [];
for (const file of listCss(STYLES)) {
    const name = path.basename(file);
    const rel = path.relative(STYLES, file).replace(/\\/g, "/");
    for (const rule of rules(readFileSync(file, "utf8").replace(/\r\n/g, "\n"))) {
        const declared = [...rule.body.matchAll(/(?:^|;|\n)\s*([a-z-]+)\s*:\s*([^;]+)/g)]
            .filter(match => WIDTH.test(match[1]) && !FILL.test(match[2].trim()));
        if (declared.length === 0) {
            continue;
        }
        for (const part of splitTop(rule.selector, char => char === ",")) {
            // (A rule that only restates the step its cell's data-size names -- [data-size="xs"] { width: var(--control-xs) } -- is the cell's own step, not a page's size.)
            const size = /\[data-size="(square|xs|code|s)"\]/.exec(part)?.[1];
            // (A picker's place may choose one of the steps, never a size of its own: option-picker.css, "A place sets only its width"; Design 7 VAR019.)
            const picker = /option-picker|month-picker/.test(part);
            const properties = declared
                .filter(match => !(size && new RegExp("^var\\(--control-" + size + "\\b[^)]*\\)(\\s*!important)?$").test(match[2].trim())))
                .filter(match => !(picker && /^(min\(100%,\s*)?var\(--control-(square|xs|code|date|s|m|l)(,\s*\d+px)?\)\)?(\s*!important)?$/.test(match[2].trim())))
                .map(match => match[1]);
            if (properties.length === 0) {
                continue;
            }
            for (const target of targets(part)) {
                const owners = CELLS[target];
                if (owners && !owners.some(owner => name === owner)) {
                    findings.push({ key: rel + " | " + part.trim().replace(/\s+/g, " ") + " | " + [...new Set(properties)].sort().join(","), line: rule.line, cell: target });
                }
            }
        }
    }
}
const unique = [...new Map(findings.map(finding => [finding.key, finding])).values()];

if (process.argv.includes("--write-baseline")) {
    writeFileSync(BASELINE, JSON.stringify(unique.map(finding => finding.key).sort(), null, 2) + "\n");
    console.log("Baseline written: " + unique.length + " page widths.");
    process.exit(0);
}
if (process.argv.includes("--all")) {
    unique.forEach(finding => console.log(finding.cell.padEnd(22) + " " + finding.key + "  (line " + finding.line + ")"));
    console.log(unique.length + " findings.");
    process.exit(0);
}
let known = new Set();
try { known = new Set(JSON.parse(readFileSync(BASELINE, "utf8"))); } catch { /* none */ }
const newer = unique.filter(finding => !known.has(finding.key));
const gone = [...known].filter(key => !unique.some(finding => finding.key === key));
newer.forEach(finding => console.error("A page sets the width of a " + finding.cell + ": " + finding.key + " (line " + finding.line + "). A cell takes its width step from its field (Design 7, VAR019)."));
if (gone.length) {
    console.log(gone.length + " baseline entr" + (gone.length === 1 ? "y is" : "ies are") + " no longer needed: remove " + (gone.length === 1 ? "it" : "them") + " from cell-widths-baseline.json.");
}
console.log(unique.length + " page widths on cells, " + newer.length + " beyond the baseline.");
process.exit(newer.length > 0 || gone.length > 0 ? 1 : 0);
