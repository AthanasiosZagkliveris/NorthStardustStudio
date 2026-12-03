/*
    THE LAYOUT CHECK (docs/ai/09-layout-rules.md): every Foundation page,
    every card unfolded, at 1920, 1366 and 768, in light and dark,
    checked by layout-probe.js against the rulebook. Any failure fails.

    Run it with the dev server up (npm run dev) and an Organization
    open -- the two examples in src/data/examples are the reference:

        npx playwright test is not needed: this is a plain script.
        node tools/scripts/layout-check/run.mjs            (needs the
                                                     "playwright" package)

    or, from an agent's Playwright browser tool, paste the body of
    runLayoutCheck with `page` bound (see docs/ai/09-layout-rules.md, "Run
    the check").

    It prints the failures as JSON lines, and exits 1 if there are any.
*/

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The findings known today (see the end of this file): the check fails only on one that is not in it. */
const STANDARD_BASELINE_FILE = fileURLToPath(new URL("./baseline.json", import.meta.url));

export const SPEC = {
    /** From the end of a card's number ("1.", or "1. Goal") to its name: the one gap. */
    numberToName: 8,
    /** Where a number drawn inside its name cell stands: this far in from the cell's left edge. */
    numberInName: 10,
    /** The closed set of control widths (XS, Code, Date, S, M, L); a control may also fill its column or its container. */
    widths: [80, 128, 160, 220, 300, 420],
    /** The square variant: as wide as a control is tall (a Text Hierarchy px box). */
    square: 45,
    /** A label to its control (--space-label), and one field or row to the next (--space-field). */
    labelGap: 6,
    fieldGap: 12,
    /** Every card's and section box's inner side margin (--card-padding). */
    cardPadding: 12,
    /** The one single-line control height. */
    controlHeight: 44,
    tolerance: 0.5
};

/**
 * EVERY SYSTEM OF THE APP, read from src/data/systems.ts and src/data/capabilities.ts (so a new System is found without a list to keep): [capability title,
 * System title], in the order the app lists them. The screen snapshot opens every page of each (pagesOf).
 */
export const ALL_SYSTEMS = (() => {
    const read = name => readFileSync(new URL("../../../src/data/" + name, import.meta.url), "utf8");
    const capabilities = new Map([...read("capabilities.ts").matchAll(/id:\s*"([^"]+)",\s*title:\s*"([^"]+)"/g)].map(m => [m[1], m[2]]));
    return [...read("systems.ts").matchAll(/title:\s*"([^"]+)",\s*capability:\s*"([^"]+)"/g)].map(m => [capabilities.get(m[2]), m[1]]);
})();

