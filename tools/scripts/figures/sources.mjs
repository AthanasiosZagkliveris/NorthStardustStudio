/**
 * THE SOURCES CHECKED AGAIN EACH NIGHT (Research 1 s2.1b; owner, 2026-12-28 11:24 UTC+2, "C - Go on": "check fees and funding regularly"): the
 * figures the app takes from a page outside the figures register, read again the way the figures refresh reads the law (read.mjs, Research 25 s5.8).
 *
 *   - Channel fees (ChannelFeeData.ts): each checked row's rates, as its points name them, on the provider's own page. Due 90 days after its check.
 *   - US state fees (UsStates.ts): each state's formation, report, publication and fixed annual amounts, each on one of the state's own pages. Due yearly.
 *   - Funding schemes (fundingSchemeList.ts): each scheme's amounts and rates on its official page. Due 180 days after its check.
 *   - Asset lives (UsefulLifeReferences.ts) and the studies behind the typical figures (DemandCapacity.ts TYPICAL): the page itself, still there and
 *     unchanged since it was last read (its fingerprint). Due yearly. The Bookkeeping card's forms & guides (LawSources.ts BOOKKEEPING_FORMS) the same way.
 *
 * A row whose page no longer shows its figure, or a page that has changed, goes to the issue "Sources due for review" at once. A row due that a machine
 * cannot read (the site refuses it, or the row names no page address) goes there once it is due. A row found as held moves its evidence on
 * (sources-evidence.json); when one that was due is found so, the night opens a pull request with the evidence, which merges by itself once its checks
 * pass. A changed figure waits for a person, as the figures refresh does (R6).
 *
 *   node tools/scripts/figures/sources.mjs [--write] [--date=YYYY-MM-DD] [--pages=DIR] [--only=KEY]
 *       writes sources.md (the issue's text) and sources.json ({ pr, issue }); --write saves the evidence.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { CHANNEL_FEE_DATA } from "../../../src/framework/engine/channels/ChannelFeeData.ts";
import { US_STATES } from "../../../src/framework/engine/legal/UsStates.ts";
import { FUNDING_SCHEMES } from "../../../src/framework/engine/financial/fundingSchemeList.ts";
import { usefulLifeSources } from "../../../src/framework/engine/UsefulLifeReferences.ts";
import { TYPICAL } from "../../../src/framework/engine/DemandCapacity.ts";
import { BOOKKEEPING_FORMS } from "../../../src/framework/engine/legal/LawSources.ts";
import { referenceList } from "../../../src/framework/engine/Sources.ts";
import { fingerprintOf, textOf } from "./pageText.mjs";
import { quoteOf } from "./quote.mjs";
import { evidenceAfter, pageOf } from "./read.mjs";

export const SOURCES_EVIDENCE_FILE = new URL("./sources-evidence.json", import.meta.url);

/** How many days after its check each kind of row is due. */
export const REVIEW_DAYS = { fee: 90, "us-state": 365, funding: 180, page: 365 };

const SOURCES = new Map(referenceList().map(entry => [entry.id, entry.source]));
const isoOf = day => /^\d{2}\/\d{2}\/\d{4}$/.test(day) ? day.split("/").reverse().join("-") : day;

/**
 * A fee row's page, from the words its source gives: a written address ("etsy.com/legal/fees"), a help article by its number on a site whose articles
 * are numbered ("support.rover.com 205385304", "ebay.co.uk help 4822"), or the site alone ("stripe.com"). "" where the words name no site.
 */
