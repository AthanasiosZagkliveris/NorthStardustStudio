/*
    THE ACTS OF THE RULE TABLE (rules.mjs): the rules that cannot be read from the page as it stands, because they press, scroll, resize or take a picture first.
    Each is `async (page, ctx)` and returns its findings as { rule, detail }; ctx holds the size, the address, the place's name and a second page for pictures.
    Moved here unchanged from phone-rhythm.mjs, wide-passes.mjs and run.mjs (Research 20, section 4, step 2, 2026-12-03).
*/

import { measureLinkInLineSize, measureNoteType, measureCardFrame, measureRowXColumn, measureStrategyNest, measureRailOneGround, measureCellWidths, measureTitleBandTitleOnly, measureTitleBandHugsRow, measureThemeTitleDialogSize, measureSideRowLayouts, measureTickRowFirstLine, measureUnitInLabel, measureCodeCellOneLine, measurePlanSameAsPaymentPlan, measurePhoneTopBand, measurePlanTypeAsDropdowns, measureCellNotLogin, measureJourneyTableColumns, measureCornerLeak, measureSourcePlaces, measureNumberGap } from "./measures.mjs";
import { openPage, seedExample } from "./run.mjs";
import { readFileSync } from "node:fs";

const layerHosts = ".floating-card-host, .floating-overlay, .section-tile-overlay";

/** A list opened in place stays open while its layer scrolls (2026-12-03: "If I maximise the journey, and scroll down, then the journey folds back!"). */
export async function listStaysOpen(page) {
    // (Held as a handle: once opened, the arrow no longer matches the [aria-expanded="false"] selector.)
    const listLocator = page.locator(".section-tile-dialog .label-arrow[aria-expanded=\"false\"]:not([aria-controls]), .floating-card-body .label-arrow[aria-expanded=\"false\"]:not([aria-controls])").last();
    const listArrow = await listLocator.count() && await listLocator.isVisible() ? await listLocator.elementHandle() : null;
    if (!listArrow) {
        return [];
    }
    const found = [];
    await listArrow.scrollIntoViewIfNeeded();
    await listArrow.evaluate(node => node.click());
    await page.waitForTimeout(300);
    await page.evaluate(hosts => [...document.querySelectorAll(hosts)].filter(node => node.getClientRects().length).forEach(node => { node.scrollBy(0, 600); }), layerHosts);
    await page.waitForTimeout(400);
    if (await listArrow.getAttribute("aria-expanded") !== "true") {
        found.push({ rule: "a list opened in place stays open while its layer scrolls", detail: (await listArrow.getAttribute("aria-label")) ?? "a list" });
    } else {
        await listArrow.evaluate(node => node.click());
    }
    await page.evaluate(hosts => [...document.querySelectorAll(hosts)].forEach(node => { node.scrollTop = 0; }), layerHosts);
    await page.waitForTimeout(200);
    return found;
}

/** Scrolled, then resized (a box growing, the phone's bars, a font), the layer's Back still stands on its title's line, under the header ("Bug!", 2026-12-02). */
export async function backAfterResize(page, ctx) {
    const scrolled = await page.evaluate(hosts => {
        const scroller = [...document.querySelectorAll(hosts)].filter(node => node.getClientRects().length && node.scrollHeight > node.clientHeight + 200).pop();
        if (!scroller || !document.querySelector(".layer-top-back")) {
            return false;
        }
        scroller.scrollTop = 300;
        return true;
    }, layerHosts);
    if (!scrolled) {
        return [];
    }
    const found = [];
    await page.setViewportSize({ width: ctx.size.width - 12, height: ctx.size.height });
    await page.waitForTimeout(400);
    const read = await page.evaluate(() => {
        const back = [...document.querySelectorAll(".layer-top-back")].filter(node => node.getClientRects().length).pop();
        const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 64;
        return back ? { top: Math.round(back.getBoundingClientRect().top), header: Math.round(header) } : null;
    });
    if (read && (read.top < read.header || read.top > read.header + 40)) {
        found.push({ rule: "scrolled and resized, a layer's Back stays on its title's line under the header", detail: "the Back at " + read.top + "px, the header ends at " + read.header, width: ctx.size.width - 12 });
    }
    await page.setViewportSize({ width: ctx.size.width, height: ctx.size.height });
    await page.evaluate(hosts => [...document.querySelectorAll(hosts)].forEach(node => { node.scrollTop = 0; }), layerHosts);
    await page.waitForTimeout(300);
    return found;
}

/** A Back focused by a tap keeps its colour (the Back blue after a tap, reported three times). */
export async function tappedBack(page) {
    const colour = await page.evaluate(() => {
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
    return colour ? [{ rule: "a tapped Back keeps its own colour", detail: colour }] : [];
}

/** A dialog taller than the screen moves under a finger's swipe (phone round 7: "Dialogue cards do not scroll!!!"): touch events, not the mouse's wheel. */
export async function touchScroll(page, ctx) {
    const before = await page.evaluate(() => {
        const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
        return layer ? { tall: layer.scrollHeight > layer.clientHeight + 40, top: layer.scrollTop } : null;
    });
    if (!before || !before.tall) {
        return [];
    }
    const cdp = await ctx.cdp();
    const x = Math.round(ctx.size.width / 2), y = Math.round(ctx.size.height * 0.7);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 15; step++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - step * 20 }] });
        await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => [...document.querySelectorAll(".section-tile-overlay")].pop()?.scrollTop ?? 0);
    await page.evaluate(() => { const layer = [...document.querySelectorAll(".section-tile-overlay")].pop(); if (layer) { layer.scrollTop = 0; } });
    return after <= before.top ? [{ rule: "a dialog taller than the screen scrolls under a finger", detail: "the layer did not move" }] : [];
}

/** The top 6px of the topmost card: a band is a ground other than the card's own (read from the drawn pixels: a band can be a shadow). */
export async function topBand(page, ctx) {
    const card = await page.evaluate(() => {
        const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body, .workbook-panel")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
        if (!layer) {
            return null;
        }
        const box = layer.getBoundingClientRect();
        // (The ground as the screen draws it, in 0-255 channels: a colour the page gives as color(srgb 0.95 ...) read as rgb() numbers never matched any
        // pixel, so the check passed on every such card -- prove.mjs found it.)
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const ground = getComputedStyle(layer).backgroundColor;
        pen.fillStyle = ground;
        pen.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
        return { x: Math.round(box.left + box.width / 2), y: Math.round(box.top + 5), left: Math.round(box.left + 6), ground: a === 255 ? "rgb(" + r + ", " + g + ", " + b + ")" : "" };
    });
    if (!card || !/\d/.test(card.ground)) {
        return [];
    }
    const png = (await page.screenshot()).toString("base64");
    const probe = await ctx.picturePage();
    const drawn = await probe.evaluate(async ({ png, points }) => {
        const image = await createImageBitmap(await (await fetch("data:image/png;base64," + png)).blob());
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const pen = canvas.getContext("2d");
        pen.drawImage(image, 0, 0);
        return points.map(([x, y]) => [...pen.getImageData(x, y, 1, 1).data].slice(0, 3));
    }, { png, points: [[card.x, card.y], [card.left, card.y]] });
    // (The page measured comes to the front again: a page behind another draws no new frame, so a pointer's hover would not be drawn on it.)
    await page.bringToFront();
    const ground = card.ground.match(/\d+/g).slice(0, 3).map(Number);
    const same = colour => colour.every((value, at) => Math.abs(value - ground[at]) < 4);
    return drawn.every(same) ? [{ rule: "a card has its top title band", detail: "no title band at the card's top" }] : [];
}

/** The first title's "i" (a chapter's, else the page's): its note reads as every note, and it closes once its "i" scrolls out of sight (owner, 2026-12-03). */
export async function titleNote(page, ctx) {
    const chapterNote = page.locator(".card-title-row .info-note-button").first();
    const note = await chapterNote.count() ? chapterNote : page.locator(".interview-header .info-note-button").first();
    if (!(await note.count()) || !(await note.isVisible())) {
        return [];
    }
    const found = [];
    if (ctx.size.touch) {
        await note.tap();
    } else {
        await note.click();
    }
    await page.waitForTimeout(400);
    found.push(...await page.evaluate(measureNoteType));
    const hid = await note.evaluate(node => {
        if (node.closest(".interview-header")) {
            return null;
        }
        for (let box = node.parentElement; box; box = box.parentElement) {
            if (box === document.body || box.scrollHeight > box.clientHeight + 100 && /auto|scroll/.test(getComputedStyle(box).overflowY)) {
                (box === document.body ? document.scrollingElement : box).scrollBy(0, node.getBoundingClientRect().top + 40);
                return true;
            }
        }
        return null;
    });
    await page.waitForTimeout(400);
    if (hid && await page.evaluate(() => document.querySelectorAll(".info-note-panel").length)) {
        found.push({ rule: "a pop-up closes when its control scrolls out of sight", detail: "the note stayed open" });
    }
    await page.evaluate(() => { document.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); document.scrollingElement.scrollTo(0, 0); });
    await page.waitForTimeout(200);
    ctx.reopen = true;
    return found;
}

/** A phone's page at rest (phone round 5): no empty footer band, no reserve under an empty one, the first row 12px under the title's rule (upright), and the
 *  page and chapter titles' looks kept for the rules that compare every page. */
export async function phonePage(page, ctx) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const { readPhonePage } = await import("./measures.mjs");
    const read = await page.evaluate(readPhonePage);
    const found = [];
    if (read.emptyBand) {
        found.push({ rule: "no footer band is drawn with nothing in it", detail: "an empty band" });
    }
    if (!read.holds && read.reserve > 13) {
        found.push({ rule: "an empty band takes no room: the page ends 12px under its content", detail: "the page keeps " + read.reserve + "px at its foot" });
    }
    if (ctx.size.height > ctx.size.width && read.firstGap !== null && (read.firstGap < 11 || read.firstGap > 14)) {
        found.push({ rule: "the first row of tiles stands 12px under the title's rule", detail: read.firstGap + "px" });
    }
    if (read.title) {
        ctx.fact("page title look", ctx.where, read.title);
    }
    read.chapter.forEach(size => ctx.fact("chapter title size", ctx.where + " " + size, size));
    return found;
}

/** A phone's title row, band and scrolling (Design 2 s4), on an upright phone at the page's top: see readPhoneTitleRow. Where the title's words stand under the
 *  header is kept as a fact, one place on every page. */
export async function phoneTitleRow(page, ctx) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    const { readPhoneTitleRow } = await import("./measures.mjs");
    const read = await page.evaluate(readPhoneTitleRow);
    if (read.under !== null) {
        ctx.fact("title under the header", ctx.where, read.under);
    }
    return [
        ...read.gaps.map(detail => ({ rule: "the Back arrow, the page's symbol and the title stand 12px apart", detail })),
        ...read.tall.map(detail => ({ rule: "a button beside the title is never taller than the title's line", detail }))
    ];
}

/** No page of tiles scrolls on a landscape screen; its master tiles square and one size (layout rules section 4, "The page's sizes"). */
export async function landscapePage(page) {
    await page.waitForTimeout(400);
    const read = await page.evaluate(() => {
        const tiles = [...document.querySelectorAll(".section-tiles-quad .section-tile")].map(tile => tile.getBoundingClientRect()).filter(rect => rect.width > 0);
        return {
            scroll: document.documentElement.scrollHeight - window.innerHeight,
            square: tiles.every(rect => Math.abs(rect.width - rect.height) <= 1),
            sides: [...new Set(tiles.map(rect => Math.round(rect.width)))],
            tiles: tiles.length
        };
    });
    const found = [];
    if (read.tiles === 0) {
        return found;
    }
    if (read.scroll > 1) {
        found.push({ rule: "a page of tiles never scrolls on a landscape screen", detail: "it scrolls " + read.scroll + "px" });
    }
    if (!read.square || read.sides.length > 1) {
        found.push({ rule: "every master tile is square and one size", detail: read.sides.join(", ") });
    }
    return found;
}

/** On a laptop: the page's Back arrow starts on the logo's left edge ("The arrow's left side, should align with the Tiles' Icon left side"). */
export async function backUnderLogo(page) {
    const read = await page.evaluate(() => {
        const logo = [...document.querySelectorAll(".app-header img, .app-header svg, header img, header svg")].find(node => node.getClientRects().length && node.getBoundingClientRect().top < 80);
        const back = [...document.querySelectorAll(".workspace-footer .back-link")].find(node => node.getClientRects().length);
        if (!logo || !back) {
            return null;
        }
        return { logo: Math.round(logo.getBoundingClientRect().left), arrow: Math.round((back.querySelector(".back-arrow") ?? back).getBoundingClientRect().left) };
    });
    return read && Math.abs(read.logo - read.arrow) > 1 ? [{ rule: "the page's Back arrow starts on the logo's left edge", detail: "the arrow at " + read.arrow + "px, the logo at " + read.logo }] : [];
}

/** On a laptop: every System page's title names its System (2026-12-02), its chapters centred under the title ("align them in the center"). */
export async function titleAndCentre(page, ctx) {
    const read = await page.evaluate(() => {
        const h1 = document.querySelector(".interview-header h1");
        const rule = document.querySelector(".interview-header .interview-divider")?.getBoundingClientRect();
        const chapters = [...document.querySelectorAll(".page-group > .field-page > .answer-columns, .page-group > .answer-columns, .segment-chapter, .conversation-card > .field-page > .answer-columns .business-foundation-input:has(.section-tiles-quad), .column-tiles-page")].filter(node => node.getClientRects().length).map(node => node.getBoundingClientRect());
        const left = Math.min(...chapters.map(box => box.left)), right = Math.max(...chapters.map(box => box.right));
        return { title: h1?.innerText ?? "", off: rule && chapters.length ? Math.round((left + right) / 2 - (rule.left + rule.right) / 2) : 0 };
    });
    const found = [];
    if (!read.title.includes(ctx.system)) {
        found.push({ rule: "a System page's title names its System", detail: "the title reads \"" + read.title + "\"" });
    }
    if (Math.abs(read.off) > 2) {
        found.push({ rule: "a page's chapters centred under its title", detail: read.off + "px off the title's middle" });
    }
    return found;
}

/* ---- Places: opened once a size, outside the System pages. ---- */

/** Each Capability's page: where its Systems stand in two rows, its page arrow's centre on the middle of the gap between them. */
export async function capabilityArrows(page, ctx) {
    const found = [];
    await page.goto(ctx.base + "/assistant");
    await page.waitForTimeout(1000);
    const names = await page.evaluate(() => [...document.querySelectorAll(".capability-tiles .section-tile")].map(tile => (tile.getAttribute("aria-label") ?? "").split(",")[0]));
    for (const name of names) {
        await page.goto(ctx.base + "/assistant");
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
            found.push({ page: "Capabilities › " + name, rule: "a Capability page's arrows stand between its rows of Systems", detail: "the arrow's centre " + Math.round(read.arrow) + ", the gap's middle " + Math.round(read.middle) });
        }
    }
    return found;
}

/** The Foundation's page on a laptop: its Systems centred with no frame and no title, filling the room with gaps in proportion, a grown symbol on its drawn size. */
export async function foundationSystems(page, ctx) {
    const found = [];
    const fail = (rule, detail) => found.push({ page: "Foundation", rule, detail });
    await page.goto(ctx.base + "/assistant");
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
        fail("a Capability's Systems centred, with no frame and no title", JSON.stringify(systems));
    }
    // (The Capability's title, its symbol and its "i" on the page's middle, over the centred Systems -- owner, 2026-12-03 12:41 UTC+2: "place the Foundation title
    // with its symbols in the middle".)
    const title = await page.evaluate(() => {
        const row = document.querySelector(".conversation-card > .interview-header > .interview-header-title-row");
        const rule = document.querySelector(".interview-header .interview-divider")?.getBoundingClientRect();
        if (!row || !rule) {
            return null;
        }
        const parts = [...row.querySelectorAll(".interview-header-icon, h1, .info-note-button")].map(part => part.getBoundingClientRect()).filter(box => box.width > 0);
        const left = Math.min(...parts.map(box => box.left));
        const right = Math.max(...parts.map(box => box.right));
        const off = Math.round((left + right) / 2 - (rule.left + rule.right) / 2);
        return Math.abs(off) > 6 ? { left: Math.round(left), right: Math.round(right), rule: [Math.round(rule.left), Math.round(rule.right)], off } : null;
    });
    if (title) {
        fail("a Capability's title with its symbol and \"i\" on the page's middle", JSON.stringify(title));
    }
    // (The Systems fill the laptop's room: square, their gap grown in proportion, the rows even about the arrow level, from the chapter line or down to the
    // chapter's foot 12px over the band, and the page not scrolled -- owner, 2026-12-03.)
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
        fail("a Capability's Systems fill the laptop's room, gaps in proportion", JSON.stringify(room));
    }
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
        fail("a grown System's symbol on its drawn size, the tiles one size and level, the title's help an \"i\"", JSON.stringify(marks));
    }
    return found;
}

