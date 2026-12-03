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
     12. A list opened in place (a journey stage's channels) stays open while its layer scrolls; only a drop-down closes.
     11. A list's arrow on its words' centre line (2026-12-03: a journey stage's ▷ beside "Discover").
     10. Every section band one band: 48px tall, no line across it (2026-12-03: PROFILES, ADDITIONAL LEGAL REQUIREMENTS, PRINCIPLES, MANIFESTO).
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
        // (Words inside a box of their own -- a button, a chip, a figure's tile, anything drawn with an edge or a ground -- are read by that box: its edge is
        // what stands 12px in from the band's, not the words padded inside it.)
        let boxed = null;
        for (let up = node.parentElement; up && up !== layer && !up.matches(".legal-entity-org-section, .band-note, .business-engagement-section-head, .business-section-band"); up = up.parentElement) {
            const style = getComputedStyle(up);
            // (Not a band within the band: a box that does not run from side to side.)
            if (up.getBoundingClientRect().width < L.width - 8 && (parseFloat(style.borderTopWidth) > 0 && !transparent(style.borderTopColor) || !transparent(style.backgroundColor))) {
                boxed = up;
                break;
            }
        }
        if (boxed) {
            const box = boxed.getBoundingClientRect();
            contents.push({ top: box.top, bottom: box.bottom, left: box.left, node: boxed, what: node.textContent.trim().slice(0, 30) });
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
        // (The same reading over the foot as under the top: words in a line's height stand up to 8px further in than the line's edge, both ways.)
        if (foot < 8 || foot > 20 || Math.abs(foot - top) > 8) {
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
    // 4b. A table of bands (a Journey stage's) under the title band: its first tinted row starts on the title band's foot ("Why is there this gap?", 2026-12-02).
    if (head) {
        const foot = head.getBoundingClientRect().bottom;
        const row = [...layer.querySelectorAll("table > tbody > tr")].find(node => shown(node) && !transparent(getComputedStyle(node).backgroundColor) && node.getBoundingClientRect().width >= L.width - 8);
        const box = row && row.getBoundingClientRect();
        const loose = box && contents.some(item => item.top >= foot - 1 && item.bottom <= box.top + 1 && !head.contains(item.node));
        if (box && !loose && box.top - foot > 2 && box.top - foot < 40) {
            found.push({ rule: "the first section band starts on the title band's foot", detail: "table row: " + Math.round(box.top - foot) + "px under the title band" });
        }
    }
    // 4c. The Icon's Notes are their own band, the other tint from the Icon's ("Different colour tint", 2026-12-02).
    for (const aside of layer.querySelectorAll(".brand-asset-slot-icon > .brand-slot-aside")) {
        if (shown(aside) && getComputedStyle(aside).backgroundColor === getComputedStyle(aside.parentElement).backgroundColor || shown(aside) && transparent(getComputedStyle(aside).backgroundColor)) {
            found.push({ rule: "Notes is its own band, in the other tint", detail: "Icon & Logo: the Notes on the Icon's tint" });
        }
    }
    // 4d. An in-card rail as the page's rail at the foot: its arrows 12px in from the card's sides, its dots centred between them (2026-12-02).
    for (const nav of layer.querySelectorAll(".strategy-card-nav-lane > .strategy-card-nav")) {
        const arrows = [...nav.querySelectorAll(".page-arrow")].filter(shown).map(node => node.getBoundingClientRect());
        const card = nav.parentElement.parentElement.getBoundingClientRect();
        if (arrows.length !== 2 || !shown(nav)) {
            continue;
        }
        const [left, right] = arrows.sort((a, b) => a.left - b.left);
        const inLeft = Math.round(left.left - card.left), inRight = Math.round(card.right - right.right);
        if (inLeft < 10 || inLeft > 16 || inRight < 10 || inRight > 16) {
            found.push({ rule: "an in-card rail's arrows at the card's sides, 12px in", detail: (nav.parentElement.parentElement.className || "").split(" ")[0] + ": " + inLeft + "px / " + inRight + "px" });
        }
    }
    // 4e. A payment plan's rows between the labels' left edge and the dropdowns' right edge ("Fix the project options layout", 2026-12-02).
    for (const type of layer.querySelectorAll(".business-capability-plan-type")) {
        if (!shown(type)) {
            continue;
        }
        const edge = type.getBoundingClientRect();
        for (const row of [...layer.querySelectorAll(".business-capability-plan-row")].filter(shown)) {
            const boxes = [...row.querySelectorAll("input, button, .date-cell")].filter(shown).map(node => node.getBoundingClientRect());
            const left = Math.min(...boxes.map(box => box.left)), right = Math.max(...boxes.map(box => box.right));
            if (Math.abs(left - edge.left) > 1 || right > edge.right + 1) {
                found.push({ rule: "a payment plan's rows between the labels' and the dropdowns' edges", detail: Math.round(left - edge.left) + "px at the left, " + Math.round(right - edge.right) + "px past the right" });
            }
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

/** A card's name stands in the middle of its row (owner, 2026-12-03: "Why the names are not centered? I have asked it 5 times or more"): every numbered
    card's name row (fold-card-head) in the open layer, the room over its words the same as the room under them to the next band, within 2px. */
function measureNameRows() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const found = [];
    for (const head of layer.querySelectorAll(".fold-card-head")) {
        const next = head.nextElementSibling;
        if (!head.getClientRects().length || !next || !next.getClientRects().length) {
            continue;
        }
        const words = [...head.querySelectorAll("*")].filter(node => !node.children.length && node.textContent.trim() && node.getClientRects().length).map(node => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); }).filter(rect => rect.height > 0);
        if (!words.length) {
            continue;
        }
        const top = Math.min(...words.map(rect => rect.top));
        const bottom = Math.max(...words.map(rect => rect.bottom));
        const band = next.querySelector("[class*=band]") ?? next;
        const above = Math.round(top - head.getBoundingClientRect().top);
        const below = Math.round(band.getBoundingClientRect().top - bottom);
        if (Math.abs(above - below) > 2) {
            found.push({ rule: "a card's name stands in the middle of its row", detail: head.textContent.trim().slice(0, 30) + ": " + above + "px over, " + below + "px under" });
        }
    }
    return found.slice(0, 4);
}

/** The double line stands only before a Section's band, and two fields meet on one line (owner, 2026-12-03: "The double line is placed only above the
    section part."; SWOT: "Why this gap?"): in the open layer, every double rule is followed by a Section band (its own solid ground), and banded fields stacked
    one after another leave no strip between them. */
function measureDoubleLines() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const found = [];
    for (const rule of layer.querySelectorAll(".business-capability-card-rule-double")) {
        if (!rule.getClientRects().length || rule.getBoundingClientRect().height < 2) {
            continue;
        }
        const next = rule.nextElementSibling;
        const band = next && (next.matches(".legal-entity-org-section, .fold-group-head") ? next : next.querySelector(".legal-entity-org-section, .fold-group-head"));
        const ground = band ? getComputedStyle(band).backgroundColor : "";
        const solid = /^rgb\(/.test(ground) || /\/\s*1\)$/.test(ground);
        if (!solid) {
            const words = (band ?? next)?.textContent?.trim().slice(0, 30) ?? "?";
            found.push({ rule: "the double line stands only before a Section band", detail: "before " + words });
        }
    }
    for (const grid of layer.querySelectorAll(".legal-entity-grid + .legal-entity-grid")) {
        const above = grid.previousElementSibling;
        if (!grid.getClientRects().length || !above.getClientRects().length || !above.querySelector(".legal-entity-org-band")) {
            continue;
        }
        const gap = Math.round(grid.getBoundingClientRect().top - above.getBoundingClientRect().bottom);
        if (gap > 1) {
            found.push({ rule: "two fields meet on one line", detail: (grid.textContent ?? "").trim().slice(0, 30) + ": " + gap + "px strip" });
        }
    }
    return found.slice(0, 4);
}

/** Every Section band of a layer is one band (owner, 2026-12-01 21:51 UTC+2, round 24: "Check the differencies between the section bands (double line, gaps). All
    shoyld look the same!"; 2026-12-03 10:43, the Founders' PROFILES, the Registrations' ADDITIONAL LEGAL REQUIREMENTS, the Values' PRINCIPLES, the MANIFESTO): read
    as what the eye reads -- a block the layer's width on the band's ink with white words --, each is 48px tall, with or without its "i" (layout rules section 8,
    as Settings' bands, round 20), and no line runs across it (a question's underline stood inside the Profiles band). */
export function measureSectionBands() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const L = layer.getBoundingClientRect();
    const solid = colour => /^rgb\(/.test(colour) || /\/\s*1\)$/.test(colour);
    const light = colour => { const v = (colour.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); return v.length === 3 && (v[0] > 1 ? v : v.map(x => x * 255)).every(x => x > 225); };
    const found = [];
    const seen = new Set();
    for (const node of layer.querySelectorAll("div, header, section")) {
        const style = getComputedStyle(node);
        if (!solid(style.backgroundColor) || !node.getClientRects().length || node.closest(".section-tile, .tile-list, [data-top-title]")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        const words = [...node.querySelectorAll("*")].filter(child => child.textContent.trim() && child.getClientRects().length && !child.closest(".info-note, .sr-only, .visually-hidden") && [...child.childNodes].some(text => text.nodeType === 3 && text.textContent.trim())).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0];
        if (box.width < L.width - 8 || box.height > 90 || !words || !light(getComputedStyle(words).color) || [...seen].some(other => other.contains(node))) {
            continue;
        }
        seen.add(node);
        const name = (node.innerText || "").trim().split("\n")[0].slice(0, 36);
        if (globalThis.__bandSignatures) {
            const ws = getComputedStyle(words);
            const wr = words.getBoundingClientRect();
            const info = node.querySelector(".info-note-button");
            const prev = node.previousElementSibling ?? node.parentElement?.previousElementSibling;
            const rule = [node, prev].filter(Boolean).map(el => { const c = getComputedStyle(el); return c.borderTopStyle === "double" ? "double " + c.borderTopWidth + " " + c.borderTopColor : el.matches(".business-capability-card-rule-double") ? "rule-el " + Math.round(el.getBoundingClientRect().height) + " " + c.borderTopColor : ""; }).join("");
            // (What the eye reads as the thing above or below: a box with an edge or a ground, a cell, or a line of words.)
            const transparentC = c => c === "transparent" || /,\s*0\)$|\/\s*0\)$/.test(c);
            const seenBoxes = [];
            for (const el of layer.querySelectorAll("*")) {
                if (el === node || node.contains(el) || el.contains(node) || !el.getClientRects().length || el.closest(".sr-only, .visually-hidden, [hidden]")) {
                    continue;
                }
                const c = getComputedStyle(el);
                if (c.visibility === "hidden" || c.opacity === "0") {
                    continue;
                }
                const r = el.getBoundingClientRect();
                const drawn = !transparentC(c.backgroundColor) || parseFloat(c.borderTopWidth) > 0 && !transparentC(c.borderTopColor) && c.borderTopStyle !== "none" || /^(INPUT|TEXTAREA|SELECT|IMG|svg)$/.test(el.tagName);
                if (drawn && r.width > 4 && r.height > 2) {
                    seenBoxes.push({ top: r.top, bottom: r.bottom, band: r.width >= L.width - 8 && !transparentC(c.backgroundColor), el });
                }
                for (const t of el.childNodes) {
                    if (t.nodeType === 3 && t.textContent.trim()) {
                        const range = document.createRange();
                        range.selectNodeContents(t);
                        for (const rr of range.getClientRects()) {
                            seenBoxes.push({ top: rr.top, bottom: rr.bottom, band: false, el });
                        }
                    }
                }
            }
            const ruleTop = box.top - (prev && prev.matches(".business-capability-card-rule-double") ? prev.getBoundingClientRect().height : 0);
            const up = seenBoxes.filter(b => b.bottom <= ruleTop + 0.5 && b.bottom > ruleTop - 80 && !(prev && (b.el === prev || prev.contains(b.el))));
            const upNear = up.length ? up.reduce((a, b) => b.bottom > a.bottom ? b : a) : null;
            const down = seenBoxes.filter(b => b.top >= box.bottom - 0.5 && b.top < box.bottom + 80);
            const downNear = down.length ? down.reduce((a, b) => b.top < a.top ? b : a) : null;
            globalThis.__bandGaps = { above: upNear ? Math.round(ruleTop - upNear.bottom) + (upNear.band ? " band" : "") : null, below: downNear ? Math.round(downNear.top - box.bottom) + (downNear.band ? " band" : "") : null };
            const above = [...layer.querySelectorAll("*")].filter(el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom <= box.top - 4.5 && r.bottom > box.top - 60 && !el.contains(node) && el.children.length === 0; }).map(el => box.top - el.getBoundingClientRect().bottom);
            const below = [...layer.querySelectorAll("*")].filter(el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= box.bottom - 0.5 && r.top < box.bottom + 60 && !node.contains(el) && (el.children.length === 0 || /input|textarea|button/i.test(el.tagName)); }).map(el => el.getBoundingClientRect().top - box.bottom);
            globalThis.__bandSignatures.push({ name, h: Math.round(box.height), font: ws.fontSize + " " + ws.fontWeight + " " + ws.textTransform + " " + ws.letterSpacing + " " + ws.color, x: Math.round(wr.left - box.left), info: info ? Math.round(info.getBoundingClientRect().width) + " " + Math.round(info.getBoundingClientRect().left - wr.right) : "-", rule, gapAbove: globalThis.__bandGaps.above, gapBelow: globalThis.__bandGaps.below, left: Math.round(box.left - L.left), right: Math.round(L.right - box.right) });
        }
        const height = Math.round(box.height - (parseFloat(style.borderTopWidth) || 0));
        if (Math.abs(height - 48) > 1) {
            found.push({ rule: "a section band is 48px tall", detail: name + ": " + height + "px" });
        }
        for (const child of node.querySelectorAll("*")) {
            const cs = getComputedStyle(child);
            const r = child.getBoundingClientRect();
            if (r.width < box.width / 2 || !child.getClientRects().length) {
                continue;
            }
            for (const side of ["Top", "Bottom"]) {
                if (parseFloat(cs["border" + side + "Width"]) > 0 && cs["border" + side + "Style"] !== "none" && cs["border" + side + "Color"] !== style.backgroundColor && !/,\s*0\)$|\/\s*0\)$/.test(cs["border" + side + "Color"])) {
                    found.push({ rule: "no line runs across a section band", detail: name + ": a line at the " + side.toLowerCase() + " of " + child.className.toString().split(" ")[0] });
                }
            }
        }
    }
    return found.slice(0, 6);
}

