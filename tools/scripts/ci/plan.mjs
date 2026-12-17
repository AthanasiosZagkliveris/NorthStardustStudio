/*
    WHICH CHECK JOBS A PULL REQUEST STARTS (owner, 2026-12-12: "do also online research regarding other smart and efficient ways to optimise and speed up the
    checks on Github"; AI 3, "Continuous integration", "Only the parts with work"). The owner's plan runs 20 jobs at once (docs.github.com, "Actions
    limits", job concurrency: Free, 20); a pull request asked for 23 and its parts waited up to 20 minutes for a machine while each one's work took 4. So
    one small job plans first and starts only the parts that have work: a layout part with no row at its sizes, or a screen part with nothing to draw, is
    not started at all (a matrix read from this job's output: docs.github.com, "Running variations of jobs in a workflow", fromJSON).

    After main moves (AI 3, "After main moves"): a part that was green on the head before this push, when the push only took main in, re-checks only what
    both the pull request and main's new commits reach (parts.mjs, bothSides). A part this plan left out of a head counts as green there: the plan goes back
    through the heads that only took main in, to the last one where the part ran (at most 20 heads).

        node tools/scripts/ci/plan.mjs layout     the layout parts, as a matrix
        node tools/scripts/ci/plan.mjs screens    the screen parts, as a matrix
    On main after a merge (push, layout only): the merged change with main's commits it never took in, where both reach (parts.mjs, afterMerge).
    (env: EVENT_NAME, EVENT_ACTION, BEFORE, PR_HEAD, PR_NUMBER, PR_BODY, BASE_REF, GITHUB_REPOSITORY, GITHUB_TOKEN; writes matrix=, count= and stale= to
    GITHUB_OUTPUT)

    A run replaced while it waited its turn (layout.yml and screens.yml run one at a time, queue: max; owner, 2026-12-16): the pull request closed, its
    head moved on, or (screens) its description changed. It starts no part and writes stale=1, and its result job fails: the newer run gives the result.
*/

import { execSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const kind = process.argv[2];
const { EVENT_NAME, EVENT_ACTION, BEFORE, PR_HEAD, PR_NUMBER, PR_BODY, BASE_REF = "main", GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env;
process.env.CHECK_BASE ??= "HEAD^1";
if (PR_HEAD) process.env.CHECK_PR_HEAD ??= PR_HEAD;

/** Every part, in the workflows' order (layout.yml's layout, screens.yml's screens). */
const LAYOUT = [
    { part: "desktop" },
    { part: "phone", walk: "pages" },
    { part: "phone", walk: "places" },
    { part: "sideways" },
    { part: "tablet-upright" },
    { part: "tablet" },
    { part: "laptop", walk: "pages" },
    { part: "laptop", walk: "places" },
    { part: "window" },
];
const SCREENS = [["phone upright", "light"], ["phone sideways", "light"], ["tablet upright", "light"], ["tablet sideways", "light"], ["laptop", "light"], ["laptop", "dark"], ["laptop", "sepia"]]
    .flatMap(([size, themes]) => [1, 2].map(shard => ({ screen: { size, themes }, shard })));
const all = kind === "layout" ? LAYOUT : SCREENS;
const nameOf = entry => kind === "layout"
    ? "layout (" + entry.part + (entry.walk ? ", " + entry.walk : "") + ")"
    : "screens (" + entry.screen.size + ", " + entry.screen.themes + ", part " + entry.shard + ")";

const git = command => {
    try {
        return execSync("git " + command, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
        return null;
    }
};
const say = line => {
    console.error(line);
    if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, line + "\n\n");
};
const done = (entries, reason, stale = false) => {
    say(reason);
    say(entries.length + " of " + all.length + " parts start: " + (entries.map(nameOf).join("; ") || "none") + ".");
    const line = "matrix=" + JSON.stringify({ include: entries }) + "\ncount=" + entries.length + "\nstale=" + (stale ? "1" : "") + "\n";
    if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, line);
    else process.stdout.write(line);
    process.exit(0);
};

// STILL THE NEWEST RUN? (Read live; when the API does not answer, the run goes on.)
if (EVENT_NAME === "pull_request" && PR_NUMBER && GITHUB_TOKEN) {
    const response = await fetch("https://api.github.com/repos/" + GITHUB_REPOSITORY + "/pulls/" + PR_NUMBER, {
        headers: { Authorization: "Bearer " + GITHUB_TOKEN, Accept: "application/vnd.github+json" },
    }).catch(() => null);
    const pull = response?.ok ? await response.json() : null;
    if (pull) {
        const why = pull.state !== "open" ? "the pull request is " + pull.state
            : PR_HEAD && pull.head?.sha !== PR_HEAD ? "its head moved on to " + String(pull.head?.sha).slice(0, 7)
            : kind === "screens" && PR_BODY !== undefined && (pull.body ?? "") !== PR_BODY ? "its description changed"
            : "";
        if (why) done([], "A newer run replaces this one: " + why + ".", true);
    }
}

// ON MAIN, AFTER A MERGE (layout only; 2026-12-17): the merged pull request's change with main's commits it never took in, where both reach (parts.mjs,
// afterMerge). A commit no pull request brought checks every part.
if (EVENT_NAME === "push" && kind === "layout") {
    const sha = git("rev-parse HEAD");
    const response = await fetch("https://api.github.com/repos/" + GITHUB_REPOSITORY + "/commits/" + sha + "/pulls", {
        headers: { Authorization: "Bearer " + GITHUB_TOKEN, Accept: "application/vnd.github+json" },
    }).catch(() => null);
    const pull = response?.ok ? (await response.json()).find(entry => entry.merged_at) : null;
    const head = pull && git("fetch -q origin pull/" + pull.number + "/head") !== null ? git("rev-parse FETCH_HEAD") : null;
    const fork = head && git("merge-base " + head + " HEAD^1");
    if (!fork) done(all.map(entry => ({ ...entry, since: "", after: "" })), "A commit on main no pull request brought (or its head could not be read): every part.");
    if (fork === git("rev-parse HEAD^1")) done([], "Pull request " + pull.number + " held every commit of main when it merged: its own checks stand.");
    process.env.CHECK_AFTER_MERGE = fork;
    say("Pull request " + pull.number + " left main at " + fork.slice(0, 7) + ": its change and main's commits since then, where both reach.");
}

if (EVENT_NAME !== "pull_request" && EVENT_NAME !== "push") done(all.map(entry => ({ ...entry, since: "", after: "" })), "Started by hand: every part.");

const parts = await import("../layout-check/parts.mjs");
const own = parts.changedFiles();

// THE GREEN HEAD OF EACH PART: the head before this push, when the push only took main in; or further back, through heads that only took main in, where
// the part was planned out.
const onlyTookMain = head => {
    const second = git("rev-parse " + head + "^2");
    return Boolean(second) && git("merge-base --is-ancestor " + second + " origin/" + BASE_REF + " && echo yes") === "yes";
};
const runsOn = async sha => {
    const response = await fetch("https://api.github.com/repos/" + GITHUB_REPOSITORY + "/commits/" + sha + "/check-runs?per_page=100", {
        headers: { Authorization: "Bearer " + GITHUB_TOKEN, Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return null;
    const latest = new Map();
    for (const run of (await response.json()).check_runs ?? []) {
        const seen = latest.get(run.name);
        if (!seen || String(run.started_at) > String(seen.started_at)) latest.set(run.name, run);
    }
    return latest;
};
const greenSince = new Map();
const newCommit = EVENT_ACTION === "synchronize" && BEFORE && !/^0+$/.test(BEFORE) && PR_HEAD;
if (newCommit && git("rev-parse " + PR_HEAD + "^1") === git("rev-parse " + BEFORE) && onlyTookMain(PR_HEAD)) {
    let head = BEFORE;
    const open = new Set(all.map(nameOf));
    for (let step = 0; step < 20 && open.size && head; step += 1) {
        const runs = await runsOn(head);
        if (!runs) break;
        for (const name of [...open]) {
            const run = runs.get(name);
            if (!run) continue;
            if (run.status === "completed" && run.conclusion === "success") greenSince.set(name, head);
            open.delete(name);
        }
        if (!onlyTookMain(head)) break;
        head = git("rev-parse " + head + "^1");
    }
}

if (kind === "layout") {
    const { sizesUsed } = await import("../layout-check/rules.mjs");
    // (run.mjs, CHECK_PART: the sizes each part walks.)
    const PARTS = {
        desktop: () => false,
        phone: size => /^phone/.test(size),
        sideways: size => size === "sideways",
        "tablet-upright": size => size === "tablet-upright",
        tablet: size => /^tablet/.test(size) && size !== "tablet-upright",
        laptop: size => /^laptop/.test(size),
        window: size => /^window/.test(size),
    };
    const used = sizesUsed();
    const plans = new Map();
    const planFor = since => {
        if (!plans.has(since)) {
            if (since) process.env.CHECK_SINCE_GREEN = since;
            else delete process.env.CHECK_SINCE_GREEN;
            plans.set(since, parts.rowsForRun());
        }
        return plans.get(since);
    };
    const entries = [];
    for (const entry of LAYOUT) {
        const since = greenSince.get(nameOf(entry)) ?? "";
        const { rows, drawn } = planFor(since);
        const sizes = parts.GROUP_SIZES.filter(size => used.includes(size) && PARTS[entry.part](size));
        const kinds = entry.walk === "places" ? ["place"] : entry.walk === "pages" ? ["page", "layer", "set"] : ["page", "layer", "place", "set"];
        const work = entry.part === "desktop" ? drawn.length > 0 : rows.some(row => kinds.includes(row.on) && row.sizes.some(size => sizes.includes(size)));
        if (work) entries.push({ ...entry, since, after: process.env.CHECK_AFTER_MERGE ?? "" });
    }
    done(entries, process.env.CHECK_AFTER_MERGE ? "On main after the merge: only what both sides reach." : greenSince.size ? "Main taken in on green heads (" + [...new Set(greenSince.values())].map(sha => sha.slice(0, 7)).join(", ") + "): only what both sides reach." : "The pull request's own change.");
}

// THE SCREENS: none where the change draws nothing (the files no row reads, parts.mjs); a part green before main was taken in keeps that result unless the
// two sides meet (parts.mjs --both).
const NOT_DRAWN = [/^docs\//, /^(?!src\/assets\/).*\.md$/, /\.test\.tsx?$/, /^src\/framework\/.*\.json$/, /\.snap$/, /^\.github\//, /^tools\/(?!scripts\/layout-check\/)/, /^src-tauri\//, /^functions\//];
if (!own.some(file => !NOT_DRAWN.some(pattern => pattern.test(file)))) done([], "No drawn file changed: the screens are main's.");
const redraws = new Map();
const entries = [];
for (const entry of SCREENS) {
    const since = greenSince.get(nameOf(entry));
    if (since) {
        if (!redraws.has(since)) redraws.set(since, execSync("node tools/scripts/layout-check/parts.mjs --both " + since, { encoding: "utf8" }).trim() === "redraw");
        if (!redraws.get(since)) continue;
    }
    entries.push(entry);
}
done(entries, greenSince.size ? "Main taken in on green heads: parts drawn again only where both sides meet." : "The pull request's own change.");
