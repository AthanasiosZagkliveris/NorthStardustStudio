/*
    THE COLOUR CENSUS (Interface 13, "Colours"; owner, 2026-12-09: "Document properly, all the colours for the whole app" ... "I meant check the whole app,
    so to have a guide to follow and refer"): opens every place, every page of every Foundation System, every master tile's dialog and the first card in it,
    in each reading mode, and reads every colour the app draws there -- the words' ink, the grounds, the lines, the symbols' fill and stroke -- as the browser
    computed it. Each colour is then named by the token that gives it (src/styles/tokens/tokens.ts, the card-tint families for the seven palette hues), and
    what no token gives is listed. Two more looks: a run of words that mixes inks (owner, 2026-12-09: one sentence, one ink), and words drawn dimmed.

    With the dev server up:  node tools/scripts/colours/census.mjs   (CENSUS_THEMES=light,dark,sepia  CENSUS_PAGES=Brand  CENSUS_OUT=census.json)
    It writes the JSON the guide's measured part is written from (tools/scripts/colours/write-guide.mjs).
*/
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedExample, openPage, pagesOf, ALL_SYSTEMS, EXAMPLES } from "../layout-check/run.mjs";

const LAYERS = ".section-tile-overlay, .floating-card-host";
const agreed = () => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch { /* none */ } };

/** In the page: every colour drawn in the open layer (or the page), by kind, with the part's class and a sample of words. */
function readColours() {
    const parse = value => {
        const m = /rgba?\(([^)]+)\)/.exec(value);
        if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
        const c = /color\(srgb ([^)]+)\)/.exec(value);
        if (c) { const p = c[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
        return null;
    };
    const key = c => c.slice(0, 3).map(v => Math.round(v)).join(",") + (c[3] < 0.995 ? "@" + Math.round(c[3] * 100) : "");
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    const root = layer ?? document.body;
    const part = el => {
        const own = [...el.classList].filter(name => !/^(is-|has-)/.test(name)).slice(0, 2).join(".");
        if (own) return el.tagName.toLowerCase() + "." + own;
        const up = el.parentElement;
        const name = up ? [...up.classList].slice(0, 1).join(".") : "";
        return el.tagName.toLowerCase() + (name ? " in ." + name : "");
    };
    const out = [];
    const shown = el => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden";
    const opacityOf = el => { let a = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) a *= parseFloat(getComputedStyle(n).opacity); return a; };
    const words = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").trim();
    const all = [root, ...root.querySelectorAll("*")];
    for (const el of all) {
        if (!shown(el) || el.closest("script, style, [aria-hidden=true] svg defs")) continue;
        const style = getComputedStyle(el);
        const name = part(el);
        const text = words(el);
        if (text && !el.closest("svg")) {
            const ink = parse(style.color);
            if (ink) {
                const dim = opacityOf(el);
                const disabled = !!el.closest(":disabled, [aria-disabled=true]");
                out.push({ kind: "text", colour: key(ink), part: name, sample: text.slice(0, 24), dim: dim < 0.995 ? Math.round(dim * 100) : 0, disabled });
            }
        }
        const ground = parse(style.backgroundColor);
        if (ground && ground[3] > 0) out.push({ kind: "ground", colour: key(ground), part: name });
        for (const side of ["Top", "Right", "Bottom", "Left"]) {
            if (parseFloat(style["border" + side + "Width"]) > 0 && style["border" + side + "Style"] !== "none") {
                const line = parse(style["border" + side + "Color"]);
                if (line && line[3] > 0) { out.push({ kind: "line", colour: key(line), part: name }); break; }
            }
        }
        if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) {
            for (const prop of ["fill", "stroke"]) {
                const c = parse(style[prop]);
                if (c && c[3] > 0) out.push({ kind: "symbol", colour: key(c), part: el.closest("svg")?.parentElement ? part(el.closest("svg").parentElement) : name });
            }
        }
    }
    // ONE SENTENCE, ONE INK: a label, a title or a line of words whose words are drawn in more than one ink (a link or a button inside it aside).
    const mixed = [];
    for (const el of root.querySelectorAll("label, legend, h1, h2, h3, h4, h5, h6, p, li, th, td, dt, dd, .field-label, [class*='label'], [class*='title']")) {
        if (!shown(el) || el.querySelector("label, p, li, input, textarea, select, a, h1, h2, h3, h4, h5, h6, :is(button, [role=button]):not(.info-note-button)")) continue;
        const inks = new Map();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
            if (!t.textContent.trim() || !t.parentElement || !shown(t.parentElement) || t.parentElement.closest("svg, .info-note-button, .sr-only, .visually-hidden, [class*='-note']:not(.info-note-glue, .info-note)")) continue;
            const c = parse(getComputedStyle(t.parentElement).color);
            const shownInk = c ? key([c[0], c[1], c[2], c[3] * opacityOf(t.parentElement)]) : "?";
            if (!inks.has(shownInk)) inks.set(shownInk, t.textContent.trim().slice(0, 20));
        }
        if (inks.size > 1) mixed.push({ part: part(el), inks: [...inks].map(([ink, sample]) => ink + " \"" + sample + "\"") });
    }
    return { colours: out, mixed };
}

