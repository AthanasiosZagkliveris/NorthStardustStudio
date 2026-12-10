/**
 * Keeps the colour guide (docs/design/interface/13-colours.md) equal to the code.
 *
 *   npm run docs:colours          write the values into the guide
 *   npm run docs:colours:check    write nothing; fail when the guide differs from the code
 *
 * Two things are written, never by hand:
 *   1. In every table whose head is "| Part | Role | Token | Light | Dark | Sepia | Contrast |", the four last cells of each row, from the first token
 *      named in its Token cell: a colour token of src/styles/tokens/tokens.ts (its value in each reading mode), a card-tint family (its saturation and
 *      lightness, completed with the card's hue), or a custom property the stylesheets declare on :root and on the reading modes (its declaration). The
 *      Contrast cell is the token's lowest measured pair in each mode (light / dark / sepia), from the same measurements as the contrast report.
 *   2. Between <!-- colours:tokens --> and <!-- /colours:tokens -->, every colour token, with its group, its three values, how many source files name it
 *      and which section of the guide names it; a token named in no source file is marked "never drawn".
 * Needs Node 22.18 or later (it reads the TypeScript token source as it is).
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, cardTint, ladders, modeSources } from "../../../src/styles/tokens/tokens.ts";
import { resolveMode, measureAll } from "../tokens/build.ts";
import { rootDeclarations } from "./name.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const GUIDE = "docs/design/interface/13-colours.md";
const HEAD = "| Part | Role | Token | Light | Dark | Sepia | Contrast |";

/* ---------- What the code says ---------- */

const values = Object.fromEntries(MODES.map(mode => [mode, resolveMode(mode)]));

const declared = rootDeclarations();

const measured = measureAll();

/** The lowest measured pair of a token in a mode, where it is the ink (or, if never, the ground): "4.83" with the other colour of that pair. */
function lowest(token, mode) {
    const of = role => measured.filter(m => m.mode === mode && (role === "ink" ? m.detail.startsWith(token + " on ") : m.detail.endsWith(" on " + token)));
    const text = of("ground").filter(m => m.kind === "text");
    const rows = of("ink").length ? of("ink") : text.length ? text : of("ground");
    if (!rows.length) return null;
    const worst = rows.reduce((a, b) => (a.ratio <= b.ratio ? a : b));
    const other = worst.detail.startsWith(token + " on ") ? "on " + worst.detail.slice(token.length + 4) : "under " + worst.detail.split(" on ")[0];
    return { ratio: worst.ratio, other, need: worst.min };
}

function valueCell(token, mode) {
    if (cardTint[token]) {
        const own = cardTint[token][mode] ?? cardTint[token].light;
        return "hue " + own[0] + "% " + own[1] + "%";
    }
    const value = values[mode].get(token);
    if (value !== undefined) return value;
    const own = declared.get(token);
    if (own) {
        const text = own[mode] ?? own.light;
        return text === undefined ? "" : (own[mode] === undefined && mode !== "light" ? "as light" : "`" + text + "`");
    }
    return "?";
}

function contrastCell(token, ground) {
    if (ground) {
        const found = MODES.map(mode => measured.filter(m => m.mode === mode && m.detail === token + " on " + ground).reduce((a, b) => (!a || b.ratio < a.ratio ? b : a), null));
        if (found.every(f => !f)) return "not measured on " + ground;
        return found.map(f => (f ? f.ratio.toFixed(2) : "-")).join(" / ") + " on " + ground + " (needs " + found.find(Boolean).min + ")";
    }
    const found = MODES.map(mode => lowest(token, mode));
    if (found.every(f => !f)) return "";
    const ratios = found.map(f => (f ? f.ratio.toFixed(2) : "-"));
    const others = [...new Set(found.filter(Boolean).map(f => f.other))];
    return ratios.join(" / ") + " " + others.join(", ") + " (needs " + found.find(Boolean).need + ")";
}

/* ---------- The guide ---------- */

const firstToken = cell => /`--([\w-]+)`/.exec(cell)?.[1] ?? null;