/** A list's arrow on its words' centre line (owner, 2026-12-03 11:00 UTC+2, a journey stage's ▷ beside "Discover": "why the arrow is not proper aligned with
    the text?"): the arrow's drawn shape and the line of words after it share one middle, within a pixel. */
export function measureFoldArrows() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop() ?? document.querySelector("main") ?? document.body;
    const found = [];
    for (const arrow of layer.querySelectorAll(".strategy-box-toggle, .label-arrow")) {
        if (!arrow.getClientRects().length || getComputedStyle(arrow).visibility === "hidden") {
            continue;
        }
        const shape = arrow.querySelector("svg, .fold-arrow-shape") ?? arrow;
        const a = shape.getBoundingClientRect();
        if (a.width < 4 || a.bottom < 0 || a.top > innerHeight) {
            continue;
        }
        // (The words after it: the first line of words that starts within 48px to its right and overlaps its row.)
        let best = null;
        const walker = document.createTreeWalker(arrow.parentElement?.parentElement ?? arrow, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const text = walker.currentNode;
            if (!text.textContent.trim() || arrow.contains(text.parentElement) || text.parentElement.closest(".sr-only, .visually-hidden, .info-note")) {
                continue;
            }
            const range = document.createRange();
            range.selectNodeContents(text);
            const rect = [...range.getClientRects()].find(r => r.width > 0);
            if (rect && rect.left >= a.right - 2 && rect.left - a.right < 48 && rect.top < a.bottom && rect.bottom > a.top) {
                if (!best || rect.left < best.left) {
                    best = rect;
                }
            }
        }
        if (!best) {
            continue;
        }
        const off = Math.round(((a.top + a.bottom) / 2 - (best.top + best.bottom) / 2) * 2) / 2;
        if (Math.abs(off) > 1.5) {
            found.push({ rule: "a list's arrow on its words' centre line", detail: (arrow.getAttribute("aria-label") ?? "arrow").slice(0, 40) + ": " + off + "px off" });
        }
    }
    return found.slice(0, 4);
}