/** The pages of a System as its Pages rail names them ("Foundation & Engagement", "Infrastructure & Capability", ...), opened from its capability. */
export async function pagesOf(page, base, capability, system) {
    await page.goto(base + "/assistant");
    await page.waitForTimeout(600);
    await page.getByText(capability, { exact: true }).first().click();
    await page.waitForTimeout(250);
    await page.keyboard.press("Escape");
    await page.evaluate(async name => { const cap = [...document.querySelectorAll(".capability-tiles .section-tile")].find(tile => (tile.closest(".section-tile-slot")?.textContent ?? "").includes(name.replace(/ System$/, ""))); cap?.click(); await new Promise(done => setTimeout(done, 400)); [...document.querySelectorAll(".capability-system-slot .section-tile")].find(tile => (tile.getAttribute("aria-label") ?? "").includes(name))?.click(); }, system); // (System Selection is a page of Capability tiles since 2026-11-22: the Capability's tile, then its System's.)
    await page.waitForTimeout(800);
    const start = page.getByRole("button", { name: /Start Interview/i });
    if (await start.count()) {
        await start.first().click();
        await page.waitForTimeout(600);
    }
    const labels = await page.getByRole("navigation", { name: "Pages" }).getByRole("button").allTextContents();
    // (Each page by its NAME, whatever number the rail gives it now: 01-ai-collaboration-rules.md, "Read the app's structure by what a thing is".)
    // (openPage matches a name after the rail's number, so the name is handed on with its pattern's characters escaped.)
    return labels.map(label => label.match(/^\d+\. (.+)$/)).filter(Boolean).map(m => m[1].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
}

export const PAGES = [
    // EACH PAGE BY ITS NAME (01-ai-collaboration-rules.md, "Read the app's structure by what a thing is"): matched from the start of the page's
    // button after the rail's number, whatever it is ("^(\d+\. )?Foundation"), so "Foundation" does not also find "Financial Foundation".
    ["Identity System", ["Identity System"]],
    ["Brand System", ["Brand System"]],
    ["Business System", ["Foundation & Engagement", "Infrastructure", "Financials"]],
    ["Strategy System", ["Strategy System"]]
];

/**
 * THE ORGANISATIONS THE CHECK OPENS: the two examples (src/data/examples, every page), then the check-only fixtures (./fixtures, only the pages each is made for). A fixture is
 * never one of the examples: no test reads it, and the app never ships it. proxy-tutoring.json is a parent buying tutoring for a child (B2C Proxy, Parent or guardian, a Minor):
 * its Foundation page draws the Profile in two parts, "The buyer" and "The end user", which neither example has.
 */
export const EXAMPLES = [
    { name: "lumen-and-loom-studio.json", file: new URL("../../../src/data/examples/lumen-and-loom-studio.json", import.meta.url) },
    { name: "quillfield-automation-llc.json", file: new URL("../../../src/data/examples/quillfield-automation-llc.json", import.meta.url) },
    { name: "proxy-tutoring.json", file: new URL("./fixtures/proxy-tutoring.json", import.meta.url), pages: [["Business System", ["Foundation & Engagement"]]] }
];

// (1536: a 1920 screen at 125% scaling, the second most common desktop width; owner, 2026-11-20 15:35 UTC+2.)
export const WIDTHS = [1920, 1536, 1366, 768];
export const THEMES = ["light", "dark"];

/** A window is [width, height]; the standard check keeps the height at 1000. */
// (And one short window, 1366 x 768 -- the commonest laptop screen --, where the master tiles keep their 12px apart: owner, 2026-11-20 21:07 UTC+2.)
export const SIZES = [...WIDTHS.map(width => [width, 1000]), [1366, 768]];

/**
 * THE WIDE CHECK (--wide): all three reading modes (sepia too) and the screen classes of the website's profiles and of the minimum width
 * (768): Tablet 768 and 1024 wide; Laptop 1200 and wider and lower than 1250 (the 1440 x 864 and 1440 x 1024 reference cases, and 1366 x 768,
 * the common laptop); Desktop 1200 and wider and 1250 or higher. Its findings are kept in baseline-wide.json, apart from the standard baseline.
 */
export const WIDE_THEMES = ["light", "sepia", "dark"];
export const WIDE_SIZES = [[768, 1024], [1024, 768], [1366, 768], [1440, 864], [1440, 1024], [1920, 1000], [1920, 1300]];

/** Opens a page of a System, from the System list. */
export async function openPage(page, base, system, pageName, capability = "Foundation") {
    await page.goto(base + "/assistant");
    await page.waitForTimeout(600);
    await page.getByText(capability, { exact: true }).first().click();
    await page.waitForTimeout(250);
    await page.keyboard.press("Escape");
    await page.evaluate(async name => { const cap = [...document.querySelectorAll(".capability-tiles .section-tile")].find(tile => (tile.closest(".section-tile-slot")?.textContent ?? "").includes(name.replace(/ System$/, ""))); cap?.click(); await new Promise(done => setTimeout(done, 400)); [...document.querySelectorAll(".capability-system-slot .section-tile")].find(tile => (tile.getAttribute("aria-label") ?? "").includes(name))?.click(); }, system); // (System Selection is a page of Capability tiles since 2026-11-22: the Capability's tile, then its System's.)
    await page.waitForTimeout(800);
    const start = page.getByRole("button", { name: /Start Interview/i });
    if (await start.count()) {
        await start.first().click();
        await page.waitForTimeout(600);
    }
    const target = page.getByRole("navigation", { name: "Pages" }).getByRole("button", { name: new RegExp("^(\\d+\\. )?" + pageName) }).first();
    if (await target.count()) {
        // (Pressed in the page, not with the mouse: a fixed footer or tab over the rail must not make the check crash.)
        await target.evaluate(node => node.click());
        await page.waitForTimeout(800);
    } else {
        // (A System of one page has no Pages rail (2026-12-02): it opens at that page, its name on the title.)
        const title = (await page.locator(".interview-header h1").first().textContent().catch(() => "")) ?? "";
        if (!title.includes(pageName)) {
            return false;
        }
    }
    // Every card open: "Expand all", then any arrow still folded.
    for (let round = 0; round < 3; round++) {
        for (const button of await page.getByRole("button", { name: /^(Expand all|Maximize)/ }).all()) {
            try {
                await button.click({ timeout: 400 });
            } catch {
                // Gone as another opened.
            }
        }
        await page.waitForTimeout(250);
    }
    return true;
}

/** An example Organization (src/data/examples) put in the browser's storage and opened. */
export async function seedExample(page, base, exampleText) {
    const example = JSON.parse(exampleText);
    await page.goto(base + "/");
    await page.evaluate(org => {
        localStorage.setItem("northstardust-organization-" + org.id, JSON.stringify(org));
        const list = JSON.parse(localStorage.getItem("northstardust-organizations") || "[]");
        if (!list.some(entry => entry.id === org.id)) {
            list.push({ id: org.id, name: org.name, createdAt: org.createdAt });
        }
        localStorage.setItem("northstardust-organizations", JSON.stringify(list));
        localStorage.setItem("northstardust-selected-organization", org.id);
    }, example);
    // (Once more, so the app moves the seed into its own store and keeps its examples before anything is measured: the first start's writes
    // can still be on their way when the next page opens, and the Landing page then drew without its selected Organisation, by chance.)
    await page.reload();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForFunction(() => !Object.keys(localStorage).some(key => key.startsWith("northstardust-organization")), null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(600);
}

/**
 * ONE SET OF REACTIONS PER KIND OF ELEMENT (docs/ai/09-layout-rules.md,
 * "Interactions"): up to `sample` of each kind on the page is hovered,
 * and what changes is compared with the kind's rule. A kind that does not
 * react, or reacts differently, fails.
 */
export const REACTIONS = [
    // A tick box: under the pointer, the box's glow ring.
    { kind: "tick box", selector: "input[type=checkbox]:not(:disabled)", property: "boxShadow", on: "self" },
    // A radio: as a tick box, under the pointer the round's glow ring.
    { kind: "radio", selector: "input[type=radio]:not(:disabled)", property: "boxShadow", on: "self" },
    // A box you write into: the glow round it (R1: the edge never changes under the pointer; the primary edge is the ring's). (An image's
    // name and description react as their one holder, .brand-image-text.)
    { kind: "text box", selector: "input.interview-input:not([type=checkbox]):not(:disabled):not(:focus):not(.brand-image-text *), textarea.interview-input:not(:disabled):not(:focus):not(.brand-image-text *)", property: "boxShadow", on: "self" },
    { kind: "text holder", selector: ".brand-image-text", property: "boxShadow", on: "self" },
    // A picker: the glow, as a box you write into.
    { kind: "picker", selector: ".option-picker-trigger:not(:disabled)", property: "boxShadow", on: "self" },
    // An add button: its ground.
    { kind: "add button", selector: ".strategy-add-button:not(:disabled)", property: "backgroundColor", on: "self" },
    // A card's ×: its ground.
    { kind: "remove", selector: ".strategy-box-remove:not(:disabled)", property: "backgroundColor", on: "self", same: true },
];

export async function checkReactions(page, where, sample = 3) {
    const failures = [];
    for (const reaction of REACTIONS) {
        const elements = await page.locator(reaction.selector).all();
        let tried = 0;
        // Every one of a kind reacts the SAME way (one hovered value).
        const hoveredValues = new Map();
        for (const element of elements) {
            if (tried >= (reaction.same ? sample * 4 : sample)) {
                break;
            }
            if (!(await element.isVisible())) {
                continue;
            }
            tried++;
            await page.mouse.move(1, 1);
            await page.waitForTimeout(60);
            const rest = await element.evaluate((node, property) => getComputedStyle(node)[property], reaction.property);
            try {
                await element.hover({ timeout: 800 });
            } catch {
                continue;
            }
            await page.waitForTimeout(260);
            const hovered = await element.evaluate((node, property) => getComputedStyle(node)[property], reaction.property);
            if (hovered === rest) {
                failures.push({ page: where, rule: "reacts on hover: " + reaction.kind, where: await element.evaluate(node => node.getAttribute("aria-label") || node.className), detail: { property: reaction.property, rest, hovered } });
            } else if (reaction.same) {
                hoveredValues.set(hovered, await element.evaluate(node => node.getAttribute("aria-label") || node.className));
            }
        }
        if (hoveredValues.size > 1) {
            failures.push({ page: where, rule: "one reaction per kind: " + reaction.kind, detail: Object.fromEntries([...hoveredValues].map(([value, name]) => [name, value])) });
        }
    }
    await page.mouse.move(1, 1);
    return failures;
}

/**
 * THE ONE x (docs/ai/09-layout-rules.md, "Interactions"): every remove
 * button looks as a Legal Entity card's does, at rest, under the pointer
 * and focused -- its square, edge, corners, ground, colour, ring and its
 * drawn X (the two bars). The look of one x, in those three states.
 */
const REMOVE_LOOK = ["width", "height", "borderTopWidth", "borderTopStyle", "borderTopColor", "borderRadius", "backgroundColor", "color", "boxShadow", "outlineStyle", "cursor", "transitionProperty", "transitionDuration", "paddingTop", "paddingLeft", "display", "alignItems", "justifyContent"];
const REMOVE_BARS = ["width", "height", "backgroundColor", "transform", "borderRadius", "top", "left", "marginTop", "marginLeft"];

async function removeLook(page, element) {
    const read = () => element.evaluate((node, [look, bars]) => {
        const style = getComputedStyle(node);
        const out = {};
        for (const property of look) {
            out[property] = style[property];
        }
        for (const pseudo of ["::before", "::after"]) {
            const bar = getComputedStyle(node, pseudo);
            for (const property of bars) {
                out[pseudo + property] = bar[property];
            }
        }
        return out;
    }, [REMOVE_LOOK, REMOVE_BARS]);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(250);
    const rest = await read();
    await element.scrollIntoViewIfNeeded({ timeout: 2000 });
    await element.hover({ timeout: 2000, force: true });
    await page.waitForTimeout(300);
    const hover = await read();
    await page.mouse.move(1, 1);
    await page.keyboard.press("Shift");
    await element.focus();
    await page.waitForTimeout(300);
    const focus = await read();
    await element.evaluate(node => node.blur());
    return { rest, hover, focus };
}

async function checkRemoveLook(page, where, reference, sample = 12) {
    const failures = [];
    let tried = 0;
    for (const element of await page.locator(".strategy-box-remove:not(:disabled)").all()) {
        if (tried >= sample) {
            break;
        }
        if (!(await element.isVisible())) {
            continue;
        }
        tried++;
        let look;
        try {
            look = await removeLook(page, element);
        } catch {
            continue;
        }
        const differs = {};
        for (const state of ["rest", "hover", "focus"]) {
            for (const [property, value] of Object.entries(reference[state])) {
                if (look[state][property] !== value) {
                    differs[state + " " + property] = [value, look[state][property]];
                }
            }
        }
        if (Object.keys(differs).length) {
            failures.push({ page: where, rule: "the one x (as a Legal Entity card's)", where: await element.evaluate(node => node.getAttribute("aria-label") || node.className), detail: differs });
        }
    }
    await page.mouse.move(1, 1);
    return failures;
}

/**
 * THE REAL MOUSE ON THE LIST ITEMS OF THE PAGE TILES (3. Infrastructure & Capability; docs/ai/09-layout-rules.md, "The page tile's slot"): every
 * list item of every tile of a group's FIRST ROW, with the page scrolled to its top, is pressed with real mouse events (move, down, up -- not a
 * scripted click). A tile grows to 150% under the pointer; the press moves the focus; the old code measured the tile again then (the tile already
 * grown, its transition still on its first frame), took another origin and slid the tile under the pointer between the press and the release, so
 * the click never landed -- worst on the tiles whose origin is moved to keep them inside the card (the first row of Offering's Capability in a low
 * window, Infrastructure's Activities near the foot of its card). Each press must: not move the item under the pointer (0.5px), open its card or
 * dialog, and -- on Escape -- return to the default page: no tile grown, no focus ring on the opener (a mouse opened it). One opened with the keyboard
 * keeps its ring, and still no tile grown.
 */
/**
 * THE TOOLTIPS OF THE PAGE ARROWS AND THE RAILS' BULLETS (Interface 8; owner, 2026-11-10 06:23, 2026-11-21 01:01 and 01:04, and 16:02 UTC+2: "Tooltips should have the
 * same style, and use the same rules about how and where they appear"): under the real pointer, each shown arrow's and bullet's tip is the app's one tooltip
 * (.app-tooltip; no rail draws a tip of its own), stands in the one place -- its bottom 6px over the trigger's top, its left edge on the trigger's left edge (moved
 * in only by the window's 8px margin), or 6px under the trigger where the window has no room above -- and its text is never underlined.
 */
export async function checkTooltips(page, where) {
    const failures = [];
    const triggers = page.locator(".page-arrow, .bullet-rail-item");
    const count = await triggers.count();
    for (let at = 0; at < count; at++) {
        const trigger = triggers.nth(at);
        if (!(await trigger.isVisible())) continue;
        const box = await trigger.boundingBox();
        if (!box || box.width === 0) continue;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.waitForTimeout(900);
        const found = await page.evaluate(({ x, y, w, h }) => {
            const near = (r) => r.right >= x - 12 && r.left <= x + w + 12 && r.bottom >= y - 12 && r.top <= y + h + 12;
            const tips = [...document.querySelectorAll(".app-tooltip")].filter(tip => getComputedStyle(tip).visibility !== "hidden" && tip.getBoundingClientRect().width > 0);
            // (A name drawn by a rail itself, beside its bullet, is a tip of its own: there is none.)
            const own = [...document.querySelectorAll(".bullet-rail-item:hover :is(.bullet-rail-label, .strategy-card-nav-tip)")].filter(label => getComputedStyle(label).position === "absolute" && getComputedStyle(label).display !== "none" && Number(getComputedStyle(label).opacity) > 0.5);
            const inWindow = left => Math.max(8, Math.min(x, window.innerWidth - 8 - left));
            return [...tips.map(tip => {
                const r = tip.getBoundingClientRect();
                const lines = [tip, ...tip.querySelectorAll("*")].map(node => getComputedStyle(node).textDecorationLine);
                const above = Math.abs(r.bottom - (y - 6)) <= 1.5;
                const under = Math.abs(r.top - (y + h + 6)) <= 1.5 && y - 6 - r.height < 8;
                const leftEdge = Math.abs(r.left - inWindow(r.width)) <= 1.5;
                return { text: (tip.textContent || "").slice(0, 60), beside: near(r), placed: (above || under) && leftEdge, underlined: lines.some(line => line.includes("underline")), left: Math.round(r.left), top: Math.round(r.top) };
            }), ...own.map(label => ({ text: (label.textContent || "").slice(0, 60), beside: true, placed: true, own: true, underlined: false, left: 0, top: 0 }))];
        }, { x: box.x, y: box.y, w: box.width, h: box.height });
        for (const tip of found) {
            if (!tip.beside) failures.push({ page: where, rule: "a tooltip stands beside its trigger", detail: { text: tip.text, left: tip.left, top: tip.top, trigger: { x: Math.round(box.x), y: Math.round(box.y) } } });
            if (tip.beside && !tip.placed) failures.push({ page: where, rule: "a tooltip stands 6px above its trigger, on its left edge (under it only where there is no room)", detail: { text: tip.text, left: tip.left, top: tip.top, trigger: { x: Math.round(box.x), y: Math.round(box.y) } } });
            if (tip.own) failures.push({ page: where, rule: "a rail's bullet shows the app's one tooltip, never a tip of its own", detail: { text: tip.text } });
            if (tip.underlined) failures.push({ page: where, rule: "a tooltip's text has no underline", detail: { text: tip.text } });
        }
    }
    await page.mouse.move(2, 2);
    return failures;
}

export async function checkRealMouse(page, where) {
    const failures = [];
    const fail = (rule, detail) => failures.push({ page: where, rule, detail });
    const count = await page.locator(".section-tile-slot").count();
    const page3 = () => page.evaluate(() => {
        const grown = [...document.querySelectorAll(".section-tile-slot")].filter(slot => getComputedStyle(slot).transform !== "none").map(slot => slot.querySelector(".section-tile-title").textContent);
        const active = document.activeElement;
        return {
            grown,
            open: !!document.querySelector(".floating-card-host, .section-tile-dialog"),
            ring: active && active !== document.body ? { tag: active.tagName, text: (active.textContent || "").slice(0, 30), visible: active.matches(":focus-visible"), outline: getComputedStyle(active).outlineStyle }  : null
        };
    });
    const close = async () => {
        for (let round = 0; round < 4 && (await page3()).open; round++) {
            await page.keyboard.press("Escape");
            await page.waitForTimeout(250);
        }
    };
    let keyboardDone = false;
    for (let at = 0; at < count; at++) {
        const info = await page.locator(".section-tile-slot").nth(at).evaluate(node => ({ title: node.querySelector(".section-tile-title").textContent, row: node.getAttribute("data-row"), links: node.querySelectorAll("button.section-tile-link").length }));
        if (info.row !== "0") {
            continue;
        }
        for (let k = 0; k < info.links; k++) {
            await close();
            await page.mouse.move(1, 1);
            await page.evaluate(() => document.querySelectorAll(".card-scroll").forEach(body => { body.scrollTop = 0; }));
            await page.waitForTimeout(200);
            const link = page.locator(".section-tile-slot").nth(at).locator("button.section-tile-link").nth(k);
            // (The squeezed Inventory / Completed row shows titles only: its list items are not drawn.)
            if (await page.locator(".section-tiles-completed[data-squeezed] .section-tile-slot").nth(0).count() && (await link.evaluate(node => !!node.closest(".section-tiles-completed[data-squeezed]")))) {
                continue;
            }
            const name = info.title + " > item " + (k + 1);
            let box = await link.boundingBox();
            if (!box) {
                fail("a list item of a first-row tile has a box at the top of the page", { item: name });
                continue;
            }
            // (An item below the foot of its card's scrolling body at the top of the page is out of reach until the card is scrolled: not tried.)
            const inView = await link.evaluate(node => {
                const body = node.closest(".card-scroll");
                const at = node.getBoundingClientRect();
                const room = body ? body.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
                // (An item the tile's own box cuts off is not drawn: out of reach, not tried.)
                const tile = node.closest(".section-tile-slot")?.getBoundingClientRect();
                const centre = at.top + at.height / 2;
                return centre > room.top && centre < room.bottom && (!tile || (centre > tile.top && centre < tile.bottom - 4));
            });
            if (!inView) {
                continue;
            }
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            await page.waitForTimeout(450);
            box = await link.boundingBox();
            if (!box) {
                fail("a list item of a first-row tile stays in view under the pointer", { item: name });
                continue;
            }
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            const before = await link.boundingBox();
            await page.mouse.down();
            const during = await link.boundingBox();
            await page.mouse.up();
            await page.waitForTimeout(350);
            if (before && during && Math.abs(before.x - during.x) + Math.abs(before.y - during.y) > 0.5) {
                fail("a press on a list item does not move it from under the pointer", { item: name, before: [before.x, before.y], during: [during.x, during.y] });
            }
            const opened = await page3();
            if (!opened.open) {
                fail("a real click on a list item of a first-row tile opens its card", { item: name });
                continue;
            }
            await page.keyboard.press("Escape");
            await page.waitForTimeout(250);
            await close();
            const after = await page3();
            if (after.grown.length > 0) {
                fail("closing returns to the default page: no tile stays grown", { item: name, grown: after.grown });
            }
            if (after.ring && after.ring.visible && after.ring.outline !== "none") {
                fail("closing a mouse-opened card draws no ring on its opener", { item: name, ring: after.ring });
            }
            // Once: opened with the keyboard (Enter), the opener keeps its ring and no tile grows.
            if (!keyboardDone) {
                keyboardDone = true;
                await page.mouse.move(1, 1);
                await link.focus();
                await page.keyboard.press("Shift+Tab");
                await page.keyboard.press("Tab");
                await page.keyboard.press("Enter");
                await page.waitForTimeout(350);
                if (!(await page3()).open) {
                    fail("Enter on a list item opens its card", { item: name });
                } else {
                    await page.keyboard.press("Escape");
                    await page.waitForTimeout(300);
                    await close();
                    const back = await page3();
                    if (back.grown.length > 0) {
                        fail("closing a keyboard-opened card grows no tile", { item: name, grown: back.grown });
                    }
                    if (back.ring && back.ring.visible && back.ring.outline !== "none") {
                        fail("closing a keyboard-opened card draws no ring on its opener either (the owner's rule)", { item: name, ring: back.ring });
                    }
                }
            }
        }
    }
    await close();
    await page.mouse.move(1, 1);
    return failures;
}

/** The whole check: a list of failures (empty is a pass). */
/**
 * EVERY CHAPTER OF A PAGE IS DRAWN ALIKE (owner, 2026-11-19 22:47 UTC+2, the Segment chapters: "the tile content is clearly smaller in chapter 2 than in chapter 1"):
 * each chapter shown in turn from the chapters' rail, at 1920 x 1000 and at 2560 x 1200, each read for its tiles' side, the gap between them, the type of their titles and
 * lists, and the content on the tiles' faces; every chapter must match the first. And the rail itself: a lit name stays inside its tab (layout rules section 10,
 * "Names whole").
 */
export async function checkChapters(page, where) {
    const failures = [];
    const rail = page.locator("nav.bullet-rail-right .bullet-rail-item");
    const count = await rail.count();
    if (count < 2) {
        return failures;
    }
    await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), "light");
    for (const [width, height] of [[1920, 1000], [2560, 1200]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(300);
        let first = null;
        for (let at = 0; at < count; at++) {
            await rail.nth(at).click({ force: true });
            await page.mouse.move(2, height - 2);
            await page.waitForTimeout(700);
            const read = await page.evaluate(() => {
                const shown = element => element.getBoundingClientRect().width > 0;
                const quad = [...document.querySelectorAll(".section-tiles-quad")].find(shown);
                const tiles = quad ? [...quad.querySelectorAll(".section-tile")].filter(shown) : [];
                const one = (selector) => {
                    const sizes = new Set(tiles.flatMap(tile => [...tile.querySelectorAll(selector)].map(node => getComputedStyle(node).fontSize)));
                    return [...sizes].sort().join(" ");
                };
                const out = [];
                for (const nav of document.querySelectorAll("nav.bullet-rail")) {
                    const box = nav.getBoundingClientRect();
                    const style = getComputedStyle(nav);
                    const right = box.right - (parseFloat(style.paddingRight) || 0) + 0.5;
                    const left = box.left + (parseFloat(style.paddingLeft) || 0) - 0.5;
                    for (const label of nav.querySelectorAll(".bullet-rail-item.active .bullet-rail-label")) {
                        // (A rail that shows its bullets alone does not draw its names: each is the app's tooltip.)
                        if (getComputedStyle(label).display === "none") {
                            continue;
                        }
                        const edge = label.getBoundingClientRect();
                        if (edge.right > right || edge.left < left) {
                            out.push(label.textContent.trim() + " reaches " + Math.round(Math.max(edge.right - right, left - edge.left)) + "px past its tab's padding");
                        }
                    }
                }
                return {
                    side: tiles[0] ? Math.round(tiles[0].getBoundingClientRect().width) : 0,
                    gap: quad ? getComputedStyle(quad).getPropertyValue("--space-card").trim() : "",
                    large: quad ? quad.hasAttribute("data-large") : false,
                    titles: one(".section-tile-title, .card-tile-title"),
                    lists: one(".section-tile-list"),
                    rail: out
                };
            });
            read.rail.forEach(detail => failures.push({ page: where + " › chapter " + (at + 1), width, height, rule: "the rail holds its lit name", detail }));
            if (first === null) {
                first = read;
                continue;
            }
            for (const key of ["side", "gap", "large", "titles", "lists"]) {
                if (String(read[key]) !== String(first[key])) {
                    failures.push({ page: where + " › chapter " + (at + 1), width, height, rule: "every chapter is drawn alike", detail: key + ": " + read[key] + ", the first chapter's " + first[key] });
                }
            }
        }
        await rail.nth(0).click({ force: true });
        await page.waitForTimeout(300);
    }
    await page.setViewportSize({ width: 1920, height: 1000 });
    return failures;
}

/**
 * EVERY DIALOG OPENS AT ITS FRAME'S TOP (owner, 2026-11-19 23:15 UTC+2: "The dialogue cards' level are different on the Segment. Fix it."; layout rules section 23,
 * "Every dialog opens at its frame's top"): each master tile of the page's first chapter opened in turn at 1920 x 1000, its dialog's top read against the top of the frame as it shows
 * (a Segment's chapter, a page's frame); every one within a pixel of it.
 */
export async function checkDialogLevel(page, where) {
    const failures = [];
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const count = await page.evaluate(() => [...document.querySelectorAll(".section-tiles-quad .section-tile")].filter(tile => tile.getBoundingClientRect().width > 0).length);
    for (let at = 0; at < count; at++) {
        const read = await page.evaluate(index => {
            const tile = [...document.querySelectorAll(".section-tiles-quad .section-tile")].filter(node => node.getBoundingClientRect().width > 0)[index];
            if (!tile) {
                return null;
            }
            const clear = colour => colour === "" || colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);
            let frame = tile.closest(".business-foundation-input");
            for (let node = frame; node && !node.matches(".conversation-card"); node = node.parentElement) {
                if (!clear(getComputedStyle(node).backgroundColor)) {
                    frame = node;
                    break;
                }
            }
            tile.scrollIntoView({ block: "nearest" });
            return { title: tile.getAttribute("aria-label")?.split(",")[0] ?? "", frame: frame ? frame.getBoundingClientRect().top : null };
        }, at);
        if (!read || read.frame === null) {
            continue;
        }
        // (by the pointer, on the title: a click on a list line opens that line's card)
        await page.locator(".section-tiles-quad .section-tile:visible").nth(at).click({ position: { x: 60, y: 30 } }).catch(() => {});
        await page.waitForTimeout(700);
        const top = await page.evaluate(() => {
            const dialog = [...document.querySelectorAll(".section-tile-dialog, .floating-card-host")].find(node => node.getBoundingClientRect().width > 0);
            return dialog && dialog.matches(".section-tile-dialog") ? dialog.getBoundingClientRect().top : null;
        });
        const frame = read.frame;
        if (top !== null && Math.abs(top - Math.max(frame, 0)) > 1 && top > frame) {
            failures.push({ page: where, width: 1920, rule: "every dialog opens at its frame's top", detail: read.title + ": the dialog's top " + Math.round(top) + ", the frame's " + Math.round(frame) });
        }
        // (closed as a reader closes it, until no dialog or card stands open)
        for (let tries = 0; tries < 4 && await page.evaluate(() => [...document.querySelectorAll(".section-tile-dialog, .floating-card-host")].some(node => node.getBoundingClientRect().width > 0)); tries++) {
            await page.keyboard.press("Escape");
            await page.waitForTimeout(400);
        }
    }
    return failures;
}

