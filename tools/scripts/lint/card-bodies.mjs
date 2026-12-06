/**
 * THE CARD-BODY LINT (Research 20, the Figma way, step 5; owner, 2026-12-05: "each kind owned by one component"): a card says what it holds as data and ONE body
 * draws it (src/components/interview/cards/CardBody.tsx). An editor that draws a card's parts by hand -- a field (`FieldRow`, `BusinessField`, `FieldBand`), its
 * Notes (`OptionalNote`), a line (`Line`), a box (`EngagementBoxes`, `EngagementBox`) or a section in bands (`BandSection`, `EngagementBands`) -- is a second body.
 *
 * The cards not moved yet stand in the baseline, each with how many parts it still draws by hand. The number only goes down: a file beyond its number, or a file
 * not in the baseline that draws a part, fails; a file below its number fails too, until the baseline is written again, so the list always says what is left.
 *
 *   npm run lint:cards             fail on a change from the baseline
 *   npm run lint:cards:baseline    record what the editors hold now (only after a card was moved onto CardBody)
 *   node tools/scripts/lint/card-bodies.mjs --all   list every place
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const EDITORS = path.join(ROOT, "src/components/interview/editors");
const BASELINE = fileURLToPath(new URL("./card-bodies-baseline.json", import.meta.url));

/** The parts CardBody draws: an editor that writes one of these tags draws a card's part by hand. */
const PARTS = ["FieldRow", "BusinessField", "FieldBand", "OptionalNote", "Line", "EngagementBoxes", "EngagementBox", "BandSection", "EngagementBands"];
const TAG = new RegExp("<(" + PARTS.join("|") + ")(?=[\\s/>]|$)", "g");

/** The files that are the parts themselves (their own markup), not cards. */
const OWNERS = new Set(["engagement/EngagementCard.tsx"]);

function files(dir) {
    return readdirSync(dir).flatMap(name => {
        const full = path.join(dir, name);
        return statSync(full).isDirectory() ? files(full) : /\.tsx$/.test(name) && !/\.test\.tsx$/.test(name) ? [full] : [];
    });
}

/** Each editor file -> the places it draws a part by hand. */
function places() {
    const found = {};
    for (const file of files(EDITORS)) {
        const name = path.relative(EDITORS, file).split(path.sep).join("/");
        if (OWNERS.has(name)) {
            continue;
        }
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, at) => {
            for (const match of line.matchAll(TAG)) {
                (found[name] ??= []).push((at + 1) + ": <" + match[1]);
            }
        });
    }
    return found;
}

const found = places();
const counts = Object.fromEntries(Object.entries(found).map(([name, list]) => [name, list.length]).sort(([a], [b]) => a.localeCompare(b)));

if (process.argv.includes("--write-baseline")) {
    writeFileSync(BASELINE, JSON.stringify(counts, null, 4) + "\n");
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    console.log("Baseline written: " + total + " parts drawn by hand in " + Object.keys(counts).length + " files.");
    process.exit(0);
}

if (process.argv.includes("--all")) {
    for (const [name, list] of Object.entries(found)) {
        console.log(name + "\n  " + list.join("\n  "));
    }
}

const baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
const problems = [];
for (const name of new Set([...Object.keys(baseline), ...Object.keys(counts)])) {
    const now = counts[name] ?? 0;
    const was = baseline[name] ?? 0;
    if (now > was) {
        problems.push(name + ": " + now + " parts drawn by hand, " + (now - was) + " beyond the baseline. Describe the card as data and let CardBody draw it.\n  " + (found[name] ?? []).join("\n  "));
    } else if (now < was) {
        problems.push(name + ": " + now + " parts drawn by hand, " + (was - now) + " fewer than the baseline. Run npm run lint:cards:baseline so the list says what is left.");
    }
}
const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
}
console.log(total + " parts still drawn by hand in " + Object.keys(counts).length + " files, as the baseline says.");
