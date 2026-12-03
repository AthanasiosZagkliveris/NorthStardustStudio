/*
    HELD SIDEWAYS AND ON A LAPTOP (owner, 2026-12-02: "I DO NOT WANT TO COME BACK FOR THE SAME MISTAKES AGAIN!!!!"): the items his pictures found on a laptop and
    on a phone turned sideways, checked so a fixed thing cannot silently come back. docs/ai/09-layout-rules.md, section 4, "One rhythm on a phone, checked".

    On a laptop, 1440 x 900 and 1280 x 800, a mouse:
      1. The page's Back arrow starts on the logo's left edge ("The arrow's left side, should align with the Tiles' Icon left side").
      2. The Workbook's card has its top title band, side to side ("The top coloured tint band on the cards"); every Handbook and Workbook card's band one
         height ("One bands size on the workbook." "and handbook", 2026-12-03).
      3. Settings' title stands level with its panels' titles ("The alignment / level of the Settings title").
      4. Every master tile's card, and the first card in it, has its top title band; a card opened beside its dialog ends level with it ("The cards, lower
         part's level.", 2026-12-03); every band in a card at a step of the tint hierarchy (2026-12-03).
    Held sideways, 915 x 412, touch:
      5. A layer shows one Back, on its title's line, inside its card.
      6. No empty reserve under a layer's end; its last line clears the footer's band.
      7. The Roadmap: its card full width, its Back inside the card, a bar's name whole where its row has the room.

    Run alone, with the dev server up:  node tools/scripts/layout-check/wide-passes.mjs   (CHECK_EXAMPLES=lumen)
    run.mjs runs it with the first example.
*/

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { seedExample, openPage, EXAMPLES } from "./run.mjs";
import { RHYTHM_PAGES, measureEnd, measureNameRows, measureDoubleLines, measureFloatTop, measureLevel, measureTints, measureInfoEnabled } from "./phone-rhythm.mjs";

const agreed = () => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} };

/** The top 6px of the topmost card: a band is a ground other than the card's own (read from the drawn pixels: a band can be a shadow). */
async function topBand(page, probe) {
    const card = await page.evaluate(() => {
        const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body, .workbook-panel")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
        if (!layer) {
            return null;
        }
        const box = layer.getBoundingClientRect();
        return { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + 5), left: Math.round(box.left + 6), ground: getComputedStyle(layer).backgroundColor };
    });
    if (!card || !/\d/.test(card.ground)) {
        return null;
    }
    const png = (await page.screenshot()).toString("base64");
    const drawn = await probe.evaluate(async ({ png, points }) => {
        const image = await createImageBitmap(await (await fetch("data:image/png;base64," + png)).blob());
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const pen = canvas.getContext("2d");
        pen.drawImage(image, 0, 0);
        return points.map(([x, y]) => [...pen.getImageData(x, y, 1, 1).data].slice(0, 3));
    }, { png, points: [[card.x, card.y], [card.left, card.y]] });
    const ground = card.ground.match(/\d+/g).slice(0, 3).map(Number);
    const same = colour => colour.every((value, at) => Math.abs(value - ground[at]) < 4);
    return drawn.every(same) ? "no title band at the card's top" : null;
}