/** Every place, page and layer, in one reading mode: [where, readColours()]. */
async function walk(browser, base, example, theme, pageFilter) {
    const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    await context.addInitScript(agreed);
    await context.addInitScript(mode => { try { localStorage.setItem("northstardust-theme", mode); } catch { /* none */ } }, theme);
    const page = await context.newPage();
    const seen = [];
    const take = async where => { try { seen.push([where, await page.evaluate(readColours)]); } catch (error) { console.error(where + ": " + error.message); } };
    const layers = () => page.evaluate(selector => document.querySelectorAll(selector).length, LAYERS);
    const close = async () => { for (let guard = 0; guard < 4 && (await layers()) > 0; guard++) { await page.keyboard.press("Escape"); await page.waitForTimeout(350); } };
    const menu = async item => page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
        .then(() => page.waitForTimeout(300)).then(() => page.getByRole("menuitem", { name: item }).first().click({ timeout: 3000 }))
        .then(() => page.waitForTimeout(900)).then(() => true, () => false);
    await seedExample(page, base, example);
    if (!pageFilter) {
        // The places: the Landing, its Handbook, the Workbook, the Settings, the Notes and the Calendar panels, the Capabilities.
        await page.goto(base + "/"); await page.waitForTimeout(1200); await take("Landing");
        for (const [name, pattern] of [["Handbook", /^Handbook/i], ["Workbook", /^Workbook/i]]) {
            await page.goto(base + "/"); await page.waitForTimeout(900);
            if (await page.getByRole("button", { name: pattern }).first().click({ timeout: 3000 }).then(() => true, () => false)) { await page.waitForTimeout(1000); await take(name); }
        }
        await page.goto(base + "/"); await page.waitForTimeout(900);
        if (await menu(/^Calendar/)) await take("Calendar panel");
        await page.goto(base + "/settings"); await page.waitForTimeout(1000); await take("Settings");
        if (await menu(/^Notes/)) await take("Notes panel");
        await page.goto(base + "/assistant"); await page.waitForTimeout(1000); await take("Capabilities");
    }
    for (const [capability, system] of ALL_SYSTEMS.filter(([cap]) => cap === "Foundation")) {
        const names = await pagesOf(page, base, capability, system);
        for (const name of names.length ? names : [system]) {
            if (pageFilter && !pageFilter.some(text => name.includes(text) || system.includes(text))) continue;
            if (!(await openPage(page, base, system, name))) continue;
            await page.waitForTimeout(700);
            const where = system + " › " + name.replace(/\\/g, "");
            await take(where);
            const count = await page.evaluate(() => document.querySelectorAll(".section-tile").length);
            for (let at = 0; at < count; at++) {
                await close();
                const title = await page.evaluate(index => {
                    const node = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                    if (!node) return null;
                    node.scrollIntoView({ block: "center" });
                    node.click();
                    return (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40);
                }, at);
                if (!title) continue;
                await page.waitForTimeout(1000);
                if ((await layers()) === 0) continue;
                await take(where + " › " + title);
                const before = await layers();
                const sub = await page.evaluate(() => {
                    const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                    const node = layer && [...layer.querySelectorAll(".section-tile")].find(t => t.getClientRects().length);
                    node?.scrollIntoView({ block: "center" });
                    node?.click();
                    return node ? (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40) : null;
                });
                if (sub) {
                    await page.waitForTimeout(1100);
                    if ((await layers()) > before) await take(where + " › " + title + " › " + sub);
                }
            }
            await close();
        }
    }
    await context.close();
    return seen;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : {});
    const base = process.env.BASE_URL ?? "http://localhost:1420";
    const themes = (process.env.CENSUS_THEMES ?? "light,dark,sepia").split(",");
    const pages = process.env.CENSUS_PAGES?.split(",").map(entry => entry.trim()).filter(Boolean);
    const example = readFileSync(EXAMPLES.find(entry => entry.name.includes(process.env.CENSUS_EXAMPLE ?? "lumen")).file, "utf8");
    const result = { date: new Date().toISOString().slice(0, 10), window: "1366x900", themes: {} };
    for (const theme of themes) {
        result.themes[theme] = await walk(browser, base, example, theme, pages);
        console.error(theme + ": " + result.themes[theme].length + " places read");
    }
    await browser.close();
    writeFileSync(process.env.CENSUS_OUT ?? "census.json", JSON.stringify(result));
}
