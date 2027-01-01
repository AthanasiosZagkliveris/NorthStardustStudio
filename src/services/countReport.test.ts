// @vitest-environment node
import { describe, expect, it } from "vitest";
import { groupsOf, mondayOf, onRequestGet, weeksOf } from "../../functions/api/report.js";

const db = (results: unknown[]) => ({ prepare: () => ({ bind: () => ({ all: async () => ({ results }) }) }) });
const get = (env: { BETA_DB?: unknown; REPORT_KEY?: string }, key?: string) => onRequestGet({ env, request: new Request("https://app.northstardust.studio/api/report",
    { headers: key === undefined ? {} : { Authorization: "Basic " + btoa("owner:" + key) } }) });

describe("the usage counts' report", () => {
    it("opens only with the key, and not at all before the key is set", async () => {
        expect((await get({ BETA_DB: db([]) }, "x")).status).toBe(503);
        const env = { BETA_DB: db([]), REPORT_KEY: "a long secret key" };
        expect((await get(env)).status).toBe(401);
        expect((await get(env, "wrong")).status).toBe(401);
        const page = await get(env, "a long secret key");
        expect(page.status).toBe(200);
        expect(page.headers.get("Cache-Control")).toBe("no-store");
        expect(await page.text()).toContain("TILES usage counts");
    });

    it("reads weeks from Monday to Sunday", () => {
        expect(mondayOf("2027-01-04")).toBe("2027-01-04");
        expect(mondayOf("2027-01-10")).toBe("2027-01-04");
        expect(mondayOf("2027-01-11")).toBe("2027-01-11");
    });

    it("gives the share of a week's new devices back in week 2", () => {
        const rows = [
            { week: "2027-01-04", event: "active-week", weeks: 0, n: 10 },
            { week: "2027-01-11", event: "active-week", weeks: 1, n: 4 },
            { week: "2027-01-11", event: "active-week", weeks: 0, n: 6 }
        ];
        const weeks = weeksOf(rows, "2027-01-12");
        const first = weeks.find(week => week.monday === "2027-01-04")!;
        expect(first.fresh).toBe(10);
        expect(first.returns[0]).toBe("40%");
        expect(first.returns[1]).toBe(""); // week 5 has not come yet
        expect(weeks[0].active).toBe(10);
    });

    it("joins groups of fewer than 5 as Other", () => {
        const rows = [{ country: "GB", n: 12 }, { country: "IE", n: 3 }, { country: "NZ", n: 1 }];
        expect(groupsOf(rows, "country")).toEqual([["GB", 12], ["Other", 4]]);
    });
});
