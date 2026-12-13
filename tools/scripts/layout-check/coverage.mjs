/*
    WHICH LAYOUT RULE HAS A CHECK (Research 20, section 4, step 2: "Every Design 2 row has a check id, or a note why a picture covers it").

    Reads every row of the tables of Design 2 (docs/08-design/02-layout-rules.md) sections 1, 3, 4, 5 and 6 -- the Tokens of section 2 are checked by `npm run tokens:check`,
    the open questions of section 20 are not rules yet -- and names, for each, the rows of the rule table (rules.mjs) whose `doc` quotes it, and what
    rules.mjs's COVERED says of it (the probe's rulebook, the Screens comparison, a test). A row with neither is listed under "No check yet".

        node tools/scripts/layout-check/coverage.mjs           writes docs/10-testing/02-layout-rule-coverage.md
        node tools/scripts/layout-check/coverage.mjs --check   fails where the document is not what it would write (npm run docs:check)
*/

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { RULES, COVERED } from "./rules.mjs";

const ROOT = new URL("../../../", import.meta.url);
const OUT = new URL("docs/10-testing/02-layout-rule-coverage.md", ROOT);

/** The rows of Design 2's tables, by section: [section, the row's name]. A table's header row (the one over its |---| line) is not a rule. */
export function ai9Rows(text = readFileSync(new URL("docs/08-design/02-layout-rules.md", ROOT), "utf8")) {
    const rows = [];
    let section = "";
    const lines = text.split("\n");
    lines.forEach((line, at) => {
        const heading = /^## (\d+)\./.exec(line);
        if (heading) {
            section = heading[1];
        }
        if (!line.startsWith("| ") || /^\|\s*-/.test(line) || /^\|\s*-/.test(lines[at + 1] ?? "")) {
            return;
        }
        const name = line.split("|")[1].trim();
        if (["1", "3", "4", "5", "6"].includes(section) && name) {
            rows.push([section, name]);
        }
    });
    return rows;
}

const plain = name => name.replace(/\*\*/g, "").replace(/`/g, "");

export function coverage() {
    return ai9Rows().map(([section, name]) => {
        const words = plain(name);
        const ids = RULES.filter(row => row.doc.includes("\"" + words + "\"")).map(row => row.id);
        const elsewhere = COVERED[words] ?? null;
        return { section, name: words, ids: [...new Set(ids)], elsewhere };
    });
}

export function write() {
    const rows = coverage();
    const cell = text => text.replace(/\|/g, "\\|");
    const guarded = row => !row.ids.length && /^Screens/.test(row.elsewhere ?? "");
    const checked = rows.filter(row => (row.ids.length || row.elsewhere) && !guarded(row));
    const screens = rows.filter(guarded);
    const open = rows.filter(row => !row.ids.length && !row.elsewhere);
    const lines = [
        "# 2. Layout rule coverage",
        "",
        "Status: **generated**, written 2026-12-03, by `node tools/scripts/layout-check/coverage.mjs` from Design 2 (`docs/08-design/02-layout-rules.md`) and the rule table (`tools/scripts/layout-check/rules.mjs`); do not edit it by hand. Which written layout rule has a check (Research 20, section 4, step 2). The rows are the rows of Design 2's tables in sections 1, 3, 4, 5 and 6; the tokens of section 2 are checked by `npm run tokens:check`.",
        "",
        "Every check id is a row of the rule table; the walker (`walk.mjs`) runs it on every page and layer at the sizes the row names. \"Elsewhere\" names the probe's rulebook (`layout-probe.js`, the desktop widths), the Screens comparison of every pull request (`screens.mjs`: every element's final style at phone upright, sideways and laptop against main), or a test.",
        "",
        "**" + rows.length + " rows: " + checked.length + " have a check that measures the rule; " + screens.length + " are guarded by the Screens comparison only (a change to them fails a pull request that does not name it, but nothing measures the rule itself); " + open.length + " have neither yet.**",
        "",
        "## Checked",
        "",
        "| Design 2 | Rule | Check ids | Elsewhere |",
        "|---|---|---|---|",
        ...checked.map(row => "| s" + row.section + " | " + cell(row.name) + " | " + (row.ids.map(id => "`" + id + "`").join(", ") || "") + " | " + cell(row.elsewhere ?? "") + " |"),
        "",
        "## Guarded by the Screens comparison only",
        "",
        "| Design 2 | Rule | Why a measure is not needed, or what is still to write |",
        "|---|---|---|",
        ...screens.map(row => "| s" + row.section + " | " + cell(row.name) + " | " + cell(row.elsewhere.replace(/^Screens:?\s*/, "")) + " |"),
        "",
        "## No check yet",
        "",
        "| Design 2 | Rule |",
        "|---|---|",
        ...open.map(row => "| s" + row.section + " | " + cell(row.name) + " |"),
        ""
    ];
    return lines.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const text = write();
    if (process.argv.includes("--check")) {
        let now = "";
        try { now = readFileSync(OUT, "utf8"); } catch {}
        if (now !== text) {
            console.error("docs/10-testing/02-layout-rule-coverage.md is not what coverage.mjs writes: run node tools/scripts/layout-check/coverage.mjs");
            process.exit(1);
        }
        console.log("The layout rule coverage matches Design 2 and the rule table.");
    } else {
        writeFileSync(OUT, text);
        console.log("Wrote docs/10-testing/02-layout-rule-coverage.md");
    }
}