/** The Workbook from the Landing: its Back under the logo, its card's top title band. The Landing names it the Handbook (the Workbook's button shows inside an
 *  Organisation); with neither button the check says so rather than pass on nothing (prove.mjs found it had opened nothing since the button was renamed). */
export async function workbookBand(page, ctx) {
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(800);
    const open = name => page.getByRole("button", { name }).first().click({ timeout: 3000 }).then(() => true, () => false);
    if (!(await open(/^Workbook/i)) && !(await open(/^Handbook/i))) {
        return [{ page: "Workbook", rule: "the page's Back arrow starts on the logo's left edge", detail: "no Workbook or Handbook button on the Landing to open it" }];
    }
    await page.waitForTimeout(1000);
    return [...(await backUnderLogo(page)), ...(await topBand(page, ctx))].map(found => ({ page: "Workbook", ...found }));
}

/** One title band height on every card of the Handbook (the Landing's) and the Workbook ("One bands size on the workbook." "and handbook", 2026-12-03). */
export async function bandHeights(page, ctx) {
    const found = [];
    for (const [where, open] of [["Workbook", ctx.base + "/workbook"], ["Handbook", ctx.base + "/"]]) {
        await page.goto(open);
        await page.waitForTimeout(1500);
        // (The Handbook is the Landing's: it opens from its button, not from an address.)
        if (where === "Handbook" && !(await page.getByRole("button", { name: /^Handbook/ }).first().click({ timeout: 3000 }).then(() => true, () => false))) {
            found.push({ page: where, rule: "the Workbook's and Handbook's title bands are one height", detail: "no Handbook button on the Landing to open it" });
            continue;
        }
        await page.waitForTimeout(900);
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
            found.push({ page: where, rule: "the Workbook's and Handbook's title bands are one height", detail: JSON.stringify(heights) });
        }
    }
    return found;
}

/**
 * EVERY MONEY CELL OF SETTINGS ONE SIZE (owner, 2026-12-10: "At the Settings page, all the related cells (money £) should have the same size"; Design 7,
 * VAR019): the Channel Fee Table's Per order and the Capitalisation limit -- every cell whose label or column carries the
 * currency -- are one width; and the fee table's column heads stand clear of each other (his screenshot: "Chargebacks (%)" over "Note").
 */
export async function settingsMoneyOneSize(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const found = await page.evaluate(() => {
        const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
        const money = /\([^()]*[£$€¥₹][^()]*\)/;
        const out = [];
        const cells = [...document.querySelectorAll(".settings-page input.number-cell, .settings-page .number-cell input")].filter(shown).filter(input => {
            const column = input.closest("td")?.getAttribute("data-label") ?? "";
            const label = input.id ? document.querySelector('label[for="' + CSS.escape(input.id) + '"]')?.textContent ?? "" : "";
            return money.test(column) || money.test(label) || money.test(input.getAttribute("aria-label") ?? "") || money.test(input.closest(".settings-field")?.textContent ?? "");
        });
        const widths = cells.map(input => Math.round(input.getBoundingClientRect().width));
        if (cells.length > 1 && Math.max(...widths) - Math.min(...widths) > 1) {
            out.push({ rule: "every money cell of Settings is one size", detail: cells.map((input, at) => (input.getAttribute("aria-label") ?? "a cell").slice(0, 28) + " " + widths[at] + "px").join(", ") });
        }
        // (A table laid out as a table: on a phone its rows stack, each figure under its own label, and its head row stands hidden.)
        for (const table of [...document.querySelectorAll(".settings-page .settings-fee-table")].filter(shown).filter(table => (table.querySelector("thead")?.getBoundingClientRect().height ?? 0) > 2)) {
            const heads = [...table.querySelectorAll("thead th")].filter(shown).map(head => {
                const range = document.createRange();
                range.selectNodeContents(head);
                return { name: (head.textContent ?? "").trim().slice(0, 20), rects: [...range.getClientRects()].filter(rect => rect.width > 0) };
            });
            for (let at = 1; at < heads.length; at++) {
                const before = heads[at - 1];
                const left = Math.min(...heads[at].rects.map(rect => rect.left));
                if (before.rects.some(rect => rect.right > left - 0.5 && heads[at].rects.some(other => other.top < rect.bottom && other.bottom > rect.top))) {
                    out.push({ rule: "every money cell of Settings is one size", detail: before.name + " runs into " + heads[at].name });
                }
            }
        }
        return out;
    });
    return found.map(finding => ({ page: "Settings", ...finding }));
}

/** Settings' number cells take their width steps (owner, 2026-12-08; Design 7, VAR019): measureCellWidths on the Settings page. */
export async function settingsCells(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const found = await page.evaluate(measureCellWidths, ".settings-page");
    return found.map(finding => ({ page: "Settings", ...finding }));
}

/**
 * SETTINGS' TABLES (owner, 2026-12-09, Settings: "the labels are not recognised (Assets, Cost, Frequency, etc). Use the document for the coloured bands" and
 * "For the Channel Fees, in App Fees ( not added by the user), their name cells should not be editable ... cannot be editable"; Design 2 s8, Card ground: "a
 * table's column-head row (the ground's hover tint)"): every table's head row is tinted, not the page's ground; an app fee's name and note are text, no cell.
 */
export async function settingsTables(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const found = await page.evaluate(() => {
        const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
        const clear = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);
        const out = [];
        for (const head of [...document.querySelectorAll(".settings-page .settings-table thead th")].filter(shown)) {
            if (clear(getComputedStyle(head).backgroundColor)) {
                out.push({ rule: "a Settings table's head row is tinted; an app fee's name and note are text", detail: "untinted head: " + ((head.textContent ?? "").trim().slice(0, 30) || "a column head") });
            }
        }
        // (An app fee's name is text, and its note stands in an "i" beside it: owner, 2026-12-28 10:58 UTC+2, "Place the notes in i next to the related part".)
        for (const name of [...document.querySelectorAll(".settings-page .settings-fee-name")].filter(shown)) {
            const row = name.closest("tr");
            if (row && row.querySelector("td:first-child input, td:first-child textarea, .settings-fee-note textarea")) {
                out.push({ rule: "a Settings table's head row is tinted; an app fee's name and note are text", detail: "an app fee in a cell: " + (row.textContent ?? "").trim().slice(0, 40) });
            }
            if (!name.querySelector(".info-note-button")) {
                out.push({ rule: "a Settings table's head row is tinted; an app fee's name and note are text", detail: "an app fee's note is not in an \"i\" beside its name: " + (name.textContent ?? "").trim().slice(0, 40) });
            }
        }
        for (const head of [...document.querySelectorAll(".settings-page .settings-fee-table thead th")].filter(shown)) {
            if ((head.textContent ?? "").trim() === "Note") {
                out.push({ rule: "a Settings table's head row is tinted; an app fee's name and note are text", detail: "the Channel Fee Table has a Note column" });
            }
        }
        return out;
    });
    return found.map(finding => ({ page: "Settings", ...finding }));
}

/** Settings' title stands level with its panels' titles ("The alignment / level of the Settings title"). */
export async function settingsLevel(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const menu = async name => {
        await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 });
        await page.waitForTimeout(300);
        await page.getByRole("menuitem", { name: new RegExp("^" + name) }).first().click({ timeout: 3000 });
        await page.waitForTimeout(700);
    };
    if (!(await menu("Calendar").then(() => menu("Notes")).then(() => true, () => false))) {
        return [];
    }
    const level = await page.evaluate(() => {
        const middle = node => { const range = document.createRange(); range.selectNodeContents(node); const box = range.getBoundingClientRect(); return box.top + box.height / 2; };
        const title = document.querySelector(".settings-page > .review-title");
        const head = [...document.querySelectorAll(".notepad-head")].find(node => node.getClientRects().length);
        const words = head?.querySelector("h2, h3, [class*=title]");
        return title && words ? { title: Math.round(middle(title)), panel: Math.round(middle(words)), foot: Math.round(title.getBoundingClientRect().bottom), panelFoot: Math.round(head.getBoundingClientRect().bottom) } : null;
    });
    return level && (Math.abs(level.title - level.panel) > 2 || Math.abs(level.foot - level.panelFoot) > 2) ? [{ page: "Settings", rule: "Settings' title stands level with its panels' titles", detail: "title middle " + level.title + " / panel " + level.panel + ", band foot " + level.foot + " / " + level.panelFoot }] : [];
}

/** Settings' Business stages on a phone: a stage's Start, End and Duration in one column ("Why 2 columns?", 2026-12-02); the title band with no line, the first
 *  section band on its foot; the Business stages band clear of the header when landed on. */
export async function settingsStages(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(1000);
    const stages = await page.evaluate(() => {
        const out = [];
        for (const row of document.querySelectorAll(".settings-stages-table tbody tr")) {
            const starts = [...row.querySelectorAll("td[data-label]")].map(cell => {
                // (Planning's months stand in a square box's place, so its place counts as the box: owner, 2026-12-21.)
                const box = cell.querySelector("input, .settings-figure-square");
                if (box) {
                    return Math.round(box.getBoundingClientRect().left);
                }
                const range = document.createRange();
                range.selectNodeContents(cell);
                const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
                return rects.length ? Math.round(Math.max(...rects.map(rect => rect.left))) : null;
            }).filter(value => value !== null);
            if (starts.length > 1 && Math.max(...starts) - Math.min(...starts) > 2) {
                out.push((row.querySelector("th")?.textContent ?? "").trim() + ": values start at " + starts.join(", "));
            }
            const input = row.querySelector("input");
            if (input && input.getBoundingClientRect().right > innerWidth - 12) {
                out.push((row.querySelector("th")?.textContent ?? "").trim() + ": the Duration box ends " + Math.round(innerWidth - input.getBoundingClientRect().right) + "px from the screen's edge");
            }
        }
        const title = document.querySelector(".settings-page > .review-title");
        const first = document.querySelector(".settings-page .settings-section .review-group-title");
        if (title && first) {
            const line = getComputedStyle(title, "::after").content;
            if (line !== "none" && line !== "normal") {
                out.push("Settings' title keeps a line under it over the first band");
            }
            const strip = Math.round(first.getBoundingClientRect().top - title.getBoundingClientRect().bottom);
            if (Math.abs(strip) > 1) {
                out.push("Settings' first band stands " + strip + "px from the title band's foot");
            }
        }
        const band = document.querySelector('section[aria-label="Business stages"]');
        band?.scrollIntoView({ block: "start" });
        const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 64;
        if (band && band.getBoundingClientRect().top < header - 1) {
            out.push("the Business stages band lands " + Math.round(header - band.getBoundingClientRect().top) + "px under the header");
        }
        return out;
    });
    return stages.map(detail => ({ page: "Settings › Business stages", rule: "a stage's values stand in one column", detail }));
}

/** Settings as one sheet (rounds 20 and 22): every section band 48px; the sections in the order of the work; no table-wide Reset; a row's Reset 6px after
 *  its name and its "i". */
export async function settingsSheet(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(1200);
    const found = await page.evaluate(() => {
        const out = [];
        const order = ["Financial plan", "Business stages", "Channel Fee Table", "Royalties & commissions", "Assets", "Reserve"];
        const titles = [...document.querySelectorAll(".settings-page .settings-section .review-group-title")].filter(node => node.getClientRects().length);
        const names = titles.map(node => [...node.childNodes].filter(child => child.nodeType === 3).map(child => child.textContent).join("").trim() || node.textContent.trim().replace(/i$/, ""));
        for (const [at, node] of titles.entries()) {
            // (The band's 48px under its double line: the section band part draws that line as its own 4px top edge, Design 2 s8.)
            const height = node.getBoundingClientRect().height - (parseFloat(getComputedStyle(node).borderTopWidth) || 0);
            if (Math.abs(height - 48) > 0.5) {
                out.push({ rule: "every Settings section band is 48px", detail: names[at] + ": " + height.toFixed(1) + "px" });
            }
        }
        const known = names.filter(name => order.includes(name));
        if (known.join("|") !== order.filter(name => known.includes(name)).join("|")) {
            out.push({ rule: "Settings' sections stand in the order of the work", detail: names.join(", ") });
        }
        for (const button of document.querySelectorAll(".settings-page thead button")) {
            if (/reset/i.test(button.getAttribute("aria-label") ?? button.textContent ?? "")) {
                out.push({ rule: "no table-wide Reset in a Settings table", detail: button.getAttribute("aria-label") ?? "" });
            }
        }
        for (const button of document.querySelectorAll(".settings-page tbody th button, .settings-page .settings-row button")) {
            if (!/^Reset /.test(button.getAttribute("aria-label") ?? "") || !button.getClientRects().length) {
                continue;
            }
            const before = button.previousElementSibling ?? button.parentElement.previousElementSibling;
            if (!before || !before.getClientRects().length) {
                continue;
            }
            const box = button.getBoundingClientRect(), left = before.getBoundingClientRect();
            if (Math.abs(box.top + box.height / 2 - (left.top + left.height / 2)) < 12) {
                const gap = Math.round(box.left - left.right);
                if (gap < 5 || gap > 7) {
                    out.push({ rule: "a row's Reset stands 6px after its name and its \"i\"", detail: (button.getAttribute("aria-label") ?? "").slice(0, 40) + ": " + gap + "px" });
                }
            }
        }
        // (Owner, 2026-12-21: "No need to have a dividing line at the last row of each section. Check the alignment of the rows.": the sheet's line only
        // between two rows; a setting's row as tall as a table's row beside it, a value with no box standing on a box's line.)
        const lineUnder = node => [node, ...(node.cells ?? [])].some(part => parseFloat(getComputedStyle(part).borderBottomWidth) > 0);
        for (const section of [...document.querySelectorAll(".settings-page .settings-section")].filter(node => node.getClientRects().length)) {
            const rows = [...section.querySelectorAll(":scope > .settings-field, :scope > .settings-table-wrap > .settings-table > :is(thead, tbody) > tr")].filter(node => node.getClientRects().length);
            const last = rows.at(-1);
            if (last && lineUnder(last)) {
                out.push({ rule: "a Settings section's last row has no line under it", detail: (section.querySelector(".review-group-title")?.textContent ?? "").trim().slice(0, 30) });
            }
        }
        // (Owner, 2026-12-21: "Fix the gaps of the last rows.": every section's last words or box stand one distance over the next band.)
        const gaps = [];
        const allSections = [...document.querySelectorAll(".settings-page .settings-section")].filter(node => node.getClientRects().length);
        for (const [at, section] of allSections.entries()) {
            const band = allSections[at + 1]?.querySelector(".review-group-title");
            const rows = [...section.querySelectorAll(":scope > .settings-field, :scope > .settings-table-wrap > .settings-table > tbody > tr")].filter(node => node.getClientRects().length);
            if (!band || !rows.length || section.lastElementChild.matches(".settings-table-wrap") && !section.querySelector(":scope > .settings-table-wrap tbody tr")) {
                continue;
            }
            const row = rows.at(-1);
            let low = 0;
            for (const box of row.querySelectorAll("input, .option-picker-trigger, .settings-figure-square")) {
                low = Math.max(low, box.getBoundingClientRect().bottom);
            }
            const texts = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
            for (let text = texts.nextNode(); text; text = texts.nextNode()) {
                if (!text.textContent.trim() || text.parentElement.closest("input, .option-picker-sizer, .info-note")) {
                    continue;
                }
                const range = document.createRange();
                range.selectNodeContents(text);
                for (const rect of range.getClientRects()) {
                    low = Math.max(low, rect.bottom);
                }
            }
            gaps.push([(section.querySelector(".review-group-title")?.textContent ?? "").trim().slice(0, 24), Math.round(band.getBoundingClientRect().top - low)]);
        }
        if (gaps.length && Math.max(...gaps.map(([, gap]) => gap)) - Math.min(...gaps.map(([, gap]) => gap)) > 1) {
            out.push({ rule: "every Settings section's last row stands one gap over the next band", detail: gaps.map(([name, gap]) => name + " " + gap + "px").join(", ") });
        }
        if (!matchMedia("(max-width: 600px) and (orientation: portrait)").matches) {
            const oneLine = [...document.querySelectorAll(".settings-page .settings-section > .settings-field, .settings-page .settings-stages-table tbody tr")]
                .filter(node => node.getClientRects().length && Math.round((node.querySelector(".settings-label, th")?.getBoundingClientRect().height ?? 0)) <= 28)
                // (A setting with a note under it -- where its value is set -- is two lines tall on purpose.)
                .filter(node => !(node.querySelector(".settings-hint")?.textContent ?? "").trim());
            const heights = [...new Set(oneLine.map(node => Math.round(node.getBoundingClientRect().height - (lineUnder(node) ? 1 : 0))))];
            if (heights.length > 1) {
                out.push({ rule: "every one-line Settings row is one height", detail: heights.join(", ") + "px" });
            }
        }
        // (Round 19, a window wider than 900px: one set of columns for every table -- the labels' column one width, the columns after it one width, the
        // last taking what is left -- and every cell's content 12px in from its column's left edge.)
        if (innerWidth > 900) {
            const tables = [...document.querySelectorAll(".settings-page table")].filter(table => table.getClientRects().length);
            const rows = tables.map(table => [...(table.querySelector("tbody tr") ?? table.querySelector("tr"))?.cells ?? []]).filter(cells => cells.length > 1);
            const firsts = [...new Set(rows.map(cells => Math.round(cells[0].getBoundingClientRect().width)))];
            const middles = [...new Set(rows.flatMap(cells => cells.slice(1, -1).map(cell => Math.round(cell.getBoundingClientRect().width))))];
            if (firsts.length > 1 || middles.length > 1) {
                out.push({ rule: "Settings' tables share one set of columns", detail: "labels' columns " + firsts.join(", ") + "px; columns " + middles.join(", ") + "px" });
            }
            for (const cells of rows) {
                for (const cell of cells) {
                    const box = cell.getBoundingClientRect();
                    const control = cell.querySelector("input, .option-picker-trigger");
                    const range = document.createRange();
                    range.selectNodeContents(cell);
                    const words = [...range.getClientRects()].filter(rect => rect.width > 0);
                    const left = control ? control.getBoundingClientRect().left : words.length ? Math.min(...words.map(rect => rect.left)) : null;
                    if (left !== null && Math.abs(left - box.left - 12) > 1) {
                        out.push({ rule: "a Settings cell's content stands 12px in from its column's edge", detail: (cell.closest("tr")?.querySelector("th, td")?.textContent ?? "").trim().slice(0, 30) + ": " + Math.round(left - box.left) + "px" });
                        break;
                    }
                }
            }
        }
        return out;
    });
    return found.map(finding => ({ page: "Settings", ...finding }));
}

