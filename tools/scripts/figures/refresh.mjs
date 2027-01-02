/**
 * THE NIGHTLY REFRESH (Research 25 s5.4 and s5.8; the refresh proposal R4, owner's go 2026-12-27 07:19 UTC+2), in place of the reminder alone: every row of
 * the figures register is read on its page (read.mjs) each night.
 *
 *   - A row whose page still shows its value is checked again: its evidence and day move on. When a row that was due is found so, the night opens a pull
 *     request with the evidence (refresh.json `pr`), which merges by itself once its checks pass: only the evidence and the checked days change, never a figure.
 *   - A row whose page now shows another figure is a change: the issue "Figures due for review" lists the old and new numbers, the lines the page now shows and
 *     its link, for a person to add the new dated value (a changed figure waits for the owner's word, R6).
 *   - A row whose page no longer shows its value, with no line to say what it shows now, is listed in the same issue at once; a row due for review that
 *     the machine cannot read (the site refuses it, the page has no text), once it is due, as the reminder did; so is a public holidays list due for review.
 *
 *   node tools/scripts/figures/refresh.mjs [--write] [--date=YYYY-MM-DD] [--pages=DIR]
 *       writes refresh.md (the issue's text, when there is anything for a person) and refresh.json ({ pr, issue }); --write saves the evidence
 *       (evidence.json, figuresChecked.ts, the evidence log). Exit 0, or 1 on a fault (a fault never opens an issue or a pull request).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { LEGAL_FIGURES, figuresDue, nextReview } from "../../../src/framework/engine/legal/LegalFigures.ts";
import { holidayListReview, holidayListsDue } from "../../../src/framework/engine/legal/PublicHolidays.ts";
import { yearPeriodsDue } from "../../../src/framework/engine/legal/YearPeriods.ts";
import { CHECKED_FILE, EVIDENCE_FILE, checkedSource, evidenceAfter, keyOf, nearOfRow, readFigures } from "./read.mjs";
import { announcedOf, changeOf, numbersHeld } from "./quote.mjs";
import { LOG_FILE, logAfter } from "./log.mjs";

const option = name => process.argv.find(arg => arg.startsWith("--" + name + "="))?.slice(name.length + 3);
const day = option("date") ?? new Date().toISOString().slice(0, 10);
const now = option("date") ? new Date(day + "T02:17:00Z") : new Date();

const previous = existsSync(EVIDENCE_FILE) ? JSON.parse(readFileSync(EVIDENCE_FILE, "utf8")) : {};
const readings = await readFigures({ pages: option("pages"), now });
const byKey = new Map(LEGAL_FIGURES.map(figure => [keyOf(figure), figure]));
const due = new Set(figuresDue(day).map(keyOf));

/** Whether a person read the row from its page after the machine last found it there: its register `checked` (the later of its own and the machine's) is later. */
function readByPerson(figure, entry) {
    return Boolean(figure?.checked) && figure.checked > (entry?.read ?? "").slice(0, 10);
}

// (A change: the page no longer shows the value held, and a line of its last quote now stands with other numbers.)
const changed = [];
const waiting = [];
for (const reading of readings) {
    if (reading.result === "found") {
        continue;
    }
    const figure = byKey.get(reading.key);
    const change = reading.text ? changeOf(reading.text, previous[reading.key]?.quote, nearOfRow(figure)) : null;
    if (change) {
        changed.push({ reading, figure, change });
    } else if ((reading.result === "missing" && !readByPerson(figure, previous[reading.key])) || due.has(reading.key)) {
        // (A page that no longer shows the value held is said at once, due or not, unless a person has read the row from it since the machine last found it
        // (its `checked` set later, the issue's own step): it then waits for its next review. A page a machine cannot read is said once the row is due.)
        waiting.push({ reading, figure });
    }
}
// (A next value announced on a page that still shows the value held: said at once, due or not, for a person to add the dated value. owner, 2026-12-27.)
const announced = [];
for (const reading of readings) {
    if (reading.result !== "found" || !reading.text) {
        continue;
    }
    const figure = byKey.get(reading.key);
    const next = announcedOf(reading.text, reading.quote, numbersHeld(figure.values), day, nearOfRow(figure));
    if (next) {
        announced.push({ reading, figure, next });
    }
}
const refreshed = readings.filter(reading => reading.result === "found" && due.has(reading.key));
const holidays = holidayListsDue(day);
const periods = yearPeriodsDue(day);