/** A floated card has its top title band (owner, 2026-12-03: "All the floating should follow the same style"): at the open floated card's top, under its
    middle, a band of its own -- a ground or a drawn band (a brand card's) less than half the card's height -- over the card's ground. */
function measureFloatTop() {
    const card = [...document.querySelectorAll(".floating-card-body")].filter(node => node.getClientRects().length).pop();
    if (!card) {
        return [];
    }
    const frame = (card.closest(".floating-card") ?? card).getBoundingClientRect();
    const clear = colour => /rgba\(0, 0, 0, 0\)|\/ 0\)$|transparent/.test(colour);
    for (let node = document.elementFromPoint(frame.left + frame.width / 2, frame.top + 4); node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();
        if (box.width > frame.width * 0.8 && box.height < frame.height * 0.45 && !clear(style.backgroundColor)) {
            return [];
        }
        if (style.backgroundImage.includes("gradient") && parseFloat(style.backgroundSize.split(" ")[1] ?? "0") > 0 && parseFloat(style.backgroundSize.split(" ")[1]) < frame.height * 0.45) {
            return [];
        }
        if (node === card) {
            break;
        }
    }
    return [{ rule: "a floated card has its top title band", detail: (card.textContent ?? "").trim().slice(0, 30) }];
}

/** A floating card opened beside a dialog ends level with it: scrolled to its end, the card's foot on the dialog's foot (owner, 2026-12-03, "The cards, lower part's level."). */
async function measureLevel() {
    const host = [...document.querySelectorAll(".floating-card-host")].filter(node => node.getClientRects().length).pop();
    const dialog = document.querySelector(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog");
    if (!host || !dialog || !host.parentElement) {
        return [];
    }
    const sheet = dialog.getBoundingClientRect();
    const box = host.getBoundingClientRect();
    if (sheet.bottom > window.innerHeight || !(box.left >= sheet.right - 1 || box.right <= sheet.left + 1)) {
        return [];
    }
    const layer = host.parentElement;
    // (Where its "Recorded" note cannot stand under the dialog's foot, 8px clear of the window's, the card keeps its own length.)
    const card0 = [...host.querySelectorAll(".floating-card-body")].pop();
    const under = card0 ? box.bottom - (parseFloat(getComputedStyle(host).paddingBottom) || 0) - card0.getBoundingClientRect().bottom : 0;
    if (layer.getBoundingClientRect().bottom - sheet.bottom - under < 8) {
        return [];
    }
    const before = layer.scrollTop;
    layer.scrollTop = layer.scrollHeight;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    const card = [...host.querySelectorAll(".floating-card-body")].pop();
    const foot = card ? card.getBoundingClientRect().bottom : 0;
    layer.scrollTop = before;
    const off = Math.round(foot - sheet.bottom);
    return Math.abs(off) > 2 ? [{ rule: "a floating card beside a dialog ends level with it", detail: "the card's foot " + Math.round(foot) + "px, the dialog's " + Math.round(sheet.bottom) }] : [];
}

/** Every band in the topmost card at a step of the tint hierarchy, never a title's 24% inside the card (layout rules section 8, "Every tint has a reason"; owner, 2026-12-03). */
function measureTints() {
    const layer = [...document.querySelectorAll(".floating-card-body, .section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    if (!layer) {
        return [];
    }
    const steps = [0, 0.12, 0.18, 1];
    const found = [];
    for (const band of layer.querySelectorAll(".legal-entity-org-section, .business-foundation-field.optional-field.band-note")) {
        if (!band.getClientRects().length) {
            continue;
        }
        const colour = getComputedStyle(band).backgroundColor;
        const alpha = /\/\s*([\d.]+)\)$/.exec(colour)?.[1] ?? /rgba\([^)]*,\s*([\d.]+)\)$/.exec(colour)?.[1];
        const value = alpha === undefined ? 1 : Number(alpha);
        // (24% is a title's: a box's title band holds its title and no field.)
        const title = Math.abs(value - 0.24) < 0.015 && !band.querySelector("input, select, textarea, [role=combobox], [contenteditable=true]");
        if (!title && !steps.some(step => Math.abs(step - value) < 0.015)) {
            found.push({ rule: "every tint in a card is a step of the tint hierarchy", detail: (band.textContent ?? "").trim().slice(0, 40) + ": " + colour });
        }
    }
    return found;
}