/** Settings on every screen (Design 2 s4, round 18): each section's name on the section band, on an upright phone from the screen's one edge to the other; each
 *  asset group (Workstation, Equipment, Intangible assets) on a card's question band, its name 12px under the band's top, the band carried to the screen's edges
 *  on an upright phone. */
export async function settingsBands(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(1200);
    const found = await page.evaluate(() => {
        const out = [];
        const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
        const clear = colour => colour === "transparent" || /rgba\(0, 0, 0, 0\)/.test(colour);
        const phone = matchMedia("(max-width: 600px) and (orientation: portrait)").matches;
        for (const title of [...document.querySelectorAll(".settings-page .settings-section .review-group-title")].filter(shown)) {
            const name = title.textContent.trim().replace(/i$/, "");
            const box = title.getBoundingClientRect();
            if (clear(getComputedStyle(title).backgroundColor)) {
                out.push({ rule: "each Settings section's name stands on the section band", detail: name + ": no band" });
            } else if (phone && (box.left > 0.5 || box.right < innerWidth - 0.5)) {
                out.push({ rule: "each Settings section's name stands on the section band", detail: name + ": the band runs " + Math.round(box.left) + " to " + Math.round(box.right) + "px, not the screen's edges" });
            }
        }
        for (const row of [...document.querySelectorAll(".settings-page .settings-assets-table tr.settings-assets-category")].filter(shown)) {
            const head = row.querySelector("th");
            if (!head) {
                continue;
            }
            const name = head.textContent.trim().replace(/i$/, "");
            const band = phone ? row : head;
            const box = band.getBoundingClientRect();
            const rule = "an asset group stands on a card's question band, its name 12px under the band's top";
            if (clear(getComputedStyle(band).backgroundColor)) {
                out.push({ rule, detail: name + ": no band" });
                continue;
            }
            if (phone) {
                // (The row runs side to side itself, as every Settings row since the page's band system (2026-12-06), or reaches the edges by its shadow.)
                const shadow = getComputedStyle(row).boxShadow;
                const reach = shadow.includes("-16px 0px") && shadow.includes(" 16px 0px");
                const itself = box.left <= 0.5 && box.right >= innerWidth - 0.5;
                if (!itself && (!reach || box.left - 16 > 0.5 || box.right + 16 < innerWidth - 0.5)) {
                    out.push({ rule, detail: name + ": the band does not reach the screen's edges" });
                }
            }
            const range = document.createRange();
            range.selectNodeContents(head.firstChild?.nodeType === 3 ? head.firstChild : head);
            const words = [...range.getClientRects()].filter(rect => rect.width > 0);
            // (A name with its "i" (Intangible assets): the 24px "i" is the row's tallest part and stands 12px under the top, the words on its centre line (Design 2 s6,
            // "The mid-line rule"), as a band's content is read everywhere.)
            const mark = head.querySelector(".info-note-button");
            const top = Math.min(words.length ? words[0].top : Infinity, mark && mark.getClientRects().length ? mark.getBoundingClientRect().top : Infinity);
            if (Number.isFinite(top) && Math.abs(top - box.top - 12) > 1.5) {
                out.push({ rule, detail: name + ": its name " + Math.round(top - box.top) + "px under the band's top" });
            }
        }
        return out;
    });
    return found.map(finding => ({ page: "Settings", ...finding }));
}

/** The Calendar card and the colour picker card (Design 2 s6): opened from the topmost layer's first calendar button, its day, month and arrow buttons share one
 *  2px frame and one size, never bold; a day under the pointer takes the "+" box's swap (its ground changes) and keeps its size; a refused day is dimmed; Escape
 *  closes the card and leaves the layer open. The colour picker card closes on Escape too. */
export async function calendarCard(page) {
    const found = [];
    const layers = () => page.evaluate(() => document.querySelectorAll(".floating-card-host, .section-tile-overlay").length);
    for (const [kind, trigger] of [["Calendar", ".date-cell-calendar-button:not(:disabled)"], ["colour picker", ".brand-colour-picker:not(:disabled)"]]) {
        const handle = await page.evaluateHandle(selector => {
            const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length).pop();
            return layer ? [...layer.querySelectorAll(selector)].find(node => { const box = node.getBoundingClientRect(); return box.width > 0 && box.top >= 60 && box.bottom <= innerHeight - 80; }) ?? null : null;
        }, trigger);
        if (!(await handle.evaluate(node => !!node))) {
            continue;
        }
        const before = await layers();
        await handle.evaluate(node => node.click());
        await page.waitForTimeout(400);
        if (!(await page.evaluate(() => !!document.querySelector(".date-cell-popup")))) {
            continue;
        }
        const rule = kind === "Calendar" ? "the Calendar card's buttons: one 2px frame and one size, the \"+\" box's swap, no bold; a refused day dimmed; Escape closes it" : "the colour picker card closes on Escape, the layer staying open";
        if (kind === "Calendar") {
            const look = await page.evaluate(() => {
                const out = [];
                const buttons = [...document.querySelectorAll(".date-cell-popup button")].filter(node => node.getClientRects().length && !node.closest(".date-cell-popup-head-title"));
                const days = buttons.filter(node => node.classList.contains("date-cell-popup-day"));
                for (const button of buttons) {
                    const style = getComputedStyle(button);
                    if (style.borderTopWidth !== "2px" || style.boxSizing !== "border-box" || (Number(style.fontWeight) > 400 && !button.classList.contains("day-button-today"))) {
                        out.push((button.getAttribute("aria-label") ?? button.textContent.trim()) + ": frame " + style.borderTopWidth + ", weight " + style.fontWeight);
                        break;
                    }
                }
                const sizes = new Set(days.map(node => Math.round(node.getBoundingClientRect().width) + "x" + Math.round(node.getBoundingClientRect().height)));
                if (sizes.size > 1) {
                    out.push("days of " + [...sizes].join(", ") + "px");
                }
                const open = days.find(node => !node.disabled && !node.classList.contains("day-button-selected") && !node.classList.contains("day-button-today"));
                const shut = days.find(node => node.disabled);
                if (open && shut && getComputedStyle(open).color === getComputedStyle(shut).color && getComputedStyle(open).opacity === getComputedStyle(shut).opacity) {
                    out.push("a refused day looks as an open one");
                }
                return out;
            });
            look.forEach(detail => found.push({ rule, detail }));
            const day = await page.evaluateHandle(() => [...document.querySelectorAll(".date-cell-popup .date-cell-popup-day")].find(node => !node.disabled && !node.classList.contains("day-button-selected") && !node.classList.contains("day-button-today") && node.getClientRects().length) ?? null);
            if (await day.evaluate(node => !!node)) {
                const read = () => day.evaluate(node => { const box = node.getBoundingClientRect(); return { ground: getComputedStyle(node).backgroundColor, size: Math.round(box.width) + "x" + Math.round(box.height) }; });
                const rest = await read();
                const box = await day.evaluate(node => { const rect = node.getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; });
                await page.mouse.move(box.x, box.y);
                await page.waitForTimeout(300);
                const hover = await read();
                await page.mouse.move(1, 1);
                if (hover.ground === rest.ground) {
                    found.push({ rule, detail: "a day under the pointer keeps its ground" });
                }
                if (hover.size !== rest.size) {
                    found.push({ rule, detail: "a day under the pointer grows from " + rest.size + " to " + hover.size });
                }
            }
        }
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
        if (await page.evaluate(() => !!document.querySelector(".date-cell-popup"))) {
            found.push({ rule, detail: "Escape leaves the " + kind + " card open" });
            await page.mouse.click(2, 2);
            await page.waitForTimeout(300);
        } else if ((await layers()) < before) {
            found.push({ rule, detail: "Escape closed the layer under the " + kind + " card too" });
        }
    }
    return found;
}

/** A control meant for a phone is drawn on a phone only (Design 2 s4, round 16): Settings' top Back shows on a phone, upright or sideways (round 11 and 17), and nowhere else. */
export async function settingsPhoneBack(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(1200);
    const state = await page.evaluate(() => {
        const back = document.querySelector(".settings-page .settings-top-back");
        return { phone: matchMedia("(max-width: 600px) and (orientation: portrait), (orientation: landscape) and (max-height: 479px)").matches, shown: !!back && back.getClientRects().length > 0 && getComputedStyle(back).visibility !== "hidden", exists: !!back };
    });
    if (!state.exists && !state.phone) {
        return [];
    }
    return state.phone === state.shown ? [] : [{ page: "Settings", rule: "a control meant for a phone is drawn on a phone only", detail: "Settings' top Back " + (state.shown ? "shows" : "is hidden") + (state.phone ? " on a phone" : " off a phone") }];
}

/** The Calendar on an upright phone is one layout wherever it opens (Design 2 s4, "A phone's Calendar and a card's stacked rows (round 13)"): opened from the Menu
 *  on the Landing page, System Selection and Settings, its folding arrow stands at the head's left, the title in the middle, the funnel at the head's right on
 *  the title's line, the funnel's card 16px in from each side, the month and its arrows centred; the page's footer, dots and scroll marker hidden. */
export async function phoneCalendar(page, ctx) {
    const found = [];
    const rule = "the phone's Calendar is one layout wherever it opens";
    for (const [where, path] of [["Landing", "/"], ["System Selection", "/assistant"], ["Settings", "/settings"]]) {
        await page.goto(ctx.base + path);
        await page.waitForTimeout(1000);
        const opened = await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
            .then(() => page.waitForTimeout(300))
            .then(() => page.getByRole("menuitem", { name: /^Calendar/ }).first().click({ timeout: 3000 }))
            .then(() => true, () => false);
        if (!opened) {
            found.push({ page: where, rule, detail: "no Calendar in the Menu" });
            continue;
        }
        await page.waitForTimeout(900);
        await page.locator(".org-calendar-side .org-calendar-funnel button[aria-haspopup]").first().click({ timeout: 3000 }).catch(() => {});
        await page.waitForTimeout(500);
        const read = await page.evaluate(() => {
            const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
            const box = selector => { const node = [...document.querySelectorAll(selector)].find(shown); return node ? node.getBoundingClientRect() : null; };
            const middle = rect => rect && (rect.top + rect.bottom) / 2;
            const centre = rect => rect && (rect.left + rect.right) / 2;
            const panel = box(".org-calendar-side");
            const title = box(".org-calendar-side .notepad-title");
            const back = box(".org-calendar-side .notepad-top-back");
            const head = box(".org-calendar-side > .notepad-head");
            const band = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rhythm-title-band")) || 54;
            const funnel = box(".org-calendar-side .org-calendar-funnel button[aria-haspopup]");
            const card = box(".org-calendar-side .org-calendar-funnel-panel");
            const label = box(".org-calendar-side .org-calendar-month-label");
            const arrows = [...document.querySelectorAll(".org-calendar-side .org-calendar-month-arrow")].filter(shown).map(node => node.getBoundingClientRect());
            const out = [];
            if (!panel || !title || !back || !head) {
                return ["the Calendar's head is not drawn"];
            }
            // (The Notes' head, every layer's, since 2026-12-13: the Back at the head's left, the title 12px after it, the band the page's height.)
            if (back.left - panel.left > 24) {
                out.push("the Back is not at the head's left (" + Math.round(back.left - panel.left) + "px in)");
            }
            if (Math.abs(title.left - back.right - 12) > 2) {
                out.push("the title stands " + Math.round(title.left - back.right) + "px after the Back, not 12px");
            }
            if (Math.abs(head.height - band) > 1) {
                out.push("the head is " + Math.round(head.height) + "px, not the title band's " + band + "px");
            }
            if (!funnel) {
                out.push("no funnel in the head");
            } else {
                if (funnel.left < centre(panel) || Math.abs(middle(funnel) - middle(title)) > 2) {
                    out.push("the funnel is not at the head's right on the title's line (" + Math.round(middle(funnel) - middle(title)) + "px off the line)");
                }
                if (!card) {
                    out.push("the funnel's card did not open");
                } else if (Math.abs(card.left - panel.left - 16) > 1 || Math.abs(panel.right - card.right - 16) > 1) {
                    out.push("the funnel's card stands " + Math.round(card.left - panel.left) + "px and " + Math.round(panel.right - card.right) + "px from the sides, not 16px");
                }
            }
            if (label && Math.abs(centre(label) - centre(panel)) > 2) {
                out.push("the month stands " + Math.round(centre(label) - centre(panel)) + "px from the middle");
            }
            if (arrows.length === 2 && Math.abs((arrows[0].left - panel.left) - (panel.right - arrows[1].right)) > 2) {
                out.push("the month's arrows are not centred (" + Math.round(arrows[0].left - panel.left) + "px and " + Math.round(panel.right - arrows[1].right) + "px from the sides)");
            }
            const over = [...document.querySelectorAll(".workspace-footer, .phone-scroll-marker, .bullet-rails")].filter(shown).map(node => node.className.split(" ")[0]);
            if (over.length) {
                out.push("shown while it is open: " + [...new Set(over)].join(", "));
            }
            return out;
        });
        found.push(...read.map(detail => ({ page: where + " › Calendar", rule, detail })));
    }
    return found;
}

/** THE CALENDAR'S PARTS (Research 21 C9; the library contracts Calendar month, Calendar day list and Calendar entry): on the Landing page's Calendar, the month
 *  is six weeks of seven days under seven weekday names with one day in the tab order; the chosen day's title holds Today at its right end once another day is
 *  chosen, clear of the month's arrows, and "+ Add note" ends the day; a note made there opens with its x on its title line at the line's right end. */
export const CALENDAR_PART_RULES = {
    month: "the Calendar's month: six weeks of seven days under the weekday names, one day in the tab order",
    day: "the Calendar's day: Today at the right end of its title, clear of the month's arrows, and \"+ Add note\" last",
    entry: "the Calendar's entry: an open note is a card, its x on its title band 12px from its top and right edges, its fields 12px from its foot",
    tone: "a note card's calendar button is the \"+\" box's swap in the card's tone, never red",
    tint: "a note card is tinted in the app's blue: its ground the cards' ground, its Notes a field band from side to side"
};

