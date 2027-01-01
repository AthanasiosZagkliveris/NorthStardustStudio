/*
    THE MEASURES OF THE RULE TABLE (rules.mjs): each runs inside the page, on what is open now (the page, or its topmost layer), and returns its findings as
    { rule, detail }, the rule's words as rules.mjs names them. They moved here unchanged from phone-rhythm.mjs, wide-passes.mjs and run.mjs (Research 20,
    section 4, step 2, 2026-12-03): one place for every measure, one walker (walk.mjs) that runs them.
    Each measure is exported where it is written (`export function measure...`): there is no list of names at the foot, which every change that added a
    measure had to edit and two changes merged at once clashed on (2026-12-10). `npm run lint:rows` fails on a row whose measure is not exported.
*/

export function measureLayer() {
    const layers = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length > 0 && !node.closest("[hidden]"));
    const layer = layers.pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const found = [];
    // (The rhythm table, as the tokens wrote it on the page (sizes.generated.css): the check reads the same gaps the layout does.)
    const px = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rhythm-" + name)) || NaN;
    const INSET = px("band-inset"), NEXT = px("field-to-next");
    if (Number.isNaN(INSET) || Number.isNaN(NEXT)) {
        return [{ rule: "a band's content stands 12px under its top", detail: "the rhythm table is not on the page (sizes.generated.css)" }];
    }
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
    const isTitle = node => node.matches("[data-top-title], [data-part~=\"dialog-title\"], [data-part~=\"card-title\"], [data-part~=\"layer-title\"], .section-tile-dialog-name") || !!node.querySelector(":scope > [data-top-title], :scope > * > [data-top-title]") || node.matches(":has([data-top-title])") && node.getBoundingClientRect().top <= L.top + 30;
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
        if (top < INSET - 4 || top > INSET + 8) {
            found.push({ rule: "a band's content stands 12px under its top", detail: name(band) + ": " + top + "px" });
        }
        // (The same reading over the foot as under the top: words in a line's height stand up to 8px further in than the line's edge, both ways.)
        if (foot < INSET - 4 || foot > INSET + 8 || Math.abs(foot - top) > 8) {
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
            if (gap < NEXT - 2 || gap > NEXT + 4) {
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
        // (The labels' edge: the type's own, or, where it stands on the card's dropdowns' column with its label over it (a floated card, 2026-12-13), its label's.)
        const typeBox = type.getBoundingClientRect();
        const label = type.parentElement?.querySelector(":scope > .business-foundation-label-info");
        const edge = { left: label && shown(label) ? Math.min(typeBox.left, label.getBoundingClientRect().left) : typeBox.left, right: typeBox.right };
        // (The cells only: a milestone's "+" and x stand in the card's x column, past the dropdowns' edge -- rule row-x-column; the Total row has no cell.)
        for (const row of [...layer.querySelectorAll(".business-capability-plan-row")].filter(shown)) {
            const boxes = [...row.querySelectorAll("input, .date-cell, .month-picker")].filter(shown).map(node => node.getBoundingClientRect());
            if (!boxes.length) {
                continue;
            }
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
export function measureTileLists() {
    // (Card tiles stand in the open layer, and a card tile's list lies in its slot's links layer, over the tile, not inside it: the page's own tiles centre theirs.)
    const layer = [...document.querySelectorAll(".section-tile-overlay, .floating-card-host")].filter(node => node.getClientRects().length).pop();
    const lists = layer ? [...layer.querySelectorAll(".card-tile-slot > :is(.section-tile, .section-tile-links-layer) > .section-tile-list")].filter(node => node.getClientRects().length && node.closest(".card-tile-slot").querySelector(":scope > .section-tile")) : [];
    const rows = new Map();
    for (const list of lists) {
        const tile = list.closest(".card-tile-slot").querySelector(":scope > .section-tile").getBoundingClientRect();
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
export function measureEnd() {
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
export function measureNameRows() {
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
export function measureDoubleLines() {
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
    // (And the other way round (owner, 2026-12-05, a Segment's MARKET SIZE & INDUSTRY OUTLOOK on a laptop): a line that opens a Section band is the double rule.)
    for (const rule of layer.querySelectorAll(".business-capability-card-rule")) {
        const box = rule.getBoundingClientRect();
        if (!rule.getClientRects().length || box.height < 0.5) {
            continue;
        }
        const next = rule.nextElementSibling;
        const band = next && (next.matches(".legal-entity-org-section, .fold-group-head") ? next : next.querySelector(":scope > .legal-entity-org-section:first-child, :scope > .fold-group-head:first-child"));
        const ground = band ? getComputedStyle(band).backgroundColor : "";
        if (!band || !(/^rgb\(/.test(ground) || /\/\s*1\)$/.test(ground))) {
            continue;
        }
        const style = getComputedStyle(rule);
        const double = Math.abs(box.height - 4) <= 0.5 && parseFloat(style.borderTopWidth) === 1 && parseFloat(style.borderBottomWidth) === 1;
        if (!double) {
            found.push({ rule: "a Section band has the double line before it", detail: "before " + band.textContent.trim().slice(0, 30) + ": " + box.height + "px line" });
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
        // (The bands as the eye reads them, for the one-look rows: acts.layerLooks.)
        globalThis.__bandNodes?.push(node);
        const name = (node.innerText || "").trim().split("\n")[0].slice(0, 36);
        if (globalThis.__bandSignatures) {
            const ws = getComputedStyle(words);
            const wr = words.getBoundingClientRect();
            const info = node.querySelector(".info-note-button");
            const prev = node.previousElementSibling ?? node.parentElement?.previousElementSibling;
            const rule = [node, prev].filter(Boolean).map(el => { const c = getComputedStyle(el); return c.borderTopStyle === "double" ? "double " + c.borderTopWidth + " " + c.borderTopColor : el.matches(".business-capability-card-rule-double") ? "rule-el " + Math.round(el.getBoundingClientRect().height) + " " + c.borderTopColor : ""; }).join("");
            // (What the eye reads as the thing above or below: a box with an edge or a ground, a cell, or a line of words.)
            const transparentC = c => c === "transparent" || /rgba\([^)]*,\s*0\)$|\/\s*0\)$/.test(c);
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
                if (parseFloat(cs["border" + side + "Width"]) > 0 && cs["border" + side + "Style"] !== "none" && cs["border" + side + "Color"] !== style.backgroundColor && !/rgba\([^)]*,\s*0\)$|\/\s*0\)$/.test(cs["border" + side + "Color"])) {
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
export function measureFloatTop() {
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

/** Every band in the topmost card at a step of the tint hierarchy, never a title's 24% inside the card (layout rules section 8, "Every tint has a reason"; owner, 2026-12-03). */
export function measureTints() {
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
export function measureLines() {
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

/** THE RUN OF A CARD'S BANDS (owner, 2026-12-08: "Fix the bands' colours of the journey stage cards"; Design 2 s8, "A card's parts, their use and their tint"): in the
 *  topmost layer, the first field band right under a title band stands on the card's ground, and two field bands one right under the other alternate. */
export function measureBandRun() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden" && node.getBoundingClientRect().height > 0;
    const clear = colour => colour === "rgba(0, 0, 0, 0)" || /\/ 0\)$/.test(colour);
    const tinted = node => !clear(node.dataset.endBand ?? getComputedStyle(node).backgroundColor);
    const name = node => (node.innerText ?? "").trim().split("\n")[0].slice(0, 30);
    // (A band that is no field band -- "PRICE", "SALES VOLUME" -- is a part's head: a title over the fields under it, not one of the run. So is a box title --
    // "FINDING & CHOOSING", "BUYING & PAYING" (owner, 2026-12-09, round 3, Design 2 s8 "Box title"): the run starts again under it.)
    const top = node => !node.parentElement?.closest(".legal-entity-org-section") && !node.closest(".section-tile");
    const titles = [...layer.querySelectorAll("[data-part~=\"card-title\"], [data-part~=\"dialog-title\"], .legal-entity-org-section:not([data-part~=\"field-band\"]), .legal-entity-org-section:has(> .business-box-subtitle)")].filter(shown).filter(node => !node.matches(".section-band, .section-band-stacked") && top(node));
    const bands = [...layer.querySelectorAll(".legal-entity-org-section[data-part~=\"field-band\"]")].filter(shown).filter(node => !node.matches("[data-section], :has(> .business-box-subtitle)") && top(node));
    const under = (top, box) => bands.find(band => { const b = band.getBoundingClientRect(); return Math.abs(b.top - box.bottom) <= 2 && b.left < box.right - 2 && b.right > box.left + 2 && band !== top; });
    const out = [];
    for (const title of titles) {
        const first = under(title, title.getBoundingClientRect());
        if (first && tinted(first)) {
            out.push({ rule: "a card's first band under its title stands on the ground, then the bands alternate", detail: name(first) + ": tinted right under the title " + name(title) });
        }
    }
    for (const band of bands) {
        const next = under(band, band.getBoundingClientRect());
        // (Notes is its own band, tinted on every card (Design 2 s8, "A card's parts"): it stands outside the run.)
        // (Under two columns -- the Organisation's: Design 2 s8, "the bands of the two columns end together" -- the band across them touches both; their last bands
        // may differ (each column keeps its own run), so it differs from one of them, and that one is its run.)
        const beside = next && bands.filter(other => other !== band && other !== next && Math.abs(other.getBoundingClientRect().bottom - next.getBoundingClientRect().top) <= 2);
        if (next && beside.some(other => tinted(other) !== tinted(next))) {
            continue;
        }
        if (next && tinted(next) === tinted(band) && !band.matches(".business-note-band") && !next.matches(".business-note-band")) {
            out.push({ rule: "a card's first band under its title stands on the ground, then the bands alternate", detail: name(band) + " and " + name(next) + ": both " + (tinted(band) ? "tinted" : "on the ground") });
        }
    }
    return out;
}

/** A COLUMN'S DIVIDER RUNS DOWN TO THE LINE UNDER ITS COLUMNS (owner, 2026-12-09 11:02 UTC+2, the Organisation: "Fix the dividing line"; Design 2 s8, the
 *  Organisation's fields in bands, "the bands of the two columns end together at the line over the Notes"): in the topmost layer, a second column drawn with its
 *  own left border ends where the column beside it ends, so its line reaches the line under them. */
export function measureColumnDividerFoot() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const out = [];
    for (const column of layer.querySelectorAll(".legal-entity-field + .legal-entity-field")) {
        const style = getComputedStyle(column);
        if (!column.getClientRects().length || !(parseFloat(style.borderLeftWidth) > 0) || style.borderLeftStyle === "none") {
            continue;
        }
        const before = column.previousElementSibling;
        const r = column.getBoundingClientRect(), b = before.getBoundingClientRect();
        // (Side by side only: a column under the other (a phone's) has no line between them.)
        if (b.right > r.left + 1 || b.top > r.bottom || r.top > b.bottom) {
            continue;
        }
        if (Math.abs(r.bottom - b.bottom) > 1) {
            out.push({ rule: "a column's divider runs down to the line under its columns", detail: (column.innerText ?? "").trim().split("\n")[0].slice(0, 24) + ": its line ends " + Math.round(b.bottom - r.bottom) + "px short" });
        }
    }
    return out;
}

/** THE PAGE RAIL IS THE CAROUSELS' RAIL (owner, 2026-12-09: "Also make the navigation page rail, same to the carousels"; Design 2 s10, "One rail for every
 *  layer"): where a page's rail stands at the chapter's side, its two arrows stand in its tab, above and below its dots, as a dialog's carousel tab does, and
 *  every tab's arrows (page or carousel) are drawn in its edge's colour. */
export function measurePageRailLikeCarousel() {
    const out = [];
    const rule = "the page rail is the carousels' rail: arrows in its tab, in the tab's edge colour";
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const pages = [...document.querySelectorAll("nav.bullet-rail[aria-label=\"Pages\"]")].filter(shown);
    for (const nav of pages) {
        const dots = [...nav.querySelectorAll(".bullet-rail-item")].filter(shown);
        const standing = getComputedStyle(nav.querySelector(".bullet-rail-list") ?? nav).flexDirection.startsWith("column");
        if (dots.length < 2 || !standing || nav.hasAttribute("data-across")) {
            continue;
        }
        // (The first page's previous arrow keeps its place unseen: counted by its box.)
        const arrows = [...nav.querySelectorAll(".page-arrow")].filter(node => node.getClientRects().length);
        if (arrows.length !== 2) {
            out.push({ rule, detail: "page tab: " + arrows.length + " arrows in the tab (2)" });
        }
        const outside = [...document.querySelectorAll(".page-arrow")].filter(node => shown(node) && !node.closest("nav.bullet-rail, .carousel-rail, .strategy-card-nav, .footer-band, footer"));
        for (const arrow of outside) {
            out.push({ rule, detail: "page arrow outside the tab: " + (arrow.getAttribute("aria-label") ?? "arrow") });
        }
    }
    for (const tab of [...document.querySelectorAll("nav.bullet-rail-armed, .carousel-rail.carousel-rail-tab")].filter(shown)) {
        const edge = getComputedStyle(tab).borderTopColor;
        for (const arrow of [...tab.querySelectorAll(".carousel-rail-arrow")].filter(shown)) {
            if (getComputedStyle(arrow).color !== edge) {
                out.push({ rule, detail: (tab.matches("nav.bullet-rail-armed") ? "page tab" : "carousel tab") + ", " + (arrow.getAttribute("aria-label") ?? "arrow") + ": " + getComputedStyle(arrow).color + ", edge " + edge });
            }
        }
    }
    return out;
}

/** A NAMED TAB'S ARROWS UNDER ITS DOTS (owner, 2026-12-09 11:02 UTC+2, the Identity rail: "Move the carousel arrows under the bullets"; Design 2 s10, "Page tab"):
 *  where a dialog's tab shows its names, its two arrows stand centred on its dots' column. */
export function measureRailArrowsUnderDots() {
    const out = [];
    for (const tab of [...document.querySelectorAll(".carousel-rail.carousel-rail-tab.carousel-rail-named")].filter(node => node.getClientRects().length)) {
        const dots = [...tab.querySelectorAll(".bullet-rail-dot")].filter(node => node.getClientRects().length).map(node => { const r = node.getBoundingClientRect(); return (r.left + r.right) / 2; });
        if (!dots.length) {
            continue;
        }
        const middle = dots.reduce((sum, x) => sum + x, 0) / dots.length;
        for (const arrow of tab.querySelectorAll(":scope > .carousel-rail-arrow")) {
            const r = arrow.getBoundingClientRect();
            const off = (r.left + r.right) / 2 - middle;
            if (Math.abs(off) > 1) {
                out.push({ rule: "a named tab's arrows stand under its dots", detail: (arrow.getAttribute("aria-label") ?? "arrow") + ": " + off.toFixed(1) + "px from the dots' centre" });
            }
        }
    }
    return out;
}

/** TWO COLUMNS THAT END LEVEL END EACH IN ITS OWN COLOUR (owner, 2026-12-09 11:06 UTC+2, Mission & Vision: "Fix this part"; Design 2 s8, "A card ends in its last
 *  band's colour"): where a card's columns end on one line, the colour painted under them to the card's end (cardEndGround.ts) is each column's own last band's
 *  -- a tinted column's tint under it, nothing under a clear one. The left column's tint stood the card's width, a strip under the right column's clear Notes. */
export function measureColumnEnds() {
    const out = [];
    const rule = "two columns that end level end each in its own colour";
    const tinted = colour => /\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(colour) && !/\/\s*0\)$|,\s*0\)$/.test(colour);
    for (const layer of [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]"))) {
        if (layer.dataset.endGround === undefined) {
            continue;
        }
        const box = layer.getBoundingClientRect();
        const columns = [...layer.querySelectorAll(".legal-entity-field")].filter(column => column.closest(".section-tile-dialog, .floating-card-body") === layer && column.getClientRects().length && column.getBoundingClientRect().width < box.width * 0.7 && column.lastElementChild);
        const lowest = Math.max(...columns.map(column => column.getBoundingClientRect().bottom), -Infinity);
        const level = columns.filter(column => Math.abs(column.getBoundingClientRect().bottom - lowest) <= 1 && box.bottom - lowest <= 30);
        if (level.length < 2) {
            continue;
        }
        const positions = layer.style.backgroundPosition.split(", ");
        const sizes = layer.style.backgroundSize.split(", ");
        for (const column of level) {
            // (The column's last band, where a part groups its bands in a wrapper of its own: the Mission's and the Vision's questions and statement stand in one
            // SingleColumn, its last band the statement (owner, 2026-12-26, M1). The wrapper draws no colour, so its own last band is the one measured.)
            let band = column.lastElementChild;
            while (!band.matches(".legal-entity-org-section") && band.dataset.endBand === undefined && band.lastElementChild?.matches(".legal-entity-org-section, :has(.legal-entity-org-section)")) {
                band = band.lastElementChild;
            }
            const colour = band.dataset.endBand ?? getComputedStyle(band).backgroundColor;
            const r = column.getBoundingClientRect();
            const middle = (r.left + r.right) / 2 - box.left - layer.clientLeft;
            const painted = sizes.some((size, index) => {
                const width = size.split(" ")[0];
                if (width === "1px") {
                    return false;
                }
                const left = parseFloat((positions[index] ?? "0").split(" ")[0]) || 0;
                return width === "auto" || (middle >= left && middle <= left + parseFloat(width));
            });
            if (painted !== tinted(colour)) {
                out.push({ rule, detail: (band.innerText ?? "").trim().split("\n")[0].slice(0, 24) + ": its band " + (tinted(colour) ? "tinted" : "clear") + ", " + (painted ? "a colour" : "nothing") + " painted under it" });
            }
        }
    }
    return out;
}

/** A FLOATING CARD'S GROUND REACHES ITS FOOT (owner, 2026-12-09, items 7 and 14: "Floated card ... gaps", "no empty space under an unticked Notes"; Design 2 s4, "A
 *  card's length" and "The lower edges on one level"): in the topmost floating card on a wider screen, the card drawn inside its holder reaches the holder's
 *  foot (a card stood level with the dialog beside it runs down with its holder, its end in its last band's colour), so its "Recorded" note stands 12px under
 *  the card as drawn, with no empty room between. */
export function measureCardFoot() {
    const item = [...document.querySelectorAll(".floating-card-item")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    const body = item?.querySelector(":scope > .floating-card-body");
    if (!item || !body) {
        return [];
    }
    const out = [];
    const rule = "a floating card ends 12px under its last field";
    const opaque = node => { const colour = getComputedStyle(node).backgroundColor; return colour !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(colour) && !/\/\s*0\)$/.test(colour); };
    const holder = body.getBoundingClientRect();
    const painted = node => getComputedStyle(node).backgroundImage !== "none";
    // (The card as drawn: the holder itself where it has a ground, else the widest box in it with a ground of its own.)
    let drawn = opaque(body) || painted(body) ? body : null;
    for (let node = body.firstElementChild; !drawn && node; node = node.firstElementChild) {
        if ((opaque(node) || painted(node)) && node.getBoundingClientRect().width >= holder.width - 2) drawn = node;
    }
    if (drawn && drawn !== body) {
        const gap = holder.bottom - drawn.getBoundingClientRect().bottom;
        if (gap > 2) {
            out.push({ rule, detail: "the card's ground stops " + Math.round(gap) + "px over its holder's foot" });
        }
    }
    const note = item.querySelector(":scope > .floating-card-recorded");
    if (note?.getClientRects().length) {
        const gap = note.getBoundingClientRect().top - holder.bottom;
        if (Math.abs(gap - 12) > 1.5) {
            out.push({ rule, detail: "the Recorded note " + Math.round(gap) + "px under the card" });
        }
    }
    return out;
}

/** EVERY CELL OF A CARD IS 44PX HIGH (owner, 2026-12-09, item 14: "Qty/Price/Frequency spacing under labels"; Design 2 s11, "Every cell of a card is
 *  `--card-cell-height` (44px) high"): in the topmost floating card, every number cell, picker and date cell of a field is the card's cell height. */
export function measureCardCellHeight() {
    const body = [...document.querySelectorAll(".floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!body) {
        return [];
    }
    const want = parseFloat(getComputedStyle(body).getPropertyValue("--card-cell-height")) || 44;
    const out = [];
    for (const cell of body.querySelectorAll(".business-foundation-field > :is(input.number-cell, .date-cell), .business-foundation-field > .option-picker > .option-picker-trigger")) {
        if (!cell.getClientRects().length) continue;
        const height = cell.getBoundingClientRect().height;
        if (Math.abs(height - want) > 1) {
            out.push({ rule: "every cell of a card is 44px high", detail: (cell.closest(".business-foundation-field")?.querySelector(".field-label")?.textContent ?? "a cell").trim().slice(0, 30) + " is " + Math.round(height) + "px high" });
        }
    }
    return out;
}

/** THE TYPE TABLE'S STEPS BY SCREEN GROUP (Design 2 s4, "Text sizes by screen group": the levels "1. Page" to "5. Small" and the groups "Phone", "Tablet",
 *  "Laptop", "Monitor"): the six text tokens of global.css hold, in the window's screen group, the table's sizes. The group is read as the table defines it
 *  (a phone up to 600 wide or under 480 high on its side; a touch screen 601 and over, 480 high and over, a tablet; 1800 and over a monitor; else a laptop). */
export function measureTextGroup() {
    const phone = matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
    const tablet = !phone && matchMedia("(pointer: coarse) and (min-width: 601px) and (min-height: 480px)").matches && !matchMedia("(min-width: 1800px)").matches;
    const monitor = !phone && !tablet && matchMedia("(min-width: 1800px)").matches;
    const group = phone ? "phone" : tablet ? "tablet" : monitor ? "monitor" : "laptop";
    const table = {
        phone: { h1: 20, h2: 18, h3: 18, item: 16, body: 14, small: 12 },
        tablet: { h1: 26, h2: 22, h3: 20, item: 16, body: 16, small: 12 },
        laptop: { h1: 30, h2: 26, h3: 22, item: 18, body: 16, small: 14 },
        monitor: { h1: 34, h2: 28, h3: 24, item: 18, body: 18, small: 14 },
    }[group];
    const probe = document.createElement("span");
    probe.style.position = "absolute";
    probe.style.visibility = "hidden";
    document.body.append(probe);
    const out = [];
    for (const [token, want] of Object.entries(table)) {
        probe.style.fontSize = "var(--font-" + token + ")";
        const size = parseFloat(getComputedStyle(probe).fontSize);
        if (Math.abs(size - want) > 0.5) {
            out.push({ rule: "the text tokens are the type table's sizes for the screen group", detail: group + ": --font-" + token + " is " + size + "px, the table " + want + "px" });
        }
    }
    probe.remove();
    return out;
}

/** THE TYPE TABLE'S WEIGHT, CASE AND SPACING (Design 2 s4, "Text sizes by screen group", the columns after the sizes): a page title bold 700 as typed; a chapter
 *  title semi-bold 600 in capitals 0.05em; a dialog's title bold 700 in capitals 0.05em; a floating card's title bold 700 as typed; a band's and a tile's title
 *  semi-bold 600 in capitals 0.05em; a field label regular 400 as typed. */
export function measureTextLook() {
    const shown = node => node.getClientRects().length > 0 && !node.closest("[hidden], [aria-hidden='true']") && getComputedStyle(node).visibility !== "hidden";
    const own = node => [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim());
    const looks = [
        // (The System's name bold, and the page's name standing alone; the page's name after the System's regular: the type table's "1. Page" row.)
        ["1. Page", ".interview-header h1 > .interview-header-system", { weight: [700], caps: false, spacing: 0.05 }],
        ["1. Page, the page's name", ".interview-header h1 > .interview-header-page-title", { weight: [700], caps: null, spacing: 0.05, after: [400], afterSpacing: 0 }],
        ["2. Section, chapter", ".business-capability > .business-foundation-card:not(.section-tile-dialog) .answer-column-label", { weight: [600], caps: true, spacing: 0.05 }],
        ["2. Section, dialog", ".section-tile-dialog-body > div > .business-engagement-section-head .field-group-title:not([data-top-back] *)", { weight: [700], caps: true, spacing: 0.05 }],
        ["4. Body, tile", ".section-tile:not(.card-tile) > .section-tile-title:not(.card-box-add-words)", { weight: [600], caps: true, spacing: 0.05 }],
        ["4. Body, label", ".field-label:not(.business-engagement-section-head *, .section-band *, .section-band-stacked *, [data-top-back] [data-top-title] *, [data-part~='dialog-title'] *, .business-segment-box > .legal-entity-org-section:first-child > .legal-entity-label-info:only-child *, th *, [role='columnheader'] *)", { weight: [400], caps: false, spacing: 0 }],
    ];
    const out = [];
    for (const [level, selector, want] of looks) {
        for (const node of document.querySelectorAll(selector)) {
            if (!shown(node) || !own(node)) continue;
            const style = getComputedStyle(node);
            const weight = Number(style.fontWeight);
            const caps = style.textTransform === "uppercase";
            const size = parseFloat(style.fontSize);
            const spacing = style.letterSpacing === "normal" ? 0 : Math.round(parseFloat(style.letterSpacing) / size * 100) / 100;
            const name = (node.innerText ?? "").trim().slice(0, 24);
            const afterSystem = want.after && [...node.parentElement.children].some(other => other.matches(".interview-header-system") && shown(other));
            if (!(afterSystem ? want.after : want.weight).includes(weight)) {
                out.push({ rule: "every text is its level's weight", detail: level + ": " + name + " is " + weight + ", the table " + want.weight.join(" or ") });
                break;
            }
            if (want.caps !== null && caps !== want.caps) {
                out.push({ rule: "every text is its level's case", detail: level + ": " + name + (caps ? " is in capitals" : " is not in capitals") });
                break;
            }
            const wantSpacing = afterSystem ? want.afterSpacing : want.spacing;
            if (Math.abs(spacing - wantSpacing) > 0.011) {
                out.push({ rule: "every text is its level's letter spacing", detail: level + ": " + name + " is " + spacing + "em, the table " + wantSpacing + "em" });
                break;
            }
        }
    }
    return out;
}

/** SQUARE (Design 2 s4, the closed set's "Square" and the Heights' "Square": `--control-square`, 44 x 44, a 2-3 digit value with its unit after it, the value
 *  centred; Design 7 TXT.SQR.001.005): every square cell on the page or its top layer is as wide as it is high, the token's size, its value centred. */
export function measureSquareCells() {
    const want = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--control-square")) || 44;
    const out = [];
    for (const cell of document.querySelectorAll('.number-cell[data-size="square"], .brand-style .brand-size-input')) {
        if (!cell.getClientRects().length || cell.closest("[hidden], [aria-hidden='true']")) continue;
        const box = cell.getBoundingClientRect();
        const name = (cell.closest(".business-foundation-field, .brand-size-row, label")?.querySelector(".field-label")?.textContent ?? cell.getAttribute("aria-label") ?? "a square cell").trim().slice(0, 30);
        if (Math.abs(box.width - want) > 1 || Math.abs(box.height - want) > 1) {
            out.push({ rule: "a square cell is 44 x 44", detail: name + " is " + Math.round(box.width) + " x " + Math.round(box.height) });
        }
        if (getComputedStyle(cell).textAlign !== "center") {
            out.push({ rule: "a square cell's value is centred", detail: name + " is " + getComputedStyle(cell).textAlign });
        }
    }
    return out;
}

/** A LABEL OVER ITS TEXT BOX IS 6PX FROM IT BY ITS LETTERS (owner, 2026-12-09, item 23: "Free-text label to box gap", the phone's Imprint; Design 2 s3, "A label is
 *  6px from its control"): in the topmost layer, every label standing over its text box ends its words 4 to 8px over the box. */
export function measureLabelOverTextBox() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const out = [];
    for (const label of layer.querySelectorAll(".field-label")) {
        const box = label.nextElementSibling;
        if (!box || !box.matches("textarea") || !label.getClientRects().length || !box.getClientRects().length) continue;
        const range = document.createRange();
        range.selectNodeContents(label);
        const words = [...range.getClientRects()].filter(rect => rect.height > 0).pop();
        const top = box.getBoundingClientRect().top;
        if (!words || words.bottom > top) continue;
        const gap = top - words.bottom;
        if (gap < 4 || gap > 8) {
            out.push({ rule: "a label over its text box stands 6px over it", detail: (label.textContent ?? "").trim().slice(0, 30) + ": " + gap.toFixed(1) + "px" });
        }
    }
    return out;
}

/** NO LINE RUNS THROUGH WORDS (owner, 2026-12-09, item 21: "Why the dividing line exists here, and intersects the text?", the phone's Values & Principles; Design 2
 *  s8, "Dividers": a vertical line runs between two columns, never over one): in the topmost layer, no vertical divider -- a grid's ::before or a layer's own
 *  1px ground line -- crosses a line of words. */
export function measureLineThroughText() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const lines = [];
    const box = layer.getBoundingClientRect();
    const ground = getComputedStyle(layer);
    if (/gradient/.test(ground.backgroundImage) && ground.backgroundSize.startsWith("1px")) {
        // (Where it is drawn: its first layer's place and height -- the Value Proposition's columns' line runs on from under its lists, 492px down, never
        // through the title above them.)
        const y = parseFloat((ground.backgroundPosition.split(",")[0].trim().split(/\s+/)[1]) ?? "0") || 0;
        const tall = (ground.backgroundSize.split(",")[0].trim().split(/\s+/)[1]) ?? "100%";
        const less = /calc\(100% - ([\d.]+)px\)/.exec(tall);
        const height = less ? box.height - parseFloat(less[1]) : tall.endsWith("px") ? parseFloat(tall) : box.height;
        lines.push({ x: box.left + box.width / 2, top: box.top + y, bottom: box.top + y + height });
    }
    const own = getComputedStyle(layer, "::after");
    if (own.content !== "none" && own.display !== "none" && own.position === "absolute" && parseFloat(own.borderLeftWidth) > 0 && own.borderLeftStyle !== "none") {
        lines.push({ x: own.left.endsWith("%") ? box.left + box.width * parseFloat(own.left) / 100 : box.left + parseFloat(own.left), top: box.top, bottom: box.bottom });
    }
    for (const node of layer.querySelectorAll("*")) {
        if (!node.getClientRects().length) continue;
        const before = getComputedStyle(node, "::before");
        if (before.content === "none" || before.display === "none" || before.position !== "absolute" || !(parseFloat(before.borderLeftWidth) > 0) || before.borderLeftStyle === "none") continue;
        const b = node.getBoundingClientRect();
        const x = before.left.endsWith("%") ? b.left + b.width * parseFloat(before.left) / 100 : b.left + parseFloat(before.left);
        lines.push({ x, top: b.top + (parseFloat(before.top) || 0), bottom: b.bottom - (parseFloat(before.bottom) || 0) });
    }
    if (!lines.length) {
        return [];
    }
    const out = [];
    const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text && out.length < 3; text = walker.nextNode()) {
        if (!text.textContent.trim() || !text.parentElement?.getClientRects().length || getComputedStyle(text.parentElement).visibility === "hidden") continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        for (const rect of range.getClientRects()) {
            const line = lines.find(line => rect.left + 2 < line.x && rect.right - 2 > line.x && rect.top < line.bottom && rect.bottom > line.top);
            if (line) {
                out.push({ rule: "no dividing line runs through words", detail: "\"" + text.textContent.trim().slice(0, 30) + "\" at x " + Math.round(line.x) });
                break;
            }
        }
    }
    return out;
}

/** A CARD'S FIGURE TILES KEEP THE CARD'S GAPS (owner, 2026-12-09, item 11: "Cost of each Offering card: gaps"; Design 2 s4, round 16, "Fields under a layer's
 *  title band stand 12px under it"; "One margin: 12px"): in the topmost floating card, figure tiles standing straight under its title band start 12px under
 *  it, and where the card has no x they end 12px from its right edge, as they start 12px from its left. */
export function measureCardFigures() {
    const card = [...document.querySelectorAll(".floating-card-body .business-foundation-card")].filter(node => node.getClientRects().length).pop();
    const tiles = card && [...card.children].find(node => node.matches(".financial-tiles") && node.getClientRects().length);
    const head = card && [...card.children].find(node => node.matches(".strategy-box-head"));
    if (!tiles || !head || tiles.previousElementSibling !== head) {
        return [];
    }
    const out = [];
    const t = tiles.getBoundingClientRect(), h = head.getBoundingClientRect(), c = card.getBoundingClientRect();
    const rule = "a card's figure tiles stand 12px under its title band and 12px from its sides";
    if (Math.abs(t.top - h.bottom - 12) > 1.5) {
        out.push({ rule, detail: "under the title band: " + Math.round(t.top - h.bottom) + "px" });
    }
    if (!head.querySelector(".strategy-box-remove") && Math.abs(c.right - t.right - (t.left - c.left)) > 1.5) {
        out.push({ rule, detail: "left " + Math.round(t.left - c.left) + "px, right " + Math.round(c.right - t.right) + "px" });
    }
    return out;
}

/** A CARD'S FIGURES ARE PART OF ITS CARD (owner, 2026-12-15: "I do not like these windows in the dialogue and floating cards, they should integrate organically
 *  in the card's part"; Design 2 s4, "A card's figures are rows of the card"): in the topmost layer, no figure (FigureTiles) is drawn as a box of its own -- no
 *  ground of its own, no rounded corner, no shadow, no side edge. */
export function measureFiguresInCard() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const rule = "a card's figures are rows of the card, never boxes of their own";
    const out = [];
    for (const tile of [...layer.querySelectorAll(".financial-tile, .financial-stream-result")].filter(node => node.getClientRects().length)) {
        const style = getComputedStyle(tile);
        const ground = style.backgroundColor !== "rgba(0, 0, 0, 0)" && !/\/ 0\)$/.test(style.backgroundColor);
        const round = parseFloat(style.borderTopLeftRadius) > 0;
        const shadow = style.boxShadow !== "none";
        const sides = parseFloat(style.borderLeftWidth) > 0 || parseFloat(style.borderRightWidth) > 0;
        if (ground || round || shadow || sides) {
            const name = (tile.querySelector(".financial-tile-label")?.textContent || tile.textContent || "").trim().slice(0, 40);
            out.push({ rule, detail: name + ": " + [ground && "ground", round && "rounded", shadow && "shadow", sides && "side edges"].filter(Boolean).join(", ") });
        }
    }
    return out;
}

/** A SHARE TABLE FITS ITS DIALOG AND READS WITH THE FIGURES ABOVE IT (owner, 2026-12-17, "I can see some glitches happening", the Costs dialog; Design 2 s14,
 *  "Costs by group"): in the topmost layer, each share table (ShareTable) is at most 560px wide, as a card's figures are, and nothing of it scrolls out of sight
 *  (its Share column was cut in a laptop window of 1280). */
export function measureShareTableFits() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const rule = "a share table fits its dialog, at most 560px wide";
    const out = [];
    for (const box of [...layer.querySelectorAll(".financial-share-table")].filter(node => node.getClientRects().length)) {
        const width = box.getBoundingClientRect().width;
        const name = (box.querySelector(".financial-total")?.textContent || box.dataset.anchor || "a share table").trim().slice(0, 40);
        if (width > 560.5) {
            out.push({ rule, detail: name + ": " + Math.round(width) + "px wide" });
        }
        if (box.scrollWidth > box.clientWidth + 1) {
            out.push({ rule, detail: name + ": " + (box.scrollWidth - box.clientWidth) + "px scroll out of sight" });
        }
    }
    return out;
}

/** A TITLE BAND IS NEVER RUN INTO BY A BAND OF ITS COLOUR (owner, 2026-12-09, item 10: "Apply the coloured-bands design system to every card", the Revenue
 *  Streams title band running into the Price band; Design 2 s8, "A card's parts, their use and their tint": the first band under a title band stands on the ground,
 *  and two bands of one tint never touch): in the topmost layer, whatever stands right under a card's or dialog's title band, side to side, is not painted
 *  in the title band's colour. */
export function measureTitleBandApart() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden" && node.getBoundingClientRect().height > 0;
    const paint = node => getComputedStyle(node).backgroundColor;
    const clear = colour => colour === "rgba(0, 0, 0, 0)" || /\/ 0\)$/.test(colour);
    const out = [];
    for (const title of [...layer.querySelectorAll("[data-part~=\"card-title\"], [data-part~=\"dialog-title\"]")].filter(shown)) {
        const colour = paint(title);
        if (clear(colour)) {
            continue;
        }
        const box = title.getBoundingClientRect();
        const next = [...layer.querySelectorAll("*")].find(node => {
            if (!shown(node) || title.contains(node) || node.contains(title) || clear(paint(node))) return false;
            const b = node.getBoundingClientRect();
            return Math.abs(b.top - box.bottom) <= 2 && b.width >= box.width - 8 && b.left < box.left + 8;
        });
        if (next && paint(next) === colour) {
            out.push({ rule: "nothing under a title band wears its colour", detail: (next.innerText ?? "").trim().split("\n")[0].slice(0, 30) + " under " + (title.innerText ?? "").trim().split("\n")[0].slice(0, 30) });
        }
    }
    return out;
}

/** THE DIVIDERS OF A CARD (owner, 2026-12-08: "Whenever there is a vertical dividing line (dividing a card into 2 pieces; there are 2 titles), it should be from
 *  edge to edge"; "The dividing lines should have the same thickness"; Design 2 s8, "Dividers"): in the topmost layer, a vertical line between two columns that each
 *  open with a title runs from the card's top edge to its foot; every dividing line -- the vertical ones and the lines between bands -- is 1px, in one tone. */
export function measureDividers() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const out = [];
    const card = layer.getBoundingClientRect();
    const edge = parseFloat(getComputedStyle(layer).borderTopWidth) || 0;
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    // (A column drawn as "display: contents" stands for its first drawn child.)
    const drawn = column => column && getComputedStyle(column).display === "contents" ? [...column.children].find(shown) : column;
    // (A column that opens with a title: its first title band stands at the column's top.)
    const titled = given => { const column = drawn(given); if (!column || !shown(column)) return false; const head = [...column.querySelectorAll(".business-engagement-section-head, [data-part~=\"dialog-title\"]")].find(shown); return !!head && Math.abs(head.getBoundingClientRect().top - column.getBoundingClientRect().top) <= 2; };
    const lines = [];
    for (const node of layer.querySelectorAll("*")) {
        if (!shown(node) || node.closest(".section-tile, input, textarea, select, button, .numbered-list")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        // (A line drawn by the grid's own ::before, down the middle of its two columns.)
        const before = getComputedStyle(node, "::before");
        if (before.content !== "none" && before.display !== "none" && before.position === "absolute" && parseFloat(before.borderLeftWidth) > 0 && before.borderLeftStyle !== "none") {
            const columns = [...node.children].map(drawn).filter(column => column && shown(column));
            const left = before.left.endsWith("%") ? box.left + box.width * parseFloat(before.left) / 100 : box.left + parseFloat(before.left);
            const top = box.top + (parseFloat(before.top) || 0), bottom = box.bottom - (parseFloat(before.bottom) || 0);
            // (The line drawn whole by the layer's own ground, a 1px gradient down its middle: the line runs from the layer's top edge to its foot.)
            const ground = getComputedStyle(layer);
            const whole = /gradient/.test(ground.backgroundImage) && ground.backgroundSize.startsWith("1px") && Math.abs(card.left + card.width / 2 - left) <= 1.5;
            const foot = whole ? card.bottom - edge : bottom;
            lines.push({ x: left, top: whole ? Math.min(top, card.top + edge) : top, bottom: Math.max(bottom, foot), width: parseFloat(before.borderLeftWidth), colour: before.borderLeftColor, titled: columns.length === 2 && columns.every(titled), name: (columns[0]?.innerText ?? "").trim().split("\n")[0].slice(0, 24) + " | " + (columns[1]?.innerText ?? "").trim().split("\n")[0].slice(0, 24) });
        }
        // (A line drawn as the second column's left edge.)
        const style = getComputedStyle(node);
        if (node.matches(".legal-entity-field") && parseFloat(style.borderLeftWidth) > 0 && style.borderLeftStyle !== "none" && node.previousElementSibling && box.height > 40 && Math.abs(node.previousElementSibling.getBoundingClientRect().top - box.top) < 2) {
            lines.push({ x: box.left, top: box.top, bottom: box.bottom, width: parseFloat(style.borderLeftWidth), colour: style.borderLeftColor, titled: titled(node) && titled(node.previousElementSibling), name: (node.previousElementSibling.innerText ?? "").trim().split("\n")[0].slice(0, 24) + " | " + (node.innerText ?? "").trim().split("\n")[0].slice(0, 24) });
        }
    }
    // (The line a two-column dialog draws as its own ::after, from its top edge to its foot, down the middle of its pair grid.)
    const own = getComputedStyle(layer, "::after");
    if (own.content !== "none" && own.display !== "none" && own.position === "absolute" && parseFloat(own.borderLeftWidth) > 0 && own.borderLeftStyle !== "none") {
        const grid = [...layer.querySelectorAll(".legal-entity-grid-pairs")].find(shown);
        const columns = grid ? [...grid.children].map(drawn).filter(column => column && shown(column)) : [];
        const left = own.left.endsWith("%") ? card.left + edge + (card.width - 2 * edge) * parseFloat(own.left) / 100 : card.left + edge + parseFloat(own.left);
        lines.push({ x: left, top: card.top + edge + (parseFloat(own.top) || 0), bottom: card.bottom - edge - (parseFloat(own.bottom) || 0), width: parseFloat(own.borderLeftWidth), colour: own.borderLeftColor, titled: columns.length === 2 && columns.every(titled), name: (columns[0]?.innerText ?? "").trim().split("\n")[0].slice(0, 24) + " | " + (columns[1]?.innerText ?? "").trim().split("\n")[0].slice(0, 24) });
    }
    // (The lines between bands: a band's top edge, the card's divider tone.)
    const bands = [...layer.querySelectorAll(".legal-entity-org-section, .legal-entity-org-section + .legal-entity-org-section")].filter(node => shown(node) && parseFloat(getComputedStyle(node).borderTopWidth) > 0 && !["none", "double"].includes(getComputedStyle(node).borderTopStyle));
    const tone = bands.length ? getComputedStyle(bands[0]).borderTopColor : null;
    for (const band of bands) {
        const width = parseFloat(getComputedStyle(band).borderTopWidth);
        if (Math.abs(width - 1) > 0.25) {
            out.push({ rule: "every dividing line in a card is 1px, in one tone", detail: (band.innerText ?? "").trim().split("\n")[0].slice(0, 30) + ": a band's line " + width + "px" });
        }
    }
    // (A question's groups after its first open under a 1px line from side to side of the question's band: same question, one ground.)
    for (const head of layer.querySelectorAll(".radio-choice > :is(.radio-choice-heading, .business-tick-heading):not(:first-child)")) {
        if (!shown(head)) {
            continue;
        }
        const style = getComputedStyle(head), box = head.getBoundingClientRect();
        const band = head.closest(".legal-entity-org-section, .optional-field, .legal-entity-field") ?? head.parentElement;
        const room = band.getBoundingClientRect();
        if (Math.abs(parseFloat(style.borderTopWidth) - 1) > 0.25 || style.borderTopStyle === "none" || Math.abs(box.left - room.left) > 1 || Math.abs(box.right - room.right) > 1) {
            out.push({ rule: "a question's groups stand apart by a line from side to side, on one ground", detail: (head.textContent ?? "").trim().slice(0, 30) + ": line " + style.borderTopWidth + " " + style.borderTopStyle + ", " + Math.round(box.left) + "-" + Math.round(box.right) + " in " + Math.round(room.left) + "-" + Math.round(room.right) });
        }
    }
    const seen = new Set();
    for (const line of lines) {
        const key = Math.round(line.x) + ":" + Math.round(line.top);
        if (seen.has(key)) {
            continue;
        }
        seen.add(key);
        if (Math.abs(line.width - 1) > 0.25 || (tone && line.colour !== tone)) {
            out.push({ rule: "every dividing line in a card is 1px, in one tone", detail: line.name + ": " + line.width + "px " + line.colour + (tone ? ", the bands' lines " + tone : "") });
        }
        // (Its foot: the card's, or the top of a foot band the layer keeps under its body for the Back -- a phone sideways, 60px.)
        const room = parseFloat(getComputedStyle(layer).paddingBottom) || 0;
        const foot = card.bottom - edge - (room > 12 ? room : 0);
        if (line.titled && (line.top > card.top + edge + 1 || line.bottom < foot - 1)) {
            out.push({ rule: "a vertical line between two titled halves runs from the card's top edge to its foot", detail: line.name + ": " + Math.round(line.top - card.top) + "px from the top, " + Math.round(foot - line.bottom) + "px from the foot" });
        }
    }
    return out;
}

/** Every "i" in the topmost layer answers a tap: none disabled (a locked card's disabled fieldset disabled its "i"s; owner, 2026-12-03, "check the i how react on tapping"). */
export function measureInfoEnabled() {
    const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(node => node.getClientRects().length).pop() ?? document.body;
    return [...layer.querySelectorAll(".info-note-button")].filter(node => node.getClientRects().length && node.matches(":disabled")).map(node => ({ rule: "every \"i\" answers a tap", detail: (node.getAttribute("aria-label") ?? "").slice(0, 40) }));
}

/** An arrow beside a title opens a list only; a title's words open from its "i" (owner, 2026-12-03: "Next to titles folded arrows should exist only if they provide
 *  a list like the segment. Existed arrows that provide information should change to i"; layout rules section 6, "The label arrow"). */
export function measureTitleArrows() {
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

/** A note reads as every note (Interface 9, section 5): 1.5 line spacing, paragraphs and lists 12px apart, upright, left-aligned. */
export function measureNoteType() {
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

/** Held sideways: the layer's Backs, its end, and (on the Roadmap) its width and bar names. */
export function measureSideways() {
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

/** On a phone: nothing of the topmost layer drawn past the screen's sides, its words on the screen, a card's Recorded 12px over the footer, a label beside its cell
 *  clear of it, a label over its cell 6px above it (was checkPhoneLayers, run.mjs; phone rounds 9 to 11). */
export function measurePhoneLayer() {
    const layer = [...document.querySelectorAll(".section-tile-overlay, .floating-card-host")].pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const found = [];
    // (A box that scrolls sideways on purpose -- a table, a strip of tiles -- keeps what it scrolls; the layer itself never does: a layer that scrolls sideways
    // has something past the screen's side (prove.mjs found the layer's own sideways scroll hid it).)
    const scrollsX = (element) => {
        for (let node = element.parentElement; node && node !== layer && node !== layer.parentElement && !node.matches(".section-tile-overlay, .floating-card-host, .floating-overlay"); node = node.parentElement) {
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
}

/** A phone's page at rest, read once (was checkPhonePages, run.mjs; phone round 5): its footer band, the reserve at its foot, the first row's gap under the title's
 *  rule, the page title's and the chapter titles' looks. */
export function readPhonePage() {
    const footer = document.querySelector(".workspace-footer");
    const style = footer ? getComputedStyle(footer) : null;
    const drawn = !!footer && footer.offsetHeight > 0 && style.display !== "none" && (style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.boxShadow !== "none");
    const shown = node => node.offsetWidth > 0 && node.offsetHeight > 0 && getComputedStyle(node).visibility !== "hidden";
    const holds = [...document.querySelectorAll(".workspace-footer button, .workspace-footer a, .bullet-rails .bullet-rail-dot, .bullet-rails .page-arrow")].some(shown);
    const main = document.querySelector("main.conversation-content");
    const reserve = main ? parseFloat(getComputedStyle(main).paddingBottom) : 0;
    // (The title's rule: the divider where it is drawn, else the title row's own bottom edge -- on a phone the divider is hidden and the header's edge is the
    // rule, so the gap was never measured there until prove.mjs found it.)
    const divider = document.querySelector(".interview-divider");
    const header = document.querySelector(".interview-header");
    const rule = divider && divider.offsetWidth > 0 ? divider : header && parseFloat(getComputedStyle(header).borderBottomWidth) > 0 ? header : null;
    const tiles = [...document.querySelectorAll(".section-tiles-quad .section-tile, .business-foundation-input:has(.section-tiles-quad) > .card-title-block .answer-column-label-text, .segment-chapter:not([hidden]) .tiles-frame-head .business-foundation-frame-name, .answer-columns.business-capability .business-capability-tiles-section:not(.segment-chapter, .segment-chapter *) > .tiles-frame-head .field-group-title")]
        // (A System page's chapter title on a phone (Definition, Purpose...): its letters are the first row, as a Segment's name is -- its 28px line box stands
        // 3px over them.)
        .map(tile => { if (!tile.matches(".field-group-title")) return tile.getBoundingClientRect(); const words = document.createRange(); words.selectNodeContents(tile); return words.getBoundingClientRect(); }).filter(box => box.width > 0);
    const span = [...document.querySelectorAll(".interview-header h1 > span")].find(node => node.getClientRects().length > 0 && node.textContent.trim());
    const heads = [...document.querySelectorAll(".business-foundation-input .answer-column-label, .segment-chapter:not([hidden]) .tiles-frame-head .field-group-title, .answer-columns.business-capability .business-capability-tiles-section:not(.segment-chapter, .segment-chapter *) > .tiles-frame-head .field-group-title")].filter(node => node.getClientRects().length > 0);
    return {
        emptyBand: drawn && !holds,
        reserve,
        holds,
        firstGap: rule && rule.offsetWidth > 0 && tiles.length > 0 ? Math.round(Math.min(...tiles.map(box => box.top)) - rule.getBoundingClientRect().bottom) : null,
        title: span ? getComputedStyle(span).fontSize + " " + getComputedStyle(span).fontWeight : null,
        chapter: heads.map(node => getComputedStyle(node).fontSize)
    };
}

/** A phone's topmost layer, upright (rounds 5, 6 and 8): the screen itself -- side to side, from the header's foot, no frame --; its Back the arrow alone; a
 *  dialog's tiles two a row; an open answer at least two lines tall. */
export function measurePhoneScreen() {
    const found = [];
    const host = [...document.querySelectorAll(".section-tile-overlay > .section-tile-dialog, .floating-card-host")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!host || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return found;
    }
    const box = host.getBoundingClientRect();
    const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 64;
    const name = (host.getAttribute("aria-label") ?? host.querySelector("[data-top-title]")?.textContent ?? "").trim().slice(0, 40);
    if (Math.abs(box.left) > 1 || Math.abs(box.right - innerWidth) > 1) {
        found.push({ rule: "a phone's layer runs side to side", detail: name + ": " + Math.round(box.left) + " to " + Math.round(box.right) + " of " + innerWidth });
    }
    if (Math.abs(box.top - header) > 1 && host.closest(".section-tile-overlay, .floating-overlay, body").scrollTop === 0) {
        found.push({ rule: "a phone's layer starts at the header's foot", detail: name + ": its top " + Math.round(box.top) + ", the header's foot " + Math.round(header) });
    }
    const style = getComputedStyle(host);
    const seen = colour => !(colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour));
    const edge = ["Top", "Right", "Bottom", "Left"].some(side => parseFloat(style["border" + side + "Width"]) > 0 && style["border" + side + "Style"] !== "none" && seen(style["border" + side + "Color"]));
    if (edge || style.boxShadow !== "none" || parseFloat(style.borderTopLeftRadius) > 0) {
        found.push({ rule: "a phone's layer draws no frame", detail: name + ": " + [edge ? "an edge" : "", style.boxShadow !== "none" ? "a shadow" : "", parseFloat(style.borderTopLeftRadius) > 0 ? "round corners" : ""].filter(Boolean).join(", ") });
    }
    for (const back of [...document.querySelectorAll(".layer-top-back")].filter(node => node.getClientRects().length && host.contains(node) || node.parentElement === host.parentElement)) {
        if (back.innerText.trim()) {
            found.push({ rule: "upright, a Back shows its arrow alone", detail: name + ": \"" + back.innerText.trim().slice(0, 20) + "\"" });
        }
        if (!(back.getAttribute("aria-label") ?? back.textContent ?? "").trim()) {
            found.push({ rule: "upright, a Back keeps its name for assistive technology", detail: name });
        }
    }
    if (host.matches(".section-tile-dialog")) {
        // (The square tiles: a bar tile, the Roadmap's, stands on a row of its own.)
        const tiles = [...host.querySelectorAll(".section-tile")].filter(tile => tile.getClientRects().length && !tile.closest(".floating-card-host") && Math.abs(tile.getBoundingClientRect().width - tile.getBoundingClientRect().height) < 2);
        const lefts = [...new Set(tiles.map(tile => Math.round(tile.getBoundingClientRect().left)))];
        if (tiles.length >= 2 && lefts.length !== 2) {
            found.push({ rule: "a dialog's tiles stand two a row on an upright phone", detail: name + ": " + lefts.length + " a row" });
        }
    }
    for (const field of host.querySelectorAll("textarea.interview-input:not(.card-name-input)")) {
        if (!field.getClientRects().length || field.closest(".option-picker, [data-one-line]") || field.rows === 1 && field.matches("[data-single-line], .single-line")) {
            continue;
        }
        const line = parseFloat(getComputedStyle(field).lineHeight) || parseFloat(getComputedStyle(field).fontSize) * 1.4;
        const inner = field.clientHeight - parseFloat(getComputedStyle(field).paddingTop) - parseFloat(getComputedStyle(field).paddingBottom);
        if (inner < line * 2 - 1) {
            found.push({ rule: "an open answer starts two lines tall", detail: (field.getAttribute("aria-label") ?? "").slice(0, 40) + ": " + Math.round(inner) + "px for a " + Math.round(line) + "px line" });
        }
    }
    return found.slice(0, 8);
}

/** A phone's page, upright (rounds 4, 6 and 12): its band 48px; only the tiles coloured (the chapters on the page's ground); scrolled to its end, the last
 *  chapter's tiles 12px over the band. */
export function measurePhonePageLook() {
    const found = [];
    const band = document.querySelector(".workspace-footer");
    if (band && band.getClientRects().length && getComputedStyle(band).display !== "none" && band.offsetHeight > 0 && Math.abs(band.offsetHeight - 48) > 0.5) {
        found.push({ rule: "a phone's page band is 48px", detail: band.offsetHeight + "px" });
    }
    const ground = getComputedStyle(document.body).backgroundColor;
    const clear = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || colour === ground;
    for (const chapter of document.querySelectorAll(".page-group, .segment-chapter, .business-foundation-input:has(.section-tiles-quad), .column-tiles-page")) {
        if (chapter.getClientRects().length && !clear(getComputedStyle(chapter).backgroundColor)) {
            found.push({ rule: "on a phone only the tiles are coloured on a page", detail: String(chapter.className).split(" ")[0] + ": " + getComputedStyle(chapter).backgroundColor });
        }
    }
    const tiles = [...document.querySelectorAll(".section-tile")].filter(tile => tile.getClientRects().length && !tile.closest(".section-tile-overlay, .floating-card-host"));
    // (Only a page that scrolls: a short page stands its tiles at its top, the band at the screen's foot.)
    if (band && band.getClientRects().length && band.offsetHeight > 0 && tiles.length && document.scrollingElement.scrollHeight > innerHeight + 1) {
        const scroller = document.scrollingElement;
        const before = scroller.scrollTop;
        scroller.scrollTop = scroller.scrollHeight;
        const last = Math.max(...tiles.map(tile => tile.getBoundingClientRect().bottom));
        const gap = Math.round(band.getBoundingClientRect().top - last);
        scroller.scrollTop = before;
        if (gap < 11 || gap > 26) {
            found.push({ rule: "scrolled to its end, a phone's page stands its last tiles 12px over the band", detail: gap + "px (12px, and the chapter's own 12px padding and edge where it runs to the band)" });
        }
    }
    return found;
}


/** On an upright phone every Back arrow is one size, the page title's 24px (rounds 14 and 15), and a layer's title is the page title's size, --font-h2 (round 23). */
export function measurePhoneBackAndTitle() {
    const found = [];
    for (const arrow of document.querySelectorAll(".back-arrow")) {
        const box = arrow.getBoundingClientRect();
        if (!box.width || getComputedStyle(arrow).visibility === "hidden" || box.bottom < 0 || box.top > innerHeight) {
            continue;
        }
        if (Math.abs(box.width - 24) > 0.5 && Math.abs(box.height - 24) > 0.5) {
            found.push({ rule: "every Back arrow on an upright phone is 24px", detail: (arrow.closest("[aria-label]")?.getAttribute("aria-label") ?? "Back") + ": " + box.width.toFixed(1) + " x " + box.height.toFixed(1) });
        }
    }
    const host = [...document.querySelectorAll(".section-tile-overlay > .section-tile-dialog, .floating-card-host")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    const title = host && [...host.querySelectorAll("[data-top-title]")].find(node => node.getClientRects().length);
    if (title) {
        const ruler = document.createElement("span");
        ruler.style.cssText = "position:absolute;visibility:hidden;font-size:var(--font-h2)";
        document.body.append(ruler);
        const h2 = parseFloat(getComputedStyle(ruler).fontSize);
        ruler.remove();
        const words = [title, ...title.querySelectorAll("*")].filter(node => node.childNodes.length && [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim()));
        const size = parseFloat(getComputedStyle(words[0] ?? title).fontSize);
        if (Number.isFinite(h2) && Math.abs(size - h2) > 0.5) {
            found.push({ rule: "a layer's title on an upright phone is the page title's size", detail: (title.textContent ?? "").trim().slice(0, 30) + ": " + size + "px, the page title " + h2 + "px" });
        }
    }
    return found;
}


/** A phone's rails (Design 2 s4, "A phone's band, arrows and Back"): a rail lying across the band spreads its bullets evenly; one of a single bullet shows no arrows. */
export function measurePhoneRails() {
    const found = [];
    for (const rail of document.querySelectorAll(".carousel-rail, .bullet-rail")) {
        if (!rail.getClientRects().length || getComputedStyle(rail).visibility === "hidden") {
            continue;
        }
        const dots = [...rail.querySelectorAll(".bullet-rail-item")].filter(dot => dot.getClientRects().length).map(dot => dot.getBoundingClientRect());
        const across = dots.length > 1 && dots.every(dot => Math.abs(dot.top - dots[0].top) < 2);
        if (across && dots.length >= 3) {
            const centres = dots.map(dot => dot.left + dot.width / 2).sort((a, b) => a - b);
            const steps = centres.slice(1).map((centre, at) => centre - centres[at]);
            if (Math.max(...steps) - Math.min(...steps) > 1.5) {
                found.push({ rule: "a phone's rail spreads its bullets evenly", detail: (rail.getAttribute("aria-label") ?? "a rail") + ": " + steps.map(Math.round).join(", ") + "px apart" });
            }
        }
        if (dots.length === 1) {
            const arrows = [...(rail.closest(".carousel-rail-band, .workspace-footer, .section-tile-overlay, .floating-card-host") ?? rail).querySelectorAll(".page-arrow, .carousel-arrow")].filter(arrow => arrow.getClientRects().length && getComputedStyle(arrow).visibility !== "hidden");
            if (arrows.length) {
                found.push({ rule: "a list of one shows no arrows", detail: (rail.getAttribute("aria-label") ?? "a rail") + ": " + arrows.length + " arrows" });
            }
        }
    }
    return found;
}


/** A FOOT BAND TAKES THE TAP ON ITS GROUND (WCAG 2.2, 2.5.8; Design 2 s4, "The phone rail"): where a layer's rail is the band across the window's foot (an
 *  upright phone, a tablet held upright), the band is drawn over the layer's foot, so a tap on its ground lands on the band, never on what scrolled under it
 *  (nightly issues 507 and 513: the SWOT's "i" at 768 hidden under the band took the tap). Read on the band's top strip, clear of its dots and arrows. */
export function measureFootBandTakesTap() {
    const out = [];
    const rule = "a foot band takes the tap on its ground";
    for (const band of document.querySelectorAll(".carousel-rail.carousel-rail-tab")) {
        const r = band.getBoundingClientRect();
        if (!band.getClientRects().length || getComputedStyle(band).position !== "fixed" || r.width < window.innerWidth * 0.9 || r.bottom < window.innerHeight - 2) {
            continue;
        }
        // (A band under a higher layer -- the Roadmap turned over its Strategic Period -- is not the band shown: its own dot takes no tap there.)
        const dot = band.querySelector(".bullet-rail-dot")?.getBoundingClientRect();
        if (!dot || !band.contains(document.elementFromPoint((dot.left + dot.right) / 2, (dot.top + dot.bottom) / 2))) {
            continue;
        }
        const y = r.top + 3;
        for (const share of [0.3, 0.5, 0.7]) {
            const x = r.left + r.width * share;
            const hit = document.elementFromPoint(x, y);
            if (hit && !band.contains(hit) && !hit.closest(".carousel-arrow, .page-arrow, .back-button, .carousel-rail-back")) {
                out.push({ rule, detail: "a tap at " + Math.round(x) + ", " + Math.round(y) + " on the band lands on " + (hit.getAttribute("aria-label") || hit.className || hit.tagName) });
                break;
            }
        }
    }
    return out;
}

/** THE PHONE RAIL, ONE PART (Design 2 s4, "The phone rail"; owner, 2026-12-08: "It should consist of 2 arrows and at least 2 bullets. The arrows should fit in the mobile,
 *  be in a fixed place, having the proper margins. The bullets should have minimum gap between them and the arrows, and spread equally in the dedicated space. Arrows
 *  and bullets should be align."; "Always, you should check the alignment and intersection between components, and fields."): the rail the person sees -- the
 *  topmost layer's, else the page's -- read from what is drawn on top: two arrows and two bullets or more, on one line (the band's middle upright, one upright line
 *  at the right held sideways), the arrows at their fixed place, 16px in from the screen's edge, the bullets evenly apart, 12px or more from each other and 24px or
 *  more from the arrows, as far from the one arrow as from the other; nothing of the page or the layer shows under an arrow or a bullet. */
export function measurePhoneRail() {
    const found = [];
    const sideways = matchMedia("(orientation: landscape) and (max-height: 479px)").matches;
    if (!sideways && !matchMedia("(max-width: 600px) and (orientation: portrait)").matches) {
        return found;
    }
    const onTop = node => {
        const box = node.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0 || getComputedStyle(node).visibility === "hidden") {
            return false;
        }
        const x = Math.min(innerWidth - 1, Math.max(0, box.left + box.width / 2));
        const y = Math.min(innerHeight - 1, Math.max(0, box.top + box.height / 2));
        const hit = document.elementFromPoint(x, y);
        return box.right > 0 && box.left < innerWidth && box.bottom > 0 && box.top < innerHeight && !!hit && (hit === node || node.contains(hit) || hit.contains(node));
    };
    const arrows = [...document.querySelectorAll(".page-arrow[data-direction]")].filter(onTop);
    const dots = [...document.querySelectorAll(".bullet-rail-dot")].filter(onTop);
    if (!arrows.length && dots.length < 2) {
        return found;
    }
    const name = (dots[0] ?? arrows[0]).closest("nav")?.getAttribute("aria-label") ?? (arrows[0]?.closest(".section-tile-overlay, .floating-overlay") ? "a layer's rail" : "the page's rail");
    const fail = (rule, detail) => found.push({ rule, detail: name + ": " + detail });
    const previous = arrows.filter(arrow => arrow.dataset.direction === "previous");
    const next = arrows.filter(arrow => arrow.dataset.direction === "next");
    if (previous.length !== 1 || next.length !== 1 || dots.length < 2) {
        fail("a phone's rail is two arrows and two bullets or more", previous.length + " previous, " + next.length + " next arrows, " + dots.length + " bullets on view");
        return found;
    }
    const centre = node => { const box = node.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2, box }; };
    const [a, z] = [centre(previous[0]), centre(next[0])];
    const points = dots.map(centre).sort((one, two) => sideways ? one.y - two.y : one.x - two.x);
    // (One line: the arrows' and the bullets' middles.)
    const line = sideways ? a.x : a.y;
    const off = [z, ...points].map(point => Math.round(((sideways ? point.x : point.y) - line) * 10) / 10).filter(gap => Math.abs(gap) > 1);
    if (off.length) {
        fail("a phone's rail stands on one line", "off the previous arrow's line by " + off.join(", ") + "px");
    }
    // (The arrows at their fixed place: 16px in from the screen's sides upright; held sideways at the right, 16px in.)
    const glyph = 24;
    const inset = sideways ? [innerWidth - (a.x + glyph / 2), innerWidth - (z.x + glyph / 2)] : [a.x - glyph / 2, innerWidth - (z.x + glyph / 2)];
    if (inset.some(gap => Math.abs(gap - 16) > 1.5)) {
        fail("a phone's rail arrows stand 16px in from the screen's edge", inset.map(Math.round).join(", ") + "px");
    }
    if (sideways ? a.y > z.y : a.x > z.x) {
        fail("a phone's rail is two arrows and two bullets or more", "the previous arrow after the next");
    }
    // (The bullets: evenly apart, 12px or more between them, 24px or more from the arrows and as far from one as from the other.)
    const lead = sideways ? points[0].box.top - a.box.bottom : points[0].box.left - (a.x + glyph / 2);
    const tail = sideways ? z.box.top - points[points.length - 1].box.bottom : (z.x - glyph / 2) - points[points.length - 1].box.right;
    const steps = points.slice(1).map((point, at) => (sideways ? point.y - points[at].y : point.x - points[at].x));
    const between = points.slice(1).map((point, at) => (sideways ? point.box.top - points[at].box.bottom : point.box.left - points[at].box.right));
    // (A list with more bullets than its room scrolls: its bullets from its start at their least gap, the last ones cut at its end -- the spread is not asked.)
    const list = dots[0].closest(".bullet-rail-list");
    const scrolls = !!list && (list.scrollHeight > list.clientHeight + 1 || list.scrollWidth > list.clientWidth + 1);
    if (!scrolls && (Math.max(...steps) - Math.min(...steps) > 1.5 || Math.abs(lead - tail) > 3)) {
        fail("a phone's rail spreads its bullets evenly between its arrows", "steps " + steps.map(Math.round).join(", ") + "px, " + Math.round(lead) + "px after the previous arrow, " + Math.round(tail) + "px before the next");
    }
    // (A scrolling list's bullets are cut at its ends: its own ends keep the 24px.)
    const ends = scrolls ? (() => { const box = list.getBoundingClientRect(); return sideways ? [box.top - a.box.bottom, z.box.top - box.bottom] : [box.left - (a.x + glyph / 2), (z.x - glyph / 2) - box.right]; })() : [lead, tail];
    if (Math.min(...between) < 12 || Math.min(...ends) < 24) {
        fail("a phone's rail keeps its least gaps", Math.round(Math.min(...between)) + "px between bullets, " + Math.round(Math.min(...ends)) + "px to an arrow");
    }
    // (Nothing crosses the rail: with the rail's part out of the way, what stands under it is the band or the layer's ground, never a field, a tile or words.)
    const content = "input, textarea, select, button:not(.page-arrow):not(.bullet-rail-item), .section-tile, .field-label, label, p, li:not(.bullet-rail-list > li), h1, h2, h3, h4";
    // (What is drawn, not what takes the press: a band that lets the pointer through still covers what is under it, so it is hit while the rail is read.)
    const bands = [...document.querySelectorAll(".carousel-rail, .workspace-footer, .bullet-rail")].filter(band => getComputedStyle(band).pointerEvents === "none");
    bands.forEach(band => { band.dataset.railRead = band.style.pointerEvents; band.style.pointerEvents = "auto"; });
    for (const part of [...arrows, ...dots]) {
        const box = part.getBoundingClientRect();
        const was = part.style.visibility;
        const host = part.closest(".bullet-rail-item, .page-arrow") ?? part;
        const hostWas = host.style.visibility;
        host.style.visibility = "hidden";
        part.style.visibility = "hidden";
        const under = [[box.left + box.width / 2, box.top + box.height / 2], [box.left + 2, box.top + 2], [box.right - 2, box.bottom - 2]]
            .map(([x, y]) => document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, x)), Math.min(innerHeight - 1, Math.max(0, y))))
            .map(hit => hit?.closest(content))
            .find(hit => hit && !hit.closest(".bullet-rail, .carousel-rail, .workspace-footer"));
        part.style.visibility = was;
        host.style.visibility = hostWas;
        if (under) {
            fail("nothing of the page or the layer shows under a phone's rail", (part.classList.contains("page-arrow") ? "an arrow" : "a bullet") + " over " + under.tagName.toLowerCase() + "." + String(under.className).split(" ")[0] + " \"" + (under.getAttribute("aria-label") ?? under.textContent ?? "").trim().slice(0, 30) + "\"");
            break;
        }
    }
    bands.forEach(band => { band.style.pointerEvents = band.dataset.railRead; delete band.dataset.railRead; });
    return found;
}

/** The page tags' place (Design 2 s4, "The page tags' place"): where the page's rails stand at its sides, each starts 12px under the top of the chapter it stands
 *  against (a Segment's chapter included), the page at rest. */
export function measurePageTags() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const frame = [...document.querySelectorAll(".conversation-card :is(.business-foundation-card, .capability-systems-frame):not(.section-tile-dialog)")].filter(node => shown(node) && node.getBoundingClientRect().width > 300)[0];
    if (!frame || window.scrollY > 0) {
        return found;
    }
    const top = (frame.closest(".segment-chapter") ?? frame).getBoundingClientRect().top + 12;
    for (const rail of [...document.querySelectorAll(".bullet-rails .bullet-rail")].filter(shown)) {
        if (rail.closest(".workspace-footer, .carousel-rail-band")) {
            continue;
        }
        const off = rail.getBoundingClientRect().top - top;
        if (Math.abs(off) > 1.5) {
            found.push({ rule: "a page's rail starts 12px under its chapter's top", detail: (rail.getAttribute("aria-label") ?? "a rail") + ": " + Math.round(off + 12) + "px under" });
        }
    }
    return found;
}

/** A touch screen (Design 2 s4, "A touch screen"): read from the input; every small control presses over 44px on a touch screen, 24px with a mouse. */
export function measurePressArea() {
    const coarse = matchMedia("(pointer: coarse)").matches;
    const area = getComputedStyle(document.documentElement).getPropertyValue("--press-area").trim();
    const want = coarse ? "44px" : "24px";
    return area === want ? [] : [{ rule: "a small control presses over 44px on a touch screen, 24px with a mouse", detail: (coarse ? "touch" : "mouse") + ": " + (area || "no --press-area") }];
}

/** One rule for a screen's tiles (Design 2 s4): where one master tile of a page or a dialog is short of room, every one there shows its title alone. */
export function measureOneTileRule() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const scopeOf = node => node.closest(".section-tile-dialog, .conversation-card, .capability-tiles");
    const lists = [...document.querySelectorAll(".section-tile-list")].filter(list => !list.closest(".section-tiles-completed") && list.closest(".section-tile-slot") && shown(list.closest(".section-tile-slot")));
    for (const scope of new Set(lists.map(scopeOf).filter(Boolean))) {
        const own = lists.filter(list => scopeOf(list) === scope);
        if (!own.some(list => list.hasAttribute("data-room-short"))) {
            continue;
        }
        const showing = own.filter(list => !list.hasAttribute("data-no-room") && shown(list) && list.getBoundingClientRect().height > 0);
        if (showing.length) {
            const name = list => (list.closest(".section-tile-slot")?.querySelector(".section-tile")?.getAttribute("aria-label") ?? "a tile").split(",")[0].trim();
            found.push({ rule: "where one tile is short of room, every tile there shows its title alone", detail: showing.map(name).join(", ") + " still show their lists" });
        }
    }
    return found;
}

/** A dialog tile's symbol (Design 2 s4, "A dialog tile's symbol"): where a dialog's titles show their symbols (a touch screen, or titles that do not fit three across),
 *  each symbol is centred across its tile, at most 48px, and never nearer the tile's "+" than 12px. */
export function measureDialogSymbols() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const dialog = [...document.querySelectorAll(".section-tile-dialog[data-symbol-layout]")].filter(shown).pop();
    if (!dialog) {
        return found;
    }
    for (const symbol of [...dialog.querySelectorAll(".section-tile-slot > .section-tile .section-tile-title-symbol")].filter(shown)) {
        const tile = symbol.closest(".section-tile");
        const plus = tile.parentElement?.querySelector(":scope > .section-tile-plus");
        const name = (tile.getAttribute("aria-label") ?? "a tile").split(",")[0].trim();
        const mark = symbol.getBoundingClientRect();
        const box = tile.getBoundingClientRect();
        if (Math.max(mark.width, mark.height) > 48.5) {
            found.push({ rule: "a dialog tile's symbol is at most 48px, centred, 12px clear of its \"+\"", detail: name + ": " + Math.round(mark.width) + "px" });
        }
        if (Math.abs((mark.left + mark.right) / 2 - (box.left + box.right) / 2) > 1.5) {
            found.push({ rule: "a dialog tile's symbol is at most 48px, centred, 12px clear of its \"+\"", detail: name + ": " + Math.round((mark.left + mark.right) / 2 - (box.left + box.right) / 2) + "px off the middle" });
        }
        if (plus && shown(plus)) {
            const add = plus.getBoundingClientRect();
            const apart = Math.max(add.left - mark.right, mark.left - add.right, add.top - mark.bottom, mark.top - add.bottom);
            if (apart < 11.5) {
                found.push({ rule: "a dialog tile's symbol is at most 48px, centred, 12px clear of its \"+\"", detail: name + ": " + Math.round(apart) + "px from the \"+\"" });
            }
        }
    }
    return found;
}

/** One place per part per screen size (Design 2 s4, the owner's table of 2026-11-25): the page's rails at the sides wherever the chapters stand side by side, in the
 *  footer's band where they stack (a phone turned sideways keeps its own place, Records 2 s5.14); on a tablet upright, the Back left of the page at its first
 *  card's top. */
export function measurePartPlaces() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    if (matchMedia("(orientation: landscape) and (max-height: 479px)").matches) {
        return found;
    }
    const stacked = matchMedia("(max-width: 900px), (orientation: portrait), (max-height: 639px)").matches;
    const band = document.querySelector(".workspace-footer")?.getBoundingClientRect();
    for (const rail of [...document.querySelectorAll(".bullet-rails .bullet-rail")].filter(shown)) {
        const box = rail.getBoundingClientRect();
        const inBand = !!band && band.height > 0 && box.top >= band.top - 1 && box.bottom <= band.bottom + 1;
        if (stacked !== inBand) {
            found.push({ rule: "the page's rails at the sides where the chapters stand side by side, in the footer's band where they stack", detail: (rail.getAttribute("aria-label") ?? "a rail") + (stacked ? ": not in the band" : ": in the band") + " (" + Math.round(box.top) + " to " + Math.round(box.bottom) + "px)" });
        }
    }
    if (matchMedia("(min-width: 601px) and (orientation: portrait)").matches) {
        const back = [...document.querySelectorAll(".back-button")].filter(shown)[0]?.getBoundingClientRect();
        const card = [...document.querySelectorAll(".conversation-card")].filter(shown)[0]?.getBoundingClientRect();
        if (back && card && (Math.abs(back.top - card.top) > 1.5 || back.right > card.left + 0.5)) {
            found.push({ rule: "a tablet upright's Back stands left of the page, at its first card's top", detail: "the Back at " + Math.round(back.left) + "," + Math.round(back.top) + ", the card at " + Math.round(card.left) + "," + Math.round(card.top) });
        }
    }
    return found;
}

/** The page title in the header (Design 2 s4): a window 601px wide or more that is 700px tall or less, 1100px wide or less, or a touch screen, holds the page's title
 *  in the header's band, the Organisation's name hidden and its square mark before the header's buttons. */
export function measureHeaderTitle() {
    const found = [];
    const shown = node => !!node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    if (!matchMedia("(min-width: 601px) and (max-height: 700px), (min-width: 601px) and (max-width: 1100px), (min-width: 601px) and (pointer: coarse)").matches || matchMedia("(orientation: landscape) and (max-height: 479px)").matches) {
        return found;
    }
    const title = document.querySelector(".interview-header-title-row");
    const header = document.querySelector(".app-header")?.getBoundingClientRect();
    const rule = "the page title in the header, the Organisation's name hidden, its square mark before the buttons";
    if (shown(title) && header && title.getBoundingClientRect().top >= header.bottom) {
        found.push({ rule, detail: "the title " + Math.round(title.getBoundingClientRect().top - header.bottom) + "px under the header" });
    }
    if (shown(document.querySelector(".app-header-organization-name"))) {
        found.push({ rule, detail: "the Organisation's name shows" });
    }
    if (document.querySelector(".app-brand-mark-end[data-square]") && !shown(document.querySelector(".app-brand-mark-end[data-square]"))) {
        found.push({ rule, detail: "the square mark is not before the buttons" });
    }
    return found;
}

/** A page title's "i" after its words (Design 2 s4, "One section band, one header on a phone (2026-12-03)"): on a phone, upright or held sideways, where the title shows the
 *  page's name, the "i" stands after the name, 6px from its words, on their middle -- never before it (sideways it stood before the name, touching it). */
export function measureHeaderNote() {
    const found = [];
    const rule = "a page title's \"i\" stands after its words, 6px from them";
    // (The page's name, or the System's name where it stands alone: Identity, Brand, Strategy -- 2026-12-12, its "i" 2px over the name held sideways.)
    const title = document.querySelector(".interview-header h1 > .interview-header-page-title") ?? document.querySelector(".interview-header h1 > .interview-header-system");
    const note = document.querySelector(".interview-header h1 > .info-note");
    if (!title || !note || !title.getClientRects().length || !note.getClientRects().length) {
        return found;
    }
    const words = document.createRange();
    words.selectNodeContents(title);
    const text = words.getBoundingClientRect();
    // (Where the words' own box cuts them, they end at its edge; where it does not, the words run on to their end, and an "i" they cover was cut away with
    // them -- nightly 2026-12-14, a tablet's "Brand Syste..." over its "i".)
    const end = getComputedStyle(title).overflowX === "visible" ? text.right : Math.min(text.right, title.getBoundingClientRect().right);
    const box = note.querySelector(".info-note-button")?.getBoundingClientRect() ?? note.getBoundingClientRect();
    const gap = Math.round(box.left - end);
    const off = Math.round((box.top + box.bottom) / 2 - (text.top + text.bottom) / 2);
    // (A line that cuts what runs past its end cuts the "i" too: it stands within the line's own room, before the line's padding.)
    const line = note.parentElement;
    const lineStyle = getComputedStyle(line);
    const room = line.getBoundingClientRect().right - parseFloat(lineStyle.paddingRight) - parseFloat(lineStyle.borderRightWidth);
    if (lineStyle.overflowX !== "visible" && box.right > room + 0.5) {
        found.push({ rule, detail: "the \"i\" cut away by its line, " + Math.round(box.right - room) + "px past its end" });
    } else if (gap < 4 || gap > 8 || Math.abs(off) > 2) {
        found.push({ rule, detail: "the \"i\" " + gap + "px after the words, " + off + "px off their middle" });
    }
    return found;
}

/** A rail too long for the window (Design 2 s4): where the chapters stand side by side, a rail whose bullets would reach within 12px of the footer's band lies across
 *  the band (data-across), its bullets in a row by the band's middle (the Pages rail ending 6px before it, the Sections rail starting 6px after it); a rail that
 *  stands keeps clear of the band. */
export function measureRailAcross() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    if (!matchMedia("(min-width: 900.02px) and (orientation: landscape) and (min-height: 640px)").matches) {
        return found;
    }
    const rule = "a rail too long for the window lies across the footer's band, by its middle";
    const footer = document.querySelector(".workspace-footer");
    const band = footer?.getBoundingClientRect();
    const middle = innerWidth / 2;
    for (const rail of [...document.querySelectorAll(".bullet-rails .bullet-rail")].filter(shown)) {
        const name = rail.getAttribute("aria-label") ?? "a rail";
        const dots = [...rail.querySelectorAll(".bullet-rail-list > li")].filter(shown).map(dot => dot.getBoundingClientRect());
        if (dots.length < 2) {
            continue;
        }
        if (!rail.hasAttribute("data-across")) {
            const list = rail.querySelector(".bullet-rail-list")?.getBoundingClientRect();
            if (list && list.bottom > innerHeight - (footer?.offsetHeight ?? 64) - 12 + 1) {
                found.push({ rule, detail: name + ": standing, its bullets end " + Math.round(innerHeight - list.bottom) + "px above the window's foot" });
            }
            continue;
        }
        const box = rail.getBoundingClientRect();
        const centres = dots.map(dot => dot.top + dot.height / 2);
        if (Math.max(...centres) - Math.min(...centres) > 1.5) {
            found.push({ rule, detail: name + ": across, its bullets not in one row" });
        }
        if (band && (box.top < band.top - 1 || box.bottom > band.bottom + 1)) {
            found.push({ rule, detail: name + ": across, not in the footer's band (" + Math.round(box.top) + " to " + Math.round(box.bottom) + "px)" });
        }
        const left = rail.classList.contains("bullet-rail-left");
        const gap = left ? middle - box.right : box.left - middle;
        if (Math.abs(gap - 6) > 1.5) {
            found.push({ rule, detail: name + ": across, " + Math.round(gap) + "px from the band's middle, not 6" });
        }
    }
    return found;
}

/** A Resources tile short of room (Design 2 s4): its categories as symbols in a grid three across, as many whole rows as fit, each named in its tooltip, nothing drawn
 *  under the tile's padding; 24px, or 32px where three rows of them fit, and on a page's master tiles larger with the tile (Design 2 s4, "Larger symbols where a tile
 *  has the room"). */
export function measureResourceSymbols() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const rule = "a Resources tile short of room shows its categories as symbols, three a row, whole rows, each named";
    // (Always the symbols, wherever every line has one: owner, 2026-12-08, Quillfield's Offering's Resources listing its seven names beside Infrastructure's grid.)
    for (const list of [...document.querySelectorAll(".section-tile-list:not([data-symbols]):not([data-no-room])")].filter(shown)) {
        const items = [...list.children];
        if (items.length && items.every(item => item.querySelector(".section-tile-list-fallback")) && !list.closest(".section-tile-slot")?.querySelector(".section-tile")?.hasAttribute("data-title-alone")) {
            found.push({ rule: "a Resources tile shows its categories as symbols in every Organisation", detail: (list.closest(".section-tile-slot")?.querySelector(".section-tile")?.getAttribute("aria-label") ?? "a tile").split(",")[0] + ": its names listed, " + items.length + " lines" });
        }
    }
    for (const list of [...document.querySelectorAll(".section-tile-list[data-symbols]")].filter(shown)) {
        const where = (list.closest(".section-tile-slot")?.querySelector(".section-tile")?.getAttribute("aria-label") ?? "a tile").split(",")[0];
        const items = [...list.children];
        const on = items.filter(shown);
        const rows = Number(list.getAttribute("data-symbol-rows") ?? "0");
        // (Larger symbols where a tile has the room (Design 2 s4): on a page's master tiles, 24px under a 242px tile, 32 from it, 36 from 255px, 48 from 294px.)
        const large = list.getAttribute("data-symbols") === "large";
        const side = list.closest(".section-tile-slot")?.querySelector(".section-tile")?.getBoundingClientRect().width ?? 0;
        const size = !large ? 24 : !list.closest(".section-tiles-quad") || !side ? 32 : side >= 294 ? 48 : side >= 255 ? 36 : side >= 242 ? 32 : 24;
        if (on.length !== Math.min(items.length, rows * 3)) {
            found.push({ rule, detail: where + ": " + on.length + " symbols shown for " + rows + " rows" });
        }
        const lefts = new Set(on.map(item => Math.round(item.getBoundingClientRect().left)));
        if (lefts.size > 3) {
            found.push({ rule, detail: where + ": " + lefts.size + " columns" });
        }
        for (const item of on) {
            const box = item.getBoundingClientRect();
            if (Math.abs(box.width - size) > 0.5 || Math.abs(box.height - size) > 0.5) {
                found.push({ rule, detail: where + ": a symbol " + Math.round(box.width) + "px, not " + size });
                break;
            }
        }
        const unnamed = on.filter(item => !((item.querySelector(".section-tile-link") ?? item).getAttribute("data-tip") ?? "").trim());
        if (unnamed.length) {
            found.push({ rule, detail: where + ": " + unnamed.length + " symbols with no name in their tooltip" });
        }
        const tile = list.closest(".section-tile-slot")?.querySelector(".section-tile")?.getBoundingClientRect();
        const lowest = Math.max(...on.map(item => item.getBoundingClientRect().bottom));
        if (tile && on.length && lowest > tile.bottom - 12 + 0.5) {
            found.push({ rule, detail: where + ": the symbols end " + Math.round(tile.bottom - lowest) + "px above the tile's foot, not 12 or more" });
        }
    }
    return found;
}

/** The tile or box that opened the open card (Design 2 s6): a steady halo in the card's tint -- a 2px ring and its glow, nothing flashing (a tile holding an incomplete
 *  card keeps its own red flash); a link that opened it bold and underlined. */
export function measureOpener() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const rule = "the tile that opened the open card keeps a steady halo in its tint; a link that opened it is bold";
    for (const tile of [...document.querySelectorAll(".section-tile[data-opener-tile]")].filter(shown)) {
        if (tile.closest(".card-tile-incomplete")) {
            continue;
        }
        const name = (tile.getAttribute("aria-label") ?? "a tile").split(",")[0];
        if (!/0px 0px 0px 2px/.test(getComputedStyle(tile).boxShadow)) {
            found.push({ rule, detail: name + ": no 2px halo (" + getComputedStyle(tile).boxShadow.slice(0, 60) + ")" });
        }
        if (tile.getAnimations().some(animation => animation.playState === "running")) {
            found.push({ rule, detail: name + ": its halo moves" });
        }
    }
    for (const link of [...document.querySelectorAll(".section-tile-link[data-opener], [data-opener].section-tile-link")].filter(shown)) {
        const style = getComputedStyle(link);
        if (!style.textDecorationLine.includes("underline") || style.textShadow === "none") {
            found.push({ rule, detail: (link.textContent ?? "a link").trim().slice(0, 40) + ": not bold and underlined" });
        }
    }
    return found;
}

/** Round 16's figures and dates (Design 2 s4, "Cards, dialogs and Settings (round 16)"): a money figure at rest is grouped (13,000), and a date reads day first
 *  (the app's default order). */
export function measureFiguresAndDates() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(shown).pop() ?? document;
    for (const input of [...layer.querySelectorAll("input:not([type]), input[type=text]")].filter(shown)) {
        const value = input.value.trim();
        const money = /\((£|€|\$|[A-Z]{3})\)/.test(input.getAttribute("aria-label") ?? "");
        if (money && document.activeElement !== input && /^-?\d{4,}(\.\d+)?$/.test(value)) {
            found.push({ rule: "a money figure is grouped (13,000)", detail: (input.getAttribute("aria-label") ?? "a figure").slice(0, 40) + ": " + value });
        }
    }
    for (const input of [...layer.querySelectorAll(".date-cell input")].filter(shown)) {
        // (A month named first, or a second number over 12 -- 04/13/2026 -- reads month first.)
        const parts = /^(\d{1,2})\/(\d{1,2})\//.exec(input.value.trim());
        if (/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d/.test(input.value.trim()) || (parts && Number(parts[2]) > 12)) {
            found.push({ rule: "a date reads day first", detail: (input.getAttribute("aria-label") ?? "a date").slice(0, 40) + ": " + input.value });
        }
    }
    return found;
}

/** Round 17's Roadmap (Design 2 s4, "Dialogs, cards and Settings on a wider screen (round 17)"): inside the Themes every month's (or quarter's) line is the one
 *  column line -- one grey, one thickness -- and no cell draws a line of its own beside it. */
export function measureRoadmapLines() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const rule = "inside a Roadmap's Themes every month's line is the one column line, one grey, one thickness";
    for (const roadmap of [...document.querySelectorAll(".roadmap")].filter(shown)) {
        const looks = new Set([...roadmap.querySelectorAll(".roadmap-column-line")].filter(shown).map(line => { const style = getComputedStyle(line); return style.borderLeftWidth + " " + style.borderLeftStyle + " " + style.borderLeftColor; }));
        if (looks.size > 1) {
            found.push({ rule, detail: "column lines of " + looks.size + " looks: " + [...looks].join("; ") });
        }
        const drawn = [...roadmap.querySelectorAll(".roadmap-theme-box .roadmap-cell")].filter(shown).find(cell => { const style = getComputedStyle(cell); return parseFloat(style.borderLeftWidth) > 0 && style.borderLeftStyle !== "none" && !/rgba\(0, 0, 0, 0\)|transparent/.test(style.borderLeftColor); });
        if (drawn) {
            found.push({ rule, detail: "a Theme's cell draws its own line (" + getComputedStyle(drawn).borderLeftColor + ")" });
        }
    }
    return found;
}

/** Round 17's Completed dialog (Design 2 s4, "Dialogs, cards and Settings on a wider screen (round 17)"): its title band is grey, the grey of everything completed. */
export function measureCompletedBand() {
    const found = [];
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    for (const dialog of [...document.querySelectorAll(".section-tile-dialog.section-tile-dialog-completed")].filter(shown)) {
        const head = dialog.querySelector(".business-capability-column > .business-engagement-section-head:first-child");
        if (!head || !shown(head)) {
            continue;
        }
        const colour = getComputedStyle(head).backgroundColor;
        const numbers = (colour.match(/[\d.]+/g) ?? []).map(Number);
        const channels = colour.startsWith("color(") ? numbers.slice(0, 3) : numbers.slice(0, 3).map(value => value / 255);
        // (The app's grey is the muted ink's slate, its channels within 0.1 of each other; a page's tint differs by far more.)
        if (channels.length === 3 && Math.max(...channels) - Math.min(...channels) > 0.2) {
            found.push({ rule: "the Completed dialog's title band is grey", detail: colour });
        }
    }
    return found;
}

/** A card's stacked rows and a card name in words (Design 2 s4, "A phone's Calendar and a card's stacked rows (round 13)"), on an upright phone: a row whose label
 *  carries its own tick (Responsible), a requirement's Type and a legal expense's Linked registration stand over their cell, the cell from the card's left edge
 *  to the name cell's right edge; a card name that is words, not a cell, has its number on the labels' edge. */
export function measureStackedRows() {
    const found = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(shown).pop();
    if (!layer) {
        return found;
    }
    const STACKED = ".business-foundation-field:not(.optional-field):has(> .business-foundation-label-info > .business-foundation-tick-inline), .legal-entity-grid-requirement > .legal-entity-field.legal-entity-field-side, .legal-entity-grid-expense-card > .legal-entity-field.legal-entity-field-wide:has(> .option-picker)";
    for (const field of [...layer.querySelectorAll(STACKED)].filter(shown)) {
        const label = field.firstElementChild;
        const cell = [...field.children].slice(1).find(child => shown(child) && child.matches(".option-picker, input, select, textarea, .date-cell, .text-box, [class*=input]"));
        if (!label || !cell) {
            continue;
        }
        // (The name cell of the card holding the row: its nearest holder with one.)
        let holder = field.parentElement, name = null;
        while (holder && holder !== layer && !(name = [...holder.querySelectorAll(".card-name-input")].find(shown))) {
            holder = holder.parentElement;
        }
        const words = (label.textContent ?? "").trim().slice(0, 30);
        const l = label.getBoundingClientRect(), c = cell.getBoundingClientRect();
        // (Beside its label is the card's usual row while the tick, the words and the "i" end before the cell: only a label wider than its column stands over.)
        const range = document.createRange();
        range.selectNodeContents(label);
        const ends = [...range.getClientRects()].filter(rect => rect.width > 0).map(rect => rect.right);
        if (c.top < l.bottom - 1) {
            if (ends.length && Math.max(...ends) > c.left - 4) {
                found.push({ rule: "a stacked row stands over its cell, from the card's left edge to the name cell's right edge", detail: words + ": the label runs into the cell beside it" });
            }
        } else if (name) {
            const n = name.getBoundingClientRect();
            if (Math.abs(c.left - n.left) > 2 || Math.abs(c.right - n.right) > 2) {
                found.push({ rule: "a stacked row stands over its cell, from the card's left edge to the name cell's right edge", detail: words + ": cell " + Math.round(c.left) + "-" + Math.round(c.right) + ", name cell " + Math.round(n.left) + "-" + Math.round(n.right) });
            }
        }
    }
    for (const words of [...layer.querySelectorAll(".strategy-name-static")].filter(shown)) {
        const head = words.parentElement;
        if (head.closest(".delivery-card")) {
            continue;
        }
        const number = head.querySelector(":scope > .strategy-box-number, :scope > .legal-entity-card-number");
        const label = [...head.parentElement.querySelectorAll(".field-label")].find(shown);
        if (!number || !label || !number.textContent.trim()) {
            continue;
        }
        const range = document.createRange();
        range.selectNodeContents(number);
        const start = [...range.getClientRects()].filter(rect => rect.width > 0).map(rect => rect.left);
        const labelRange = document.createRange();
        labelRange.selectNodeContents(label);
        const labelStart = [...labelRange.getClientRects()].filter(rect => rect.width > 0).map(rect => rect.left);
        if (start.length && labelStart.length && Math.abs(Math.min(...start) - Math.min(...labelStart)) > 2) {
            found.push({ rule: "a card name in words starts on the labels' edge", detail: (words.textContent ?? "").trim().slice(0, 30) + ": number at " + Math.round(Math.min(...start)) + ", labels at " + Math.round(Math.min(...labelStart)) });
        }
    }
    return found;
}

/** A phone's title row and its scroll marker (Design 2 s4, "A phone's title row, band and scrolling"), read on an upright phone at the page's top: the Back arrow,
 *  the page's symbol and the title's words 12px apart; a button beside the title no taller than the title's line; where the title's words stand under the
 *  header (one place on every page). */
export function readPhoneTitleRow() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.hidden;
    const head = [...document.querySelectorAll(".interview-header")].find(shown);
    const out = { gaps: [], tall: [], under: null };
    if (!head) {
        return out;
    }
    const title = head.querySelector("h1");
    const back = [...head.querySelectorAll(".back-button")].find(shown);
    const symbol = [...head.querySelectorAll(".interview-header-icon")].find(shown);
    if (title) {
        const range = document.createRange();
        range.selectNodeContents(title);
        const lines = [...range.getClientRects()].filter(rect => rect.width > 0);
        const words = { left: Math.min(...lines.map(rect => rect.left)), top: Math.min(...lines.map(rect => rect.top)) };
        const header = document.querySelector(".app-header")?.getBoundingClientRect().bottom ?? 0;
        out.under = Math.round(words.top - header);
        const row = [back, symbol].filter(shown).map(node => node.getBoundingClientRect());
        const stops = [...row, { left: words.left }];
        const names = [back && "the Back arrow", symbol && "the symbol"].filter(Boolean).concat("the title");
        for (let at = 1; at < stops.length; at++) {
            const gap = Math.round(stops[at].left - stops[at - 1].right);
            if (Math.abs(gap - 12) > 1) {
                out.gaps.push(names[at - 1] + " to " + names[at] + ": " + gap + "px");
            }
        }
        const line = parseFloat(getComputedStyle(title).lineHeight) || title.getBoundingClientRect().height;
        for (const button of [...title.querySelectorAll("button")].filter(shown)) {
            const height = button.getBoundingClientRect().height;
            if (height > line + 1) {
                out.tall.push((button.getAttribute("aria-label") ?? button.className.split(" ")[0]).slice(0, 30) + ": " + Math.round(height) + "px on a " + Math.round(line) + "px line");
            }
        }
    }
    return out;
}

/** The scroll marker (Design 2 s4, "A phone's title row, band and scrolling"): a page, or a layer's body, more than a screen and a fifth long shows a thin marker at
 *  the window's right edge between the title's rule and the footer's band; what fits shows none. */
export function measureScrollMarker() {
    const shown = node => Boolean(node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.hidden);
    const rule = "a page or layer more than a screen and a fifth long shows a scroll marker at the right edge";
    const marker = document.querySelector(".phone-scroll-marker");
    // (What scrolls in the topmost layer -- a dialog's body, a floated card's -- the tallest box of it that scrolls on its own; with no layer, the page.)
    const layer = [...document.querySelectorAll(".floating-card-host, .section-tile-overlay")].filter(shown).pop();
    const tallest = nodes => nodes.filter(node => node.clientHeight > 200 && node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)).sort((a, b) => b.clientHeight - a.clientHeight)[0];
    // (With no layer, a page that keeps its text in a body of its own -- the Workbook's -- scrolls in that body.)
    const body = layer ? tallest([layer, ...layer.querySelectorAll("*")]) : tallest([...document.querySelectorAll(".section-tile-dialog-body")]);
    // (Under a layer the page waits: a layer with nothing that scrolls fits.)
    const scroller = body ?? layer ?? document.scrollingElement;
    const long = scroller.scrollHeight > scroller.clientHeight * 1.2;
    const what = layer ? "a layer" : "a page";
    if (long !== shown(marker)) {
        return [{ rule, detail: long ? what + " " + scroller.scrollHeight + "px long in " + scroller.clientHeight + "px shows no scroll marker" : what + " that fits shows a scroll marker" }];
    }
    if (long) {
        const box = marker.getBoundingClientRect();
        const line = document.querySelector(".interview-divider")?.getBoundingClientRect().bottom ?? 0;
        const band = [...document.querySelectorAll(".workspace-footer, .carousel-rail")].map(node => node.getBoundingClientRect()).filter(edge => edge.height > 0).reduce((top, edge) => Math.min(top, edge.top), innerHeight);
        if (innerWidth - box.right > 4 || box.right > innerWidth || box.top < line - 1 || box.bottom > band + 1) {
            return [{ rule, detail: "the marker stands " + Math.round(box.top) + "-" + Math.round(box.bottom) + ", right " + Math.round(box.right) + ", not at the right edge between the rule (" + Math.round(line) + ") and the band (" + Math.round(band) + ")" }];
        }
    }
    return [];
}

/** Inventory and Completed (Design 2 s4, "One place per part per screen size"; "A touch screen (a tablet)"; owner, 2026-11-27 13:46 UTC+2): each one master tile
 *  wide, under one of the two middle columns of tiles, its edges on theirs, on every screen. */
export function measureCompletedRow() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const row = [...document.querySelectorAll(".section-tiles-completed")].find(node => shown(node) && !node.closest(".section-tile-overlay"));
    if (!row) {
        return [];
    }
    const own = [...row.querySelectorAll(".section-tile")].filter(shown).map(tile => tile.getBoundingClientRect());
    const masters = [...document.querySelectorAll(".section-tile-slot .section-tile")].filter(tile => shown(tile) && !tile.closest(".section-tiles-completed") && !tile.closest(".section-tile-overlay")).map(tile => tile.getBoundingClientRect());
    const columns = [...new Map(masters.map(rect => [Math.round(rect.left), rect])).values()].sort((a, b) => a.left - b.left);
    if (!own.length || columns.length < 2) {
        return [];
    }
    const middle = columns.slice(columns.length / 2 - 1, columns.length / 2 + 1);
    const names = ["Inventory", "Completed"];
    const found = [];
    own.sort((a, b) => a.left - b.left).forEach((rect, at) => {
        const column = own.length === 1 ? middle.find(edge => Math.abs(edge.left - rect.left) <= 1) ?? middle[0] : middle[at];
        if (column && (Math.abs(rect.left - column.left) > 1 || Math.abs(rect.right - column.right) > 1)) {
            found.push({ rule: "Inventory and Completed stand under the two middle columns of tiles, their edges on theirs", detail: (own.length === 1 ? "the tile" : names[at]) + " " + Math.round(rect.left) + "-" + Math.round(rect.right) + ", its column " + Math.round(column.left) + "-" + Math.round(column.right) });
        }
    });
    return found;
}

/**
 * INVENTORY AND COMPLETED AS MASTER TILES ON A MONITOR (Design 2 s12, "Master tiles on a monitor"; owner, 2026-12-12: "When there is space (monitor) the inventory and
 * Completed tiles should get the size and style (coloured bands) of the other tiles in the page"): in the monitor group (1800px and over), with the chapters side by
 * side and a whole master tile's room between the cards and the footer's band (12px clear of each), both are master tiles -- the page tile's side, square, their
 * title band the master tiles' height; anywhere else they stay the band's rectangles (44px high).
 */
export function measureCompletedRowMaster() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const row = [...document.querySelectorAll(".section-tiles-completed")].find(node => shown(node) && !node.closest(".section-tile-overlay"));
    const footer = document.querySelector(".workspace-footer")?.getBoundingClientRect();
    const cards = [...document.querySelectorAll(".answer-columns.business-capability > .business-foundation-card")].filter(shown);
    if (!row || !footer || footer.height === 0 || cards.length < 2) {
        return [];
    }
    const masters = cards.flatMap(card => [...card.querySelectorAll(".section-tile-slot > .section-tile")]).filter(shown);
    const own = [...row.querySelectorAll(".section-tile-slot > .section-tile")].filter(shown);
    if (!masters.length || !own.length) {
        return [];
    }
    const side = masters[0].getBoundingClientRect().width;
    const stacked = Math.abs(cards[0].getBoundingClientRect().left - cards[1].getBoundingClientRect().left) < 4;
    const cardsBottom = Math.max(...cards.map(card => card.getBoundingClientRect().bottom));
    const fits = matchMedia("(min-width: 1800px)").matches && !stacked && Math.floor(footer.top - 12 - (cardsBottom + 12)) >= side;
    const band = tile => Math.round(parseFloat(tile.style.getPropertyValue("--tile-title-band")) || 0);
    const masterBand = band(masters[0]);
    const names = ["Inventory", "Completed"];
    const RULE = "on a monitor with a master tile's room under the chapters, Inventory and Completed are master tiles (side, square, title band); else the band's rectangles";
    const found = [];
    own.forEach((tile, at) => {
        const box = tile.getBoundingClientRect();
        const name = names[at] ?? "tile";
        if (fits) {
            if (Math.abs(box.width - side) > 1 || Math.abs(box.height - side) > 1 || tile.hasAttribute("data-title-alone")) {
                found.push({ rule: RULE, detail: name + " " + Math.round(box.width) + "x" + Math.round(box.height) + ", master tile " + Math.round(side) + (tile.hasAttribute("data-title-alone") ? ", drawn as its title alone" : "") });
            } else if (Math.abs(band(tile) - masterBand) > 1) {
                found.push({ rule: RULE, detail: name + "'s title band " + band(tile) + "px, the master tiles' " + masterBand + "px" });
            }
        } else if (box.height > 45) {
            found.push({ rule: RULE, detail: name + " " + Math.round(box.width) + "x" + Math.round(box.height) });
        }
    });
    return found;
}

/**
 * THE TITLE BAND PART (owner, 2026-12-05: "define the modular parts from the existed ... dialogue and floated cards", "a check per part"): read by its look,
 * not its class. On the top layer (a dialog, a floating card), the band painted from the layer's top edge must be drawn by a title part -- an element the
 * owner components mark (`DialogHeading`, `CardHead`, `StrategyHead`, the floating card's caption, the dialog's own name, the report's bar:
 * `data-part="dialog-title" | "card-title" | "layer-title"`), and nothing else in the layer may be painted in a title part's colour from side to side
 * (a box title, with its bar at the left, is its own kind).
 */
export function measureTitleBandOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    // (A phone's Roadmap is the diagram alone, its Back at its top left: Design 2 rounds 11 and 15.)
    const phone = matchMedia("(max-width: 600px) and (orientation: portrait), (orientation: landscape) and (max-height: 479px)").matches;
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways") || phone && layer.querySelector(".strategic-roadmap")) {
        return [];
    }
    const transparent = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    const L = layer.getBoundingClientRect();
    // (A subchannel card's head (its name and its x: `.business-subchannel-head`) is its title band: where a lone subchannel card floats, its channel's name is the
    // caption's tab above it (Quillfield's LinkedIn under Social Media, tablet upright, 2026-12-17), and the card's head under it draws the band, as PR 614 kept the
    // channel card's own stage table.)
    const PART = '[data-part~="dialog-title"], [data-part~="card-title"], [data-part~="layer-title"], .business-subchannel-head';
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".");
    const found = [];
    // (The band's reach upwards: a head carried up over the room above it by its own shadow.)
    const reach = node => {
        const r = node.getBoundingClientRect();
        const shadow = getComputedStyle(node).boxShadow;
        const lift = shadow && shadow !== "none" ? Math.min(0, parseFloat((shadow.match(/(-?[\d.]+)px\s+(-?[\d.]+)px/) ?? [0, 0, 0])[2])) : 0;
        return { top: r.top + lift, left: r.left, right: r.right, bottom: r.bottom };
    };
    const painted = [...layer.querySelectorAll("*")].filter(node => shown(node) && !transparent(getComputedStyle(node).backgroundColor));
    const wide = node => { const r = reach(node); return r.right - r.left >= L.width - 26; };
    // (The first thing painted from side to side, from the top: on a wider screen a floating card's caption is a tab above it, not its band.)
    const atTop = painted.filter(wide).sort((a, b) => reach(a).top - reach(b).top);
    const first = atTop.length ? reach(atTop[0]).top : 0;
    const band = atTop.filter(node => reach(node).top <= first + 1).find(node => node.matches(PART) || node.closest(PART) || node.querySelector(PART)) ?? atTop[0];
    const parts = [...layer.querySelectorAll(PART)].filter(shown);
    if (parts.length === 0) {
        found.push({ rule: "a layer's title band is drawn by its title part (DialogHeading, CardHead, the caption)", detail: "the layer has no title part: its title band is not drawn by DialogHeading, CardHead or the caption" });
    } else if (band && !(band.matches(PART) || band.closest(PART) || band.querySelector(PART))) {
        found.push({ rule: "a layer's title band is drawn by its title part (DialogHeading, CardHead, the caption)", detail: "the band at the layer's top is drawn by " + name(band) + ", not by a title part" });
    }
    const colours = new Set(parts.map(node => getComputedStyle(node).backgroundColor).filter(colour => !transparent(colour)));
    for (const node of painted) {
        if (node.matches(PART) || node.closest(PART) || node.querySelector(PART) || !wide(node)) {
            continue;
        }
        const style = getComputedStyle(node);
        // (A box title's bar: its left border, or a 3px-or-wider inset shadow on the left.)
        const bar = parseFloat(style.borderLeftWidth) >= 3 || /(\d+(?:\.\d+)?)px\s+0px\s+0px\s+0px\s+inset/.test(style.boxShadow) && parseFloat(style.boxShadow.match(/(\d+(?:\.\d+)?)px\s+0px\s+0px\s+0px\s+inset/)[1]) >= 3;
        if (colours.has(style.backgroundColor) && !bar) {
            found.push({ rule: "nothing else in a layer is painted as a title band", detail: name(node) + " is painted as a title band but is not a title part" });
        }
    }
    return found;
}

/**
 * EVERY PART IN ITS PROPER TINT (owner, 2026-12-05: "Do not forget to apply the proper colour tint on each part of the tile or card"; Design 2 section 8, "Every
 * tint has a reason"): on the top layer, each part painted from side to side is drawn in its card's own ink at its kind's step, the steps read from the
 * tokens on screen (--tint-step-*, tokens.ts): a title part and a box title (its bar at the left) at the title step, a Section band the ink itself, every
 * other band at the field, part or meaning step (the Completed band in its own hue). A colour off those -- another strength, or another card's hue -- fails.
 */
export function measurePartTints() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const transparent = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    // (A colour as the page draws it, worked out in the place it is drawn: a probe in that element takes the expression as its ground.)
    const resolve = (place, expression) => {
        const probe = document.createElement("i");
        probe.style.cssText = "position:absolute;width:0;height:0;background:" + expression;
        place.appendChild(probe);
        const colour = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return colour;
    };
    const rgba = colour => {
        const canvas = rgba.canvas ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
        const pen = canvas.getContext("2d", { willReadFrequently: true });
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = colour;
        pen.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
        return [r, g, b, a];
    };
    // (A solid ground stands for the step laid on what is under it: a phone's title row is its 24% laid on the layer's ground as one colour.)
    // (What lies under a part: its ancestors' grounds laid one on another, from the first opaque one up to the part.)
    const under = node => {
        const stack = [];
        for (let up = node.parentElement; up; up = up.parentElement) {
            const colour = getComputedStyle(up).backgroundColor;
            if (transparent(colour)) continue;
            stack.push(colour);
            if (rgba(colour)[3] === 255) break;
        }
        let ground = [255, 255, 255];
        for (const colour of stack.reverse()) ground = flat(colour, ground);
        return ground;
    };
    const flat = (colour, ground) => {
        const [r, g, b, a] = rgba(colour);
        const k = a / 255;
        return [r * k + ground[0] * (1 - k), g * k + ground[1] * (1 - k), b * k + ground[2] * (1 - k)];
    };
    const same = (drawn, expected, node) => {
        const ground = under(node);
        const one = flat(drawn, ground), two = flat(expected, ground);
        return one.every((value, at) => Math.abs(value - two[at]) <= 3);
    };
    const root = getComputedStyle(document.documentElement);
    const step = name => root.getPropertyValue("--tint-step-" + name).trim();
    if (!step("title")) {
        return [{ rule: "every part is drawn in its card's ink at its kind's tint step", detail: "the tint steps are not on the page (sizes.generated.css)" }];
    }
    const L = layer.getBoundingClientRect();
    const PART = '[data-part~="dialog-title"], [data-part~="card-title"], [data-part~="layer-title"]';
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.textContent ?? "").trim().slice(0, 24) + "\"";
    // (A card in a card, a theme box, a notes aside, a list, the Sales Forecast's answer box and a table's column-head row are grounds, not bands (Design 2 s8, the card's ground): a card takes the other of its hue's two tints, Design 2 s8 "Nested cards swap two tints"; the card part's own check measures them.)
    // (An Activity is a card too, on the ground the cards take (16-business-infrastructure.css, ".business-capability-activity"): where it fills its layer, as
    // the one Activity of a Stage does, it is not a band.)
    // (A figure tile (FigureTiles, .financial-tile) is a card on the dialog's ground, as the Costs dialog's are: a lone one fills a phone's width, and is still a card, not a band.)
    const GROUND = ".business-foundation-card, .business-capability-activity, .financial-tile, .roadmap-theme-box, .brand-slot-aside, .numbered-list, .business-demand-result, .legal-entity-org-section:has(> .business-relationship-stage-row[data-head])";
    // (A box's title in a one-column card keeps its 24% on a phone, where its bar goes with the frames, owner 2026-11-28.)
    // (A channel's lone card -- Quillfield's LinkedIn, Social Media's one subchannel -- fills its layer: its head is still that card's title, at the title step, 2026-12-17.)
    const BOX = ".business-segment-grid-single .business-segment-box > .legal-entity-org-section:first-child, .business-subchannel-card > .business-subchannel-head";
    const found = [];
    for (const node of layer.querySelectorAll("*")) {
        if (!shown(node) || node.closest(".section-tile, .info-note-panel, .option-picker-list, button, input, select, textarea, .app-tooltip, [data-tint], .picture-box, .brand-colour-swatch, .delivery-budget-bar") || node.matches(GROUND)) {
            continue;
        }
        const style = getComputedStyle(node);
        const colour = style.backgroundColor;
        const box = node.getBoundingClientRect();
        if (transparent(colour) || box.width < L.width - 40 || box.height < 8) {
            continue;
        }
        const ink = "var(--card-band-ink, hsl(var(--strategy-theme-hue, 217) var(--theme-bg-ink)))";
        const mix = strength => resolve(node, "color-mix(in srgb, " + ink + " " + strength + ", transparent)");
        const bar = parseFloat(style.borderLeftWidth) >= 3 || /([3-9]|\d\d)(?:\.\d+)?px\s+0px\s+0px\s+0px\s+inset/.test(style.boxShadow);
        const completedGrey = node.closest(".section-tile-dialog-completed, .business-capability-activity-completed");
        let kind, allowed;
        if (node.matches(PART)) {
            kind = "title part";
            // (A purpose pair's head on a phone is a Section band: section-band.css.)
            allowed = node.matches(".section-band-stacked") ? [mix(step("title")), resolve(node, ink)] : [mix(step("title"))];
        } else if (node.matches(".section-band, .section-band-stacked")) {
            kind = "Section band";
            allowed = [resolve(node, ink), resolve(node, "var(--card-band-ink, var(--bg-primary))")];
        } else if (node.matches('.legal-entity-org-section[data-section="links"]')) {
            // (A card's Links: the links' own blue band at a card band's strength, 13-business-foundation.css; owner, 2026-11-18 23:56 UTC+2: "Links should be have a different coloured band".)
            kind = "Links band";
            allowed = [resolve(node, "color-mix(in srgb, var(--text-primary) 12%, transparent)")];
        } else if (bar || node.matches(BOX)) {
            kind = "box title";
            allowed = [mix(step("title"))];
        } else {
            kind = "band";
            allowed = [mix(step("field")), mix(step("part")), resolve(node, "color-mix(in srgb, hsl(var(--completed-band-hue, 150) var(--theme-bg-ink)) " + step("meaning") + ", transparent)")];
        }
        if (completedGrey) {
            // (Everything completed is grey: its own colours, round 17.)
            continue;
        }
        if (!allowed.some(expected => same(colour, expected, node))) {
            found.push({ rule: "every part is drawn in its card's ink at its kind's tint step", detail: kind + " " + name(node) + ": " + colour + ", not " + allowed.join(" / ") });
        }
    }
    return found;
}

/**
 * THE FIELD BAND HAS ONE OWNER (owner, 2026-12-05: "define the parts from the existing tiles, dialogs and floating cards, each kind owned by one component"):
 * every row of a layer's band run -- a `.legal-entity-org-section` that is not a Section band or a box's title, or anything else painted from side to side in a
 * field or part step of its card's ink -- is drawn by `FieldBand` (`data-part="field-band"`). A look-alike built by hand fails, by what it looks like, not by
 * its class. The Notes (`OptionalNote`, `data-part="note"`) are the run's next band (Design 2 s8) and own their band.
 */
export function measureFieldBandOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const RULE = "every field band in a layer is drawn by FieldBand";
    const root = getComputedStyle(document.documentElement);
    const step = name => root.getPropertyValue("--tint-step-" + name).trim();
    const resolve = (place, expression) => {
        const probe = document.createElement("i");
        probe.style.cssText = "position:absolute;width:0;height:0;background:" + expression;
        place.appendChild(probe);
        const colour = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return colour;
    };
    const ink = "var(--card-band-ink, hsl(var(--strategy-theme-hue, 217) var(--theme-bg-ink)))";
    const BOX = ".business-segment-grid-single .business-segment-box > .legal-entity-org-section:first-child, .business-segment-box > .legal-entity-org-section:first-child:has(> .legal-entity-label-info:only-child)";
    const NOT_A_FIELD = ".section-band, .section-band-stacked, .business-section-band, [data-part~=\"dialog-title\"], [data-part~=\"card-title\"], [data-part~=\"layer-title\"], " + BOX;
    const L = layer.getBoundingClientRect();
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.innerText ?? "").trim().split("\n")[0].slice(0, 28) + "\"";
    const found = [];
    for (const node of layer.querySelectorAll("*")) {
    // (A channel card's stage table (`.business-channel-table`: its Offerings, Actions per Journey Stage and Expenses) keeps its own heads and cells, as the
    // Customer Relationship table does (Design 2 s11, "keeps its own columns"): not a field's label or band. Seen once a channel has a lone card filling its layer,
    // Quillfield's LinkedIn, sideways, 2026-12-17.)
        if (!shown(node) || node.matches(NOT_A_FIELD) || node.closest(".section-tile, button, .option-picker-list, .app-tooltip, .info-note-panel, .business-channel-table")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        if (box.width < L.width - 40 || box.height < 8) {
            continue;
        }
        const colour = getComputedStyle(node).backgroundColor;
        const looks = node.matches(".legal-entity-org-section") || [step("field"), step("part")].some(strength => colour === resolve(node, "color-mix(in srgb, " + ink + " " + strength + ", transparent)"));
        if (!looks || node.matches('[data-part~="field-band"], [data-part~="note"]') || node.parentElement?.closest('[data-part~="field-band"], [data-part~="note"]')) {
            continue;
        }
        found.push({ rule: RULE, detail: name(node) });
    }
    return found;
}

/**
 * THE LINE HAS ONE OWNER (owner, 2026-12-05: "each kind owned by one component"): an element in a layer drawn as a line from side to side -- at most 6px tall,
 * with a ground or an edge of its own -- is the `Line` part (`data-part="line"` or `"double-line"`). A band's own edge is its band's, not a line element.
 */
export function measureLineOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const transparent = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    const L = layer.getBoundingClientRect();
    const found = [];
    for (const node of layer.querySelectorAll("*")) {
        if (!shown(node) || node.matches('[data-part~="line"], [data-part~="double-line"]') || node.closest(".section-tile, button, .option-picker-list, .app-tooltip, .info-note-panel, input, select, textarea, svg")) {
            continue;
        }
        const box = node.getBoundingClientRect();
        if (box.width < L.width - 40 || box.height > 6 || box.height < 0.5 || node.children.length > 0 || (node.textContent ?? "").trim()) {
            continue;
        }
        const style = getComputedStyle(node);
        const drawn = !transparent(style.backgroundColor) || style.backgroundImage !== "none" || parseFloat(style.borderTopWidth) > 0 && !transparent(style.borderTopColor) || parseFloat(style.borderBottomWidth) > 0 && !transparent(style.borderBottomColor);
        if (drawn) {
            found.push({ rule: "every line in a layer is drawn by Line", detail: node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " " + Math.round(box.width) + "x" + box.height.toFixed(1) });
        }
    }
    return found;
}

/**
 * THE LABEL HAS ONE OWNER (owner, 2026-12-05: "each kind owned by one component"): words in a layer drawn in the field label's look -- its size, weight and
 * colour, read from a `FieldLabel` in the same layer -- are a `FieldLabel` (`data-part="label"`) or a tick's words (`TickField`, `data-part="tick"`).
 */
export function measureLabelOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    // (A channel card's stage table (`.business-channel-table`: its Offerings, Actions per Journey Stage and Expenses) keeps its own heads and cells, as the
    // Customer Relationship table does (Design 2 s11, "keeps its own columns"): not a field's label or band. Seen once a channel has a lone card filling its layer,
    // Quillfield's LinkedIn, sideways, 2026-12-17.)
    const OWNERS = '[data-part~="label"], [data-part~="tick"], [data-part~="source-note"], [data-part~="dialog-title"], [data-part~="card-title"], [data-part~="layer-title"], button, a, input, select, textarea, .option-picker, .section-tile, .app-tooltip, .info-note-panel, .business-channel-table';
    /* The label's look is taken outside a finished (frozen) card: there every text, label or value, is in the one grey of everything completed
       (05-card-statuses-and-completed.css, "A FROZEN activity"), so a value would read as a label there by design. */
    const sample = [...layer.querySelectorAll('[data-part~="label"]')].find(node => shown(node) && !node.closest("[data-frozen]"));
    if (!sample) {
        return [];
    }
    const look = node => { const s = getComputedStyle(node); return [s.fontSize, s.fontWeight, s.color, s.letterSpacing, s.textTransform].join("|"); };
    const LABEL = look(sample);
    const found = [];
    const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        if (!parent || seen.has(parent) || !walker.currentNode.textContent.trim() || !shown(parent) || parent.closest(OWNERS)) {
            continue;
        }
        seen.add(parent);
        if (look(parent) === LABEL) {
            found.push({ rule: "every label in a layer is drawn by FieldLabel", detail: parent.tagName.toLowerCase() + "." + [...parent.classList].slice(0, 3).join(".") + " \"" + walker.currentNode.textContent.trim().slice(0, 30) + "\"" });
        }
    }
    return found;
}

/**
 * THE CELL HAS ONE OWNER PER KIND (owner, 2026-12-05: "each kind owned by one component"): every box a user types into in a layer is a `TextField` (text), a
 * `TextBox` (one line), a `NumberCell` (a figure) or a `DateCellInput` (a date) -- `data-part="cell ..."`.
 */
export function measureCellOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const found = [];
    for (const node of layer.querySelectorAll('textarea, [contenteditable="true"], [contenteditable=""], input:not([type="checkbox"], [type="radio"], [type="file"], [type="range"], [type="hidden"], [type="color"])')) {
        if (!shown(node) || node.matches('[data-part~="cell"]')) {
            continue;
        }
        found.push({ rule: "every box to type in is drawn by its cell component", detail: node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.getAttribute("aria-label") ?? "").slice(0, 30) + "\"" });
    }
    return found;
}

/**
 * A CELL TAKES ITS WIDTH STEP FROM WHAT IT HOLDS (owner, 2026-12-08: "All the cells (input, calender, dropdrow, etc) should have specific sizes
 * according to their use and place"; Design 7, VAR019 width step; Design 2 s4): every number cell in a layer is one of the steps (square 44, XS 80,
 * Code 128, S 220), or fills its column (as wide as the box it stands in, less that box's padding), or stands in a table (Design 2 s17, tables are
 * a declared exception). Any other width is a page's own size.
 */
export function measureCellWidths(scope) {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    // (A page such as Settings passes its own box; otherwise the layer on top.)
    const layer = typeof scope === "string" ? document.querySelector(scope) : [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const root = getComputedStyle(document.documentElement);
    const steps = ["--control-square", "--control-xs", "--control-code", "--control-s"].map(token => parseFloat(root.getPropertyValue(token))).filter(Number.isFinite);
    const found = [];
    for (const node of layer.querySelectorAll('[data-part~="figure"]')) {
        if (!shown(node) || node.closest("table, [role='table'], [role='grid']")) {
            continue;
        }
        const width = node.getBoundingClientRect().width;
        if (steps.some(step => Math.abs(width - step) <= 1)) {
            continue;
        }
        // (A parent drawn as display: contents gives its box to the one above it: a founder's field stands its cell in the founder grid's track.)
        let parent = node.parentElement;
        while (parent.parentElement && getComputedStyle(parent).display === "contents") {
            parent = parent.parentElement;
        }
        const ps = getComputedStyle(parent);
        const room = parent.getBoundingClientRect().width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - parseFloat(ps.borderLeftWidth) - parseFloat(ps.borderRightWidth);
        const track = ps.display.includes("grid") || ps.display.includes("flex");
        if (Math.abs(width - room) <= 1 || (track && width >= room - 1)) {
            continue;
        }
        // A cell that fills the rest of its flex row (a label beside it, the cell to the row's end: a price range's From and To side by side on a phone) fills its
        // column too (Design 2 s4, "Column").
        if (ps.display.includes("flex") && parseFloat(getComputedStyle(node).flexGrow) > 0) {
            const end = parent.getBoundingClientRect().right - parseFloat(ps.paddingRight) - parseFloat(ps.borderRightWidth);
            if (Math.abs(node.getBoundingClientRect().right - end) <= 1) {
                continue;
            }
        }
        // A cell in a grid track as wide as the track: it fills its track (Design 2 s4).
        if (ps.display.includes("grid")) {
            // (A subgrid's tracks are its parent grid's: a price range's From and To on a phone, each field on two of the range's four tracks.)
            const grid = ps.gridTemplateColumns.startsWith("subgrid") && parent.parentElement ? getComputedStyle(parent.parentElement) : ps;
            const columns = grid.gridTemplateColumns.split(" ").map(parseFloat);
            if (columns.some(column => Math.abs(width - column) <= 1)) {
                continue;
            }
        }
        found.push({ rule: "a number cell is one of the width steps or fills its column", detail: Math.round(width) + "px " + node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.getAttribute("aria-label") ?? "").slice(0, 40) + "\"" });
    }
    return found;
}

/**
 * THE TICK BOX HAS ONE OWNER (owner, 2026-12-05: "each kind owned by one component"): every tick box in a layer is `TickBox` (`data-part="tick-box"`). A checkbox,
 * a role="checkbox" or anything else drawn in the tick box's look (its size, edge and corner, read from a `TickBox` in the same layer) that it did not draw fails.
 */
export function measureTickBoxOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.getAttribute("aria-label") ?? node.textContent ?? "").trim().slice(0, 30) + "\"";
    const found = [];
    const OWNED = '[data-part~="tick-box"]';
    for (const node of layer.querySelectorAll('input[type="checkbox"], [role="checkbox"], [role="switch"]')) {
        if (shown(node) && !node.matches(OWNED)) {
            found.push({ rule: "every tick box is drawn by TickBox", detail: name(node) });
        }
    }
    const sample = [...layer.querySelectorAll(OWNED)].find(shown);
    if (sample) {
        const look = node => { const s = getComputedStyle(node); const box = node.getBoundingClientRect(); return [Math.round(box.width), Math.round(box.height), s.borderTopWidth, s.borderTopStyle, s.borderTopLeftRadius].join("|"); };
        const TICK = look(sample);
        for (const node of layer.querySelectorAll("span, div, i, button, label")) {
            if (!shown(node) || node.matches(OWNED) || node.querySelector(OWNED) || look(node) !== TICK || getComputedStyle(node).borderTopStyle === "none") {
                continue;
            }
            found.push({ rule: "every tick box is drawn by TickBox", detail: name(node) });
        }
    }
    return found;
}

/**
 * A LAYER NEVER SCROLLS SIDEWAYS (Design 2 s4, the phone: nothing reaches past the screen's side; owner 2026-12-06, the Theme card slid sideways): the open layer's
 * own scroller is no wider than its box, and the part reaching past its right edge is named.
 */
export function measureLayerSideScroll() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.getAttribute("aria-label") ?? node.textContent ?? "").trim().slice(0, 30) + "\"";
    const scrollers = [layer, layer.closest(".section-tile-overlay, .floating-card-scroller"), ...layer.querySelectorAll(".section-tile-dialog-body, .floating-card-body")].filter(Boolean);
    const found = [];
    for (const box of new Set(scrollers)) {
        const s = getComputedStyle(box);
        if (box.scrollWidth <= box.clientWidth + 1 || s.overflowX === "hidden" || s.overflowX === "clip" || s.overflowX === "visible") {
            continue;
        }
        const edge = box.getBoundingClientRect().left + box.clientWidth;
        const far = [...box.querySelectorAll("*")].filter(shown).filter(node => node.getBoundingClientRect().right > edge + 1).pop();
        found.push({ rule: "a layer never scrolls sideways", detail: name(box) + " " + box.scrollWidth + ">" + box.clientWidth + (far ? " by " + name(far) : "") });
    }
    return found;
}

/**
 * A TILE'S LIST STANDS UNDER ITS TITLE (Design 2 s6, the tile: the title on top, what it includes under it): on every screen, no line of a tile's list is drawn over its
 * title's words.
 */
export function measureTileListClear() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    const scope = layer ?? document;
    const found = [];
    for (const tile of scope.querySelectorAll(".section-tile-slot")) {
        if (!shown(tile) || (!layer && tile.closest(".section-tile-dialog, .floating-card-item"))) {
            continue;
        }
        const title = tile.querySelector(".section-tile-title");
        const list = tile.querySelector(".section-tile-list");
        if (!title || !list || !shown(title) || !shown(list)) {
            continue;
        }
        const words = [...title.getClientRects()].reduce((bottom, box) => Math.max(bottom, box.bottom), 0);
        const first = [...list.querySelectorAll("li")].find(shown);
        const top = (first ?? list).getBoundingClientRect().top;
        if (top < words - 1) {
            found.push({ rule: "a tile's list stands under its title", detail: (title.textContent ?? "").trim().slice(0, 40) + ": list " + Math.round(words - top) + "px over the title" });
        }
    }
    return found;
}

/** NOTHING IN A TILE MEETS ITS "+" (owner, 2026-12-09, items 12 and 22: "Tiles should be able to carry 4 listed items", "Check the in-tile blocks. The +
 *  button intersects with them"; Design 2 s9, a tile's list and picture keep above or beside the "+"): in the topmost layer (or the page), no listed item's words,
 *  colour or image block, typeface or symbol of a tile overlaps the tile's "+" box. */
export function measureTilePlusClear() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    const scope = layer ?? document;
    const found = [];
    for (const slot of scope.querySelectorAll(".section-tile-slot")) {
        if (!shown(slot) || (!layer && slot.closest(".section-tile-dialog, .floating-card-item"))) continue;
        const plus = slot.querySelector(":scope > .section-tile-plus, :scope > .plus-box, .section-tile-plus");
        if (!plus || !shown(plus)) continue;
        const box = plus.getBoundingClientRect();
        const rects = [];
        for (const line of slot.querySelectorAll(".section-tile-list > li:not([data-symbol-off])")) {
            if (!shown(line)) continue;
            const list = line.closest(".section-tile-list");
            const clip = list.getBoundingClientRect();
            // (A line's words are seen only inside its own box, before its padding: text cut by its ellipsis runs on past it in a Range's rects, unseen.)
            const own = line.getBoundingClientRect();
            const end = own.right - (parseFloat(getComputedStyle(line).paddingRight) || 0);
            const range = document.createRange();
            range.selectNodeContents(line);
            for (const rect of range.getClientRects()) {
                const left = Math.max(rect.left, own.left), right = Math.min(rect.right, end);
                const top = Math.max(rect.top, clip.top), bottom = Math.min(rect.bottom, clip.bottom);
                if (right - left > 0 && bottom - top > 1) rects.push({ left, right, top, bottom, what: (line.textContent ?? "").trim().slice(0, 24) });
            }
        }
        for (const block of slot.querySelectorAll(".brand-mosaic > *, .brand-specimens > *, .brand-tile-icon")) {
            if (shown(block)) { const r = block.getBoundingClientRect(); rects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, what: "a block" }); }
        }
        const hit = rects.find(rect => rect.right > box.left + 1 && rect.left < box.right - 1 && rect.bottom > box.top + 1 && rect.top < box.bottom - 1);
        if (hit) {
            found.push({ rule: "nothing in a tile meets its +", detail: (slot.querySelector(".section-tile-title")?.textContent ?? "a tile").trim().slice(0, 40) + ": " + Math.round(Math.min(hit.right, box.right) - Math.max(hit.left, box.left)) + " x " + Math.round(Math.min(hit.bottom, box.bottom) - Math.max(hit.top, box.top)) + "px over the + (" + hit.what + ")" });
        }
    }
    return found;
}

/** A PHONE'S EXPENSE x INSIDE ITS CARD (owner, 2026-12-09, item 26: "+ and x in one column matching the other x buttons"; Design 2 s11, "A delete x of a block
 *  stands at its top right corner, 12px from both edges"): in a channel card's Expenses, each expense's x stands inside its card, 12px from its top and right,
 *  and the Expenses' "+" stands in the same column. */
export function measureExpenseXInside() {
    const found = [];
    const rule = "an expense's x stands inside its card, the + in its column";
    for (const section of document.querySelectorAll(".business-subchannel-card .business-channel-expenses .business-channel-resources")) {
        if (!section.getClientRects().length) continue;
        const plus = section.querySelector(":scope > .business-channel-resources-head button");
        for (const row of section.querySelectorAll(":scope > .business-channel-resource-row")) {
            const card = row.querySelector(":scope > .business-channel-resource")?.getBoundingClientRect();
            const x = row.querySelector(":scope > .business-channel-resource-x")?.getBoundingClientRect();
            if (!card || !x) continue;
            if (Math.abs(card.right - x.right - 12) > 1.5 || Math.abs(x.top - card.top - 12) > 1.5) {
                found.push({ rule, detail: "x " + Math.round(card.right - x.right) + "px from the card's right, " + Math.round(x.top - card.top) + "px from its top" });
            }
            const box = plus?.getBoundingClientRect();
            if (box && Math.abs(box.right - x.right) > 1.5) {
                found.push({ rule, detail: "the + ends " + Math.round(box.right - x.right) + "px off the x's column" });
            }
        }
    }
    return found;
}

/** A JOURNEY STAGE'S LISTS ON A PHONE (owner, 2026-12-09, item 27: "Place the costs next to the labels. Place them as listed items. Fix the alignment"): in a
 *  stage's table, every action's words start at one left edge and every number at another; each expense's cost stands on its name's line, beside it. */
export function measureStageListAligned() {
    const found = [];
    const rule = "a journey stage's actions share one left edge, each cost beside its name";
    for (const list of document.querySelectorAll("table[data-record] td[data-col=\"actions\"] .channel-resource-numbered")) {
        if (!list.getClientRects().length) continue;
        const words = [...list.querySelectorAll(":scope > li .stage-record-words")].filter(node => node.getClientRects().length).map(node => node.getBoundingClientRect().left);
        if (words.length > 1 && Math.max(...words) - Math.min(...words) > 1) {
            found.push({ rule, detail: "action words start at " + words.map(Math.round).join(", ") });
        }
    }
    for (const cost of document.querySelectorAll(".stage-record-expenses .stage-record-expense-cost")) {
        const name = cost.previousElementSibling;
        if (!name || !cost.getClientRects().length) continue;
        const a = name.getClientRects(), b = cost.getClientRects()[0];
        const last = a[a.length - 1];
        if (last && b.top > last.top + last.height / 2 && b.left < last.right) {
            found.push({ rule, detail: (name.textContent ?? "").trim().slice(0, 30) + ": its cost stands under it" });
        }
    }
    return found;
}

/** A CARD'S CELLS AND PLAIN VALUES START AT ONE LEFT EDGE (owner, 2026-12-09, item 30, the phone's Resources card: "Make sure all the fields are properly
 *  aligned (label, cells, texts, controls)"; Design 2 s11, "A card's cells start at one left edge"): in the topmost floating card, every side-label field's cell or
 *  plain value (a one-option record such as a Group) starts where the others do. */
export function measureCardCellsOneEdge() {
    const body = [...document.querySelectorAll(".floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!body) return [];
    const lefts = [];
    for (const field of body.querySelectorAll(".business-foundation-field:not(.optional-field)")) {
        // (A price's From and To are laid by their own rule, side by side where the card holds both: owner, 2026-11-18, demand.css "A range, From and To".)
        if (!field.getClientRects().length || field.closest(".business-capability-cost-row, .optional-field-body, .business-channel-resources, .business-demand-range")) continue;
        const label = field.querySelector(":scope > .field-label, :scope > .business-foundation-label-info");
        const cell = field.querySelector(":scope > :is(.date-cell, .option-picker, input.interview-input, .business-capability-performers, .business-capability-static-value)");
        if (!label || !cell || !cell.getClientRects().length) continue;
        const l = label.getBoundingClientRect(), c = cell.getBoundingClientRect();
        if (c.top >= l.bottom - 1) continue;
        // (A pair on one row -- a price's From and To -- is one row of two fields, each label beside its own cell: the edge is the stacked rows'.)
        const row = [...field.parentElement.children].filter(other => other !== field && other.matches(".business-foundation-field") && other.getClientRects().length);
        if (row.some(other => { const o = other.getBoundingClientRect(); const f = field.getBoundingClientRect(); return o.top < f.bottom - 1 && o.bottom > f.top + 1; })) continue;
        lefts.push({ name: (label.textContent ?? "").trim().slice(0, 24), left: c.left });
    }
    if (lefts.length < 2) return [];
    const count = new Map();
    lefts.forEach(entry => count.set(Math.round(entry.left), (count.get(Math.round(entry.left)) ?? 0) + 1));
    const edge = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return lefts.filter(entry => Math.abs(entry.left - edge) > 1).map(entry => ({ rule: "a card's cells and plain values start at one left edge", detail: entry.name + " starts at " + Math.round(entry.left) + ", the others at " + edge }));
}

/**
 * ONE GRID IN EVERY FLOATED CARD (owner, 2026-12-09: "Use the 158 | 80 | 160 grid in every floated card"; Design 2 s4, "One grid in a floated card"): the card's
 * 424px of cells, from the name cell's left edge, is the label column (160), 12, the XS column (80), 12, the Date column (160). A cell starts on a grid line
 * (0, 172 or 264; 30 after a row's number, the Payment Plan's 18px order column and its 12px gap); 44 after a link symbol in the picker's row, its width is its documented step (Design 7 VAR019) or it ends on the name cell's right edge; every date cell is
 * the Date step (160); no cell covers a label or its "i".
 */
export function measureFloatedCardGrid() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.closest("[hidden]");
    const card = [...document.querySelectorAll(".floating-card-host .floating-card-body")].filter(shown).pop();
    if (!card || Math.abs(card.getBoundingClientRect().width - 494) > 1) return out;
    const rule = "a floated card's cells stand on its grid at their steps";
    const over = "no cell covers a label or its \"i\"";
    const date = "every date cell is the Date step (160px)";
    const name = [...card.querySelectorAll(".card-name-input, .strategy-numbered-name, .strategy-name-input")].find(shown);
    const box = card.getBoundingClientRect();
    const L = name ? name.getBoundingClientRect().left : box.left + 13;
    const R = L + 424;
    // (A card with no x -- a Relationship Type's stage table -- runs its content on to its own padding: that edge is a line too.)
    const hasX = [...card.querySelectorAll("button")].some(button => shown(button) && button.getBoundingClientRect().left > box.right - 60 && button.getBoundingClientRect().top < box.top + 70);
    // (A card whose label column is its widest label -- a Revenue Stream's, a funding source's (owner, 2026-12-10: "The labels should fit in a single row") --
    // starts its cells 12px after that column.)
    const own = parseFloat(card.querySelector(".business-foundation-card")?.style.getPropertyValue("--card-own-label-col") || "0");
    const STARTS = [0, 30, 172, 264, ...(own > 160 ? [own + 12] : [])], ENDS = [160, 252, 424, ...(hasX ? [] : [box.right - 13 - L])], STEPS = [44, 80, 128, 160, 220, 300, 420];
    const near = (value, list) => list.some(v => Math.abs(value - v) <= 1.5);
    const what = node => (node.getAttribute("aria-label") || node.closest("[aria-label]")?.getAttribute("aria-label") || node.className || "").toString().slice(0, 40);
    const controls = [...card.querySelectorAll("input.interview-input:not([type=checkbox], [type=radio], [type=color]), button.option-picker-trigger, .date-cell, .month-picker-trigger, textarea, .numbered-list")]
        .filter(node => shown(node) && node !== name && !name?.contains(node) && !node.parentElement.closest(".date-cell, .month-picker-trigger, .option-picker-trigger, .numbered-list") && !node.closest(".brand-hex-cell, .card-head, .strategy-box-head, .rating-scale-group-list"))
        // (Rows that keep their own layout, as before the grid (owner, 2026-12-10: "Why did you change the From To?", "This section was very nice placed all these
        // information horizontally next to each other!"): a Competitor's or an Offering's Type and price range, a cost row, a founder's pairs. Their own rows:
        // floated-rows-one-line, range-cells-aligned, picker-options-whole. A Competitor's Per, Unit Name and How Often under its range (the price proposal's P1)
        // are the range's own rows, their cells from its label column: card-cells-one-edge.)
        // (A Relationship Type's stage table keeps its own columns, each at least its heading (owner, 2026-12-10, "Adjust the columns so the journey stage i
        // could fit in a single row"; Design 2 s11, "The Customer Relationship table keeps its own columns"): row relationship-heads-one-row.)
        // (A channel's expense is a card in the channel's card (`.business-channel-resource`, its own tint and padding): its cells stand on that card's edge, not on
        // the floated card's grid -- seen once a channel has a lone card with an expense, Quillfield's LinkedIn, 2026-12-17.)
        .filter(node => !node.closest(".business-demand-range, .business-demand-per, .business-field-run-compact, .business-capability-cost-row, .business-founder-grid, .business-relationship-stage-row, .business-channel-resource"));
    // (A rated group's two lists side by side (a Competitor's strengths and weaknesses) are the rating group's own two halves, not rows of the grid.)
    const labels = [...card.querySelectorAll(".field-label, .business-foundation-label-info, .info-note-button, label")].filter(shown);
    // (A label cut by its column -- its "i" hidden under the cell, owner 2026-12-09 -- is covered as surely as one a cell stands on.)
    for (const label of labels.filter(node => node.matches(".field-label, .business-foundation-label-info"))) {
        // (What it draws -- its words and its parts' boxes; an "i"'s press area on a touch screen, drawn by nothing, runs past it unseen and is not a cut.)
        const range = document.createRange();
        range.selectNodeContents(label);
        const left = label.getBoundingClientRect().left;
        const drawn = Math.max(range.getBoundingClientRect().right - left, ...[...label.querySelectorAll("*")].filter(shown).map(part => part.getBoundingClientRect().right - left));
        if (label.scrollWidth > label.clientWidth + 1 && drawn > label.clientWidth + 1 && getComputedStyle(label).overflowX !== "visible") {
            out.push({ rule: over, detail: "\"" + (label.textContent ?? "").trim().slice(0, 24) + "\" cut by its column" });
        }
    }
    for (const control of controls) {
        const r = control.getBoundingClientRect();
        if (r.right > R + 60) continue;
        const left = r.left - L, right = r.right - L;
        if (control.matches(".date-cell, .month-picker-trigger") && Math.abs(r.width - 160) > 1) {
            out.push({ rule: date, detail: what(control) + ": " + Math.round(r.width) + "px" });
        }
        // (A link symbol in the picker's own row, its label above (Design 2 s4, "One grid in a floated card": 44 after it, `--link-slot`): the picker starts after it.)
        const row = control.closest(".business-capability-performer");
        const linked = !!row && [...row.children].some(part => part !== control && !part.contains(control) && part.matches(".business-link-symbol, .business-capability-row-spacer") && shown(part) && part.getBoundingClientRect().right <= r.left + 1);
        // (An Activity's Team row with hours (Design 2 s4, "A Team row with hours"; owner, 2026-12-16 07:36 UTC+2): the hours in the XS cell at the row's end,
        // 344 to 424, the dropdown ending 8px before it, at 336.)
        const hoursRow = !!row && [...row.children].some(part => part.matches(".business-capability-performer-hours, .business-capability-row-spacer-hours") && shown(part));
        if (hoursRow && control.matches(".business-capability-performer-hours") && near(left, [344]) && near(right, [424])) continue;
        // (A one-off's or an annual routine's hours in the Code cell beside it, 296 to 424, the dropdown to 288 (owner, 2026-12-27 09:59 UTC+2: "Follow the green's
        // card, place the hrs next to the names"); a Production card's Unit with its Qty in the XS cell after it, as an Input's amount (owner, 2026-12-27).)
        const codeRow = hoursRow && !!row.closest(".business-capability-performers")?.querySelector(":scope > .business-capability-performer > .business-capability-performer-hours[data-size='code']");
        if (codeRow && control.matches(".business-capability-performer-hours") && near(left, [296]) && near(right, [424])) continue;
        if (codeRow && control.matches(".option-picker-trigger") && near(left, linked ? [...STARTS, 44] : STARTS) && near(right, [288])) continue;
        const qtyRow = !!row && [...row.children].some(part => part.matches(".business-capability-production-qty") && shown(part));
        if (qtyRow && control.matches(".option-picker-trigger") && near(left, linked ? [...STARTS, 44] : STARTS) && near(right, [336])) continue;
        if (hoursRow && control.matches(".option-picker-trigger") && near(left, linked ? [...STARTS, 44] : STARTS) && near(right, [336])) continue;
        // (A Dates Away row (Design 2 s4, "Milestones": "its Kind's dropdown in the name's place, then its From and To on the last two columns, each the Date
        // step"): the From from 92 and the To from 264, both 160; the Kind from 30 to the x -- on a card with no x column (a Founder's, `ownEdge`) the x stands
        // on the content's edge, so the Kind ends 44 before it, at 380. Nightly 2026-12-16.)
        const away = !!control.closest(".business-dates-away");
        if (away && control.matches(".date-cell") && near(left, [92, 264]) && near(r.width, [160])) continue;
        if (away && control.matches(".option-picker-trigger") && near(left, [30]) && near(right, [380, 424])) continue;
        if (!near(left, linked ? [...STARTS, 44] : STARTS)) {
            out.push({ rule, detail: what(control) + " starts at " + Math.round(left) });
        } else if (!near(right, ENDS) && !near(r.width, STEPS) && control.getAttribute("data-size") !== "hug" && !control.closest('[data-size="hug"]') && !(control.matches(".option-picker-trigger") && control.closest(".business-founder-grid, .card-field-pairs-grid"))) {
            out.push({ rule, detail: what(control) + " " + Math.round(r.width) + "px, ending at " + Math.round(right) });
        }
        const hit = labels.find(label => { const b = label.getBoundingClientRect(); return !control.contains(label) && !label.contains(control) && b.right > r.left + 1 && b.left < r.right - 1 && b.bottom > r.top + 1 && b.top < r.bottom - 1; });
        if (hit) {
            out.push({ rule: over, detail: what(control) + " over \"" + (hit.textContent || hit.getAttribute("aria-label") || "i").trim().slice(0, 24) + "\"" });
        }
    }
    return out;
}

/**
 * THE TILE HAS ONE OWNER (owner, 2026-12-05: "each kind owned by one component"): every tile in a layer is drawn by `Tile` (its slot is `data-part="tile"`), its
 * add tile by `AddButton` (`data-part="add-tile"`). A `.section-tile`, or anything else drawn in the tile's look (square, its corner, edge and shadow, read from a
 * `Tile` in the same layer) that neither drew, fails.
 */
export function measureTileOwner() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 3).join(".") + " \"" + (node.getAttribute("aria-label") ?? node.textContent ?? "").trim().slice(0, 30) + "\"";
    const OWNED = '[data-part~="tile"], [data-part~="add-tile"]';
    const found = [];
    for (const node of layer.querySelectorAll(".section-tile")) {
        if (shown(node) && !node.closest(OWNED)) {
            found.push({ rule: "every tile is drawn by Tile", detail: name(node) });
        }
    }
    const sample = [...layer.querySelectorAll('[data-part~="tile"] > .section-tile')].find(shown);
    if (sample) {
        const look = node => { const s = getComputedStyle(node); return [s.borderTopLeftRadius, s.borderTopWidth, s.borderTopStyle, s.boxShadow].join("|"); };
        const TILE = look(sample);
        const side = sample.getBoundingClientRect().width;
        for (const node of layer.querySelectorAll("div, button, a, section, li")) {
            const box = node.getBoundingClientRect();
            if (!shown(node) || node.closest(OWNED) || node.querySelector(OWNED) || Math.abs(box.width - box.height) > 2 || box.width < side * 0.6 || look(node) !== TILE || getComputedStyle(node).boxShadow === "none") {
                continue;
            }
            found.push({ rule: "every tile is drawn by Tile", detail: name(node) });
        }
    }
    return found;
}

/** A STRATEGY THEME'S NESTED CARDS (owner, 2026-12-08: "Between the nested rails and the cards, required an edge (like the Theme cards)", "Check the gaps
 *  (description, card's header)", "What is this bright colour band above the Theme's header?", "What about initiatives, and Metric?"; Design 2 s8, "A card's
 *  parts"): in the top layer, every Goal, Objective, Metric and Initiatives box has a title band behind its head, the band starts at its card's top edge (no
 *  strip of ground over it, nothing clipping it), a field under the band that is no band stands 12px under it, and every nested card's edge is the layer's. */
export function measureStrategyNest() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer || !layer.querySelector(".strategy-theme-dialog, .strategy-goal-card")) {
        return [];
    }
    const out = [];
    const rule = "a nested Strategy card: its title band from its top edge, 12px under the band, the Theme's edge";
    const shown = node => node.getClientRects().length > 0 && node.getBoundingClientRect().height > 0 && getComputedStyle(node).visibility !== "hidden";
    const clear = colour => colour === "rgba(0, 0, 0, 0)" || colour === "transparent" || /\/ 0\)$/.test(colour);
    const edge = getComputedStyle(layer).borderLeftColor;
    const name = node => (node.innerText ?? "").trim().split("\n")[0].slice(0, 24) || node.className.toString().slice(0, 40);
    const heads = [...layer.querySelectorAll(":is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box) > .strategy-box-head, .strategy-theme-fields > .strategy-theme-head:first-child")].filter(shown);
    for (const head of heads) {
        const card = head.parentElement.matches(".strategy-theme-fields") ? layer : head.parentElement;
        const band = getComputedStyle(head, "::before");
        if (band.content === "none" || clear(band.backgroundColor)) {
            // (A Theme's head with no band of its own on a sideways phone: the layer's title band stands above it there.)
            if (card !== layer) {
                out.push({ rule, detail: name(head) + ": no title band" });
            }
            continue;
        }
        const box = head.getBoundingClientRect();
        const top = box.top + parseFloat(band.top), bottom = box.bottom - parseFloat(band.bottom);
        const inner = card.getBoundingClientRect().top + (parseFloat(getComputedStyle(card).borderTopWidth) || 0);
        if (Math.abs(top - inner) > 1) {
            out.push({ rule, detail: name(head) + ": band from " + Math.round(top) + ", the card's top edge at " + Math.round(inner) });
        }
        // (What clips the band: the nearest box between the head and its card that hides what overflows it.)
        for (let node = head.parentElement; node && node !== card.parentElement; node = node.parentElement) {
            if (getComputedStyle(node).overflowY !== "visible" && node.getBoundingClientRect().top > top + 1) {
                out.push({ rule, detail: name(head) + ": its band cut " + Math.round(node.getBoundingClientRect().top - top) + "px at the top by " + node.className.toString().slice(0, 40) });
                break;
            }
        }
        const next = head.parentElement.matches(".strategy-theme-fields") ? head.nextElementSibling : [...head.parentElement.children].find(child => child !== head && shown(child) && !child.matches(".strategy-card-nav-lane, .strategy-box-nav"));
        const first = next?.matches(".strategy-box-body") ? [...next.children].find(shown) : next;
        if (first && shown(first) && !first.matches(".legal-entity-org-section") && !head.parentElement.matches(".strategy-initiatives-box")) {
            const gap = Math.round(first.getBoundingClientRect().top - bottom);
            if (gap < 11) {
                out.push({ rule, detail: name(head) + ": " + name(first) + " " + gap + "px under the band" });
            }
        }
        // (A layer drawn with no frame -- a sideways phone's -- has no edge to match.)
        if (card !== layer && !clear(edge) && parseFloat(getComputedStyle(layer).borderLeftWidth) > 0 && getComputedStyle(card).borderLeftColor !== edge) {
            out.push({ rule, detail: name(head) + ": edge " + getComputedStyle(card).borderLeftColor + ", the Theme's " + edge });
        }
    }
    return out;
}

/** A DIALOG'S TILE TITLES ONE SIZE (Design 2 s4, "Sizes by screen": a dialog tile's title 16px at 1024 to 18px at 1536 and wider; owner, 2026-12-08, "Did you check
 *  their text size?", the Roadmap's word a first heading's size beside the Themes', cut to "ROA..."): every tile title of the topmost dialog is the one size. */
export function measureDialogTileTitles() {
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    if (!dialog) {
        return [];
    }
    const titles = [...dialog.querySelectorAll(".section-tile > .section-tile-title")].filter(node => node.getClientRects().length && node.textContent.trim());
    const sizes = [...new Set(titles.map(node => Math.round(parseFloat(getComputedStyle(node).fontSize) * 10) / 10))];
    return sizes.length > 1 ? [{ rule: "a dialog's tile titles are one size", detail: titles.map(node => node.textContent.trim().slice(0, 16) + " " + Math.round(parseFloat(getComputedStyle(node).fontSize) * 10) / 10 + "px").join(", ") }] : [];
}

/** A DIALOG'S CARD TILES THREE A ROW ON A LAPTOP (Design 2 s4, "Dialog tile": three to a row; owner, 2026-12-10 13:02 UTC+2, Bespoke Commissions: "why only 2, why the
 *  Bespoke commision has larger tiles?"): the open dialog's card grid of three tiles or more holds three in its first row, at the page's tile size. A laptop only. */
export function measureDialogTilesThreeLaptop() {
    if (matchMedia("(pointer: coarse)").matches || innerWidth <= 600) {
        return [];
    }
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    const out = [];
    for (const grid of dialog ? dialog.querySelectorAll(".card-boxes > .card-tile-grid.section-tiles") : []) {
        const tiles = [...grid.children].filter(node => node.getClientRects().length && !node.matches(".add-card-slot"));
        if (tiles.length < 3 || grid.closest(".strategy-period-themes")) {
            continue;
        }
        const top = Math.round(tiles[0].getBoundingClientRect().top);
        const row = tiles.filter(node => Math.round(node.getBoundingClientRect().top) === top).length;
        if (row !== 3) {
            out.push({ rule: "a dialog's card tiles stand three a row on a laptop", detail: (grid.getAttribute("aria-label") ?? "a grid").slice(0, 40) + ": " + row + " a row, " + Math.round(tiles[0].getBoundingClientRect().width) + "px" });
        }
    }
    return out;
}

/** A DIALOG'S TILES TWO A ROW ON A TABLET HELD SIDEWAYS (Design 2 s4, "Dialog tile"; owner, 2026-12-09 18:18 UTC+2: "in dialogue cards, there should be 2 columns (not 3)"):
 *  the open dialog's first row of tiles holds two, each half its box less the gap (the Inventory's page-wide grid and the Strategic Period's Themes keep theirs). Only on a
 *  sideways touch screen; elsewhere nothing to say. */
export function measureDialogTilesTwoSideways() {
    if (!matchMedia("(pointer: coarse) and (orientation: landscape) and (min-width: 601px) and (max-width: 1799px) and (min-height: 480px)").matches) {
        return [];
    }
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    const out = [];
    for (const grid of dialog ? dialog.querySelectorAll(".section-tiles-box > .section-tiles, .card-boxes > .card-tile-grid.section-tiles") : []) {
        const tiles = [...grid.children].filter(node => node.getClientRects().length && !node.matches(".add-card-slot"));
        if (tiles.length < 3 || grid.closest(".strategy-period-themes")) {
            continue;
        }
        const top = Math.round(tiles[0].getBoundingClientRect().top);
        const row = tiles.filter(node => Math.round(node.getBoundingClientRect().top) === top).length;
        if (row !== 2) {
            out.push({ rule: "a dialog's tiles stand two a row on a tablet held sideways", detail: (grid.getAttribute("aria-label") ?? "a grid").slice(0, 30) + ": " + row + " a row, " + Math.round(tiles[0].getBoundingClientRect().width) + "px" });
        }
    }
    return out;
}

/** A TILE THAT IS ITS TITLE ALONE HAS ITS WORDS ON ITS MIDDLE LINE (owner, 2026-12-08, "Why Roadmap is not centered"; Design 2, "The mid-line rule"): on the
 *  page and in its layers, the words of a title-alone tile (the Roadmap, Inventory, Completed: data-title-alone) -- the title's box less its padding -- have
 *  their centre on the tile's centre, within 1.5px. */
export function measureTitleAlone() {
    const out = [];
    for (const tile of document.querySelectorAll(".section-tile[data-title-alone]")) {
        const title = tile.querySelector(":scope > .section-tile-title");
        if (!title || !tile.getClientRects().length || tile.closest("[hidden]")) {
            continue;
        }
        const t = tile.getBoundingClientRect(), r = title.getBoundingClientRect(), s = getComputedStyle(title);
        const words = (r.top + parseFloat(s.paddingTop) + r.bottom - parseFloat(s.paddingBottom)) / 2;
        const off = words - (t.top + t.bottom) / 2;
        if (Math.abs(off) > 1.5) {
            out.push({ rule: "a tile that is its title alone has its words on its middle line", detail: (title.innerText ?? "").trim().slice(0, 24) + ": " + off.toFixed(1) + "px from the middle" });
        }
    }
    return out;
}

/**
 * THE TEXT SIZES BY SCREEN GROUP (Design 2 s4, "Text sizes by screen group"; owner 2026-12-08, "use this table as design system"): each purpose's text is its
 * group's step -- page title, chapter title, dialog title, item (tile title, card title, section band), body (labels, typed text, tile lists), small (captions,
 * add-button words). The group is read from the screen as the stylesheet reads it.
 */
export function measureTextSizes() {
    const out = [];
    const phone = matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
    // (A tablet, upright or held sideways, takes the tablet's sizes (owner, 2026-12-09 18:18 UTC+2); 1800 and over is a monitor whatever the pointer.)
    const tablet = !phone && matchMedia("(pointer: coarse) and (min-width: 601px) and (min-height: 480px)").matches && !matchMedia("(min-width: 1800px)").matches;
    const monitor = !phone && !tablet && matchMedia("(min-width: 1800px)").matches;
    const group = phone ? "phone" : tablet ? "tablet" : monitor ? "monitor" : "laptop";
    const steps = {
        phone: { page: 20, chapter: 18, dialog: 18, item: 16, body: 14, small: 12 },
        tablet: { page: 26, chapter: 22, dialog: 20, item: 16, body: 16, small: 12 },
        laptop: { page: 30, chapter: 26, dialog: 22, item: 18, body: 16, small: 14 },
        monitor: { page: 34, chapter: 28, dialog: 24, item: 18, body: 18, small: 14 },
    }[group];
    const shown = node => node.getClientRects().length > 0 && !node.closest("[hidden], [aria-hidden='true']") && getComputedStyle(node).visibility !== "hidden";
    const purposes = [
        ["page", ".interview-header h1 > .interview-header-page-title"],
        ["chapter", ".business-capability > .business-foundation-card:not(.section-tile-dialog) .answer-column-label"],
        ["dialog", ".section-tile-dialog-body > div > .business-engagement-section-head .field-group-title:not([data-top-back] *)"],
        // (A tile's title at the body step, one under the item step: owner, 2026-12-27 09:48 UTC+2, "the next lower in the hierarchy".)
        ["body", ".section-tile:not(.card-tile, [data-title-small]) > .section-tile-title:not(.card-box-add-words, .section-tile-dialog[data-symbol-layout] *, .section-tiles-completed[data-squeezed] *)"],
        // (A band's words: whatever element an editor puts them in, section-band.css's "Its words"; the band box itself is not text.)
        ["item", ":is(.section-band, .section-band-stacked):not([data-top-back] *) :not(button, button *, svg, svg *, .info-note, .info-note *)"],
        // (A dialog tile's list at the small step, a master tile's -- a page's or a chapter's -- at the body step: owner, 2026-12-12, "Keep the text in the listed
        // dialogue tiles as it is", "At the Master Tiles (chapter) use the next larger text type".)
        ["small", ".section-tile-dialog .section-tile-list > li"],
        ["body", ".section-tile-list > li:not(.section-tile-dialog *)"],
        ["body", ".field-label:not(.business-engagement-section-head *, .section-band *, .section-band-stacked *, [data-top-back] [data-top-title] *)"],
        ["small", ".floating-card-recorded, .save-status-text"],
    ];
    for (const [purpose, selector] of purposes) {
        for (const node of document.querySelectorAll(selector)) {
            if (!shown(node)) continue;
            // (Only an element holding words of its own.)
            // (A dialog's title in a band's box (a Mission & Vision part on a tablet or laptop, in capitals as every dialog title since 2026-12-09) is a dialog
            // title, not a band: acts.mjs's rule. On a phone such a part is a section band, in mixed case.)
            if (purpose === "item" && node.closest('[data-part~="dialog-title"]') && (!phone || getComputedStyle(node).textTransform !== "uppercase")) continue;
            // (A dialog's tile titles on a phone take the small step (owner, 2026-12-15: "I prefer the smaller text, use that one on mobiles, for the in dialogue
            // card tiles"): row dialog-tile-titles-item-size checks them.)
            if (purpose === "body" && phone && node.matches(".section-tile-title") && node.closest(".section-tile-dialog")) continue;
            if (node.matches(":is(.section-band, .section-band-stacked) *") && ![...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim())) continue;
            const size = parseFloat(getComputedStyle(node).fontSize);
            // (A chapter heading too long for its frame steps down 2px at a time to 18px, on one line (fitHeading; Design 2 s4, "Text sizes by screen group", Rules).)
            if (purpose === "chapter" && node.style.fontSize !== "" && size < steps[purpose] && size >= 18) continue;
            if (Math.abs(size - steps[purpose]) > 0.5) {
                out.push({ rule: "every text is its purpose's size in its screen group", detail: group + ", " + purpose + " " + steps[purpose] + "px: " + (node.innerText ?? "").trim().slice(0, 24) + " is " + size + "px" });
                break;
            }
        }
    }
    return out;
}

/** THE DIALOG'S HEADER, ITS BACK AND ITS TAB'S ARROWS (owner, 2026-12-09; Design 2 s8, "The dialog header", "Carousel arrows"): every part of the header the title's
 *  size, the part shown now bold and the parts before it regular links; where a dialog's tab stands beside it, its Back is the arrow before the title (none in the
 *  tab) and its arrows are in the tab, none beside the layer. */
export function measureDialogHeadAndRail() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(shown).pop();
    if (!dialog) {
        return out;
    }
    const style = "a dialog's header is one style: every part the title's size, the part shown now bold, the parts before it links";
    const line = [...dialog.querySelectorAll(".dialog-heading-line")].find(shown);
    if (line) {
        // (The path in its order: the dialogs it was opened from, the title, the views opened in it.)
        const parts = [...line.querySelectorAll(".dialog-heading-title, .dialog-heading-sub")].filter(shown);
        const title = line.querySelector(".dialog-heading-title") ?? parts[0];
        const size = node => Math.round(parseFloat(getComputedStyle(node).fontSize) * 10) / 10;
        const weight = node => parseFloat(getComputedStyle(node).fontWeight);
        for (const part of parts) {
            if (size(part) !== size(title)) {
                out.push({ rule: style, detail: (part.textContent ?? "").trim().slice(0, 24) + " " + size(part) + "px, the title " + size(title) + "px" });
            }
        }
        const current = parts[parts.length - 1];
        if (parts.length > 1) {
            if (weight(current) < 600) {
                out.push({ rule: style, detail: (current.textContent ?? "").trim().slice(0, 24) + ": the part shown now is not bold" });
            }
            for (const part of parts.slice(0, -1)) {
                if (!part.matches("button.text-link") || weight(part) >= 600) {
                    out.push({ rule: style, detail: (part.textContent ?? "").trim().slice(0, 24) + ": an earlier part is not a regular link" });
                }
            }
        }
    }
    // (The dialog's own tab only: while a floating card is open over it, the tab is the card's, and the dialog keeps no arrows of its own.)
    const tab = [...document.querySelectorAll(".floating-card-host")].some(shown) ? null : [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].filter(shown).pop();
    if (tab && tab.querySelectorAll(".bullet-rail-item").length > 1 && innerWidth > 600 && !matchMedia("(orientation: landscape) and (max-height: 479px)").matches && !matchMedia("(orientation: portrait) and (min-width: 601px) and (pointer: coarse)").matches) {
        const back = "a dialog's Back is the arrow before its title, and its tab holds its arrows";
        // (The tab's own dialog: the one in its overlay -- a dialog opened over it, the Roadmap, keeps its Back at its foot.)
        const own = tab.closest(".section-tile-overlay")?.querySelector(":scope > .section-tile-dialog") ?? dialog;
        // (Only the first level has a Back: a view opened in a dialog, or a dialog opened in another, goes back by its path; Design 2, "The Back only at the first level".)
        const head = own === dialog && !dialog.hasAttribute("data-path-deep") ? dialog.querySelector('[data-part~="dialog-title"]') : null;
        if (head && shown(head)) {
            const arrow = head.querySelector(":scope > .dialog-title-back");
            if (!arrow) {
                out.push({ rule: back, detail: "no Back before the title" });
            } else {
                // (Before the words, never over them: a Back moved by an offset meant for the footer's stood on the title's first letter, round 3.)
                // (The words on the Back's own row: Inventory's head stands its count on a row above the Back and its legend.)
                const row = arrow.getBoundingClientRect();
                const words = [...head.children].find(part => part !== arrow && shown(part) && (part.textContent ?? "").trim() && part.getBoundingClientRect().bottom > row.top && part.getBoundingClientRect().top < row.bottom);
                if (words && arrow.getBoundingClientRect().right > words.getBoundingClientRect().left + 0.5) {
                    out.push({ rule: back, detail: "the Back stands over the title's words" });
                }
            }
            if (tab.querySelector(".carousel-rail-back")) {
                out.push({ rule: back, detail: "a Back in the tab as well" });
            }
        }
        if (tab.querySelectorAll(".bullet-rail-item").length > 1) {
            if (tab.querySelectorAll(":scope > .carousel-rail-arrow").length !== 2) {
                out.push({ rule: back, detail: "the tab holds " + tab.querySelectorAll(":scope > .carousel-rail-arrow").length + " arrows" });
            }
            if ([...document.querySelectorAll(".carousel-arrow")].some(shown)) {
                out.push({ rule: back, detail: "an arrow beside the layer" });
            }
        }
    }
    return out;
}

/** AN OBJECTIVE'S AND A METRIC'S HEAD (owner, 2026-12-09: "place the input name call under their labels ... the minimise control in their cards, left side of
 *  the + button"): the name cell under the kind's row; the tiles symbol in the head, 12px before the "+"; a card's tag edged on all four sides. */
export function measureStrategyHeads() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const rule = "a Theme's, a Goal's, an Objective's and a Metric's name cell stands under its kind's row, the tiles symbol 12px before the +";
    for (const head of [...document.querySelectorAll(":is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box):not(.strategy-initiatives-box) > .strategy-box-head, .strategy-theme-fields > .strategy-box-head:not([data-top-title])")].filter(shown)) {
        const name = head.querySelector(":scope > .strategy-numbered-name");
        const kind = head.querySelector(":scope > .strategy-head-kind");
        if (!name || !kind) {
            continue;
        }
        const words = (kind.textContent ?? "").trim().slice(0, 16);
        if (name.getBoundingClientRect().top < kind.getBoundingClientRect().bottom - 1) {
            out.push({ rule, detail: words + ": the name cell beside the kind" });
        }
        const tiles = head.querySelector(":scope > .strategy-box-tiles");
        const plus = head.querySelector(":scope > .strategy-box-actions button");
        if (tiles && plus && Math.abs(plus.getBoundingClientRect().left - tiles.getBoundingClientRect().right - 12) > 1.5) {
            out.push({ rule, detail: words + ": tiles symbol " + Math.round(plus.getBoundingClientRect().left - tiles.getBoundingClientRect().right) + "px before the +" });
        }
        if (head.parentElement.querySelector(":scope > .strategy-card-nav-lane .strategy-box-tiles")) {
            out.push({ rule, detail: words + ": a tiles symbol in the tag too" });
        }
    }
    const tag = "a card's rail tag is edged on all four sides";
    for (const nav of [...document.querySelectorAll(".strategy-card-nav")].filter(shown)) {
        const c = getComputedStyle(nav);
        if (c.position !== "static" && !(parseFloat(c.borderLeftWidth) > 0)) {
            out.push({ rule: tag, detail: "no edge at the side against its card" });
        }
    }
    const date = "a date cell shows its date whole";
    for (const input of [...document.querySelectorAll(".month-picker-trigger input, input.month-picker-trigger")].filter(shown)) {
        if (input.scrollWidth > input.clientWidth + 1) {
            out.push({ rule: date, detail: input.value + ": cut" });
        }
    }
    return out;
}

/** EVERYTHING IN A STRATEGY CARD ENDS BEFORE ITS x COLUMN (owner, 2026-12-10 08:21 UTC+2: "Each cards content should not reach the x button! I asked you to cut
 *  the excessive parts, not to extent the rest!"; Design 2 s8, "Cells end before the x column"): in a Theme, a Goal, an Objective and a Metric, the name cell, every
 *  field under the head and a nested card end on one line, 12px before the x (the "+"'s right edge). */
export function measureStrategyRightEdge() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const rule = "a Strategy card's name cell, fields and nested cards end 12px before its x";
    const CARD = ".strategy-goal-box, .strategy-objective-box, .strategy-metric-box:not(.strategy-initiatives-box)";
    for (const box of [...document.querySelectorAll(".strategy-theme-fields, " + CARD)].filter(shown)) {
        if (box.closest("[data-top-back]") && innerWidth <= 600) continue;
        const head = box.querySelector(":scope > .strategy-box-head");
        const name = head?.querySelector(":scope > .strategy-numbered-name");
        const x = [...(head?.querySelectorAll(".strategy-box-actions button") ?? [])].filter(shown).pop();
        if (!name || !shown(name) || !x) continue;
        const line = x.getBoundingClientRect().left - 12;
        const kind = (head.querySelector(".strategy-head-kind-name")?.textContent ?? "").trim();
        const theme = box.classList.contains("strategy-theme-fields");
        const body = box.querySelector(":scope > .strategy-box-body") ?? box;
        const parts = [name, ...body.children, ...(theme ? [...box.parentElement.children].filter(c => c !== box) : [])];
        // (An Objective's columns are read by what stands in them: its date and Responsible fields, its Initiatives and its Metrics.)
        const open = part => part.matches(".strategy-objective-columns, .strategy-subsection") ? [...part.children].flatMap(open) : [part];
        const fields = parts.flatMap(open).filter(field => shown(field) && !field.matches(".strategy-box-head, .strategy-card-nav-lane, .strategy-objective-cell-group"));
        for (const field of fields) {
            const right = field.matches(".strategy-goal-card") ? field.querySelector(":scope > .strategy-goal-box")?.getBoundingClientRect().right ?? field.getBoundingClientRect().right : field.getBoundingClientRect().right;
            if (Math.abs(right - line) > 1.5) {
                out.push({ rule, detail: kind + ": " + String(field.className).split(" ")[0] + " ends " + Math.round(right - line) + "px from the line before the x" });
            }
        }
    }
    return out;
}

/**
 * A COMPETITOR'S FROM AND TO (owner, 2026-12-09, item 6: "From, and To. Their cells need alignment, and they seem too large"; Design 2 s11, "A card's cells start at
 * one left edge"): the From cell starts where the card's Type list does (the card's one label column, OneLabelColumn), and where From and To stand on one row
 * their cells are one width.
 */
export function measureRangeCellsAligned() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const found = [];
    for (const range of document.querySelectorAll(".business-demand-range")) {
        if (!shown(range)) {
            continue;
        }
        const cells = [...range.querySelectorAll(":scope > .business-field-inline > input.number-cell")].filter(shown);
        const card = range.closest(".business-foundation-card");
        const type = card ? [...card.querySelectorAll(".business-field-run-compact > .business-field-inline > .option-picker")].find(shown) : null;
        if (cells.length < 2) {
            continue;
        }
        const from = cells[0].getBoundingClientRect(), to = cells[1].getBoundingClientRect();
        if (type) {
            const off = Math.round(from.left - type.getBoundingClientRect().left);
            if (Math.abs(off) > 1) {
                found.push({ rule: "a price's From cell starts where the Type list does, From and To one width", detail: "From cell " + off + "px from the Type" });
            }
        }
        if (Math.abs(from.top - to.top) < 2 && Math.abs(from.width - to.width) > 1) {
            found.push({ rule: "a price's From cell starts where the Type list does, From and To one width", detail: "on one row, From " + Math.round(from.width) + "px, To " + Math.round(to.width) + "px" });
        }
        // (Its Per, Unit Name and How Often under it: each cell beside its label, starting where From's does (Design 2 s11; 2026-12-31, they stood as labels over
        // cells on a laptop).)
        const per = range.parentElement?.querySelector(":scope > .business-demand-per");
        for (const field of per ? [...per.querySelectorAll(":scope > .business-field-inline")].filter(shown) : []) {
            const label = field.querySelector(":scope > .field-label");
            const cell = [...field.children].find(child => child !== label && shown(child));
            if (!label || !cell) {
                continue;
            }
            const l = label.getBoundingClientRect(), c = cell.getBoundingClientRect();
            const name = (label.textContent ?? "").trim();
            if (c.top >= l.bottom - 1) {
                found.push({ rule: "a price's From cell starts where the Type list does, From and To one width", detail: name + " stands over its cell, not beside it" });
            } else if (Math.abs(c.left - from.left) > 1) {
                found.push({ rule: "a price's From cell starts where the Type list does, From and To one width", detail: name + " cell " + Math.round(c.left - from.left) + "px from From's" });
            }
        }
    }
    return found;
}

/** A CONTROL'S PRESS AREA IS ITS OWN (Design 2 s4, "A touch screen": a small control presses over 44px on a touch screen, 24px with a mouse; owner, 2026-12-09, round 3:
 *  "Journey stages option does not work"): the invisible box round a small control (its ::after) is at most the press area or the control's own box, never
 *  measured on a larger ancestor -- a static dialog Back's box covered its whole dialog, so a press on its radio choices went Back. */
export function measurePressAreaOwn() {
    const found = [];
    const press = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--press-area")) || 44;
    for (const control of document.querySelectorAll("button, a, [role='button']")) {
        if (!control.getClientRects().length || getComputedStyle(control).visibility === "hidden") continue;
        const after = getComputedStyle(control, "::after");
        if (after.content === "none" || after.position !== "absolute") continue;
        const box = control.getBoundingClientRect();
        const width = parseFloat(after.width), height = parseFloat(after.height);
        const most = Math.max(box.width, box.height, press) + 1;
        if (width > most || height > most) {
            found.push({ rule: "a control's press area is its own", detail: (control.getAttribute("aria-label") || control.textContent.trim().slice(0, 24) || control.className) + ": " + Math.round(width) + " x " + Math.round(height) + "px round a " + Math.round(box.width) + " x " + Math.round(box.height) + "px control" });
        }
    }
    return found;
}

/** A CARD'S NUMBER AND ITS NAME ON ONE LINE (Design 2 s5, "The mid-line rule"; owner, 2026-12-09, round 3: "all the name input have alignment problems between the
 *  order number and the name/text"): the number's words and the name's first line share one middle, within 1px, on every card that numbers its name. */
export function measureNumberOnNameLine() {
    const found = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    for (const number of document.querySelectorAll(".legal-entity-card-number, .strategy-box-number")) {
        if (!shown(number) || !/^\d+\.?$/.test(number.textContent.trim())) continue;
        const name = [...number.parentElement.children].find(child => child.matches("input, textarea") && shown(child));
        if (!name) continue;
        const range = document.createRange();
        range.selectNodeContents(number);
        const words = [...range.getClientRects()].filter(rect => rect.height > 0)[0];
        if (!words) continue;
        const style = getComputedStyle(name);
        const box = name.getBoundingClientRect();
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
        const nameMiddle = box.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop) + line / 2;
        const numberMiddle = words.top + words.height / 2;
        if (Math.abs(nameMiddle - numberMiddle) > 1) {
            found.push({ rule: "a card's number and its name stand on one line", detail: number.textContent.trim() + " " + name.value.slice(0, 24) + ": the number " + (numberMiddle - nameMiddle).toFixed(1) + "px off the name's middle" });
        }
    }
    return found.slice(0, 4);
}

/** A PAGE'S TITLE ON ITS FIRST CHAPTER'S EDGE (owner, 2026-12-09, round 3, his line down the Brand System's title and its first chapter card): the System's
 *  name starts where the page's first chapter card starts, with a rail on the left or without. */
export function measurePageTitleOnChapterEdge() {
    const words = document.querySelector(".interview-header-system");
    const card = [...document.querySelectorAll(".answer-columns > .business-foundation-card, .business-foundation-input.business-foundation-card")].filter(node => node.getClientRects().length && node.getBoundingClientRect().width > 200).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0];
    if (!words || !words.getClientRects().length || !card || document.querySelector(".section-tile-dialog, .floating-card-body")) {
        return [];
    }
    const off = words.getBoundingClientRect().left - card.getBoundingClientRect().left;
    return Math.abs(off) > 1.5 ? [{ rule: "a page's title starts on its first chapter card's edge", detail: (words.textContent ?? "").trim() + ": " + off.toFixed(1) + "px off" }] : [];
}

/** A RESOURCES TILE IS ITS SYMBOLS (owner, 2026-12-09, round 3: the tile listed ten lines past its foot while a new card had no category; Design 2 s9, "Four
 *  listed items"): every Resources tile on the page shows its symbol grid, never a list of its categories. */
export function measureResourcesTileSymbols() {
    const out = [];
    for (const tile of document.querySelectorAll("button.section-tile[data-tile=resources]")) {
        const slot = tile.closest(".section-tile-slot") ?? tile.parentElement;
        const list = slot?.querySelector(".section-tile-list");
        // (A tile short of room shows its title alone, its list not drawn -- every tile of the screen alike: owner, 2026-11-24 10:12 UTC+2, TileList oneRule.)
        if (!tile.getClientRects().length || !list || !list.getClientRects().length || list.hasAttribute("data-room-short") || slot.hasAttribute("data-title-alone")) {
            continue;
        }
        if (!list.hasAttribute("data-symbols")) {
            out.push({ rule: "a Resources tile shows its symbols, never a list of its categories", detail: "a list of " + list.children.length + " lines" });
        }
    }
    return out;
}

/** A PERCENT CLEAR OF ITS SIGN (owner, 2026-12-09, round 3: "the % input cell, should have enough space just for 4 digits ( and a decimal point)"; Design 7,
 *  VAR019, XS): a payment's percent cell holds 99.99 whole, ending before the "%" inside the cell. */
export function measurePercentClearOfSign() {
    const out = [];
    const canvas = document.createElement("canvas").getContext("2d");
    for (const input of document.querySelectorAll(".business-capability-plan-percent-cell > .interview-input")) {
        const sign = input.parentElement.querySelector(".business-capability-plan-percent-sign");
        if (!input.getClientRects().length || !sign?.getClientRects().length) {
            continue;
        }
        const style = getComputedStyle(input);
        canvas.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        const box = input.getBoundingClientRect();
        const end = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
        const start = box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
        const room = end - start;
        const need = canvas.measureText("99.99").width;
        if (end > sign.getBoundingClientRect().left + 0.5 || room + 0.5 < need) {
            out.push({ rule: "a payment's percent holds 99.99 clear of its sign", detail: "its figure's room " + room.toFixed(1) + "px for " + need.toFixed(1) + "px, ending " + (end - sign.getBoundingClientRect().left).toFixed(1) + "px past the sign's start" });
        }
    }
    return out.slice(0, 3);
}

/** A FLOATED CARD'S FIRST FIELD 12px UNDER ITS TITLE BAND (owner, 2026-12-09, round 3: "The gaps between the band and the date"; Design 2 s3, "Head to body:
 *  12px"): in the topmost floated card whose fields stand on the ground under its head (no band of their own), the first label or cell starts 12px under the
 *  head. */
export function measureFirstFieldUnderBand() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".floating-card-body")].filter(shown).pop();
    if (!layer) {
        return out;
    }
    for (const grid of layer.querySelectorAll(".legal-entity-grid-card")) {
        const head = grid.previousElementSibling;
        const first = [...grid.children].find(shown);
        if (!shown(grid) || !head?.matches(".fold-card-head") || !first || first.matches(".legal-entity-org-section, .business-note-band")) {
            continue;
        }
        const tops = [...first.querySelectorAll(".field-label, input:not([type=checkbox]), textarea, select, .date-cell, [role=combobox]")].filter(shown).map(node => node.getBoundingClientRect().top);
        if (!tops.length) {
            continue;
        }
        const gap = Math.min(...tops) - head.getBoundingClientRect().bottom;
        if (Math.abs(gap - 12) > 1.5) {
            out.push({ rule: "a floated card's first field starts 12px under its title band", detail: (first.innerText ?? "").trim().split("\n")[0].slice(0, 24) + ": " + Math.round(gap) + "px under the band" });
        }
    }
    return out;
}

/** A RESPONSIBLE ROW IS ONE ROW (owner, 2026-12-09, round 3: "At the responsibility field, its layout should be horizontal. Its cell next to its label"; Design 2
 *  s8, "The Responsible tick row is ONE ROW at every width"): in the topmost floated card, a row with a tick has its picker beside the tick's words, on one line. */
export function measureResponsibleOneRow() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".floating-card-body")].filter(shown).pop();
    if (!layer) {
        return out;
    }
    for (const row of layer.querySelectorAll(".business-field-inline")) {
        const parts = [...row.children].filter(shown);
        if (parts.length < 2 || !parts[0].querySelector("input[type=checkbox]")) {
            continue;
        }
        const a = parts[0].getBoundingClientRect();
        for (const part of parts.slice(1)) {
            const b = part.getBoundingClientRect();
            if (b.top >= a.bottom - 1 || b.left < a.right - 1) {
                out.push({ rule: "a Responsible row is one row, its picker beside its tick", detail: (parts[0].innerText ?? "").trim().slice(0, 24) + ": its picker stands " + (b.top >= a.bottom - 1 ? "under" : "over") + " its words" });
            }
        }
    }
    return out;
}

/** A NAME / NUMBER LIST KEEPS EVERY CELL ON ONE LINE (owner, 2026-12-13 07:31 UTC+2, a phone's "UK Trade Mark (LUMEN & LOOM)" on three lines: "Single row cells,
 *  the user could change /simplify the names"; Design 2 s7, "Name / Number list"): no row of the list holds a growing text box. */
export function measureNameNumberOneLine() {
    const out = [];
    for (const row of document.querySelectorAll(".legal-entity-number-row:not(.legal-entity-number-head)")) {
        if (!row.getClientRects().length) {
            continue;
        }
        for (const box of row.querySelectorAll("textarea")) {
            out.push({ rule: "a Name / Number list keeps every cell on one line", detail: (box.getAttribute("aria-label") ?? "a cell") + " is a growing box" });
        }
    }
    return out;
}

/** A THEME'S DATES AND RESPONSIBLE AS ON THE DESKTOP (owner, 2026-12-13 07:44 UTC+2: "change the layout dates and responsibility to match the laptop"; Design 2 s13,
 *  "A Theme's dates and Responsible"): where an objective's top holds the dates' column, 12px and a Responsible of 8em (334px), the Responsible stands beside the
 *  Start and the End, its list level with the End. */
export function measureThemeDatesBeside() {
    const out = [];
    const rule = "a Theme's Responsible stands beside its dates";
    for (const when of document.querySelectorAll(".strategy-objective-when")) {
        const top = when.closest(".strategy-objective-top");
        const responsible = when.querySelector(":scope > .business-responsible");
        const dates = [...when.querySelectorAll(":scope > .month-picker")].filter(node => node.getClientRects().length);
        if (!top || !responsible || !responsible.getClientRects().length || dates.length < 2 || top.getBoundingClientRect().width < 334) {
            continue;
        }
        const r = responsible.getBoundingClientRect();
        const end = dates[dates.length - 1].getBoundingClientRect();
        const right = Math.max(...dates.map(date => date.getBoundingClientRect().right));
        const list = responsible.querySelector(".option-picker")?.getBoundingClientRect();
        if (r.left < right - 1) {
            out.push({ rule, detail: "the Responsible starts at " + Math.round(r.left) + ", the dates end at " + Math.round(right) });
        } else if (list && Math.abs((list.top + list.bottom) / 2 - (end.top + end.bottom) / 2) > 1) {
            out.push({ rule, detail: "its list is not level with the End" });
        }
    }
    return out;
}

/** ONE RAIL GEOMETRY (owner, 2026-12-09, round 3: "All the rail tags should be the same component. following the same gaps, sizes, and rules, under the same
 *  design system", "Align the bullet with the arrows in the centre"; Design 2 s10, "One rail for every layer"): every rail tag -- a layer's page tab, named or
 *  dots-only, and a Strategy card's tag -- has its arrows and its dots on one centre line, its dots one 34px pitch apart, 18px (the list's gap) between an arrow
 *  and the line next to it, and a dots-only tag is the dots-only width. */
export function measureRailOneGeometry() {
    const out = [];
    const rule = "every rail tag is one geometry: arrows and dots on one centre line, one pitch, one gap";
    const mid = node => { const r = node.getBoundingClientRect(); return { x: (r.left + r.right) / 2, top: r.top, bottom: r.bottom }; };
    const root = getComputedStyle(document.documentElement);
    const dotsWidth = parseFloat(root.getPropertyValue("--rail-tab-dots-width")) || 53;
    for (const tab of [...document.querySelectorAll(".carousel-rail.carousel-rail-tab, nav.bullet-rail-armed, .strategy-card-nav")].filter(node => node.getClientRects().length && getComputedStyle(node).flexDirection !== "row")) {
        const items = [...tab.querySelectorAll(".bullet-rail-item")].filter(node => node.getClientRects().length);
        const dots = items.map(item => item.querySelector(".bullet-rail-dot")).filter(Boolean).map(mid);
        if (dots.length < 2) {
            continue;
        }
        const name = tab.classList.contains("strategy-card-nav") ? (tab.getAttribute("aria-label") ?? "card tag") : "page tab";
        const centre = dots.reduce((sum, dot) => sum + dot.x, 0) / dots.length;
        // (A dots-only rail draws each bullet on its own; the rows stand straight when it is vertical: every dot on the centre line.)
        for (const dot of dots) {
            if (Math.abs(dot.x - centre) > 0.5) {
                out.push({ rule, detail: name + ": a dot " + (dot.x - centre).toFixed(1) + "px off the dots' line" });
                break;
            }
        }
        const arrows = [...tab.querySelectorAll(".carousel-rail-arrow, .page-arrow")].filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden");
        for (const arrow of arrows) {
            const off = mid(arrow).x - centre;
            if (Math.abs(off) > 0.5) {
                out.push({ rule, detail: name + ", " + (arrow.getAttribute("aria-label") ?? "arrow") + ": " + off.toFixed(1) + "px from the dots' centre" });
            }
        }
        const rows = items.map(item => item.getBoundingClientRect());
        for (let at = 1; at < rows.length; at += 1) {
            const pitch = rows[at].top - rows[at - 1].top;
            // (Where the tab's list flows round an arrow, the arrow takes one line's place: two pitches there.)
            if (pitch > 0 && Math.abs(pitch - 34) > 1.5 && Math.abs(pitch - 68) > 1.5) {
                out.push({ rule, detail: name + ": dots " + pitch.toFixed(1) + "px apart (34)" });
                break;
            }
        }
        for (const arrow of arrows) {
            const a = arrow.getBoundingClientRect();
            const near = rows.map(r => r.top >= a.bottom ? r.top - a.bottom : (r.bottom <= a.top ? a.top - r.bottom : Infinity)).reduce((least, gap) => Math.min(least, gap), Infinity);
            if (Number.isFinite(near) && Math.abs(near - 18) > 1.5) {
                out.push({ rule, detail: name + ", " + (arrow.getAttribute("aria-label") ?? "arrow") + ": " + near.toFixed(1) + "px to the next dot (18)" });
            }
        }
        const named = tab.classList.contains("carousel-rail-named");
        if (!named && Math.abs(tab.getBoundingClientRect().width - dotsWidth) > 1) {
            out.push({ rule, detail: name + ": " + tab.getBoundingClientRect().width.toFixed(1) + "px wide (the dots-only " + dotsWidth + ")" });
        }
    }
    return out;
}

/** ONE GROUND FOR THE RAILS OF ONE LAYER (owner, 2026-12-10: "Rails in the same card have different colours"; Design 2 s8, "Rail": "a tab in the layer's
 *  ground"): every rail tag in one layer -- the Goal's, the Objective's and the Metric's in a Theme -- is drawn on one ground, the layer's. */
export function measureRailOneGround() {
    const out = [];
    const rule = "every rail tag in one layer stands on the layer's ground";
    for (const layer of document.querySelectorAll(".strategy-theme-dialog, .strategy-goal-card:not(.strategy-theme-dialog .strategy-goal-card)")) {
        const tags = [...layer.querySelectorAll(".strategy-card-nav")].filter(node => node.getClientRects().length);
        const grounds = [...new Set(tags.map(tag => getComputedStyle(tag).backgroundColor))];
        if (grounds.length > 1) {
            out.push({ rule, detail: tags.length + " rail tags in one layer on " + grounds.length + " grounds: " + grounds.join(", ") });
        }
    }
    return out;
}

/** A COLOURED CARD'S WORDS AND MARKS IN ITS OWN HUE (owner, 2026-12-10: "The rail system, back arrow, Card's title, and i , should have card's colour tints";
 *  the founder's card, a PSC register, a Trade mark: "Is it cards colour tint?", "Same here", "and here"; "generally check the floated cards text colours";
 *  Design 5 s5 and s6): in a layer drawn in a hue of its own (--strategy-theme-hue), its titles, the "i" beside them, the Back arrow, the rail's arrows and
 *  every field label are drawn in that hue (within 12 degrees, never grey), each where it stands. */
export function measureCardHue() {
    const hueFaults = (rule, parts) => {
        const out = [];
        const hsl = value => {
            const m = /rgba?\(([^)]+)\)/.exec(value);
            if (!m) return null;
            const [r, g, b] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number).map(v => v / 255);
            const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
            if (!d) return { h: 0, s: 0 };
            const sat = d / (1 - Math.abs(2 * l - 1));
            const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
            return { h: (h * 60 + 360) % 360, s: sat };
        };
        // (The meaning colours keep their own: a missing field's or a remove x's red, a met total's green, a Channel's mark on the lines it made (Design 5 s6 and s8); a completed card its state's ink.)
        const tokenInk = name => { const probe = document.createElement("span"); probe.style.color = "var(" + name + ")"; document.body.appendChild(probe); const ink = getComputedStyle(probe).color; probe.remove(); return ink; };
        const meaning = new Set(["--text-danger", "--line-danger", "--line-danger-strong", "--text-met-ink", "--text-totals-ok", "--line-met", "--text-completed-ink", "--text-faint", "--channel-marker"].map(tokenInk));
        for (const [node, what, prop] of parts) {
            if (meaning.has(getComputedStyle(node)[prop])) continue;
            // (A card an Offering made has its line in the primary blue, as a channel's in teal: the made mark, Design 2 s9; owner, 2026-12-27 11:37 UTC+2.)
            if (node.closest?.(".section-tile-list-made")) continue;
            const hue = parseFloat(getComputedStyle(node).getPropertyValue("--strategy-theme-hue"));
            if (!Number.isFinite(hue)) continue;
            const ink = getComputedStyle(node)[prop];
            const got = hsl(ink);
            if (!got) continue;
            const off = Math.abs(((got.h - hue) % 360 + 540) % 360 - 180);
            // (Words on a solid Section band are the band's white (text-on-fill), not the card's ink.)
            const light = Math.max(...(ink.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)) / 255;
            if (got.s < 0.08 && light > 0.95) continue;
            if (got.s < 0.08 || off > 12) {
                out.push({ rule, detail: what + ": " + ink + " (" + (got.s < 0.08 ? "grey" : Math.round(got.h) + " degrees") + ", the card's hue " + hue + ")" });
            }
        }
        return out;
    };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) return [];
    const shown = node => node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    const name = node => (node.innerText ?? "").trim().split("\n")[0].slice(0, 28);
    const parts = [];
    for (const title of [...layer.querySelectorAll("[data-part~=\"layer-title\"], [data-part~=\"dialog-title\"], [data-part~=\"card-title\"]")].filter(shown)) {
        const words = [...title.querySelectorAll(".dialog-heading-title, .dialog-heading-sub, .field-group-title, .strategy-name-static, .business-foundation-subhead")].filter(shown)[0] ?? (title.matches("[data-part~=\"layer-title\"]") ? title : null);
        if (words && (words.innerText ?? "").trim()) parts.push([words, "title " + name(title), "color"]);
        const info = title.querySelector(".info-note-button");
        if (shown(info)) parts.push([info, "its \"i\", " + name(title), "borderTopColor"]);
    }
    for (const tile of [...layer.querySelectorAll(".section-tile-title")].filter(shown)) {
        if ((tile.innerText ?? "").trim()) parts.push([tile, "tile " + name(tile), "color"]);
    }
    const back = [...document.querySelectorAll(".back-button")].filter(node => shown(node) && layer.parentElement?.contains(node))[0];
    if (back) parts.push([back, "the Back arrow", "color"]);
    // (A completed view's rail keeps the completed state's grey, as its cards do (Design 5 s3).)
    const completedView = !!layer.querySelector(":scope [class*=\"completed\"]") && /completed/i.test(layer.getAttribute("aria-label") ?? layer.querySelector("[data-part~=\"layer-title\"], .dialog-heading-title")?.textContent ?? "");
    for (const rail of [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].filter(shown)) {
        const arrow = rail.querySelector(".carousel-rail-arrow");
        if (shown(arrow) && !completedView) parts.push([arrow, "the rail's arrow", "color"]);
    }
    for (const label of [...layer.querySelectorAll(".field-label")].filter(node => shown(node) && (node.innerText ?? "").trim())) {
        parts.push([label, "label " + name(label), "color"]);
    }
    // (Every other word the layer draws, outside the field boxes (the user's words, neutral: owner 2026-12-10, "Neutral").)
    // (Also kept: a completed card's own ink (its state, Design 5 s3), a user's brand colour's words drawn on that colour (content, never a token).)
    const FIELD = "input, textarea, select, .option-picker-trigger, [contenteditable], .numbered-list-input, .numbered-list, .numbered-list-static, .date-cell, .month-picker-trigger, .tooltip, [role=\"tooltip\"], [style*=\"background\"]";
    const completedInk = (() => { const probe = document.createElement("span"); probe.style.color = "var(--text-completed-ink)"; layer.appendChild(probe); const ink = getComputedStyle(probe).color; probe.remove(); return ink; })();
    const seen = new Set(parts.map(([node]) => node));
    // (And a channel's action markers: a resource's or a shared link's chips in its own marker hue, the colour of the line down its linked actions (Design 5
    // s2, "the action markers' hues"; global.css section 7, .tint-resource-N, .tint-shared-N). Seen once a channel has a lone card filling its layer,
    // Quillfield's LinkedIn, laptop, 2026-12-17.)
    const MARKER = '[class*="tint-resource-"], [class*="tint-shared-"]';
    // (And a completed card's section band (its Offerings): the band's fill the Completed line, its title in the card's ground, as the owner asked (2026-11-22
    // 19:14 UTC+2, "The offering part of the completed cards"; 05-card-statuses-and-completed.css). Seen once a completed Infrastructure card carries its
    // Offerings, Quillfield's Register business name, 2026-12-27.)
    const COMPLETED_BAND = ".business-capability-activity-completed .business-section-band";
    for (const node of [...layer.querySelectorAll("*")]) {
        if (seen.has(node) || node.closest(FIELD) || node.closest(MARKER) || node.closest(COMPLETED_BAND) || !shown(node) || getComputedStyle(node).color === completedInk) continue;
        const own = [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim());
        if (own) parts.push([node, "words " + (node.textContent ?? "").trim().slice(0, 28), "color"]);
    }
    return hueFaults("a coloured card's titles, tiles, labels, \"i\", Back and rail take the card's hue", parts);
}

/** A NUMBER STANDS 12PX BEFORE WHAT IT NUMBERS (owner, 2026-12-10: "what is the space between the number and the name (general in the app, the number order and
 *  the cards name)"; Design 2 s2, `--list-number-gap`): a card's order number and its name -- typed in the name cell or written as the card's title -- a numbered
 *  list's number and its text, 12px apart (1.5px either way for the figures' own widths); a milestone's or an instalment's number and its name cell (or the kind it shows, a Dates Away row), 12px. */
export function measureNumberGap() {
    const out = [];
    const rule = "a number stands 12px before what it numbers";
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) return out;
    const shown = node => node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    const words = node => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect(); };
    const textStart = node => {
        if (node.matches("input, textarea")) { const cs = getComputedStyle(node); return node.getBoundingClientRect().left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft); }
        // (A dropdown in the name's place -- a Dates Away row's kind -- is measured to the value it shows, not to its hidden sizer's words.)
        const value = node.querySelector(":scope .option-picker-value");
        return words(value ?? node).left;
    };
    const check = (number, target, what, edge = false) => {
        if (!shown(number) || !shown(target) || !(number.textContent ?? "").trim()) return;
        // (A number drawn inside its cell -- a phone's milestone -- is measured to the cell's words, as a card's name cell is.)
        const inside = edge && words(number).left >= target.getBoundingClientRect().left;
        const gap = (edge && !inside ? target.getBoundingClientRect().left : textStart(target)) - words(number).right;
        if (Math.abs(gap - 12) > 1.5) out.push({ rule, detail: what + " " + (number.textContent ?? "").trim() + ": " + gap.toFixed(1) + "px (12)" });
    };
    for (const head of [...layer.querySelectorAll(".strategy-box-head, .legal-entity-card-head")].filter(shown)) {
        const number = head.querySelector(":scope > :is(.strategy-box-number, .legal-entity-card-number)");
        const name = head.querySelector(":scope > :is(.strategy-name-static, .card-name-input, .strategy-name-input)");
        if (number && name && /^\d+\.$/.test((number.textContent ?? "").trim())) check(number, name, "a card's number and name");
    }
    for (const row of [...layer.querySelectorAll(".numbered-list-row")].filter(shown)) {
        const number = row.querySelector(".numbered-list-number");
        const text = row.querySelector("input, textarea, .numbered-list-text, .numbered-list-static-text");
        if (number && text) check(number, text, "a list's number and text");
    }
    for (const row of [...layer.querySelectorAll(".business-capability-plan-row-numbered")].filter(shown)) {
        const number = row.querySelector(":scope > .business-capability-plan-order");
        const cell = row.querySelector(":scope > .interview-input, :scope > :not(.business-capability-plan-order)");
        if (number && cell) check(number, cell, "a milestone's number and its name cell", true);
    }
    return out;
}

/** A MASTER TILE'S TITLE BAND HOLDS TWO LINES, ITS WORDS CENTRED (owner, 2026-12-09, round 3: "fix all the coloured bands size. It should be enough to cover 2 rows.
 *  The gap above the text should be the same as below it. The tile's title should be centered."; Design 2 s8, "Tile anatomy"): on every Master Tile with a band, the
 *  band holds 12px, two lines and 12px at least, the gap over the words equals the gap under them, and the words stand on the tile's centre line. */
export function measureTileTitleBand() {
    const out = [];
    const rule = "a Master Tile's title band holds two lines, its words centred, equal gaps over and under";
    for (const tile of [...document.querySelectorAll(".section-tiles-quad .section-tile")].filter(node => node.getClientRects().length && !node.hasAttribute("data-title-alone"))) {
        const title = tile.querySelector(":scope > .section-tile-title");
        const lines = title?.querySelector(":scope > .section-tile-title-lines");
        if (!title || !lines || !lines.getClientRects().length) {
            continue;
        }
        // (Words cut -- a tile too small for them, its title sliding under the pointer or clamped at three lines (Design 2 s9) -- have no whole block to centre.)
        if (lines.scrollWidth > lines.clientWidth + 1 || lines.scrollHeight > lines.clientHeight + 1) {
            continue;
        }
        const name = (title.textContent ?? "").trim().slice(0, 28);
        const t = tile.getBoundingClientRect();
        const edge = parseFloat(getComputedStyle(tile).borderTopWidth) || 0;
        const band = parseFloat(tile.style.getPropertyValue("--tile-title-band")) || 0;
        const range = document.createRange();
        range.selectNodeContents(lines);
        const words = range.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(lines).lineHeight) || 0;
        if (band < 2 * lh + 24 - 1) {
            out.push({ rule, detail: name + ": band " + band + "px, under two lines' room (" + Math.round(2 * lh + 24) + ")" });
        }
        const above = words.top - (t.top + edge);
        const below = t.top + band - words.bottom;
        if (Math.abs(above - below) > 2) {
            out.push({ rule, detail: name + ": " + above.toFixed(1) + "px over the words, " + below.toFixed(1) + "px under them" });
        }
        const across = (words.left + words.right) / 2 - (t.left + t.right) / 2;
        if (Math.abs(across) > 1.5) {
            out.push({ rule, detail: name + ": words " + across.toFixed(1) + "px off the tile's centre" });
        }
    }
    return out;
}

/** A BOX'S SUB-TITLE IS A BOX TITLE (owner, 2026-12-09, round 3; Design 2 s8, "A card's parts, their use and their tint"): Finding & Choosing and Buying
 *  stand in a band with the box title's 4px bar, in capitals at 600 with 0.05em, and the band under each starts clear. */
export function measureBoxSubtitle() {
    const out = [];
    const rule = "a box's sub-title is a box title: its band's 4px bar, capitals, 600, 0.05em, the next band clear";
    for (const title of [...document.querySelectorAll(".business-box-subtitle")].filter(node => node.getClientRects().length)) {
        const band = title.parentElement;
        const words = (title.textContent ?? "").trim();
        const c = getComputedStyle(title);
        if (!/inset/.test(getComputedStyle(band).boxShadow) || !/4px 0px 0px 0px inset|inset 4px 0px 0px/.test(getComputedStyle(band).boxShadow)) {
            out.push({ rule, detail: words + ": no 4px bar" });
        }
        if (c.textTransform !== "uppercase" || c.fontWeight !== "600" || Math.abs(parseFloat(c.letterSpacing) - 0.05 * parseFloat(c.fontSize)) > 0.1) {
            out.push({ rule, detail: words + ": " + c.textTransform + " " + c.fontWeight + " " + c.letterSpacing });
        }
        const next = band.nextElementSibling;
        if (next && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(next).backgroundColor)) {
            out.push({ rule, detail: words + ": the band under it is tinted" });
        }
    }
    // (ONE BOX TITLE BAND (owner, 2026-12-10: "Are they (subsection) the same (colour, style, text, size, alignment)?"): a box title with its "i" -- a Profile's
    // PSYCHOGRAPHICS -- and a sub-title -- FINDING & CHOOSING -- hold their words centred in the band, the same room over and under them (it stood 18px over,
    // 11px under).)
    const bands = [...document.querySelectorAll(".business-segment-box > .legal-entity-org-section:first-child:has(> .legal-entity-label-info:only-child), .business-segment-box > .legal-entity-org-section:has(> .business-box-subtitle)")]
        // (A Section band -- a dialog's BUSINESS DATA -- is its own part, section-band.css, with its own rows.)
        .filter(node => node.getClientRects().length && !node.closest("[hidden]") && !node.matches(".section-band"));
    for (const band of bands) {
        const label = band.querySelector(".business-box-subtitle, .business-foundation-label");
        const text = label && [...label.querySelectorAll("*"), label].flatMap(node => [...node.childNodes]).find(node => node.nodeType === 3 && node.textContent.trim());
        if (!text) {
            continue;
        }
        const range = document.createRange();
        range.selectNodeContents(text);
        const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
        const box = band.getBoundingClientRect();
        const over = Math.min(...rects.map(rect => rect.top)) - box.top;
        const under = box.bottom - Math.max(...rects.map(rect => rect.bottom));
        if (Math.abs(over - under) > 2) {
            out.push({ rule, detail: text.textContent.trim().slice(0, 24) + ": " + Math.round(over) + "px over its words, " + Math.round(under) + "px under" });
        }
    }
    return out;
}

/** A FOLD ARROW ON ITS WORDS' LINE (owner, 2026-12-09, round 3, Organisation's Activities: "The arrow and the text are not aligned"; Design 2 s5, "The mid-line
 *  rule"): an Activity's arrow has its middle on the middle of "Primary"'s line, and the code after it shares that line. */
export function measureFoldArrowOnLine() {
    const out = [];
    const rule = "a fold arrow stands on its words' line";
    for (const arrow of [...document.querySelectorAll(".legal-entity-fold-cell .label-arrow")].filter(node => node.getClientRects().length)) {
        const label = arrow.parentElement;
        const text = [...label.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
        if (!text) {
            continue;
        }
        const range = document.createRange();
        range.selectNodeContents(text);
        const words = range.getBoundingClientRect();
        const shape = (arrow.querySelector("svg") ?? arrow).getBoundingClientRect();
        const off = (shape.top + shape.bottom) / 2 - (words.top + words.bottom) / 2;
        if (Math.abs(off) > 1.5) {
            out.push({ rule, detail: text.textContent.trim() + ": the arrow " + off.toFixed(1) + "px off its words' middle" });
        }
        const code = label.parentElement.querySelector(":scope > .legal-entity-fold-code");
        if (code && Math.abs(code.getBoundingClientRect().bottom - words.bottom) > 1 && Math.abs(code.getBoundingClientRect().top - words.top) < words.height) {
            out.push({ rule, detail: text.textContent.trim() + ": its code " + (code.getBoundingClientRect().bottom - words.bottom).toFixed(1) + "px off its line" });
        }
    }
    return out;
}

/** A NAME A RULE CHOOSES STANDS ON THE CELLS' TEXT (owner, 2026-12-09 18:35 UTC+2, the Activity card's Responsible: "I would like the text to align with the Texts
 *  (not the cells sides)"): an automatic founder's name starts where a picker's words start in its place -- the picker's left edge, its 1px edge and the
 *  select's padding in. */
export function measureAutomaticOnCellText() {
    const out = [];
    const rule = "a name a rule chooses starts on the cells' text";
    for (const name of [...document.querySelectorAll(".business-capability-automatic")].filter(node => node.getClientRects().length && (node.textContent ?? "").trim())) {
        const range = document.createRange();
        range.selectNodeContents(name);
        const words = range.getBoundingClientRect().left;
        const picker = getComputedStyle(name);
        const box = name.getBoundingClientRect().left;
        const wanted = box + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--select-padding-left")) || 8) + 1;
        if (Math.abs(words - wanted) > 1 || picker.textAlign === "center") {
            out.push({ rule, detail: (name.textContent ?? "").trim().slice(0, 24) + ": its words " + (words - box).toFixed(1) + "px in from the cell's side, not " + (wanted - box).toFixed(1) });
        }
    }
    return out;
}

/** A PAYMENT PLAN'S TOTAL UNDER ITS % COLUMN (owner, 2026-12-09 18:35 UTC+2: "at the total the number 100 should be under the % column"; Design 2 s11, "Payment plan
 *  rows"): the total's figure ends where the percents' figures end, and its sign stands where theirs do. */
export function measurePlanTotalUnderPercent() {
    const out = [];
    const rule = "a payment plan's total stands under its % column";
    for (const total of [...document.querySelectorAll(".business-capability-plan-total-row")].filter(node => node.getClientRects().length)) {
        const value = total.querySelector(".business-capability-plan-total-value");
        const sign = total.querySelector(".business-capability-plan-percent-sign");
        const row = [...total.parentElement.querySelectorAll(".business-capability-plan-row:not(.business-capability-plan-total-row)")].filter(node => node.getClientRects().length && node.querySelector(".business-capability-plan-percent")).pop();
        if (!value || !sign || !row) {
            out.push({ rule, detail: "no figure, sign or percent row to stand under" });
            continue;
        }
        const input = row.querySelector(".business-capability-plan-percent");
        const style = getComputedStyle(input);
        const figureEnd = input.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
        const range = document.createRange();
        range.selectNodeContents(value);
        const end = range.getBoundingClientRect().right;
        if (Math.abs(end - figureEnd) > 1) {
            out.push({ rule, detail: "the total's figure ends " + (end - figureEnd).toFixed(1) + "px from the percents' figures" });
        }
        const theirs = row.querySelector(".business-capability-plan-percent-sign").getBoundingClientRect().left;
        if (Math.abs(sign.getBoundingClientRect().left - theirs) > 1) {
            out.push({ rule, detail: "the total's % stands " + (sign.getBoundingClientRect().left - theirs).toFixed(1) + "px from the percents' signs" });
        }
    }
    return out;
}

/** A MASTER TILE'S TITLE WHOLE ON A PHONE HELD SIDEWAYS (owner, 2026-12-09: a 915 x 412 phone drew the chapters in the laptop's two columns, the tiles 67px across,
 *  "AESTHE", "COMMU"; Design 2 s23, "The phone"): every Master Tile's words show whole -- none cut across or under its clamp. */
export function measureSidewaysTilesWhole() {
    const out = [];
    const rule = "a Master Tile's title shows whole on a phone held sideways";
    for (const tile of [...document.querySelectorAll(".section-tiles-quad .section-tile")].filter(node => node.getClientRects().length)) {
        const lines = tile.querySelector(":scope > .section-tile-title > .section-tile-title-lines");
        if (!lines || !lines.getClientRects().length) {
            continue;
        }
        if (lines.scrollWidth > lines.clientWidth + 1 || lines.scrollHeight > lines.clientHeight + 1) {
            out.push({ rule, detail: (lines.textContent ?? "").trim().slice(0, 28) + ": cut in a tile " + Math.round(tile.getBoundingClientRect().width) + "px across" });
        }
    }
    return out;
}

/** A COLUMN'S DIVIDER KEEPS ONE WEIGHT TO THE CARD'S END (owner, 2026-12-09, round 3, the Value Proposition's needs: "the divider gets thin halfway"; Design 2 s4): a
 *  divider carried on under level columns is the column's own border run on (its ::after), its width and colour, reaching the card's end. */
export function measureColumnDividerOneWeight() {
    const out = [];
    const rule = "a column's divider keeps one weight to the card's end";
    const full = "a column's divider is one line from its top to the card's end";
    // (EVERY COLUMN DIVIDER, NOT ONLY THE MARKED ONES (owner, 2026-12-12, the Value Proposition's needs again: "Why this is still like this?"): this check read
    // only the dividers that already carried a run, so a divider the paint never marked -- its line stopping at the columns' foot -- was never looked at. Every
    // right column whose columns end above the card's end, with nothing under them, must carry its line on.)
    for (const field of [...document.querySelectorAll(".legal-entity-field + .legal-entity-field:not([data-divider-run])")].filter(node => node.getClientRects().length)) {
        const card = field.closest(".section-tile-dialog, .floating-card-body");
        if (!card || !(parseFloat(getComputedStyle(field).borderLeftWidth) > 0)) continue;
        const foot = field.getBoundingClientRect().bottom;
        const end = card.getBoundingClientRect().bottom - card.clientTop;
        if (end - foot <= 2) continue;
        const under = [...card.querySelectorAll("*")].some(node => !node.contains(field) && node.getClientRects().length && node.getBoundingClientRect().height > 0 && node.getBoundingClientRect().top >= foot - 0.5 && node.getBoundingClientRect().bottom <= end + 0.5);
        if (under) continue;
        out.push({ rule: full, detail: (field.querySelector(".field-label")?.textContent ?? "").trim().slice(0, 24) + ": its line stops at the columns' foot, " + (end - foot).toFixed(1) + "px over the card's end" });
    }
    // (NO STRIP OF THE CARD'S OWN GROUND UNDER THE LINE (owner, 2026-12-12, the same report: the "faint" line from the longer list down is the card's lighter
    // ground showing in a 1px gap the two columns' colours left between them, under the line): the colours painted under two tinted columns meet, or overlap,
    // under the divider, so where the line falls between two screen pixels (125%, 150%) nothing lighter shows beside it.)
    for (const card of document.querySelectorAll(".section-tile-dialog[data-end-ground], .floating-card-body[data-end-ground]")) {
        if (!card.getClientRects().length) continue;
        const spans = card.style.backgroundPosition.split(",").map((position, index) => {
            const x = parseFloat(position);
            const width = parseFloat(card.style.backgroundSize.split(",")[index] ?? "");
            return Number.isFinite(x) && Number.isFinite(width) && /linear-gradient\(\s*(rgb|color|#|hsl|oklch)/.test(card.style.backgroundImage.split(/,\s*(?=linear-gradient)/)[index] ?? "") ? [x, x + width] : null;
        }).filter(Boolean);
        if (spans.length < 2) continue;
        const box = card.getBoundingClientRect();
        for (const field of card.querySelectorAll(".legal-entity-field[data-divider-run]")) {
            if (field.closest(".section-tile-dialog, .floating-card-body") !== card) continue;
            const left = field.getBoundingClientRect().left - box.left - card.clientLeft;
            const right = left + parseFloat(getComputedStyle(field).borderLeftWidth);
            const before = spans.some(([, to]) => Math.abs(to - left) <= 2);
            const after = spans.some(([from]) => Math.abs(from - right) <= 2);
            const covered = spans.some(([from, to]) => from <= left + 0.01 && to >= right - 0.01);
            if (before && after && !covered) {
                out.push({ rule: "the columns' colours meet under their divider", detail: (field.querySelector(".field-label")?.textContent ?? "").trim().slice(0, 24) + ": the card's own ground shows under its line (" + left.toFixed(1) + "-" + right.toFixed(1) + "px)" });
            }
        }
    }
    for (const field of [...document.querySelectorAll(".legal-entity-field[data-divider-run]")].filter(node => node.getClientRects().length)) {
        const own = getComputedStyle(field);
        const run = getComputedStyle(field, "::after");
        const card = field.closest(".section-tile-dialog, .floating-card-body");
        const name = (field.querySelector(".field-label")?.textContent ?? "").trim().slice(0, 24);
        // (ONE BOX (owner, 2026-12-11: "Another line that I have requested many times to be fixed"): the run is the whole line, top to end, in the border's own
        // colour and width; the column's own border is drawn clear under it, so no second box of another weight shows at any screen scale.)
        const colour = field.style.getPropertyValue("--divider-run-colour").trim();
        // (THE CARD DRAWS IT (owner, 2026-12-12, after PR 419: "Why does not behave my app?"): a run reaching out of its column was not painted past the column's
        // foot in the installed app (Chrome, 150%), though every headless walk saw it. A card's one divider is the card's own ::before, from the column's top to
        // the card's foot, inside the card's box; a run that reaches out of its column fails.)
        const single = card && [...card.querySelectorAll(".legal-entity-field[data-divider-run]")].filter(node => node.closest(".section-tile-dialog, .floating-card-body") === card).length === 1;
        if (single && run.content !== "none" && parseFloat(run.height) > field.getBoundingClientRect().height + 1) {
            out.push({ rule: full, detail: name + ": its line reaches " + (parseFloat(run.height) - field.getBoundingClientRect().height).toFixed(1) + "px out of its column (not painted there in Chrome at 150%); the card draws it" });
            continue;
        }
        if (single && card.hasAttribute("data-column-line")) {
            const line = getComputedStyle(card, "::before");
            const box = card.getBoundingClientRect();
            const r = field.getBoundingClientRect();
            const top = box.top + card.clientTop + parseFloat(line.top);
            const bottom = top + parseFloat(line.height);
            const left = box.left + card.clientLeft + parseFloat(line.left);
            if (line.content === "none" || line.borderLeftWidth !== own.borderLeftWidth || !colour || line.borderLeftColor === "rgba(0, 0, 0, 0)") {
                out.push({ rule, detail: name + ": the card's line is not drawn in the border's width and colour (" + line.borderLeftWidth + " " + line.borderLeftColor + ")" });
            } else if (Math.abs(top - r.top) > 1 || Math.abs(left - r.left) > 0.5 || Math.abs(bottom - (box.bottom - card.clientTop)) > 1) {
                out.push({ rule: full, detail: name + ": the card's line runs " + top.toFixed(1) + "-" + bottom.toFixed(1) + " at " + left.toFixed(1) + ", its column " + r.top.toFixed(1) + " at " + r.left.toFixed(1) + ", the card's end " + (box.bottom - card.clientTop).toFixed(1) });
            }
            if (!/rgba\([^)]*,\s*0\)$|transparent/.test(own.borderLeftColor)) {
                out.push({ rule, detail: name + ": its own border shows under the card's line (" + own.borderLeftColor + ")" });
            }
            continue;
        }
        if (run.content === "none" || run.borderLeftWidth !== own.borderLeftWidth || !colour || run.borderLeftColor === "rgba(0, 0, 0, 0)" || parseFloat(run.top) !== 0) {
            out.push({ rule, detail: name + ": its line is not one run from its top (" + run.borderLeftWidth + " " + run.borderLeftColor + ", top " + run.top + ")" });
            continue;
        }
        if (!/rgba\([^)]*,\s*0\)$|transparent/.test(own.borderLeftColor)) {
            out.push({ rule, detail: name + ": its own border shows under the run (" + own.borderLeftColor + ")" });
        }
        if (!card) {
            continue;
        }
        const end = card.getBoundingClientRect().bottom - card.clientTop;
        const reach = field.getBoundingClientRect().top + parseFloat(run.height);
        if (Math.abs(end - reach) > 1) {
            out.push({ rule: full, detail: name + ": its line ends " + (reach - end).toFixed(1) + "px from the card's end" });
        }
        // (And nothing between the column and the card cuts it: the dialog's scrolling body clipped it 6px over the card's end, where a painted stub of another
        // weight carried it on.)
        for (let box = field.parentElement; box && box !== card; box = box.parentElement) {
            const style = getComputedStyle(box);
            if (style.overflowY !== "visible" && box.getBoundingClientRect().bottom < end - 1) {
                out.push({ rule: full, detail: name + ": its line is cut " + (end - box.getBoundingClientRect().bottom).toFixed(1) + "px over the card's end by " + String(box.className).split(" ")[0] });
                break;
            }
        }
    }
    // (NO HAIRLINE AT THE COLUMNS' FOOT (owner, 2026-12-11, Mission & Vision: "There is a faint hairline"): two tinted columns that end level, above the card's
    // end, are each drawn clear and their colour painted from their top to the card's end in one paint; a colour painted from a band's foot met the band inside
    // one screen pixel at 125% and 150% and left a pale line across the column.)
    for (const card of document.querySelectorAll(".section-tile-dialog[data-end-ground], .floating-card-body[data-end-ground]")) {
        if (!card.getClientRects().length) continue;
        const tinted = colour => colour && !/rgba\([^)]*,\s*0\)$|\/\s*0\)$|transparent/.test(colour);
        const layers = (card.style.backgroundImage.match(/linear-gradient\(/g) ?? []).length;
        const painted = [...card.querySelectorAll("[data-end-band]")].filter(band => band.closest(".section-tile-dialog, .floating-card-body") === card);
        const lowest = Math.max(...painted.map(band => band.getBoundingClientRect().bottom), -Infinity);
        const level = [...card.querySelectorAll(".legal-entity-field + .legal-entity-field[data-divider-run]")].filter(node => node.closest(".section-tile-dialog, .floating-card-body") === card);
        if (!level.length) continue;
        // (Every tinted band ending level with the columns' foot must be one of those drawn clear.)
        const columnFoot = level[0].getBoundingClientRect().bottom;
        for (const band of card.querySelectorAll(".legal-entity-org-section, .business-foundation-field.optional-field.band-note")) {
            if (band.closest(".section-tile-dialog, .floating-card-body") !== card || !band.getClientRects().length) continue;
            const r = band.getBoundingClientRect();
            if (Math.abs(r.bottom - columnFoot) > 1 || r.width < card.getBoundingClientRect().width * 0.3) continue;
            if (band.dataset.endBand === undefined && tinted(getComputedStyle(band).backgroundColor)) {
                out.push({ rule: "two columns' colours run on from their top, no line at their foot", detail: (band.textContent ?? "").trim().slice(0, 24) + ": its colour is painted from its foot (" + layers + " layer(s))" });
            }
        }
        void lowest;
    }
    return out;
}

/** EVERY LINE ONE OF ITS WEIGHTS, NONE DOUBLED BY ACCIDENT (owner, 2026-12-11: "Check the thickness of the dividing lines across the app. Also, check for
 *  overlapping lines that aren't detected"; Design 2 s8, "Divider lines"): in the topmost layer every line -- a border of a part, or a part drawn as a line -- is
 *  1px, the grouped table's heavier rule 2px, or a double rule (two 1px lines); and no two lines of different parts run side by side within 3px of each other
 *  (one shows as a thicker or doubled line), unless they are the two lines of one double rule. Controls (cells, pickers, ticks, buttons, the x) and tiles keep
 *  their own edges and are not lines. */
export function measureLineWeights() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const out = [];
    const SKIP = "input, textarea, select, button, [role=button], [role=radio], [role=checkbox], [role=switch], [role=listbox], [role=option], [role=tooltip], [role=dialog]:not(.section-tile-dialog), .option-picker, .number-cell, .section-tile, .tick-box, .rail, .bullet-rail, .carousel-arrows, a, svg, label, .info-popover, .rating-scale, .roadmap-scale, .roadmap-years, .roadmap-quarters, .roadmap-year, .roadmap-quarter, .roadmap-year-lines";
    const seen = colour => colour && !/rgba\([^)]*,\s*0\)$|\/\s*0\)$|transparent/.test(colour);
    const lines = [];
    const top = layer.getBoundingClientRect();
    for (const el of [layer, ...layer.querySelectorAll("*")]) {
        if (!el.getClientRects().length || (el !== layer && el.closest(SKIP))) continue;
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        if (box.width < 1 || box.height < 1 || box.bottom < top.top || box.top > top.bottom) continue;
        const name = (typeof el.className === "string" && el.className ? el.className.split(" ")[0] : el.tagName.toLowerCase());
        const grouped = !!el.closest("[data-follows], .capability-overview-table");
        for (const side of ["Top", "Bottom", "Left", "Right"]) {
            const width = parseFloat(style["border" + side + "Width"]);
            const kind = style["border" + side + "Style"];
            if (!width || kind === "none" || kind === "hidden" || !seen(style["border" + side + "Color"])) continue;
            const across = side === "Top" || side === "Bottom";
            // (The weights: 1px; a grouped table's heavier rule 2px and its 3px double (Design 2 s11, "The lines of a grouped table"); a card or dialog frame's 1px.)
            // (And the double rule before a Section band, two 1px lines in 4px (its own top edge, section-band.css), and a part's 4px colour bar down its left
            // edge (a box title's, a table row's, a figure's answer: Design 2 s8, "Title band"; s11, "Table mode").)
            const allowed = width <= 1.01 || (grouped && (width <= 2.01 || (kind === "double" && width <= 3.01))) || (kind === "double" && width <= 4.01) || (side === "Left" && kind === "solid" && Math.abs(width - 4) < 0.01);
            if (!allowed) {
                out.push({ rule: "every line is one of its weights", detail: name + " " + side.toLowerCase() + " " + width + "px " + kind });
            }
            const at = side === "Top" ? box.top : side === "Bottom" ? box.bottom - width : side === "Left" ? box.left : box.right - width;
            lines.push({ el, name, across, at, width, from: across ? box.left : box.top, to: across ? box.right : box.bottom, double: el.matches(".business-capability-card-rule-double, [data-part=\"line\"][data-double], .section-band") });
        }
        // (A part drawn as a line: a box 3px or thinner, filled.)
        const thin = Math.min(box.width, box.height);
        if (thin <= 3 && Math.max(box.width, box.height) > 40 && seen(style.backgroundColor) && style.backgroundImage === "none") {
            const across = box.height <= 3;
            if (thin > 1.01 && !el.closest("[data-follows], .capability-overview-table")) {
                out.push({ rule: "every line is one of its weights", detail: name + " drawn " + thin.toFixed(1) + "px" });
            }
            lines.push({ el, name, across, at: across ? box.top : box.left, width: thin, from: across ? box.left : box.top, to: across ? box.right : box.bottom, double: false });
        }
    }
    const said = new Set();
    for (let i = 0; i < lines.length; i++) {
        for (let j = i + 1; j < lines.length; j++) {
            const a = lines[i];
            const b = lines[j];
            if (a.across !== b.across || a.el === b.el && a.double) continue;
            if (a.el.contains(b.el) && b.double || b.el.contains(a.el) && a.double) continue;
            const overlap = Math.min(a.to, b.to) - Math.max(a.from, b.from);
            if (overlap < 24) continue;
            const [first, second] = a.at <= b.at ? [a, b] : [b, a];
            const gap = second.at - (first.at + first.width);
            // (On the same pixel they are one line; touching or within 3px they show as one thicker line or two.)
            if (Math.abs(second.at - first.at) < 0.05 && Math.abs(a.width - b.width) < 0.05) continue;
            if (gap > -0.95 && gap <= 3) {
                const key = first.name + "|" + second.name + "|" + Math.round(first.at);
                if (said.has(key)) continue;
                said.add(key);
                out.push({ rule: "no two lines run side by side", detail: first.name + " and " + second.name + ", " + gap.toFixed(1) + "px apart, " + Math.round(overlap) + "px long" });
            }
        }
    }
    return out;
}

/** THE LOGO'S HOLDER HUGS ITS PICTURE AND AN IMAGE HOLDER'S BAND KEEPS 12PX (owner, 2026-12-09, round 3: "Check the gaps, and the logo input size"; Design 2 s13,
 *  "Image, Icon and Logo have one layout"): in the topmost layer, a Logo holder holding a picture is no taller than the picture and its frame, and the file's
 *  name under an Icon or Logo stands 12px over the line under it (the band's end, or the Icon's Notes band). */
export function measureBrandHolderGaps() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!layer) {
        return [];
    }
    const out = [];
    for (const slot of layer.querySelectorAll(".brand-asset-slot-logo, .brand-asset-slot-icon")) {
        if (!slot.getClientRects().length) continue;
        const name = slot.classList.contains("brand-asset-slot-logo") ? "Logo" : "Icon";
        const holder = slot.querySelector(".brand-asset-preview");
        const img = holder?.querySelector("img");
        if (name === "Logo" && img && img.getClientRects().length) {
            const extra = holder.getBoundingClientRect().height - img.getBoundingClientRect().height;
            if (extra > 19) out.push({ rule: "the logo's holder hugs its picture", detail: "Logo holder " + extra.toFixed(1) + "px taller than its picture" });
        }
        const hint = slot.querySelector(":scope > .brand-slot-hint");
        if (!hint || !hint.getClientRects().length) continue;
        const aside = slot.querySelector(":scope > .brand-slot-aside");
        const band = slot.getBoundingClientRect();
        const end = aside && aside.getClientRects().length && getComputedStyle(aside).borderTopWidth !== "0px" ? aside.getBoundingClientRect().top : band.bottom - parseFloat(getComputedStyle(slot).borderBottomWidth);
        const gap = end - hint.getBoundingClientRect().bottom;
        if (Math.abs(gap - 12) > 1) out.push({ rule: "an image holder's file name stands 12px over the line under it", detail: name + ": " + gap.toFixed(1) + "px" });
    }
    return out;
}

/** A PHONE'S PAGE RAIL READS IN EVERY READING MODE (owner, 2026-12-15, his phone in Dark: "many things have broken", the bottom rail's arrows and bullets
 *  unreadable): the lit bullet, drawn in the capability's ink as the page title mixes it, stands at 3:1 or more on the band under it (WCAG 2.2, 1.4.11). */
export function measurePhoneRailContrast() {
    const RULE = "a phone's page rail: its lit bullet 3:1 on its band";
    const parse = value => {
        const m = /rgba?\(([^)]+)\)/.exec(value);
        if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
        const c = /color\(srgb ([^)]+)\)/.exec(value);
        if (c) { const p = c[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
        return null;
    };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const dot = [...document.querySelectorAll(".bullet-rails .bullet-rail-item.active .bullet-rail-dot")].find(node => node.getClientRects().length);
    if (!dot) {
        return [];
    }
    const ink = parse(getComputedStyle(dot).backgroundColor);
    let ground = null;
    for (let n = dot.closest(".bullet-rails"); n && !ground; n = n.parentElement) {
        const c = parse(getComputedStyle(n).backgroundColor);
        if (c && c[3] >= 1) ground = c;
    }
    ground = ground ?? parse(getComputedStyle(document.body).backgroundColor) ?? [255, 255, 255, 1];
    if (!ink) {
        return [];
    }
    const a = lum(ink), b = lum(ground);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    return ratio < 3 ? [{ rule: RULE, detail: "the lit bullet at " + ratio.toFixed(2) + ":1" }] : [];
}

/** TEXT HOLDS ITS CONTRAST (owner, 2026-12-09, round 3: "Generally, The text colour need a review across all the app"; Design 2 s2, the colour tokens and the
 *  contrast report, WCAG 2.2 1.4.3): every line of words shown in the topmost layer (or the page, with no layer) stands at 4.5:1 or more on the ground it is
 *  drawn on (3:1 for large words: 24px, or 18.66px bold), the ground composed from the element up through every see-through background over the page's. A
 *  disabled control's words and a placeholder are exempt (WCAG 1.4.3's "inactive" exception). */
export function measureTextContrast() {
    const parse = value => {
        const m = /rgba?\(([^)]+)\)/.exec(value) || null;
        if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
        const c = /color\(srgb ([^)]+)\)/.exec(value);
        if (c) { const p = c[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
        return null;
    };
    const over = (top, under) => { const a = top[3]; return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1]; };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    const root = layer ?? document.querySelector("main") ?? document.body;
    const pageGround = parse(getComputedStyle(document.body).backgroundColor) ?? [255, 255, 255, 1];
    const ground = node => {
        const stack = [];
        for (let n = node; n && n.nodeType === 1; n = n.parentElement) {
            const style = getComputedStyle(n);
            if (style.backgroundImage !== "none" && /url\(/.test(style.backgroundImage)) return null;
            const c = parse(style.backgroundColor);
            if (c && c[3] > 0) { stack.push(c); if (c[3] >= 1) break; }
            if (n === document.body) break;
        }
        let g = pageGround[3] >= 1 ? pageGround : [255, 255, 255, 1];
        for (let i = stack.length - 1; i >= 0; i--) g = stack[i][3] >= 1 ? stack[i] : over(stack[i], g);
        return g;
    };
    const out = [];
    const seen = new Set();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const el = text.parentElement;
        if (!el || !text.textContent.trim() || !el.getClientRects().length) continue;
        if (el.closest("[aria-hidden=true], .sr-only, .visually-hidden, [hidden], option, svg, script, style")) continue;
        if (el.closest(":disabled, [aria-disabled=true]")) continue;
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || parseFloat(style.opacity) === 0) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        const rect = range.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1 || rect.bottom < 0 || rect.top > innerHeight) continue;
        let ink = parse(style.color);
        if (!ink) continue;
        // (The words' opacity from every ancestor, a dimmed card's included.)
        let alpha = ink[3];
        for (let n = el; n && n.nodeType === 1; n = n.parentElement) alpha *= parseFloat(getComputedStyle(n).opacity);
        const g = ground(el);
        if (!g) continue;
        const shown = over([ink[0], ink[1], ink[2], alpha], g);
        const r = ratio(shown, g);
        const size = parseFloat(style.fontSize), bold = parseInt(style.fontWeight, 10) >= 700;
        // (A disabled control's words -- an option blocked at its group's maximum -- are exempt from 1.4.3; they keep 3:1, to stay readable (radio-choice.css).)
        const inactive = !!el.closest("label")?.querySelector("input:disabled");
        const need = inactive || size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
        if (r + 0.005 < need) {
            const key = style.color + "|" + g.map(Math.round).join(",");
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ rule: "text holds its contrast (4.5:1, large 3:1)", detail: "\"" + text.textContent.trim().slice(0, 28) + "\" (" + String(el.className).split(" ")[0] + ") " + style.color + " on rgb(" + g.slice(0, 3).map(Math.round).join(", ") + "): " + r.toFixed(2) + ":1, needs " + need });
        }
    }
    return out;
}

/** EVERY DIALOG TILE'S TITLE BAND IS TWO ROWS HIGH (owner, 2026-12-09, round 3, "Every dialog band two rows"; Design 2 s8, "Tile anatomy"): in the top dialog (not one
 *  whose titles stand over their symbols), every tile's title band is one height, room for two rows of its title; a title of several words that does not fit one
 *  row takes the second row before it is cut. */
export function measureDialogTileBand() {
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    if (!dialog || dialog.hasAttribute("data-title-symbols")) {
        return [];
    }
    const out = [];
    const tiles = [...dialog.querySelectorAll(".section-tile:not([data-title-alone])")].filter(tile => tile.getClientRects().length && tile.querySelector(":scope > .section-tile-title :is(.section-tile-title-lines, .section-tile-title-named)"));
    // (The band as it is drawn -- TileFace's --tile-title-band, from the tile's top --, not the title's box: the drawn band followed the words, one row's shorter
    // than two rows' while the boxes were one height (owner, 2026-12-10: "The coloured title bands ... Should have specific width to fit 2 rows").)
    const drawn = tile => (!tile.classList.contains("card-tile") && parseFloat(getComputedStyle(tile).getPropertyValue("--tile-title-band"))) || tile.querySelector(":scope > .section-tile-title").getBoundingClientRect().height;
    const bands = tiles.map(tile => ({ tile, band: drawn(tile) }));
    if (bands.length > 1 && Math.max(...bands.map(b => b.band)) - Math.min(...bands.map(b => b.band)) > 1) {
        out.push({ rule: "a dialog's tile title bands are one height, two rows; a title of several words takes the second row before it is cut", detail: bands.map(b => b.tile.textContent.trim().slice(0, 16) + " " + Math.round(b.band) + "px").join(", ") });
    }
    for (const { tile, band } of bands) {
        const title = tile.querySelector(":scope > .section-tile-title");
        const words = title.querySelector(":is(.section-tile-title-lines, .section-tile-title-named)");
        const line = parseFloat(getComputedStyle(title).lineHeight) || parseFloat(getComputedStyle(title).fontSize) * 1.45;
        if (band + 1 < 2 * line) {
            out.push({ rule: "a dialog's tile title bands are one height, two rows; a title of several words takes the second row before it is cut", detail: (title.textContent ?? "").trim().slice(0, 24) + ": band " + Math.round(band) + "px, two rows " + Math.round(2 * line) + "px" });
        }
        // (Its words centred in the band: the gap over them and under them one, within 2px.)
        const range = document.createRange();
        range.selectNodeContents(words);
        const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
        if (rects.length && !tile.classList.contains("card-tile")) {
            const top = tile.getBoundingClientRect().top;
            const over = Math.min(...rects.map(rect => rect.top)) - top;
            const under = band - (Math.max(...rects.map(rect => rect.bottom)) - top);
            if (Math.abs(over - under) > 2) {
                out.push({ rule: "a dialog\'s tile title bands are one height, two rows; a title of several words takes the second row before it is cut", detail: "words off centre, " + (title.textContent ?? "").trim().slice(0, 24) + ": " + Math.round(over) + "px over, " + Math.round(under) + "px under" });
            }
        }
        const text = (words.textContent ?? "").trim();
        if (/\s/.test(text) && words.getBoundingClientRect().height < 1.5 * line && words.scrollWidth > words.clientWidth + 1) {
            out.push({ rule: "a dialog's tile title bands are one height, two rows; a title of several words takes the second row before it is cut", detail: text.slice(0, 24) });
        }
    }
    return out;
}

/** ONE SINGLE-LINE CONTROL HEIGHT (Design 2 s4, "One single-line control height: 44px", drawn 44px; owner, 2026-12-09, the Organisation card: "both sides have similar
 *  fields (a label in a row, and a cell), why their bands are different?"): in the top layer every single-line control -- a text input, a picker, a date cell --
 *  is one height, so two columns of such fields keep their bands level. */
export function measureSingleLineHeight() {
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => node.getClientRects().length).pop();
    if (!layer) {
        return [];
    }
    const controls = [...layer.querySelectorAll("input.interview-input:not([type=checkbox]):not([type=radio]):not([type=color]), button.option-picker-trigger, .date-cell")]
        .filter(node => node.getClientRects().length && !(node.matches("input") && node.closest(".date-cell")) && !node.closest(".number-cell, [data-size], .brand-hex-cell"));
    const heights = controls.map(node => ({ node, h: Math.round(node.getBoundingClientRect().height * 10) / 10 }));
    const odd = heights.filter(({ h }) => Math.abs(h - 44) > 1);
    return odd.length ? [{ rule: "every single-line control is one height (44px)", detail: odd.slice(0, 6).map(({ node, h }) => (node.className.split(" ")[0] || node.tagName.toLowerCase()) + " " + h + "px").join(", ") }] : [];
}

/** ONE SENTENCE, ONE INK (owner, 2026-12-09, dark mode, the Aesthetics' "Warm & honest": "I can see different contrast and colours even in the same sentence!";
 *  Design 2 s2, "Text holds its contrast where it is drawn"): every word of a label or an option's text is drawn in one ink -- the last word held to its "i" too.
 *  A link, the "i", and the muted line under an option (its sources, its reason) are parts of their own. */
export function measureOneInkPerLabel() {
    const out = [];
    const own = ".info-note, .info-note *, a, a *, .text-link, .text-link *, button, button *, .business-foundation-tick-source, .business-foundation-tick-source *, .business-foundation-tick-note, .business-foundation-tick-note *, .optional-field-unit, .max-note, [class*=max]";
    for (const label of document.querySelectorAll(".business-foundation-tick-label, .field-label")) {
        if (!label.getClientRects().length) {
            continue;
        }
        const inks = new Set();
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const holder = text.parentElement;
            if (!text.textContent.trim() || !holder || holder.closest(own) && holder !== label) {
                continue;
            }
            inks.add(getComputedStyle(holder).color);
        }
        if (inks.size > 1) {
            out.push({ rule: "every word of a label or an option is drawn in one ink", detail: (label.textContent ?? "").trim().slice(0, 30) + ": " + [...inks].join(" / ") });
        }
    }
    return out;
}

/**
 * A TEXT UNDER ITS CHOICES STANDS UNDER A LINE (Design 2 s8, "Divider lines"; owner, 2026-12-10, the Values & Principles dialog: the line under the Values' ticks was
 * missing): where a column's choices (a band of ticks) are followed by its text holder (a numbered list or a text box, not a band), a single divider line ends the
 * choices, flush under their band, and the text stands 12px under it (12, 1, 12: the band's own 12px, the line, the field gap).
 */
export function measureTextUnderChoicesLine() {
    const out = [];
    const rule = "a text under its choices stands 12px under a divider line";
    for (const choices of [...document.querySelectorAll(".column-tile-content.legal-entity-field > .business-segment-grid-single")].filter(node => node.getClientRects().length)) {
        const text = choices.nextElementSibling;
        if (!text || !text.getClientRects().length || !text.matches("textarea, .numbered-list, .legal-entity-textarea")) {
            continue;
        }
        const where = (choices.parentElement.getAttribute("aria-label") ?? "column") + " choices";
        const lines = [...choices.querySelectorAll('[data-part="line"]')].filter(line => line.getClientRects().length);
        const line = lines[lines.length - 1];
        const bottom = choices.getBoundingClientRect().bottom;
        if (!line || Math.abs(line.getBoundingClientRect().bottom - bottom) > 1) {
            out.push({ rule, where, detail: { line: line ? "not at the choices' foot" : "none" } });
            continue;
        }
        const band = [...choices.querySelectorAll('[data-part="field-band"]')].filter(node => node.getClientRects().length && node.getBoundingClientRect().bottom <= line.getBoundingClientRect().top + 1).pop();
        const above = band ? line.getBoundingClientRect().top - band.getBoundingClientRect().bottom : null;
        const below = text.getBoundingClientRect().top - line.getBoundingClientRect().bottom;
        if ((above !== null && Math.abs(above) > 1) || Math.abs(below - 12) > 1) {
            out.push({ rule, where, detail: { bandToLine: above === null ? null : Math.round(above * 10) / 10, lineToText: Math.round(below * 10) / 10 } });
        }
    }
    return out;
}

/**
 * A LIST SHOWS ITS CHOICE WHOLE WHERE IT HAS ROOM (owner, 2026-12-10, Maya Chen's Frequency cut to "Mont..." on a monitor; Design 4, the shared dropdown: a
 * list is as wide as its longest option): a closed list's chosen words are not cut while the card has room beside the list for them.
 */
export function measurePickerWhole() {
    const out = [];
    const rule = "a list that hugs its options shows its chosen option whole where its card has room";
    for (const value of [...document.querySelectorAll(".section-tile-dialog .option-picker-value, .floating-card-body .option-picker-value")].filter(node => node.getClientRects().length && !node.hasAttribute("data-empty"))) {
        // (One pixel over is already an ellipsis: "Monthly" 69 in 68 showed "Mont...".)
        const cut = value.scrollWidth - value.clientWidth;
        if (cut < 1) {
            continue;
        }
        const picker = value.closest(".option-picker");
        const card = picker?.closest(".floating-card-body, .section-tile-dialog");
        // (A list that hugs its options (data-size hug, or full when alone in its row); a list at a width step keeps its step and shows "..." past it.)
        if (!picker || !card || !picker.matches('[data-size="hug"], [data-size="full"]')) {
            continue;
        }
        // (A card with an x keeps its x column clear: its content ends 12px before the x (Design 2 s8, the x column).)
        const x = [...card.querySelectorAll(".card-remove, .strategy-box-remove")].find(node => node.getClientRects().length && node.closest(".floating-card-body, .section-tile-dialog") === card);
        const room = (x ? x.getBoundingClientRect().left - 12 : card.getBoundingClientRect().right - 12) - picker.getBoundingClientRect().right;
        if (room >= cut) {
            out.push({ rule, where: (value.textContent ?? "").trim().slice(0, 30), detail: { cut, room: Math.round(room) } });
        }
    }
    return out;
}

/**
 * EVERY DIALOG'S BACK IS THE ARROW BEFORE ITS TITLE (owner, 2026-12-10, the Roadmap's BACK at its foot: "Also, keep the app consistent!"; Design 2 s8, "The dialog
 * header"): the topmost dialog, with a rail or without one, has its Back before its title and no Back word at its foot.
 */
export function measureDialogBackBeforeTitle() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(shown).pop();
    const head = dialog?.querySelector('[data-part~="dialog-title"]');
    // (Only the first level has a Back: deeper, the path goes back; Design 2, "The Back only at the first level"; walk row "dialog-path-back-first".)
    if (!dialog || !shown(head) || dialog.hasAttribute("data-path-deep") || [...document.querySelectorAll(".floating-card-host")].some(shown)) {
        return [];
    }
    const rule = "a dialog's Back is the arrow before its title";
    const out = [];
    const name = (head.textContent ?? "").trim().slice(0, 24);
    const arrow = head.querySelector(".dialog-title-back");
    if (!shown(arrow)) {
        out.push({ rule, where: name, detail: "no Back before the title" });
    } else {
        // (12px from the arrow to the title's first letter (Design 2, "The dialog header"; owner, 2026-12-10: "What is the space between the back arrow next to the
        // card's titles and the titles?"): it stood at 20px, the arrow's 12px margin beside the head's 8px gap.)
        const words = head.querySelector(".dialog-heading-title, .field-group-title, .strategy-numbered-name, .strategy-name-static");
        if (words && shown(words)) {
            const range = document.createRange();
            range.selectNodeContents(words);
            const first = [...range.getClientRects()].find(rect => rect.width > 0);
            const gap = first ? first.left - arrow.getBoundingClientRect().right : 12;
            if (Math.abs(gap - 12) > 1) {
                out.push({ rule, where: name, detail: "the arrow stands " + Math.round(gap) + "px before the title, not 12px" });
            }
        }
    }
    const overlay = dialog.closest(".section-tile-overlay") ?? dialog.parentElement;
    const foot = [...(overlay?.querySelectorAll(".section-tile-back") ?? [])].filter(shown).filter(node => !node.closest('[data-part~="dialog-title"]'));
    if (foot.length) {
        out.push({ rule, where: name, detail: "a Back word at the dialog's foot" });
    }
    return out;
}

/**
 * ROWS THAT STAND ON ONE LINE IN A FLOATED CARD (owner, 2026-12-10: "Why did you change the From To?", "This section was very nice placed all these information
 * horizontally next to each other!", "With their labels above"): beside a phone, a Competitor's From and To stand on one row, and a cost row's Qty, Price (£)
 * and Frequency stand on one row with their labels above.
 */
export function measureFloatedRowsOneLine() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    if (innerWidth <= 600 || matchMedia("(orientation: landscape) and (max-height: 479px)").matches) {
        return [];
    }
    const out = [];
    for (const range of [...document.querySelectorAll(".floating-card-body .business-demand-range")].filter(shown)) {
        const cells = [...range.querySelectorAll("input.number-cell")].filter(shown);
        if (cells.length === 2 && Math.abs(cells[0].getBoundingClientRect().top - cells[1].getBoundingClientRect().top) > 2) {
            out.push({ rule: "a Competitor's From and To stand on one row", detail: "To " + Math.round(cells[1].getBoundingClientRect().top - cells[0].getBoundingClientRect().top) + "px under From" });
        }
    }
    for (const row of [...document.querySelectorAll(".floating-card-body .business-capability-cost-row")].filter(shown)) {
        const fields = [...row.children].filter(shown).filter(child => child.querySelector("input.number-cell, .option-picker"));
        if (fields.length < 2) {
            continue;
        }
        const controls = fields.map(field => field.querySelector("input.number-cell, .option-picker")).filter(shown);
        const tops = controls.map(control => Math.round(control.getBoundingClientRect().top));
        if (Math.max(...tops) - Math.min(...tops) > 2) {
            out.push({ rule: "a cost row's Qty, Price and Frequency stand on one row, labels above", detail: "cells' tops " + tops.join(", ") });
            continue;
        }
        for (const field of fields) {
            const label = field.querySelector(":scope > .field-label, :scope > .business-foundation-label-info, :scope > label");
            const control = field.querySelector("input.number-cell, .option-picker");
            if (shown(label) && label.getBoundingClientRect().bottom > control.getBoundingClientRect().top + 1) {
                out.push({ rule: "a cost row's Qty, Price and Frequency stand on one row, labels above", detail: (label.textContent ?? "").trim().slice(0, 20) + " beside its cell, not above it" });
            }
        }
    }
    return out;
}

/**
 * A FLOATED CARD'S PLAN TYPE IS ITS DROPDOWNS' WIDTH (owner, 2026-12-10: "Deposit & Balance, and the Milestones, should get a same width cell as their above.
 * The installments should stay as it is."): without the Instalments' number, the Payment Plan's type list has the left and right edges of the side-label
 * dropdown above it (Frequency, Group).
 */
export function measurePlanTypeAsDropdowns() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const out = [];
    for (const type of [...document.querySelectorAll(".floating-card-body .business-capability-plan-type")].filter(shown)) {
        if (type.querySelector(":scope > .business-capability-plan-count")) {
            continue;
        }
        const picker = type.querySelector(":scope > .option-picker");
        const card = type.closest(".floating-card-body");
        const box = picker?.getBoundingClientRect();
        const above = [...card.querySelectorAll(".business-field-inline > .option-picker, .business-field-side > .option-picker, .business-capability-performer > .option-picker")].filter(shown)
            .filter(node => node !== picker && !node.closest(".business-capability-plan-type") && node.getBoundingClientRect().bottom <= box.top + 1)
            .sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0];
        if (!box || !above) {
            continue;
        }
        const a = above.getBoundingClientRect();
        if (Math.abs(a.left - box.left) > 1 || Math.abs(a.right - box.right) > 1) {
            out.push({ rule: "a floated card's plan type has its dropdowns' edges", detail: "type " + Math.round(box.left) + "-" + Math.round(box.right) + ", above " + Math.round(a.left) + "-" + Math.round(a.right) });
        }
    }
    return out;
}

/**
 * HOW MANY AT ONCE IN THE CELLS' SIZE (owner, 2026-12-10: "All the cells same size, change the last one", "Same here"): a Capacity card's number cells
 * (working hours, calendar time, a batch's set-up and units, customers in a session) are one width.
 */
export function measureDeliveryCellsOneWidth() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const out = [];
    for (const card of document.querySelectorAll(".floating-card-body, .section-tile-dialog")) {
        const cells = [...card.querySelectorAll("input.number-cell.delivery-number, .delivery-number input.number-cell")].filter(shown)
            .filter(cell => cell.closest(".floating-card-body, .section-tile-dialog") === card);
        const widths = [...new Set(cells.map(cell => Math.round(cell.getBoundingClientRect().width)))];
        if (widths.length > 1) {
            out.push({ rule: "a Capacity card's number cells are one width", detail: "widths " + widths.join(", ") });
        }
    }
    return out;
}
/**
 * THE PAGE'S RAIL GOES WITH THE PAGE UNDER A LAYER (Design 2 s10, "One rail for every layer"; bullet-rail.css, "THE PAGE IS A LAYER TOO"; owner, 2026-12-10, the
 * page rail's two arrows left beside the Channels & Journey dialog): while a dialog or a floating card is open, no part of the page's rail shows -- neither its
 * tag nor its dots nor its arrows.
 */
export function measurePageRailUnderLayer() {
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    if (![...document.querySelectorAll(".section-tile-overlay, .floating-overlay")].some(node => node.getClientRects().length)) {
        return [];
    }
    return [...document.querySelectorAll(".bullet-rails .bullet-rail, .bullet-rails .bullet-rail *")].filter(shown)
        .filter(node => node.matches("button, .bullet-rail-item, .bullet-rail"))
        .slice(0, 3)
        .map(node => ({ rule: "the page's rail hides with the page under a layer", detail: (node.getAttribute("aria-label") ?? node.className.toString()).slice(0, 40) + " shows" }));
}

/**
 * A DIALOG'S PATH ON ONE ROW (owner, 2026-12-11: "All the dialogue titles, should be in the same row. The last (current) one has to be fully visible by default
 * ... The last (current) one should covered as the last option"; Design 2 s8, "The dialog header"): the names of a dialog's path stand on one row, inside the title
 * band; the part shown now is whole, or cut only once every part before it is down to its first letter and "...".
 */
export function measureDialogPathOneRow() {
    const rule = "a dialog's path stands on one row, the part shown now whole";
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const out = [];
    for (const heading of [...document.querySelectorAll(".section-tile-dialog .dialog-heading")].filter(shown)) {
        const names = [...heading.querySelectorAll(".dialog-heading-title, .dialog-heading-sub")].filter(shown);
        if (names.length < 2) {
            continue;
        }
        const where = names.map(name => (name.textContent ?? "").trim()).join(" / ").slice(0, 80);
        const middles = names.map(name => { const box = name.getBoundingClientRect(); return (box.top + box.bottom) / 2; });
        if (Math.max(...middles) - Math.min(...middles) > 2) {
            out.push({ rule, where, detail: "the path takes more than one row" });
        }
        const current = names[names.length - 1];
        const cut = node => node.scrollWidth > node.clientWidth + 1;
        if (cut(current)) {
            const room = names.slice(0, -1).filter(name => !name.matches(":hover, :focus-visible"))
                .find(name => name.getBoundingClientRect().width > parseFloat(getComputedStyle(name).minWidth || "0") + 1);
            if (room) {
                out.push({ rule, where, detail: "the part shown now is cut while \"" + (room.textContent ?? "").trim().slice(0, 24) + "\" before it is not shortened" });
            }
        }
        const band = (heading.closest('[data-part~="dialog-title"]') ?? heading.parentElement).getBoundingClientRect();
        for (const name of names) {
            const box = name.getBoundingClientRect();
            if (box.left < band.left - 0.5 || box.right > band.right + 0.5 || box.bottom > band.bottom + 0.5) {
                out.push({ rule, where, detail: "\"" + (name.textContent ?? "").trim().slice(0, 24) + "\" runs out of the title band" });
            }
        }
    }
    return out;
}

/**
 * EVERY DIALOG HEADER DRAWN BY THE SHARED PART (owner, 2026-12-11: "any update should be part of the design system. I can see that, there are dialogue cards,
 * that do not follow it"; Design 2 s8, "The dialog header"): a dialog's title band is DialogHeading's (`.business-engagement-section-head`), and its words are the
 * heading's; the reports' bar (ReportFrame) holds no title. lint:dialogs checks the same in the code.
 */
export function measureDialogHeaderShared() {
    const rule = "a dialog's header is drawn by the shared part";
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const out = [];
    for (const band of [...document.querySelectorAll('.section-tile-dialog [data-part~="dialog-title"]')].filter(shown)) {
        if (band.matches(".capability-overview-bar")) {
            continue;
        }
        if (!band.matches(".business-engagement-section-head") || !band.querySelector(":scope > :is(.field-group-title, .business-foundation-label-info)")) {
            out.push({ rule, where: (band.textContent ?? "").trim().slice(0, 40), detail: "a title band not drawn by DialogHeading" });
        }
    }
    return out;
}

/**
 * A DIALOG TILE'S TITLE SHOWS WHOLE (owner, 2026-12-10: "The title on the tiles (in dialogue card) is not fully presented"; Design 2 s8, "Tile anatomy"): no word runs
 * past its tile or is cut by an ellipsis -- a word too wide takes the small size, every title of the dialog with it, and breaks inside the square where it still
 * does not fit.
 */
export function measureDialogTileTitlesWhole() {
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    if (!dialog || dialog.hasAttribute("data-title-symbols")) {
        return [];
    }
    const out = [];
    for (const tile of [...dialog.querySelectorAll(".section-tile:not(.card-tile):not([data-title-alone])")].filter(node => node.getClientRects().length)) {
        const words = tile.querySelector(":scope > .section-tile-title > :is(.section-tile-title-lines, .section-tile-title-named)");
        if (!words) {
            continue;
        }
        const name = (words.textContent ?? "").trim().slice(0, 24);
        const box = tile.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(words);
        const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
        if (words.scrollWidth > words.clientWidth + 1 || rects.some(rect => rect.left < box.left - 0.5 || rect.right > box.right + 0.5)) {
            out.push({ rule: "a dialog tile's title shows whole", where: name, detail: "a word runs past its tile" });
        } else if (words.scrollHeight > words.clientHeight + 2) {
            out.push({ rule: "a dialog tile's title shows whole", where: name, detail: "cut after its second row" });
        }
    }
    return out;
}

/**
 * A DIALOG'S VIEW CHOICE STANDS ON ITS TITLE BAND (owner, 2026-12-10: "Place the channels and Journey Stages in the top coloured band like the Tiles and Table"):
 * the Channels & Journey dialog's Channels or Journey Stages, as a stage's Table or Tiles, stands in the title band, clear of the title's words.
 */
export function measureDialogTileFourItems() {
    // (Design 2 s4, "Four listed items, beside the '+'"; owner, 2026-12-10: "In these tiles there is space for 4 listed items" -- Social Media's tile in Channels &
    // Journey showed 3 of its 5.) A dialog tile listing four items or more shows four where its room holds four lines (its list at the small step, as every
    // tile's since 2026-12-12).
    const rule = "a dialog tile with four items or more shows four where they fit";
    const out = [];
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length).pop();
    if (!dialog) {
        return out;
    }
    for (const slot of dialog.querySelectorAll(".section-tile-slot")) {
        const tile = slot.querySelector(".section-tile:not(.card-tile)");
        const list = slot.querySelector(".section-tile-list");
        if (!tile || !list || list.children.length < 4 || !tile.getClientRects().length) {
            continue;
        }
        const box = tile.getBoundingClientRect();
        const title = tile.querySelector(":scope > .section-tile-title");
        const line = parseFloat(getComputedStyle(list).lineHeight) || 0;
        // (To the tile's padding, or 4px above its circles at its foot -- a Registrations tile's marks (Design 2 s9, "Card tiles").)
        const circles = [...slot.querySelectorAll(".card-tile-symbols")].find(node => node.getClientRects().length);
        const foot = Math.min(box.bottom - (parseFloat(getComputedStyle(tile).paddingBottom) || 0), circles ? circles.getBoundingClientRect().top - 4 : Infinity);
        // (Its list may run 2px into the padding, its letters still over 12px clear: owner, 2026-12-11, "Try to fit 4 listed items in the tiles".)
        const room = foot - (title ? title.getBoundingClientRect().bottom : box.top) - 12 + (circles ? 0 : 2);
        const bottom = Math.min(list.getBoundingClientRect().bottom, box.bottom) + 0.5;
        const shown = [...list.children].filter(item => item.getBoundingClientRect().height > 0 && item.getBoundingClientRect().bottom <= bottom).length;
        const name = (tile.textContent ?? "").trim().slice(0, 20);
        if (shown < 4 && room >= 4 * line - 0.5) {
            out.push({ rule, where: name, detail: "shows " + shown + " of " + list.children.length + " with room for four lines" });
        }
    }
    return out;
}
export function measureRelationshipHeadsOneRow() {
    // (Design 2 s11, "The Customer Relationship table"; owner, 2026-12-10: "Adjust the columns so the journey stage i could fit in a single row". An upright phone
    // stacks a stage's parts and keeps its own heads.)
    if (matchMedia("(max-width: 600px) and (orientation: portrait)").matches) {
        return [];
    }
    const rule = "a Relationship Type's column heads stand on one row, words and i, inside their columns";
    const out = [];
    for (const row of document.querySelectorAll(".business-relationship-stage-row[data-head]")) {
        if (!row.getClientRects().length) {
            continue;
        }
        for (const head of [...row.children].filter(child => !child.hidden)) {
            const label = head.querySelector(".business-foundation-label");
            if (!label) {
                continue;
            }
            const range = document.createRange();
            range.selectNodeContents(label);
            const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
            const name = (label.textContent ?? "").trim().slice(0, 20);
            const tops = rects.map(rect => rect.top + rect.height / 2);
            if (tops.length && Math.max(...tops) - Math.min(...tops) > 4) {
                out.push({ rule, where: name, detail: "takes " + new Set(tops.map(top => Math.round(top / 4))).size + " rows" });
            }
            const over = range.getBoundingClientRect().right - head.getBoundingClientRect().right;
            if (over > 1) {
                out.push({ rule, where: name, detail: Math.round(over) + "px past its column" });
            }
        }
    }
    return out;
}
export function measureViewChoiceOnBand() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(shown).pop();
    if (!dialog) {
        return [];
    }
    const rule = "a dialog's view choice stands on its title band";
    const out = [];
    for (const choice of [...dialog.querySelectorAll(".capability-overview-views")].filter(shown)) {
        if (choice.closest(".floating-card-body, .capability-overview-menu-controls")) {
            continue;
        }
        const band = choice.closest('[data-part~="dialog-title"]');
        const name = [...choice.querySelectorAll("label")].map(label => (label.textContent ?? "").trim()).join(" / ").slice(0, 30);
        if (!band) {
            out.push({ rule, where: name, detail: "under the title band" });
            continue;
        }
        const box = choice.getBoundingClientRect();
        const edge = band.getBoundingClientRect();
        if (box.top < edge.top - 0.5 || box.bottom > edge.bottom + 0.5 || box.right > edge.right + 0.5) {
            out.push({ rule, where: name, detail: "runs out of the title band" });
        }
        const words = band.querySelector(".dialog-heading-title, .field-group-title");
        if (words) {
            const range = document.createRange();
            range.selectNodeContents(words);
            if ([...range.getClientRects()].some(rect => rect.width > 0 && rect.right > box.left + 0.5 && rect.left < box.right - 0.5 && rect.bottom > box.top + 0.5 && rect.top < box.bottom - 0.5)) {
                out.push({ rule, where: name, detail: "over the title's words" });
            }
        }
    }
    return out;
}
/**
 * A LINK IN A LINE OF TEXT IS THE LINE'S SIZE (Design 2 s6, "A link in a line of text"; owner, 2026-12-10, Terms and Privacy beside the copyright line): a text link
 * standing among a paragraph's own words is drawn at the paragraph's size.
 */
export function measureLinkInLineSize() {
    const rule = "a link in a line of text is the line's size";
    const out = [];
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    for (const link of document.querySelectorAll("p > .text-link, p > .business-engagement-link, p > .notepad-text-button")) {
        const line = link.parentElement;
        if (!shown(link) || ![...line.childNodes].some(child => child.nodeType === 3 && child.textContent.trim())) {
            continue;
        }
        const own = parseFloat(getComputedStyle(link).fontSize), around = parseFloat(getComputedStyle(line).fontSize);
        if (Math.abs(own - around) > 0.5) {
            out.push({ rule, where: (link.textContent ?? "").trim().slice(0, 24), detail: own + "px in a " + around + "px line" });
        }
    }
    return out;
}
/** A CHOSEN OPTION SHOWS WHOLE (Design 2 s4, the closed set: a picker "as wide as its longest option", and on a phone "every picker its column"; owner,
 *  2026-12-10: on an upright phone "8-shaft floor looms" was cut): the words a picker or a one-option record shows (its chosen option, or the short form
 *  the picker gives where one is set) are never cut by the box or an ellipsis. */
export function measureOptionWhole() {
    const out = [];
    const shown = node => node.getClientRects().length > 0 && !node.closest("[hidden], [aria-hidden='true']") && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    for (const value of document.querySelectorAll(".option-picker-trigger > .option-picker-value, .option-picker-record-value")) {
        if (!shown(value) || value.closest(".multi-picker")) continue;
        // (The words drawn: the short form where the picker shows it, else the full option, else the value itself.)
        const parts = [...value.querySelectorAll(":scope > .option-picker-option-full, :scope > .option-picker-option-short")].filter(shown);
        const words = parts.length ? parts : [value];
        for (const node of words) {
            const text = (node.textContent ?? "").trim();
            if (!text) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const drawn = range.getBoundingClientRect();
            const box = value.getBoundingClientRect();
            if (node.scrollWidth > node.clientWidth + 1 || value.scrollWidth > value.clientWidth + 1 || drawn.right > box.right + 1) {
                const label = (value.closest(".business-foundation-field, .field, label")?.querySelector(".field-label")?.textContent ?? "").trim().slice(0, 24);
                out.push({ rule: "a chosen option shows whole", detail: (label ? label + ": " : "") + text.slice(0, 40) + " is cut (" + Math.round(node.scrollWidth) + "px in " + Math.round(Math.min(node.clientWidth || box.width, box.width)) + "px)" });
                break;
            }
        }
    }
    return out;
}

/**
 * A ROW'S "+" AND x STAND IN THE CARD'S x COLUMN (Design 2 s8, the x column; owner 2026-12-06, a Funding Source's milestones: "The x and + button should be aligned
 * with the x card's button"): in a card with its own x, the "+" or x at the end of a list's row (a milestone, a payment plan's stage) has its right edge on
 * the card's x's.
 */
export function measureRowXColumn() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const found = [];
    for (const row of document.querySelectorAll(".financial-milestone, .business-capability-plan-stage")) {
        if (!shown(row)) {
            continue;
        }
        const card = row.closest(".floating-card-item, .section-tile-dialog");
        const own = card ? [...card.querySelectorAll(".card-remove")].filter(shown).find(x => x.closest(".floating-card-item, .section-tile-dialog") === card) : null;
        const end = [...row.children].filter(shown).find(child => child.matches(".strategy-box-remove, .plus-box, button"));
        if (!own || !end) {
            continue;
        }
        const off = Math.round(end.getBoundingClientRect().right - own.getBoundingClientRect().right);
        if (Math.abs(off) > 1) {
            found.push({ rule: "a row's + and x stand in the card's x column", detail: (end.getAttribute("aria-label") ?? "the row's button") + " " + off + "px from the card's x" });
        }
    }
    return found;
}


/**
 * A PAYMENT PLAN'S COLUMNS (owner, 2026-12-09: "Align the cells, The no of instalments cell with the % below, and the instalment dropdown cell with the dates
 * below"; Design 2 s4, the closed set): the Instalments' number stands on the payments' percent cell (both edges), the type's dropdown starts where the payments'
 * dates start (without the number, beside its label, it ends where they end); a percent is XS (80px) and a date the Date step (160px) wherever the row has the room.
 */
export function measurePaymentPlanColumns() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const box = node => node.getBoundingClientRect();
    const found = [];
    for (const type of document.querySelectorAll(".business-capability-plan-type")) {
        if (!shown(type)) {
            continue;
        }
        const field = type.closest(".business-foundation-field, .card-body-field") ?? type.parentElement;
        let row = field?.nextElementSibling;
        while (row && !(row.matches(".business-capability-plan-row:not(.business-capability-plan-stage)") && shown(row))) {
            row = row.nextElementSibling;
        }
        if (!row) {
            // (A funding source's schedule: its rows stand in the card's wide cell after the field, as the Payment Plan's after its tick (Research 24 s8).)
            row = [...(type.closest(".financial-funding-card") ?? document.createElement("div")).querySelectorAll(".business-capability-plan-row:not(.business-capability-plan-stage):not(.business-capability-plan-total-row)")].find(shown) ?? null;
        }
        if (!row) {
            continue;
        }
        const percent = row.querySelector(".business-capability-plan-percent-cell > .interview-input");
        const date = row.querySelector(".date-cell, .month-picker");
        const picker = [...type.children].find(child => child.matches(".option-picker"));
        const count = [...type.children].find(child => child.matches(".business-capability-plan-count"));
        if (!percent || !date || !picker) {
            continue;
        }
        const name = (picker.querySelector("[aria-label]") ?? picker).getAttribute("aria-label") ?? "a payment plan";
        const off = (a, b) => Math.round(a - b);
        // (Beside the Instalments' number the dropdown starts where the dates start; without it its words may be wider than a date, and it ends where they end.)
        const twoLines = box(date).top > box(percent).bottom;
        if (count || twoLines ? Math.abs(off(box(picker).left, box(date).left)) > 1 : Math.abs(off(box(picker).right, box(date).right)) > 1) {
            found.push({ rule: "a payment plan's number and dropdown stand on its percent and date columns", detail: name + ": the dropdown, left " + off(box(picker).left, box(date).left) + "px, right " + off(box(picker).right, box(date).right) + "px" });
        }
        if (count && (Math.abs(off(box(count).left, box(percent).left)) > 1 || Math.abs(off(box(count).right, box(percent).right)) > 1)) {
            found.push({ rule: "a payment plan's number and dropdown stand on its percent and date columns", detail: name + ": the number, left " + off(box(count).left, box(percent).left) + "px, right " + off(box(count).right, box(percent).right) + "px" });
        }
        const xs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--control-xs")) || 80;
        if (Math.abs(box(percent).width - xs) > 1 || Math.abs(box(date).width - 160) > 1) {
            found.push({ rule: "a payment plan's number and dropdown stand on its percent and date columns", detail: name + ": percent " + Math.round(box(percent).width) + "px, date " + Math.round(box(date).width) + "px" });
        }
    }
    return found;
}


/**
 * AN OTHER'S LIST UNDER ITS TICK (owner, 2026-12-09: "Then the list should not be separated from the Other"; Design 2 s11, "An Other written in is a numbered
 * list"): a list of written-in Others (its cells named "..., other 1") stands in the same field as the ticks it belongs to, so nothing comes between Other and it.
 */
export function measureOtherListJoined() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const found = [];
    for (const cell of document.querySelectorAll(".numbered-list textarea[aria-label], .numbered-list input[aria-label]")) {
        if (!shown(cell) || !/, other( \d+)?$/.test(cell.getAttribute("aria-label") ?? "")) {
            continue;
        }
        const field = cell.closest(".numbered-list")?.parentElement;
        const ticks = field ? [...field.querySelectorAll("label")].filter(label => shown(label) && /^\s*Other\s*$/.test(label.textContent ?? "") && label.querySelector("input[type=checkbox], [role=checkbox]")) : [];
        if (field && ticks.length === 0 && [...document.querySelectorAll("label")].some(label => shown(label) && /^\s*Other\s*$/.test(label.textContent ?? ""))) {
            found.push({ rule: "an Other's list stands under its tick", detail: cell.getAttribute("aria-label") });
        }
    }
    return found;
}


/**
 * A SURVIVAL BUDGET'S AMOUNTS IN ONE COLUMN (Questions 20 s18; owner, 2026-12-14 11:57 UTC+2, "Align the cells"): in each list of the card (Income, Living Costs,
 * Dependants), every row's cell ends on one right edge, and a list's rows stand under its label, never beside it.
 */
export function measureSurvivalColumns() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    const found = [];
    for (const list of document.querySelectorAll(".survival-whole")) {
        if (!shown(list)) {
            continue;
        }
        const field = list.closest(".business-foundation-field");
        const label = field?.querySelector(":scope > .business-foundation-label-info");
        if (label && shown(label) && list.getBoundingClientRect().top < label.getBoundingClientRect().bottom - 1) {
            found.push({ rule: "a survival budget's list stands under its label", detail: (label.textContent ?? "").trim() });
        }
        const edges = [...list.querySelectorAll(":scope .survival-row > input.number-cell")].filter(shown).map(cell => Math.round(cell.getBoundingClientRect().right));
        if (edges.length > 1 && Math.max(...edges) - Math.min(...edges) > 1) {
            found.push({ rule: "a survival budget's amounts end on one edge", detail: (label?.textContent ?? "").trim() + " " + edges.join(", ") });
        }
    }
    return found;
}

/**
 * A SURVIVAL BUDGET'S GAPS (Design 2 s3, "Gaps are 12px or 6px"; owner, 2026-12-15, "Check the gaps, use the design system"): a list's rows stand 6px under
 * its label, as a cell under its label, and a list's names (the small heading over its amounts) 6px over its first row.
 */
export function measureSurvivalGaps() {
    const RULE = "a survival budget's rows 6px under its label, its list names 6px over the first row";
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    const found = [];
    for (const list of document.querySelectorAll(".survival-whole")) {
        if (!shown(list)) {
            continue;
        }
        const label = list.closest(".business-foundation-field")?.querySelector(":scope > .business-foundation-label-info");
        const name = (label?.textContent ?? "").trim().slice(0, 60);
        if (label && shown(label)) {
            const gap = Math.round(list.getBoundingClientRect().top - label.getBoundingClientRect().bottom);
            if (Math.abs(gap - 6) > 1) {
                found.push({ rule: RULE, detail: name + ", under its label: " + gap + "px" });
            }
        }
        const head = [...list.querySelectorAll(".survival-head")].find(shown);
        const row = head && [...list.querySelectorAll(".survival-row")].find(node => shown(node) && node.getBoundingClientRect().top >= head.getBoundingClientRect().bottom - 1);
        if (head && row) {
            const gap = Math.round(row.getBoundingClientRect().top - head.getBoundingClientRect().bottom);
            if (Math.abs(gap - 6) > 1) {
                found.push({ rule: RULE, detail: name + ", names to first row: " + gap + "px" });
            }
        }
    }
    return found;
}

/**
 * A JOURNEY STAGE'S TABLE NO WIDER THAN ITS WORDS (owner, 2026-12-15, "Check the columns' width in the Journey table, and adjust it so could shorten the
 * tables"): in a stage's table (data-record), every Channel, Subchannel and Offerings cell is as wide as its longest word, so the Actions take the rest.
 */
export function measureJourneyTableColumns() {
    const RULE = "a journey stage's table: its name columns as wide as their longest word, the Actions the rest";
    const found = [];
    for (const table of document.querySelectorAll("table.capability-overview-table[data-record]")) {
        if (!table.getClientRects().length || getComputedStyle(table).display !== "table") {
            continue;
        }
        // (A column is as wide as its longest word, over all its cells; a name then fills its cell and wraps only where it must -- owner, 2026-12-16:
        // "Studio / Shop" on three lines when each name was as narrow as its own longest word.)
        const least = new Map();
        const cells = [];
        for (const part of table.querySelectorAll("tbody :is(th, td)[data-col]:not([data-col=\"actions\"]) > :not(.stage-record-expenses)")) {
            const copy = part.cloneNode(true);
            copy.style.cssText = "position:absolute;visibility:hidden;width:min-content;max-width:none";
            part.parentElement.appendChild(copy);
            const word = copy.getBoundingClientRect().width;
            copy.remove();
            const column = part.parentElement.dataset.col;
            least.set(column, Math.max(least.get(column) ?? 0, word));
            cells.push({ part, column });
        }
        // (A heading stays whole (Design 2 s11), so a column is never narrower than its heading: where the heading is wider than every word under it
        // ("SUBCHANNEL" over Instagram and Website, Lumen after its channels were cleaned up, nightly 2026-12-18), the heading sets the column.)
        for (const head of table.querySelectorAll("thead th[data-col]:not([data-col=\"actions\"])")) {
            if (!least.has(head.dataset.col)) {
                continue;
            }
            const copy = document.createElement("span");
            copy.style.cssText = "position:absolute;visibility:hidden;width:max-content;max-width:none;white-space:nowrap";
            copy.append(...[...head.childNodes].map(node => node.cloneNode(true)));
            head.appendChild(copy);
            const whole = copy.getBoundingClientRect().width;
            copy.remove();
            least.set(head.dataset.col, Math.max(least.get(head.dataset.col), whole));
        }
        for (const { part, column } of cells) {
            const cell = part.parentElement;
            const style = getComputedStyle(cell);
            const room = cell.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
            if (room > least.get(column) + 1) {
                found.push({ rule: RULE, detail: (part.textContent ?? "").trim().slice(0, 40) + ": its column " + Math.round(room) + "px, its longest word or heading " + Math.round(least.get(column)) + "px" });
            }
        }
    }
    return found;
}

/**
 * A FOUNDER'S FIGURES BESIDE THEIR LABELS (round 9, short fields label-left and cell-right; owner, 2026-12-09: "The capital cell could fit next to its
 * label"): where a founder's Ownership % and Capital stand under the name, each cell is on its own label's line, and no cell covers another.
 */
export function measureFounderFigures() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    const found = [];
    for (const row of document.querySelectorAll(".legal-entity-founder-row")) {
        if (!shown(row)) {
            continue;
        }
        const cells = [...row.querySelectorAll(":scope > .interview-input")].filter(shown).map(cell => ({ cell, box: cell.getBoundingClientRect() }));
        for (let at = 0; at < cells.length; at++) {
            for (const other of cells.slice(at + 1)) {
                const a = cells[at].box, b = other.box;
                if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) {
                    found.push({ rule: "a founder's figures stand beside their labels, none covering another", detail: "covers: " + cells[at].cell.getAttribute("aria-label") + " / " + other.cell.getAttribute("aria-label") });
                }
            }
        }
        for (const kind of ["share", "capital"]) {
            const label = row.querySelector(":scope > .legal-entity-founder-label.legal-entity-founder-" + kind);
            const cell = row.querySelector(":scope > .interview-input.legal-entity-founder-" + kind);
            if (!label || !cell || !shown(label) || !shown(cell)) {
                continue;
            }
            const l = label.getBoundingClientRect(), c = cell.getBoundingClientRect();
            if (l.right <= c.left + 1 && Math.abs((l.top + l.bottom) / 2 - (c.top + c.bottom) / 2) > 2) {
                found.push({ rule: "a founder's figures stand beside their labels, none covering another", detail: "off its label's line: " + cell.getAttribute("aria-label") + ": " + Math.round((c.top + c.bottom) / 2 - (l.top + l.bottom) / 2) + "px off" });
            }
        }
    }
    return found;
}


/**
 * AN EXPENSE'S CELLS ON A PHONE (owner, 2026-12-09, a phone's expense card: "So many different cell sizes!!!"; Design 2 s4: a date the Date step, on a phone every
 * picker its column): where the Cost and the Frequency stand beside their labels, one under the other, they share both edges.
 */
export function measureExpenseCells() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    const found = [];
    const rule = "an expense's Cost and Frequency stand side by side, the Frequency at the Date's cell";
    for (const grid of document.querySelectorAll(".legal-entity-grid-expense")) {
        if (!shown(grid)) {
            continue;
        }
        const cost = [...grid.querySelectorAll(":scope > .legal-entity-field > input.number-cell")].find(shown);
        const picker = [...grid.querySelectorAll(":scope > .legal-entity-field > .option-picker")].find(shown);
        const date = [...grid.querySelectorAll(":scope > .legal-entity-field .date-cell")].find(shown);
        if (!cost || !picker) {
            continue;
        }
        const a = cost.getBoundingClientRect(), b = picker.getBoundingClientRect();
        if (Math.abs(a.top - b.top) > 1 || b.left < a.right) {
            found.push({ rule, detail: (cost.getAttribute("aria-label") ?? "an expense") + ": the Frequency stands " + (b.top >= a.bottom - 1 ? "under" : "over") + " the Cost" });
        } else if (date && Math.abs(date.getBoundingClientRect().left - b.left) > 1) {
            found.push({ rule, detail: (cost.getAttribute("aria-label") ?? "an expense") + ": the Frequency starts " + Math.round(b.left - date.getBoundingClientRect().left) + "px from the Date's cell" });
        }
    }
    return found;
}

/** A COST'S QTY, PRICE AND FREQUENCY SIDE BY SIDE (owner, 2026-12-13 07:34 UTC+2: "Also, Qty, Costs/Price, and Frequency next to each other"; Design 2 s11, "The cost
 *  row"): where the cost-fields container is 340px or wider, the three cells of a cost row stand on one line. */
export function measureCostRowPhone() {
    const found = [];
    for (const row of document.querySelectorAll(".floating-card-host .business-capability-cost-grid-quantity .business-capability-cost-row")) {
        const box = row.closest(".business-capability-costs");
        const cells = [...row.querySelectorAll(":scope > .business-foundation-field > input.number-cell, :scope > .business-capability-cost-frequency .option-picker")].filter(node => node.getClientRects().length);
        if (!box || cells.length < 3 || box.getBoundingClientRect().width < 340) {
            continue;
        }
        const tops = cells.map(cell => Math.round(cell.getBoundingClientRect().top));
        if (Math.max(...tops) - Math.min(...tops) > 1) {
            found.push({ rule: "a cost's Qty, Price and Frequency stand side by side", detail: "tops " + tops.join(", ") });
        }
    }
    return found;
}

/** AN ACTIVITY'S RESOURCES WHERE ITS TEAM STANDS (owner, 2026-12-13 08:17 UTC+2: "These cells coule get the same size like the above"; Design 2 s4, round 14 row): each
 *  Resource's list starts and ends where the Team's lists do. */
export function measureResourceRowsAsTeam() {
    const found = [];
    for (const card of document.querySelectorAll(".floating-card-host .floating-card-item")) {
        const team = [...card.querySelectorAll(".business-capability-performer:not(.business-capability-resource-row) > .option-picker")].find(node => node.getClientRects().length);
        if (!team) {
            continue;
        }
        const t = team.getBoundingClientRect();
        for (const list of card.querySelectorAll(".business-capability-resource-row > .option-picker")) {
            if (!list.getClientRects().length) {
                continue;
            }
            const r = list.getBoundingClientRect();
            if (Math.abs(r.left - t.left) > 1 || Math.abs(r.right - t.right) > 1) {
                found.push({ rule: "an Activity's Resources lists stand where its Team's lists stand", detail: "left " + Math.round(r.left - t.left) + "px, right " + Math.round(r.right - t.right) + "px" });
            }
        }
    }
    return found;
}


/**
 * A DROPDOWN'S ARROW 12PX FROM ITS EDGE (owner, 2026-12-09: "on the drop down cells, check their arrows, how far are they from their edge. Is it 12 px?"; the
 * app's one margin, Design 2 s3): every chevron a picker or a select draws ends 12px in from the box's outer edge, its border included (global.css,
 * --select-chevron-inset).
 */
export function measurePickerChevrons() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    const found = [];
    const seen = new Set();
    for (const box of document.querySelectorAll(".option-picker-trigger, select")) {
        if (!shown(box)) {
            continue;
        }
        const style = getComputedStyle(box);
        if (!/url\(/.test(style.backgroundImage)) {
            continue;
        }
        const x = style.backgroundPositionX.split(",")[0].trim();
        const inset = /^calc\(100% - ([\d.]+)px\)$/.exec(x)?.[1] ?? /^right ([\d.]+)px$/.exec(x)?.[1] ?? (x === "100%" || x === "right" ? "0" : null);
        if (inset === null) {
            continue;
        }
        const offset = parseFloat(inset) + (style.backgroundOrigin === "border-box" ? 0 : parseFloat(style.borderRightWidth) || 0) + (style.backgroundOrigin === "content-box" ? parseFloat(style.paddingRight) || 0 : 0);
        const name = box.getAttribute("aria-label") ?? box.className;
        if (Math.abs(offset - 12) > 0.5 && !seen.has(name)) {
            seen.add(name);
            found.push({ rule: "a dropdown's arrow stands 12px in from its edge", detail: name.slice(0, 60) + ": " + offset + "px" });
        }
    }
    return found;
}


/**
 * EVERY CARD IN ITS FRAME (owner, 2026-12-07 09:45 UTC+2: "Should not all the cards, automatically (as part of the design/modular system) have specific
 * (12px, etc) margins?"; Design 2 s3, "The card frame"; library contract "Card frame", src/library/assets/cardFrame.ts): on the top layer, every card title
 * (`data-part="card-title"`: CardHead, CardTitleRow) stands in a CardFrame (`data-card-frame`), and the frame holds it to one geometry:
 *   - its room: nothing the card shows (words, cells, buttons, symbols) stands in the frame's 12px (--card-padding) at its left or its right;
 *   - its x: the card's own x stands on its title's line, its right edge 12px in from the frame's right edge;
 *   - its title band: the title's band runs from the frame's left edge to its right edge.
 * A card inside another card is measured as its own frame; a row's own x is row-x-column's.
 */
export function measureCardFrame(root) {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0 && node.getBoundingClientRect().width > 0; };
    // (`root`: a place that is not a layer, as the Calendar's chosen day, measured by its own act.)
    const layer = typeof root === "string" ? document.querySelector(root) : [...document.querySelectorAll(".section-tile-dialog, .floating-card-item")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    if (!layer || document.documentElement.hasAttribute("data-roadmap-sideways")) {
        return [];
    }
    const transparent = colour => colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    const name = node => node.tagName.toLowerCase() + "." + [...node.classList].slice(0, 2).join(".");
    const words = node => (node.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
    const ROOM = parseFloat(getComputedStyle(layer).getPropertyValue("--card-padding")) || 12;
    const found = [];
    const seen = new Set();
    for (const title of [...layer.querySelectorAll('[data-part~="card-title"]')].filter(shown)) {
        const card = title.closest("[data-card-frame]");
        if (!card || !layer.contains(card)) {
            found.push({ rule: "every card is drawn in CardFrame", detail: name(title) + " \"" + words(title) + "\"" });
            continue;
        }
        if (seen.has(card)) {
            continue;
        }
        seen.add(card);
        // (A frame drawn with no edge -- a lone founder's card, the Founders dialog's whole content, "no frame around them" -- is the layer's body: its room is
        // the layer's, measured from the layer's edge.)
        const own_ = getComputedStyle(card);
        const drawn = ["Top", "Right", "Bottom", "Left"].some(side => parseFloat(own_["border" + side + "Width"]) > 0 && !transparent(own_["border" + side + "Color"])) || own_.boxShadow !== "none";
        const edge = drawn ? card : layer;
        const style = getComputedStyle(edge);
        const box = edge.getBoundingClientRect();
        const left = box.left + parseFloat(style.borderLeftWidth);
        const right = box.right - parseFloat(style.borderRightWidth);
        const own = node => node.closest("[data-card-frame]") === card;
        const label = "\"" + words(title) + "\"";
        // (The room: every word, cell, button and symbol of this card, not of a card inside it, 12px clear of the frame's sides.)
        let worst = null;
        const note = (node, rect, what) => {
            const off = Math.min(rect.left - left, right - rect.right);
            if (off < ROOM - 1 && (!worst || off < worst.off)) {
                worst = { off: Math.round(off), what };
            }
        };
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            const host = text.parentElement;
            if (!host || !text.textContent.trim() || !own(host) || !shown(host) || host.closest("button, select, input, textarea, svg, .sr-only, [aria-hidden=true]")) {
                continue;
            }
            const range = document.createRange();
            range.selectNodeContents(text);
            for (const rect of range.getClientRects()) {
                if (rect.width > 0) {
                    note(host, rect, "\"" + text.textContent.trim().slice(0, 20) + "\"");
                }
            }
        }
        // (A button drawn as a symbol is its symbol: its press area may reach into the room unseen, as a fold arrow's does.)
        for (const node of card.querySelectorAll("button, select, input:not([type=hidden]), textarea, svg, img")) {
            if (!own(node) || !shown(node) || node.matches("button") && node.querySelector("svg") || node.parentElement?.closest("svg")) {
                continue;
            }
            note(node, node.getBoundingClientRect(), name(node) + (node.getAttribute("aria-label") ? " " + node.getAttribute("aria-label") : ""));
        }
        if (worst) {
            found.push({ rule: "a card's content stands 12px inside its frame", detail: label + ": " + worst.what + " " + worst.off + "px from the frame's side" });
        }
        // (Its x: the remove in its title part, on the title's line, 12px from the frame's right.)
        const x = [...title.querySelectorAll(".strategy-box-remove")].find(node => shown(node) && own(node));
        if (x) {
            const r = x.getBoundingClientRect();
            const t = title.getBoundingClientRect();
            const gap = Math.round(right - r.right);
            if (Math.abs(gap - ROOM) > 1) {
                found.push({ rule: "a card's x stands at its top right, 12px in", detail: label + ": x " + gap + "px from the frame's right" });
            }
            if (r.top < t.top - 1 || r.bottom > t.bottom + 1) {
                found.push({ rule: "a card's x stands at its top right, 12px in", detail: label + ": x off its title's line" });
            }
        }
        // (Its title band: the title part, or the head it stands in inside the frame, painted from side to side.)
        let band = null;
        for (let node = title; node && node !== card; node = node.parentElement) {
            if (!transparent(getComputedStyle(node).backgroundColor)) {
                band = node;
                break;
            }
        }
        if (band) {
            const b = band.getBoundingClientRect();
            const short = Math.round(Math.max(b.left - left, right - b.right));
            if (short > 1) {
                found.push({ rule: "a card's title band runs from side to side", detail: label + ": " + name(band) + " " + short + "px short of the frame's side" });
            }
        }
    }
    return found;
}

/** A DIALOG'S TILE TITLES ARE ONE SIZE: THE ITEM STEP, OR THE SMALL STEP ALL TOGETHER WHERE ONE DOES NOT FIT, AND THE SMALL STEP ON A PHONE (owner, 2026-12-15:
 *  "DIGITAL INFRASTRUCTUR / E" at a laptop; "I prefer the smaller text, use that one on mobiles, for the in dialogue card tiles"; Design 2 s8, "Tile anatomy"): in the
 *  topmost dialog, the words of every tile title as drawn (over a symbol, in their own span) stand at --font-small on a phone, else at --font-item, or at
 *  --font-small on every tile where TileTitle found one that does not fit (data-title-small). */
export function measureDialogTileItemSize() {
    // (A type table step as drawn here (Design 2 s4): the token's size in px at this screen; measures run alone in the page, so each holds its own.)
    const stepSize = token => { const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-size:var(" + token + ")"; document.body.append(probe); const size = parseFloat(getComputedStyle(probe).fontSize); probe.remove(); return size; };
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!dialog) {
        return [];
    }
    const phone = matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
    const small = stepSize("--font-small");
    const item = stepSize("--font-body");
    const tiles = [...dialog.querySelectorAll(phone ? ".section-tile" : ".section-tile:not(.card-tile)")].filter(tile => tile.closest(".section-tile-dialog") === dialog);
    const anySmall = tiles.some(tile => tile.hasAttribute("data-title-small"));
    const want = phone || anySmall ? small : item;
    const out = [];
    for (const tile of tiles) {
        const title = tile.querySelector(":scope > .section-tile-title");
        if (!title || !title.getClientRects().length || !title.textContent.trim()) continue;
        const words = title.querySelector(":scope > :is(.section-tile-title-named, .section-tile-title-lines)") ?? title;
        const size = parseFloat(getComputedStyle(words).fontSize);
        if (Math.abs(size - want) > 0.1) {
            out.push({ rule: "a dialog's tile titles are the body step, the small step together where one does not fit, the small step on a phone", detail: (tile.getAttribute("aria-label") ?? "").split(",")[0].slice(0, 28) + ": " + size + "px, wanted " + want + "px" + (phone ? " (a phone)" : anySmall ? " (one title does not fit)" : "") });
        }
    }
    return out;
}

/** A VIEW'S CHOICE ON A TITLE BAND IS THE SMALL STEP AND THE TITLE KEEPS ONE ROW (owner, 2026-12-11: "Fix their sizes so the card titles to fit in a single row";
 *  "Whenever I request a text size, the new one should be from the list!"; Design 2 s8, "The dialog header"). */
export function measureViewChoiceTitleOneRow() {
    // (A type table step as drawn here (Design 2 s4): the token's size in px at this screen; measures run alone in the page, so each holds its own.)
    const stepSize = token => { const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-size:var(" + token + ")"; document.body.append(probe); const size = parseFloat(getComputedStyle(probe).fontSize); probe.remove(); return size; };
    const dialog = [...document.querySelectorAll(".section-tile-dialog")].filter(node => node.getClientRects().length && !node.closest("[hidden]")).pop();
    if (!dialog) {
        return [];
    }
    const small = stepSize("--font-small");
    const out = [];
    const rule = "a view's choice on a title band is the small step, the title on one row";
    for (const choice of dialog.querySelectorAll(".business-engagement-section-head > .capability-overview-views")) {
        if (!choice.getClientRects().length) continue;
        const head = choice.parentElement;
        const label = choice.querySelector(".radio-choice-option");
        const name = [...choice.querySelectorAll("label")].map(node => (node.textContent ?? "").trim()).join(" / ").slice(0, 30);
        if (label && Math.abs(parseFloat(getComputedStyle(label).fontSize) - small) > 0.1) {
            out.push({ rule, where: name, detail: "the choice at " + getComputedStyle(label).fontSize + ", the small step " + small + "px" });
        }
        const words = head.querySelector(".field-group-title, .dialog-heading-title");
        if (words) {
            // (Rows of the title's own words only: the "i" beside them is a box of its own, its top not a row.)
            const walker = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
            const tops = [];
            for (let text = walker.nextNode(); text; text = walker.nextNode()) {
                if (!text.textContent.trim() || text.parentElement.closest("button, .info-note-trigger, [aria-hidden=true]")) continue;
                const range = document.createRange();
                range.selectNodeContents(text);
                tops.push(...[...range.getClientRects()].filter(rect => rect.width > 1).map(rect => rect.top));
            }
            const lineHeight = parseFloat(getComputedStyle(words).lineHeight) || parseFloat(getComputedStyle(words).fontSize) * 1.2;
            const rows = tops.sort((a, b) => a - b).filter((top, index, all) => index === 0 || top - all[index - 1] > lineHeight / 2).length;
            if (rows > 1) {
                out.push({ rule, where: name, detail: "the title \"" + (words.textContent ?? "").trim().slice(0, 30) + "\" takes " + rows + " rows" });
            }
        }
    }
    return out;
}

/** THE TYPOGRAPHY TILE'S TYPEFACE NAMES AT THE DIALOG TITLE'S STEP (owner, 2026-12-11: "These texts should have larger text size", from the list; Design 2 s13). */
export function measureTypefaceNames() {
    // (A type table step as drawn here (Design 2 s4): the token's size in px at this screen; measures run alone in the page, so each holds its own.)
    const stepSize = token => { const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-size:var(" + token + ")"; document.body.append(probe); const size = parseFloat(getComputedStyle(probe).fontSize); probe.remove(); return size; };
    const h3 = stepSize("--font-h3");
    const out = [];
    for (const name of document.querySelectorAll(".section-tile .brand-specimens > [data-card]")) {
        if (!name.getClientRects().length) continue;
        const size = parseFloat(getComputedStyle(name).fontSize);
        if (Math.abs(size - h3) > 0.1) {
            out.push({ rule: "the Typography tile's typeface names are the dialog title's step", detail: (name.textContent ?? "").trim() + ": " + size + "px, the step " + h3 + "px" });
        }
    }
    return out;
}

/**
 * EVERY TITLE'S BACK ARROW 12px BEFORE ITS TITLE (owner, 2026-12-11: "Did you check the back arrows in the title's card's? Did you include the Theme card
 * too?"): from the arrow as drawn (.back-arrow, not the button round it) to the first word or name cell after it on its row, in every dialog, floated card
 * and Strategy Theme head; Design 2 s8, "The dialog header".
 */
export function measureBackArrowBeforeTitle() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const rule = "a title's Back arrow stands 12px before the title";
    const out = [];
    for (const back of document.querySelectorAll(".dialog-title-back")) {
        if (!shown(back) || !back.parentElement) continue;
        const glyph = back.querySelector(".back-arrow") ?? back;
        const arrow = glyph.getBoundingClientRect();
        if (arrow.width < 1) continue;
        const row = back.parentElement;
        let first = null;
        const consider = (left, box) => {
            if (box.bottom < arrow.top || box.top > arrow.bottom || left < arrow.right - 0.5) return;
            if (first === null || left < first) first = left;
        };
        const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            if (!text.textContent.trim() || back.contains(text) || !shown(text.parentElement)) continue;
            const range = document.createRange();
            range.selectNodeContents(text);
            for (const box of range.getClientRects()) {
                if (box.width >= 1) consider(box.left, box);
            }
        }
        for (const cell of row.querySelectorAll("input:not([type=checkbox]):not([type=radio]), textarea")) {
            if (!shown(cell) || !cell.value) continue;
            const box = cell.getBoundingClientRect();
            const style = getComputedStyle(cell);
            consider(box.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft), box);
        }
        if (first === null) continue;
        const gap = first - arrow.right;
        if (Math.abs(gap - 12) > 1) {
            out.push({ rule, where: (row.textContent || "").trim().slice(0, 24) || row.className, detail: "the arrow stands " + gap.toFixed(1) + "px before the title, not 12px" });
        }
    }
    return out;
}

/**
 * CELLS PAIRED IN ONE STEP (owner, 2026-12-11: "Make the cells equal size", the Visitors card's Estimated and Visitors / Month, a founder's Salary and
 * Frequency): the cells that name one pair (data-step-shared) in one card are one width; Design 2 s4, "Cells paired in one step".
 */
export function measurePairedCellsOneWidth() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const rule = "cells paired in one step are one width";
    const out = [];
    const groups = new Map();
    for (const cell of document.querySelectorAll("[data-step-shared]")) {
        if (!shown(cell)) continue;
        const card = cell.closest(".business-foundation-card, .floating-card-body, .legal-entity-card, .column-tile-content") ?? document.body;
        const key = cell.getAttribute("data-step-shared");
        if (!groups.has(card)) groups.set(card, new Map());
        const inCard = groups.get(card);
        if (!inCard.has(key)) inCard.set(key, []);
        inCard.get(key).push(cell);
    }
    for (const inCard of groups.values()) {
        for (const [key, cells] of inCard) {
            const widths = cells.map(cell => cell.getBoundingClientRect().width);
            if (cells.length > 1 && Math.max(...widths) - Math.min(...widths) > 0.5) {
                out.push({ rule, where: key, detail: "widths " + widths.map(width => width.toFixed(1)).join(" / ") });
            }
        }
    }
    return out;
}

/**
 * A PROFILE'S AGE BAND ON ITS BOX'S ROW (owner, 2026-12-11, the Persona's "How old is she?" with its 25–39 under it: "Why 2 lines?"): the band stands beside
 * the age box as its unit, its words on the box's middle; Design 2 s4, "Square".
 */
export function measureAgeBandOneRow() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const rule = "an age band stands beside its box, on its row";
    const out = [];
    for (const band of document.querySelectorAll(".business-profile-age-band")) {
        const box = band.parentElement?.querySelector(":scope > .business-profile-age");
        if (!shown(band) || !shown(box)) continue;
        const a = band.getBoundingClientRect();
        const b = box.getBoundingClientRect();
        const middle = (a.top + a.bottom) / 2;
        if (middle < b.top || middle > b.bottom || a.left < b.right) {
            out.push({ rule, where: band.textContent.trim(), detail: "the band at " + Math.round(a.left) + "," + Math.round(a.top) + ", the box " + Math.round(b.left) + "-" + Math.round(b.right) + "," + Math.round(b.top) + "-" + Math.round(b.bottom) });
        }
    }
    return out;
}

/**
 * EVERY FLOATED CARD KEEPS ITS x COLUMN'S ROOM (owner, 2026-12-11: "Even if the Sales Forecast floated cards have not x (delet) button, they still should have
 * the gap, that the other floated cards have"): a floated card's cells end where its x column begins, 12px + 32px + 12px from its right side, with an x or
 * without one (a card the answers made); Design 2 s6, item 6, "on a card with no x, 56px". A table runs on to the card's padding (Design 2 s4, "A table card with no x").
 */
export function measureFloatedXRoom() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const rule = "a floated card's cells end where its x column begins, x or no x";
    const out = [];
    for (const card of document.querySelectorAll(".floating-card-body .column-tile-content > .business-foundation-card")) {
        if (!shown(card)) continue;
        const style = getComputedStyle(card);
        const end = card.getBoundingClientRect().right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight) - 44;
        for (const cell of card.querySelectorAll("input.interview-input:not([type=checkbox]):not([type=radio]), textarea.interview-input, .option-picker")) {
            if (!shown(cell) || cell.closest("table, .info-note-panel, .option-picker-list")) continue;
            const right = cell.getBoundingClientRect().right;
            if (right > end + 1) {
                out.push({ rule, where: (card.querySelector(".strategy-box-head")?.textContent ?? "").trim().slice(0, 24), detail: (cell.getAttribute("aria-label") ?? cell.className).slice(0, 40) + " ends " + Math.round(right - end) + "px into the x column" });
                break;
            }
        }
    }
    return out;
}

/**
 * A STATUS PILL'S TICK AT ITS END (owner, 2026-12-11: "Place the tick at the end (not in front)", "Check the gaps in the Total Ownership cell"): the met tick
 * stands last, 12px after the "i", 12px from the pill's inner right side, and the words start 12px from its inner left side; Design 2 s6, "A status pill".
 */
export function measureStatusPillTickEnd() {
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && getComputedStyle(node).display !== "none";
    const rule = "a status pill's tick stands at its end, 12px after the i and 12px from the pill's side";
    const out = [];
    for (const pill of document.querySelectorAll(".legal-entity-total-met")) {
        const tick = pill.querySelector(":scope > .legal-entity-total-tick");
        const info = pill.querySelector(".info-note-button");
        if (!shown(pill) || !shown(tick)) continue;
        const box = pill.getBoundingClientRect();
        const style = getComputedStyle(pill);
        const inner = { left: box.left + parseFloat(style.borderLeftWidth), right: box.right - parseFloat(style.borderRightWidth) };
        const t = tick.getBoundingClientRect();
        const problems = [];
        if (pill.lastElementChild !== tick && [...pill.children].indexOf(tick) < [...pill.children].findIndex(child => child.contains(info))) problems.push("the tick stands before the words");
        if (info && shown(info) && Math.abs(t.left - info.getBoundingClientRect().right - 12) > 1) problems.push("the tick " + (t.left - info.getBoundingClientRect().right).toFixed(1) + "px after the i");
        // (A pill drawn without its line (a phone's, no frames: Design 2 s6) has no side room to measure.)
        const framed = parseFloat(style.paddingLeft) > 0 && !/rgba\([^)]*,\s*0\)|transparent/.test(style.borderLeftColor);
        if (framed && Math.abs(inner.right - t.right - 12) > 1) problems.push("the tick " + (inner.right - t.right).toFixed(1) + "px from the pill's side");
        const range = document.createRange();
        const text = [...pill.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
        if (text && framed) {
            range.selectNodeContents(text);
            const words = range.getBoundingClientRect();
            if (Math.abs(words.left - inner.left - 12) > 1) problems.push("the words " + (words.left - inner.left).toFixed(1) + "px from the pill's side");
        }
        if (problems.length) out.push({ rule, where: (pill.textContent ?? "").trim().slice(0, 24), detail: problems.join("; ") });
    }
    return out;
}

/**
 * A TITLE BAND COVERS THE TITLE, NOT A NAME (owner, 2026-12-11: "we should set a common rule for the cards that have titles and names, how their colour bands
 * would be. Cover them both or only the title?"; Design 2 s8, "A title band covers the title, not a name"): a Theme's, a Goal's, an Objective's and a Metric's
 * band ends 12px under its title row, the kind's words on the band's middle, and the name cell -- the first field -- stands 12px under the band, as a
 * Segment's name under its dialog's title.
 */
export function measureTitleBandTitleOnly() {
    const shown = node => node && node.getClientRects().length > 0 && node.getBoundingClientRect().height > 0 && getComputedStyle(node).visibility !== "hidden";
    const rule = "a title band covers the title row, the name cell 12px under it";
    const out = [];
    for (const head of document.querySelectorAll(":is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box, .strategy-theme-fields) > .strategy-box-head:not([data-top-title])")) {
        const name = head.querySelector(":scope > .strategy-numbered-name");
        const kind = head.querySelector(":scope > .strategy-head-kind");
        if (!shown(head) || !shown(name) || !shown(kind)) continue;
        const band = getComputedStyle(head, "::before");
        if (band.content === "none" || /rgba\(0, 0, 0, 0\)|transparent/.test(band.backgroundColor)) continue;
        const box = head.getBoundingClientRect();
        const top = box.top + parseFloat(band.top), bottom = top + parseFloat(band.height);
        const words = (kind.textContent ?? "").trim().slice(0, 16);
        const row = kind.getBoundingClientRect();
        const gap = name.getBoundingClientRect().top - bottom;
        if (gap < 11 || gap > 13) {
            out.push({ rule, detail: words + ": the name cell " + Math.round(gap) + "px under the band (12)" });
        }
        if (Math.abs((row.top - top) - (bottom - row.bottom)) > 2) {
            out.push({ rule, detail: words + ": the title row " + Math.round(row.top - top) + "px under the band's top, " + Math.round(bottom - row.bottom) + "px over its foot" });
        }
    }
    return out;
}

/**
 * A TITLE BAND HUGS ITS TITLE ROW (owner, 2026-12-12: "Does the Theme/Goal, Objective, Initiatives, Metrics title coloured bands have the same [height] as the
 * other cards?", then "They should follow the design system"; Design 2 s8, "A title band covers the title, not a name"): a nested Strategy card's band is its title
 * row's tallest part (the kind's word, the "i", the tiles symbol, the "+" and the x) with 12px over and under it, as every dialog's band is its title's row and
 * 12px. The row stood 44px round 32px buttons, so these bands were 68px against the dialogs' 52px.
 */
export function measureTitleBandHugsRow() {
    const shown = node => node && node.getClientRects().length > 0 && node.getBoundingClientRect().height > 0 && getComputedStyle(node).visibility !== "hidden";
    const rule = "a title band is its title row's tallest part and 12px over and under it";
    const out = [];
    for (const head of document.querySelectorAll(":is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box, .strategy-theme-fields) > .strategy-box-head:not([data-top-title])")) {
        const kind = head.querySelector(":scope > .strategy-head-kind");
        if (!shown(head) || !shown(kind)) continue;
        const band = getComputedStyle(head, "::before");
        if (band.content === "none" || /rgba\(0, 0, 0, 0\)|transparent/.test(band.backgroundColor)) continue;
        const parts = [...head.querySelectorAll(":scope > .strategy-head-kind .strategy-head-kind-name, :scope > .strategy-head-kind button, :scope > .strategy-box-tiles, :scope > .strategy-box-actions > *, :scope > button")].filter(shown);
        const tallest = Math.max(...parts.map(part => part.getBoundingClientRect().height));
        const height = parseFloat(band.height);
        const want = tallest + 24;
        if (Math.abs(height - want) > 1) {
            out.push({ rule, detail: (kind.textContent ?? "").trim().slice(0, 16) + ": band " + Math.round(height) + "px, its row's tallest part " + Math.round(tallest) + "px + 24 = " + Math.round(want) + "px" });
        }
    }
    return out;
}

/**
 * A THEME'S TITLE IS ITS DIALOG'S TITLE (owner, 2026-12-11: "can you check the gaps and the titles size"; Design 2 s8, "Title sizes"; s13, "A Strategy Theme's
 * head is its dialog's title band"): THEME at the h3 step as every dialog's title, a Goal's, an Objective's and a Metric's kind at the item step.
 */
export function measureThemeTitleDialogSize() {
    const stepSize = token => { const probe = document.createElement("span"); probe.style.cssText = "position:absolute;visibility:hidden;font-size:var(" + token + ")"; document.body.append(probe); const size = parseFloat(getComputedStyle(probe).fontSize); probe.remove(); return size; };
    const h3 = stepSize("--font-h3"), item = stepSize("--font-item");
    const rule = "a Theme's title is the dialog title's step, a nested card's kind the item step";
    const out = [];
    for (const kind of document.querySelectorAll(".strategy-box-head > .strategy-head-kind")) {
        if (!kind.getClientRects().length || kind.closest("[data-top-title]")) continue;
        const theme = !!kind.closest(".strategy-theme-head");
        const want = theme ? h3 : item;
        const size = parseFloat(getComputedStyle(kind).fontSize);
        if (Math.abs(size - want) > 0.1) {
            out.push({ rule, detail: (kind.textContent ?? "").trim().slice(0, 16) + ": " + size + "px, the step " + want + "px" });
        }
    }
    return out;
}

/** EVERY PAYMENT PLAN DRAWN AS THE PAYMENT PLAN (owner, 2026-12-11, a funding source's schedule beside a cost's Payment Plan: "Why are they different?"; Design 2 s11,
 *  "The payment plan"): the plan's type (the Instalments' number and the dropdown) stands on its label's row, as a cost's Payment Plan does (an upright
 *  phone, where the plan's own phone rule stacks it, aside); and every figure cell of the plan (the number, each percent) is the square of the sizes -- 2px
 *  in at its start (09-segment-frame-and-dialogs.css, "A percent is a square") --, so its figure has the Payment Plan's room and is never cut. */
export function measurePlanSameAsPaymentPlan() {
    const out = [];
    const rule = "every payment plan is drawn as the Payment Plan: its type on its label's row, its figures whole";
    const shown = node => node && node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    const box = node => node.getBoundingClientRect();
    const phoneUpright = matchMedia("(max-width: 600px) and (orientation: portrait)").matches;
    for (const type of document.querySelectorAll(".business-capability-plan-type")) {
        if (!shown(type)) {
            continue;
        }
        const field = type.closest(".business-foundation-field, .card-body-field");
        const label = field && [...field.children].find(child => !child.contains(type) && shown(child));
        const name = (type.querySelector("[aria-label]")?.getAttribute("aria-label")) ?? "a payment plan";
        if (label && !phoneUpright) {
            const middle = box(label).top + box(label).height / 2;
            if (middle < box(type).top || middle > box(type).bottom) {
                out.push({ rule, detail: name + ": the type stands " + Math.round(box(type).top - box(label).bottom) + "px under its label's row" });
            }
        }
        const plan = type.closest(".financial-funding-card, .business-capability-slot, .floating-card-body") ?? document;
        const first = [...plan.querySelectorAll(".business-capability-plan-row")].find(row => shown(row) && box(row).top >= box(type).bottom - 1);
        if (first && !phoneUpright && Math.abs(box(first).top - box(type).bottom - 12) > 1) {
            out.push({ rule, detail: name + ": the first row stands " + Math.round(box(first).top - box(type).bottom) + "px under the type, the Payment Plan's 12px" });
        }
        for (const input of [...plan.querySelectorAll(".business-capability-plan-count, .business-capability-plan-percent-cell > .interview-input")].filter(shown)) {
            const start = parseFloat(getComputedStyle(input).paddingLeft);
            if (Math.abs(start - 2) > 0.5) {
                out.push({ rule, detail: name + ": a figure cell starts " + start + "px in, the Payment Plan's 2px" });
                break;
            }
        }
    }
    return out.slice(0, 3);
}

/**
 * A LINE TAKES ITS CARD'S HUE (owner, 2026-12-11: "What is the colour of this vertical dividing line? Have you assign also colours (to related card's colour
 * tint) to the lines?"; Design 5 s6, Design 2 s8 "Divider lines"): a Segment chapter's middle line is `--band-divider` in the chapter's own hue, as every line
 * between two bands; it took the root's default blue (220) where the chapter is brown (14).
 */
export function measureDividerCardHue() {
    const rule = "a dividing line takes its card's hue";
    const hueOf = colour => {
        const probe = document.createElement("span"); probe.style.color = colour; document.body.append(probe);
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1; const ctx = canvas.getContext("2d"); ctx.fillStyle = getComputedStyle(probe).color; ctx.fillRect(0, 0, 1, 1); probe.remove();
        const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map(v => v / 255);
        const max = Math.max(r, g, b), min = Math.min(r, g, b); if (max - min < 0.02) return null;
        const d = max - min; let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return (h * 60 + 360) % 360;
    };
    const out = [];
    for (const groups of document.querySelectorAll(".segment-chapter-groups")) {
        if (!groups.getClientRects().length) continue;
        const want = parseFloat(getComputedStyle(groups).getPropertyValue("--strategy-theme-hue"));
        const line = getComputedStyle(groups, "::before");
        if (line.content === "none" || !Number.isFinite(want)) continue;
        const hue = hueOf(line.backgroundColor);
        if (hue === null) continue;
        const off = Math.min(Math.abs(hue - want), 360 - Math.abs(hue - want));
        if (off > 25) {
            out.push({ rule, detail: "the Segment chapter's middle line at hue " + Math.round(hue) + ", the chapter's " + want });
        }
    }
    return out;
}

/**
 * A PAGE'S TITLE IS ITS NAME ALONE (owner, 2026-12-11: "Remove the · Feb 2025 – Jan 2028"; Questions 20 s1): no period after a page title, its words or a
 * drawn suffix.
 */
export function measurePageTitleNoPeriod() {
    const rule = "a page's title is its name, no period after it";
    const out = [];
    for (const title of document.querySelectorAll(".interview-header-page-title")) {
        if (!title.getClientRects().length) continue;
        const after = getComputedStyle(title, "::after").content;
        const words = (title.textContent ?? "") + (after && after !== "none" && after !== "normal" ? after.replace(/^"|"$/g, "") : "");
        if (/·\s*[A-Z][a-z]{2} \d{4}|\d{2}\/\d{2}\s*[-–]\s*\d{2}\/\d{2}|MM\/YY/.test(words)) {
            out.push({ rule, detail: words.trim().slice(0, 60) });
        }
    }
    return out;
}

/**
 * A FREE-TEXT BOX STARTS AT TWO LINES AND GROWS WITH ITS WORDS (owner, 2026-12-11: "The default space of the free text inputs?", "Check the document, how many
 * free text input are there."; Design 2 s4 "Text boxes", Design 7 TXT.ARE.001.001): a box is as tall as its words, two lines at the least -- an image's
 * description five (Brand Inventory) --, never taller. A one-line box (a name, a list's line) is its own kind and is not read here.
 */
export function measureFreeTextHeight() {
    const rule = "a free-text box starts at two lines and grows with its words";
    const out = [];
    for (const box of document.querySelectorAll("textarea")) {
        if (!box.getClientRects().length || box.rows === 1 || box.closest(".notepad, .numbered-list, [data-part~='name']")) continue;
        const style = getComputedStyle(box);
        if (style.visibility === "hidden" || style.display === "none") continue;
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
        const pad = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
        const edge = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
        const least = box.matches(".brand-image-note") ? 5 : 2;
        // (Its words' own height: the box at no floor, read and given back.)
        const saved = [box.style.height, box.style.minHeight, box.rows];
        box.style.minHeight = "0px"; box.rows = 1; box.style.height = "0px";
        const words = box.scrollHeight;
        box.style.height = saved[0]; box.style.minHeight = saved[1]; box.rows = saved[2];
        const want = Math.max(words, least * line + pad) + (style.boxSizing === "border-box" ? edge : 0);
        const drawn = style.boxSizing === "border-box" ? box.offsetHeight : box.clientHeight;
        if (drawn > want + 3) {
            const label = box.getAttribute("aria-label") ?? box.className.toString().slice(0, 40);
            out.push({ rule, detail: label.slice(0, 50) + ": " + Math.round(drawn) + "px, its words and " + least + " lines " + Math.round(want) + "px" });
        }
    }
    return out;
}

export function measureHyphenWordsWhole() {
    // (A folded list's wrapping line never breaks a hyphenated word at its hyphen: owner, 2026-12-12, "Market / Pop-" + "up" in a Relationship's Journey.)
    const rule = "a folded list's line keeps a hyphenated word whole";
    const out = [];
    for (const line of document.querySelectorAll(".business-capability-card-link.fold-list-line-wrap")) {
        if (!line.getClientRects().length) continue;
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const text = node.data;
            for (const match of text.matchAll(/\p{L}-\u2060?(?=\p{L})/gu)) {
                const at = (from, to) => { const range = document.createRange(); range.setStart(node, from); range.setEnd(node, to); return range.getClientRects()[0]; };
                const before = at(match.index, match.index + 1);
                const after = at(match.index + match[0].length, match.index + match[0].length + 1);
                if (before && after && after.top > before.top + before.height / 2) out.push({ rule, detail: "\"" + text.trim().slice(0, 60) + "\" breaks at its hyphen" });
            }
        }
    }
    return out;
}

export function measureApproachWordsWhole() {
    // (A Relationship's Approach box is at least its longest word wide, so no word breaks inside itself: owner, 2026-12-11, "participant s".)
    const rule = "a Relationship's Approach box holds its longest word whole";
    const out = [];
    const pen = document.createElement("canvas").getContext("2d");
    for (const box of document.querySelectorAll(".business-relationship-stage-row > textarea")) {
        if (!box.getClientRects().length) continue;
        const style = getComputedStyle(box);
        pen.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        const words = (box.value || "").split(/[\s\-–—/]+/).filter(Boolean);
        const longest = words.reduce((best, word) => { const w = pen.measureText(word).width; return w > best.w ? { word, w } : best; }, { word: "", w: 0 });
        if (longest.w > room + 0.5) out.push({ rule, detail: (box.getAttribute("aria-label") ?? "Approach").slice(0, 60) + ": \"" + longest.word + "\" " + Math.round(longest.w) + "px in " + Math.round(room) + "px" });
    }
    return out;
}

/**
 * LABELS ON ONE ROW (Design 2 s5, "Labels and cells", the row "A measured label column"; owner, 2026-12-10: "The labels should fit in a single row", "on funding
 * cards I want all the labels to fit in a single row"): a card whose label column is measured to its widest label (OneLabelColumn sets `--card-own-label-col`
 * on it: a Revenue Stream, a funding source, a Competitor) holds each side label on one line. A label set above its list (`data-label-over`) is not a side
 * label.
 */
export function measureOwnLabelColumnOneLine() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.closest("[hidden]");
    for (const card of document.querySelectorAll(".business-foundation-card")) {
        if (!shown(card) || !card.style.getPropertyValue("--card-own-label-col")) continue;
        for (const label of card.querySelectorAll("[data-part=label]")) {
            const field = label.closest(".business-foundation-field, .business-field-inline, .business-field-side");
            if (!shown(label) || !field || field.hasAttribute("data-label-over") || field.querySelector("textarea")) continue;
            const words = label.getBoundingClientRect();
            const cell = [...field.querySelectorAll(".date-cell, .option-picker, input:not([type=checkbox]), .business-capability-static-value")].find(node => {
                if (!shown(node)) return false;
                const box = node.getBoundingClientRect();
                return box.left >= words.right - 1 && box.top < words.bottom - 1 && box.bottom > words.top + 1;
            });
            if (!cell) continue;
            const range = document.createRange();
            range.selectNodeContents(label);
            const tops = new Set([...range.getClientRects()].filter(box => box.width > 0.5).map(box => Math.round(box.top + box.height / 2)));
            const lines = [...tops].sort((a, b) => a - b).filter((top, at, all) => at === 0 || top - all[at - 1] > 4).length;
            if (lines > 1) out.push({ rule: "a measured label column holds each label on one line", detail: "\"" + (label.textContent ?? "").trim().slice(0, 32) + "\" on " + lines + " lines" });
        }
    }
    return out;
}

/**
 * AN UNTICKED FIELD SHOWS NO CELL (Design 2 s5, "Labels and cells", the row "A tick and its words as the label"; Design 7, the Tick cell: "unticked, no cell";
 * s11, "End date is optional": "the date field shows once ticked"): an optional field (`OptionalField`) or a tick cell (`TickCell`) whose tick is off draws
 * its tick and words only.
 */
export function measureUntickedNoCell() {
    const out = [];
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden" && !node.closest("[hidden]");
    const off = box => box && !box.checked;
    for (const field of document.querySelectorAll(".optional-field")) {
        if (!shown(field) || !off(field.querySelector(":scope > .optional-field-head input[type=checkbox]"))) continue;
        if (shown(field.querySelector(":scope > .optional-field-body"))) out.push({ rule: "an unticked field shows no cell", detail: "\"" + (field.querySelector(":scope > .optional-field-head")?.textContent ?? "").trim().slice(0, 32) + "\"" });
    }
    for (const field of document.querySelectorAll(".tick-cell")) {
        if (!shown(field) || !off(field.querySelector(":scope > .tick-cell-label input[type=checkbox]"))) continue;
        if ([...field.children].some(child => !child.matches(".tick-cell-label") && shown(child))) out.push({ rule: "an unticked field shows no cell", detail: "\"" + (field.textContent ?? "").trim().slice(0, 32) + "\"" });
    }
    return out;
}

/**
 * A FIELD'S LAYOUT IN A FLOATED CARD (Design 2 s4, "Column", "A chosen option shows whole"; owner, 2026-12-12, a supplier's Group: "same fields should have the
 * same layout"): each side-label row shown, by its label, and whether it stands beside its label or under it. The act compares every card of a kind.
 */
export function measureSideRowLayouts() {
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    return [...document.querySelectorAll(".floating-card-host .business-field-side")].filter(shown).map(row => ({
        label: (row.querySelector(".field-label")?.textContent ?? "").replace(/\s+/g, " ").trim(),
        under: row.hasAttribute("data-control-under") || getComputedStyle(row).gridTemplateColumns.split(" ").filter(Boolean).length < 2
    })).filter(row => row.label);
}

/**
 * A TICK ROW'S WORDS ON ITS CELL'S CENTRE LINE (Design 2 s5, "The mid-line rule": text beside a control has its first line centred on the control's centre line, a
 * second line hangs below; a tick box is centred on its words' first line; owner, 2026-12-12, a supplier's "Service charge (£)"): in a floated card, every
 * ticked row with its cell beside it has the tick's middle on the cell's, within 1px.
 */
export function measureTickRowFirstLine() {
    const out = [];
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    const middle = node => { const box = node.getBoundingClientRect(); return (box.top + box.bottom) / 2; };
    for (const row of document.querySelectorAll(".floating-card-host .optional-field-inline")) {
        const tick = row.querySelector(":scope > .optional-field-head input[type=checkbox]");
        const cell = [...row.querySelectorAll(":scope > .optional-field-body :is(input:not([type=checkbox], [type=radio]), .option-picker, .date-cell)")].find(shown);
        if (!shown(row) || !tick || !cell || !shown(tick)) continue;
        // (A head laid over its cell -- an activity's Resources on a phone, its list under its label -- has no shared line to keep.)
        if (cell.getBoundingClientRect().top >= tick.getBoundingClientRect().bottom) continue;
        const off = middle(tick) - middle(cell);
        if (Math.abs(off) > 1) {
            const label = (row.querySelector(".field-label")?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
            out.push({ rule: "a tick and its words' first line stand on their cell's centre line", detail: label + ": the tick is " + Math.round(off) + "px off the cell's middle" });
        }
    }
    return out;
}

export function measureCodeCellOneLine() {
    // (A code -- a registration, tax or VAT number -- keeps one line in its cell: owner, 2026-12-12, "keep it in a single line".)
    const rule = "a code cell keeps one line";
    const out = [];
    for (const box of document.querySelectorAll(".card-name-input.card-name-one-line")) {
        if (!box.getClientRects().length) continue;
        const style = getComputedStyle(box);
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
        const pad = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
        const edge = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
        const oneLine = Math.max(line + pad + (style.boxSizing === "border-box" ? edge : 0), parseFloat(style.minHeight) || 0);
        const drawn = style.boxSizing === "border-box" ? box.offsetHeight : box.clientHeight;
        // (A text input, never a wrapping box: its words slide inside its padding, clear of the link symbol in the box's right 44px.)
        if (box.tagName !== "INPUT" || drawn > oneLine + 2) {
            out.push({ rule, detail: (box.getAttribute("aria-label") ?? "code").slice(0, 50) + ": " + box.tagName.toLowerCase() + ", " + Math.round(drawn) + "px, one line " + Math.round(oneLine) + "px" });
        }
    }
    return out;
}

/** TRACKING FOLLOWS WEIGHT (Design 2 s6, "Tracking follows weight"; owner 2026-12-12: "Any bold text should get spacing"): every text drawn bold (weight 600 and up)
 *  stands at least --bold-tracking (0.05em) wider than at rest. Only elements holding words of their own; a glyph (×, a symbol, an arrow) is not text. */
export function measureBoldTracking() {
    const out = [];
    const shown = node => node.getClientRects().length > 0 && !node.closest("[hidden], [aria-hidden='true']") && getComputedStyle(node).visibility !== "hidden";
    const words = node => [...node.childNodes].filter(child => child.nodeType === 3).map(child => child.textContent).join("").trim();
    const seen = new Set();
    for (const node of document.body.querySelectorAll("*")) {
        // (The "i" of a help note is a symbol, not a word (Interface 9, s5), as a chip's ×.)
        if (node.closest("svg, script, style, input, textarea, select, option, .info-note-button")) continue;
        const text = words(node);
        if (!/[\p{L}\p{N}]/u.test(text)) continue;
        const style = getComputedStyle(node);
        if (parseInt(style.fontWeight, 10) < 600 || !shown(node)) continue;
        const size = parseFloat(style.fontSize);
        const tracking = style.letterSpacing === "normal" ? 0 : parseFloat(style.letterSpacing);
        if (tracking + 0.05 < 0.05 * size) {
            const key = (node.className && typeof node.className === "string" ? node.className.split(" ")[0] : node.tagName) + ":" + text.slice(0, 24);
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({ rule: "every bold text carries the bold tracking (0.05em on top of its rest)", detail: text.slice(0, 32) + " (" + node.tagName.toLowerCase() + (typeof node.className === "string" && node.className ? "." + node.className.trim().split(/\s+/).join(".") : "") + ") " + size + "px bold " + style.fontWeight + " at " + tracking + "px" });
        }
    }
    return out;
}

/** A BUTTON IN WORDS IS NOT LETTER-SPACED (owner's screenshot 2026-12-16 15:14 UTC, a channel card's expense: "£75 per trip", "Action", "#16" stood 10% apart;
 *  Design 2 s6, "Tracking follows weight"): only a button in capitals carries a button's 0.1em; a button whose words stand as typed (a value, a link, a chip, a
 *  list line) carries no tracking of its own -- at most the bold's 0.05em, bold or a link keeping it for its hover. */
export function measureButtonWordsTracking() {
    const RULE = "a button in words as typed is not letter-spaced (a button's 0.1em is for capitals only)";
    const out = [];
    const seen = new Set();
    const shown = node => node.getClientRects().length > 0 && !node.closest("[hidden], [aria-hidden='true']") && getComputedStyle(node).visibility !== "hidden";
    // (Every button; the parts in words named, as they first broke it: a tile's list line, a chip, an expense's cost line.)
    for (const node of document.body.querySelectorAll("button, .section-tile-link, .notepad-chip-open, .business-channel-resource-cost")) {
        const text = (node.innerText ?? "").trim();
        if (!/[\p{Ll}\p{N}]/u.test(text) || !shown(node)) continue;
        for (const part of [node, ...node.querySelectorAll("*")]) {
            const own = [...part.childNodes].filter(child => child.nodeType === 3).map(child => child.textContent).join("").trim();
            if (!/[\p{L}\p{N}]/u.test(own)) continue;
            const style = getComputedStyle(part);
            if (style.textTransform === "uppercase") continue;
            const size = parseFloat(style.fontSize);
            const tracking = style.letterSpacing === "normal" ? 0 : parseFloat(style.letterSpacing);
            if (tracking > 0.05 * size + 0.05) {
                const key = (typeof part.className === "string" ? part.className.split(" ")[0] : part.tagName) + ":" + own.slice(0, 24);
                if (seen.has(key)) continue;
                seen.add(key);
                out.push({ rule: RULE, detail: own.slice(0, 32) + " (" + part.tagName.toLowerCase() + (typeof part.className === "string" && part.className ? "." + part.className.trim().split(/\s+/).join(".") : "") + ") " + size + "px at " + tracking + "px" });
            }
        }
    }
    return out;
}

/** A JOURNEY STAGE STANDS AT THE CARD'S LEFT EDGE (owner's screenshot 2026-12-16 15:14 UTC; Design 2 s11, "A channel card's Journey Stage and its x"): on every
 *  channel card shown, a stage's words start where the card's section labels start ("Actions per Journey Stage"), its x in the card's x column. */
export function measureChannelStageLeft() {
    const RULE = "a channel card's journey stage starts at the card's left edge";
    const out = [];
    for (const card of document.querySelectorAll(".business-subchannel-card")) {
        if (!card.getClientRects().length) continue;
        const label = card.querySelector(".business-channel-th-actions-per-stage");
        if (!label || !label.getClientRects().length) continue;
        const left = label.getBoundingClientRect().left;
        for (const value of card.querySelectorAll(".business-channel-pick-stage .option-picker-record-value")) {
            if (!value.getClientRects().length) continue;
            const range = document.createRange();
            range.selectNodeContents(value);
            const words = range.getBoundingClientRect().left;
            if (Math.abs(words - left) > 1) out.push({ rule: RULE, detail: value.textContent.trim() + " starts " + Math.round(words - left) + "px from the card's labels" });
        }
    }
    return out;
}

/** AN EMPTY TILE'S "+" IS QUIET (owner, 2026-12-12: "The + button at the unused tiles looks still strong"; Design 2 s9, "A tile not used yet"; Design 5 s3, "An
 *  empty tile's +"): in the topmost layer (or the page), every "+" of a tile with no card in it, at rest, draws its stroke and its cross in the rule grey
 *  (--line-rule), holds 3:1 on its tile's ground (WCAG 1.4.11) and stands softer on it than a full tile's "+" on its own. */
export function measureEmptyTilePlus() {
    const RULE = "an empty tile's \"+\" is quiet: the rule grey, 3:1, softer than a full tile's";
    const parse = value => {
        const m = /rgba?\(([^)]+)\)/.exec(value);
        if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
        const c = /color\(srgb ([^)]+)\)/.exec(value);
        if (c) { const p = c[1].split(/[ /]+/).filter(Boolean).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; }
        return null;
    };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    const root = layer ?? document.querySelector("main") ?? document.body;
    const probe = document.createElement("span");
    probe.style.color = "var(--line-rule)";
    document.documentElement.append(probe);
    const grey = getComputedStyle(probe).color;
    probe.remove();
    const pluses = [...root.querySelectorAll(".section-tile-slot > .plus-box")].filter(plus => shown(plus) && !plus.matches(":hover, :focus-visible"));
    const strength = plus => {
        const ground = parse(getComputedStyle(plus.parentElement.querySelector(":scope > .section-tile")).backgroundColor);
        const ink = parse(getComputedStyle(plus).borderTopColor);
        return ground && ink ? ratio(ink, ground) : null;
    };
    const full = pluses.filter(plus => !plus.parentElement.classList.contains("section-tile-slot-empty")).map(strength).filter(Boolean);
    const found = [];
    for (const plus of pluses.filter(node => node.parentElement.classList.contains("section-tile-slot-empty"))) {
        const name = (plus.getAttribute("aria-label") ?? "a \"+\"").slice(0, 60);
        const style = getComputedStyle(plus);
        if (style.borderTopColor !== grey || getComputedStyle(plus, "::before").backgroundColor !== grey) {
            found.push({ rule: RULE, detail: name + ": " + style.borderTopColor + ", not the rule grey " + grey });
        }
        const r = strength(plus);
        if (r !== null && r + 0.005 < 3) {
            found.push({ rule: RULE, detail: name + ": " + r.toFixed(2) + ":1 on its tile, needs 3" });
        }
        if (r !== null && full.length && r >= Math.min(...full)) {
            found.push({ rule: RULE, detail: name + ": " + r.toFixed(2) + ":1, as strong as a full tile's (" + Math.min(...full).toFixed(2) + ")" });
        }
    }
    return found;
}

/** AN EMPTY TILE'S TITLE BAND FADES WITH IT (owner, 2026-12-15: "in empty cards, the title should follow the related style"; Design 2 s9, "A tile not used
 *  yet"): the band over an empty tile is drawn at half the strength of a full tile's band, so it never stands brighter than the faded tile under it. */
export function measureEmptyTileBand() {
    const RULE = "an empty tile's title band fades with the tile: half a full tile's band";
    const alphaOf = tile => {
        const layers = getComputedStyle(tile).backgroundImage.split(/linear-gradient\(/).slice(1);
        const band = layers[1] ?? "";
        const m = /\/\s*([\d.]+)\s*\)/.exec(band) ?? /rgba\([^)]*,\s*([\d.]+)\)/.exec(band);
        return m ? Number(m[1]) : null;
    };
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const layer = [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(node => shown(node) && !node.closest("[hidden]")).pop();
    const root = layer ?? document.querySelector("main") ?? document.body;
    const tiles = [...root.querySelectorAll(".section-tile-slot > .section-tile:not([data-title-alone]):not(.picture-box)")].filter(shown);
    const full = tiles.filter(tile => !tile.parentElement.classList.contains("section-tile-slot-empty")).map(alphaOf).filter(a => a !== null);
    const found = [];
    if (!full.length) return found;
    const fullAlpha = Math.max(...full);
    for (const tile of tiles.filter(node => node.parentElement.classList.contains("section-tile-slot-empty"))) {
        const a = alphaOf(tile);
        if (a !== null && a > fullAlpha * 0.5 + 0.01) {
            const name = (tile.querySelector(".section-tile-title")?.textContent ?? "a tile").trim().slice(0, 60);
            found.push({ rule: RULE, detail: name + ": its band at " + a.toFixed(2) + ", a full tile's at " + fullAlpha.toFixed(2) });
        }
    }
    return found;
}

/** A DIALOG'S TITLE IS BOLD ON A PHONE (owner, 2026-12-15, a category's Resources dialog: "RESOURCES" regular beside the other dialogs' bold titles; Design 2 s10,
 *  "The dialog header"): the one name a phone shows beside the Back arrow is drawn bold, also where it is a link back to the dialog's first view. */
export function measurePhoneDialogTitleBold() {
    const shown = node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const out = [];
    for (const line of document.querySelectorAll(".dialog-heading-line")) {
        const names = [...line.querySelectorAll(".dialog-heading-title, .dialog-heading-sub")].filter(shown);
        for (const name of names) {
            const weight = Number(getComputedStyle(name).fontWeight);
            if (weight < 600) {
                out.push({ rule: "a dialog's title is bold on a phone", detail: (name.textContent ?? "").trim().slice(0, 40) + ": weight " + weight });
            }
        }
    }
    return out;
}

/** ONE TOP BAND HEIGHT ON A PHONE (owner, 2026-12-13 08:38 UTC+2, the Identity System page beside the Mission & Vision dialog: "Why bands have different
 *  high?"; 08:34: "Check the calendar's band size and style, to fit the rest"; Design 2 s4, "A phone's title row, band and scrolling"): a page's title band, a
 *  dialog's and a floating card's, and the Notes' head are the rhythm table's title band (--rhythm-title-band, its rule included), from the header's foot. A
 *  Strategy card's head, which holds its name under the kind's row, and a head with a second row of its own keep their own height. */
export function measurePhoneTopBand() {
    const out = [];
    const rule = "every top title band on a phone is one height";
    const band = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rhythm-title-band")) || 54;
    const shown = node => node && node.getClientRects().length && getComputedStyle(node).visibility !== "hidden";
    const heads = [];
    const page = document.querySelector(".conversation-card > .interview-header");
    if (shown(page) && !document.querySelector(".section-tile-overlay, .floating-overlay")) {
        heads.push(["the page", page, page.getBoundingClientRect().top]);
    }
    for (const layer of [...document.querySelectorAll("[data-top-back]")].filter(shown)) {
        const title = [...layer.querySelectorAll("[data-top-title]")].find(shown);
        // (A Theme's head holds its name under its title row; its band is the row's, the name cell 12px under the band's foot.)
        const theme = title?.closest(".strategy-box-head.strategy-theme-head");
        const themeName = theme?.querySelector(":scope > .strategy-numbered-name");
        if (theme && themeName && shown(themeName)) {
            heads.push(["the Theme", { getBoundingClientRect: () => ({ bottom: themeName.getBoundingClientRect().top - 12 }) }, layer.getBoundingClientRect().top]);
            continue;
        }
        const head = title?.closest(".floating-card-caption, .section-tile-dialog-name, .business-engagement-section-head, .capability-overview-bar");
        if (!head || head.closest(".strategy-box-head") || !layer.contains(head)) {
            continue;
        }
        // (A head with a second row of its own under the title (Channels & Journey's view, the Strategic Period's plan line) is taller by that row.)
        const titleFoot = title.getBoundingClientRect().bottom;
        // (A title that wraps onto a second line (a long dialog name on a 360px phone) makes its band taller by that line.)
        const lines = document.createRange();
        lines.selectNodeContents(title);
        if (new Set([...lines.getClientRects()].filter(rect => rect.width > 1).map(rect => Math.round(rect.top / 8))).size > 1) {
            continue;
        }
        if ([...head.querySelectorAll("*")].some(node => shown(node) && node.getBoundingClientRect().top >= titleFoot + 2 && node.getBoundingClientRect().height > 4)) {
            continue;
        }
        heads.push([(title.textContent || "").trim().slice(0, 30) || "a layer", head, layer.getBoundingClientRect().top]);
    }
    for (const panel of [...document.querySelectorAll(".notepad-panel > .notepad-head, .org-calendar-side > .notepad-head")].filter(shown)) {
        heads.push([panel.parentElement.getAttribute("aria-label") || "a panel", panel, panel.getBoundingClientRect().top]);
    }
    for (const [name, head, top] of heads) {
        const height = head.getBoundingClientRect().bottom - top;
        if (Math.abs(height - band) > 1) {
            out.push({ rule, detail: name + "'s band is " + Math.round(height) + "px, not " + band + "px" });
        }
    }
    return out;
}

/** A THEME ON AN UPRIGHT PHONE IS FLAT (owner, 2026-12-13 07:42 UTC+2: "the in card rail, does not need to have a background fill, the coloured bands have
 *  rounded corners"; Design 2 s4, "Phone: NO frames anywhere"): an Objective's in-card rail casts no shadow, and no nested card's box or title band has a corner. */
export function measureThemePhoneFlat() {
    const out = [];
    const rule = "a Theme on a phone is flat: its in-card rail has no shadow, its bands no corners";
    const shown = node => node.getClientRects().length > 0;
    for (const nav of [...document.querySelectorAll(".strategy-theme-dialog .strategy-card-nav")].filter(shown)) {
        if (getComputedStyle(nav).boxShadow !== "none") {
            out.push({ rule, detail: "an in-card rail casts a shadow" });
        }
    }
    for (const head of [...document.querySelectorAll(".strategy-theme-dialog :is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box) > .strategy-box-head")].filter(shown)) {
        if (parseFloat(getComputedStyle(head, "::before").borderTopLeftRadius) > 0 || parseFloat(getComputedStyle(head).borderTopLeftRadius) > 0) {
            out.push({ rule, detail: "a " + (head.parentElement.className.split(" ")[0] || "card") + "'s band has rounded corners" });
        }
    }
    for (const body of [...document.querySelectorAll(".strategy-theme-dialog .strategy-box-body")].filter(shown)) {
        if (parseFloat(getComputedStyle(body).borderTopLeftRadius) > 0) {
            out.push({ rule, detail: "a nested card's box has rounded corners" });
        }
    }
    return out;
}

/** A WORD THAT FITS ITS TILE IS NEVER BROKEN (owner, 2026-12-13 07:58 UTC+2, the Themes on a 1280px laptop, "TRADE & HOS / PITALITY GR / OWTH": "Compare the
 *  layouts mobile and laptop"; Design 2 s8, "Tile anatomy": only a word wider than the tile breaks inside the square): in a dialog tile's title, a word that would
 *  stand whole on one row of the title is drawn on one row. */
export function measureTileWordsWhole() {
    const out = [];
    const rule = "a tile title's word that fits its tile is never broken";
    for (const title of document.querySelectorAll(".section-tile-dialog .section-tile:not(.card-tile) > .section-tile-title")) {
        if (!title.getClientRects().length) {
            continue;
        }
        const box = title.querySelector(":scope > :is(.section-tile-title-lines, .section-tile-title-named)") ?? title;
        const style = getComputedStyle(box);
        const room = box.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
        const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            // (A word as the title draws it: an "&" joined to the word after it by a no-break space is one unit, drawnTitle.)
            for (const match of node.nodeValue.matchAll(/[^ \t\n]+/g)) {
                const range = document.createRange();
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                const rows = new Set([...range.getClientRects()].filter(rect => rect.width > 0.5).map(rect => Math.round(rect.top)));
                if (rows.size < 2) {
                    continue;
                }
                const probe = document.createElement("span");
                probe.textContent = match[0];
                probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
                node.parentElement.append(probe);
                // (The row's end drops the last letter's tracking.)
                const width = probe.getBoundingClientRect().width - (parseFloat(getComputedStyle(probe).letterSpacing) || 0);
                probe.remove();
                if (width <= room - 0.5) {
                    out.push({ rule, detail: "\"" + match[0].replace(/\u00a0/g, " ") + "\" (" + Math.round(width) + "px) is broken in a " + Math.round(room) + "px title" });
                }
            }
        }
    }
    return out;
}

/**
 * On an upright phone a System page's chapter title (Definition, Purpose, Ambassador, Style...) stands over its tiles, at the start, at the chapter
 * step and in capitals, as a Segment's name (owner, 2026-12-13: "Add section titles/bands ( Definition, Purpose, Ambassador, style, etc.)";
 * Design 2 s4, "A phone's page of chapters"). Each chapter of tiles with a title must show it, its words left of the tiles' middle.
 */
export function measurePhoneChapterTitles() {
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    if (document.querySelector(".section-tile-dialog, .floating-card-item")) return [];
    const RULE = "a System page's chapter title stands over its tiles on an upright phone, at the start, in capitals";
    const found = [];
    for (const section of document.querySelectorAll(".conversation-card .answer-columns.business-capability .business-capability-tiles-section")) {
        if (!shown(section) || section.closest(".segment-chapter")) continue;
        const head = section.querySelector(":scope > .tiles-frame-head");
        const title = head?.querySelector(".field-group-title");
        if (!title || !(title.textContent ?? "").trim()) continue;
        const name = title.textContent.trim().slice(0, 30);
        if (!shown(head)) { found.push({ rule: RULE, detail: `"${name}": its chapter title is hidden` }); continue; }
        const tiles = section.querySelector(".section-tiles-quad, .section-tile-slot");
        const words = title.getBoundingClientRect();
        const style = getComputedStyle(title);
        if (style.textTransform !== "uppercase") found.push({ rule: RULE, detail: `"${name}": not in capitals` });
        if (tiles && words.left > tiles.getBoundingClientRect().left + 1) found.push({ rule: RULE, detail: `"${name}": starts ${Math.round(words.left - tiles.getBoundingClientRect().left)}px after the tiles` });
        if (tiles && words.bottom > tiles.getBoundingClientRect().top + 0.5) found.push({ rule: RULE, detail: `"${name}": stands over its tiles` });
    }
    return found;
}

/**
 * A founder's card and a Delivery card on an upright phone: each side label on one line where a Date cell still fits beside the column, and every cell
 * starting at one x (owner, 2026-12-13: "Review the cells size", "Also the columns layout", "Fix the columns"; Design 2 s5, "A measured label column";
 * s11, "A card's cells start at one left edge").
 */
export function measureMeasuredColumnCards() {
    const RULE = "a founder's and a Delivery card's labels stand on one line and their cells start at one x";
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && node.getClientRects().length > 0; };
    const found = [];
    // (A founder's floated card keeps its pairs with their labels above, Design 2 s5 "Rows with their labels above"; a row whose list is too wide stands under
    // its label, data-label-over.)
    for (const card of document.querySelectorAll(".business-foundation-card.business-founder-open:not(.floating-card-body *), .business-foundation-card.delivery-card")) {
        if (!shown(card)) continue;
        const name = card.classList.contains("delivery-card") ? "Delivery" : "Founder";
        const rows = [...card.querySelectorAll(".business-founder-grid > .business-foundation-field, .business-field-side, .delivery-person")].filter(shown).filter(row => !row.hasAttribute("data-label-over"));
        const lefts = new Set();
        for (const row of rows) {
            const label = row.firstElementChild;
            const cell = row.querySelector(":scope > input.number-cell, :scope > .number-cell, :scope > .date-cell, :scope > .option-picker, :scope > * > input.number-cell");
            // (A list that stands under its label, too wide to stand beside it, is not on the column.)
            if (cell && shown(cell) && !(label && cell.getBoundingClientRect().top >= label.getBoundingClientRect().bottom - 1)) lefts.add(Math.round(cell.getBoundingClientRect().left));
            if (!label || window.innerWidth < 360) continue;
            const words = label.querySelector("label, .field-label") ?? label;
            const line = parseFloat(getComputedStyle(words).lineHeight) || 24;
            const range = document.createRange();
            range.selectNodeContents(words);
            const tops = new Set([...range.getClientRects()].filter(rect => rect.width > 1).map(rect => Math.round(rect.top)));
            // (Only a label whose words fit the column on one line: one wider than the column at its cap wraps, Design 2 s5 "A long label".)
            label.style.whiteSpace = "nowrap";
            const natural = (() => { const r = document.createRange(); r.selectNodeContents(label); return r.getBoundingClientRect().width; })();
            label.style.whiteSpace = "";
            const room = cell && shown(cell) ? cell.getBoundingClientRect().left - label.getBoundingClientRect().left - 12 : Infinity;
            if (natural <= room + 1 && tops.size > 1 && words.getBoundingClientRect().height > line * 1.5) found.push({ rule: RULE, detail: name + ": \"" + (words.textContent ?? "").trim().slice(0, 30) + "\" runs on " + tops.size + " lines" });
        }
        if (lefts.size > 1) found.push({ rule: RULE, detail: name + ": cells start at " + [...lefts].join(", ") + "px" });
    }
    return found;
}

/** An Offering's journey on an upright phone: the lines between a stage's parts run side to side, through the card's x column, as the line over the stage
 *  (owner, 2026-12-13: "Fix the lines and layout system"). */
export function measureStageLinesSideToSide() {
    const RULE = "an Offering's journey: the lines between a stage's parts run side to side";
    const found = [];
    for (const label of document.querySelectorAll(".business-relationship-stage-row:not([data-head]) > .business-relationship-stage-label")) {
        if (!label.getClientRects().length) continue;
        const line = getComputedStyle(label, "::before");
        if (line.content === "none") continue;
        const section = label.closest(".legal-entity-org-section") ?? label.closest(".business-foundation-card");
        const box = label.getBoundingClientRect(), side = section.getBoundingClientRect();
        const right = box.right - parseFloat(line.right);
        const left = box.left + parseFloat(line.left);
        if (Math.abs(right - side.right) > 1 || Math.abs(left - side.left) > 13) found.push({ rule: RULE, detail: (label.textContent ?? "").trim().slice(0, 20) + ": its line runs " + Math.round(left) + " to " + Math.round(right) + ", the card " + Math.round(side.left) + " to " + Math.round(side.right) });
    }
    return found;
}

/**
 * EVERY "i" IS ONE SIZE ON EVERY SCREEN, ITS PRESS AREA 24px (owner, 2026-12-13: "Why i does not have a standard size, but between 22-24", then "make them
 * smaller to fit the body text, but keep the reaction space as it is" and "just adjust the i, and use that one everywhere"; Design 7 BTN.002; Design 2 s5):
 * each shown "i" is a circle of --info-disc (16px) with its letter at --info-letter (12px), and its ::after takes the press across at least --size-mark (24px).
 */
export function measureInfoOneSize() {
    const out = [];
    const root = getComputedStyle(document.documentElement);
    const want = parseFloat(root.getPropertyValue("--info-disc")) || 16;
    const letter = parseFloat(root.getPropertyValue("--info-letter")) || 12;
    const press = parseFloat(root.getPropertyValue("--size-mark")) || 24;
    const seen = new Set();
    for (const button of document.querySelectorAll(".info-note-button")) {
        if (!button.getClientRects().length || getComputedStyle(button).visibility === "hidden") continue;
        const box = button.getBoundingClientRect();
        const style = getComputedStyle(button);
        const after = getComputedStyle(button, "::after");
        const hit = Math.min(parseFloat(after.width) || 0, parseFloat(after.height) || 0);
        const size = parseFloat(style.fontSize);
        const isReset = button.classList.contains("row-reset-button");
        const key = Math.round(box.width * 10) / 10 + "x" + Math.round(box.height * 10) / 10 + " letter " + size + " press " + hit;
        const wrong = Math.abs(box.width - want) > 0.5 || Math.abs(box.height - want) > 0.5 || hit < press - 0.5 || (!isReset && Math.abs(size - letter) > 0.1);
        if (wrong && !seen.has(key)) {
            seen.add(key);
            const near = button.closest("[class]:not(.info-note):not(.info-note-button)")?.className.toString().split(" ")[0] ?? "";
            out.push({ rule: "every \"i\" is one 16px circle with a 12px letter, its press area 24px", detail: "want " + want + "/" + letter + "/" + press + ", found " + key + " beside " + (button.getAttribute("aria-label") ?? near).slice(0, 40) + " (" + near + ")" });
        }
    }
    return out;
}

/** CELLS ARE NOT LOGIN FIELDS (Design 2 s6; owner, 2026-12-14, Bitwarden's icon in the Landing's name box): a password manager reads a box's id, name, class,
 *  placeholder, title and accessible name, and a box whose words hold a login word (Bitwarden's: username, user id, login, email; any password word) is taken
 *  for a login field whatever opt-out it carries (Bitwarden honours data-bwignore only where its user switches that on). Every shown typed box is read; the
 *  Beta pop-up's email, which is an email, is the one exception. The words are joined as Bitwarden joins them: lower case, hyphens, underscores and spaces out. */
export function measureCellNotLogin() {
    const LOGIN_WORDS = ["username", "userid", "customerid", "loginid", "login", "email", "password", "passwd", "benutzername", "benutzerid"];
    const NOT_TYPED = new Set(["checkbox", "radio", "range", "file", "button", "submit", "reset", "hidden", "color", "image"]);
    /** The words a password manager reads beside a box as its label (Bitwarden's autofill content collection: its <label>s, the words of the boxes before it until a
     *  button, a field or a list, and after it until the same). */
    const nearWords = box => {
        const SECTION = new Set(["html", "body", "button", "form", "head", "iframe", "input", "option", "script", "select", "table", "textarea"]);
        const isSection = node => node.nodeType === 1 && SECTION.has(node.tagName.toLowerCase());
        const hasField = node => node.nodeType === 1 && !!node.querySelector("input, select, textarea");
        const text = node => (node.textContent || "").replace(/\s+/g, " ").trim();
        const before = [];
        let at = box;
        while (at.previousSibling) {
            at = at.previousSibling;
            if (isSection(at) || hasField(at)) {
                break;
            }
            if (text(at)) {
                before.push(text(at));
            }
        }
        if (!before.length && box.parentElement) {
            let sibling = box.parentElement.previousElementSibling;
            while (sibling && sibling.lastChild && !isSection(sibling) && !hasField(sibling)) {
                sibling = sibling.lastChild;
            }
            if (sibling && !isSection(sibling) && !hasField(sibling)) {
                before.push(text(sibling));
            }
        }
        const after = [];
        at = box;
        while (at.nextSibling) {
            at = at.nextSibling;
            if (isSection(at) || hasField(at)) {
                break;
            }
            after.push(text(at));
        }
        const labels = [...(box.labels ?? [])].map(text);
        return [...labels, ...before, ...after].join(" ");
    };
    const found = [];
    for (const box of document.querySelectorAll("input, textarea")) {
        if (!box.getClientRects().length || (box.tagName === "INPUT" && NOT_TYPED.has(box.type)) || box.closest("[data-login-words-allowed]")) {
            continue;
        }
        const words = [box.id, box.name, box.className, box.placeholder, box.title, box.getAttribute("aria-label")].filter(Boolean).join(" ").toLowerCase().replace(/[\s_-]/g, "");
        const hit = LOGIN_WORDS.find(word => words.includes(word));
        // (And the words a manager takes as its label: its <label>s and the words just before and after it, as Bitwarden reads them. A whole "email" there makes
        // it an email field; owner, 2026-12-16, a dropdown's hidden options, "Klaviyo email marketing", before an activity's Resources units cell.)
        const near = nearWords(box).toLowerCase();
        const nearHit = near.split(/[^\p{L}\d]+/u).includes("email") ? "email" : LOGIN_WORDS.filter(word => word !== "email").find(word => near.replace(/[\s_-]/g, "").includes(word));
        if (hit || nearHit) {
            found.push({ rule: "a typed cell's names hold no login word", detail: (box.getAttribute("aria-label") || box.placeholder || box.id || box.tagName.toLowerCase()) + ": \"" + (hit ?? nearHit) + "\"" + (hit ? "" : " in the words beside it") });
        }
    }
    return found;
}


/**
 * NO COLOUR PAST A ROUND CORNER (owner, 2026-12-21, the Handbook's App Guide band: "Check for colour leaking"; Design 2 s3, "The card frame"): wherever a box
 * is drawn with round corners -- a card, a dialog, a tile, a panel, a cell -- nothing inside it paints a square corner past its curve. A band, a head or a
 * row carried to the box's edge (by its own colour, its border or a shadow that lifts it) is either rounded as the box is, inside its border, or clipped by
 * the box. Read at each corner of every shown round box, at two points: one just outside the box's outer curve, one inside its border but outside the
 * inner curve. A descendant that paints either point, unclipped on the way, is a leak.
 */
export function measureCornerLeak() {
    const transparent = colour => !colour || colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour) || /\/\s*0\)$/.test(colour);
    const shown = node => { const s = getComputedStyle(node); return s.visibility !== "hidden" && s.display !== "none" && s.opacity !== "0" && node.getClientRects().length > 0; };
    const name = node => node.tagName.toLowerCase() + (node.classList.length ? "." + [...node.classList].slice(0, 3).join(".") : "") + (node.getAttribute("aria-label") ? " \"" + node.getAttribute("aria-label").slice(0, 30) + "\"" : "");
    const radii = (style, rect) => ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map(corner => {
        const [x, y = x] = style["border" + corner + "Radius"].split(" ").map(value => value.endsWith("%") ? parseFloat(value) / 100 * (/Left|Right/.test(corner) ? rect.width : rect.height) : parseFloat(value) || 0);
        return [Math.min(x, rect.width / 2), Math.min(y, rect.height / 2)];
    });
    // (Whether a point falls inside a rect with these corner radii.)
    const inside = (p, r, rad) => {
        if (p.x < r.left || p.x > r.right || p.y < r.top || p.y > r.bottom) {
            return false;
        }
        const corners = [[r.left, r.top, 1, 1], [r.right, r.top, -1, 1], [r.right, r.bottom, -1, -1], [r.left, r.bottom, 1, -1]];
        return corners.every(([cx, cy, sx, sy], at) => {
            const [rx, ry] = rad[at];
            if (rx <= 0 || ry <= 0) {
                return true;
            }
            const ox = cx + sx * rx;
            const oy = cy + sy * ry;
            if ((p.x - ox) * sx >= 0 || (p.y - oy) * sy >= 0) {
                return true;
            }
            return ((p.x - ox) / rx) ** 2 + ((p.y - oy) / ry) ** 2 <= 1;
        });
    };
    const shrink = (r, by) => ({ left: r.left + by.left, top: r.top + by.top, right: r.right - by.right, bottom: r.bottom - by.bottom });
    const widths = style => ({ left: parseFloat(style.borderLeftWidth) || 0, top: parseFloat(style.borderTopWidth) || 0, right: parseFloat(style.borderRightWidth) || 0, bottom: parseFloat(style.borderBottomWidth) || 0 });
    const innerRadii = (rad, w) => rad.map(([x, y], at) => [Math.max(0, x - (at === 0 || at === 3 ? w.left : w.right)), Math.max(0, y - (at < 2 ? w.top : w.bottom))]);
    const clips = style => style.overflowX !== "visible" || style.overflowY !== "visible" || style.contain.includes("paint");
    // (What a node paints: its border box with its own corners where it has a colour, a picture or a border; and each outer shadow, moved and spread.)
    const paints = node => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const rad = radii(style, rect);
        const shapes = [];
        const bordered = ["Top", "Right", "Bottom", "Left"].some(side => parseFloat(style["border" + side + "Width"]) > 0 && style["border" + side + "Style"] !== "none" && !transparent(style["border" + side + "Color"]));
        if (!transparent(style.backgroundColor) || style.backgroundImage !== "none" || bordered) {
            shapes.push({ rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }, rad, what: "its colour" });
        }
        if (style.boxShadow && style.boxShadow !== "none") {
            for (const shadow of style.boxShadow.split(/,(?![^(]*\))/)) {
                if (/inset/.test(shadow)) {
                    continue;
                }
                const colour = (shadow.match(/(?:rgba?|color|hsla?|oklch|lab)\([^)]*\)/) ?? [""])[0];
                if (transparent(colour)) {
                    continue;
                }
                const [ox = 0, oy = 0, blur = 0, spread = 0] = (shadow.replace(/(?:rgba?|color|hsla?|oklch|lab)\([^)]*\)/, "").match(/-?[\d.]+px/g) ?? []).map(parseFloat);
                // (A soft shadow -- a blur -- is the card's shade, not a band: only a hard one, which draws a shape, is read.)
                if (blur > 0) {
                    continue;
                }
                shapes.push({ rect: { left: rect.left + ox - spread, top: rect.top + oy - spread, right: rect.right + ox + spread, bottom: rect.bottom + oy + spread }, rad: rad.map(([x, y]) => [x > 0 ? x + spread : 0, y > 0 ? y + spread : 0]), what: "its shadow" });
            }
        }
        return shapes;
    };
    const found = [];
    const seen = new Set();
    const boxes = [...document.querySelectorAll("body *")].filter(node => !(node instanceof SVGElement) && shown(node));
    for (const box of boxes) {
        const style = getComputedStyle(box);
        if (clips(style)) {
            continue;
        }
        const rect = box.getBoundingClientRect();
        const rad = radii(style, rect);
        if (rad.every(([x, y]) => x < 2 || y < 2)) {
            continue;
        }
        // (A box with no ground and no line of its own has no corner to see.)
        const own = paints(box).filter(shape => shape.what === "its colour");
        if (!own.length) {
            continue;
        }
        const w = widths(style);
        const inner = innerRadii(rad, w);
        const outer = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
        const padding = shrink(outer, w);
        const points = [];
        [[outer.left, outer.top, 1, 1], [outer.right, outer.top, -1, 1], [outer.right, outer.bottom, -1, -1], [outer.left, outer.bottom, 1, -1]].forEach(([cx, cy, sx, sy], at) => {
            const [rx, ry] = rad[at];
            if (rx < 2 || ry < 2) {
                return;
            }
            const r = Math.min(rx, ry);
            // (Just outside the outer curve, on the corner's diagonal.)
            const k0 = r * (1 - Math.SQRT1_2) / 2;
            points.push({ at, x: cx + sx * k0, y: cy + sy * k0, past: "outer" });
            // (Inside the border, outside the inner curve.)
            const b = Math.max(at === 0 || at === 3 ? w.left : w.right, at < 2 ? w.top : w.bottom);
            const [ix, iy] = inner[at];
            const ri = Math.min(ix, iy);
            const far = b + ri * (1 - Math.SQRT1_2);
            if (b > 0 && far - b > 0.6) {
                const k1 = (b + far) / 2;
                points.push({ at, x: cx + sx * k1, y: cy + sy * k1, past: "inner" });
            }
        });
        if (!points.length) {
            continue;
        }
        for (const node of box.querySelectorAll("*")) {
            if (node instanceof SVGElement && node.ownerSVGElement) {
                continue;
            }
            if (!shown(node)) {
                continue;
            }
            const nodeStyle = getComputedStyle(node);
            // (A pop-up laid over the page -- a list, a tooltip, a help card -- is not part of the box's face.)
            if (nodeStyle.position === "fixed" || node.matches("[role=tooltip], [role=listbox], [role=menu], [popover], dialog") || node.closest("[role=tooltip], [role=listbox], [role=menu], [popover]")) {
                continue;
            }
            const shapes = paints(node);
            if (!shapes.length) {
                continue;
            }
            // (Clipped on the way by a box between them: its padding box, its inner corners.)
            const clippers = [];
            for (let up = node.parentElement; up && up !== box; up = up.parentElement) {
                const upStyle = getComputedStyle(up);
                if (clips(upStyle)) {
                    const upRect = up.getBoundingClientRect();
                    const upW = widths(upStyle);
                    clippers.push({ rect: shrink({ left: upRect.left, top: upRect.top, right: upRect.right, bottom: upRect.bottom }, upW), rad: innerRadii(radii(upStyle, upRect), upW) });
                }
            }
            for (const point of points) {
                const hit = shapes.find(shape => inside(point, shape.rect, shape.rad) && clippers.every(clip => inside(point, clip.rect, clip.rad)));
                if (!hit) {
                    continue;
                }
                const key = name(box) + "|" + name(node) + "|" + point.at;
                if (seen.has(key)) {
                    continue;
                }
                seen.add(key);
                const corner = ["top left", "top right", "bottom right", "bottom left"][point.at];
                found.push({ rule: "no colour shows past a round corner", detail: name(node) + " (" + hit.what + ") shows past the " + corner + " corner of " + name(box) + (point.past === "outer" ? "" : ", inside its border") });
            }
        }
    }
    return found;
}

/**
 * A CUSTOMER SOURCE'S PLACES (owner, 2026-12-28: "Make sure the Sales forecast follow the app's design system", the Visitors card by place, its Visitors and Buy
 * (%) cells touching and its places running together; Design 2 s11, "Sales Forecast"): in the topmost Customer Source card estimated by place, every row of the
 * card and every row of a place -- its name, then its figures -- stands the field gap (12px) under the one above; two places are parted by ONE Line (the
 * shared divider, `data-part="line"`), 12px either side, from side to side of its band.
 */
export function measureSourcePlaces() {
    const rule = "a Customer Source's places: rows 12px apart, one line between two places, side to side";
    const shown = node => node && node.getClientRects().length && !node.closest("[hidden]");
    const side = [...document.querySelectorAll(".business-demand-side")].filter(node => shown(node) && node.querySelector(":scope > .business-demand-place")).pop();
    if (!side) return [];
    const out = [];
    const apart = (rows, where) => {
        for (let at = 1; at < rows.length; at++) {
            const gap = rows[at].getBoundingClientRect().top - rows[at - 1].getBoundingClientRect().bottom;
            if (Math.abs(gap - 12) > 1) {
                out.push({ rule, detail: where + ": " + ((rows[at].textContent ?? "").trim().slice(0, 24) || rows[at].className) + " stands " + Math.round(gap) + "px under the row above, not 12" });
            }
        }
    };
    const kids = [...side.children].filter(shown);
    apart(kids, "the card");
    for (const place of side.querySelectorAll(":scope > .business-demand-place")) {
        apart([...place.children].filter(shown), (place.firstElementChild?.textContent ?? "a place").trim().slice(0, 24));
    }
    const band = side.closest(".legal-entity-org-section") ?? side;
    const b = band.getBoundingClientRect();
    kids.forEach((node, at) => {
        if (!node.matches(".business-demand-place") || !kids[at + 1]?.matches(".business-demand-place, [data-part=\"line\"]")) return;
        const line = kids[at + 1];
        if (!line.matches("[data-part=\"line\"]") || !kids[at + 2]?.matches(".business-demand-place")) {
            out.push({ rule, detail: (node.firstElementChild?.textContent ?? "a place").trim().slice(0, 24) + ": no line before the next place" });
            return;
        }
        const r = line.getBoundingClientRect();
        if (Math.abs(r.left - b.left) > 1 || Math.abs(r.right - b.right) > 1) {
            out.push({ rule, detail: "the line after " + (node.firstElementChild?.textContent ?? "a place").trim().slice(0, 24) + " runs " + Math.round(r.left - b.left) + "px to " + Math.round(b.right - r.right) + "px in from its band's sides" });
        }
    });
    return out;
}

/** EVERY CONTROL'S PRESS AREA, MEASURED (Design 2 s4, "A touch screen", and s6, "A button takes the click across at least 24 by 24px"; owner, 2026-12-28:
 *  "Enlarge these tap areas, with a check that measures every control on every page. The look stays the same." and "Set minimum as part of the app's design
 *  system"): every control shown takes a press over at least 44 by 44px on a touch screen and 24 by 24px with a mouse, centred on it -- its own box or its
 *  invisible press area -- and no other control takes a press inside that square. Read by pressing: the square's corners and edge middles are asked which
 *  element they reach (`elementFromPoint`), so a press area drawn by a ::after counts and a neighbour lying over it is caught. A link inside running words is
 *  left out (WCAG 2.2, 2.5.8, its inline exception), as is a control under something else (a popup, the sticky title) and a point outside the window. */
export function measureEachPressArea() {
    const found = [];
    const least = matchMedia("(pointer: coarse)").matches ? 44 : 24;
    const controls = "button, a[href], summary, select, textarea, input:not([type='hidden']), [role='button'], [role='link'], [role='checkbox'], [role='radio'], [role='switch'], [role='tab'], [role='option'], [role='slider'], [role='menuitem']";
    const nameOf = control => (control.getAttribute("aria-label") || control.getAttribute("title") || control.textContent.trim().replace(/\s+/g, " ").slice(0, 32) || control.className || control.tagName).toString().slice(0, 40);
    const inRunningWords = control => {
        if (control.tagName !== "A" || !/^inline/.test(getComputedStyle(control).display)) return false;
        const parent = control.parentElement;
        return !!parent && [...parent.childNodes].some(node => node !== control && node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 1);
    };
    const pressTarget = control => {
        const label = control.matches("input") ? (control.closest("label") ?? (control.id ? document.querySelector("label[for='" + CSS.escape(control.id) + "']") : null)) : null;
        return node => !!node && (node === control || control.contains(node) || (label !== null && (node === label || label.contains(node))));
    };
    const seen = new Set();
    for (const control of document.querySelectorAll(controls)) {
        if (control.matches(":disabled, [aria-disabled='true'], [tabindex='-1']:not(a, button, input, select, textarea, summary)") || control.closest("[inert], [aria-hidden='true']")) continue;
        if (!control.getClientRects().length) continue;
        const style = getComputedStyle(control);
        if (style.visibility === "hidden" || style.pointerEvents === "none" || Number(style.opacity) === 0) continue;
        const box = control.getBoundingClientRect();
        if (box.width < 2 || box.height < 2 || inRunningWords(control)) continue;
        const hits = pressTarget(control);
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight || !hits(document.elementFromPoint(x, y))) continue;
        // (A control partly under something -- the band at a layer's foot, a popup -- is left to the rows about what covers it.)
        const ownEdges = [[x, box.top + 1], [x, box.bottom - 1], [box.left + 1, y], [box.right - 1, y]].filter(([px, py]) => px >= 0 && py >= 0 && px < innerWidth && py < innerHeight);
        if (ownEdges.some(([px, py]) => !hits(document.elementFromPoint(px, py)))) continue;
        const halfX = Math.max(box.width, least) / 2 - 1, halfY = Math.max(box.height, least) / 2 - 1;
        // (A point outside the window, or outside the box that scrolls the control -- a dialog's body, a table that scrolls sideways --, is another surface.)
        let view = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
        for (let node = control.parentElement; node && node !== document.body; node = node.parentElement) {
            const flow = getComputedStyle(node);
            if (/(auto|scroll|hidden|clip)/.test(flow.overflowX + flow.overflowY)) {
                const r = node.getBoundingClientRect();
                view = { left: Math.max(view.left, r.left), top: Math.max(view.top, r.top), right: Math.min(view.right, r.right), bottom: Math.min(view.bottom, r.bottom) };
                break;
            }
        }
        const inWindow = ([px, py]) => px >= view.left && py >= view.top && px < view.right && py < view.bottom;
        const inOwnBox = ([px, py]) => px > box.left && px < box.right && py > box.top && py < box.bottom;
        const missed = [], missedWhat = [];
        const reach = {};
        const ownReach = (dx, dy, most) => {
            let r = 0;
            while (r < most && hits(document.elementFromPoint(x + dx * (r + 1), y + dy * (r + 1)))) r += 1;
            return r;
        };
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071]]) {
            const point = [x + dx * halfX, y + dy * halfY];
            if (!inWindow(point)) continue;
            const reached = document.elementFromPoint(point[0], point[1]);
            // (The app's header and a layer's foot band stand over what scrolls: the rows about those bands say what they cover.)
            if (reached?.closest(".app-header, .workspace-footer, .carousel-rail") && !reached.closest(controls)) continue;
            // (Past a layer's own edge, on the ground round it, is the screen round the layer: its edge is that layer's screen edge.)
            if (reached?.matches(".section-tile-overlay, .floating-card-scroller, .floating-card-host") && control.closest(".section-tile-dialog, .floating-card-item")) continue;
            if (hits(reached)) {
                reach[dx + "," + dy] = dx ? halfX : halfY;
                continue;
            }
            // (A box that passes a press on its ground to its nearest control (data-press-passes: a numbered list's lines): that control's, where it is the nearest.)
            const passes = reached?.closest("[data-press-passes]");
            if (passes && passes.contains(control) && !reached.closest(controls)) {
                const away = (el) => { const r = el.getBoundingClientRect(); return Math.hypot(Math.max(r.left - point[0], 0, point[0] - r.right), Math.max(r.top - point[1], 0, point[1] - r.bottom)); };
                const nearest = [...passes.querySelectorAll(passes.dataset.pressPasses)].filter((el) => el.getClientRects().length).sort((a, b) => away(a) - away(b))[0];
                if (nearest === control) {
                    reach[dx + "," + dy] = dx ? halfX : halfY;
                    continue;
                }
                // (Nearer another of its controls: the two share the room, as neighbours.)
                if (nearest) {
                    if (dx && dy) continue;
                    reach[dx + "," + dy] = ownReach(dx, dy, dx ? halfX : halfY);
                    continue;
                }
            }
            // (Inside its own drawn box, what stands there covers it: the rows about covering say so.)
            if (inOwnBox(point)) continue;
            // A neighbour's press area there: the two share the room, and each keeps at least the 24px the law asks (WCAG 2.2, 2.5.8) across, its own.
            const neighbour = reached?.closest(controls) ?? reached?.closest("label")?.control ?? (passes && !passes.contains(control) ? passes : null);
            if (neighbour && neighbour !== control) {
                if (dx && dy) continue;
                reach[dx + "," + dy] = ownReach(dx, dy, dx ? halfX : halfY);
                continue;
            }
            missed.push(point);
            missedWhat.push((dy < 0 ? "top" : dy > 0 ? "foot" : "") + (dx < 0 ? "left" : dx > 0 ? "right" : "") + "=" + (reached ? (reached.closest(controls) ? nameOf(reached.closest(controls)) : (reached.className || reached.tagName).toString().split(" ")[0]) : "none"));
        }
        for (const [a, b, name] of [["1,0", "-1,0", "across"], ["0,1", "0,-1", "down"]]) {
            if (reach[a] !== undefined && reach[b] !== undefined && reach[a] + reach[b] < 22) {
                missed.push([0, 0]);
                missedWhat.push(name + " its own " + Math.round(reach[a] + reach[b] + 2) + "px beside a neighbour");
            }
        }
        if (!missed.length) continue;
        const detail = nameOf(control) + ": drawn " + Math.round(box.width) + " x " + Math.round(box.height) + "px, " + missed.length + " of 8 edges of its " + least + "px square miss it (" + missedWhat.join(", ") + ")";
        if (seen.has(detail)) continue;
        seen.add(detail);
        found.push({ rule: "every control presses over 44px on a touch screen, 24px with a mouse", detail });
    }
    return found;
}

export function measureUnitInLabel() {
    // (A FIGURE'S UNIT IS IN ITS LABEL (owner, 2027-01-01, the Supplier & Partner cards: "In some fields the information (%, £, etc.) is before the input cell
    // (at the end of the label), in some others inside, and in some other after"): no cell of a floated card holds a unit in its hint, no words after a cell
    // carry one (only how often or of what it is counted: "a month", "of cost"), and a price charged as a % of revenue is labelled a rate, "Rate (%)".)
    const rule = "a figure's unit stands in its label";
    const out = [];
    const shown = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
    const unit = /[%£$€]|\bunits?\b/;
    const card = [...document.querySelectorAll(".floating-card-host")].filter(shown).pop();
    if (!card) return out;
    for (const cell of card.querySelectorAll("input:not([type=checkbox], [type=radio], [type=file])")) {
        if (shown(cell) && unit.test(cell.getAttribute("placeholder") ?? "")) {
            out.push({ rule, detail: (cell.getAttribute("aria-label") ?? "a cell") + ": \"" + cell.getAttribute("placeholder") + "\" inside the cell" });
        }
    }
    for (const word of card.querySelectorAll(".business-capability-deposit-currency")) {
        if (shown(word) && unit.test(word.textContent ?? "")) {
            out.push({ rule, detail: "\"" + (word.textContent ?? "").trim() + "\" after a cell" });
        }
    }
    for (const row of card.querySelectorAll(".business-capability-cost-row")) {
        const charged = (row.querySelector(".business-capability-cost-frequency")?.textContent ?? "").replace(/\s+/g, " ");
        const price = (row.querySelector(".field-label")?.textContent ?? "").replace(/\s+/g, " ").trim();
        if (/%/.test(charged) && !/\(%\)/.test(price) && /Price/.test(price)) {
            out.push({ rule, detail: "\"" + price + "\" is charged as a rate (" + charged.replace(/^\s*Charged\s*/, "").trim() + ")" });
        }
    }
    return out;
}
