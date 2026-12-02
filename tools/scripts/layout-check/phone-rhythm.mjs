/*
    THE PHONE'S RHYTHM (owner, 2026-12-02 15:17 UTC+2: "Every time, I can see different errors in the app, or the same spotted errors not haved been fixed!"):
    the rules his phone pictures keep finding broken, checked on every layer a phone opens -- every master tile's dialog on the System pages and the first card
    each of its tiles opens -- upright at 412 x 915 (his phone) with touch, so a fixed thing cannot silently come back. docs/ai/09-layout-rules.md, section 4,
    "One rhythm on a phone, checked (2026-12-02)".

      1. A band's words and cells stand 12px inside it, top and foot (the Organisation's Notes stood on the band's line).
      2. Two bands meet on one line: no strip of the card's ground between them (Core Market Positioning, Mission & Vision, Communication & Voice: a strip and a
         line over the Notes).
      3. A section band's double rule stands 12px under the words or box above it, or at once under a band (Values & Principles: a list on the rule; Philosophy &
         Manifesto: 130px over MANIFESTO).
      4. Scrolled to its end, a layer's last line stands clear of the footer's band (a Journey stage's last rows under the band, "It does not moved further up!").
      5. Scrolled, then resized (a box growing, the phone's bars, a font), the layer's Back still stands on its title's line, under the header ("Bug!": the Back
         gone, the title band slipped down).
      6. A tapped Back keeps its own colour (the Back blue after a tap, reported three times).
      7. A section band standing on another band keeps its double line (PURCHASING, a Segment's second column).
      8. A layer's title stands 12px after its Back.
      9. On the page, the lists of the card tiles in a row start on one edge (Utility).
    Held sideways and on a laptop: wide-passes.mjs.

    Run alone, with the dev server up:  node tools/scripts/layout-check/phone-rhythm.mjs   (CHECK_EXAMPLES=lumen,quillfield)
    run.mjs runs it with the first example.
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedExample, openPage, EXAMPLES } from "./run.mjs";

export const RHYTHM_PAGES = [["Identity System", "Identity System"], ["Brand System", "Brand System"], ["Strategy System", "Strategy System"], ["Business System", "Foundation & Engagement"], ["Business System", "Infrastructure & Capability"], ["Business System", "Financials"]];

/** Measured in the page: the topmost layer's bands, strips, section rules and end. */
function measureLayer() {
    const layers = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length > 0 && !node.closest("[hidden]"));
    const layer = layers.pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const found = [];
    const L = layer.getBoundingClientRect();
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const transparent = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    // (What the eye reads as content: words, boxes to write in, ticks, buttons -- each by its own box; the title row is the layer's head, not a band's content.)
    const contents = [];
    const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.textContent.trim() || !node.parentElement || !shown(node.parentElement) || node.parentElement.closest("[data-top-title], .layer-top-back, .press-area, .sr-only, .visually-hidden, textarea, .option-picker-list, .section-tile, .section-tile-links-layer")) {
            continue;
        }
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) {
            if (rect.width > 0 && rect.height > 0) {
                contents.push({ top: rect.top, bottom: rect.bottom, left: rect.left, node: node.parentElement, what: node.textContent.trim().slice(0, 30) });
            }
        }
    }
    // (A tile is read by its own box: its words stand inside its own bands.)
    for (const node of layer.querySelectorAll("input:not([type=hidden]), textarea, select, .option-picker-trigger, .date-cell, .plus-box, .strategy-box-remove, .rating-scale input, .section-tile, .add-card-tile, .delivery-budget-bar")) {
        if (!shown(node) || node.closest("[data-top-title]")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        if (box.width > 2 && box.height > 2) {
            contents.push({ top: box.top, bottom: box.bottom, left: box.left, node, what: node.tagName.toLowerCase() + (node.getAttribute("aria-label") ? " " + node.getAttribute("aria-label").slice(0, 24) : "") });
        }
    }
    // (A band: a block from side to side of the layer with a ground of its own or a line over it; the layer's title row is its head, not a band.)
    const isTitle = node => node.matches("[data-top-title], .section-tile-dialog-name") || !!node.querySelector(":scope > [data-top-title], :scope > * > [data-top-title]") || node.matches(":has([data-top-title])") && node.getBoundingClientRect().top <= L.top + 30;
    const bands = [];
    for (const node of layer.querySelectorAll(".legal-entity-org-section, .band-note, .business-engagement-section-head, .business-section-band")) {
        // (A tile's own title band is the tile's, measured with the tiles.)
        if (!shown(node) || isTitle(node) || node.closest(".section-tile")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        if (box.width < L.width - 8 || box.height < 8) {
            continue;
        }
        const style = getComputedStyle(node);
        bands.push({ node, box, section: node.matches(".business-engagement-section-head, .business-section-band"), tint: !transparent(style.backgroundColor) || style.backgroundImage !== "none", rule: parseFloat(style.borderTopWidth) || 0 });
    }
    // (A band inside a band is read as the outer one's.)
    const outer = bands.filter(band => !bands.some(other => other !== band && other.node.contains(band.node)));
    const name = band => (band.node.innerText || "").trim().split("\n")[0].slice(0, 36);
    // 1. 12px inside a band (a section band's own head words too).
    for (const band of outer) {
        const inside = contents.filter(item => band.node.contains(item.node) || (item.top >= band.box.top - 1 && item.bottom <= band.box.bottom + 1 && item.left >= band.box.left));
        if (!inside.length) {
            continue;
        }
        const top = Math.round(Math.min(...inside.map(item => item.top)) - band.box.top - band.rule);
        const foot = Math.round(band.box.bottom - Math.max(...inside.map(item => item.bottom)));
        // (Words sit in their line's height: a line of 20px words in a 24px row stands 2px lower than its row. 8 to 16px reads as the 12px.)
        if (top < 8 || top > 20) {
            found.push({ rule: "a band's content stands 12px under its top", detail: name(band) + ": " + top + "px" });
        }
        if (foot < 8 || foot > 16) {
            found.push({ rule: "a band's content stands 12px over its foot", detail: name(band) + ": " + foot + "px" });
        }
    }
    // 2 and 3. What stands between one band and the next, and over a section band.
    const sorted = outer.slice().sort((a, b) => a.box.top - b.box.top);
    for (let at = 1; at < sorted.length; at++) {
        const band = sorted[at];
        const before = sorted[at - 1];
        const loose = contents.filter(item => item.bottom <= band.box.top + 1 && item.top >= before.box.bottom - 1 && !outer.some(other => other.node.contains(item.node)));
        if (!loose.length) {
            const strip = Math.round(band.box.top - before.box.bottom);
            // (A section band's double rule, 4px, stands on the band before it: the rule, not a strip.)
            const rule = (getComputedStyle(band.node).borderTopStyle === "double" || getComputedStyle(band.node, "::before").borderTopStyle === "double" || [...layer.querySelectorAll(".business-capability-card-rule-double, .business-capability-card-rule, .legal-entity-org-rule")].some(node => { const box = node.getBoundingClientRect(); return box.height > 0 && box.top >= before.box.bottom - 1 && box.bottom <= band.box.top + 1; }));
            // (Under a band with no ground of its own the space reads as the card's, not as a strip: only a tinted band's foot is measured.)
            if (before.tint && strip > (rule ? 5 : 2)) {
                found.push({ rule: "two bands meet on one line, no strip between them", detail: name(before) + " / " + name(band) + ": " + strip + "px" });
            }
            continue;
        }
        if (band.section) {
            const gap = Math.round(band.box.top - Math.max(...loose.map(item => item.bottom)));
            if (gap < 10 || gap > 16) {
                found.push({ rule: "a section band stands 12px under what is above it", detail: name(band) + ": " + gap + "px" });
            }
        }
    }
    // 4. Under the title band: the first band starts on its foot, with no strip and no rule of its own (Funding, round 16 and 2026-12-02).
    const head = [...layer.querySelectorAll(".business-engagement-section-head, .strategy-box-head, .floating-card-caption, .capability-overview-bar")].find(node => shown(node) && (node.matches(":has([data-top-title])") || node.hasAttribute("data-top-title")));
    if (head && sorted.length) {
        const foot = head.getBoundingClientRect().bottom;
        const first = sorted.find(band => band.box.top >= foot - 1);
        const loose = first && contents.some(item => item.top >= foot - 1 && item.bottom <= first.box.top + 1 && !head.contains(item.node));
        if (first && !loose && first.section && first.box.top - foot > 2) {
            found.push({ rule: "the first section band starts on the title band's foot", detail: name(first) + ": " + Math.round(first.box.top - foot) + "px under the title band" });
        }
    }
    // 7. A section band that stands on another band keeps its double line (PURCHASING, Segment, 2026-12-02).
    for (let at = 1; at < sorted.length; at++) {
        const band = sorted[at];
        const before = sorted[at - 1];
        if (!band.node.matches(".business-section-band") || band.box.top - before.box.bottom > 6) {
            continue;
        }
        const style = getComputedStyle(band.node);
        const rule = [...layer.querySelectorAll(".business-capability-card-rule-double")].some(node => { const box = node.getBoundingClientRect(); return box.height > 0 && box.top >= before.box.bottom - 1 && box.bottom <= band.box.top + 5; });
        if (!rule && !(style.borderTopStyle === "double" && parseFloat(style.borderTopWidth) >= 3)) {
            found.push({ rule: "a section band keeps its double line over it", detail: name(band) });
        }
    }
    // 8. The layer's title stands 12px after its Back (round 8: "arrow only, title beside it").
    const back = [...document.querySelectorAll(".layer-top-back")].filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden").pop();
    const title = layer.querySelector("[data-top-title]");
    if (back && title && shown(title)) {
        const range = document.createRange();
        range.selectNodeContents(title);
        const words = [...range.getClientRects()].filter(rect => rect.width > 0)[0];
        const arrow = (back.querySelector(".back-arrow") ?? back).getBoundingClientRect();
        if (words && Math.abs(words.top + words.height / 2 - (arrow.top + arrow.height / 2)) < 20) {
            const gap = Math.round(words.left - arrow.right);
            if (gap < 9 || gap > 16) {
                found.push({ rule: "a layer's title stands 12px after its Back", detail: (title.textContent || "").trim().slice(0, 30) + ": " + gap + "px" });
            }
        }
    }
    return found.slice(0, 8);
}

/** On the page: the lists of the card tiles in a row start on one edge (Utility, 2026-12-02). */
function measureTileLists() {
    const lists = [...document.querySelectorAll(".section-tile.card-tile > .section-tile-list")].filter(node => node.getClientRects().length && !node.closest(".section-tile-overlay"));
    const rows = new Map();
    for (const list of lists) {
        const tile = list.closest(".section-tile").getBoundingClientRect();
        const key = Math.round(tile.top);
        rows.set(key, [...(rows.get(key) ?? []), Math.round(list.getBoundingClientRect().left - tile.left)]);
    }
    const found = [];
    for (const [top, insets] of rows) {
        if (Math.max(...insets) - Math.min(...insets) > 1) {
            found.push({ rule: "the lists of card tiles in a row start on one edge", detail: "row at " + top + "px: " + insets.join(", ") + "px in" });
        }
    }
    return found;
}

/** Scrolled to its end, the layer's last line clears the footer's band. */
function measureEnd() {
    // (The Roadmap turned sideways is measured by its own check, in its own turned frame.)
    if (document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const scroller = [...document.querySelectorAll(".floating-card-host, .floating-overlay, .section-tile-overlay")].filter(node => node.getClientRects().length && node.scrollHeight > node.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(node).overflowY)).pop();
    if (!scroller) {
        return [];
    }
    scroller.scrollTop = scroller.scrollHeight;
    // (The footer's band lies along the window's foot; held sideways the rails are tabs at the sides, not a band.)
    const band = [...document.querySelectorAll(".carousel-rail")].filter(rail => rail.getClientRects().length).map(rail => rail.getBoundingClientRect()).filter(box => box.width > box.height && box.bottom >= innerHeight - 4).map(box => box.top);
    const foot = band.length ? Math.min(...band) : innerHeight;
    let lowest = 0;
    let what = "";
    const walker = document.createTreeWalker(scroller, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!node.textContent.trim() || !parent || parent.closest(".carousel-rail, .page-arrow, .layer-top-back, [data-top-title]") || getComputedStyle(parent).position === "fixed" || getComputedStyle(parent).visibility === "hidden") {
            continue;
        }
        const range = document.createRange();
        range.selectNodeContents(node);
        const box = range.getBoundingClientRect();
        // (A tile's list lines past its foot are cut by the tile, not drawn.)
        const tile = parent.closest(".section-tile");
        if (tile && box.bottom > tile.getBoundingClientRect().bottom + 1) {
            continue;
        }
        // (Nor lines a box of its own scrolls or clips inside the layer: the Inventory's list scrolls in its own frame.)
        let clipped = false;
        for (let up = parent; up && up !== scroller; up = up.parentElement) {
            if (getComputedStyle(up).overflowY !== "visible" && box.bottom > up.getBoundingClientRect().bottom + 1) {
                clipped = true;
                break;
            }
        }
        if (clipped) {
            continue;
        }
        if (box.height && box.bottom > lowest) {
            lowest = box.bottom;
            what = node.textContent.trim().slice(0, 30);
        }
    }
    scroller.scrollTop = 0;
    return lowest > foot + 1 ? [{ rule: "scrolled to its end, a layer's last line stands over the footer's band", detail: "\"" + what + "\" " + Math.round(lowest - foot) + "px under the band" }] : [];
}