export async function checkLaptop(browser, base, example) {
    const failures = [];
    for (const [width, height] of [[1440, 900], [1280, 800]]) {
        const context = await browser.newContext({ viewport: { width, height } });
        await context.addInitScript(agreed);
        const page = await context.newPage();
        const probe = await context.newPage();
        const fail = (where, rule, detail) => failures.push({ page: where, width, height, rule, detail });
        try {
            await seedExample(page, base, example);
            // 1. The Back under the logo.
            const backs = async where => {
                const read = await page.evaluate(() => {
                    const logo = [...document.querySelectorAll(".app-header img, .app-header svg, header img, header svg")].find(node => node.getClientRects().length && node.getBoundingClientRect().top < 80);
                    const back = [...document.querySelectorAll(".workspace-footer .back-link")].find(node => node.getClientRects().length);
                    if (!logo || !back) {
                        return null;
                    }
                    return { logo: Math.round(logo.getBoundingClientRect().left), arrow: Math.round((back.querySelector(".back-arrow") ?? back).getBoundingClientRect().left) };
                });
                if (read && Math.abs(read.logo - read.arrow) > 1) {
                    fail(where, "the page's Back arrow starts on the logo's left edge", "the arrow at " + read.arrow + "px, the logo at " + read.logo);
                }
            };
            if (await openPage(page, base, "Identity System", "Identity System")) {
                await page.waitForTimeout(700);
                await backs("Identity System");
            }
            // 1b. Every System page's title names its System ("Where is the Business system title?", 2026-12-02); its chapters centred under the title ("align them
            // in the center"); a Capability's Systems with no frame and no title, centred ("Remove the systems title and frame., place the tile in the centre").
            for (const [system, name] of [["Identity System", "Identity System"], ["Business System", "Foundation & Engagement"], ["Business System", "Financials"], ["Strategy System", "Strategy System"]]) {
                if (!(await openPage(page, base, system, name))) {
                    continue;
                }
                await page.waitForTimeout(700);
                const read = await page.evaluate(() => {
                    const h1 = document.querySelector(".interview-header h1");
                    const rule = document.querySelector(".interview-header .interview-divider")?.getBoundingClientRect();
                    const chapters = [...document.querySelectorAll(".page-group > .field-page > .answer-columns, .page-group > .answer-columns, .segment-chapter, .conversation-card > .field-page > .answer-columns .business-foundation-input:has(.section-tiles-quad), .column-tiles-page")].filter(node => node.getClientRects().length).map(node => node.getBoundingClientRect());
                    const left = Math.min(...chapters.map(box => box.left)), right = Math.max(...chapters.map(box => box.right));
                    return { title: h1?.innerText ?? "", off: rule && chapters.length ? Math.round((left + right) / 2 - (rule.left + rule.right) / 2) : 0 };
                });
                if (!read.title.includes(system)) {
                    fail(system + " › " + name, "a System page's title names its System", "the title reads \"" + read.title + "\"");
                }
                if (Math.abs(read.off) > 2) {
                    fail(system + " › " + name, "a page's chapters centred under its title", read.off + "px off the title's middle");
                }
            }
            await page.goto(base + "/assistant");
            await page.waitForTimeout(700);
            await page.getByText("Foundation", { exact: true }).first().click().catch(() => undefined);
            await page.waitForTimeout(300);
            await page.keyboard.press("Escape");
            await page.evaluate(() => [...document.querySelectorAll(".capability-tiles .section-tile")].find(tile => /Foundation/.test(tile.closest(".section-tile-slot")?.textContent ?? ""))?.click());
            await page.waitForTimeout(1000);
            const systems = await page.evaluate(() => {
                const frame = document.querySelector(".capability-systems-frame");
                const rule = document.querySelector(".interview-header .interview-divider")?.getBoundingClientRect();
                if (!frame || !rule) {
                    return null;
                }
                const tiles = frame.querySelector(".section-tiles").getBoundingClientRect();
                const style = getComputedStyle(frame);
                const framed = !/rgba\(0, 0, 0, 0\)|transparent/.test(style.borderTopColor) || !/rgba\(0, 0, 0, 0\)|transparent/.test(style.backgroundColor) && style.backgroundColor !== getComputedStyle(document.body).backgroundColor;
                return { framed, titled: [...frame.querySelectorAll(".tiles-frame-head")].some(head => getComputedStyle(head).visibility !== "hidden" && head.getClientRects().length > 0), off: Math.round((tiles.left + tiles.right) / 2 - (rule.left + rule.right) / 2) };
            });
            if (systems && (systems.framed || systems.titled || Math.abs(systems.off) > 2)) {
                fail("Foundation", "a Capability's Systems centred, with no frame and no title", JSON.stringify(systems));
            }
            // (The Systems fill the laptop's room: square, their gap grown in proportion, the rows even about the arrow level, from the chapter line or down to
            // the chapter's foot 12px over the band, and the page not scrolled -- owner, 2026-12-03, "If there is space, first define their available space top and
            // bottom limit, then grow the tiles and give them some more in between gap, proportionally.")
            const room = await page.evaluate(() => {
                const tiles = [...document.querySelectorAll(".capability-systems-frame .section-tile")].map(tile => tile.getBoundingClientRect());
                const rule = document.querySelector(".interview-header .interview-divider")?.getBoundingClientRect();
                const band = document.querySelector(".workspace-footer")?.getBoundingClientRect();
                const level = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--arrow-level"));
                if (tiles.length !== 4 || !rule || !band) {
                    return null;
                }
                const side = Math.round(tiles[0].width);
                const gap = Math.round(tiles[2].top - tiles[0].bottom);
                const across = Math.round(tiles[1].left - tiles[0].right);
                const top = Math.round(tiles[0].top - rule.bottom - 12);
                const bottom = Math.round(band.top - 12 - 13 - tiles[3].bottom);
                const middle = (tiles[0].bottom + tiles[2].top) / 2;
                const square = tiles.every(tile => Math.abs(tile.width - tile.height) < 1);
                const scrolls = document.scrollingElement.scrollHeight > window.innerHeight + 1;
                const bad = !square || scrolls || gap !== across || gap < 12 || top < -1 || bottom < -1 || Math.min(top, bottom) > 2 || (Number.isFinite(level) && Math.abs(middle - level) > 1.5);
                return bad ? { side, gap, across, top, bottom, middle, level, square, scrolls } : null;
            });
            if (room) {
                fail("Foundation", "a Capability's Systems fill the laptop's room, gaps in proportion", JSON.stringify(room));
            }
            // (A grown System's symbol is a drawn size, the one nearest 40% of its tile, never scaled past it; the four tiles one size and level at rest; the
            // page's title has an "i", no arrow -- owner, 2026-12-03: "check if you can use different size of the icons"; "Existed arrows that provide information
            // should change to i".)
            const marks = await page.evaluate(() => {
                const ladder = [20, 24, 36, 48, 66, 84, 120];
                const tiles = [...document.querySelectorAll(".capability-systems-frame .section-tile")];
                const sides = tiles.map(tile => tile.getBoundingClientRect());
                const marks = tiles.map(tile => tile.querySelector(".section-tile-title-mark")?.getBoundingClientRect().width ?? 0).map(Math.round);
                const nearest = ladder.reduce((best, step) => Math.abs(step - sides[0].width * 0.4) < Math.abs(best - sides[0].width * 0.4) ? step : best);
                const level = sides.length === 4 && Math.abs(sides[0].top - sides[1].top) < 0.5 && Math.abs(sides[2].top - sides[3].top) < 0.5 && sides.every(box => Math.abs(box.width - sides[0].width) < 0.5);
                const arrow = !!document.querySelector(".interview-header .label-arrow");
                const note = !!document.querySelector(".interview-header .info-note-button");
                return level && marks.every(mark => mark === nearest) && !arrow && note ? null : { side: Math.round(sides[0]?.width ?? 0), marks, nearest, level, arrow, note };
            });
            if (marks) {
                fail("Foundation", "a grown System's symbol on its drawn size, the tiles one size and level, the title's help an \"i\"", JSON.stringify(marks));
            }
            // 2. The Workbook's title band.
            await page.goto(base + "/");
            await page.waitForTimeout(800);
            if (await page.getByRole("button", { name: /Workbook/i }).first().click({ timeout: 3000 }).then(() => true, () => false)) {
                await page.waitForTimeout(1000);
                await backs("Workbook");
                const band = await topBand(page, probe);
                if (band) {
                    fail("Workbook", "a card has its top title band", band);
                }
            }
            // 2b. ONE TITLE BAND HEIGHT ON EVERY CARD of the Handbook (the Landing's, opened above) and the Workbook ("One bands size on the workbook." "and
            // handbook", 2026-12-03): each card's band, from the card's top to its head's foot, the same height whatever tools its head holds.
            for (const [where, open] of [["Handbook", null], ["Workbook", base + "/workbook"]]) {
                if (open) {
                    await page.goto(open);
                    await page.waitForTimeout(1500);
                }
                const heights = {};
                const dots = await page.locator(".workbook .bullet-rail-dot").count();
                for (let at = 0; at < dots; at += 1) {
                    await page.locator(".workbook .bullet-rail-dot").nth(at).click({ timeout: 3000 }).catch(() => {});
                    await page.waitForTimeout(600);
                    const read = await page.evaluate(() => {
                        const head = document.querySelector(".workbook-panel > .workbook-head");
                        if (!head || !head.getClientRects().length) {
                            return null;
                        }
                        return { name: head.querySelector(".field-group-title")?.textContent.trim() ?? "?", band: Math.round(head.getBoundingClientRect().bottom - head.closest(".workbook-panel").getBoundingClientRect().top) };
                    });
                    if (read) {
                        heights[read.name] = read.band;
                    }
                }
                if (new Set(Object.values(heights)).size > 1) {
                    fail(where, "the Workbook's and Handbook's title bands are one height", JSON.stringify(heights));
                }
            }
            // 3. Settings' title level with its panels'.
            await page.goto(base + "/settings");
            await page.waitForTimeout(900);
            const menu = async name => {
                await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 });
                await page.waitForTimeout(300);
                await page.getByRole("menuitem", { name: new RegExp("^" + name) }).first().click({ timeout: 3000 });
                await page.waitForTimeout(700);
            };
            if (await menu("Calendar").then(() => menu("Notes")).then(() => true, () => false)) {
                const level = await page.evaluate(() => {
                    const middle = node => { const range = document.createRange(); range.selectNodeContents(node); const box = range.getBoundingClientRect(); return box.top + box.height / 2; };
                    const title = document.querySelector(".settings-page > .review-title");
                    const head = [...document.querySelectorAll(".notepad-head")].find(node => node.getClientRects().length);
                    const words = head?.querySelector("h2, h3, [class*=title]");
                    return title && words ? { title: Math.round(middle(title)), panel: Math.round(middle(words)), foot: Math.round(title.getBoundingClientRect().bottom), panelFoot: Math.round(head.getBoundingClientRect().bottom) } : null;
                });
                if (level && (Math.abs(level.title - level.panel) > 2 || Math.abs(level.foot - level.panelFoot) > 2)) {
                    fail("Settings", "Settings' title stands level with its panels' titles", "title middle " + level.title + " / panel " + level.panel + ", band foot " + level.foot + " / " + level.panelFoot);
                }
            }
            // 4. Every card's top band (once, at the first size).
            if (width === 1440) {
                const open = () => page.evaluate(() => !!document.querySelector(".section-tile-overlay, .floating-card-host"));
                for (const [system, name] of RHYTHM_PAGES) {
                    if (!(await openPage(page, base, system, name))) {
                        continue;
                    }
                    await page.waitForTimeout(700);
                    const count = await page.evaluate(() => document.querySelectorAll(".section-tile").length);
                    for (let at = 0; at < count; at++) {
                        for (let guard = 0; guard < 3 && (await open()); guard++) {
                            await page.keyboard.press("Escape");
                            await page.waitForTimeout(300);
                        }
                        const tile = await page.evaluate(index => {
                            const node = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                            if (!node) {
                                return null;
                            }
                            node.click();
                            return (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40);
                        }, at);
                        if (!tile) {
                            continue;
                        }
                        await page.waitForTimeout(900);
                        const where = system + " › " + name + " › " + tile;
                        if (await open()) {
                            const band = await topBand(page, probe);
                            if (band) {
                                fail(where, "a card has its top title band", band);
                            }
                            for (const measure of [measureNameRows, measureDoubleLines, measureTints, measureInfoEnabled]) {
                                (await page.evaluate(measure)).forEach(found => fail(where, found.rule, found.detail));
                            }
                        }
                        const sub = await page.evaluate(() => {
                            const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                            const node = layer && [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length)[0];
                            if (!node) {
                                return null;
                            }
                            node.click();
                            return (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40);
                        });
                        if (sub) {
                            await page.waitForTimeout(900);
                            await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => undefined);
                            const band = await topBand(page, probe);
                            if (band) {
                                fail(where + " › " + sub, "a card has its top title band", band);
                            }
                            (await page.evaluate(measureNameRows)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                            (await page.evaluate(measureDoubleLines)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                            (await page.evaluate(measureFloatTop)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                            (await page.evaluate(measureTints)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                            (await page.evaluate(measureInfoEnabled)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                            (await page.evaluate(measureLevel)).forEach(found => fail(where + " › " + sub, found.rule, found.detail));
                        }
                    }
                }
            }
        } finally {
            await context.close();
        }
    }
    return failures;
}

/** Held sideways: the layer's Backs, its end, and (on the Roadmap) its width and bar names. */
function measureSideways() {
    const found = [];
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return found;
    }
    const L = layer.getBoundingClientRect();
    const roadmap = document.documentElement.hasAttribute("data-roadmap-sideways") || !!layer.querySelector(".roadmap-bar");
    // (A Back counts where it is drawn on top: the layers under the topmost keep theirs, covered.)
    const onTop = node => { const box = node.getBoundingClientRect(); const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2); return !!hit && (node.contains(hit) || hit.contains(node)); };
    const backs = [...document.querySelectorAll(".layer-top-back, .section-tile-back, .interview-header-back")].filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none" && node.getBoundingClientRect().width > 4 && node.getBoundingClientRect().bottom > 0 && node.getBoundingClientRect().top < innerHeight && onTop(node));
    if (!roadmap && !layer.closest(".section-tile-dialog, .floating-card-host")?.querySelector(":scope > .layer-top-back")) {
        found.push({ rule: "a layer held sideways has its Back on its title's line", detail: "no Back at its top" });
    }
    if (backs.length !== 1) {
        found.push({ rule: "a layer held sideways shows one Back", detail: backs.length + " shown: " + backs.map(node => String(node.className).split(" ")[0]).join(", ") });
    }
    const back = backs[0];
    if (back) {
        const box = back.getBoundingClientRect();
        if (box.left < L.left - 1 || box.right > L.right + 1) {
            found.push({ rule: "a layer's Back held sideways stands inside its card", detail: "Back " + Math.round(box.left) + "-" + Math.round(box.right) + ", card " + Math.round(L.left) + "-" + Math.round(L.right) });
        }
        const title = layer.querySelector("[data-top-title]");
        if (title && title.getClientRects().length) {
            const words = title.getBoundingClientRect();
            if (Math.abs(words.top + words.height / 2 - (box.top + box.height / 2)) > 12) {
                found.push({ rule: "a layer's Back held sideways stands on its title's line", detail: "Back middle " + Math.round(box.top + box.height / 2) + ", title middle " + Math.round(words.top + words.height / 2) });
            }
        }
    }
    const overlay = layer.closest(".section-tile-overlay");
    if (overlay) {
        const after = getComputedStyle(overlay, "::after");
        const reserve = parseFloat(getComputedStyle(overlay).paddingBottom) + (after.display !== "none" && after.content !== "none" ? parseFloat(after.height) || 0 : 0);
        if (reserve > 1) {
            found.push({ rule: "no empty reserve under a layer held sideways", detail: Math.round(reserve) + "px" });
        }
    }
    if (roadmap) {
        const room = overlay ? overlay.clientWidth : innerWidth;
        if (L.width < room - 2) {
            found.push({ rule: "the Roadmap held sideways fills the width", detail: Math.round(L.width) + " of " + room + "px" });
        }
        for (const bar of layer.querySelectorAll(".roadmap-bar")) {
            const label = bar.querySelector(".roadmap-bar-label");
            if (!label || !label.getClientRects().length || bar.hasAttribute("data-name-out") || label.scrollWidth <= label.clientWidth + 1) {
                continue;
            }
            const row = bar.parentElement.getBoundingClientRect();
            const box = bar.getBoundingClientRect();
            if (row.right - box.right >= label.scrollWidth + 16 || box.left - row.left >= label.scrollWidth + 16) {
                found.push({ rule: "a Roadmap bar's name is whole where its row has the room", detail: label.textContent.trim().slice(0, 30) });
            }
        }
    }
    return found;
}