function fillTables(text, problems) {
    const lines = text.split("\n");
    let inTable = false;
    for (let at = 0; at < lines.length; at++) {
        const line = lines[at];
        if (line.trim() === HEAD) { inTable = true; at++; continue; }
        if (!inTable) continue;
        if (!line.startsWith("|")) { inTable = false; continue; }
        const cells = line.split(/(?<!\\)\|/).slice(1, -1).map(c => c.trim());
        if (cells.length !== 7) { problems.push(GUIDE + ":" + (at + 1) + " a row of a colour table has " + cells.length + " cells, not 7"); continue; }
        const token = firstToken(cells[2]);
        if (!token) { problems.push(GUIDE + ":" + (at + 1) + " no token in the Token cell"); continue; }
        if (!cardTint[token] && values.light.get(token) === undefined && !declared.has(token)) problems.push(GUIDE + ":" + (at + 1) + " --" + token + " is neither a token nor declared on :root");
        const ground = /\bon `--([\w-]+)`/.exec(cells[2])?.[1] ?? null;
        const filled = [...cells.slice(0, 3), ...MODES.map(mode => valueCell(token, mode)), contrastCell(token, ground)];
        lines[at] = "| " + filled.join(" | ") + " |";
    }
    return lines.join("\n");
}

/** Which source files name a token (src/, the generated colours and the token source aside). */
function usage() {
    const files = [];
    const walk = dir => { for (const name of readdirSync(dir)) { const p = path.join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (/\.(css|tsx?|mjs)$/.test(name) && !/generated|tokens\.ts$|\.test\./.test(name)) files.push(p); } };
    walk(path.join(ROOT, "src"));
    files.sort();
    const texts = files.map(f => readFileSync(f, "utf8"));
    return name => texts.filter(t => new RegExp("--" + name + "(?![\\w-])").test(t)).length;
}

