/*
    THE SCREEN SNAPSHOT (owner, 2026-11-10: "optimise the app and the folders ... avoid any mistakes"): the final style of every element the app
    draws, on every Foundation page, in every section tile's dialog and in the floating cards its tiles open, for both examples, in the three reading modes,
    and on every page of every other System (the light page; --foundation for the Foundation pages only). Taken before and after a
    change that must not change the screen (CSS moved between files, a component split), the two snapshots must be the same; any element whose
    style differs is listed, with its path and what changed.

        node tools/scripts/layout-check/style-snapshot.mjs --out exports/snapshots/before.json
        node tools/scripts/layout-check/style-snapshot.mjs --out exports/snapshots/after.json
        node tools/scripts/layout-check/style-snapshot.mjs --compare exports/snapshots/before.json exports/snapshots/after.json

    --size 412x915 takes it in another window (a phone's: the phone's own layout, 1440 x 1000 by default); --base URL against another server
    (a built copy under `npx vite preview`, so a snapshot of the code before a change and one after can be taken side by side).

    It needs the dev server (npm run dev, http://localhost:1420). An element is named by its place in the page (its tags, classes and position
    among its siblings), so the names stay the same while the markup does; each element's computed values are kept whole, so a difference is
    shown property by property. exports/ is ignored by git.
*/

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "playwright";
import { ALL_SYSTEMS, EXAMPLES, PAGES, openPage, pagesOf, seedExample } from "./run.mjs";

const arg = name => (process.argv.includes("--" + name) ? process.argv[process.argv.indexOf("--" + name) + 1] : null);
const base = arg("base") ?? "http://localhost:1420";
const [sizeWidth, sizeHeight] = (arg("size") ?? "1440x1000").split("x").map(Number);
// --themes light,dark picks the reading modes (all three by default); --examples quillfield picks the examples by name (both by default).
const THEMES = (arg("themes") ?? "light,dark,sepia").split(",");
const EXAMPLE_FILTER = arg("examples")?.split(",");
const PROPS = [
    "display", "position", "box-sizing", "width", "height", "min-width", "max-width", "min-height", "max-height",
    "margin-top", "margin-right", "margin-bottom", "margin-left", "padding-top", "padding-right", "padding-bottom", "padding-left",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-top-style", "border-top-color",
    "border-right-color", "border-bottom-color", "border-left-color", "border-top-left-radius", "border-top-right-radius",
    "border-bottom-right-radius", "border-bottom-left-radius", "outline-style", "outline-width", "outline-color", "outline-offset",
    "color", "background-color", "background-image", "box-shadow", "opacity", "filter", "transform", "z-index", "overflow-x", "overflow-y",
    "font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-decoration-line",
    "text-underline-offset", "text-decoration-thickness", "text-underline-position", "text-align", "white-space", "flex-direction", "flex-wrap", "justify-content", "align-items", "row-gap", "column-gap",
    "grid-template-columns", "grid-template-rows", "visibility", "cursor"
];

// ---- compare two snapshots -------------------------------------------------------------------------------------------------
if (process.argv.includes("--compare")) {
    const i = process.argv.indexOf("--compare");
    const [a, b] = [JSON.parse(readFileSync(process.argv[i + 1], "utf8")), JSON.parse(readFileSync(process.argv[i + 2], "utf8"))];
    let differences = 0;
    const scenes = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const scene of scenes) {
        const [x, y] = [a[scene] ?? {}, b[scene] ?? {}];
        if (!a[scene] || !b[scene]) {
            console.log("scene only in " + (a[scene] ? "the first" : "the second") + ": " + scene);
            differences++;
            continue;
        }
        for (const key of new Set([...Object.keys(x), ...Object.keys(y)])) {
            if (x[key] === y[key]) continue;
            differences++;
            if (differences > 60) continue;
            if (!x[key] || !y[key]) {
                console.log(scene + "\n  " + key + ": only in " + (x[key] ? "the first" : "the second"));
                continue;
            }
            const [p, q] = [x[key].split("|"), y[key].split("|")];
            const changed = PROPS.map((prop, n) => (p[n] !== q[n] ? "    " + prop + ": " + p[n] + " -> " + q[n] : null)).filter(Boolean);
            console.log(scene + "\n  " + key + "\n" + changed.join("\n"));
        }
    }
    console.log(differences === 0 ? "The two snapshots are the same." : differences + " difference(s).");
    process.exit(differences === 0 ? 0 : 1);
}

