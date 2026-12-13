/*
    THE SCREEN COMPARISON (Research 20, step 1; owner, 2026-12-03: "Already you pass every time more than 2000 tests!"): every element the app draws, on
    every page, dialog and floating card, the dialogs one level down (since 2026-12-05: the Strategy Roadmap and Themes, the Relationship offerings, the
    Journey Stage tables, each channel's first subchannel card), the Landing page, the Notes panel, the Workbook and the Settings, taken by style-snapshot.mjs from main and from
    the change, at the screen sizes below, and compared. Every place whose look changed is listed by screen size, so a change that reaches a place it was
    not aimed at (a phone fix that moves the laptop, a band fix that breaks the Notes header) is seen before the owner sees it.

        node tools/scripts/layout-check/screens.mjs --before http://localhost:1421 --after http://localhost:1420
        node tools/scripts/layout-check/screens.mjs --sizes "laptop" --themes dark --shard 1/2      (one part of the CI run: one size, one reading mode, half its jobs)

    THE SCOPE a pull request declares, in its description, one line:

        Screens: phone upright, phone sideways, laptop        (the sizes it means to change, tablet upright and tablet sideways too; or "Screens: none")

    The run fails when a size changes that the line does not name, or when anything changes and there is no such line. The list is written to
    exports/screens/report.md (and to the job's summary in CI); the snapshots stay in exports/screens/.
*/

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const arg = name => (process.argv.includes("--" + name) ? process.argv[process.argv.indexOf("--" + name) + 1] : null);
const before = arg("before") ?? "http://localhost:1421";
const after = arg("after") ?? "http://localhost:1420";
const out = fileURLToPath(new URL("../../../exports/screens/", import.meta.url));
const snapshotScript = fileURLToPath(new URL("./style-snapshot.mjs", import.meta.url));

/** The screen sizes of the layout rules (Design 2, section 4): their name in the scope line, the window, the reading modes taken. The tablets (2026-12-06,
 *  Research 20): 768 x 1024 upright and 1024 x 768 sideways, the sizes between a phone and a laptop where a change aimed at either can land unseen. */
const SIZES = [
    { name: "phone upright", size: "412x915", themes: "light" },
    { name: "phone sideways", size: "915x412", themes: "light" },
    { name: "tablet upright", size: "768x1024", themes: "light" },
    { name: "tablet sideways", size: "1024x768", themes: "light" },
    { name: "laptop", size: "1440x900", themes: "light,dark,sepia" }
];
const only = arg("sizes")?.split(",").map(text => text.trim());
// (One CI part takes one size, and the laptop one reading mode a part (screens.yml): --themes names the modes this run takes.)
const themesOnly = arg("themes");
// (MAIN'S SNAPSHOTS KEPT (owner, 2026-12-10: "Is there any way to speed it up?"): with --before-snapshots DIR, main's drawing of a size is read from DIR when it
// is there -- the CI keeps it in a cache under main's commit and this script's own hash -- and taken and written there when it is not, so a pull request
// draws only its own side.)
const beforeDir = arg("before-snapshots");
// (THE SHARD (owner, 2026-12-11: "Is there any way to speed up the screen comparison?"): --shard 1/2 draws the first of two parts of each size, so the CI
// draws a size on two machines side by side (screens.yml); main and the change are drawn in the same part, so they compare place by place.)
const shard = arg("shard");
const shardName = shard ? "-part" + shard.replace("/", "of") : "";

