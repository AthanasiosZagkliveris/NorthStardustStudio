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