export const PANELS_OVER_LAYERS = "the Calendar and Notes panels open over a dialog or a floating card, with no shade over what is behind them";

/** The side panels over the layers (owner, 2026-12-08: "Calendar and Notes panels always open above the Dialogs and floating cards, and their dim covers both";
 *  Design 2 s10, "The side panels and the layer ladder"): a dialog of the first page open, Notes then the Calendar from the Menu; each panel is the element at its
 *  middle and outside the inert page, and nothing shades the dialog or the page beside it (owner, 2026-12-09, item 4: "they should not shade/affect the other
 *  cards at the background"). */
export async function panelsOverLayers(page, ctx) {
    const where = "Identity System › dialog";
    if (!(await openPage(page, ctx.base, "Identity System", "Identity System"))) {
        return [{ page: where, rule: PANELS_OVER_LAYERS, detail: "the page did not open" }];
    }
    await page.waitForTimeout(600);
    const tile = page.locator("button.section-tile[data-tile]").first();
    if (!(await tile.count())) {
        return [{ page: where, rule: PANELS_OVER_LAYERS, detail: "no tile to open a dialog from" }];
    }
    await tile.evaluate(node => node.click());
    await page.waitForTimeout(700);
    const found = [];
    for (const [name, panel] of [["Notes", ".notepad-panel"], ["Calendar", ".org-calendar-panel"]]) {
        const opened = await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
            .then(() => page.waitForTimeout(300))
            .then(() => page.getByRole("menuitem", { name: new RegExp("^" + name) }).first().click({ timeout: 3000 }))
            .then(() => page.waitForTimeout(700))
            .then(() => true, () => false);
        if (!opened) {
            found.push({ page: where, rule: PANELS_OVER_LAYERS, detail: "no " + name + " in the Menu over a dialog" });
            continue;
        }
        const read = await page.evaluate(([selector, label]) => {
            const out = [];
            const overlay = [...document.querySelectorAll(".section-tile-overlay")].find(node => node.getClientRects().length);
            const node = [...document.querySelectorAll(selector)].find(each => each.getClientRects().length);
            if (!overlay) {
                return ["the dialog closed when " + label + " opened"];
            }
            if (!node) {
                return [label + " did not open"];
            }
            const box = node.getBoundingClientRect();
            const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            if (!node.contains(hit)) {
                out.push(label + " is under " + (hit?.className?.toString().slice(0, 60) ?? "nothing"));
            }
            if (node.closest("[inert]")) {
                out.push(label + " is inert");
            }
            // (Nothing between the dialog and the panel: the element at the dialog's middle is the dialog's own, not a shade laid over it.)
            const dialog = overlay.querySelector(".section-tile-dialog, .floating-card-item") ?? overlay;
            const spot = dialog.getBoundingClientRect();
            const under = document.elementFromPoint(spot.left + 8, spot.top + spot.height / 2);
            const dim = getComputedStyle(document.body, "::after");
            if ((dim.content !== "none" && dim.position === "fixed" && !/rgba\(0, 0, 0, 0\)|transparent/.test(dim.backgroundColor)) || (under && !overlay.contains(under) && !node.contains(under))) {
                out.push("a shade over the dialog with " + label + " open (" + (under?.className?.toString().slice(0, 60) ?? "body::after") + ")");
            }
            return out;
        }, [panel, name]);
        found.push(...read.map(detail => ({ page: where, rule: PANELS_OVER_LAYERS, detail })));
        await page.keyboard.press("Escape").catch(() => {});
        await page.waitForTimeout(400);
    }
    return found;
}

/** A note card's tint (notepad.css, "THE NOTE CARD'S TINT"): its ground the cards' ground in blue, its Notes a tinted band from side to side. In the page. */
function measureNoteTint(selector) {
    const card = document.querySelector(selector);
    const band = card?.querySelector(":scope > .optional-field[data-part=\"note\"]");
    if (!card || !band) {
        return ["the open note shows no Notes band"];
    }
    // (A colour as 0-255 channels and its alpha, whether written rgb() or color(srgb 0-1).)
    const channels = node => {
        const text = getComputedStyle(node).backgroundColor;
        const parts = (text.match(/[\d.]+/g) ?? []).map(Number);
        const unit = text.startsWith("color(") ? 255 : 1;
        return { r: parts[0] * unit, b: parts[2] * unit, a: parts.length > 3 ? parts[3] : 1 };
    };
    const ground = channels(card), tint = channels(band);
    const out = [];
    if (!(ground.a > 0.9 && ground.b - ground.r >= 3)) {
        out.push("card ground " + getComputedStyle(card).backgroundColor + ", not the cards' ground in blue");
    }
    if (!(tint.a > 0) || getComputedStyle(band).backgroundColor === "rgba(0, 0, 0, 0)") {
        out.push("the Notes band has no tint");
    }
    const c = card.getBoundingClientRect(), n = band.getBoundingClientRect(), edge = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
    if (Math.abs(n.left - (c.left + edge)) > 1 || Math.abs(n.right - (c.right - edge)) > 1) {
        out.push("Notes band " + Math.round(n.left) + "-" + Math.round(n.right) + ", card " + Math.round(c.left) + "-" + Math.round(c.right));
    }
    return out;
}

/** The Notes panel's note card (owner, 2026-12-08, "Compare both notes cards"): its Date's calendar button in the card's tone, never red (Design 2 s6, "Calendar
 *  button"; Interface 4, R4: red is the x's alone), and its tint, as the Calendar's note card. */
export async function notesPanelNote(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const where = "Settings › Notes";
    const opened = await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
        .then(() => page.waitForTimeout(300))
        .then(() => page.getByRole("menuitem", { name: /^Notes/ }).first().click({ timeout: 3000 }))
        .then(() => page.waitForTimeout(700))
        .then(() => page.locator(".notepad-panel .notepad-add").first().click({ timeout: 3000 }))
        .then(() => page.waitForTimeout(500))
        .then(() => page.locator(".notepad-panel .notepad-note .notepad-date .brand-tick-box").first().click({ timeout: 3000 }))
        .then(() => page.waitForTimeout(400))
        .then(() => true, () => false);
    if (!opened) {
        return [{ page: where, rule: CALENDAR_PART_RULES.tone, detail: "no note with a Date in the Notes panel" }];
    }
    const tone = await page.evaluate(() => {
        const button = document.querySelector(".notepad-panel .notepad-note .date-cell-calendar-button");
        if (!button) {
            return ["the note's Date shows no calendar button"];
        }
        const probe = document.createElement("span");
        probe.style.color = "var(--text-primary)";
        button.closest(".notepad-note").append(probe);
        const blue = getComputedStyle(probe).color;
        probe.remove();
        const style = getComputedStyle(button);
        return style.borderTopColor === blue && style.color === blue ? [] : ["stroke " + style.borderTopColor + ", symbol " + style.color + ", ground " + style.backgroundColor + "; the card's tone is " + blue];
    });
    const tint = await page.evaluate(measureNoteTint, ".notepad-panel .notepad-note");
    await page.keyboard.press("Escape").catch(() => {});
    return [...tone.map(detail => ({ page: where, rule: CALENDAR_PART_RULES.tone, detail })), ...tint.map(detail => ({ page: where, rule: CALENDAR_PART_RULES.tint, detail }))];
}

export async function calendarParts(page, ctx) {
    const found = [];
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(1000);
    const opened = await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
        .then(() => page.waitForTimeout(300))
        .then(() => page.getByRole("menuitem", { name: /^Calendar/ }).first().click({ timeout: 3000 }))
        .then(() => true, () => false);
    if (!opened) {
        return [{ page: "Landing", rule: CALENDAR_PART_RULES.month, detail: "no Calendar in the Menu" }];
    }
    await page.waitForTimeout(900);
    const where = "Landing › Calendar";
    const month = await page.evaluate(() => {
        const grids = [...document.querySelectorAll(".org-calendar-grid")].filter(node => node.getClientRects().length);
        const names = grids.find(node => node.classList.contains("org-calendar-weekday-row"));
        const days = grids.find(node => !node.classList.contains("org-calendar-weekday-row"));
        const out = [];
        if (!names || !days) {
            return ["the month is not drawn"];
        }
        const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
        const cells = [...days.querySelectorAll(".org-calendar-day")].filter(shown);
        const rows = new Set(cells.map(cell => Math.round(cell.getBoundingClientRect().top)));
        const weekdays = [...names.querySelectorAll(".org-calendar-weekday")].filter(shown).length;
        if (weekdays !== 7) {
            out.push(weekdays + " weekday names");
        }
        if (cells.length !== 42 || rows.size !== 6) {
            out.push(cells.length + " days in " + rows.size + " rows");
        }
        const stops = cells.filter(cell => cell.tabIndex === 0).length;
        if (stops !== 1) {
            out.push(stops + " days in the tab order");
        }
        return out;
    });
    found.push(...month.map(detail => ({ page: where, rule: CALENDAR_PART_RULES.month, detail })));
    // (Another day, so Today shows.)
    await page.locator(".org-calendar-day:not(.org-calendar-day-outside):not([tabindex='0'])").first().click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(300);
    const day = await page.evaluate(() => {
        const shown = node => node && node.getClientRects().length;
        const title = [...document.querySelectorAll(".org-calendar-selected .org-calendar-selected-title")].find(shown);
        const today = title && title.querySelector(".org-calendar-today");
        const out = [];
        if (!title) {
            return ["no title over the chosen day"];
        }
        if (!today) {
            return ["no Today in the chosen day's title"];
        }
        const t = today.getBoundingClientRect();
        const h = title.getBoundingClientRect();
        if (Math.abs(h.right - t.right) > 1 || t.top < h.top - 1 || t.bottom > h.bottom + 1) {
            out.push("Today stands " + Math.round(h.right - t.right) + "px from the title's right end");
        }
        for (const arrow of [...document.querySelectorAll(".org-calendar-month-arrow")].filter(shown)) {
            const a = arrow.getBoundingClientRect();
            if (a.left < t.right && a.right > t.left && a.top < t.bottom && a.bottom > t.top) {
                out.push("Today covers a month arrow");
            }
        }
        const list = title.parentElement;
        const last = [...list.children].filter(shown).pop();
        if (!last || !last.classList.contains("org-calendar-day-add")) {
            out.push("\"+ Add note\" is not the day's last part");
        }
        return out;
    });
    found.push(...day.map(detail => ({ page: where, rule: CALENDAR_PART_RULES.day, detail })));
    const added = await page.locator(".org-calendar-day-add").first().click({ timeout: 3000 }).then(() => true, () => false);
    await page.waitForTimeout(400);
    const entry = !added ? ["no \"+ Add note\" to press"] : await page.evaluate(() => {
        // (A note open in its day is the Notes' own card, NoteCard: its title line first, its x on it, its fields under it.)
        const open = document.querySelector(".org-calendar-day-note .notepad-note");
        const row = open && open.querySelector(":scope > .card-x-row");
        const x = row && row.querySelector(".card-title-remove");
        if (!row || !x) {
            return ["the note opened with no x on its title line"];
        }
        const card = open.getBoundingClientRect();
        const b = x.getBoundingClientRect();
        const last = [...open.children].pop().getBoundingClientRect();
        const out = [];
        // (Its x: 12px from the right edge, on its title line -- centred on the name cell, as every card's x on a title row with a name cell; Design 2 s3.)
        const line = row.getBoundingClientRect();
        if (Math.abs(card.right - b.right - 12) > 1) {
            out.push("the x stands " + Math.round(card.right - b.right) + "px from the right edge, not 12px");
        }
        if (b.top < line.top + 12 - 1 || b.bottom > line.bottom - 12 + 1) {
            out.push("the x stands off its title line (" + Math.round(b.top - line.top) + "px under the band's top, " + Math.round(line.bottom - b.bottom) + "px over its foot)");
        }
        if (Math.abs(card.bottom - last.bottom - 12) > 1) {
            out.push("the fields end " + Math.round(card.bottom - last.bottom) + "px over the card's foot, not 12px");
        }
        if (getComputedStyle(row).backgroundColor === "rgba(0, 0, 0, 0)") {
            out.push("the title line has no band");
        }
        const fields = row.nextElementSibling;
        if (fields && b.top > fields.getBoundingClientRect().top) {
            out.push("the x stands under the note's fields");
        }
        return out;
    });
    found.push(...entry.map(detail => ({ page: where, rule: CALENDAR_PART_RULES.entry, detail })));
    // (Its tint, as every card's -- owner, 2026-12-08, "Why the note card, does not have a colour tint?"; Design 2 s8, "Every tint has a reason".)
    if (added) {
        found.push(...(await page.evaluate(measureNoteTint, ".org-calendar-day-note .notepad-note")).map(detail => ({ page: where, rule: CALENDAR_PART_RULES.tint, detail })));
    }
    // (The open note against the card frame every card stands in: its room, its x and its band; Design 2 s3, "The card frame".)
    if (added) {
        const frame = await page.evaluate(measureCardFrame, ".org-calendar-selected");
        found.push(...frame.map(finding => ({ page: where, rule: CALENDAR_PART_RULES.entry, detail: finding.rule + ": " + finding.detail })));
    }
    // (The empty note goes when the Calendar closes.)
    await page.keyboard.press("Escape").catch(() => {});
    return found;
}

/** The reactions inside an open card or dialog, with a mouse (Design 2 s6): up to two of each kind in the topmost layer are pointed at, and the property of the kind
 *  must change -- a date cell's glow (as a text box), a calendar button's swap, a text link's line, a box in a dialog's glow, a fold arrow's ground. */
export const LAYER_REACTIONS = [
    { kind: "date cell", selector: ".date-cell input:not(:disabled):not(:focus)", property: "boxShadow", on: "parent" },
    // (A month cell's calendar is a span inside its button: it is still when that button is disabled -- a month worked out, as a Revenue Stream's; nightly 2026-12-16.)
    { kind: "calendar button", selector: ".date-cell-calendar-button:not(:disabled, :disabled *)", property: "backgroundColor" },
    { kind: "text link", selector: ".text-link", property: "textDecorationLine" },
    { kind: "box in a dialog", selector: ".section-tile-dialog .section-tile:not(:disabled)", property: "boxShadow" },
    { kind: "i", selector: ".info-note-button:not(:disabled)", property: "backgroundColor" },
    { kind: "link symbol", selector: ".business-link-symbol:not(:disabled) .business-link-symbol-icon", property: "transform" },
    { kind: "funnel", selector: ".funnel-box:not(:disabled)", property: "backgroundColor" }
];

export async function layerHover(page) {
    const found = [];
    for (const reaction of LAYER_REACTIONS) {
        const handles = await page.evaluateHandle(({ selector }) => {
            const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length).pop();
            if (!layer) {
                return [];
            }
            const inView = node => { const box = node.getBoundingClientRect(); return box.width > 0 && box.top >= 0 && box.bottom <= innerHeight; };
            return [...layer.querySelectorAll(selector)].filter(inView).slice(0, 2);
        }, reaction);
        const count = await handles.evaluate(list => list.length);
        for (let at = 0; at < count; at++) {
            const element = await handles.evaluateHandle((list, index) => list[index], at);
            await page.mouse.move(1, 1);
            await page.waitForTimeout(80);
            const read = () => element.evaluate((node, { property, on }) => getComputedStyle(on === "parent" ? node.parentElement : node)[property], reaction);
            const rest = await read();
            // (Pointed at a spot the element itself takes: a card tile's list lies over its middle, and the list is not the tile.)
            const box = await element.evaluate(node => {
                const rect = node.getBoundingClientRect();
                const spots = [[Math.min(rect.width / 2, 20), rect.height / 2], [Math.min(rect.width / 2, 20), Math.min(rect.height / 2, 16)], [rect.width / 2, Math.min(rect.height / 2, 8)], [rect.width - Math.min(rect.width / 2, 12), rect.height - Math.min(rect.height / 2, 8)]];
                const inside = ([x, y]) => { const hit = document.elementFromPoint(rect.left + x, rect.top + y); return hit && (node === hit || node.contains(hit) || hit.contains(node)); };
                const [x, y] = spots.find(inside) ?? spots[0];
                return { x: rect.left + x, y: rect.top + y };
            });
            await page.mouse.move(box.x, box.y);
            await page.waitForTimeout(450);
            const hovered = await read();
            const covered = await element.evaluate((node, { x, y }) => { const hit = document.elementFromPoint(x, y); return !hit || !(node === hit || node.contains(hit) || hit.contains(node)); }, box);
            if (hovered === rest && !covered) {
                found.push({ rule: "reacts on hover in a card: " + reaction.kind, detail: (await element.evaluate(node => node.getAttribute("aria-label") || String(node.className).split(" ")[0])) + ": " + reaction.property + " stays " + String(rest).slice(0, 40) });
            }
        }
    }
    await page.mouse.move(1, 1);
    return found;
}