// ---- take a snapshot -------------------------------------------------------------------------------------------------------
const out = arg("out");
if (!out) {
    console.log("usage: --out FILE | --compare FIRST SECOND");
    process.exit(1);
}
const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {});
const snapshot = {};

/** A page of its own (a browser context of its own: its own storage), with the same clock and no transitions, so two runs of the same code are the same. */
const newPage = async () => {
    const context = await browser.newContext({ viewport: { width: sizeWidth, height: sizeHeight } });
    // (The same screen on every run: one fixed clock, so a "Recorded" date is always the same width, and no transition or animation caught half-way.)
    await context.clock.setFixedTime(new Date("2026-11-10T12:00:00"));
    await context.addInitScript(() => {
        const still = () => { const style = document.createElement("style"); style.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }"; document.head.appendChild(style); };
        if (document.head) still(); else document.addEventListener("DOMContentLoaded", still);
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    return page;
};

/** Every drawn element under `rootSelector`, named by its path, with its computed values joined in PROPS order. */
const take = (page, rootSelector) => page.evaluate(async ([selector, props]) => {
    // (The fonts first: a box measured while a font still loads is a pixel or two short, and two runs would differ by the page's timing.)
    // (Every face the app declares, loaded: `ready` alone only waits for a face already asked for, and a dialog that first uses one -- Inter 600 for the
    // tile titles -- was once read in the fallback font on one side and in Inter on the other: "Electricity" 85.30 px against 86.67 px, ten tile titles
    // flagged at tablet sideways on PR 773, which drew nothing there.)
    await Promise.all([...document.fonts].map(face => face.load().catch(() => null)));
    await document.fonts.ready;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    // (Then the phone scroll markers: usePhonePage places each one a frame after the page changes, so on a busy CI machine a snapshot taken
    // just after a dialog opened caught a marker mid-way -- Strategic Period, phone sideways, 228px then 162px -- and flagged a change on PRs
    // that drew nothing. Wait until two reads a few frames apart agree, at most about a second; no marker = no wait.)
    const markers = () => [...document.querySelectorAll(".phone-scroll-marker, .phone-scroll-marker-thumb")]
        .map(m => { const r = m.getBoundingClientRect(); const s = getComputedStyle(m); return [r.top, r.left, r.width, r.height, s.transform, s.opacity, s.display].join(","); })
        .join(";");
    const frames = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 60))));
    for (let tries = 0, before = markers(); before && tries < 12; tries++) {
        await frames();
        const after = markers();
        if (after === before) break;
        before = after;
    }
    const root = document.querySelector(selector) ?? document.body;
    const name = element => {
        const parts = [];
        for (let e = element; e && e !== document.body; e = e.parentElement) {
            const same = e.parentElement ? [...e.parentElement.children].filter(c => c.tagName === e.tagName) : [e];
            const classes = [...e.classList].filter(c => !/^(is-|jump-|data-)/.test(c)).sort().join(".");
            parts.unshift(e.tagName.toLowerCase() + (classes ? "." + classes : "") + (same.length > 1 ? ":" + same.indexOf(e) : ""));
        }
        return parts.join(">");
    };
    const result = {};
    for (const element of [root, ...root.querySelectorAll("*")]) {
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        const style = getComputedStyle(element);
        result[name(element)] = props.map(prop => style.getPropertyValue(prop)).join("|");
    }
    return result;
}, [rootSelector, PROPS]);

