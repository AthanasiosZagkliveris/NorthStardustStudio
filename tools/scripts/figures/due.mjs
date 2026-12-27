/**
 * THE FIGURES DUE FOR REVIEW (Research 25 s5.4; owner, 2026-12-14 08:03 UTC+2: "the app could update these information faster"): every row of the figures
 * register (src/framework/engine/legal/LegalFigures.ts) whose review day has come. Each is read again from its source, its values and `checked` updated, and
 * merged; the installed app takes it with the next deploy. The nightly run (nightly.yml) opens one issue, or adds to the open one, while any row is due.
 *
 *   node tools/scripts/figures/due.mjs          lists the rows due as Markdown; exit 3 when there is any (an error exits 1, so a fault is never read as "due")
 *   node tools/scripts/figures/due.mjs --date=YYYY-MM-DD   as on that day
 */
import { figuresDue, nextReview } from "../../../src/framework/engine/legal/LegalFigures.ts";
import { holidayListReview, holidayListsDue } from "../../../src/framework/engine/legal/PublicHolidays.ts";

const day = process.argv.find(arg => arg.startsWith("--date="))?.slice(7) ?? new Date().toISOString().slice(0, 10);
const due = figuresDue(day);
// (The public holidays register's lists, read again on their own review day: PublicHolidays.ts, Questions 19 s4.14.)
const holidaysDue = holidayListsDue(day);

if (due.length === 0 && holidaysDue.length === 0) {
    console.log("No figure is due for review on " + day + ".");
    process.exit(0);
}
console.log((due.length + holidaysDue.length) + " figure" + (due.length + holidaysDue.length === 1 ? " is" : "s are") + " due for review on " + day + " (src/framework/engine/legal/LegalFigures.ts; Research 25 s5.4):");
console.log("");
console.log("| Figure | Countries | Due | Last checked | Source |");
console.log("|---|---|---|---|---|");
// (Rows read from one page on one day are one line: the US states, say.)
const lines = new Map();
for (const figure of due) {
    const key = [figure.label, figure.id, nextReview(figure), figure.checked, figure.source.url].join("|");
    lines.set(key, [...(lines.get(key) ?? []), figure.country]);
}
for (const list of holidaysDue) {
    const key = ["Public holidays", "public-holidays", holidayListReview(list), list.checked, list.source.url].join("|");
    lines.set(key, [...(lines.get(key) ?? []), list.id]);
}
for (const [key, countries] of lines) {
    const [label, id, when, checked, url] = key.split("|");
    console.log("| " + label + " (`" + id + "`) | " + countries.join(", ") + " | " + when + " | " + checked + " | " + url + " |");
}
console.log("");
console.log("Read each source again, add the new dated value (keep the old ones), set `checked` to the day of reading, and merge.");
process.exit(3);
process.exit(1);