function tokenList(guide) {
    const count = usage();
    const sections = [...guide.matchAll(/^## (\d+)\. ([^\n]+)$/gm)].map(m => ({ at: m.index, name: m[1] + ". " + m[2] }));
    const sectionOf = token => {
        const where = new Set();
        const tokenStart = guide.indexOf("<!-- colours:tokens -->");
        for (const m of guide.matchAll(new RegExp("`--" + token + "`", "g"))) {
            if (tokenStart >= 0 && m.index > tokenStart) continue;
            const s = sections.filter(sec => sec.at < m.index).pop();
            if (s) where.add(s.name.split(".")[0]);
        }
        return [...where].sort((a, b) => a - b).join(", ");
    };
    const groupOf = new Map();
    for (const group of modeSources.light.groups.concat(modeSources.light.rootGroups ?? [])) {
        const title = (group.note ?? "").split("\n")[0].replace(/[:.(].*$/, "").trim().replace(/^THE /, "");
        for (const [name] of group.tokens) groupOf.set(name, title.charAt(0) + title.slice(1).toLowerCase());
    }
    const out = ["| Token | Group | Light | Dark | Sepia | Files that name it | In section |", "|---|---|---|---|---|---|---|"];
    const names = [...values.light.keys()].filter(name => !cardTint[name]).concat(Object.keys(cardTint));
    for (const name of names) {
        const n = count(name);
        out.push("| `--" + name + "` | " + (cardTint[name] ? "Card-tint family" : groupOf.get(name) ?? "") + " | " + MODES.map(mode => valueCell(name, mode)).join(" | ") + " | " + (n ? n : "**never drawn**") + " | " + (sectionOf(name) || "") + " |");
    }
    return out.join("\n");
}

/** Colours a hand-written stylesheet writes itself (a hex, rgb() or hsl() with numbers), outside the token source: file:line, the colours, the declaration. */
function writtenColours() {
    const sheets = [];
    const walk = dir => { for (const name of readdirSync(dir)) { const p = path.join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (name.endsWith(".css") && !name.includes("generated")) sheets.push(p); } };
    walk(path.join(ROOT, "src/styles"));
    sheets.sort();
    const out = ["| Where | Colour | Declaration |", "|---|---|---|"];
    for (const file of sheets) {
        const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, " "));
        text.split("\n").forEach((line, at) => {
            const plain = line.replace(/url\([^)]*\)/g, "");
            const found = plain.match(/#[0-9a-fA-F]{3,8}\b|\b(?:hsl|rgb)a?\(\s*[0-9][^)]*\)/g);
            if (found) out.push("| `" + path.relative(ROOT, file).replace(/\\/g, "/") + ":" + (at + 1) + "` | " + found.join(", ").replace(/\|/g, "\\|") + " | `" + plain.trim().replace(/\|/g, "\\|").slice(0, 110) + "` |");
        });
    }
    return out.join("\n");
}

/** The colour tokens the app draws that are in no measured pair (tokens.ts, pairs and tintPairs). */
function unpaired() {
    const count = usage();
    const inPair = new Set(measured.flatMap(m => m.detail.split(" on ")));
    const names = [...values.light.keys()].filter(name => !cardTint[name]).concat(Object.keys(cardTint))
        .filter(name => parseColourOrTint(name) && !inPair.has(name) && count(name) > 0);
    return names.length + " tokens: " + names.map(name => "`--" + name + "`").join(", ") + ".";
}
const parseColourOrTint = name => cardTint[name] || /^(#|rgb|hsl)/.test(values.light.get(name) ?? "");

function replaceBlock(text, name, body, problems) {
    const start = "<!-- colours:" + name + " -->", end = "<!-- /colours:" + name + " -->";
    const a = text.indexOf(start), b = text.indexOf(end);
    if (a < 0 || b < a) { problems.push(GUIDE + ": the markers " + start + " and " + end + " are missing"); return text; }
    return text.slice(0, a + start.length) + "\n" + body + "\n" + text.slice(b);
}

/** The ladders (tokens.ts `ladders`): per family, each mode's tones from lightest to darkest. */
function ladderTable() {
    const families = [...new Set(MODES.flatMap(mode => Object.keys(ladders[mode])))];
    const out = ["| Family | Light | Dark | Sepia |", "|---|---|---|---|"];
    for (const family of families) out.push("| " + family.charAt(0).toUpperCase() + family.slice(1) + " | " + MODES.map(mode => (ladders[mode][family] ?? []).length + ": " + (ladders[mode][family] ?? []).join(" ")).join(" | ") + " |");
    out.push("| **All** | " + MODES.map(mode => "**" + Object.values(ladders[mode]).flat().length + " tones**").join(" | ") + " |");
    return out.join("\n");
}

/**
 * The register (s11): every stylesheet -- one part of the app each -- with the colour tokens it draws with. Read from the stylesheets
 * (comments aside), so it is always the app as it is; a colour a stylesheet writes itself is in 10.4 and in the styles baseline.
 */
function register() {
    const sheets = [];
    const walk = dir => { for (const name of readdirSync(dir)) { const p = path.join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (name.endsWith(".css") && !name.includes("generated")) sheets.push(p); } };
    walk(path.join(ROOT, "src/styles"));
    sheets.sort();
    const colourTokens = new Set([...values.light.keys()].filter(name => cardTint[name] || /^(#|rgb|hsl)/.test(values.light.get(name) ?? "")));
    const byToken = new Map();
    const out = ["| Part (stylesheet) | Colour tokens it draws with |", "|---|---|"];
    for (const file of sheets) {
        const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        const used = [...new Set([...text.matchAll(/var\(--([a-z0-9-]+)/g)].map(m => m[1]).filter(name => colourTokens.has(name)))].sort();
        if (!used.length) continue;
        const where = path.relative(path.join(ROOT, "src/styles"), file).replace(/\\/g, "/");
        for (const name of used) byToken.set(name, (byToken.get(name) ?? 0) + 1);
        out.push("| `" + where + "` | " + used.map(name => "`--" + name + "`").join(", ") + " |");
    }
    out.push("", "**" + byToken.size + " colour tokens** are drawn by " + (out.length - 2) + " stylesheets. The most shared: " +
        [...byToken].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, n]) => "`--" + name + "` (" + n + ")").join(", ") + ".");
    return out.join("\n");
}

function build(text) {
    const problems = [];
    let out = fillTables(text.replace(/\r\n/g, "\n"), problems);
    out = replaceBlock(out, "ladders", ladderTable(), problems);
    out = replaceBlock(out, "register", register(), problems);
    out = replaceBlock(out, "tokens", tokenList(out), problems);
    out = replaceBlock(out, "written", writtenColours(), problems);
    out = replaceBlock(out, "unpaired", unpaired(), problems);
    return { out, problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const file = path.join(ROOT, GUIDE);
    const raw = readFileSync(file, "utf8");
    const { out, problems } = build(raw);
    for (const p of problems) console.error(p);
    const check = process.argv.includes("--check");
    if (check) {
        if (out !== raw.replace(/\r\n/g, "\n") || problems.length) { console.error("The colour guide differs from the code. Run `npm run docs:colours` and commit the result."); process.exit(1); }
        console.log("The colour guide holds the code's values.");
    } else {
        writeFileSync(file, raw.includes("\r\n") ? out.replace(/\n/g, "\r\n") : out);
        console.log("wrote " + GUIDE + (problems.length ? " (" + problems.length + " problems)" : ""));
        if (problems.length) process.exit(1);
    }
}
