import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// AI 9, 3.2: every layout job has a time limit, so one hung part cannot hold the one layout slot for GitHub's 6 hours (2026-12-29, PR 830).
const jobsOf = (file: string): { name: string; body: string }[] => {
    const text = readFileSync(file, "utf8");
    const jobs = text.slice(text.indexOf("\njobs:\n"));
    const parts = jobs.split(/\n(?=  [a-z][a-z-]*:\n)/).slice(1);
    return parts.map(part => ({ name: part.slice(2, part.indexOf(":")), body: part }));
};

describe("the layout workflow stops a hung job", () => {
    it("gives every job a time limit of 30 minutes or less (2026-12-29)", () => {
        const jobs = jobsOf(".github/workflows/layout.yml");
        expect(jobs.map(job => job.name)).toEqual(["plan", "layout", "layout-result"]);
        for (const job of jobs) {
            const limit = job.body.match(/\n    timeout-minutes: (\d+)\n/);
            expect(limit, job.name).not.toBeNull();
            expect(Number(limit![1]), job.name).toBeLessThanOrEqual(30);
        }
    });
});

// AI 9, 6.3 and AI 3, "The branch rule on main": the nightly figures pull request is opened by the run's own token, so GitHub starts no pull request checks
// for it and the nightly job starts verify, layout and screens by hand (workflow_dispatch) on its branch. The two required result checks must report on
// those runs too, or the pull request waits for ever (PRs 858 and 872, 2027-01-01 and 2027-01-02).
describe("the required result checks report on a run started by hand", () => {
    it.each([
        [".github/workflows/layout.yml", "layout-result"],
        [".github/workflows/screens.yml", "screens-result"],
    ])("%s %s runs on workflow_dispatch", (file, name) => {
        const text = readFileSync(file, "utf8");
        expect(text).toMatch(/\n  workflow_dispatch:/);
        const job = jobsOf(file).find(entry => entry.name === name);
        expect(job, name).toBeDefined();
        const when = job!.body.match(/\n    if: (.+)\n/);
        expect(when, name).not.toBeNull();
        expect(when![1]).not.toMatch(/event_name == 'pull_request'/);
    });
});
