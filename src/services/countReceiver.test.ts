// @vitest-environment node
import { describe, expect, it } from "vitest";
import { KEEP_DAYS, onRequestPost } from "../../functions/api/count.js";

type Row = { day: string; event: string; place: string; grp: string; country: string; version: string; source: string; detail: string; weeks: number; n: number };

/** D1's prepare/bind/run for the receiver's three statements, over a list of rows in memory (the table's key: every column but n). */
function fakeD1(rows: Row[] = []) {
    return {
        rows,
        prepare(sql: string) {
            let args: unknown[] = [];
            const statement = {
                bind: (...values: unknown[]) => { args = values; return statement; },
                run: async () => {
                    if (sql.startsWith("INSERT")) {
                        const [day, event, place, grp, country, version, source, detail, weeks] = args as [string, string, string, string, string, string, string, string, number];
                        const same = rows.find(row => row.day === day && row.event === event && row.place === place && row.grp === grp && row.country === country
                            && row.version === version && row.source === source && row.detail === detail && row.weeks === weeks);
                        if (same) same.n += 1;
                        else rows.push({ day, event, place, grp, country, version, source, detail, weeks, n: 1 });
                    } else if (sql.startsWith("DELETE")) {
                        const oldest = args[0] as string;
                        rows.splice(0, rows.length, ...rows.filter(row => row.day >= oldest));
                    }
                }
            };
            return statement;
        }
    };
}

const send = (env: { BETA_DB?: unknown }, body: unknown, origin = "https://app.northstardust.studio") => onRequestPost({ env, request: Object.assign(
    new Request("https://app.northstardust.studio/api/count", { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) }), { cf: { country: "GB" } }) });
const ok = { event: "opened", place: "installed", group: "laptop", weeksSinceFirst: 0, version: "1a2b3c4" };

describe("the usage counts' receiver", () => {
    it("keeps only totals: two openings make one row with 2, and no address", async () => {
        const env = { BETA_DB: fakeD1() };
        expect((await send(env, ok)).status).toBe(204);
        expect((await send(env, ok)).status).toBe(204);
        expect(env.BETA_DB.rows).toHaveLength(1);
        expect(env.BETA_DB.rows[0].n).toBe(2);
        expect(env.BETA_DB.rows[0].country).toBe("GB");
        expect(Object.keys(env.BETA_DB.rows[0])).not.toContain("ip");
    });

    it("refuses other sites, unknown events, extra free text and identifiers", async () => {
        const env = { BETA_DB: fakeD1() };
        expect((await send(env, ok, "https://evil.example")).status).toBe(403);
        expect((await send(env, { ...ok, event: "clicked" })).status).toBe(400);
        expect((await send(env, { ...ok, detail: "Aoife's bike van" })).status).toBe(400);
        expect((await send(env, { ...ok, version: "a".repeat(40) })).status).toBe(400);
        expect((await send(env, { ...ok, device: "abc" })).status).toBe(204); // an unknown key is never kept
        expect(Object.keys(env.BETA_DB.rows[0])).not.toContain("device");
        expect((await send({}, ok)).status).toBe(503);
    });

    it("deletes totals older than 24 months", async () => {
        const old = new Date(Date.now() - (KEEP_DAYS + 1) * 86_400_000).toISOString().slice(0, 10);
        const kept = new Date(Date.now() - (KEEP_DAYS - 1) * 86_400_000).toISOString().slice(0, 10);
        const row = { ...ok, grp: "laptop", country: "GB", source: "", detail: "", weeks: 0, n: 3 };
        const env = { BETA_DB: fakeD1([{ ...row, day: old }, { ...row, day: kept }]) };
        expect((await send(env, ok)).status).toBe(204);
        expect(env.BETA_DB.rows.map(entry => entry.day)).not.toContain(old);
        expect(env.BETA_DB.rows.map(entry => entry.day)).toContain(kept);
        expect(KEEP_DAYS).toBe(730);
    });
});