/**
 * A LONG TAB IN A SHORT WINDOW (layout check, 2026-11-21): a dialog's tab with many bullets -- the Strategic Period's Themes, nine and more -- in a window too short for it.
 * The tab was placed from its own height, and its height from where it stood (the bullets make room round the arrow), so each moved the other a pixel at a time until
 * React stopped and the page failed. Thirteen Themes are made, the last one's dialog is opened (the case found) at 1366 x 768 and at 768 x 1000, and the page must stand:
 * no failure, the Theme's dialog open, and its tab at rest (the same top over a second). The Organisation is put back as it was.
 */
export async function checkLongRail(page, base, where) {
    const failures = [];
    // (The Organisation open, read from where the app keeps it (IndexedDbStorage): the one stored that holds Themes. It is written back through localStorage, which the
    // app moves in when the page is loaded again -- as seedExample does.)
    const saved = await page.evaluate(async () => {
        const db = await new Promise((resolve, reject) => { const opening = indexedDB.open("northstardust", 1); opening.onsuccess = () => resolve(opening.result); opening.onerror = () => reject(opening.error); });
        const store = db.transaction("organizations", "readonly").objectStore("organizations");
        const [keys, values] = await Promise.all([store.getAllKeys(), store.getAll()].map(asked => new Promise(resolve => { asked.onsuccess = () => resolve(asked.result); })));
        db.close();
        const at = keys.findIndex((name, index) => String(name).startsWith("northstardust-organization-") && String(values[index]).includes("\"themes\""));
        return at < 0 ? { key: "", text: null } : { key: String(keys[at]), text: String(values[at]) };
    });
    if (!saved.text) {
        return failures;
    }
    let crashed = false;
    const onConsole = message => { if (/crashed while rendering|Maximum update depth/.test(message.text())) { crashed = true; } };
    page.on("console", onConsole);
    try {
        const added = await page.evaluate(({ key, text }) => {
            const org = JSON.parse(text);
            let found = false;
            const visit = (node) => {
                if (!node || typeof node !== "object") { return; }
                if (Array.isArray(node.themes) && node.themes.every(theme => theme && typeof theme.id === "string")) {
                    found = true;
                    for (let n = node.themes.length + 1; node.themes.length < 13; n++) {
                        node.themes.push({ id: "theme-long" + n, name: "Theme " + n, description: "" });
                    }
                    return;
                }
                Object.values(node).forEach(visit);
            };
            visit(org);
            localStorage.setItem(key, JSON.stringify(org));
            // (Opened again with it: the page is loaded afresh.)
            localStorage.setItem("northstardust-selected-organization", key.slice("northstardust-organization-".length));
            return found;
        }, saved);
        // (An Organisation with no Strategic Period yet has no Themes to add to: nothing to check.)
        if (!added) {
            return failures;
        }
        if (!(await openPage(page, base, "Strategy System", "Strategy System"))) {
            return failures;
        }
        for (const [width, height] of [[1366, 768], [768, 1000]]) {
            const at = where + " (" + width + " x " + height + ")";
            await page.setViewportSize({ width, height });
            for (let tries = 0; tries < 4 && await page.evaluate(() => !!document.querySelector(".section-tile-dialog, .floating-card-host")); tries++) {
                await page.keyboard.press("Escape");
                await page.waitForTimeout(300);
            }
            await page.waitForTimeout(300);
            const opened = await page.evaluate(() => {
                const slot = [...document.querySelectorAll(".section-tile-slot")].find(candidate => (candidate.querySelector(".section-tile-title") || {}).textContent === "Strategic Period");
                const link = slot && slot.querySelector(".section-tile-link[data-link]");
                if (!link) { return false; }
                link.click();
                return true;
            });
            if (!opened) {
                continue;
            }
            await page.waitForTimeout(800);
            await page.evaluate(() => {
                const dialog = [...document.querySelectorAll(".section-tile-dialog")].pop();
                const theme = dialog && [...dialog.querySelectorAll("button.section-tile")].find(button => /Theme 13/.test(button.textContent || ""));
                theme?.click();
            });
            await page.waitForTimeout(1500);
            const tops = [];
            for (let sample = 0; sample < 10; sample++) {
                tops.push(await page.evaluate(() => { const tab = [...document.querySelectorAll(".carousel-rail-tab")].pop(); return tab ? Math.round(tab.getBoundingClientRect().top * 2) / 2 : null; }));
                await page.waitForTimeout(100);
            }
            const dialogs = await page.evaluate(() => document.querySelectorAll(".section-tile-dialog").length);
            if (crashed || dialogs < 2) {
                failures.push({ page: where, width, height, rule: "a dialog with a long tab opens in a short window, and the page stands", where: at, detail: { crashed, dialogs } });
            } else if (tops[0] === null || tops.some(top => top !== tops[0])) {
                failures.push({ page: where, width, height, rule: "a long tab comes to rest", where: at, detail: { tops } });
            }
        }
    } finally {
        page.off("console", onConsole);
        await page.evaluate(({ key, text }) => localStorage.setItem(key, text), saved);
        await openPage(page, base, "Strategy System", "Strategy System");
    }
    return failures;
}