/** The lines of the topmost layer, by the style's standard: a line 1px, a double line 4px (two 1px lines), every Section band 48px since 2026-12-03 (owner,
    2026-12-03: "if the coloured bands, lines, double lines, and their size and thickness are proper and follow the style's standards"). */
function measureLines() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const found = [];
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    for (const rule of layer.querySelectorAll(".business-capability-card-rule, .legal-entity-org-rule, .legal-entity-group-rule")) {
        if (!shown(rule)) {
            continue;
        }
        const style = getComputedStyle(rule);
        const box = rule.getBoundingClientRect();
        const top = parseFloat(style.borderTopWidth) || 0;
        const bottom = parseFloat(style.borderBottomWidth) || 0;
        const where = (rule.nextElementSibling?.innerText || rule.parentElement?.innerText || "").trim().split("\n")[0].slice(0, 30);
        // (A double line drawn as one 4px element with a 1px line at its top and foot (a Segment description's boxes, 2026-12-03) is a double line too.)
        if (rule.matches(".business-capability-card-rule-double") || top === 1 && bottom === 1 && Math.abs(box.height - 4) <= 0.5) {
            if (Math.abs(box.height - 4) > 0.5 || top !== 1 || bottom !== 1) {
                found.push({ rule: "a double line is two 1px lines, 4px in all", detail: where + ": " + box.height + "px, lines " + top + "/" + bottom });
            }
        } else {
            const drawn = top + bottom > 0 ? top + bottom : box.height;
            // (A line closed to nothing is not drawn: a section's place between two questions that are not ticks or radio choices -- owner, 2026-11-18 23:56.)
            if (drawn > 0 && Math.abs(drawn - 1) > 0.5) {
                found.push({ rule: "a line is 1px", detail: where + ": " + drawn + "px" });
            }
        }
    }
    // (A Section band: a band on a solid ground, the card's ink, its words white.)
    const solid = node => { const colour = getComputedStyle(node).backgroundColor; const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(colour) || /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(colour); if (!m) return false; const v = [1, 2, 3].map(i => Number(m[i]) > 1 ? Number(m[i]) / 255 : Number(m[i])); return v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11 < 0.5; };
    const width = layer.getBoundingClientRect().width;
    for (const band of [...layer.querySelectorAll(".legal-entity-org-section, .fold-group-head, .business-section-band")].filter(node => shown(node) && solid(node) && !node.closest(".section-tile") && node.getBoundingClientRect().width > width - 8)) {
        // (Its ground: a double line drawn as its top edge is the line's, not the band's.)
        const edges = getComputedStyle(band);
        const height = band.getBoundingClientRect().height - (parseFloat(edges.borderTopWidth) || 0) - (parseFloat(edges.borderBottomWidth) || 0);
        // (48px since 2026-12-03, layout rules "One section band, one header on a phone": it was 44px.)
        if (Math.abs(height - 48) > 1.5) {
            found.push({ rule: "every Section band is 48px", detail: (band.innerText || "").trim().split("\n")[0].slice(0, 30) + ": " + Math.round(height) + "px" + (globalThis.__probeDebug ? " " + band.className + " pad " + edges.padding + " in " + (layer.querySelector("[data-top-title]")?.textContent ?? "") : "") });
        }
    }
    return found;
}