/** One page: the page, every section tile's dialog in turn and (with `cards`) the floating cards its tiles open, in each of `themes`. */
async function shoot(page, sceneBase, themes, cards) {
    // (The page settles first: the footer's Back measures its room again up to 1.5s after the page is drawn (AppFooter), so two runs agree.)
    await page.waitForTimeout(1600);
    for (const theme of themes) {
        await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), theme);
        await page.mouse.move(1, 1);
        await page.waitForTimeout(250);
        const scene = sceneBase + " | " + theme;
        // (Measured once more on a settled page, with its fonts in: the footer's Back and the tiles fit themselves on a resize; on a busy machine the
        // Back once measured before the type had arrived.)
        await page.evaluate(() => document.fonts?.ready).catch(() => {});
        await page.evaluate(() => window.dispatchEvent(new Event("resize")));
        await page.waitForTimeout(250);
        snapshot[scene] = await take(page, "body");
        const tiles = await page.locator("button.section-tile[data-tile]").count();
        for (let t = 0; t < tiles; t++) {
            const tile = page.locator("button.section-tile[data-tile]").nth(t);
            const id = await tile.getAttribute("data-tile");
            await tile.evaluate(node => node.click());
            await page.waitForTimeout(450);
            await page.mouse.move(1, 1);
            if (await page.locator(".section-tile-overlay").count()) {
                snapshot[scene + " | tile " + id] = await take(page, ".section-tile-overlay");
            }
            await page.keyboard.press("Escape");
            await page.waitForTimeout(300);
            // THE FLOATING CARDS the tile opens from its list (the first three of each tile), in the light page.
            if (cards && theme === "light") {
                // (The list stands in the tile's slot, over the tile button.)
                const links = page.locator(".section-tile-slot:has(button.section-tile[data-tile='" + id + "']) .section-tile-link");
                const count = Math.min(3, await links.count());
                for (let l = 0; l < count; l++) {
                    const name = ((await links.nth(l).textContent()) ?? "").trim().slice(0, 40);
                    await links.nth(l).evaluate(node => node.click());
                    await page.waitForTimeout(500);
                    await page.mouse.move(1, 1);
                    if (await page.locator(".floating-card-host").count()) {
                        snapshot[scene + " | tile " + id + " | card " + l + " " + name] = await take(page, ".section-tile-overlay");
                    }
                    await page.keyboard.press("Escape");
                    await page.waitForTimeout(300);
                }
            }
        }
    }
}

/** The Landing page, the Notes panel (opened from the Menu over the first Foundation page), the Workbook and the Settings. */
async function shootApp(page, exampleName) {
    const still = async () => { await page.mouse.move(1, 1); await page.waitForTimeout(450); };
    for (const [path, name] of [["/", "Landing"], ["/workbook", "Workbook"], ["/settings", "Settings"]]) {
        await page.goto(base + path);
        // (A page loaded on demand (the Workbook) draws after its code arrives.)
        await page.waitForLoadState("networkidle").catch(() => {});
        await page.waitForTimeout(1000);
        // (The Landing page draws its seeded Organisation selected; on a busy machine it once drew before the selection arrived, so it waits for it,
        // and opens once more where it is still missing.)
        const selected = () => page.waitForFunction(() => !document.querySelector(".organization-row") || document.querySelector(".organization-row-selected"), null, { timeout: 5000 }).then(() => true, () => false);
        if (name === "Landing" && !(await selected())) {
            await page.reload();
            await page.waitForLoadState("networkidle").catch(() => {});
            if (!(await selected())) {
                console.error("\nthe Landing page drew no Organisation selected: " + exampleName);
            }
        }
        await still();
        snapshot[exampleName + " | " + name + " | light"] = await take(page, "body");
    }
    const [system, names] = PAGES[0];
    if (await openPage(page, base, system, names[0])) {
        await page.getByRole("button", { name: "Menu" }).first().click();
        await page.waitForTimeout(250);
        await page.getByRole("menuitem", { name: /^Notes/ }).first().evaluate(node => node.click()).catch(() => page.locator("[aria-label^='Notes,']").first().evaluate(node => node.click()));
        await still();
        snapshot[exampleName + " | Notes over " + names[0] + " | light"] = await take(page, "body");
    }
}
/** THE DIALOGS ONE LEVEL DOWN (Research 20, step 3: rules only these draw went untested): the Strategic Period's Roadmap and each Theme, each Segment's
    Relationship offerings, its Channels & Journey by Journey Stage with each stage's table, and each channel's first subchannel card; the light page.
    (Four jobs, one `part` each -- strategy, relationships, stages, subchannels -- so they run side by side: as one job it took three of the five minutes
    of a screen size, owner 2026-12-11 "Is there any way to speed up the screen comparison?".) */