/**
 * A DIALOG OPENED FROM A SCROLLED PAGE (layout rules section 23, "Every dialog opens at its frame's top"; section 10, "One rail for every layer"; 2026-11-20): at 768 x 1000,
 * where the stacked chapters run below the window, the page scrolled to its foot and its last Master Tile opened as a reader opens it. The dialog stands 12px under the
 * page title's underline (or at its frame's top where that shows lower), and its tab 12px under the dialog's top.
 */
export async function checkScrolledDialog(page, where) {
    const failures = [];
    await page.setViewportSize({ width: 768, height: 1000 });
    await page.waitForTimeout(300);
    const opened = await page.evaluate(async () => {
        const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
        window.scrollTo(0, document.documentElement.scrollHeight);
        await pause(150);
        const tiles = [...document.querySelectorAll(".section-tiles-quad .section-tile")].filter(tile => tile.getBoundingClientRect().width > 0 && !tile.closest(".section-tile-overlay"));
        const tile = tiles[tiles.length - 1];
        if (!tile || window.scrollY < 1) {
            return null;
        }
        tile.scrollIntoView({ block: "nearest" });
        await pause(60);
        tile.click();
        await pause(900);
        const dialog = document.querySelector(".section-tile-dialog");
        const underline = document.querySelector(".interview-divider");
        const tab = [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].find(node => node.getBoundingClientRect().width > 0);
        if (!dialog || !underline) {
            return null;
        }
        const title = (tile.querySelector(".section-tile-title") || tile).textContent.trim();
        const top = dialog.getBoundingClientRect().top;
        // (A tablet in portrait holds the tab in the footer's band, as a phone does: owner, 2026-11-24 10:12 UTC+2; its place there is the band's, not the dialog's.)
        const inBand = tab && getComputedStyle(tab).position === "fixed" && Math.abs(tab.getBoundingClientRect().bottom - window.innerHeight) < 1;
        return { title, top, rest: underline.getBoundingClientRect().bottom + 12, tab: tab && !inBand ? tab.getBoundingClientRect().top - top : null };
    });
    if (opened) {
        if (opened.top < opened.rest - 1) {
            failures.push({ page: where, width: 768, rule: "a dialog opened from a scrolled page stands 12px under the page title's underline", detail: opened.title + ": its top " + Math.round(opened.top) + ", wanted " + Math.round(opened.rest) });
        }
        if (opened.tab !== null && Math.abs(opened.tab - 12) > 0.6) {
            failures.push({ page: where, width: 768, rule: "a dialog opened from a scrolled page has its tab 12px under its top", detail: opened.title + ": " + Math.round(opened.tab) + "px" });
        }
    }
    for (let tries = 0; tries < 4 && await page.evaluate(() => !!document.querySelector(".section-tile-dialog, .floating-card-host")); tries++) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    return failures;
}

