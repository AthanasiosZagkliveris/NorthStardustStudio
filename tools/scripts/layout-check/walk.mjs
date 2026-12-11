/*
    THE WALKER (Research 20, section 4, step 2, 2026-12-03): one walk a screen size runs every row of the rule table (rules.mjs) on what it opens.

    At each size a row asks for, in a browser context of that size (touch where the size is a phone's), with the example seeded once:
      1. the places (the Capability pages, the Workbook, the Handbook, the Settings): each place's act once;
      2. every page of every Foundation System, by the name its Pages rail gives it (pagesOf): the page rows, then, where a layer row asks for the size,
         every master tile's dialog and, in it, the first card or dialog and every Roadmap: the layer rows on each;
      3. the set rows: what every page gave, compared.
    A measure or an act shared by several rows runs once on each thing; its findings are kept for the rows that apply at the size, and a finding no row of
    its measure names is itself a finding. Before 2026-12-03 the same layers were opened by five walks (phone-rhythm.mjs, wide-passes.mjs, checkPhoneLayers,
    checkDialogTouchScroll, checkPhonePages), each on six pages and running its own rules only.

    Run alone, with the dev server up:  node tools/scripts/layout-check/walk.mjs   (CHECK_EXAMPLES=lumen, CHECK_SIZES=phone,sideways, CHECK_PAGES=Financials, CHECK_THEME=dark)
    run.mjs runs it with the first example.
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedExample, openPage, pagesOf, ALL_SYSTEMS, EXAMPLES } from "./run.mjs";
import { SIZES, RULES, rowOf, sizesUsed } from "./rules.mjs";
import * as actsModule from "./acts.mjs";

const ACTS = new Set(Object.values(actsModule));

const agreed = () => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} };
const LAYERS = ".section-tile-overlay, .floating-card-host";

/** Runs each distinct measure or act of `rows` once on what is open, and keeps the findings of the rows that apply. */
async function runRows(page, ctx, rows, sizeName) {
    const found = [];
    if (process.env.CHECK_VERBOSE) {
        console.error(sizeName + " | " + (ctx.where ?? "places") + " | " + rows.map(row => row.id).join(" "));
    }
    for (const by of [...new Set(rows.map(row => row.by))]) {
        const own = RULES.filter(row => row.by === by);
        const results = ACTS.has(by) ? await by(page, ctx) : await page.evaluate(by);
        for (const finding of results ?? []) {
            const row = rowOf(finding, rows.filter(other => other.by === by)) ?? rowOf(finding, own);
            if (!row) {
                found.push({ ...finding, id: "unlisted", rule: "a finding names a row of the rule table", detail: "\"" + finding.rule + "\": " + (typeof finding.detail === "string" ? finding.detail : JSON.stringify(finding.detail)) });
            } else if (rows.includes(row)) {
                found.push({ id: row.id, ...finding });
            }
            // (A finding of a row that does not run here -- another size, or the other kind -- is left out: its measure also finds the rows that do.)
        }
    }
    return found;
}

/** The pages of every Foundation System, by name ([system, page name]), read from the app at this size. */
async function foundationPages(page, base) {
    const out = [];
    for (const [capability, system] of ALL_SYSTEMS.filter(([capability]) => capability === "Foundation")) {
        const names = await pagesOf(page, base, capability, system);
        for (const name of names.length ? names : [system]) {
            out.push([system, name]);
        }
    }
    return out;
}