mkdirSync(out, { recursive: true });
const report = [];
const changedSizes = [];
for (const { name, size, themes } of SIZES.filter(entry => !only || only.includes(entry.name))) {
    // (Main, then the change: one at a time, so neither draws on a busy machine and the tiles fit themselves the same way in both; the CI parts run side
    // by side instead, screens.yml.)
    const taken = themesOnly ?? themes;
    const files = [];
    for (const [which, url] of [["before", before], ["after", after]]) {
        const kept = which === "before" && beforeDir ? beforeDir.replace(/\/?$/, "/") + size + "-" + taken.replace(/,/g, "-") + shardName + ".json" : null;
        if (kept && existsSync(kept)) {
            files.push(JSON.parse(readFileSync(kept, "utf8")));
            continue;
        }
        if (which === "after" && process.argv.includes("--snapshot-only")) {
            continue;
        }
        const file = kept ?? out + size + "-" + taken.replace(/,/g, "-") + shardName + "-" + which + ".json";
        if (kept) mkdirSync(beforeDir, { recursive: true });
        execFileSync(process.execPath, [snapshotScript, "--base", url, "--size", size, "--themes", taken, "--examples", "quillfield", ...(shard ? ["--shard", shard] : []), "--out", file], { stdio: ["ignore", "ignore", "inherit"] });
        files.push(JSON.parse(readFileSync(file, "utf8")));
    }
    // (--snapshot-only: main's run on main itself (screens.yml, main-snapshots), keeping its snapshots for the pull requests; nothing to compare.)
    if (files.length < 2) {
        continue;
    }
    // (A value that names the server (a cursor image's address) is read without it: the two servers run on two ports.)
    const [a, b] = files.map(snapshot => JSON.parse(JSON.stringify(snapshot).replace(/https?:\/\/localhost:\d+/g, "")));
    const places = [];
    const oneSided = [];
    for (const scene of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const [x, y] = [a[scene], b[scene]];
        // (A place taken in one run only (a page removed or added, or one that did not open in time) is listed apart: it is not compared.)
        if (!x || !y) {
            oneSided.push(scene.replace(/^[^|]*\| /, "") + (x ? " (main only)" : " (this change only)"));
            continue;
        }
        const keys = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(key => x[key] !== y[key]);
        if (keys.length) {
            places.push({ scene: scene.replace(/^[^|]*\| /, ""), count: keys.length, sample: keys.slice(0, 3).map(key => key.split(">").slice(-2).join(" > ") + (x[key] && y[key] ? "" : x[key] ? " (gone)" : " (new)")) });
        }
    }
    report.push("### " + name + " (" + size + (themesOnly ? ", " + themesOnly : "") + (shard ? ", part " + shard.replace("/", " of ") : "") + ")", "");
    if (oneSided.length) {
        report.push("Not compared, taken in one run only: " + oneSided.join("; ") + ".", "");
    }
    if (!places.length) {
        report.push("No change.", "");
        continue;
    }
    changedSizes.push(name);
    report.push(places.length + " place(s) changed:", "");
    for (const place of places.slice(0, 80)) {
        report.push("- **" + place.scene + "**: " + place.count + " element(s), e.g. " + place.sample.map(text => "`" + text.slice(-90) + "`").join(", "));
    }
    if (places.length > 80) {
        report.push("- and " + (places.length - 80) + " more");
    }
    report.push("");
}

// THE SCOPE the pull request declares.
const line = /^\s*Screens:\s*(.+)$/im.exec(process.env.PR_BODY ?? "");
const declared = line ? line[1].toLowerCase().split(",").map(text => text.trim()).filter(Boolean) : null;
const outside = declared ? changedSizes.filter(size => !declared.includes(size)) : changedSizes;
const verdict = !changedSizes.length ? "No screen changed."
    : !declared ? "Screens changed (" + changedSizes.join(", ") + ") and the pull request names none: add a line \"Screens: " + changedSizes.join(", ") + "\" to its description once each place listed is meant."
    : outside.length ? "Changed outside the declared screens (" + declared.join(", ") + "): " + outside.join(", ") + "."
    : "Every change is on a declared screen (" + declared.join(", ") + "); each place listed is to be checked before the change is reported done.";
const text = ["## Screen comparison with main", "", verdict, "", ...report].join("\n");
writeFileSync(out + "report.md", text);
if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, text + "\n");
}
console.log(text);
process.exit(process.env.PR_BODY === undefined || !outside.length ? 0 : 1);