/**
 * THE CAPABILITY PAGES' ARROWS (owner, 2026-11-23 19:16 UTC+2: "enlarge the tiles and system frames, so the navigation arrow to be in the mid between the Tiles";
 * layout rules section 10): on each Capability's page whose Systems stand in two rows, the page arrow's centre stands in the gap between the rows (2px at most
 * from its middle), in a wide and a laptop window.
 */
export async function checkCapabilityArrows(page, base) {
    const failures = [];
    for (const [width, height] of [[1870, 1000], [1366, 768]]) {
        await page.setViewportSize({ width, height });
        await page.goto(base + "/assistant");
        await page.waitForTimeout(1000);
        const names = await page.evaluate(() => [...document.querySelectorAll(".capability-tiles .section-tile")].map(tile => (tile.getAttribute("aria-label") ?? "").split(",")[0]));
        for (const name of names) {
            await page.goto(base + "/assistant");
            await page.waitForTimeout(800);
            await page.evaluate(wanted => [...document.querySelectorAll(".capability-tiles .section-tile")].find(tile => (tile.getAttribute("aria-label") ?? "").split(",")[0] === wanted)?.click(), name);
            await page.waitForTimeout(1500);
            const read = await page.evaluate(() => {
                const tiles = [...document.querySelectorAll(".capability-systems-frame .section-tile")].map(tile => tile.getBoundingClientRect()).filter(rect => rect.width > 0);
                const arrow = document.querySelector(".bullet-rail-head > .page-arrow")?.getBoundingClientRect();
                const tops = [...new Set(tiles.map(rect => Math.round(rect.top)))].sort((a, b) => a - b);
                if (!arrow || tops.length !== 2) {
                    return null;
                }
                const upper = Math.max(...tiles.filter(rect => Math.round(rect.top) === tops[0]).map(rect => rect.bottom));
                return { arrow: arrow.top + arrow.height / 2, middle: (upper + tops[1]) / 2 };
            });
            if (read && Math.abs(read.arrow - read.middle) > 2) {
                failures.push({ page: "Capabilities › " + name, width, height, rule: "a Capability page's arrows stand between its rows of Systems", detail: "the arrow's centre " + Math.round(read.arrow) + ", the gap's middle " + Math.round(read.middle) });
            }
        }
    }
    return failures;
}

/**
 * NO PAGE OF TILES SCROLLS ON A LANDSCAPE SCREEN (owner, 2026-11-23 20:58 UTC+2: "I do not want the user, specially on landscape size screens to scroll down"; layout
 * rules section 4, "The page's sizes"): every System page of tiles at four landscape windows (the browser's visible area on common screens), its master tiles square
 * and one size, the page no taller than the window.
 */
export async function checkLandscapePages(page, base) {
    const failures = [];
    const pages = [["Identity System", "Identity System"], ["Brand System", "Brand System"], ["Strategy System", "Strategy System"], ["Business System", "Foundation & Engagement"], ["Business System", "Infrastructure & Capability"], ["Business System", "Financials"]];
    for (const [width, height] of [[1920, 950], [1536, 730], [1440, 770], [1366, 640], [1024, 768]]) {
        await page.setViewportSize({ width, height });
        for (const [system, name] of pages) {
            if (!(await openPage(page, base, system, name))) {
                continue;
            }
            await page.waitForTimeout(1200);
            const read = await page.evaluate(() => {
                const tiles = [...document.querySelectorAll(".section-tiles-quad .section-tile")].map(tile => tile.getBoundingClientRect()).filter(rect => rect.width > 0);
                return {
                    scroll: document.documentElement.scrollHeight - window.innerHeight,
                    square: tiles.every(rect => Math.abs(rect.width - rect.height) <= 1),
                    sides: [...new Set(tiles.map(rect => Math.round(rect.width)))],
                };
            });
            const where = system + " › " + name;
            if (read.scroll > 1) {
                failures.push({ page: where, width, height, rule: "a page of tiles never scrolls on a landscape screen", detail: "it scrolls " + read.scroll + "px" });
            }
            if (!read.square || read.sides.length > 1) {
                failures.push({ page: where, width, height, rule: "every master tile is square and one size", detail: read.sides.join(", ") });
            }
        }
    }
    return failures;
}

/**
 * THE PHONE'S PAGES (owner, 2026-11-28 01:11 to 01:36 UTC+2, phone round 5: "Obvious, there is a deeper bug in the root"; layout rules section 4, "A phone's band and
 * pages"): on an upright phone (390 x 844) and one turned sideways (844 x 390), every System page of tiles and a System's Introduction --
 * 1. no footer band is drawn with nothing in it, and an empty band takes no room: the page ends 12px under its content;
 * 2. upright, the first chapter's content -- its heading's words, or its first row of master tiles -- stands 12px under the title's rule (the chapter's 1px
 *    edge, and the line round a heading's letters, aside);
 * 3. every page title is one size and weight, and every chapter title one size.
 */
export async function checkPhonePages(page, base) {
    const failures = [];
    const pages = [["Identity System", "Identity System"], ["Identity System", "Introduction"], ["Brand System", "Brand System"], ["Strategy System", "Strategy System"], ["Business System", "Foundation & Engagement"], ["Business System", "Infrastructure & Capability"], ["Business System", "Financials"]];
    for (const [width, height] of [[360, 780], [390, 844], [844, 390]]) {
        await page.setViewportSize({ width, height });
        const titles = new Map();
        const chapters = new Map();
        for (const [system, name] of pages) {
            if (!(await openPage(page, base, system, name))) {
                continue;
            }
            await page.waitForTimeout(1200);
            // (Measured at the page's top, as it opens: opening the page's cards may have scrolled it.)
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.waitForTimeout(300);
            const read = await page.evaluate(() => {
                const footer = document.querySelector(".workspace-footer");
                const style = footer ? getComputedStyle(footer) : null;
                const drawn = !!footer && footer.offsetHeight > 0 && style.display !== "none" && (style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.boxShadow !== "none");
                const shown = node => node.offsetWidth > 0 && node.offsetHeight > 0 && getComputedStyle(node).visibility !== "hidden";
                const holds = [...document.querySelectorAll(".workspace-footer button, .workspace-footer a, .bullet-rails .bullet-rail-dot, .bullet-rails .page-arrow")].some(shown);
                const main = document.querySelector("main.conversation-content");
                const reserve = main ? parseFloat(getComputedStyle(main).paddingBottom) : 0;
                const rule = document.querySelector(".interview-divider");
                const tiles = [...document.querySelectorAll(".section-tiles-quad .section-tile, .business-foundation-input:has(.section-tiles-quad) > .card-title-block .answer-column-label-text, .segment-chapter:not([hidden]) .tiles-frame-head .business-foundation-frame-name")].map(tile => tile.getBoundingClientRect()).filter(box => box.width > 0);
                const span = [...document.querySelectorAll(".interview-header h1 > span")].find(node => node.getClientRects().length > 0 && node.textContent.trim());
                const heads = [...document.querySelectorAll(".business-foundation-input .answer-column-label, .segment-chapter:not([hidden]) .tiles-frame-head .field-group-title")].filter(node => node.getClientRects().length > 0);
                return {
                    emptyBand: drawn && !holds,
                    reserve,
                    holds,
                    firstGap: rule && rule.offsetWidth > 0 && tiles.length > 0 ? Math.round(Math.min(...tiles.map(box => box.top)) - rule.getBoundingClientRect().bottom) : null,
                    title: span ? getComputedStyle(span).fontSize + " " + getComputedStyle(span).fontWeight : null,
                    chapter: heads.map(node => getComputedStyle(node).fontSize)
                };
            });
            const where = system + " › " + name;
            if (read.emptyBand) {
                failures.push({ page: where, width, height, rule: "no footer band is drawn with nothing in it", detail: "an empty band" });
            }
            if (!read.holds && read.reserve > 13) {
                failures.push({ page: where, width, height, rule: "an empty band takes no room: the page ends 12px under its content", detail: "the page keeps " + read.reserve + "px at its foot" });
            }
            if (height > width && read.firstGap !== null && (read.firstGap < 11 || read.firstGap > 14)) {
                failures.push({ page: where, width, height, rule: "the first row of tiles stands 12px under the title's rule", detail: read.firstGap + "px" });
            }
            if (read.title) {
                titles.set(where, read.title);
            }
            read.chapter.forEach(size => chapters.set(where + " " + size, size));
        }
        if (new Set(titles.values()).size > 1) {
            failures.push({ page: "every phone page", width, height, rule: "every page title is one size and weight", detail: [...titles].map(([where, look]) => where + ": " + look).join("; ") });
        }
        if (new Set(chapters.values()).size > 1) {
            failures.push({ page: "every phone page", width, height, rule: "every chapter title is one size", detail: [...chapters.keys()].join("; ") });
        }
    }
    await page.setViewportSize({ width: 1920, height: 1000 });
    return failures;
}

/**
 * EVERY DIALOG SCROLLS UNDER A FINGER (owner, 2026-11-28 19:47 and 19:50 UTC+2, phone round 7: "Did you check the dialogue cards, to be able to scroll?"; "Dialogue
 * cards do not scroll!!!"): on a touch phone (390 x 844, touch events, not the mouse's wheel), every master tile of every System page is opened, and a dialog
 * taller than the screen is swiped up from its middle: its layer must move. A dialog's body or a tile's list that keeps the gesture to itself fails here.
 */
