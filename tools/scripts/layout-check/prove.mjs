/*
    EVERY CHECK CAN FAIL (Research 20, section 4, after step 5, 2026-12-06): a check that never fails proves nothing. For each row of the rule table that has a
    fault in faults.mjs, the walker (walk.mjs) runs that row alone, at one size, on the pages the fault names, with the fault put into the app on purpose -- a
    style sheet, or a script that keeps changing what the app draws. The row must then find it. A row that stays quiet under its own fault is reported: its
    check is blind and must be mended.

    Run with the dev server up:  node tools/scripts/layout-check/prove.mjs   (PROVE_RULES=line-1px,tile-owner to prove some rows; PROVE_JOBS=4 at once)
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { EXAMPLES } from "./run.mjs";
import { RULES } from "./rules.mjs";
import { FAULTS } from "./faults.mjs";
import { walkRules } from "./walk.mjs";

/** Proves one fault: its rows run with it put in; each row it names must find something. */
export async function proveFault(browser, base, example, fault) {
    // (A fault may need the example to hold what it breaks: a payment plan switched on.)
    const found = await walkRules(browser, base, fault.seed ? fault.seed(example) : example, { sizes: [fault.size], pages: fault.pages, only: fault.rules, inject: { css: fault.css ?? "", js: typeof fault.js === "function" ? "(" + fault.js + ")()" : fault.js ?? "" } });
    return fault.rules.map(id => ({ id, size: fault.size, caught: found.filter(finding => finding.id === id).length, first: found.find(finding => finding.id === id) }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
    const base = process.env.BASE_URL ?? "http://localhost:1420";
    const example = readFileSync(EXAMPLES.find(entry => !entry.pages && entry.name.includes("lumen")).file, "utf8");
    const wanted = process.env.PROVE_RULES?.split(",").map(entry => entry.trim()).filter(Boolean);
    const faults = FAULTS.filter(fault => !wanted || fault.rules.some(id => wanted.includes(id)));
    const unknown = faults.flatMap(fault => fault.rules).filter(id => !RULES.some(row => row.id === id));
    if (unknown.length) {
        console.error("Faults name rows the rule table does not hold: " + unknown.join(", "));
        process.exit(1);
    }
    const results = [];
    const queue = faults.slice();
    const jobs = Number(process.env.PROVE_JOBS ?? 4);
    await Promise.all(Array.from({ length: jobs }, async () => {
        for (let fault = queue.shift(); fault; fault = queue.shift()) {
            const proved = await proveFault(browser, base, example, fault).catch(error => fault.rules.map(id => ({ id, size: fault.size, caught: 0, error: String(error).slice(0, 200) })));
            for (const result of proved) {
                results.push(result);
                console.log((result.caught ? "caught " : "BLIND  ") + result.id + " (" + result.size + ")" + (result.first ? ": " + result.first.page + ": " + String(result.first.detail).slice(0, 90) : result.error ? ": " + result.error : ""));
            }
        }
    }));
    await browser.close();
    const blind = results.filter(result => !result.caught);
    const walked = RULES.filter(row => row.on !== "desktop");
    const without = walked.filter(row => !FAULTS.some(fault => fault.rules.includes(row.id)));
    console.error(results.length - blind.length + " rows caught their fault, " + blind.length + " blind" + (wanted ? "" : "; " + without.length + " walked rows have no fault yet: " + without.map(row => row.id).join(", ")));
    process.exit(blind.length ? 1 : 0);
}