/** The Landing page (Design 2 s4, "The Landing page"): each Organisation's name cell ends before its arrow; on a phone, Add, Export, Import and Reload are their
 *  symbols alone, each in the header buttons' box. */
export async function landingPage(page, ctx) {
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(1200);
    const found = await page.evaluate(() => {
        const out = [];
        const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
        for (const row of [...document.querySelectorAll(".organization-row")].filter(shown)) {
            const name = row.querySelector(".organization-name");
            const arrow = row.querySelector(".organization-open");
            if (name && arrow && shown(arrow) && name.getBoundingClientRect().right > arrow.getBoundingClientRect().left + 0.5) {
                out.push({ rule: "an Organisation's name ends before its arrow", detail: (arrow.getAttribute("aria-label") ?? "a row") + ": " + Math.round(name.getBoundingClientRect().right - arrow.getBoundingClientRect().left) + "px over" });
            }
        }
        // (AN EXAMPLE LOOKS LIKE ONE (owner, 2026-12-09, item 17; Interface 11 s7): no name cell to type in, no number, no x, "Example" after its name.)
        for (const row of [...document.querySelectorAll(".organization-row-example")].filter(shown)) {
            const name = (row.querySelector(".organization-name-text")?.textContent ?? "an example").trim();
            if (row.querySelector("input, textarea, [contenteditable=true]") || row.querySelector(".organization-number") || row.querySelector(".organization-cell-remove") || !/^Example$/.test((row.querySelector(".organization-example-mark")?.textContent ?? "").trim())) {
                out.push({ rule: "an example Organisation is plain text, unnumbered, with no x and \"Example\" after its name", detail: name });
            }
        }
        if (matchMedia("(max-width: 600px)").matches) {
            const box = document.querySelector("header .header-tool")?.getBoundingClientRect();
            for (const button of [...document.querySelectorAll(".landing button.strategy-add-button")].filter(shown)) {
                const words = [...button.querySelectorAll("*"), button].filter(shown).some(node => [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim()));
                const rect = button.getBoundingClientRect();
                const sized = box && Math.abs(rect.width - box.width) < 1 && Math.abs(rect.height - box.height) < 1;
                if (words || !sized) {
                    out.push({ rule: "a phone's Landing buttons are their symbols alone, in the header buttons' box", detail: (button.getAttribute("aria-label") ?? "a button") + (words ? ": shows words" : "") + (sized ? "" : ": " + Math.round(rect.width) + "x" + Math.round(rect.height)) });
                }
            }
        }
        return out;
    });
    // (Its notes' links -- Install, Terms, Privacy -- are their line's size: Design 2 s6, "A link in a line of text".)
    found.push(...await page.evaluate(measureLinkInLineSize));
    // (Its name box is no login field: Design 2 s6, "Cells are not login fields".)
    found.push(...await page.evaluate(measureCellNotLogin));
    return found.map(finding => ({ page: "Landing", ...finding }));
}

/** ONE LOOK FOR EACH KIND, IN EVERY LAYER (owner, 2026-12-03: "Every section exactly one style on every page"; Design 2 s6, "One label look, for every label"):
 *  in the topmost layer, the look of each section band (as measureSectionBands finds them), each title band by its kind, and each label -- height, size,
 *  weight, case, spacing, where the words start and the "i" after them -- never colour, which is the System's own hue. Each look is kept as a fact; the set
 *  rows compare them over every layer the walk opens at the size. */
export async function layerLooks(page, ctx) {
    const { measureSectionBands } = await import("./measures.mjs");
    await page.evaluate(() => { globalThis.__bandNodes = []; });
    await page.evaluate(measureSectionBands);
    const read = await page.evaluate(() => {
        const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
        const type = node => { const s = getComputedStyle(node); return [s.fontSize, s.fontWeight, s.textTransform, s.letterSpacing].join(" "); };
        // (A dialog's path: its look is the part shown now's, the parts before it being regular links (Design 2 s8, "The dialog header").)
        const wordsOf = node => [...node.querySelectorAll(".dialog-heading-current")].find(shown) ?? [...node.querySelectorAll("*"), node].find(child => shown(child) && !child.closest(".info-note-button, .sr-only, .visually-hidden") && [...child.childNodes].some(text => text.nodeType === 3 && text.textContent.trim()));
        // (The words' own text: every text in the band up to its "i" (a title is split where its last word is glued to the "i"; a count may follow it).)
        const text = (node, stop) => { const rects = []; const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); for (let child = walker.nextNode(); child; child = walker.nextNode()) { if (!child.textContent.trim() || child.parentElement.closest(".info-note, .sr-only, .visually-hidden") || (stop && (stop.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING))) { continue; } const range = document.createRange(); range.selectNodeContents(child); rects.push(...[...range.getClientRects()].filter(rect => rect.width > 0)); } return rects.length ? { left: Math.min(...rects.map(rect => rect.left)), right: Math.max(...rects.map(rect => rect.right)), lines: rects } : null; };
        // (A band's look: its height under its rule, its words' type, where they start, and its "i" -- its size and its gap after the words.)
        const look = (node, withHeight) => {
            const box = node.getBoundingClientRect();
            const words = wordsOf(node);
            const info = [...node.querySelectorAll(".info-note-button")].find(shown);
            const span = words && text(node, info);
            const parts = [];
            if (withHeight) {
                parts.push(Math.round(box.height - (parseFloat(getComputedStyle(node).borderTopWidth) || 0)) + "px");
            }
            parts.push(words ? type(words) : "no words");
            // (Where a band's words start; a title's are centred, so where they start depends on their length.)
            if (span && withHeight) {
                parts.push("words at " + Math.round(span.left - box.left) + "px");
            }
            // (Its "i", where it has one, is a look of its own: a band with one and a band without are the same band.)
            const i = info && span ? info.getBoundingClientRect() : null;
            // (A title over two lines has its "i" after its last line: the gap is read from the words on the "i"'s own line.)
            const line = i ? span.lines.filter(rect => rect.top < i.bottom && rect.bottom > i.top && rect.right <= i.left + 1).reduce((last, rect) => (!last || rect.right > last.right ? rect : last), null) : null;
            return { look: parts.join(", "), info: i ? Math.round(i.width) + "px, " + Math.round(i.left - (line ?? span).right) + "px after the words" : null };
        };
        const bandNodes = globalThis.__bandNodes ?? [];
        delete globalThis.__bandNodes;
        const bands = bandNodes.map(node => ({ name: (node.innerText || "").trim().split("\n")[0].slice(0, 36), ...look(node, true) }));
        const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
        if (!layer) {
            return { bands, titles: [], labels: [], boxTitles: [] };
        }
        // (A title drawn as a section band on this screen (a Mission & Vision part on a phone, upright or sideways, in capitals) is a band, not a title; the
        // Inventory's head is its count
        // ("70 of 72"), a figure, not a name.)
        // (A card title read by its first words is read by its number, "1."; a card that has no number -- a subchannel's, named by its channel (no order number:
        // it is for the code) -- is read by its name, a look of its own, compared with the other unnumbered titles. Seen once a channel has a lone card filling its
        // layer, Quillfield's LinkedIn, 2026-12-17.)
        const unnumbered = node => node.matches('[data-part~="card-title"]') && !node.querySelector(".strategy-box-number, .legal-entity-card-number, .list-number");
        const titles = [...layer.querySelectorAll('[data-part~="dialog-title"], [data-part~="card-title"], [data-part~="layer-title"]')].filter(node => shown(node) && node.getBoundingClientRect().height > 2 && !bandNodes.some(band => band === node || band.contains(node) || node.contains(band)) && !node.matches(".capability-overview-bar") && !(node.closest(".purpose-pair") && getComputedStyle(wordsOf(node) ?? node).textTransform === "uppercase")).map(node => ({ kind: (node.getAttribute("data-part").match(/(dialog|card|layer)-title/) ?? ["title"])[0] + (unnumbered(node) ? " name" : ""), name: node.textContent.trim().slice(0, 30), ...look(node, false) }));
        // (A label that is a band's words (a section band, a group's head) takes the band's look, compared with the bands.)
        const inBand = node => bandNodes.some(band => band.contains(node)) || node.closest(".section-band, .fold-group-head, .business-section-band, [data-part~='field-band'][class*='band-head']");
        // (A box's title -- a Profile's "Personal Details" -- is drawn by the label but is a kind of its own, with its bar (Design 2 s8, the title band's
        // strength): compared with the other box titles.)
        const BOX_TITLE = ".business-segment-box > .legal-entity-org-section:first-child > .legal-entity-label-info:only-child";
        // (A table's column heading -- a Journey Stage table's head row -- is a heading, not a field's label.)
        const kept = [...layer.querySelectorAll('[data-part~="label"]')].filter(node => shown(node) && !inBand(node) && !node.closest("[data-head]"));
        const typed = node => { const words = wordsOf(node); return { name: node.textContent.trim().slice(0, 30), look: words ? type(words) : "no words" }; };
        const labels = kept.filter(node => !node.closest(BOX_TITLE)).map(typed);
        const boxTitles = kept.filter(node => node.closest(BOX_TITLE)).map(typed);
        return { bands, titles, labels, boxTitles };
    });
    read.bands.forEach(band => ctx.fact("section band look", ctx.where + " › " + band.name, band.look));
    read.titles.forEach(title => ctx.fact(title.kind + " look", ctx.where + " › " + title.name, title.look));
    [...read.bands, ...read.titles].filter(part => part.info).forEach(part => ctx.fact("i after a title", ctx.where + " › " + part.name, part.info));
    read.labels.forEach(label => ctx.fact("label look", ctx.where + " › " + label.name, label.look));
    read.boxTitles.forEach(title => ctx.fact("box title look", ctx.where + " › " + title.name, title.look));
    return [];
}

/** A PAYMENT PLAN'S MILESTONE ROWS IN THE CARD'S X COLUMN (owner, 2026-12-08, "The + and x buttons should align to the x cards button"; Design 2 s8, the x column):
 *  no example holds a Milestones plan, so the walk would never meet one. This place opens a copy of the example whose first resource has a Per project price
 *  and a Milestones plan of two, opens its card and measures every row's + and x against the card's own x (row-x-column). */
export const PLAN_MILESTONE_ROWS = "a row's + and x stand in the card's x column";

export async function planMilestoneRows(_page, ctx) {
    return planCard(ctx, "milestones", PLAN_MILESTONE_ROWS, measureRowXColumn);
}

export const PLAN_TYPE_ON_DROPDOWNS = "a floated card's plan type has its dropdowns' edges";

/** A PLAN'S TYPE ON THE DROPDOWNS' COLUMN (plan-type-on-dropdowns; owner, 2026-12-10: "Deposit & Balance, and the Milestones, should get a same width cell as
 *  their above"; 2026-12-13, the phone's Payment Plan): a Deposit & Balance plan and a Milestones plan, each on a Resources card, their type measured against the
 *  dropdown above it. */
export async function planTypeOnDropdowns(_page, ctx) {
    const out = [];
    for (const type of ["deposit-balance", "milestones"]) {
        out.push(...await planCard(ctx, type, PLAN_TYPE_ON_DROPDOWNS, measurePlanTypeAsDropdowns));
    }
    return out;
}

/** A Resources card with a Payment Plan of the given type, opened in a page of its own, then measured. */
async function planCard(ctx, type, rule, measure) {
    const where = "Business System › Infrastructure & Capability › Resources › a " + type + " plan";
    const PLAN_MILESTONE_ROWS = rule;
    const org = JSON.parse(ctx.example);
    const value = Object.values(org.systems ?? {}).flatMap(system => Object.values(system?.responses ?? {})).find(response => response?.value?.resources)?.value;
    const first = value && Object.values(value.resources).flat().flatMap(doc => doc?.slots ?? []).find(slot => slot.status === "costs" && slot.cost?.frequency === "per-unit");
    if (!first) {
        return [];
    }
    value.resources.documents = [{ id: "tickets-trips", name: "", slots: [{ ...first, id: "check-plan", name: "Fair", status: "costs", cost: { ...first.cost, price: "1200", frequency: "per-project", unit: "" }, startDate: "2027-03-01", endDate: "2027-05-31",
        paymentPlan: { on: true, type, count: "", lines: [{ id: "m1", title: type === "milestones" ? "Order" : "", percent: "40", date: "" }, { id: "m2", title: type === "milestones" ? "Delivery" : "", percent: "60", date: "" }] } }] }];
    // (A page of its own, in a browser context of its own: the pages the walk opens after this place see the example as it was.)
    const page = await ctx.freshPage();
    try {
        await seedExample(page, ctx.base, JSON.stringify(org));
        if (!(await openPage(page, ctx.base, "Business System", "Infrastructure & Capability"))) {
            return [{ page: where, rule: PLAN_MILESTONE_ROWS, detail: "the page did not open" }];
        }
        await page.waitForTimeout(600);
        const steps = [["button.section-tile[data-tile*=\"resources\"]", null], [".section-tile-overlay button.section-tile", /Documents/i], [".section-tile-overlay button.section-tile", /Tickets/i]];
        for (const [selector, text] of steps) {
            // (The first Resources tile is the Organisation's own; the second, under the Offering's Capability, is an offering's.)
            const target = text ? page.locator(selector, { hasText: text }).last() : page.locator(selector).first();
            if (!(await target.count())) {
                return [{ page: where, rule: PLAN_MILESTONE_ROWS, detail: "could not open " + (text ?? selector) }];
            }
            await target.evaluate(node => node.click());
            await page.waitForTimeout(700);
        }
        // (A group of one card opens that card; else the card is opened from the group's list.)
        const fair = page.locator(".section-tile-overlay button.section-tile", { hasText: /Fair/ }).last();
        if (!(await page.locator(".business-capability-plan-type").count()) && await fair.count()) {
            await fair.evaluate(node => node.click());
            await page.waitForTimeout(700);
        }
        const rows = await page.evaluate(stages => document.querySelectorAll(stages ? ".business-capability-plan-stage" : ".business-capability-plan-type").length, type === "milestones");
        if (rows < (type === "milestones" ? 2 : 1)) {
            return [{ page: where, rule: PLAN_MILESTONE_ROWS, detail: "the card shows " + rows + " plan rows" }];
        }
        return (await page.evaluate(measure)).map(found => ({ page: where, ...found }));
    } finally {
        await page.context().close();
    }
}

/** A STRATEGY THEME'S NESTED CARDS (strategy-nested-cards): the walk opens a page's dialogs, not a Theme's card in the Strategic Period, so this place opens the
 *  first Theme card and measures its Goals, Objectives, Metrics and Initiatives. */
export async function strategyNest(page, ctx, measure = measureStrategyNest) {
    const where = "Strategy System › Strategic Period › a Theme";
    const rule = "a nested Strategy card: its title band from its top edge, 12px under the band, the Theme's edge";
    if (!(await openPage(page, ctx.base, "Strategy System", "Strategy System"))) {
        return [{ page: where, rule, detail: "the page did not open" }];
    }
    await page.waitForTimeout(600);
    const period = page.locator("button.section-tile[data-tile=\"strategy-foundation-3\"]").first();
    if (!(await period.count())) {
        return [{ page: where, rule, detail: "no Strategic Period tile" }];
    }
    await period.evaluate(node => node.click());
    await page.waitForTimeout(700);
    // (Every Theme, not the first alone (owner, 2026-12-09, "The gaps between the Metric band and description"): a card with a sibling has its rail lane
    // between its head and its first field, and the first Theme's Metric had none.)
    const themes = page.locator(".section-tile-overlay button.section-tile:not(.roadmap-button):not(.section-tile-diagram)", { hasText: /\S/ }).filter({ hasNotText: /^\s*ROADMAP\s*$/i });
    const count = await themes.count();
    if (!count) {
        return [{ page: where, rule, detail: "no Theme card" }];
    }
    const out = [];
    for (let index = 0; index < count; index += 1) {
        if (index > 0) {
            // (Each Theme from the page afresh: the Period's layer closes with its Theme.)
            if (!(await openPage(page, ctx.base, "Strategy System", "Strategy System"))) {
                break;
            }
            await page.waitForTimeout(600);
            await period.evaluate(node => node.click());
            await page.waitForTimeout(700);
        }
        const theme = themes.nth(index);
        const label = ((await theme.innerText().catch(() => "")) || "").trim().split("\n")[0];
        await theme.evaluate(node => node.click());
        await page.waitForTimeout(800);
        out.push(...(await page.evaluate(measure)).map(found => ({ page: where + " (" + label + ")", ...found })));
    }
    return out;
}