const lines = [];
if (changed.length) {
    lines.push("**" + changed.length + " figure" + (changed.length === 1 ? " has" : "s have") + " changed on " + (changed.length === 1 ? "its page" : "their pages") + "** (read on " + day + "; Research 25 s5.8). Add the new dated value (keep the old one) and merge:", "");
    lines.push("| Figure | Place | Was | Now | The page now says | Source |", "|---|---|---|---|---|---|");
    for (const { reading, figure, change } of changed) {
        lines.push("| " + figure.label + " (`" + figure.id + "`) | " + figure.country + " | " + change.changes.map(c => c.was).join(", ") + " | " + change.changes.map(c => c.is).join(", ") + " | " + change.quote.replace(/\|/g, "/") + " | " + reading.url + " |");
    }
    lines.push("");
}
if (announced.length) {
    lines.push("**" + announced.length + " page" + (announced.length === 1 ? " announces" : "s announce") + " a next value** (read on " + day + "): the page still shows the value held, and a line beside it names a later one. Add the new dated value with its start (keep the old one) and merge:", "");
    lines.push("| Figure | Place | New numbers | The page says | Source |", "|---|---|---|---|---|");
    for (const { reading, figure, next } of announced) {
        lines.push("| " + figure.label + " (`" + figure.id + "`) | " + figure.country + " | " + next.numbers.join(", ") + " | " + next.quote.replace(/\|/g, "/") + " | " + reading.url + " |");
    }
    lines.push("");
}
if (waiting.length || holidays.length || periods.length) {
    lines.push("**" + (waiting.length + holidays.length + periods.length) + " for a person to read** (" + day + "; Research 25 s5.4): the page no longer shows the value held, or the row is due and a machine cannot read its page. Read each source again, add the new dated value (keep the old ones), set `checked` to the day of reading, and merge:", "");
    lines.push("| Figure | Countries | Due | Last checked | Why a person | Source |", "|---|---|---|---|---|---|");
    // (Rows read from one page on one day are one line: the US states, say.)
    const grouped = new Map();
    for (const { reading, figure } of waiting) {
        const key = [figure.label, figure.id, nextReview(figure), figure.checked, reading.reason, reading.url].join("|");
        grouped.set(key, [...(grouped.get(key) ?? []), figure.country]);
    }
    for (const list of holidays) {
        const key = ["Public holidays", "public-holidays", holidayListReview(list), list.checked, "a list of dates by rule", list.source.url].join("|");
        grouped.set(key, [...(grouped.get(key) ?? []), list.id]);
    }
    // (The year's periods, B1: each period's dates or rule, read again once a year.)
    for (const period of periods) {
        const key = ["The year's periods", period.id, day, "", "dates set each year", "YearPeriods.ts"].join("|");
        grouped.set(key, [...(grouped.get(key) ?? []), ...period.countries]);
    }
    for (const [key, places] of grouped) {
        const [label, id, when, checked, why, url] = key.split("|");
        lines.push("| " + label + " (`" + id + "`) | " + places.join(", ") + " | " + when + " | " + checked + " | " + why + " | " + url + " |");
    }
    lines.push("");
}
const issue = lines.length > 0;
writeFileSync("refresh.md", issue ? lines.join("\n") : "Nothing for a person on " + day + ": " + readings.filter(r => r.result === "found").length + " of " + readings.length + " figures read again from their pages.\n");
writeFileSync("refresh.json", JSON.stringify({ pr: refreshed.length > 0, issue, refreshed: refreshed.map(r => r.key), changed: changed.map(c => c.reading.key), announced: announced.map(a => a.reading.key), waiting: waiting.map(w => w.reading.key) }, null, 2) + "\n");
console.log(readFileSync("refresh.md", "utf8"));

if (process.argv.includes("--write")) {
    const evidence = evidenceAfter(previous, readings);
    writeFileSync(EVIDENCE_FILE, JSON.stringify(evidence, null, 2) + "\n");
    writeFileSync(CHECKED_FILE, checkedSource(evidence));
    const log = existsSync(LOG_FILE) ? readFileSync(LOG_FILE, "utf8") : "";
    writeFileSync(LOG_FILE, logAfter(log, readings, previous));
}
