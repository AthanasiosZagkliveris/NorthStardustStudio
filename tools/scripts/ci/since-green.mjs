/*
    WAS THIS PULL REQUEST GREEN BEFORE MAIN WAS TAKEN IN? (owner, 2026-12-12: "Does the check understand if the change in the main effect the other tasks, or
    it requires all the open requests to rerun blindly?"; playbook, "Continuous integration", "After main moves"). Prints the green head's commit when all
    three hold, else nothing:
      1. the push only took main in: the new head is a merge whose first parent is the head before it and whose second parent is on main;
      2. the head before it passed this same job (its check run, by name, on that commit);
      3. the push is a new commit on the pull request (not its opening or an edited description).
    The job then re-checks only what both sides reach (parts.mjs, bothSides). Anything else: the job runs as before.

        node tools/scripts/ci/since-green.mjs          (env: EVENT_ACTION, BEFORE, PR_HEAD, BASE_REF, JOB_NAME, GITHUB_REPOSITORY, GITHUB_TOKEN)
*/

import { execSync } from "node:child_process";

const { EVENT_ACTION, BEFORE, PR_HEAD, BASE_REF = "main", JOB_NAME, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
const git = command => {
    try {
        return execSync("git " + command, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
        return null;
    }
};
const no = reason => {
    console.error("Full check: " + reason + ".");
    process.exit(0);
};

if (EVENT_ACTION !== "synchronize" || !BEFORE || /^0+$/.test(BEFORE) || !PR_HEAD) no("not a new commit on an open pull request");
if (git("rev-parse " + PR_HEAD + "^1") !== git("rev-parse " + BEFORE)) no("the new head does not follow the green head directly");
const second = git("rev-parse " + PR_HEAD + "^2");
if (!second || git("merge-base --is-ancestor " + second + " origin/" + BASE_REF + " && echo yes") !== "yes") no("the push did more than take main in");

const response = await fetch("https://api.github.com/repos/" + GITHUB_REPOSITORY + "/commits/" + BEFORE + "/check-runs?per_page=100&check_name=" + encodeURIComponent(JOB_NAME), {
    headers: { Authorization: "Bearer " + GITHUB_TOKEN, Accept: "application/vnd.github+json" },
});
if (!response.ok) no("the last run could not be read (" + response.status + ")");
const { check_runs: runs = [] } = await response.json();
const last = runs.filter(run => run.name === JOB_NAME && run.status === "completed").sort((a, b) => String(b.completed_at).localeCompare(String(a.completed_at)))[0];
if (last?.conclusion !== "success") no("\"" + JOB_NAME + "\" was not green on " + BEFORE.slice(0, 7));
console.error("Green on " + BEFORE.slice(0, 7) + "; this push only took main in.");
console.log(BEFORE);
