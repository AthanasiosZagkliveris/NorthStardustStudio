/*
    THE USAGE COUNTS' REPORT (Research 28, s4): GET /api/report on app.northstardust.studio, for the owner alone. It asks for the
    key REPORT_KEY (a secret of the Cloudflare Pages project) by the browser's own sign-in box (HTTP Basic, any name), and answers
    503 until the key is set. It reads the daily totals count.js keeps and shows, by week (Monday to Sunday), the new devices,
    active devices, openings, installs, the share of each week's new devices back in weeks 2, 5 and 13, and the steps from the
    first Organisation to an exported document; then the last four weeks by screen group, place, country, version and store.
    A group of fewer than 5 joins "Other", so no small group stands out.
*/

/** The weeks the report shows. */
export const WEEKS = 26;
/** The least a group shows alone. */
export const LEAST_GROUP = 5;
/** The returns shown: weeks 2, 5 and 13 (weeksSinceFirst 1, 4 and 12). */
const RETURNS = [[2, 1], [5, 4], [13, 12]];

const DAY = 86_400_000;

/** The Monday of a day ("2027-01-06" is in the week of "2027-01-04"). */
export function mondayOf(day) {
    const date = new Date(day + "T00:00:00Z");
    return new Date(date.getTime() - ((date.getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10);
}

const weekAfter = (monday, weeks) => new Date(new Date(monday + "T00:00:00Z").getTime() + weeks * 7 * DAY).toISOString().slice(0, 10);

const escape = text => String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Whether two texts are the same, in a time that does not tell how much of them matched. */
function same(a, b) {
    const left = new TextEncoder().encode(a);
    const right = new TextEncoder().encode(b);
    let differ = left.length ^ right.length;
    for (let i = 0; i < Math.max(left.length, right.length); i++) differ |= (left[i] ?? 0) ^ (right[i] ?? 0);
    return differ === 0;
}

function signedIn(request, key) {
    const given = request.headers.get("Authorization") ?? "";
    if (!given.startsWith("Basic ")) return false;
    let words = "";
    try { words = atob(given.slice(6)); } catch { return false; }
    return same(words.slice(words.indexOf(":") + 1), key);
}

/** Totals by a column, groups under LEAST_GROUP joined as "Other", largest first. */
export function groupsOf(rows, column) {
    const totals = new Map();
    rows.forEach(row => totals.set(row[column] || "none", (totals.get(row[column] || "none") ?? 0) + row.n));
    const shown = [];
    let other = 0;
    [...totals.entries()].sort((a, b) => b[1] - a[1]).forEach(([name, n]) => { if (n < LEAST_GROUP) other += n; else shown.push([name, n]); });
    if (other > 0) shown.push(["Other", other]);
    return shown;
}

/** The weekly table's rows, newest week first. */
export function weeksOf(rows, today) {
    const sum = (monday, event, weeks) => rows
        .filter(row => row.week === monday && row.event === event && (weeks === undefined || row.weeks === weeks))
        .reduce((total, row) => total + row.n, 0);
    const lastMonday = mondayOf(today);
    const out = [];
    for (let back = 0; back < WEEKS; back++) {
        const monday = weekAfter(lastMonday, -back);
        const fresh = sum(monday, "active-week", 0);
        const returns = RETURNS.map(([, later]) => {
            const backThen = sum(weekAfter(monday, later), "active-week", later);
            return weekAfter(monday, later) > lastMonday || fresh === 0 ? "" : Math.round(100 * backThen / fresh) + "%";
        });
        out.push({
            monday, fresh, active: sum(monday, "active-week"), opened: sum(monday, "opened"), installed: sum(monday, "installed"), returns,
            first: sum(monday, "first-organisation"), completed: sum(monday, "system-completed"), exported: sum(monday, "document-exported")
        });
    }
    return out;
}

function page(rows, today) {
    const weeks = weeksOf(rows, today);
    const recent = rows.filter(row => row.week >= weekAfter(mondayOf(today), -3) && row.event === "active-week");
    const table = (caption, head, body) => "<table><caption>" + escape(caption) + "</caption><thead><tr>" + head.map(cell => "<th>" + escape(cell) + "</th>").join("")
        + "</tr></thead><tbody>" + body.map(cells => "<tr>" + cells.map(cell => "<td>" + escape(cell) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
    const weekly = table("By week (Monday to Sunday)",
        ["Week", "New devices", "Active devices", "Openings", "Installs", "Back in week 2", "Back in week 5", "Back in week 13", "First Organisation", "Systems completed", "Documents exported"],
        weeks.map(w => [w.monday, w.fresh, w.active, w.opened, w.installed, ...w.returns, w.first, w.completed, w.exported]));
    const groups = [["Screen group", "grp"], ["Browser or installed", "place"], ["Country", "country"], ["Version", "version"], ["Store", "source"]]
        .map(([caption, column]) => table(caption + ", active devices, last 4 weeks", [caption, "Devices"], groupsOf(recent, column))).join("");
    const documents = table("Documents exported, last 4 weeks", ["Document", "Exports"],
        groupsOf(rows.filter(row => row.week >= weekAfter(mondayOf(today), -3) && row.event === "document-exported"), "detail"));
    return "<!DOCTYPE html><html lang=\"en-GB\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><meta name=\"viewport\" content=\"width=device-width\">"
        + "<title>TILES usage counts</title><style>body{font:16px/1.5 system-ui,sans-serif;margin:24px;color:#0f172a}table{border-collapse:collapse;margin:0 0 24px}"
        + "caption{text-align:left;font-weight:600;padding:0 0 8px}th,td{border:1px solid #cbd5e1;padding:4px 12px;text-align:right}th:first-child,td:first-child{text-align:left}</style></head>"
        + "<body><h1>TILES usage counts</h1><p>Devices, not people: a founder on a phone and a laptop counts twice. Groups of fewer than " + LEAST_GROUP + " join Other.</p>"
        + weekly + groups + documents + "</body></html>";
}

export async function onRequestGet({ request, env }) {
    const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'" };
    if (!env.BETA_DB || !env.REPORT_KEY) return new Response(null, { status: 503, headers });
    if (!signedIn(request, env.REPORT_KEY)) {
        return new Response(null, { status: 401, headers: { ...headers, "WWW-Authenticate": "Basic realm=\"TILES report\", charset=\"UTF-8\"" } });
    }
    const today = new Date().toISOString().slice(0, 10);
    const from = weekAfter(mondayOf(today), -(WEEKS + 13));
    let results = [];
    try {
        ({ results } = await env.BETA_DB.prepare("SELECT day, event, place, grp, country, version, source, detail, weeks, n FROM counts WHERE day >= ?1").bind(from).all());
    } catch {
        results = []; // (No count has come yet: the table is made by the first.)
    }
    const rows = results.map(row => ({ ...row, week: mondayOf(row.day) }));
    return new Response(page(rows, today), { status: 200, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