/** ONE GROUND FOR A THEME'S RAIL TAGS (rail-one-ground): the same Theme cards, opened as strategyNest opens them, their tags measured by measureRailOneGround. */
export async function strategyRailGround(page, ctx) {
    return strategyNest(page, ctx, measureRailOneGround);
}

/** A TITLE BAND COVERS THE TITLE, NOT A NAME (title-band-title-only) and THEME AT THE DIALOG TITLE'S STEP (theme-title-dialog-size): the Theme cards opened as
 *  strategyNest opens them, every head measured. */
export async function strategyTitleBand(page, ctx) {
    return strategyNest(page, ctx, measureTitleBandTitleOnly);
}

export async function strategyTitleBandHugsRow(page, ctx) {
    return strategyNest(page, ctx, measureTitleBandHugsRow);
}

export async function strategyThemeTitleSize(page, ctx) {
    return strategyNest(page, ctx, measureThemeTitleDialogSize);
}

/** A CHAPTER TITLE'S LIST TO PICK FROM IN THE DROP-DOWN CARD'S SHAPE (owner, 2026-12-08, "Check the segment's drop-down cell size and style"; Design 2 s12, "The
 *  filter and sort window"; Design 2 s4): the Segments' list opens in the card's tint, not the help box's neutral ground, its chosen row in the card's accent, not
 *  the app's blue, and as wide as its longest option with its 12px inside. */
export const TITLE_MENU_CARD = "a chapter title's list is the drop-down card: the card's tint, as wide as its longest option";
export const TITLE_MENU_PITCH = "a chapter title's list stands on the filter card's one 32px pitch: 32px rows, nothing between them";
export const STRAY_KEY_RING = "a lone Shift or Print Screen after a pointer press draws no focus ring";

export async function titleMenuCard(page, ctx) {
    const where = "Business System › Foundation & Engagement › the Segments' list";
    // (A Segment's list is there only where the example holds two Segments or more -- one Segment is a plain title. Where the example walked holds one (the
    // Quillfield example), the list is read on a page of its own seeded with the Lumen & Loom example and a second Segment: the walk's other pages keep theirs.)
    const open = async (target) => {
        if (!(await openPage(target, ctx.base, "Business System", "Foundation & Engagement"))) {
            return null;
        }
        await target.waitForTimeout(600);
        const found = target.locator(".card-title-block button.label-arrow[aria-controls]").first();
        // (On a slower machine the chapter's title is drawn after the page settles: wait for the arrow before saying there is none.)
        await found.waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
        return found;
    };
    let arrow = await open(page);
    if (arrow === null) {
        return [{ page: where, rule: TITLE_MENU_CARD, detail: "the page did not open" }];
    }
    if (!(await arrow.count()) && ctx.freshPage) {
        page = await ctx.freshPage();
        // (Lumen & Loom holds one Segment since 2026-12-17 (PR 609): a second, a copy of the first, is added as segmentPage.test.tsx does.)
        const lumen = JSON.parse(readFileSync(new URL("../../../src/data/examples/lumen-and-loom-studio.json", import.meta.url), "utf8"));
        for (const number of [1, 2]) {
            const segments = lumen.systems["3"].responses.find(response => response.sectionNumber === number).value.segments;
            segments.push(number === 1 ? { ...structuredClone(segments[0]), id: "segment-second" } : { ...structuredClone(segments[0]), segmentId: "segment-second" });
        }
        await seedExample(page, ctx.base, JSON.stringify(lumen));
        arrow = await open(page);
        if (arrow === null) {
            return [{ page: where, rule: TITLE_MENU_CARD, detail: "the page did not open (Lumen & Loom)" }];
        }
    }
    if (!(await arrow.count())) {
        return [{ page: where, rule: TITLE_MENU_CARD, detail: "no Segments' arrow" }];
    }
    await arrow.evaluate(node => node.click());
    await page.waitForTimeout(400);
    const found = await page.evaluate(() => {
        const menu = document.querySelector(".card-title-block > .card-title-help[role=\"menu\"]");
        if (!menu) {
            return [{ rule: "card", detail: "the list did not open" }];
        }
        const out = [];
        const probe = document.createElement("div");
        probe.style.background = "var(--bg-help)";
        probe.style.color = "var(--text-primary)";
        menu.parentElement.append(probe);
        const neutral = getComputedStyle(probe).backgroundColor, blue = getComputedStyle(probe).color;
        probe.remove();
        const style = getComputedStyle(menu);
        if (style.backgroundColor === neutral) {
            out.push("the help box's neutral ground " + neutral + ", not the card's tint");
        }
        const chosen = menu.querySelector(".option-picker-option-chosen");
        if (chosen && getComputedStyle(chosen).color === blue) {
            out.push("its chosen row in the app's blue " + blue);
        }
        const options = [...menu.querySelectorAll(".menu-option")];
        // (A row's need: its parts -- the bullet's room and its words -- and its padding; the words measured as drawn, the parts as boxes.)
        const need = option => { const s = getComputedStyle(option); const parts = [...option.childNodes].map(node => { if (node.nodeType === 1) { return node.getBoundingClientRect().width; } const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect().width; }); return parts.reduce((a, b) => a + b, 0) + (parseFloat(s.columnGap) || 0) * Math.max(0, parts.length - 1) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight); };
        const longest = Math.max(...options.map(need));
        const room = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
        const width = menu.getBoundingClientRect().width;
        if (width > longest + room + 2) {
            out.push(Math.round(width) + "px wide, its longest option needs " + Math.round(longest + room) + "px");
        }
        const found = out.map(detail => ({ rule: "card", detail }));
        // (Design 2 s12, "One 32px pitch": every row 32px, each row's top on the one before's foot.)
        const boxes = options.map(option => option.getBoundingClientRect());
        boxes.forEach((box, at) => {
            if (Math.abs(box.height - 32) > 0.5) {
                found.push({ rule: "pitch", detail: "row " + (at + 1) + " is " + box.height.toFixed(1) + "px tall, not 32px" });
            }
            if (at > 0 && Math.abs(box.top - boxes[at - 1].bottom) > 0.5) {
                found.push({ rule: "pitch", detail: (box.top - boxes[at - 1].bottom).toFixed(1) + "px between rows " + at + " and " + (at + 1) });
            }
        });
        return found;
    });
    const out = found.map(({ rule, detail }) => ({ page: where, rule: rule === "pitch" ? TITLE_MENU_PITCH : TITLE_MENU_CARD, detail }));
    if (found.some(({ detail }) => detail === "the list did not open")) {
        return out;
    }
    // THE RING OF A LONE KEY (strayKeyFocus.ts; owner, 2026-12-12, "Why is a wireframe appearing around different components?"): the list closed by a press
    // outside it, the arrow pressed with the pointer, then Shift (the screenshot keys) and Print Screen: the arrow keeps the focus, with no ring.
    const size = page.viewportSize();
    for (const key of ["Shift", "PrintScreen"]) {
        await page.mouse.click(4, size.height - 4);
        await page.waitForTimeout(200);
        const arrowNow = page.locator(".card-title-block button.label-arrow[aria-controls]").first();
        await arrowNow.click();
        await page.waitForTimeout(200);
        await page.keyboard.press(key);
        await page.waitForTimeout(100);
        const ring = await page.evaluate(() => {
            const active = document.activeElement;
            return active?.matches(".label-arrow") ? (active.matches(":focus-visible") ? getComputedStyle(active).outlineStyle + " " + getComputedStyle(active).outlineWidth : "") : "the arrow lost the focus";
        });
        if (ring) {
            out.push({ page: where, rule: STRAY_KEY_RING, detail: key + ": " + ring });
        }
    }
    return out;
}

/**
 * THE PATH OF EVERY DIALOG OPENED IN A DIALOG (owner, 2026-12-11: "The Back arrow should appear only at the 1st dialogue card ... Hovering on another, would
 * make that one fully visible"; Design 2 s8, "The dialog header"): in the dialog the walk opened, each tile that opens a view or a dialog of its own (not a card) is
 * opened in turn: what opens shows the path to it ("SALES FORECAST / HOMEWARE COLLECTION"), no Back stands anywhere (only the first level has one), each earlier
 * part of the path shows whole under the pointer, and its first part goes back to the dialog as the walk opened it.
 */
export const PATH_BACK = "only a dialog's first level has a Back";
export const PATH_NESTED = "a dialog opened in a dialog shows the path to it";
export const PATH_HOVER = "an earlier part of a dialog's path shows whole under the pointer";

export async function dialogPaths(page, ctx) {
    const out = [];
    const state = () => page.evaluate(() => {
        const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
        const overlays = [...document.querySelectorAll(".section-tile-overlay")];
        const top = overlays[overlays.length - 1];
        const floating = !!document.querySelector(".floating-card-host, .floating-overlay");
        if (!top) {
            return { overlays: 0, floating, parts: [], backs: 0, deep: false };
        }
        const heading = top.querySelector(".dialog-heading");
        const parts = heading ? [...heading.querySelectorAll(".dialog-heading-part")].map(part => ({ kind: (part.className.match(/dialog-heading-part-(lead|title|view)/) ?? [])[1] ?? "", name: (part.textContent ?? "").replace("/", "").trim() })) : [];
        // (The top dialog's Backs, and a foot Back left showing under it by a dialog it covers -- "BACK" stood as a band under Social Media.)
        const backs = [...top.querySelectorAll(".dialog-title-back, .page-top-back, .section-tile-back"), ...document.querySelectorAll(".carousel-rail-back"), ...overlays.slice(0, -1).flatMap(layer => [...layer.querySelectorAll(".section-tile-back")])].filter(shown).length;
        // (Deeper than the first level: the header holds a way back -- a view opened in the dialog, or a dialog opened in another.)
        const deep = !!top.querySelector(".section-tile-dialog .dialog-heading-crumb");
        return { overlays: overlays.length, floating, parts, backs, deep };
    });
    const first = await state();
    if (!first.overlays || first.floating || first.deep) {
        return out;
    }
    if (first.backs === 0) {
        out.push({ rule: PATH_BACK, where: ctx.where, detail: "the first level shows no Back" });
    }
    const count = await page.evaluate(() => {
        const top = [...document.querySelectorAll(".section-tile-overlay")].pop();
        return top ? [...top.querySelectorAll(".section-tile-dialog .section-tile:not(.card-tile)")].filter(tile => tile.getClientRects().length).length : 0;
    });
    for (let at = 0; at < count; at++) {
        await page.evaluate(index => {
            const top = [...document.querySelectorAll(".section-tile-overlay")].pop();
            const tile = top && [...top.querySelectorAll(".section-tile-dialog .section-tile:not(.card-tile)")].filter(node => node.getClientRects().length)[index];
            tile?.scrollIntoView({ block: "center" });
            tile?.click();
        }, at);
        await page.waitForTimeout(800);
        const now = await state();
        if (now.floating) {
            // (A tile that floats a card: a press outside the card closes it, back to the dialog -- the floated card has no Back of its own.)
            const size = page.viewportSize();
            await page.mouse.click(4, size.height - 4);
            await page.waitForTimeout(500);
            if ((await state()).floating) {
                break;
            }
            continue;
        }
        const nested = now.overlays > first.overlays;
        // (A dialog whose head is a card's head -- a Strategy Theme's (data-title-back) -- writes no path and keeps its Back: Design 2, "The Back only at the first level".)
        if (nested && await page.evaluate(() => !![...document.querySelectorAll(".section-tile-overlay")].pop()?.querySelector("[data-title-back]"))) {
            await page.evaluate(() => [...document.querySelectorAll(".section-tile-overlay")].pop()?.querySelector(".dialog-title-back")?.click());
            await page.waitForTimeout(600);
            if ((await state()).overlays !== first.overlays) {
                break;
            }
            continue;
        }
        if (!nested && !now.deep) {
            continue;
        }
        const where = ctx.where + " › " + now.parts.map(part => part.name).join(" / ").slice(0, 80);
        if (nested && !now.parts.some(part => part.kind === "lead")) {
            out.push({ rule: PATH_NESTED, where, detail: "it shows its own name alone" });
        }
        if (now.backs > 0) {
            out.push({ rule: PATH_BACK, where, detail: now.backs + " Back shown below the first level" });
        }
        // (Each earlier part under the pointer: whole.)
        const earlier = await page.evaluate(() => {
            const top = [...document.querySelectorAll(".section-tile-overlay")].pop();
            return [...top.querySelectorAll(".dialog-heading-part > .dialog-heading-crumb")].map(link => { const box = link.getBoundingClientRect(); return { x: box.left + Math.min(box.width / 2, 8), y: box.top + box.height / 2 }; });
        });
        for (const [index, point] of earlier.entries()) {
            await page.mouse.move(point.x, point.y);
            await page.waitForTimeout(150);
            const cut = await page.evaluate(position => {
                const top = [...document.querySelectorAll(".section-tile-overlay")].pop();
                const link = [...top.querySelectorAll(".dialog-heading-part > .dialog-heading-crumb")][position];
                return link && link.matches(":hover") && link.scrollWidth > link.clientWidth + 1 ? (link.textContent ?? "").trim().slice(0, 24) : null;
            }, index);
            if (cut) {
                out.push({ rule: PATH_HOVER, where, detail: "\"" + cut + "\" stays cut under the pointer" });
            }
        }
        await page.mouse.move(1, 1);
        // (Its first part goes back to the dialog the walk opened.)
        await page.evaluate(() => [...document.querySelectorAll(".section-tile-overlay")].pop()?.querySelector(".dialog-heading-part .dialog-heading-crumb")?.click());
        await page.waitForTimeout(600);
        const after = await state();
        if (after.overlays !== first.overlays || after.deep) {
            out.push({ rule: PATH_BACK, where, detail: "the path's first part did not go back to the first level" });
            break;
        }
    }
    return out;
}

/** EVERY PARTNER'S AND SUPPLIER'S CARD (owner, 2026-12-12: "same fields should have the same layout", a supplier's Group under its label in one card and beside
 *  it in the next; and "the alignment regarding the cells and their labels", its Service charge): the walk opens dialogs, not their floated cards, so this
 *  place opens every card listed in each Partners & Suppliers tile and requires each field one layout in all of them (field-one-layout), and every tick row's
 *  tick on its cell's centre line (tick-row-first-line). */
export const FIELD_ONE_LAYOUT = "a field keeps one layout in every card of its kind";
export const TICK_ROW_FIRST_LINE = "a tick and its words' first line stand on their cell's centre line";

async function partnerCards(ctx, look, kind = "Partners & Suppliers") {
    const where = "Business System › Infrastructure & Capability › " + kind;
    const page = await ctx.freshPage();
    const found = [];
    try {
        await seedExample(page, ctx.base, ctx.example);
        if (!(await openPage(page, ctx.base, "Business System", "Infrastructure & Capability"))) {
            return [{ page: where, rule: FIELD_ONE_LAYOUT, detail: "the page did not open" }];
        }
        await page.waitForTimeout(600);
        const tileList = "[...document.querySelectorAll('.section-tile')].filter(tile => !tile.closest('.section-tile-overlay') && (tile.getAttribute('aria-label') ?? '').startsWith(" + JSON.stringify(kind) + "))";
        // (Each card from its tile afresh: closing a floated card can close its dialog too.)
        const openTile = async (at) => {
            for (let tries = 0; tries < 4 && await page.locator(".section-tile-overlay, .floating-card-host").count(); tries++) {
                await page.keyboard.press("Escape");
                await page.waitForTimeout(400);
            }
            await page.evaluate(`${tileList}[${at}]?.click()`);
            await page.waitForTimeout(1200);
            return page.evaluate(() => [...document.querySelectorAll(".section-tile-overlay .section-tile-link")].filter(link => link.getClientRects().length).map(link => link.textContent.trim()));
        };
        const tiles = await page.evaluate(`${tileList}.length`);
        for (let at = 0; at < tiles; at++) {
            const names = await openTile(at);
            if (process.env.CHECK_VERBOSE) console.error("partner cards", tiles, at, names.join(", "));
            for (const [index, name] of names.entries()) {
                if (index > 0) {
                    await openTile(at);
                }
                await page.evaluate(i => [...document.querySelectorAll(".section-tile-overlay .section-tile-link")].filter(link => link.getClientRects().length)[i]?.click(), index);
                await page.waitForTimeout(800);
                found.push(...(await look(page, where + " › " + name)));
            }
        }
    } finally {
        await page.context().close();
    }
    return found;
}

