// @vitest-environment node
import { describe, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { onRequestPost } from "../../functions/api/count.js";

/** D1's prepare/bind/run over a real SQLite database in memory. */
function fakeD1() {
    const db = new DatabaseSync(":memory:");
    return { db, prepare: sql => { let args = []; const s = { bind: (...a) => { args = a; return s; }, run: async () => db.prepare(sql).run(...args) }; return s; } };
}
const send = (env, body, origin = "https://app.northstardust.studio") => onRequestPost({ env, request: Object.assign(
    new Request("https://app.northstardust.studio/api/count", { method: "POST", headers: { Origin: origin }, body: JSON.stringify(body) }), { cf: { country: "GB" } }) });
const ok = { event: "opened", place: "installed", group: "laptop", weeksSinceFirst: 0, version: "1.0.0" };

describe("the receiver", () => {
    it("keeps only totals: two openings make one row with 2, and no address", async () => {
        const env = { BETA_DB: fakeD1() };
        expect((await send(env, ok)).status).toBe(204);
        expect((await send(env, ok)).status).toBe(204);
        const rows = env.BETA_DB.db.prepare("SELECT * FROM counts").all();
        expect(rows).toHaveLength(1);
        expect(rows[0].n).toBe(2);
        expect(rows[0].country).toBe("GB");
        expect(Object.keys(rows[0])).not.toContain("ip");
    });
    it("refuses other sites, unknown events, extra free text and identifiers", async () => {
        const env = { BETA_DB: fakeD1() };
        expect((await send(env, ok, "https://evil.example")).status).toBe(403);
        expect((await send(env, { ...ok, event: "clicked" })).status).toBe(400);
        expect((await send(env, { ...ok, detail: "Aoife's bike van" })).status).toBe(400);
        expect((await send(env, { ...ok, version: "a".repeat(40) })).status).toBe(400);
    });
});