export { measureEnd };

export async function checkPhoneRhythm(page, base, example) {
    const failures = [];
    const context = await page.context().browser().newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} });
    const phone = await context.newPage();
    const layers = () => phone.evaluate(() => document.querySelectorAll(".section-tile-overlay, .floating-card-host").length);
    const close = () => phone.evaluate(() => { if (document.querySelector(".section-tile-overlay, .floating-card-host")) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } });
    const check = async (where) => {
        for (const failure of await phone.evaluate(measureLayer)) {
            failures.push({ page: where, width: 412, height: 915, ...failure });
        }
        for (const failure of await phone.evaluate(measureEnd)) {
            failures.push({ page: where, width: 412, height: 915, ...failure });
        }
        // 5. Scrolled, then resized: the Back on its title's line.
        const scrolled = await phone.evaluate(() => {
            const scroller = [...document.querySelectorAll(".floating-card-host, .floating-overlay, .section-tile-overlay")].filter(node => node.getClientRects().length && node.scrollHeight > node.clientHeight + 200).pop();
            if (!scroller || !document.querySelector(".layer-top-back")) {
                return false;
            }
            scroller.scrollTop = 300;
            return true;
        });
        if (scrolled) {
            await phone.setViewportSize({ width: 400, height: 915 });
            await phone.waitForTimeout(400);
            const read = await phone.evaluate(() => {
                const back = [...document.querySelectorAll(".layer-top-back")].filter(node => node.getClientRects().length).pop();
                const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 64;
                return back ? { top: Math.round(back.getBoundingClientRect().top), header: Math.round(header) } : null;
            });
            if (read && (read.top < read.header || read.top > read.header + 40)) {
                failures.push({ page: where, width: 400, height: 915, rule: "scrolled and resized, a layer's Back stays on its title's line under the header", detail: "the Back at " + read.top + "px, the header ends at " + read.header });
            }
            await phone.setViewportSize({ width: 412, height: 915 });
            await phone.evaluate(() => [...document.querySelectorAll(".floating-card-host, .floating-overlay, .section-tile-overlay")].forEach(node => { node.scrollTop = 0; }));
            await phone.waitForTimeout(300);
        }
        // 6. A Back focused by a tap keeps its colour.
        const colour = await phone.evaluate(() => {
            const back = [...document.querySelectorAll(".layer-top-back")].filter(node => node.getClientRects().length).pop();
            if (!back) {
                return null;
            }
            const arrow = back.querySelector(".back-arrow") ?? back;
            const rest = getComputedStyle(arrow).backgroundColor + " " + getComputedStyle(back).color;
            back.focus({ preventScroll: true });
            const tapped = getComputedStyle(arrow).backgroundColor + " " + getComputedStyle(back).color;
            back.blur();
            return rest === tapped ? null : rest + " -> " + tapped;
        });
        if (colour) {
            failures.push({ page: where, width: 412, height: 915, rule: "a tapped Back keeps its own colour", detail: colour });
        }
    };
    try {
        await seedExample(phone, base, example);
        await phone.addStyleTag({ content: "*:focus-visible{}" });
        for (const [system, name] of RHYTHM_PAGES) {
            if (!(await openPage(phone, base, system, name))) {
                continue;
            }
            await phone.waitForTimeout(800);
            for (const failure of await phone.evaluate(measureTileLists)) {
                failures.push({ page: system + " › " + name, width: 412, height: 915, ...failure });
            }
            const count = await phone.evaluate(() => document.querySelectorAll(".section-tile").length);
            for (let at = 0; at < count; at++) {
                for (let guard = 0; guard < 4 && (await layers()) > 0; guard++) {
                    await close();
                    await phone.waitForTimeout(400);
                }
                // (Tapped, as a finger does: a tap leaves what it pressed focused.)
                const box = await phone.evaluate(index => {
                    const tile = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                    if (!tile) {
                        return null;
                    }
                    tile.scrollIntoView({ block: "center" });
                    const rect = tile.getBoundingClientRect();
                    return { x: rect.left + rect.width / 2, y: rect.top + Math.min(rect.height / 2, 40), title: (tile.getAttribute("aria-label") ?? tile.textContent ?? "").split(",")[0].trim().slice(0, 40) };
                }, at);
                if (!box) {
                    continue;
                }
                await phone.touchscreen.tap(box.x, box.y);
                await phone.waitForTimeout(1000);
                if ((await layers()) === 0) {
                    continue;
                }
                await check(system + " › " + name + " › " + box.title);
                const before = await layers();
                const sub = await phone.evaluate(() => {
                    const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                    const tile = layer && [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length)[0];
                    if (!tile) {
                        return null;
                    }
                    tile.scrollIntoView({ block: "center" });
                    tile.click();
                    return (tile.getAttribute("aria-label") ?? tile.textContent ?? "").split(",")[0].trim().slice(0, 40);
                });
                await phone.waitForTimeout(1000);
                await phone.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => undefined);
                if (sub && (await layers()) > before) {
                    await check(system + " › " + name + " › " + box.title + " › " + sub);
                }
            }
        }
    } finally {
        await context.close();
    }
    return failures;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
    const base = process.env.BASE_URL ?? "http://localhost:1420";
    const wanted = (process.env.CHECK_EXAMPLES ?? "lumen").split(",");
    const failures = [];
    for (const example of EXAMPLES.filter(entry => !entry.pages && wanted.some(word => entry.name.includes(word)))) {
        const page = await (await browser.newContext()).newPage();
        const found = await checkPhoneRhythm(page, base, readFileSync(example.file, "utf8"));
        failures.push(...found.map(failure => ({ example: example.name, ...failure })));
        await page.context().close();
    }
    await browser.close();
    for (const failure of failures) {
        console.log(JSON.stringify(failure));
    }
    console.error(failures.length + " findings.");
    process.exit(failures.length ? 1 : 0);
}