/** Every "i" in the topmost layer answers a tap: none disabled (a locked card's disabled fieldset disabled its "i"s; owner, 2026-12-03, "check the i how react on tapping"). */
function measureInfoEnabled() {
    const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length).pop() ?? document.body;
    return [...layer.querySelectorAll(".info-note-button")].filter(node => node.getClientRects().length && node.matches(":disabled")).map(node => ({ rule: "every \"i\" answers a tap", detail: (node.getAttribute("aria-label") ?? "").slice(0, 40) }));
}

/** An arrow beside a title opens a list only; a title's words open from its "i" (owner, 2026-12-03: "Next to titles folded arrows should exist only if they provide
 *  a list like the segment. Existed arrows that provide information should change to i"; layout rules section 6, "The label arrow"). */
function measureTitleArrows() {
    const out = [];
    for (const arrow of document.querySelectorAll(".interview-header .label-arrow, .card-title-row .label-arrow, .card-title-block .label-arrow")) {
        if (!arrow.getClientRects().length) {
            continue;
        }
        const opens = arrow.getAttribute("aria-controls");
        const list = opens ? document.getElementById(opens) : null;
        if (arrow.closest(".interview-header, .card-title-row") || (list && !list.matches("[role=menu], [role=listbox], ul, ol"))) {
            out.push({ rule: "an arrow beside a title opens a list; a title's help is an \"i\"", detail: (arrow.getAttribute("aria-label") ?? "").slice(0, 60) });
        }
    }
    return out;
}