export function feePageOf(source) {
    const parts = source.split(/,\s*/);
    const written = parts.find(part => /^[a-z0-9-]+(\.[a-z0-9-]+)+\/\S+$/.test(part));
    if (written) {
        return "https://" + written;
    }
    for (const part of parts) {
        const match = part.match(/^([a-z0-9.-]+\.[a-z]{2,})\s+(?:help|support)?\s*(?:ids?\s+)?([A-Z]?\d+)/);
        if (!match) {
            continue;
        }
        const [, host, id] = match;
        if (/^ebay\./.test(host)) return "https://www." + host + "/help/selling/fees-credits-invoices/selling-fees?id=" + id;
        if (host === "airbnb.com") return "https://www.airbnb.com/help/article/" + id;
        if (host === "kdp.amazon.com") return "https://kdp.amazon.com/en_US/help/topic/" + id;
        if (host === "gumroad.com") return "https://gumroad.com/help/article/" + id;
        if (host === "faire.com") return "https://www.faire.com/support/articles/" + id;
        if (/^(support|help)[.-]|zendesk\.com$/.test(host)) return "https://" + host + "/hc/en-us/articles/" + id;
    }
    // (A site's name alone, "stripe.com": its front page is read, which shows no rate, so the first night lists the row for a person to find the page.)
    const site = parts.find(part => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(part));
    return site ? "https://" + site : "";
}

/** The rates a fee row's points name ("Transaction fee 6.5%"), each a number to find on its page; the row's commission where no point names one. */
function feeRates(row) {
    const rates = row.points.flatMap(point => [...point.matchAll(/(\d+(?:\.\d+)?)%/g)].map(match => Number(match[1])));
    const unique = [...new Set(rates.length ? rates : [Number(row.commission)])].filter(rate => rate > 0);
    return unique.map(rate => ({ number: rate, unit: "%" }));
}

/** The amounts and rates a funding scheme's line and rules give ("£25,000", "7.5%", "£10 million"). */
export function schemeNumbers(texts) {
    const found = [];
    for (const text of texts) {
        for (const match of text.matchAll(/([£€$])(\d[\d,]*(?:\.\d+)?)(\s?million)?|(\d+(?:\.\d+)?)%/g)) {
            if (match[4]) {
                found.push({ number: Number(match[4]), unit: "%" });
            } else {
                const number = Number(match[2].replace(/,/g, "")) * (match[3] ? 1_000_000 : 1);
                found.push({ number, unit: "" });
            }
        }
    }
    return found.filter((entry, index) => found.findIndex(other => other.number === entry.number && other.unit === entry.unit) === index);
}

/** A US state's amounts: each fee it files or pays, by name; a fee the state's page gives as its parts ($35 filing + $35 agent), each part. */
function stateAmounts(state) {
    const fees = [];
    for (const form of ["llc", "corporation"]) {
        const filings = state[form];
        for (const fee of [filings?.formation, filings?.report, filings?.publication?.fee, state.fixedTax?.[form]]) {
            if (fee && Number(fee.amount) > 0) fees.push(...(fee.parts ?? [fee.amount]).map(Number));
        }
    }
    return [...new Set(fees)].map(number => ({ number, unit: "" }));
}

/** Every row the check reads: its key, what it is, its pages, the numbers to find there (none: the page itself), the day it was checked, its kind. */
export function sourceRows() {
    const rows = [];
    for (const row of CHANNEL_FEE_DATA.filter(entry => entry.status === "checked")) {
        const url = feePageOf(row.source);
        rows.push({ key: "fee|" + row.provider + "|" + row.country, label: row.provider + " fees, " + row.country, urls: url ? [url] : [], numbers: feeRates(row), checked: isoOf(row.checkedOn), kind: "fee" });
    }
    for (const state of US_STATES) {
        const numbers = stateAmounts(state);
        if (numbers.length) {
            rows.push({ key: "us-state|" + state.code, label: state.name + " state fees", urls: state.sources, numbers, checked: state.checked, kind: "us-state" });
        }
    }
    for (const scheme of FUNDING_SCHEMES) {
        const source = SOURCES.get(scheme.source);
        const urls = [source.url, ...(scheme.amountSource ? [SOURCES.get(scheme.amountSource).url] : [])];
        rows.push({ key: "funding|" + scheme.id, label: scheme.name, urls, numbers: schemeNumbers([scheme.gives, ...scheme.rules.map(rule => rule.rule)]), checked: source.checked, kind: "funding" });
    }
    const pages = new Map();
    for (const country of ["GB", "IE", "US", "CA", "AU", "NZ"]) {
        for (const source of usefulLifeSources(country)) pages.set(source.url, { label: "Asset lives: " + source.title, source });
    }
    for (const entry of TYPICAL) {
        for (const [, id] of entry.source.matchAll(/\{([A-Za-z0-9]+)\}/g)) {
            const source = SOURCES.get(id);
            if (source?.url) pages.set(source.url, { label: "Typical figure: " + source.title, source });
        }
    }
    // (The Bookkeeping card's forms & guides, each country's official pages: still there and unchanged (the bookkeeping proposal B7).)
    for (const pagesOf of Object.values(BOOKKEEPING_FORMS)) {
        const all = [pagesOf.invoice?.page, pagesOf.records.company, pagesOf.records.self, pagesOf.tax, pagesOf.company, pagesOf.self, pagesOf.partners, pagesOf.agent.page];
        for (const page of all) if (page) pages.set(page.source.url, { label: "Forms & guides: " + page.source.title, source: page.source });
    }
    for (const [url, { label, source }] of pages) {
        rows.push({ key: "page|" + url, label, urls: [url], numbers: [], checked: source.checked ?? "", kind: "page" });
    }
    return rows;
}