export async function fieldOneLayout(_page, ctx) {
    const seen = new Map();
    await partnerCards(ctx, async (page, where) => {
        const rows = await page.evaluate(measureSideRowLayouts);
        if (process.env.CHECK_VERBOSE) console.error(where, JSON.stringify(rows));
        for (const row of rows) {
            const entry = seen.get(row.label) ?? new Map();
            entry.set(where, row.under ? "under its label" : "beside its label");
            seen.set(row.label, entry);
        }
        return [];
    });
    return [...seen].filter(([, looks]) => new Set(looks.values()).size > 1).map(([label, looks]) => ({ page: "Business System › Infrastructure & Capability › Partners & Suppliers", rule: FIELD_ONE_LAYOUT,
        detail: label + ": " + [...looks].map(([where, look]) => where.split(" › ").pop() + " " + look).join("; ") }));
}

export async function tickRowFirstLine(_page, ctx) {
    const look = async (page, where) => (await page.evaluate(measureTickRowFirstLine)).map(found => ({ page: where, ...found }));
    // (An activity's Resources row too: its head as tall as its dropdown put the words 5px low; owner, 2026-12-12, "Why the alignment is broken?".)
    return [...await partnerCards(ctx, look), ...await partnerCards(ctx, look, "Activities")];
}

export const UNIT_IN_LABEL = "a figure's unit stands in its label";

/** Every Partner's and Supplier's card, of Infrastructure and of the Offerings: each figure's unit in its label, none inside or after a cell (measureUnitInLabel). */
export async function unitInLabel(_page, ctx) {
    return partnerCards(ctx, async (page, where) => (await page.evaluate(measureUnitInLabel)).map(found => ({ page: where, ...found })));
}

export const CODE_CELL_ONE_LINE = "a code cell keeps one line";

/** The Legal Entity's numbers (registration, tax, VAT, additional numbers) keep one line: Identity System › Registrations & Compliance, its first card
 *  opened on a fresh page (a registry's or tax number's card: its Number box; owner, 2026-12-12: "keep it in a single line"; one run of cards since 2026-12-28). */
export async function codeCellOneLine(_page, ctx) {
    const where = "Identity System › Registrations & Compliance › Card 1";
    const page = await ctx.freshPage();
    try {
        await seedExample(page, ctx.base, ctx.example);
        if (!(await openPage(page, ctx.base, "Identity System", "Identity System"))) {
            return [{ page: where, rule: CODE_CELL_ONE_LINE, detail: "the page did not open" }];
        }
        await page.waitForTimeout(600);
        await page.evaluate(() => {
            const tile = [...document.querySelectorAll(".section-tile")].find(node => node.getClientRects().length && (node.getAttribute("aria-label") ?? "").split(",")[0].trim() === "Registrations & Compliance");
            tile?.scrollIntoView({ block: "center" });
            tile?.click();
        });
        await page.waitForTimeout(1100);
        await page.evaluate(() => {
            const layer = [...document.querySelectorAll(".section-tile-overlay")].pop() ?? document;
            const box = [...layer.querySelectorAll("button")].find(node => node.getClientRects().length && /^Card 1:/.test(node.getAttribute("aria-label") ?? ""));
            box?.scrollIntoView({ block: "center" });
            box?.click();
        });
        await page.waitForTimeout(1100);
        const found = await page.evaluate(measureCodeCellOneLine);
        const seen = await page.locator(".card-name-one-line").count();
        return seen ? found.map(finding => ({ page: where, ...finding })) : [{ page: where, rule: CODE_CELL_ONE_LINE, detail: "no number box found" }];
    } finally {
        await page.context().close();
    }
}

export const NUMBER_GAP_TWO_FIGURES = "a number of two figures stands 12px before what it numbers";

/** A CARD NUMBERED 10 OR MORE KEEPS THE 12px GAP BEFORE ITS NAME (owner, 2026-12-29: "10.Annual accounts" stood 5px apart; Design 2 s2, `--list-number-gap`):
 *  the walk opens a dialog's first card only, so a two-figure number was never measured. This opens Identity System › Registrations & Compliance › Card 10
 *  (the example given cards of its own up to ten) and measures its head (measureNumberGap). */
export async function numberGapTwoFigures(_page, ctx) {
    const where = "Identity System › Registrations & Compliance › Card 10";
    const page = await ctx.freshPage();
    try {
        // (The example is given cards of the founder's own up to ten, so a tenth card is there whatever the example holds.)
        const example = JSON.parse(ctx.example);
        const holder = (node) => {
            if (!node || typeof node !== "object") return null;
            if (Array.isArray(node.requirements) && Array.isArray(node.expenses)) return node;
            for (const value of Object.values(node)) { const found = holder(value); if (found) return found; }
            return null;
        };
        const entity = holder(example);
        if (!entity) return [{ page: where, rule: NUMBER_GAP_TWO_FIGURES, detail: "the example has no Legal Entity" }];
        for (let at = entity.requirements.length; at < 10; at++) {
            entity.requirements.push({ id: "walk-card-" + at, type: "duty", name: "Walk card " + (at + 1), reference: "", notes: "" });
        }
        await seedExample(page, ctx.base, JSON.stringify(example));
        if (!(await openPage(page, ctx.base, "Identity System", "Identity System"))) {
            return [{ page: where, rule: NUMBER_GAP_TWO_FIGURES, detail: "the page did not open" }];
        }
        await page.waitForTimeout(600);
        await page.evaluate(() => {
            const tile = [...document.querySelectorAll(".section-tile")].find(node => node.getClientRects().length && (node.getAttribute("aria-label") ?? "").split(",")[0].trim() === "Registrations & Compliance");
            tile?.scrollIntoView({ block: "center" });
            tile?.click();
        });
        await page.waitForTimeout(1100);
        const opened = await page.evaluate(() => {
            const layer = [...document.querySelectorAll(".section-tile-overlay")].pop() ?? document;
            const box = [...layer.querySelectorAll("button")].find(node => node.getClientRects().length && /^Card 10:/.test(node.getAttribute("aria-label") ?? ""));
            box?.scrollIntoView({ block: "center" });
            box?.click();
            return !!box;
        });
        if (!opened) return [{ page: where, rule: NUMBER_GAP_TWO_FIGURES, detail: "no tenth card found" }];
        await page.waitForTimeout(1100);
        return (await page.evaluate(measureNumberGap)).map(found => ({ page: where, ...found, rule: NUMBER_GAP_TWO_FIGURES }));
    } finally {
        await page.context().close();
    }
}

/**
 * EVERY FUNDING SOURCE'S SCHEDULE AS THE PAYMENT PLAN, WHATEVER ITS KIND (owner, 2026-12-12: "On funding why the one time has different lay out?"; Design 2 s11,
 * "The payment plan"): the walk opens a dialog's first card only -- the example's first Funding Source is Milestones -- so a One-time schedule, whose
 * Expected beside it took the general "labels above among labels above" rule and put the dropdown under its label, was never measured. In the Funding
 * dialog this opens each Funding Source's floated card in turn and measures its schedule (measurePlanSameAsPaymentPlan), naming the card.
 */
export const FUNDING_EVERY_KIND = "every Funding Source's schedule, of any kind, is drawn as the Payment Plan";
export async function fundingSchedules(page) {
    const sources = () => page.evaluate(() => {
        const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
        return layer ? [...layer.querySelectorAll(".section-tile")].filter(t => t.getClientRects().length && /^Funding Source \d/.test(t.getAttribute("aria-label") ?? "")).length : 0;
    });
    const out = [];
    const count = await sources();
    for (let at = 0; at < count; at++) {
        const name = await page.evaluate(index => {
            // (Every Funding Source tile of the page's dialogs: an open floated card is itself a layer, and the dialog's tiles beside it stay pressable.)
            const node = [...document.querySelectorAll(".section-tile-overlay .section-tile")].filter(t => t.getClientRects().length && /^Funding Source \d/.test(t.getAttribute("aria-label") ?? ""))[index];
            node?.scrollIntoView({ block: "center" });
            node?.click();
            return (node?.getAttribute("aria-label") ?? "").split(",")[0];
        }, at);
        await page.waitForTimeout(1000);
        const found = await page.evaluate(() => {
            const type = document.querySelector(".floating-card-body .business-capability-plan-type");
            type?.scrollIntoView({ block: "center" });
            return type ? null : [];
        });
        if (!found) {
            await page.waitForTimeout(200);
            for (const finding of await page.evaluate(measurePlanSameAsPaymentPlan)) {
                out.push({ rule: FUNDING_EVERY_KIND, detail: name + ": " + finding.detail });
            }
        }
    }
    return out.slice(0, 3);
}

/** THE NOTES' HEAD IS EVERY TOP BAND'S HEIGHT ON A PHONE (owner, 2026-12-13 08:38 UTC+2: "Why bands have different high?"): the Notes opened from the Menu,
 *  its head measured as a page's and a layer's (measurePhoneTopBand; the Calendar's head: `phone-calendar`). */
export async function phoneNotesHead(page, ctx) {
    await page.goto(ctx.base + "/assistant");
    await page.waitForTimeout(900);
    const opened = await page.getByRole("button", { name: /Menu/i }).first().click({ timeout: 3000 })
        .then(() => page.waitForTimeout(300))
        .then(() => page.getByRole("menuitem", { name: /^Notes/ }).first().click({ timeout: 3000 }))
        .then(() => page.waitForTimeout(700))
        .then(() => true, () => false);
    if (!opened) {
        return [{ page: "System Selection › Notes", rule: "every top title band on a phone is one height", detail: "no Notes in the Menu" }];
    }
    const found = await page.evaluate(measurePhoneTopBand);
    await page.keyboard.press("Escape").catch(() => {});
    return found.map(item => ({ page: "System Selection › Notes", ...item }));
}

/**
 * On an upright phone every value of Settings starts on the one control column: a figure's box, a list, a written value (owner, 2026-12-13: "fix the
 * columns layout and cells alignment"; 2026-12-02: "Why 2 columns?"). A name cell or a note that runs the block's width is not a value of a row.
 */
export async function settingsValuesOneColumn(page, ctx) {
    await page.goto(ctx.base + "/settings");
    await page.waitForTimeout(900);
    const found = await page.evaluate(() => {
        const RULE = "every value of Settings starts on the one control column";
        const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
        const page = document.querySelector(".settings-page");
        if (!page) return [{ rule: RULE, detail: "no Settings page" }];
        const width = page.getBoundingClientRect().width;
        const values = [...page.querySelectorAll("input.number-cell, .option-picker-trigger, .option-picker > button")].filter(shown)
            .filter(node => node.getBoundingClientRect().width < width * 0.7);
        const lefts = values.map(node => Math.round(node.getBoundingClientRect().left));
        const column = lefts.sort((one, other) => lefts.filter(x => x === other).length - lefts.filter(x => x === one).length)[0];
        return values.filter(node => Math.abs(node.getBoundingClientRect().left - column) > 1)
            .map(node => ({ rule: RULE, detail: (node.getAttribute("aria-label") ?? node.textContent ?? "a value").trim().slice(0, 30) + " starts at " + Math.round(node.getBoundingClientRect().left) + "px, the column at " + column + "px" }));
    });
    return found.map(item => ({ page: "Settings", ...item }));
}

const STAGE_OFFERINGS = "a journey stage's subchannel has its Offerings beside its name, \"All Offerings\" when every one is ticked";

/** A journey stage's table on an upright phone (owner, 2026-12-13, Discover: "Place them next to the subchannels"; "why at the zoom, are all the offerings
 *  idividually, and not just All?"): Channels & Journey by Journey, its first stage; each subchannel's Offerings start on its name's line, after it. */
export async function stageOfferingsBeside(page, ctx) {
    const where = "Business System › Channels & Journey › Journey";
    if (!(await openPage(page, ctx.base, "Business System", "Foundation & Engagement"))) {
        return [{ page: where, rule: STAGE_OFFERINGS, detail: "the page did not open" }];
    }
    await page.waitForTimeout(600);
    const found = await page.evaluate(async rule => {
        const wait = ms => new Promise(done => setTimeout(done, ms));
        const tile = [...document.querySelectorAll("button.section-tile")].find(node => /^Channels & Journey/.test(node.getAttribute("aria-label") ?? ""));
        if (!tile) return [{ rule, detail: "no Channels & Journey tile" }];
        tile.click();
        await wait(900);
        const radio = [...document.querySelectorAll(".section-tile-overlay label, .section-tile-overlay input")].find(node => /journey/i.test(node.textContent || node.value || ""));
        radio?.click();
        await wait(900);
        const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
        [...layer.querySelectorAll("button.section-tile")].find(node => node.getClientRects().length)?.click();
        await wait(1200);
        const out = [];
        const rows = [...document.querySelectorAll("table.capability-overview-table[data-record] tbody tr")].filter(row => row.getClientRects().length);
        if (!rows.length) return [{ rule, detail: "no stage table" }];
        for (const row of rows) {
            const name = row.querySelector(".capability-overview-name");
            const offerings = row.querySelector("td[data-col=\"offerings\"]");
            if (!name || !offerings) continue;
            // (The name's words, not its press area: a link's box reaches past its words, evenly, by its padding.)
            const box = name.getBoundingClientRect(), pad = parseFloat(getComputedStyle(name).paddingTop) || 0;
            const n = { top: box.top + pad, left: box.left }, o = offerings.getBoundingClientRect();
            if (Math.abs(o.top - n.top) > 4 || o.left < n.left + 1) out.push({ rule, detail: (name.textContent ?? "").trim().slice(0, 24) + ": its Offerings stand at " + Math.round(o.left) + ", " + Math.round(o.top) + ", not beside its name" });
        }
        return out;
    }, STAGE_OFFERINGS);
    return found.map(item => ({ page: where, ...item }));
}

const JOURNEY_COLUMNS = "a journey stage's table: its name columns as wide as their longest word, the Actions the rest";

/** A journey stage's table no wider than its words (owner, 2026-12-15, "Check the columns' width in the Journey table, and adjust it so could shorten the
 *  tables"): Channels & Journey by Journey, its first stage, measured by measureJourneyTableColumns. */
export async function journeyTableColumns(page, ctx) {
    const where = "Business System › Channels & Journey › Journey";
    if (!(await openPage(page, ctx.base, "Business System", "Foundation & Engagement"))) {
        return [{ page: where, rule: JOURNEY_COLUMNS, detail: "the page did not open" }];
    }
    await page.waitForTimeout(600);
    const opened = await page.evaluate(async () => {
        const wait = ms => new Promise(done => setTimeout(done, ms));
        const tile = [...document.querySelectorAll("button.section-tile")].find(node => /^Channels & Journey/.test(node.getAttribute("aria-label") ?? ""));
        if (!tile) return false;
        tile.click();
        await wait(900);
        [...document.querySelectorAll(".section-tile-overlay label, .section-tile-overlay input")].find(node => /journey/i.test(node.textContent || node.value || ""))?.click();
        await wait(900);
        const layer = [...document.querySelectorAll(".section-tile-overlay")].pop();
        [...layer.querySelectorAll("button.section-tile")].find(node => node.getClientRects().length)?.click();
        await wait(1200);
        return document.querySelectorAll("table.capability-overview-table[data-record]").length > 0;
    });
    if (!opened) {
        return [{ page: where, rule: JOURNEY_COLUMNS, detail: "no stage table" }];
    }
    const found = await page.evaluate(measureJourneyTableColumns);
    return found.map(item => ({ page: where, ...item }));
}

const PLANNER_ROWS = "a Taskbook planner row's cells, its + and its x stand inside the person's ground, the ground inside the Plan";

/**
 * The Taskbook Plan's rows (Layout rules s4, "Milestones": a planner row; the organisation planner, 2026-12-19): the first routine section and its first activity
 * opened, every cell, "+" and x of each person's rows stands inside that person's colour ground, and the ground inside the Plan, at every size (an upright phone's cells take the row under
 * its When).
 */