async function shootDeep(page, exampleName, part) {
    const click = async selector => {
        const target = page.locator(selector).first();
        if (!(await target.count())) return false;
        await target.evaluate(node => node.click());
        await page.waitForTimeout(600);
        await page.mouse.move(1, 1);
        return true;
    };
    const grab = async name => {
        await page.evaluate(() => document.fonts?.ready).catch(() => {});
        if (await page.locator(".section-tile-overlay").count()) {
            snapshot[exampleName + " | " + name + " | light"] = await take(page, "body");
        } else {
            console.error("\nnot opened: " + exampleName + " " + name);
        }
    };
    const escape = async () => { await page.keyboard.press("Escape"); await page.waitForTimeout(350); };
    const nested = async () => {
        await page.locator(".section-tile-overlay button.section-tile[data-tile]").first().waitFor({ timeout: 5000 }).catch(() => {});
        return page.locator(".section-tile-overlay button.section-tile[data-tile]").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-tile")));
    };
    // (Once more where the first try finds no page or no tiles: the first page after a cold start can still be drawing.)
    const open = async (system, pageName) => {
        for (let attempt = 0; attempt < 2; attempt++) {
            if (await openPage(page, base, system, pageName) && await page.locator("button.section-tile[data-tile]").first().waitFor({ timeout: 8000 }).then(() => true, () => false)) {
                await page.waitForTimeout(1000);
                return true;
            }
        }
        console.error("\nnot opened: " + exampleName + " " + pageName);
        return false;
    };
    // The Strategic Period: the Roadmap and each Theme.
    const period = "button.section-tile[data-tile='strategy-foundation-3']";
    if (part === "strategy") {
        if (!(await open("Strategy System", "Strategy System"))) return;
        await click(period);
        for (const id of await nested()) {
            if (!(await click(".section-tile-overlay button.section-tile[data-tile='" + id + "']"))) continue;
            await grab("Strategic Period > " + id);
            await escape();
            if (!(await page.locator(".section-tile-overlay").count())) await click(period);
        }
        return;
    }
    // Foundation & Engagement, for each Segment.
    if (!(await open("Business System", "Foundation & Engagement"))) return;
    const segments = await page.locator("button.section-tile[data-tile$=':relationships']").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-tile")));
    for (const relationships of segments) {
        const reopen = () => click("button.section-tile[data-tile='" + relationships + "']");
        if (part === "relationships") {
            // (From a fresh page for each Segment: the previous Segment's last dialog may still be open.)
            await open("Business System", "Foundation & Engagement");
            await reopen();
            for (const id of await nested()) {
                // (The page opened afresh for each offering: an offering left open keeps the next one from opening.)
                await open("Business System", "Foundation & Engagement");
                await reopen();
                if (!(await click(".section-tile-overlay button.section-tile[data-tile='" + id + "']"))) continue;
                await grab("Relationship > " + id);
                // (Its relationship types' cards, opened from the dialog's links.)
                const typeLinks = await page.locator(".section-tile-overlay .section-tile-link").count();
                for (let l = 0; l < Math.min(typeLinks, 3); l++) {
                    await page.locator(".section-tile-overlay .section-tile-link").nth(l).evaluate(node => node.click()).catch(() => {});
                    await page.waitForTimeout(600);
                    await page.mouse.move(1, 1);
                    if (await page.locator(".floating-card-host .business-relationship-stage-row").count()) {
                        await grab("Relationship > " + id + " | type " + l);
                        await escape();
                    }
                }
            }
        }
        const channels = relationships.replace(":relationships", ":channels");
        const byStage = async () => {
            await click("button.section-tile[data-tile='" + channels + "']");
            await page.locator(".section-tile-overlay label:has-text('Journey Stages')").first().click().catch(() => {});
            await page.waitForTimeout(600);
        };
        if (part === "stages") {
            await open("Business System", "Foundation & Engagement");
            await byStage();
            await grab("Channels by stage " + channels);
            for (const id of await nested()) {
                if (!(await click(".section-tile-overlay button.section-tile[data-tile='" + id + "']"))) continue;
                await grab("Stage > " + id);
                await escape();
                if (!(await page.locator(".section-tile-overlay").count())) await byStage();
            }
        }
        // Each channel's first subchannel card, from the dialog by channel.
        if (part !== "subchannels") continue;
        await open("Business System", "Foundation & Engagement");
        const byChannel = () => click("button.section-tile[data-tile='" + channels + "']");
        await byChannel();
        for (const id of await nested()) {
            // (The page opened afresh for each: a card's Escape leaves its channel's own dialog open.)
            await open("Business System", "Foundation & Engagement");
            await byChannel();
            const link = page.locator(".section-tile-overlay .section-tile-slot:has(button.section-tile[data-tile='" + id + "']) .section-tile-link").first();
            if (!(await link.count())) continue;
            await link.evaluate(node => node.click());
            await page.waitForTimeout(600);
            await page.mouse.move(1, 1);
            if (await page.locator(".business-subchannel-card").count()) await grab("Subchannel card > " + id);
        }
    }
}
/** FIELDS IN THE NOTES (the orange outline a field linked from the Notepad carries, notepad.css): every field of the first Foundation page and of its tiles'
    dialogs linked from one note, the page and each dialog taken again; the light page. */