/**
 * EVERY LAYER STAYS ON A 360PX PHONE'S SCREEN, ITS LABELS 6PX OVER THEIR CELLS (owner, 2026-11-29, phone round 9, point 16: "Check everywhere the gaps! Specially the
 * vertical. Check what the documents say"; layout rules, "Card body": a label over its cell 6px apart): every master tile's dialog on six System pages and the
 * first card or dialog each of its tiles opens, upright at 360 x 780 -- nothing drawn past the screen's sides (the page slid sideways), and every label that
 * stands over its cell 4 to 8px above it. A fold arrow's press area, a turned Roadmap and a scroller's own content are not counted.
 */
export async function checkPhoneLayers(page, base, example) {
    const failures = [];
    const context = await page.context().browser().newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} });
    const phone = await context.newPage();
    const measure = () => phone.evaluate(() => {
        const layer = [...document.querySelectorAll(".section-tile-overlay, .floating-card-host")].pop();
        if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
            return [];
        }
        const found = [];
        const scrollsX = (element) => {
            for (let node = element.parentElement; node && node !== layer.parentElement; node = node.parentElement) {
                if (/(auto|scroll)/.test(getComputedStyle(node).overflowX) && node.scrollWidth > node.clientWidth + 1) {
                    return true;
                }
            }
            return false;
        };
        for (const element of layer.querySelectorAll("*")) {
            const box = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            if (box.width === 0 || box.height === 0 || style.visibility === "hidden" || style.position === "fixed" || style.clipPath !== "none") {
                continue;
            }
            if (element.closest(".label-arrow, .roadmap, [data-scroll-x], .press-area") || scrollsX(element)) {
                continue;
            }
            if (box.right > innerWidth + 1 || box.left < -1) {
                found.push({ rule: "a phone's layer stays on the screen", detail: element.tagName.toLowerCase() + "." + String(element.className).split(" ")[0] + " at " + Math.round(box.left) + " to " + Math.round(box.right) });
            }
            // (Words that do not wrap -- a figure line, a label -- stay on the screen too (phone round 10: a cost line ran past the tile).)
            if (element.children.length === 0 && style.overflowX === "visible" && element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 2 && !element.matches("input, textarea, select")) {
                const range = document.createRange();
                range.selectNodeContents(element);
                const words = range.getBoundingClientRect();
                if (words.right > innerWidth + 1) {
                    found.push({ rule: "a phone's words stay on the screen", detail: element.tagName.toLowerCase() + "." + String(element.className).split(" ")[0] + " to " + Math.round(words.right) });
                }
            }
        }
        // (THE SAME 12px UNDER EVERY CARD'S "Recorded" (phone round 11: "Is the bottom gap ... same on all the cards?"): scrolled to its end, a floating card's
        // note stands 12px (10 to 14) over the footer's band, or over the screen's foot where the layer has no band.)
        const recorded = layer.matches(".floating-card-host") ? layer.querySelector(".floating-card-recorded") : null;
        if (recorded && recorded.getClientRects().length) {
            const scroller = [layer, ...document.querySelectorAll(".section-tile-overlay")].find(node => node.scrollHeight > node.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(node).overflowY));
            if (scroller) {
                scroller.scrollTop = scroller.scrollHeight;
            }
            const band = [...document.querySelectorAll(".carousel-rail")].filter(rail => rail.getClientRects().length).map(rail => rail.getBoundingClientRect().top);
            const foot = band.length ? Math.min(...band) : innerHeight;
            const gap = Math.round(foot - recorded.getBoundingClientRect().bottom);
            if (gap >= 0 && (gap < 10 || gap > 14) && recorded.getBoundingClientRect().bottom > innerHeight * 0.5) {
                found.push({ rule: "a card's Recorded stands 12px over the footer", detail: gap + "px" });
            }
            if (scroller) {
                scroller.scrollTop = 0;
            }
        }
        // (A label beside its control keeps 4px or more before it (phone round 10: the desktop's label column on a phone; a long label wraps, a ticked label
        // widens its column).)
        for (const field of layer.querySelectorAll(".business-field-side, .business-field-inline, .business-foundation-field, .legal-entity-field")) {
            const parts = [...field.children].filter(child => child.getClientRects().length);
            const label = parts[0];
            const cell = parts.slice(1).find(child => child.matches("input, textarea, .option-picker, .date-cell, .month-picker, .business-capability-price, .business-capability-performers"));
            if (!label || !cell) {
                continue;
            }
            const words = document.createRange();
            words.selectNodeContents(label);
            const left = words.getBoundingClientRect();
            const right = cell.getBoundingClientRect();
            if (right.top < left.bottom - 1 && left.right > right.left - 4) {
                found.push({ rule: "a label beside its cell stands clear of it", detail: label.textContent.trim().slice(0, 40) + ": " + Math.round(left.right) + " over " + Math.round(right.left) });
            }
        }
        const control = (node) => node && (node.matches("input, textarea, .option-picker, .date-cell") || node.firstElementChild?.matches?.("input, textarea, .option-picker, .date-cell"));
        for (const label of layer.querySelectorAll(".legal-entity-label-info, .business-foundation-label-info, .field-label")) {
            const next = label.nextElementSibling;
            if (!control(next)) {
                continue;
            }
            const above = label.getBoundingClientRect();
            const below = next.getBoundingClientRect();
            if (!above.height || !below.height || below.top < above.bottom - 1) {
                continue;
            }
            const gap = Math.round(below.top - above.bottom);
            if (gap < 4 || gap > 8) {
                found.push({ rule: "a label stands 6px over its cell", detail: label.textContent.trim().slice(0, 40) + ": " + gap + "px" });
            }
        }
        return found.slice(0, 6);
    });
    const layers = () => phone.evaluate(() => document.querySelectorAll(".section-tile-overlay, .floating-card-host").length);
    const close = () => phone.evaluate(() => { if (document.querySelector(".section-tile-overlay, .floating-card-host")) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } });
    try {
        await seedExample(phone, base, example);
        const pages = [["Identity System", "Identity System"], ["Brand System", "Brand System"], ["Strategy System", "Strategy System"], ["Business System", "Foundation & Engagement"], ["Business System", "Infrastructure & Capability"], ["Business System", "Financials"]];
        for (const [system, name] of pages) {
            if (!(await openPage(phone, base, system, name))) {
                continue;
            }
            await phone.waitForTimeout(800);
            const count = await phone.evaluate(() => document.querySelectorAll(".section-tile").length);
            for (let at = 0; at < count; at++) {
                for (let guard = 0; guard < 4 && (await layers()) > 0; guard++) {
                    await close();
                    await phone.waitForTimeout(400);
                }
                const title = await phone.evaluate(index => {
                    const tile = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                    if (!tile) {
                        return null;
                    }
                    tile.scrollIntoView({ block: "center" });
                    tile.click();
                    return (tile.getAttribute("aria-label") ?? tile.textContent ?? "").split(",")[0].trim().slice(0, 40);
                }, at);
                if (!title) {
                    continue;
                }
                await phone.waitForTimeout(1000);
                if ((await layers()) === 0) {
                    continue;
                }
                for (const failure of await measure()) {
                    failures.push({ page: system + " › " + name + " › " + title, width: 360, height: 780, ...failure });
                }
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
                    for (const failure of await measure()) {
                        failures.push({ page: system + " › " + name + " › " + title + " › " + sub, width: 360, height: 780, ...failure });
                    }
                }
            }
        }
    } finally {
        await context.close();
    }
    return failures;
}

export async function checkDialogTouchScroll(page, base, example) {
    const failures = [];
    const context = await page.context().browser().newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} });
    const phone = await context.newPage();
    try {
        await seedExample(phone, base, example);
        const cdp = await context.newCDPSession(phone);
        const pages = [["Identity System", "Identity System"], ["Brand System", "Brand System"], ["Strategy System", "Strategy System"], ["Business System", "Foundation & Engagement"], ["Business System", "Infrastructure & Capability"], ["Business System", "Financials"]];
        for (const [system, name] of pages) {
            if (!(await openPage(phone, base, system, name))) {
                continue;
            }
            await phone.waitForTimeout(800);
            const count = await phone.evaluate(() => document.querySelectorAll(".section-tiles-quad .section-tile").length);
            for (let at = 0; at < count; at++) {
                // (Each dialog closed before the next opens -- by its own Back: Escape on the page itself would leave the page.)
                await phone.evaluate(() => { if (document.querySelector(".section-tile-overlay")) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } });
                await phone.waitForTimeout(400);
                const title = await phone.evaluate(index => {
                    window.scrollTo(0, 0);
                    const tile = document.querySelectorAll(".section-tiles-quad .section-tile")[index];
                    if (!tile || tile.getBoundingClientRect().width === 0) {
                        return null;
                    }
                    tile.click();
                    return tile.querySelector(".section-tile-title")?.textContent?.trim() ?? String(index);
                }, at);
                if (!title) {
                    continue;
                }
                await phone.waitForTimeout(900);
                const before = await phone.evaluate(() => {
                    const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                    return layer ? { tall: layer.scrollHeight > layer.clientHeight + 40, top: layer.scrollTop } : null;
                });
                if (!before || !before.tall) {
                    continue;
                }
                await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 600 }] });
                for (let step = 1; step <= 15; step++) {
                    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y: 600 - step * 20 }] });
                    await phone.waitForTimeout(16);
                }
                await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
                await phone.waitForTimeout(500);
                const after = await phone.evaluate(() => [...document.querySelectorAll(".section-tile-overlay")].pop()?.scrollTop ?? 0);
                if (after <= before.top) {
                    failures.push({ page: system + " › " + name + " › " + title, width: 390, height: 844, rule: "a dialog taller than the screen scrolls under a finger", detail: "the layer did not move" });
                }
            }
        }
    } finally {
        await context.close();
    }
    return failures;
}