/** A note reads as every note (Interface 10, section 5): 1.5 line spacing, paragraphs and lists 12px apart, upright, left-aligned. */
function measureNoteType() {
    const out = [];
    for (const panel of document.querySelectorAll(".info-note-panel")) {
        for (const text of panel.querySelectorAll("p, li")) {
            const style = getComputedStyle(text);
            const ratio = parseFloat(style.lineHeight) / parseFloat(style.fontSize);
            if (Math.abs(ratio - 1.5) > 0.02 || style.fontStyle !== "normal" || !/^(left|start)$/.test(style.textAlign)) {
                out.push({ rule: "a note's text: 1.5 line spacing, upright, left-aligned", detail: ratio.toFixed(2) + " " + style.fontStyle + " " + style.textAlign + " " + text.textContent.slice(0, 30) });
            }
        }
        for (const block of panel.querySelectorAll(".info-note-paragraph + .info-note-paragraph")) {
            const gap = Math.round(block.getBoundingClientRect().top - block.previousElementSibling.getBoundingClientRect().bottom);
            if (gap !== 12) {
                out.push({ rule: "a note's paragraphs and lists stand 12px apart", detail: gap + "px before " + block.textContent.slice(0, 30) });
            }
        }
    }
    return out;
}

export { measureNoteType, measureTitleArrows, measureInfoEnabled, measureLines, measureLayer, measureEnd, measureNameRows, measureDoubleLines, measureFloatTop, measureLevel, measureTints };