// (`steps`: "places" or "pages" walks only that step -- CI's phone and laptop parts in two jobs each, side by side (CHECK_WALK; 2026-12-11, the tests review: the places
// took a third of the laptop's walk); the set rows read the pages, so they stay with "pages". Without it, both.)
export async function walkRules(browser, base, example, { sizes = sizesUsed(), pages: pageFilter, slow = 1, only = null, inject = null, steps = null } = {}) {
    const failures = [];
    for (const sizeName of sizes.filter(name => SIZES[name])) {
        const size = SIZES[sizeName];
        const rowsOf = on => RULES.filter(row => row.on === on && row.sizes.includes(sizeName) && (!only || only.includes(row.id)));
        // (A set row with `layer` reads its looks in each layer the walk opens; the others on each page.)
        const pageRows = [...rowsOf("page"), ...rowsOf("set").filter(row => !row.layer)];
        const layerRows = [...rowsOf("layer"), ...rowsOf("set").filter(row => row.layer)];
        const placeRows = steps === "pages" ? [] : rowsOf("place");
        if (steps === "places") {
            pageRows.length = 0;
            layerRows.length = 0;
        }
        // (A size where no row picked for this run applies (CHECK_CHANGED, parts.mjs) is not opened at all.)
        if (!pageRows.length && !layerRows.length && !placeRows.length) {
            continue;
        }
        // (A browser context as the walk's own: its size, the terms agreed, and a fault put in on purpose. A place that changes the Organisation opens one of
        // its own (ctx.freshPage), so the pages after it see the example as it was.)
        const newContext = async () => {
            const made = await browser.newContext({ viewport: { width: size.width, height: size.height }, ...(size.touch ? { isMobile: true, hasTouch: true } : {}) });
            await made.addInitScript(agreed);
            // (CHECK_THEME=dark or sepia walks the pages in that reading mode, as ThemeService keeps it.)
            if (process.env.CHECK_THEME) await made.addInitScript(theme => { try { localStorage.setItem("northstardust-theme", theme); } catch { /* none */ } }, process.env.CHECK_THEME);
            // (A fault put in on purpose (prove.mjs): a style sheet, last in the page, and a script that keeps changing what the app draws, on every page the
            // walk opens. A string is a style sheet alone.)
            if (inject) {
                const { css = "", js = "" } = typeof inject === "string" ? { css: inject } : inject;
                await made.addInitScript(({ css, js }) => {
                    const add = () => {
                        if (css) {
                            const style = document.createElement("style");
                            style.dataset.prove = "";
                            // (Twice: as a sheet of its own, and in the app's first layer, where its !important outranks the app's layered !important.)
                            style.textContent = css + "\n@layer app {\n" + css + "\n}";
                            document.head.append(style);
                        }
                        if (js) {
                            const fault = new Function(js);
                            setInterval(() => { try { fault(); } catch { /* (the fault's page is not open yet) */ } }, 100);
                        }
                    };
                    document.head ? add() : document.addEventListener("DOMContentLoaded", add);
                }, { css, js });
            }
            return made;
        };
        // (Every page the walk opens, a place's own fresh page too, waits its time times `slow` after the fonts are ready: a fresh page that did not
        // missed its page on a busy CI machine, "the page did not open".)
        const steady = made => {
            const waitOnce = made.waitForTimeout.bind(made);
            made.waitForTimeout = async milliseconds => {
                await made.evaluate(() => document.fonts?.ready).catch(() => {});
                await waitOnce(Math.round(milliseconds * slow));
            };
            return made;
        };
        const context = await newContext();
        const page = steady(await context.newPage());
        const facts = new Map();
        let cdp = null, picture = null;
        const ctx = {
            size, base, example,
            freshPage: async () => steady(await (await newContext()).newPage()),
            cdp: async () => cdp ??= await context.newCDPSession(page),
            picturePage: async () => picture ??= await context.newPage(),
            fact: (name, where, value) => { if (!facts.has(name)) { facts.set(name, new Map()); } facts.get(name).set(where, value); }
        };
        const fail = where => finding => failures.push({ page: where, width: size.width, height: size.height, ...finding, ...(finding.width ? { width: finding.width } : {}) });
        const layers = () => page.evaluate(selector => document.querySelectorAll(selector).length, LAYERS);
        const close = async () => {
            for (let guard = 0; guard < 4 && (await layers()) > 0; guard++) {
                if (size.touch) {
                    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
                } else {
                    await page.keyboard.press("Escape");
                }
                await page.waitForTimeout(400);
            }
        };
        try {
            await seedExample(page, base, example);
            // 1. The places.
            if (placeRows.length && !pageFilter) {
                for (const found of await runRows(page, ctx, placeRows, sizeName)) {
                    fail(found.page ?? "?")(found);
                }
            }
            // 2. The pages and their layers.
            if (pageRows.length || layerRows.length) {
                for (const [system, name] of await foundationPages(page, base)) {
                    if (pageFilter && !pageFilter.some(text => name.includes(text) || system.includes(text))) {
                        continue;
                    }
                    if (!(await openPage(page, base, system, name))) {
                        continue;
                    }
                    await page.waitForTimeout(800);
                    const where = system + " › " + name.replace(/\\/g, "");
                    Object.assign(ctx, { system, name, where, reopen: false });
                    (await runRows(page, ctx, pageRows, sizeName)).forEach(fail(where));
                    if (ctx.reopen) {
                        await openPage(page, base, system, name);
                        await page.waitForTimeout(600);
                    }
                    if (!layerRows.length) {
                        continue;
                    }
                    const masterRows = layerRows;
                    const subRows = layerRows.filter(row => !row.master);
                    const count = await page.evaluate(() => document.querySelectorAll(".section-tile").length);
                    for (let at = 0; at < count; at++) {
                        await close();
                        // (Tapped on the phone, as a finger does: a tap leaves what it pressed focused.)
                        const tile = await page.evaluate(index => {
                            const node = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                            if (!node) {
                                return null;
                            }
                            node.scrollIntoView({ block: "center" });
                            const rect = node.getBoundingClientRect();
                            return { x: rect.left + rect.width / 2, y: rect.top + Math.min(rect.height / 2, 40), title: (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40) };
                        }, at);
                        if (!tile) {
                            continue;
                        }
                        if (size.tap) {
                            await page.touchscreen.tap(tile.x, tile.y);
                        } else {
                            await page.evaluate(index => [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index]?.click(), at);
                        }
                        await page.waitForTimeout(1000);
                        if ((await layers()) === 0) {
                            continue;
                        }
                        const here = where + " › " + tile.title;
                        Object.assign(ctx, { where: here });
                        (await runRows(page, ctx, masterRows, sizeName)).forEach(fail(here));
                        // (In the layer: its first tile, and every Roadmap.)
                        const subs = await page.evaluate(() => {
                            const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                            const tiles = layer ? [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length) : [];
                            return tiles.map((t, index) => ({ index, name: (t.getAttribute("aria-label") ?? t.textContent ?? "").split(",")[0].trim().slice(0, 40) })).filter((t, index) => index === 0 || /roadmap/i.test(t.name));
                        });
                        for (const sub of subs) {
                            const before = await layers();
                            await page.evaluate(index => {
                                const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                                const node = layer && [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length)[index];
                                node?.scrollIntoView({ block: "center" });
                                node?.click();
                            }, sub.index);
                            await page.waitForTimeout(1100);
                            await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => undefined);
                            if ((await layers()) > before) {
                                const there = here + " › " + sub.name;
                                Object.assign(ctx, { where: there });
                                (await runRows(page, ctx, subRows, sizeName)).forEach(fail(there));
                                await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
                                await page.waitForTimeout(500);
                            }
                        }
                    }
                    await close();
                }
            }
            // 3. The set rows: one look on every page of the size.
            for (const row of steps === "places" ? [] : rowsOf("set")) {
                const seen = facts.get(row.fact);
                if (seen && new Set(seen.values()).size > 1) {
                    fail("every page")({ id: row.id, rule: row.rule, detail: [...seen].map(([where, look]) => where + ": " + look).join("; ") });
                }
            }
        } finally {
            await context.close();
        }
    }
    return failures;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
    const base = process.env.BASE_URL ?? "http://localhost:1420";
    const wanted = (process.env.CHECK_EXAMPLES ?? "lumen").split(",");
    const sizes = process.env.CHECK_SIZES?.split(",").map(entry => entry.trim()).filter(Boolean);
    const pages = process.env.CHECK_PAGES?.split(",").map(entry => entry.trim()).filter(Boolean);
    const failures = [];
    for (const example of EXAMPLES.filter(entry => !entry.pages && wanted.some(word => entry.name.includes(word)))) {
        const only = process.env.CHECK_RULES?.split(",").map(entry => entry.trim()).filter(Boolean) ?? null;
        const found = await walkRules(browser, base, readFileSync(example.file, "utf8"), { ...(sizes ? { sizes } : {}), pages, slow: Number(process.env.CHECK_SLOW ?? 1), only, inject: process.env.CHECK_INJECT ?? null, steps: process.env.CHECK_WALK || null });
        failures.push(...found.map(failure => ({ example: example.name, ...failure })));
    }
    await browser.close();
    for (const failure of failures) {
        console.log(JSON.stringify(failure));
    }
    console.error(failures.length + " findings.");
    process.exit(failures.length ? 1 : 0);
}
