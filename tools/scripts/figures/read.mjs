/**
 * THE FIGURES READ AGAIN FROM THEIR PAGES (Research 25 s5.8; the refresh proposal R2 and R3, owner's go 2026-12-27 07:19 UTC+2): each row of the figures
 * register (LegalFigures.ts) is read on its official page, and what was read is its evidence (figures-evidence.json): the page's address, the time it was
 * read, the lines that show the value word for word, and the page's fingerprint. A page that refuses a machine, or no longer shows the value, is left to a
 * person, with the reason.
 *
 *   node tools/scripts/figures/read.mjs                 reads every page live and prints what it found
 *   node tools/scripts/figures/read.mjs --write         ... and writes the evidence
 *   node tools/scripts/figures/read.mjs --pages=DIR     reads saved copies (DIR/<key>.bin, `--save=DIR` writes them), for the tests
 *   node tools/scripts/figures/read.mjs --only=minimum-wage|GB
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { LEGAL_FIGURES, figureOn } from "../../../src/framework/engine/legal/LegalFigures.ts";
import { jurisdictionProfile } from "../../../src/framework/engine/legal/LegalEntityJurisdictions.ts";
import { fingerprintOf, textOf } from "./pageText.mjs";
import { needlesOf, quoteOf } from "./quote.mjs";

/** Every row's evidence (kept with the tools: the app reads only the day each row was read, from CHECKED_FILE). */
export const EVIDENCE_FILE = new URL("./evidence.json", import.meta.url);
/** The day each row was last read and found unchanged, which the register reads as its `checked` (a small generated file the app bundles). */
export const CHECKED_FILE = new URL("../../../src/framework/engine/legal/figuresChecked.ts", import.meta.url);
/** How the reader names itself to the sites it reads (an honest name: a site that refuses it is left to a person). */
const AGENT = "Mozilla/5.0 (compatible; TilesFiguresCheck/1.0; +https://app.northstardust.studio)";

const option = name => process.argv.find(arg => arg.startsWith("--" + name + "="))?.slice(name.length + 3);

/** A row's key in the evidence: its figure and its place. */
export const keyOf = figure => figure.id + "|" + figure.country;

/** The place a row's line names on a page that lists many (a state, a province), or "" for a country's own page. */
function nearOf(country) {
    const [code, part] = country.split("-");
    if (!part) {
        return "";
    }
    return jurisdictionProfile(code).subdivision?.options.find(option => option.code === part)?.name ?? "";
}

/** A page's bytes and type, live or from a saved copy; null with the reason where it cannot be had. */
export async function pageOf(url, pages) {
    const name = createHash("sha256").update(url).digest("hex").slice(0, 12);
    if (pages) {
        const file = join(pages, name + ".bin");
        if (!existsSync(file)) {
            return { error: "no saved copy" };
        }
        const saved = readFileSync(file);
        const type = existsSync(file + ".type") ? readFileSync(file + ".type", "utf8") : "";
        return { bytes: saved, type };
    }
    try {
        const response = await fetch(url, { headers: { "user-agent": AGENT, accept: "text/html,application/pdf,text/plain;q=0.9,*/*;q=0.5" }, redirect: "follow", signal: AbortSignal.timeout(45_000) });
        if (!response.ok) {
            return { error: "the site answered " + response.status };
        }
        const bytes = Buffer.from(await response.arrayBuffer());
        const type = response.headers.get("content-type") ?? "";
        const save = option("save");
        if (save) {
            mkdirSync(save, { recursive: true });
            writeFileSync(join(save, name + ".bin"), bytes);
            writeFileSync(join(save, name + ".bin.type"), type);
        }
        return { bytes, type };
    } catch (error) {
        return { error: "the site could not be reached (" + (error.cause?.code ?? error.name) + ")" };
    }
}

/**
 * Reads each row: "found" with its quote, "missing" where the page no longer shows the value held, "person" where the page cannot be read by a machine.
 * One page is fetched once, however many rows rest on it.
 */
// (A page several places rest on, the US Department of Labor's table, is read by each place's own part of it; a place's own page, as a whole.)
const PLACES = new Map();
for (const figure of LEGAL_FIGURES) {
    PLACES.set(figure.source.url, new Set([...(PLACES.get(figure.source.url) ?? []), figure.country]));
}
/** The place whose part of its page a row is read in, or "" where the page is the place's own. */
export const nearOfRow = figure => (PLACES.get(figure.source.url)?.size ?? 0) > 1 ? nearOf(figure.country) : "";

/** A value without some of its keys, or with only them (`alsoFrom`). */
const keysOf = (value, keys, keep) => value && typeof value === "object" ? Object.fromEntries(Object.entries(value).filter(([key]) => keys.includes(key) === keep)) : value;

