/*
    THE USAGE COUNTS' RECEIVER (Research 28, s4; src/services/UsageCountService.ts sends): adds 1 to a daily total in the Beta's D1
    database. No row per person, no IP address kept: the country is Cloudflare's reading of the request. Only the app's own address
    may send (its Origin), only the listed events and values are kept. Totals older than 24 months are deleted (the owner's D2).
    Cloudflare's free rate-limiting rule guards the address (10 posts in 10 seconds from one address).
*/
const EVENTS = ["opened", "active-week", "installed", "first-organisation", "system-completed", "document-exported"];
const PLACES = ["browser", "installed"];
const SOURCES = ["play", "msstore", "apple"];
const DETAILS = ["identity", "brand", "business", "strategy", "business-plan", "canvas", "summary", "forecast", "funding-request", "financial-plan"];
const GROUPS = ["phone", "tablet", "laptop", "monitor"];
const ORIGIN = "https://app.northstardust.studio";

/** How long the totals are kept: 24 months (the owner's D2, 2027-01-01), as days. */
export const KEEP_DAYS = 730;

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
    const country = typeof request.cf?.country === "string" && /^[A-Z0-9]{2}$/.test(request.cf.country) ? request.cf.country : "XX";
    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    const oldest = new Date(now.getTime() - KEEP_DAYS * 86_400_000).toISOString().slice(0, 10);
    await env.BETA_DB.prepare("CREATE TABLE IF NOT EXISTS counts (day TEXT, event TEXT, place TEXT, grp TEXT, country TEXT, version TEXT, source TEXT, detail TEXT, weeks INTEGER, n INTEGER NOT NULL, PRIMARY KEY (day, event, place, grp, country, version, source, detail, weeks))").run();
    await env.BETA_DB.prepare("INSERT INTO counts VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 1) ON CONFLICT DO UPDATE SET n = n + 1")
        .bind(day, c.event, c.place, c.group, country, c.version, c.source ?? "", c.detail ?? "", c.weeksSinceFirst).run();
    await env.BETA_DB.prepare("DELETE FROM counts WHERE day < ?1").bind(oldest).run();
    return reply(204);
}