/** The day a row is due: its check, or its last reading found as held, whichever is later, and its kind's days after. */
export function dueOf(row, entry) {
    const last = [row.checked, entry && !entry.waiting ? (entry.read ?? "").slice(0, 10) : ""].filter(Boolean).sort().at(-1) ?? "";
    if (!last) return "";
    const day = new Date(last + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() + REVIEW_DAYS[row.kind]);
    return day.toISOString().slice(0, 10);
}

/**
 * Reads each row: "found" (every number on one of its pages, or the page as last read), "missing" (a number on none of them, or the page has changed since
 * it was last read) or "person" (no page a machine can read). One page is fetched once, however many rows rest on it.
 */
export async function readSources({ rows = sourceRows(), previous = {}, pages, texts, now = new Date() } = {}) {
    const cache = new Map();
    // (`texts`, each page's text by its address, stands in for the sites in the tests.)
    const load = async url => {
        if (texts) {
            return url in texts ? { text: texts[url], fingerprint: fingerprintOf(texts[url]) } : { error: "the site answered 403" };
        }
        if (!cache.has(url)) {
            const page = await pageOf(url, pages);
            const text = page.bytes ? textOf(page.bytes, page.type) : null;
            cache.set(url, page.bytes ? (text ? { text, fingerprint: fingerprintOf(text) } : { error: "the page holds no text a machine can read" }) : page);
        }
        return cache.get(url);
    };
    const out = [];
    const read = now.toISOString().slice(0, 19) + "Z";
    for (const row of rows) {
        const base = { key: row.key, url: row.urls[0] ?? "", read };
        if (row.urls.length === 0) {
            out.push({ ...base, result: "person", reason: "its source names no page address" });
            continue;
        }
        const loaded = [];
        for (const url of row.urls) loaded.push({ url, page: await load(url) });
        const readable = loaded.filter(entry => !entry.page.error);
        if (readable.length === 0) {
            out.push({ ...base, result: "person", reason: loaded[0].page.error });
            continue;
        }
        const fingerprint = readable.map(entry => entry.page.fingerprint).join(" ");
        if (row.numbers.length === 0) {
            // (A person who read the page since the machine last did (the source's `checked` set later) takes the page as it is now.)
            const was = row.checked > (previous[row.key]?.read ?? "").slice(0, 10) ? "" : previous[row.key]?.fingerprint;
            out.push(was && was !== fingerprint
                ? { ...base, result: "missing", reason: "the page has changed since it was last read", fingerprint }
                : { ...base, result: "found", quote: "the page as last read", fingerprint });
            continue;
        }
        const quotes = [];
        const absent = [];
        for (const { number, unit } of row.numbers) {
            const quote = readable.map(entry => quoteOf(entry.page.text, number, "", unit)).find(Boolean);
            if (quote) quotes.push(quote);
            else absent.push(number + unit);
        }
        // (A number on none of the pages read, while another of the row's pages could not be read, may be on that one: a person reads it.)
        const unread = loaded.find(entry => entry.page.error);
        out.push(absent.length === 0
            ? { ...base, result: "found", quote: [...new Set(quotes)].join(" / "), fingerprint }
            : unread
                ? { ...base, url: unread.url, result: "person", now: true, reason: "the pages read show no " + absent.join(", ") + ", and this one could not be read (" + unread.page.error.replace(/^the site /, "") + ")" }
                : { ...base, result: "missing", reason: "the page no longer shows " + absent.join(", "), fingerprint });
    }
    return out;
}