export async function readFigures({ figures = LEGAL_FIGURES, pages, now = new Date() } = {}) {
    const cache = new Map();
    const out = [];
    const load = async url => {
        if (!cache.has(url)) {
            const page = await pageOf(url, pages);
            const text = page.bytes ? textOf(page.bytes, page.type) : null;
            cache.set(url, page.bytes ? (text ? { text, fingerprint: fingerprintOf(text) } : { error: "the page holds no text a machine can read" }) : page);
        }
        return cache.get(url);
    };
    for (const figure of figures) {
        const url = figure.source.url;
        const page = await load(url);
        const held = figureOn(figure.id, figure.country, now)?.value;
        // (The keys another page shows are read there, and left out here: the US youth wage on Fact Sheet #32.)
        const value = figure.alsoFrom ? keysOf(held, figure.alsoFrom.keys, false) : held;
        if (figure.alsoFrom && held !== undefined) {
            const other = await load(figure.alsoFrom.source.url);
            const base = { key: keyOf(figure), url, read: now.toISOString().slice(0, 19) + "Z" };
            if (other.error) {
                out.push({ ...base, result: "person", reason: "its other page: " + other.error });
                continue;
            }
            if (!quoteOf(other.text, keysOf(held, figure.alsoFrom.keys, true), "", figure.unit)) {
                out.push({ ...base, result: "missing", reason: "its other page no longer shows the value held (" + figure.alsoFrom.source.url + ")", fingerprint: other.fingerprint });
                continue;
            }
        }
        const base = { key: keyOf(figure), url, read: now.toISOString().slice(0, 19) + "Z" };
        if (page.error) {
            out.push({ ...base, result: "person", reason: page.error });
            continue;
        }
        if (value === undefined || needlesOf(value, figure.unit).length === 0) {
            out.push({ ...base, result: "person", reason: "the row holds no figure to look for (the law sets none here)", fingerprint: page.fingerprint });
            continue;
        }
        const quote = quoteOf(page.text, value, nearOfRow(figure), figure.unit);
        // (The page's text goes with a missing row, for the refresh to see what the page says now; it is never saved.)
        // (The text goes with a found row too, for the refresh to see whether the page announces a next value: announcedOf.)
        out.push(quote ? { ...base, result: "found", quote, fingerprint: page.fingerprint, text: page.text } : { ...base, result: "missing", reason: "the page no longer shows the value held", fingerprint: page.fingerprint, text: page.text });
    }
    return out;
}

/**
 * The evidence as saved: each row's last reading by the machine ("found"). A row the machine cannot read keeps the last reading it had, and says why it is
 * waiting for a person (`waiting`: the site refuses a machine, or the page no longer shows the value held), so no row is left without an entry.
 */
export function evidenceAfter(previous, readings) {
    const next = { ...previous };
    for (const reading of readings) {
        if (reading.result === "found") {
            next[reading.key] = { url: reading.url, read: reading.read, quote: reading.quote, fingerprint: reading.fingerprint };
        } else {
            const last = previous[reading.key]?.url === reading.url ? previous[reading.key] : { url: reading.url };
            next[reading.key] = { ...last, waiting: reading.reason };
        }
    }
    return Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
}

/** The register's checked days as a TypeScript module: each row read by a machine, by its key. */
export function checkedSource(evidence) {
    const lines = Object.entries(evidence).filter(([, entry]) => entry.read && !entry.waiting).map(([key, entry]) => "    " + JSON.stringify(key) + ": " + JSON.stringify(entry.read.slice(0, 10)) + ",");
    return "/*\n    GENERATED by tools/scripts/figures/read.mjs --write: the day each row of the figures register was last read from its page and found to show the value held\n"
        + "    (Research 25 s5.8). The register takes the later of this day and its own `checked`. Do not edit by hand.\n*/\n"
        + "export const FIGURES_CHECKED: Readonly<Record<string, string>> = {\n" + lines.join("\n").replace(/,$/, "") + "\n};\n";
}

if (import.meta.url === "file://" + process.argv[1]) {
    const only = option("only");
    const figures = only ? LEGAL_FIGURES.filter(figure => keyOf(figure) === only) : LEGAL_FIGURES;
    const readings = await readFigures({ figures, pages: option("pages") });
    for (const reading of readings) {
        console.log(reading.result.padEnd(7) + " " + reading.key.padEnd(34) + " " + (reading.quote ?? reading.reason).slice(0, 160));
    }
    const count = result => readings.filter(reading => reading.result === result).length;
    console.log("\n" + count("found") + " found, " + count("missing") + " missing, " + count("person") + " for a person, of " + readings.length + ".");
    if (process.argv.includes("--write")) {
        const previous = existsSync(EVIDENCE_FILE) ? JSON.parse(readFileSync(EVIDENCE_FILE, "utf8")) : {};
        const evidence = evidenceAfter(previous, readings);
        writeFileSync(EVIDENCE_FILE, JSON.stringify(evidence, null, 2) + "\n");
        writeFileSync(CHECKED_FILE, checkedSource(evidence));
    }
}