export async function runLayoutCheck(page, { base = "http://localhost:1420", probe, pages = PAGES, widths, sizes = (widths ?? WIDTHS).map(width => [width, 1000]), themes = THEMES, reference } = {}) {
    const failures = [];
    // The reference x: the first Legal Entity card's (measured here, or handed in by a run that measured it once).
    let referenceX = reference ?? null;
    if (reference === undefined && await openPage(page, base, "Identity System", "Identity System")) {
        const card = page.locator(".legal-entity-card .strategy-box-remove").first();
        if (await card.count()) {
            referenceX = await removeLook(page, card);
        }
    }
    for (const [system, names] of pages) {
        for (const name of names) {
            if (!(await openPage(page, base, system, name))) {
                failures.push({ page: system + " › " + name, rule: "page opens", detail: "not found" });
                continue;
            }
            await page.addScriptTag({ content: probe });
            await page.setViewportSize({ width: 1920, height: 1000 });
            failures.push(...(await checkReactions(page, system + " › " + name)));
            if (referenceX) {
                failures.push(...(await checkRemoveLook(page, system + " › " + name, referenceX)));
            }
            for (const theme of themes) {
                await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), theme);
                for (const [width, height] of sizes) {
                    await page.setViewportSize({ width, height });
                    // (EACH WINDOW AND THEME FROM THE PAGE AT REST (2026-11-20): no layer left open by the last pass, the window at its top -- a dark pass after the light
                    // one had started where the light one ended, and found what a fresh start does not.)
                    for (let tries = 0; tries < 4 && await page.evaluate(() => !!document.querySelector(".section-tile-dialog, .floating-card-host")); tries++) {
                        await page.keyboard.press("Escape");
                        await page.waitForTimeout(300);
                    }
                    // (Nothing focused: a closed card gives the focus back to the "+" that opened it, which then shows its focus look, not its rest look.)
                    await page.evaluate(() => { window.scrollTo(0, 0); if (document.activeElement instanceof HTMLElement) { document.activeElement.blur(); } });
                    // (The pointer off every control: a "+" box under it at the last pass's place showed its hover look, no stroke.)
                    await page.mouse.move(width - 1, height - 1);
                    await page.waitForTimeout(300);
                    // (The page at rest before it is measured: fonts loaded, transitions ended (layout-probe.js, quiet()). 2026-11-22: on a busy run a page
                    // was measured mid-transition, and the wide check found different things from run to run.)
                    await page.evaluate(() => window.__layoutProbe.quiet());
                    // The page as drawn, then every section tile's dialog opened in turn
                    // (a page with no tiles is just the page).
                    const found = await page.evaluate(spec => window.__layoutProbe.checkWithTiles(spec), SPEC);
                    failures.push(...found.map(failure => ({ page: system + " › " + name, theme, width, ...(height !== 1000 ? { height } : {}), ...failure })));
                }
            }
            failures.push(...(await checkChapters(page, system + " › " + name)));
            failures.push(...(await checkDialogLevel(page, system + " › " + name)));
            failures.push(...(await checkScrolledDialog(page, system + " › " + name)));
            if (/^Strategy System$/.test(name)) {
                failures.push(...(await checkLongRail(page, base, system + " › " + name)));
            }
            // THE ARROWS' AND THE RAILS' TOOLTIPS, beside their triggers and never underlined (Interface 8), at a wide and a narrow window.
            for (const [width, height] of [[1920, 1100], [1366, 768]]) {
                await page.setViewportSize({ width, height });
                await page.waitForTimeout(300);
                failures.push(...(await checkTooltips(page, system + " › " + name + " (" + width + " x " + height + ")")));
            }
            await page.setViewportSize({ width: 1920, height: 1000 });
            await page.waitForTimeout(300);
            // The real mouse on the list items of the first-row tiles (3. Infrastructure & Capability), in a tall and a low window.
            if (/Infrastructure/.test(name)) {
                await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), "light");
                for (const [width, height] of [[1366, 1000], [1366, 700], [1920, 1000]]) {
                    await page.setViewportSize({ width, height });
                    await page.waitForTimeout(300);
                    failures.push(...(await checkRealMouse(page, system + " › " + name + " (" + width + " x " + height + ")")));
                }
            }
            // A SUBCHANNEL'S CARD WITH ITS ACTIONS (owner, 2026-11-16 14:24: "Ensure the cards align properly within each row"): from Customer Engagement, the
            // first chapter's Channels & Journey, its first channel, its first subchannel's card, read for the lists' edges and the action cards' lines in each theme.
            if (/Customer Engagement/.test(name)) {
                await page.setViewportSize({ width: 1920, height: 1000 });
                await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), "light");
                const master = page.locator(".section-tile", { hasText: "Channels &" }).first();
                if (await master.count()) {
                    await master.click({ position: { x: 150, y: 280 } });
                    await page.waitForTimeout(800);
                    // (The dialog by channel, whichever view the tiles' walk left it in.)
                    const byChannel = page.getByRole("radio", { name: "Channels", exact: true }).first();
                    if (await byChannel.count()) {
                        await byChannel.check();
                        await page.waitForTimeout(400);
                    }
                    const channel = page.locator(".section-tile-dialog .section-tile").first();
                    if (await channel.count()) {
                        await channel.click({ position: { x: 100, y: 30 } });
                        await page.waitForTimeout(900);
                        const sub = page.locator(".section-tile-overlay .card-tile").first();
                        if (await sub.count() && !(await page.locator(".floating-card-host").count())) {
                            await sub.click({ position: { x: 100, y: 20 } });
                            await page.waitForTimeout(900);
                        }
                        for (const theme of themes) {
                            await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), theme);
                            await page.waitForTimeout(200);
                            const found = await page.evaluate(spec => window.__layoutProbe.check(spec), SPEC);
                            failures.push(...found.filter(failure => /cards of a list|link line keeps|action card's/.test(failure.rule)).map(failure => ({ page: system + " › " + name + " › a subchannel's card", theme, width: 1920, ...failure })));
                        }
                    }
                    await page.keyboard.press("Escape");
                    await page.keyboard.press("Escape");
                    await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), "light");
                }
            }
            // THE DOCUMENTS' PAPER in every reading mode (owner, 2026-11-14 23:37): from Financials, the Workbook's three documents, each read for the
            // paper's contrast alone (rule 0e) in each theme.
            if (/Financials/.test(name)) {
                await page.setViewportSize({ width: 1920, height: 1000 });
                const workbook = page.getByRole("button", { name: /Workbook/i }).first();
                if (await workbook.count()) {
                    await workbook.click();
                    await page.waitForTimeout(800);
                    for (const tab of ["Business Plan", "Business Model Canvas", "Financial Forecast"]) {
                        const button = page.getByRole("tab", { name: tab }).first();
                        if (!(await button.count())) {
                            continue;
                        }
                        await button.click();
                        await page.waitForTimeout(500);
                        for (const theme of themes) {
                            await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), theme);
                            await page.waitForTimeout(200);
                            const found = await page.evaluate(spec => window.__layoutProbe.check(spec), SPEC);
                            failures.push(...found.filter(failure => /documents' paper/.test(failure.rule)).map(failure => ({ page: "Workbook › " + tab, theme, width: 1920, ...failure })));
                        }
                    }
                    await page.evaluate(value => document.documentElement.setAttribute("data-theme", value), "light");
                }
            }
        }
    }
    return failures;
}

/**
 * THE DEV SERVER: the check needs the app running. Where nothing answers at the address, it starts `npm run dev` itself (and stops it at the end), so
 * "ERR_CONNECTION_REFUSED" never ends a run; the server it finds already running is left alone.
 */