export async function taskbookPlannerRows(page, ctx) {
    const where = "Workbook › Taskbook › Plan";
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        const state = { usr: { tab: "taskbook" }, key: "layout" };
        window.history.pushState(state, "", "/workbook");
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
    });
    await page.waitForTimeout(1200);
    // (The first section the example holds, Daily to Annually (an empty one is hidden: Quillfield has no Weekly), and its first activity.)
    let opened = false;
    for (const name of ["Daily", "Weekly", "Monthly", "Quarterly", "Annually"]) {
        const head = page.getByRole("button", { name: "Maximise " + name, exact: true });
        if (!(await head.count())) continue;
        opened = await head.first().click({ timeout: 3000 })
            .then(() => page.locator(".taskbook-planner .taskbook-activity-row").first().click({ timeout: 3000 }))
            .then(() => page.waitForTimeout(500))
            .then(() => true, () => false);
        break;
    }
    if (!opened) {
        return [{ page: where, rule: PLANNER_ROWS, detail: "no routine activity to open" }];
    }
    const found = await page.evaluate(rule => {
        const out = [];
        const card = document.querySelector(".taskbook-planner")?.getBoundingClientRect();
        for (const ground of document.querySelectorAll(".taskbook-planner .taskbook-person-rows")) {
            const box = ground.getBoundingClientRect();
            // (The ground itself stays inside the Plan's card and the screen: a row too wide for it widens the ground, not only its cells.)
            const edge = Math.min(card?.right ?? Infinity, document.documentElement.clientWidth);
            if (box.right > edge + 1) {
                out.push({ rule, detail: "a person's ground ends at " + Math.round(box.right) + ", past the Plan's edge " + Math.round(edge) });
            }
            for (const part of ground.querySelectorAll("input, button, select, [role='combobox']")) {
                const rect = part.getBoundingClientRect();
                if (!rect.width || !part.getClientRects().length) continue;
                if (rect.left < box.left - 1 || rect.right > box.right + 1) {
                    out.push({ rule, detail: (part.getAttribute("aria-label") || part.textContent.trim() || part.tagName) + ": " + Math.round(rect.left) + " to " + Math.round(rect.right) + ", the ground " + Math.round(box.left) + " to " + Math.round(box.right) });
                }
            }
        }
        return out.slice(0, 6);
    }, PLANNER_ROWS);
    return found.map(item => ({ page: where, ...item }));
}

const TIME_GRID = "a Taskbook time grid: its side the XS step, its days sharing the card (no sideways scroll), its hours at a size of the Size picker (Fit: the box it is seen in), each block inside its day, no block's words clipped, its legend inside the card, one day on a phone";

/**
 * The Taskbook Plan's time grid (Layout rules s4, "The time grid"; the organisation planner, section 8, 2026-12-19): the first section the example holds opened,
 * its grid's side is the XS step (80px), its days share the card's width (nothing to scroll sideways), its hours fit the box it scrolls in (owner, 2026-12-20:
 * "the time grid should fit properly in the screen, without the need of scrolling it"), every block inside its day, no block's words clipped (its initials and Hrs
 * wrap or are left out, its name keeps its ellipsis; 2026-12-28, "MC 04:30 H" cut where two people's lanes stand side by side), and a phone shows one day at a time.
 * Weekly is opened first where the example has it: its seven days are the narrowest lanes.
 */
export async function taskbookTimeGrid(page, ctx) {
    const where = "Workbook › Taskbook › Plan › grid";
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        const state = { usr: { tab: "taskbook" }, key: "layout" };
        window.history.pushState(state, "", "/workbook");
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
    });
    await page.waitForTimeout(1200);
    let opened = false;
    for (const name of ["Weekly", "Daily", "Monthly", "Quarterly", "Annually"]) {
        const head = page.getByRole("button", { name: "Maximise " + name, exact: true });
        if (!(await head.count())) continue;
        opened = await head.first().click({ timeout: 3000 }).then(() => page.waitForTimeout(500)).then(() => true, () => false);
        break;
    }
    if (!opened || !(await page.locator(".taskbook-planner .time-grid-day").count())) {
        return [{ page: where, rule: TIME_GRID, detail: "no section grid with a day to measure" }];
    }
    const found = await page.evaluate(rule => {
        const out = [];
        // (A phone, upright or sideways: the query TimeGrid reads, usePhoneLayer.)
        const phone = window.matchMedia("(max-width: 600px) and (orientation: portrait), (orientation: landscape) and (max-height: 479px)").matches;
        const card = document.querySelector(".taskbook-planner")?.getBoundingClientRect();
        const grid = document.querySelector(".taskbook-planner .time-grid");
        const scroller = grid?.querySelector(".time-grid-scroll")?.getBoundingClientRect();
        const edge = Math.min(card?.right ?? Infinity, document.documentElement.clientWidth);
        if (scroller && scroller.right > edge + 1) {
            out.push({ rule, detail: "the grid ends at " + Math.round(scroller.right) + ", past the Plan's edge " + Math.round(edge) });
        }
        const xs = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--control-xs")) || 80;
        const holder = grid?.querySelector(".time-grid-scroll");
        if (holder && holder.scrollWidth > holder.clientWidth + 1) {
            out.push({ rule, detail: "the grid scrolls sideways: " + holder.scrollWidth + "px in " + holder.clientWidth + "px" });
        }
        // (Its hours fit the box it scrolls in, or the window under the header: the grid is seen whole.)
        const table = grid?.querySelector(".time-grid-table");
        let box = table?.parentElement;
        while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
        const header = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--app-header-height")) || 0;
        const seen = Math.min(box && box !== document.documentElement && box !== document.body ? box.clientHeight : innerHeight, innerHeight - header);
        const hourHeight = Number.parseFloat(table ? getComputedStyle(table).getPropertyValue("--time-grid-hour") : "") || 0;
        const tall = table?.getBoundingClientRect().height ?? 0;
        // (Small, Medium and Large are steps of their own (36, 48, 64px an hour) that may run past the window; anything else is Fit, which must be seen whole.)
        if (table && tall > seen + 1 && ![36, 48, 64].includes(hourHeight)) {
            out.push({ rule, detail: "the grid is " + Math.round(tall) + "px high, past the " + Math.round(seen) + "px it is seen in" });
        }
        const side = grid?.querySelector(".time-grid-side:not(.time-grid-strip-side)")?.getBoundingClientRect();
        if (side && Math.abs(side.width - xs) > 1) {
            out.push({ rule, detail: "the hours' side is " + Math.round(side.width) + "px, not the XS step " + xs });
        }
        const legend = grid?.querySelector(".time-grid-legend")?.getBoundingClientRect();
        if (!legend) {
            out.push({ rule, detail: "the grid has no legend" });
        } else if (legend.right > edge + 1) {
            out.push({ rule, detail: "the legend ends at " + Math.round(legend.right) + ", past the Plan's edge " + Math.round(edge) });
        }
        const days = [...(grid?.querySelectorAll(".time-grid-day") ?? [])];
        if (phone && days.length !== 1) {
            out.push({ rule, detail: "a phone shows " + days.length + " days, not one" });
        }
        for (const day of days) {
            const own = day.getBoundingClientRect();
            for (const block of day.querySelectorAll(".time-grid-block")) {
                const rect = block.getBoundingClientRect();
                if (rect.left < own.left - 1 || rect.right > own.right + 1) {
                    out.push({ rule, detail: (block.getAttribute("aria-label") || "a block") + ": " + Math.round(rect.left) + " to " + Math.round(rect.right) + ", its day " + Math.round(own.left) + " to " + Math.round(own.right) });
                }
                // (Its shown words: the initials and Hrs never wider than the block nor past its foot; the name, cut by its ellipsis, never past its foot.)
                const inner = rect.top + block.clientTop + block.clientHeight;
                for (const line of block.querySelectorAll(".time-grid-block-name, .time-grid-block-meta")) {
                    if (getComputedStyle(line).display === "none") continue;
                    const box = line.getBoundingClientRect();
                    const wide = line.classList.contains("time-grid-block-meta") && line.scrollWidth > line.clientWidth + 1;
                    if (wide || box.bottom > inner + 1) {
                        out.push({ rule, detail: (block.getAttribute("aria-label") || "a block") + ": \"" + line.textContent + "\" is clipped (" + (wide ? line.scrollWidth + "px in " + line.clientWidth + "px" : "ends " + Math.round(box.bottom - inner) + "px past the block") + ")" });
                    }
                }
            }
        }
        return out.slice(0, 6);
    }, TIME_GRID);
    return found.map(item => ({ page: where, ...item }));
}

const LEAVE_ROWS = "a Taskbook Leave row's number, period, days and x, and the waiting calendar under the last row, stand inside the person's ground, the ground inside the Plan";

/**
 * The Taskbook Plan's Leave (Layout rules s4, "Leave rows"; owner, 2026-12-20 18:02 UTC+2: "All the holiday leaves should be numbered under the same category ...
 * Place a + and x buttons next to the relative rows"): the Leave group opened, every cell, "+" and x of each person's leave rows stands inside that person's ground,
 * and the ground inside the Plan, at every size.
 */
export async function taskbookLeaveRows(page, ctx) {
    const where = "Workbook › Taskbook › Plan › Leave";
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        const state = { usr: { tab: "taskbook" }, key: "layout" };
        window.history.pushState(state, "", "/workbook");
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
    });
    await page.waitForTimeout(1200);
    const head = page.getByRole("button", { name: "Maximise Leave", exact: true });
    const opened = await head.count() && await head.first().click({ timeout: 3000 }).then(() => page.waitForTimeout(500)).then(() => true, () => false);
    if (!opened || !(await page.locator(".taskbook-planner .taskbook-leave-row").count())) {
        return [{ page: where, rule: LEAVE_ROWS, detail: "no leave row to measure" }];
    }
    const found = await page.evaluate(rule => {
        const out = [];
        const card = document.querySelector(".taskbook-planner")?.getBoundingClientRect();
        const edge = Math.min(card?.right ?? Infinity, document.documentElement.clientWidth);
        for (const ground of document.querySelectorAll(".taskbook-planner .taskbook-leave")) {
            const box = ground.getBoundingClientRect();
            if (box.right > edge + 1) {
                out.push({ rule, detail: "a person's leave ends at " + Math.round(box.right) + ", past the Plan's edge " + Math.round(edge) });
            }
            for (const part of ground.querySelectorAll(".taskbook-leave-row input, .taskbook-leave-row button, .taskbook-leave-days, .period-cell-words, .taskbook-leave-row .business-capability-plan-order")) {
                const rect = part.getBoundingClientRect();
                if (!rect.width || !part.getClientRects().length) continue;
                if (rect.left < box.left - 1 || rect.right > box.right + 1) {
                    out.push({ rule, detail: (part.getAttribute("aria-label") || part.textContent.trim() || part.tagName) + ": " + Math.round(rect.left) + " to " + Math.round(rect.right) + ", the ground " + Math.round(box.left) + " to " + Math.round(box.right) });
                }
            }
        }
        return out.slice(0, 6);
    }, LEAVE_ROWS);
    return found.map(item => ({ page: where, ...item }));
}

const YEAR_CALENDAR = "the Taskbook's Year: twelve months sharing the card (no sideways scroll), each day at least 24px wide";

/**
 * The Taskbook Overview's Year (Layout rules s4, "The year"; owner, 2026-12-20 18:02 UTC+2: "The overview should have the proper annual calendar"): its months
 * wrap inside the card (nothing scrolls sideways), and each day button is at least 24px wide (WCAG 2.2 target size, 2.5.8), at every size.
 */
export async function taskbookYear(page, ctx) {
    const where = "Workbook › Taskbook › Overview › Year";
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(900);
    await page.evaluate(() => {
        const state = { usr: { tab: "taskbook" }, key: "layout" };
        window.history.pushState(state, "", "/workbook");
        window.dispatchEvent(new PopStateEvent("popstate", { state }));
    });
    await page.waitForTimeout(1200);
    await page.getByRole("tab", { name: "Overview", exact: true }).first().click({ timeout: 3000 }).catch(() => undefined);
    await page.waitForTimeout(800);
    if (!(await page.locator(".taskbook-year-day").count())) {
        return [{ page: where, rule: YEAR_CALENDAR, detail: "no Year to measure" }];
    }
    const found = await page.evaluate(rule => {
        const out = [];
        const months = document.querySelector(".taskbook-year-months");
        const card = document.querySelector(".taskbook-year")?.getBoundingClientRect();
        if (months && months.scrollWidth > months.clientWidth + 1) {
            out.push({ rule, detail: "the months scroll sideways: " + months.scrollWidth + "px in " + months.clientWidth + "px" });
        }
        const edge = Math.min(card?.right ?? Infinity, document.documentElement.clientWidth);
        for (const month of document.querySelectorAll(".taskbook-year-month")) {
            const rect = month.getBoundingClientRect();
            if (rect.right > edge + 1) out.push({ rule, detail: month.getAttribute("aria-label") + " ends at " + Math.round(rect.right) + ", past the card's edge " + Math.round(edge) });
        }
        for (const day of document.querySelectorAll(".taskbook-year-day")) {
            const width = day.getBoundingClientRect().width;
            if (width && width < 24 - 0.5) { out.push({ rule, detail: (day.getAttribute("aria-label") || "a day") + " is " + width.toFixed(1) + "px wide, under 24" }); break; }
        }
        return out.slice(0, 6);
    }, YEAR_CALENDAR);
    return found.map(item => ({ page: where, ...item }));
}

/** NO COLOUR PAST A ROUND CORNER, OUTSIDE THE SYSTEM PAGES (owner, 2026-12-21, the Handbook's App Guide band: "Check for colour leaking"): the Landing, every
 *  page of the Handbook and of the Workbook, the Settings and the Capabilities page, each read by measureCornerLeak. */
export async function cornerLeakPlaces(page, ctx) {
    const found = [];
    const read = async where => (await page.evaluate(measureCornerLeak)).forEach(item => found.push({ page: where, ...item }));
    const bookPages = async where => {
        const dots = await page.locator(".workbook .bullet-rail-dot").count();
        if (!dots) {
            return read(where);
        }
        for (let at = 0; at < dots; at += 1) {
            await page.locator(".workbook .bullet-rail-dot").nth(at).click({ timeout: 3000 }).catch(() => {});
            await page.waitForTimeout(500);
            await read(where + " › " + at);
        }
    };
    await page.goto(ctx.base + "/");
    await page.waitForTimeout(1200);
    await read("Landing");
    if (await page.getByRole("button", { name: /^Handbook/ }).first().click({ timeout: 3000 }).then(() => true, () => false)) {
        await page.waitForTimeout(900);
        await bookPages("Handbook");
    }
    for (const [where, address] of [["Workbook", "/workbook"], ["Settings", "/settings"], ["Capabilities", "/assistant"]]) {
        await page.goto(ctx.base + address);
        await page.waitForTimeout(1200);
        await (where === "Workbook" ? bookPages(where) : read(where));
    }
    return found;
}

export const SOURCE_PLACES = "a Customer Source's places: rows 12px apart, one line between two places, side to side";

/** A Customer Source estimated by place (Design 2 s11, "Sales Forecast"; owner, 2026-12-28): on a page of its own seeded with the Lumen & Loom example, whose
 *  Handwoven Throws come by three places, its Visitors card opened from Sales Forecast and measured by measureSourcePlaces. */
export async function sourcePlaces(page, ctx) {
    const where = "Business System › Sales Forecast › Handwoven Throws › Visitors";
    if (ctx.freshPage) {
        page = await ctx.freshPage();
        await seedExample(page, ctx.base, readFileSync(new URL("../../../src/data/examples/lumen-and-loom-studio.json", import.meta.url), "utf8"));
    }
    if (!(await openPage(page, ctx.base, "Business System", "Foundation & Engagement"))) {
        return [{ page: where, rule: SOURCE_PLACES, detail: "the page did not open" }];
    }
    await page.waitForTimeout(600);
    const opened = await page.evaluate(async () => {
        const wait = ms => new Promise(done => setTimeout(done, ms));
        const press = start => [...document.querySelectorAll("button")].filter(node => node.getClientRects().length).find(node => (node.getAttribute("aria-label") ?? "").startsWith(start))?.click();
        press("Sales Forecast");
        await wait(900);
        press("1. Handwoven Throws");
        await wait(900);
        press("Customer Source 1");
        await wait(1200);
        return document.querySelectorAll(".business-demand-side > .business-demand-place").length > 1;
    });
    if (!opened) {
        return [{ page: where, rule: SOURCE_PLACES, detail: "no Customer Source by place" }];
    }
    const found = await page.evaluate(measureSourcePlaces);
    return found.map(item => ({ page: where, ...item }));
}