export async function checkPhoneRhythm(page, base, example) {
    const failures = [];
    const context = await page.context().browser().newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true });
    await context.addInitScript(() => { try { localStorage.setItem("northstardust-terms-agreed", "2026-11-27"); } catch {} });
    const phone = await context.newPage();
    const layers = () => phone.evaluate(() => document.querySelectorAll(".section-tile-overlay, .floating-card-host").length);
    const close = () => phone.evaluate(() => { if (document.querySelector(".section-tile-overlay, .floating-card-host")) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } });
    const check = async (where) => {
        for (const failure of [...(await phone.evaluate(measureLayer)), ...(await phone.evaluate(measureNameRows)), ...(await phone.evaluate(measureDoubleLines)), ...(await phone.evaluate(measureLines)), ...(await phone.evaluate(measureInfoEnabled)), ...(await phone.evaluate(measureSectionBands)), ...(await phone.evaluate(measureFoldArrows))]) {
            failures.push({ page: where, width: 412, height: 915, ...failure });
        }
        for (const failure of await phone.evaluate(measureEnd)) {
            failures.push({ page: where, width: 412, height: 915, ...failure });
        }
        // 12. A list opened in place stays open while the layer scrolls (2026-12-03: "If I maximise the journey, and scroll down, then the journey folds back!").
        // Held as a handle: once opened, the arrow no longer matches the [aria-expanded="false"] selector.
        const listLocator = phone.locator(".section-tile-dialog .label-arrow[aria-expanded=\"false\"]:not([aria-controls]), .floating-card-body .label-arrow[aria-expanded=\"false\"]:not([aria-controls])").last();
        const listArrow = await listLocator.count() && await listLocator.isVisible() ? await listLocator.elementHandle() : null;
        if (listArrow) {
            await listArrow.scrollIntoViewIfNeeded();
            await listArrow.evaluate(node => node.click());
            await phone.waitForTimeout(300);
            await phone.evaluate(() => [...document.querySelectorAll(".floating-card-host, .floating-overlay, .section-tile-overlay")].filter(node => node.getClientRects().length).forEach(node => { node.scrollBy(0, 600); }));
            await phone.waitForTimeout(400);
            if (await listArrow.getAttribute("aria-expanded") !== "true") {
                failures.push({ page: where, width: 412, height: 915, rule: "a list opened in place stays open while its layer scrolls", detail: (await listArrow.getAttribute("aria-label")) ?? "a list" });
            } else {
                await listArrow.evaluate(node => node.click());
            }
            await phone.evaluate(() => [...document.querySelectorAll(".floating-card-host, .floating-overlay, .section-tile-overlay")].forEach(node => { node.scrollTop = 0; }));
            await phone.waitForTimeout(200);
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
            for (const failure of await phone.evaluate(measureTitleArrows)) {
                failures.push({ page: system + " › " + name, width: 412, height: 915, ...failure });
            }
            // The first title's "i" (a chapter's, else the page's): its note reads as every note, and it closes once its "i" scrolls out of sight (owner,
            // 2026-12-03: "if a folded arrow scrolls under the heading, the popped-up help information should close").
            const chapterNote = phone.locator(".card-title-row .info-note-button").first();
            const titleNote = await chapterNote.count() ? chapterNote : phone.locator(".interview-header .info-note-button").first();
            if (await titleNote.count() && await titleNote.isVisible()) {
                await titleNote.tap();
                await phone.waitForTimeout(400);
                for (const failure of await phone.evaluate(measureNoteType)) {
                    failures.push({ page: system + " › " + name, width: 412, height: 915, ...failure });
                }
                const hid = await titleNote.evaluate(node => {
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
                await phone.waitForTimeout(400);
                if (hid && await phone.evaluate(() => document.querySelectorAll(".info-note-panel").length)) {
                    failures.push({ page: system + " › " + name, width: 412, height: 915, rule: "a pop-up closes when its control scrolls out of sight", detail: "the note stayed open" });
                }
                await phone.evaluate(() => { document.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); document.scrollingElement.scrollTo(0, 0); });
                await phone.waitForTimeout(200);
                await openPage(phone, base, system, name);
                await phone.waitForTimeout(600);
            }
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
        // 11. Settings' Business stages: a stage's Start, End and Duration in one column ("Why 2 columns?", 2026-12-02), its band clear of the header when landed on.
        await phone.goto(base + "/settings");
        await phone.waitForTimeout(1000);
        const stages = await phone.evaluate(() => {
            const out = [];
            for (const row of document.querySelectorAll(".settings-stages-table tbody tr")) {
                const starts = [...row.querySelectorAll("td[data-label]")].map(cell => {
                    const box = cell.querySelector("input");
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
            // (Settings' title band: no line under it, the first section band on its foot -- "No need to have underline and band", 2026-12-02.)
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
        for (const detail of stages) {
            failures.push({ page: "Settings › Business stages", width: 412, height: 915, rule: "a stage's values stand in one column", detail });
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