async function ensureServer(base) {
    const up = async () => { try { return (await fetch(base)).ok; } catch { return false; } };
    if (await up() || !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(base)) {
        return () => {};
    }
    console.error("No server at " + base + ": starting npm run dev for the check.");
    const { spawn, execSync } = await import("node:child_process");
    const child = spawn("npm", ["run", "dev"], { shell: true, stdio: "ignore", cwd: fileURLToPath(new URL("../../../", import.meta.url)) });
    for (let wait = 0; wait < 90 && !(await up()); wait += 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    if (!(await up())) {
        console.error("The dev server did not start in 90 seconds.");
    }
    return () => {
        try {
            if (process.platform === "win32") {
                execSync("taskkill /pid " + child.pid + " /T /F", { stdio: "ignore" });
            } else {
                child.kill();
            }
        } catch { /* already gone */ }
    };
}

// As a script: node tools/scripts/layout-check/run.mjs
// (Run inside an async function, not with top-level await, so this module finishes loading at once: phone-rhythm.mjs and wide-passes.mjs import its helpers,
// and with top-level await their import waited for this script to end, which waited for them -- the run never ended (CI, 2026-12-02: 90+ minutes).)
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) (async () => {
    const stopServer = await ensureServer(process.env.BASE_URL ?? "http://localhost:1420");
    process.on("exit", stopServer);
    const { chromium } = await import("playwright");
    const browser = await chromium.launch(process.env.PW_EXECUTABLE ? { executablePath: process.env.PW_EXECUTABLE } : process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
    // STEADIER ON A BUSY MACHINE: every wait of the check is first the fonts being ready (a line measured before the font swaps has the wrong height), then its time times CHECK_SLOW
    // (1.5 by default; CHECK_SLOW=3 on a machine that is busy with other work, 1 on a quiet one).
    const slow = Number(process.env.CHECK_SLOW ?? 1.5);
    // A page of its own, in a context of its own (its own storage): the pages are checked side by side.
    const newCheckPage = async () => {
        const context = await browser.newContext();
        const page = await context.newPage();
        const waitOnce = page.waitForTimeout.bind(page);
        page.waitForTimeout = async (milliseconds) => {
            await page.evaluate(() => document.fonts?.ready).catch(() => {});
            await waitOnce(Math.round(milliseconds * slow));
        };
        return page;
    };
    const probe = readFileSync(new URL("./layout-probe.js", import.meta.url), "utf8");
    const base = process.env.BASE_URL ?? "http://localhost:1420";
    const failures = [];
    // A quick run: CHECK_PAGES="Customer Engagement,Roadmap" CHECK_WIDTHS=1920 CHECK_THEMES=light CHECK_EXAMPLES=lumen node tools/scripts/layout-check/run.mjs
    // --quick: the one setting the baseline is made at (the Quillfield example and the proxy-tutoring fixture's Foundation page, 1920 wide, the light page); the full check is the same command without it.
    if (process.argv.includes("--quick")) {
        process.env.CHECK_WIDTHS ??= "1920";
        process.env.CHECK_THEMES ??= "light";
        process.env.CHECK_EXAMPLES ??= "quillfield,proxy-tutoring";
    }
    // --pages=Infrastructure,"Brand System": only those pages (the same as CHECK_PAGES), for a change made on one page.
    const pagesArg = process.argv.find(arg => arg.startsWith("--pages="));
    if (pagesArg) {
        process.env.CHECK_PAGES = pagesArg.slice("--pages=".length).replace(/"/g, "");
    }
    const only = (name) => process.env[name]?.split(",").map(entry => entry.trim()).filter(Boolean);
    const pageFilter = only("CHECK_PAGES");
    const pages = pageFilter ? PAGES.map(([system, names]) => [system, names.filter(name => pageFilter.some(entry => name.includes(entry)))]).filter(([, names]) => names.length > 0) : PAGES;
    // --wide: the three reading modes and the screen classes (WIDE_SIZES); CHECK_SIZES="768x1024,1440x864" picks the windows by hand.
    const wide = process.argv.includes("--wide");
    const sizeText = only("CHECK_SIZES")?.map(entry => entry.split("x").map(Number));
    const widths = only("CHECK_WIDTHS")?.map(Number);
    const sizes = sizeText ?? (widths ? widths.map(width => [width, 1000]) : wide ? WIDE_SIZES : SIZES);
    const themes = only("CHECK_THEMES") ?? (wide ? WIDE_THEMES : THEMES);
    const exampleFilter = only("CHECK_EXAMPLES");
    // SIDE BY SIDE (CHECK_WORKERS, 4 by default): every page of every example is a job, checked in a page of its own with its example seeded afresh;
    // the findings are listed in the same order as before (by example, then page).
    const jobs = [];
    for (const { name: example, file, pages: ownPages } of EXAMPLES.filter(entry => !exampleFilter || exampleFilter.some(text => entry.name.includes(text)))) {
        // (A fixture opens only the pages it is made for, within CHECK_PAGES.)
        const examplePages = ownPages ? ownPages.map(([system, names]) => [system, names.filter(name => pages.some(([other, kept]) => other === system && kept.includes(name)))]).filter(([, names]) => names.length > 0) : pages;
        for (const [system, names] of examplePages) {
            for (const name of names) {
                jobs.push({ example, file, system, name });
            }
        }
    }
    // The reference x (the first Legal Entity card's), measured once for each example.
    const references = new Map();
    const referenceOf = (job) => {
        if (!references.has(job.example)) {
            references.set(job.example, (async () => {
                const page = await newCheckPage();
                try {
                    await seedExample(page, base, readFileSync(job.file, "utf8"));
                    if (await openPage(page, base, "Identity System", "Identity System")) {
                        const card = page.locator(".legal-entity-card .strategy-box-remove").first();
                        if (await card.count()) {
                            return await removeLook(page, card);
                        }
                    }
                    return null;
                } finally {
                    await page.context().close();
                }
            })());
        }
        return references.get(job.example);
    };
    const results = new Array(jobs.length);
    let next = 0;
    const worker = async () => {
        while (next < jobs.length) {
            const index = next++;
            const job = jobs[index];
            const reference = await referenceOf(job);
            // (A page that reloads under the script -- the dev server hot-reloading, a slow machine -- makes the job start again, twice at most, instead of ending the run.)
            for (let attempt = 1; ; attempt += 1) {
                const page = await newCheckPage();
                try {
                    await seedExample(page, base, readFileSync(job.file, "utf8"));
                    results[index] = (await runLayoutCheck(page, { base, probe, pages: [[job.system, [job.name]]], sizes, themes, reference })).map(failure => ({ example: job.example, ...failure }));
                    // (A page not found while the machine is busy with the other pages is looked for once more before it is reported.)
                    if (attempt < 2 && results[index].some(failure => failure.rule === "page opens")) {
                        continue;
                    }
                    break;
                } catch (error) {
                    if (attempt >= 3 || !/context was destroyed|Target closed|net::ERR/.test(String(error))) {
                        throw error;
                    }
                    console.error("The page changed under the check (" + String(error).split("\n")[0] + "): starting " + job.system + " › " + job.name + " again.");
                } finally {
                    await page.context().close();
                }
            }
        }
    };
    const workers = Math.max(1, Number(process.env.CHECK_WORKERS ?? 4));
    await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker));
    results.forEach(found => failures.push(...(found ?? [])));
    // (The Capability pages, once, with the first example, where no page was picked: checkCapabilityArrows.)
    if (!pageFilter && jobs.length > 0) {
        const page = await newCheckPage();
        try {
            await seedExample(page, base, readFileSync(jobs[0].file, "utf8"));
            failures.push(...(await checkCapabilityArrows(page, base)).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkLandscapePages(page, base)).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkPhonePages(page, base)).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkDialogTouchScroll(page, base, readFileSync(jobs[0].file, "utf8"))).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkPhoneLayers(page, base, readFileSync(jobs[0].file, "utf8"))).map(failure => ({ example: jobs[0].example, ...failure })));
            // (THE ITEMS HIS PICTURES FOUND, KEPT FIXED (owner, 2026-12-02: "I DO NOT WANT TO COME BACK FOR THE SAME MISTAKES AGAIN!!!!"): every layer upright on his
            // phone (phone-rhythm.mjs), held sideways and on a laptop (wide-passes.mjs). Imported here, as they import this file's helpers.)
            const { checkPhoneRhythm } = await import("./phone-rhythm.mjs");
            const { checkLaptop, checkSideways } = await import("./wide-passes.mjs");
            const example = readFileSync(jobs[0].file, "utf8");
            failures.push(...(await checkPhoneRhythm(page, base, example)).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkSideways(page.context().browser(), base, example)).map(failure => ({ example: jobs[0].example, ...failure })));
            failures.push(...(await checkLaptop(page.context().browser(), base, example)).map(failure => ({ example: jobs[0].example, ...failure })));
        } finally {
            await page.context().close();
        }
    }
    console.error("Checked " + jobs.length + " pages (" + [...new Set(jobs.map(job => job.example))].join(", ") + "), " + Math.min(workers, jobs.length) + " side by side.");
    await browser.close();
    // THE BASELINE: the findings known today (BASELINE_FILE). The check fails only on a finding that is NOT in it, so it can run after every change; a finding that is gone is said, and the baseline is rewritten with --write-baseline.
    // (A card made by a "+" gets a random id each run: an id -- eight letters and digits after a hyphen -- is not part of a finding's key.)
    const plain = text => text.replace(/(?<=-)[a-z0-9]{8}(?![a-z0-9])/g, "~");
    const BASELINE_FILE = wide ? fileURLToPath(new URL("./baseline-wide.json", import.meta.url)) : STANDARD_BASELINE_FILE;
    const keyOf = failure => plain([failure.example, failure.page, failure.theme, failure.width, ...(failure.height ? [failure.height] : []), failure.rule, failure.where, failure.tile].join("|"));
    // WHAT THIS RUN COVERED (2026-11-22): the pages it opened, not the pages it found something on. A page checked with no findings had kept its old
    // entries, so the wide baseline held 2,709 entries no run found any more (all 397 under the 24px rule, and two pages since renamed). A full run
    // (every example, page, window and mode) covers every entry, old page names too; a run of some pages covers the entries of the pages it opened.
    const fullRun = !pageFilter && !exampleFilter && !sizeText && !widths && !only("CHECK_THEMES");
    const covered = entry => fullRun || jobs.some(job => job.example === entry.example && String(entry.page).startsWith(job.system + " › " + job.name));
    if (process.argv.includes("--write-baseline")) {
        const merged = new Map();
        if (existsSync(BASELINE_FILE)) {
            // (A run of some pages only keeps the others' findings.)
            for (const entry of JSON.parse(readFileSync(BASELINE_FILE, "utf8"))) {
                if (!covered(entry)) {
                    merged.set(entry.key, entry);
                }
            }
        }
        failures.forEach(failure => merged.set(keyOf(failure), { key: keyOf(failure), example: failure.example, page: failure.page, rule: failure.rule }));
        writeFileSync(BASELINE_FILE, JSON.stringify([...merged.values()], null, 1) + "\n");
        console.log("Baseline written: " + merged.size + " known findings.");
        process.exit(0);
    }
    const known = existsSync(BASELINE_FILE) && !process.argv.includes("--no-baseline") ? new Set(JSON.parse(readFileSync(BASELINE_FILE, "utf8")).map(entry => plain(entry.key))) : null;
    const shown = known ? failures.filter(failure => !known.has(keyOf(failure))) : failures;
    shown.forEach(failure => console.log(JSON.stringify(failure)));
    if (known) {
        const now = new Set(failures.map(keyOf));
        const gone = JSON.parse(readFileSync(BASELINE_FILE, "utf8")).filter(entry => covered(entry) && !now.has(plain(entry.key))).length;
        console.log("Layout check: " + shown.length + " NEW findings (" + (failures.length - shown.length) + " known in the baseline" + (gone > 0 ? ", " + gone + " of the baseline gone: rewrite it with --write-baseline" : "") + ").");
    } else {
        console.log(failures.length === 0 ? "Layout check: 0 failures." : "Layout check: " + failures.length + " failures.");
    }
    process.exit(shown.length === 0 ? 0 : 1);
})().catch(error => {
    console.error(error);
    process.exit(1);
});