/** The issue's text: what changed, then what is due and waits for a person; null when nothing does. */
export function issueOf(rows, readings, previous, day) {
    const byKey = new Map(rows.map(row => [row.key, row]));
    const lines = [];
    const changed = readings.filter(reading => reading.result === "missing");
    const waiting = readings.filter(reading => reading.result === "person" && (reading.now || dueOf(byKey.get(reading.key), previous[reading.key]) <= day));
    if (changed.length) {
        lines.push("**" + changed.length + " source" + (changed.length === 1 ? " shows" : "s show") + " something new** (read on " + day + ", Research 1 s2.1b). Read each page, update the figure and its checked day, and merge:", "");
        lines.push("| Source | Last checked | What the check found | Page |", "|---|---|---|---|");
        for (const reading of changed) {
            const row = byKey.get(reading.key);
            lines.push("| " + row.label + " | " + row.checked + " | " + reading.reason + " | " + reading.url + " |");
        }
        lines.push("");
    }
    if (waiting.length) {
        lines.push("**" + waiting.length + " due for a person to read** (" + day + "): a machine cannot read the page. Read each one, set its checked day, and merge:", "");
        lines.push("| Source | Due | Last checked | Why a person | Page |", "|---|---|---|---|---|");
        for (const reading of waiting) {
            const row = byKey.get(reading.key);
            lines.push("| " + row.label + " | " + dueOf(row, previous[reading.key]) + " | " + row.checked + " | " + reading.reason + " | " + (reading.url || "none") + " |");
        }
        lines.push("");
    }
    return lines.length ? lines.join("\n") : null;
}

if (import.meta.url === "file://" + process.argv[1]) {
    const option = name => process.argv.find(arg => arg.startsWith("--" + name + "="))?.slice(name.length + 3);
    const day = option("date") ?? new Date().toISOString().slice(0, 10);
    const now = option("date") ? new Date(day + "T02:47:00Z") : new Date();
    const previous = existsSync(SOURCES_EVIDENCE_FILE) ? JSON.parse(readFileSync(SOURCES_EVIDENCE_FILE, "utf8")) : {};
    const only = option("only");
    const rows = sourceRows().filter(row => !only || row.key === only);
    const readings = await readSources({ rows, previous, pages: option("pages"), now });
    for (const reading of readings) {
        console.log(reading.result.padEnd(7) + " " + reading.key.slice(0, 60).padEnd(60) + " " + (reading.quote ?? reading.reason).slice(0, 120));
    }
    const count = result => readings.filter(reading => reading.result === result).length;
    console.log("\n" + count("found") + " found, " + count("missing") + " show something new, " + count("person") + " for a person, of " + readings.length + ".\n");
    const issue = issueOf(rows, readings, previous, day);
    const byKey = new Map(rows.map(row => [row.key, row]));
    const refreshed = readings.filter(reading => reading.result === "found" && dueOf(byKey.get(reading.key), previous[reading.key]) <= day);
    writeFileSync("sources.md", issue ?? "Nothing for a person on " + day + ": " + count("found") + " of " + readings.length + " sources read again.\n");
    writeFileSync("sources.json", JSON.stringify({ pr: refreshed.length > 0, issue: Boolean(issue), refreshed: refreshed.map(reading => reading.key) }, null, 2) + "\n");
    console.log(readFileSync("sources.md", "utf8"));
    if (process.argv.includes("--write")) {
        writeFileSync(SOURCES_EVIDENCE_FILE, JSON.stringify(evidenceAfter(previous, readings), null, 2) + "\n");
    }
}
