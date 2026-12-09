/*
    WRITES THE CENSUS INTO THE COLOUR GUIDE (Interface 13, section 10): reads what census.mjs found in the running app and writes, between
    <!-- colours:census --> and <!-- /colours:census -->, how many colours were read and named, the colours no token names, the lines of words that mix
    inks (one sentence, one ink) and the words drawn dimmed. A user's own colours (the Brand colours, a colour picker) are content and left out.

        node tools/scripts/colours/write-census.mjs census.json
*/
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tokenColours, namesOf } from "./name.mjs";

const GUIDE = new URL("../../../docs/design/interface/13-colours.md", import.meta.url);
const CONTENT = /brand-mosaic|picture-box|brand-colour|colour-picker|brand-swatch/;
const place = where => where.split(" › ").slice(0, 3).filter((part, at, all) => at === 0 || part !== all[at - 1]).join(" › ");
const list = set => { const all = [...set]; return all.slice(0, 3).join("; ") + (all.length > 3 ? "; and " + (all.length - 3) + " more" : ""); };
const cell = text => String(text).replace(/\|/g, "\\|");

export function censusBlock(result) {
    const out = [];
    out.push("", "Census of " + result.date + ", the example Lumen & Loom Studio, a " + result.window.replace("x", " x ") + " window: " + Object.values(result.themes)[0].length + " places, pages, dialogs and cards in each mode.", "");
    out.push("| Mode | Colours read | Named by a token or a documented tone | Not named (distinct) |", "|---|---|---|---|");
    const unnamed = {}, mixed = {}, dimmed = {};
    for (const [mode, places] of Object.entries(result.themes)) {
        const colours = tokenColours(mode);
        let total = 0, named = 0;
        unnamed[mode] = new Map();
        mixed[mode] = new Map();
        dimmed[mode] = new Map();
        for (const [where, found] of places) {
            for (const c of found.colours) {
                if (CONTENT.test(c.part)) continue;
                total++;
                if (namesOf(c.colour, colours).length) { named++; continue; }
                const key = c.kind + " " + c.colour;
                const entry = unnamed[mode].get(key) ?? { kind: c.kind, colour: c.colour, parts: new Set(), where: new Set(), n: 0 };
                entry.n++; entry.parts.add(c.part); entry.where.add(place(where));
                unnamed[mode].set(key, entry);
                if (c.kind === "text" && c.dim && !c.disabled) { /* counted below */ }
            }
            for (const c of found.colours) {
                if (c.kind !== "text" || !c.dim || c.disabled) continue;
                const key = c.part + " at " + c.dim + "%";
                const entry = dimmed[mode].get(key) ?? { part: c.part, dim: c.dim, sample: c.sample, where: new Set(), n: 0 };
                entry.n++; entry.where.add(place(where));
                dimmed[mode].set(key, entry);
            }
            for (const m of found.mixed) {
                const key = m.part + " " + m.inks.map(ink => ink.replace(/ ".*$/, "")).join("+");
                const entry = mixed[mode].get(key) ?? { part: m.part, inks: m.inks, where: new Set(), n: 0 };
                entry.n++; entry.where.add(place(where));
                mixed[mode].set(key, entry);
            }
        }
        out.push("| " + mode + " | " + total + " | " + named + " | " + unnamed[mode].size + " |");
    }
    out.push("", "### 10.1 Colours the app draws that no token names", "");
    out.push("Each is a mix the stylesheets work out (a share of a token over a ground) or a colour written outside the token source. Each should become a token or a documented tone of section 2 to 8.", "");
    out.push("| Mode | Kind | Colour (r, g, b @ alpha) | Seen | Parts | Where |", "|---|---|---|---|---|---|");
    for (const [mode, entries] of Object.entries(unnamed)) {
        for (const e of [...entries.values()].sort((a, b) => b.n - a.n)) {
            out.push("| " + mode + " | " + e.kind + " | " + e.colour + " | " + e.n + " | " + cell(list(e.parts)) + " | " + cell(list(e.where)) + " |");
        }
    }
    out.push("", "### 10.2 One sentence, one ink: lines of words in more than one ink", "");
    out.push("A label or line whose words were drawn in two inks (a note such as \"2 max\", an \"i\" and a link are parts of their own and are not counted).", "");
    out.push("| Mode | Part | Inks and their words | Seen | Where |", "|---|---|---|---|---|");
    for (const [mode, entries] of Object.entries(mixed)) {
        for (const e of [...entries.values()].sort((a, b) => b.n - a.n)) out.push("| " + mode + " | " + e.part + " | " + cell(e.inks.join("; ")) + " | " + e.n + " | " + cell(list(e.where)) + " |");
    }
    if (Object.values(mixed).every(m => !m.size)) out.push("| all | none | | | |");
    out.push("", "### 10.3 Words drawn dimmed", "");
    out.push("Words whose ink is faded by an opacity (a disabled control aside). A locked option at 75% is the documented locked state (section 8, AI 9 s8 \"Accessibility\", 3:1); anything else here breaks the guide.", "");
    out.push("| Mode | Part | Opacity | Example | Seen | Where |", "|---|---|---|---|---|---|");
    for (const [mode, entries] of Object.entries(dimmed)) {
        for (const e of [...entries.values()].sort((a, b) => b.n - a.n)) out.push("| " + mode + " | " + e.part + " | " + e.dim + "% | " + cell(e.sample) + " | " + e.n + " | " + cell(list(e.where)) + " |");
    }
    if (Object.values(dimmed).every(m => !m.size)) out.push("| all | none | | | | |");
    out.push("");
    return out.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const result = JSON.parse(readFileSync(process.argv[2] ?? "census.json", "utf8"));
    const raw = readFileSync(GUIDE, "utf8").replace(/\r\n/g, "\n");
    const start = "<!-- colours:census -->", end = "<!-- /colours:census -->";
    const a = raw.indexOf(start), b = raw.indexOf(end);
    if (a < 0 || b < a) { console.error("The guide has no census markers."); process.exit(1); }
    writeFileSync(GUIDE, raw.slice(0, a + start.length) + "\n" + censusBlock(result) + "\n" + raw.slice(b));
    console.log("wrote the census into docs/design/interface/13-colours.md");
}
