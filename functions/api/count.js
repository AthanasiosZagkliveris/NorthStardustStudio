/*
    PROTOTYPE (proposal M1): adds 1 to a daily total. No row per person, no IP address kept: the country is Cloudflare's reading
    of the request. Only the app's own address may send (its Origin), only the listed events and values are kept.
*/
const EVENTS = ["opened", "installed", "first-organisation", "system-completed", "document-exported"];
const PLACES = ["browser", "installed"];
const SOURCES = ["play", "msstore", "apple"];
const DETAILS = ["identity", "brand", "business", "strategy", "business-plan", "canvas", "summary", "forecast", "funding-request", "financial-plan"];
const GROUPS = ["phone", "tablet", "laptop", "monitor"];
const ORIGIN = "https://app.northstardust.studio";

const reply = status => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
    if (!env.BETA_DB) return reply(503);
    if (request.headers.get("Origin") !== ORIGIN) return reply(403);
    const text = await request.text();
    if (text.length > 512) return reply(413);
    let c;
    try { c = JSON.parse(text); } catch { return reply(400); }
    if (!c || !EVENTS.includes(c.event) || !PLACES.includes(c.place) || !GROUPS.includes(c.group)
        || !Number.isInteger(c.weeksSinceFirst) || c.weeksSinceFirst < 0 || c.weeksSinceFirst > 520
        || (c.source != null && !SOURCES.includes(c.source)) || (c.detail != null && !DETAILS.includes(c.detail))
        || typeof c.version !== "string" || !/^[0-9a-z.\-]{1,20}$/.test(c.version)) return reply(400);
    const country = typeof request.cf?.country === "string" ? request.cf.country : "XX";
    const day = new Date().toISOString().slice(0, 10);
    await env.BETA_DB.prepare("CREATE TABLE IF NOT EXISTS counts (day TEXT, event TEXT, place TEXT, grp TEXT, country TEXT, version TEXT, source TEXT, detail TEXT, weeks INTEGER, n INTEGER NOT NULL, PRIMARY KEY (day, event, place, grp, country, version, source, detail, weeks))").run();
    await env.BETA_DB.prepare("INSERT INTO counts VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 1) ON CONFLICT DO UPDATE SET n = n + 1")
        .bind(day, c.event, c.place, c.group, country, c.version, c.source ?? "", c.detail ?? "", c.weeksSinceFirst).run();
    return reply(204);
}