async function shootNoted(page, exampleName) {
    const [system, names] = PAGES[0];
    if (!(await openPage(page, base, system, names[0]))) return;
    await page.waitForTimeout(1200);
    const tiles = await page.locator("button.section-tile[data-tile]").evaluateAll(nodes => nodes.map(node => node.getAttribute("data-tile")));
    const keys = new Set(await page.evaluate(() => [...document.querySelectorAll("[data-field-key]")].map(e => e.dataset.fieldKey)));
    for (const id of tiles) {
        await page.locator("button.section-tile[data-tile='" + id + "']").evaluate(node => node.click());
        await page.waitForTimeout(450);
        (await page.evaluate(() => [...document.querySelectorAll(".section-tile-overlay [data-field-key]")].map(e => e.dataset.fieldKey))).forEach(key => keys.add(key));
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
    }
    // (The Organization the example opens: the one its first page was drawn for.)
    const organizationId = await page.evaluate(() => Object.keys(localStorage).map(key => /^northstardust-intro-seen-(.+)-\d+$/.exec(key)?.[1]).find(Boolean) ?? "");
    await page.evaluate(([org, list]) => localStorage.setItem("northstardust-notepad-default", JSON.stringify({ version: 1, notes: [{ id: "note-snapshot", organizationId: org, text: "Snapshot", createdAt: 0,
        links: list.map(key => ({ organizationId: org, kind: "field", systemNumber: Number(key.split(".")[0]) || 1, key, label: key, place: key })) }] })), [organizationId, [...keys]]);
    await openPage(page, base, system, names[0]);
    await page.waitForTimeout(1500);
    await page.mouse.move(1, 1);
    if (!(await page.locator(".is-noted").count())) {
        console.error("\nno field drawn as noted: " + exampleName);
        return;
    }
    snapshot[exampleName + " | Noted " + names[0] + " | light"] = await take(page, "body");
    for (const id of tiles) {
        await page.locator("button.section-tile[data-tile='" + id + "']").evaluate(node => node.click());
        await page.waitForTimeout(600);
        await page.mouse.move(1, 1);
        if (await page.locator(".section-tile-overlay").count()) snapshot[exampleName + " | Noted " + names[0] + " | tile " + id + " | light"] = await take(page, ".section-tile-overlay");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
    }
}
// THE JOBS: every Foundation page (three reading modes, its tiles' dialogs and floating cards), then every page of every other System (the light page), for
// both examples; checked side by side (SNAPSHOT_WORKERS, 4 by default), each in a page of its own with its example seeded afresh.
const foundationOnly = process.argv.includes("--foundation");
// (--deep takes the dialogs one level down only.)
const deepOnly = process.argv.includes("--deep");
const jobs = [];
for (const example of EXAMPLES.slice(0, 2).filter(entry => !EXAMPLE_FILTER || EXAMPLE_FILTER.some(text => entry.name.includes(text)))) {
    for (const part of ["relationships", "subchannels", "stages", "strategy"]) jobs.push({ example, deep: part });
    jobs.push({ example, noted: true });
    if (deepOnly) continue;
    for (const [system, names] of PAGES) {
        for (const pageName of names) {
            jobs.push({ example, capability: "Foundation", system, pageName, themes: THEMES, cards: true });
        }
    }
    if (!foundationOnly) {
        for (const [capability, system] of ALL_SYSTEMS.filter(([capability]) => capability !== "Foundation")) {
            jobs.push({ example, capability, system, pageName: null, themes: ["light"], cards: true });
        }
    }
    // THE APP'S OTHER LAYERS (owner, 2026-12-03: the Notes panel lost its Back while the bands were fixed, and nothing compared it): the Landing page,
    // the Notes panel over the first Foundation page, the Workbook and the Settings, in the light page.
    jobs.push({ example, app: true });
}
// THE SHARD (--shard 2/2: the second of two parts): every n-th job, so the CI draws one screen size in parts side by side (screens.yml). The jobs keep
// their order above, longest first, so each part gets its share of the long ones.
const [shardIndex, shardCount] = (arg("shard") ?? "1/1").split("/").map(Number);
const shardJobs = jobs.filter((_, n) => n % shardCount === shardIndex - 1);
jobs.length = 0;
jobs.push(...shardJobs);
let next = 0;
const worker = async () => {
    while (next < jobs.length) {
        const job = jobs[next++];
        const page = await newPage();
        // (A job that fails on a busy machine (a page that did not open in time) is taken once more, in a fresh page, so a scene is not missing by chance.)
        job.tries = (job.tries ?? 0) + 1;
        try {
            await seedExample(page, base, readFileSync(job.example.file, "utf8"));
            if (job.noted) {
                await shootNoted(page, job.example.name);
                process.stdout.write(".");
                continue;
            }
            if (job.deep) {
                await shootDeep(page, job.example.name, job.deep);
                process.stdout.write(".");
                continue;
            }
            if (job.app) {
                await shootApp(page, job.example.name);
                process.stdout.write(".");
                continue;
            }
            // (A System of another capability: its pages as its rail lists them.)
            const names = job.pageName ? [job.pageName] : await pagesOf(page, base, job.capability, job.system);
            if (!names.length && job.tries < 2) {
                throw new Error("no pages found: " + job.system);
            }
            for (const pageName of names) {
                // (Once more where the first try finds no page: the first page after a cold start can still be drawing.)
                if (!(await openPage(page, base, job.system, pageName, job.capability)) && !(await openPage(page, base, job.system, pageName, job.capability))) {
                    if (job.tries < 2) {
                        throw new Error("not found: " + job.system + " > " + pageName);
                    }
                    console.error("not found: " + job.system + " > " + pageName);
                    continue;
                }
                await shoot(page, job.example.name + " | " + job.system + " > " + pageName, job.themes, job.cards);
                process.stdout.write(".");
            }
        } catch (error) {
            if (job.tries < 2) {
                jobs.push(job);
            } else {
                console.error("\nnot taken: " + job.example.name + " " + (job.system ?? "the app's layers") + ": " + String(error).split("\n")[0]);
            }
        } finally {
            await page.context().close();
        }
    }
};
await Promise.all(Array.from({ length: Math.max(1, Number(process.env.SNAPSHOT_WORKERS ?? 4)) }, worker));
await browser.close();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(snapshot));
console.log("\n" + Object.keys(snapshot).length + " scenes, " + Object.values(snapshot).reduce((n, s) => n + Object.keys(s).length, 0) + " elements written to " + out);