export async function checkSideways(browser, base, example) {
    const failures = [];
    const context = await browser.newContext({ viewport: { width: 915, height: 412 }, isMobile: true, hasTouch: true });
    await context.addInitScript(agreed);
    const page = await context.newPage();
    const fail = where => failure => failures.push({ page: where, width: 915, height: 412, ...failure });
    const layers = () => page.evaluate(() => document.querySelectorAll(".section-tile-overlay, .floating-card-host").length);
    try {
        await seedExample(page, base, example);
        for (const [system, name] of RHYTHM_PAGES) {
            if (!(await openPage(page, base, system, name))) {
                continue;
            }
            await page.waitForTimeout(700);
            const count = await page.evaluate(() => document.querySelectorAll(".section-tile").length);
            for (let at = 0; at < count; at++) {
                for (let guard = 0; guard < 4 && (await layers()) > 0; guard++) {
                    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
                    await page.waitForTimeout(400);
                }
                const tile = await page.evaluate(index => {
                    const node = [...document.querySelectorAll(".section-tile")].filter(t => !t.closest(".section-tile-overlay") && t.getClientRects().length)[index];
                    if (!node) {
                        return null;
                    }
                    node.scrollIntoView({ block: "center" });
                    node.click();
                    return (node.getAttribute("aria-label") ?? node.textContent ?? "").split(",")[0].trim().slice(0, 40);
                }, at);
                if (!tile) {
                    continue;
                }
                await page.waitForTimeout(1000);
                if ((await layers()) === 0) {
                    continue;
                }
                const where = system + " › " + name + " › " + tile;
                (await page.evaluate(measureSideways)).forEach(fail(where));
                (await page.evaluate(measureEnd)).forEach(fail(where));
                // (Each tile in the layer that opens a card of its own, the Roadmap among them: the first, and every Roadmap.)
                const subs = await page.evaluate(() => {
                    const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                    const tiles = layer ? [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length) : [];
                    return tiles.map((t, index) => ({ index, name: (t.getAttribute("aria-label") ?? t.textContent ?? "").split(",")[0].trim().slice(0, 40) })).filter((t, index) => index === 0 || /roadmap/i.test(t.name));
                });
                for (const sub of subs) {
                    const before = await layers();
                    await page.evaluate(index => {
                        const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
                        const node = [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length)[index];
                        node?.scrollIntoView({ block: "center" });
                        node?.click();
                    }, sub.index);
                    await page.waitForTimeout(1200);
                    await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => undefined);
                    if ((await layers()) > before) {
                        (await page.evaluate(measureSideways)).forEach(fail(where + " › " + sub.name));
                        (await page.evaluate(measureEnd)).forEach(fail(where + " › " + sub.name));
                        await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
                        await page.waitForTimeout(500);
                    }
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
        const text = readFileSync(example.file, "utf8");
        const found = [...(process.env.ONLY !== "sideways" ? await checkLaptop(browser, base, text) : []), ...(process.env.ONLY !== "laptop" ? await checkSideways(browser, base, text) : [])];
        failures.push(...found.map(failure => ({ example: example.name, ...failure })));
    }
    await browser.close();
    for (const failure of failures) {
        console.log(JSON.stringify(failure));
    }
    console.error(failures.length + " findings.");
    process.exit(failures.length ? 1 : 0);
}
