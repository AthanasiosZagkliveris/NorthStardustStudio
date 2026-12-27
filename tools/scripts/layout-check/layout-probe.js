/*
    THE LAYOUT PROBE: measured in the page itself (docs/08-design/02-layout-rules.md).

    Loaded into an open page of the app (see run.mjs), it adds
    window.__layoutProbe with these calls (and checkWithTiles, checkFloating):

      inventory()   what the page's cards and fields measure now: the
                    distinct values in use, per rule (Step 1 of the
                    rulebook).
      check(spec)   the rulebook's checks on the page as drawn: a list
                    of failures, each naming the rule, the element and
                    the numbers. An empty list is a pass.

    Plain browser JavaScript (no build step), so it runs in any page
    Playwright opens -- and its pure parts (the `rules` object) are
    tested with vitest (src/test/layoutProbe.test.ts).
*/
(function (root) {

    /* A type token's size in px as the page draws it (the tokens are in rem since 2026-12-08, so their text is not a number of px). */
    const tokenPx = name => {
        const probe = document.createElement("span");
        probe.style.fontSize = "var(" + name + ")";
        document.body.appendChild(probe);
        const value = parseFloat(getComputedStyle(probe).fontSize);
        probe.remove();
        return value || null;
    };

    /* The width of a picker's option words: a sizer holds its option in data-option, drawn by CSS and never written in the page (Design 2 s6, "Cells are
       not login fields"), so its words are set in it for the measure and taken out at once; the shown value is measured as written (OptionPicker's
       optionTextWidth). */
    const optionWords = span => {
        const option = span.getAttribute("data-option");
        const range = document.createRange();
        if (option === null) {
            range.selectNodeContents(span);
            return range.getBoundingClientRect().width;
        }
        const words = document.createTextNode(option);
        span.appendChild(words);
        range.selectNodeContents(words);
        const width = range.getBoundingClientRect().width;
        words.remove();
        return width;
    };

    /* ---------- Pure helpers (tested) ---------- */

    const rules = {

        /** Whether two numbers are equal within a tolerance. */
        near(one, other, tolerance) {
            // A hundredth over, for sub-pixel rounding.
            return Math.abs(one - other) <= (tolerance ?? 0.5) + 0.01;
        },

        /**
         * Rows of boxes: boxes whose tops are within `tolerance` of one
         * another belong to one row. Returns the rows, each a list.
         */
        rowsOf(boxes, tolerance) {
            const rows = [];
            for (const box of [...boxes].sort((one, other) => one.top - other.top)) {
                const row = rows.find(candidate => Math.abs(candidate[0].top - box.top) <= (tolerance ?? 6));
                if (row) {
                    row.push(box);
                } else {
                    rows.push([box]);
                }
            }
            return rows;
        },

        /** Where the tail tile goes (mirror of tailPlacement in SectionTiles.tsx): { row, column, columns }. */
        tailPlacement(count, columns) {
            const rows = Math.max(1, Math.ceil(count / columns));
            if (count % columns !== 0) {
                return { row: rows, column: (count % columns) + 1, columns };
            }
            return columns === 2 ? { row: rows, column: 3, columns: 3 } : { row: rows + 1, column: 1, columns };
        },

        /** How many across in the ONE SHAPE of every set of tiles / boxes (mirror of gridColumns in SectionTiles.tsx). */
        gridColumns(count) {
            if (count <= 3) {
                return Math.max(1, count);
            }
            return count === 4 ? 2 : Math.ceil(count / 2);
        },

        /** "rgb(r, g, b)", "rgba(...)" or "color(srgb r g b / a)" as [r, g, b] in 0-255 (null where it is not one). */
        parseColor(text) {
            const srgb = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(text);
            if (srgb) {
                return [srgb[1], srgb[2], srgb[3]].map(value => parseFloat(value) * 255);
            }
            const rgb = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(text);
            return rgb ? [rgb[1], rgb[2], rgb[3]].map(value => parseFloat(value)) : null;
        },

        /**
         * The ground an element really stands on, as [r, g, b]: its own background and its ancestors' laid one over another (over white), up to the
         * first opaque one. A button with no background of its own (an "i") has the ground of its surface.
         */
        effectiveGround(element) {
            const channels = text => {
                const srgb = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/.exec(text);
                if (srgb) return [srgb[1], srgb[2], srgb[3]].map(value => parseFloat(value) * 255).concat(srgb[4] === undefined ? 1 : parseFloat(srgb[4]));
                const rgb = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/.exec(text);
                if (!rgb) return null;
                const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
                return [rgb[1], rgb[2], rgb[3]].map(value => parseFloat(value)).concat(alpha);
            };
            const layers = [];
            for (let node = element; node; node = node.parentElement) {
                const colour = channels(getComputedStyle(node).backgroundColor);
                if (colour && colour[3] > 0) {
                    layers.push(colour);
                    if (colour[3] >= 0.99) break;
                }
            }
            let ground = [255, 255, 255];
            for (const colour of layers.reverse()) {
                ground = [0, 1, 2].map(index => colour[index] * colour[3] + ground[index] * (1 - colour[3]));
            }
            return ground;
        },

        /** WCAG contrast ratio of two [r, g, b] colours. */
        contrast(one, other) {
            const luminance = ([r, g, b]) => {
                const channel = value => {
                    const unit = value / 255;
                    return unit <= 0.03928 ? unit / 12.92 : Math.pow((unit + 0.055) / 1.055, 2.4);
                };
                return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
            };
            const a = luminance(one);
            const b = luminance(other);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        },

        /** The distinct values of a list, rounded to a tenth, with how often each occurs. */
        distinct(values) {
            const counts = new Map();
            for (const value of values) {
                const key = Math.round(value * 10) / 10;
                counts.set(key, (counts.get(key) ?? 0) + 1);
            }
            return [...counts.entries()].sort((one, other) => other[1] - one[1]).map(([value, count]) => ({ value, count }));
        },

        /**
         * The failures of a list of same-column controls: every left edge
         * equal to the first. Each box: { left, label }.
         */
        misalignedLefts(boxes, tolerance) {
            if (boxes.length < 2) {
                return [];
            }
            const first = boxes[0].left;
            return boxes.filter(box => !rules.near(box.left, first, tolerance)).map(box => ({ ...box, expected: first }));
        }

    };

    root.__layoutRules = rules;

    if (typeof document === "undefined") {
        return;
    }

    /* ---------- In the page ---------- */

    const CARD = ".business-foundation-card, .legal-entity-card, .strategy-theme-box, .strategy-goal-box, .strategy-objective-box, .strategy-metric-box, .business-capability-activity, .brand-style-card, .financial-cost-card, .financial-funding-card";
    const FIELD = ".business-foundation-field, .legal-entity-field, .legal-entity-field-wide, .strategy-metric-field";
    const CONTROL = "input.interview-input, textarea.interview-input, .option-picker, .month-picker-trigger, .suggested-input, input.brand-colour-picker";
    /* Composites whose parts share one column: a price and its currency, a
       swatch and its HEX, a list row's control beside its ×, a name typed
       with its suggestions. The group is the column. */
    const GROUPS = ".business-capability-price, .brand-colour-row, .legal-entity-number-row, .business-channel-resource-head, .strategy-metric-unit-currency, .suggested-input, .business-capability-quantity-price, .business-capability-performer, .business-channel-pick, .brand-image-text, .financial-milestone, .financial-schedule-row, .financial-cost-row, .legal-entity-founders, .strategy-period-box .month-picker, .strategy-objective-period .month-picker";
    // Every card and section box (docs/08-design/02-layout-rules.md, "Cards and section boxes").
    // (Heads whose title band runs 12px under them (title-band.css): the first field stands the card's 12px under the band, 24px under the head's content.)
    const BANDED_HEADS = ".brand-style-card > .strategy-box-head, .floating-card-body .financial-funding-card > .strategy-box-head, :is(.strategy-goal-box, .strategy-objective-box) > .strategy-box-head.strategy-card-head-flat:not([data-top-title]), .strategy-metric-box:not(.strategy-initiatives-box) > .strategy-box-head:not([data-top-title]), .strategy-theme-fields > .strategy-box-head.strategy-theme-head:first-child";
    const CARDS = ".legal-entity-section, .legal-entity-card, .business-foundation-card, .business-capability-activity, .financial-need-card, .financial-offering-cost-card, .financial-cost-row, .strategy-theme-box, .strategy-theme-panel, .strategy-goal-box, .strategy-objective-box, .strategy-metric-box, .roadmap-theme-box";
    // The add buttons that span their list of cards (docs/08-design/02-layout-rules.md,
    // "Card-list add buttons"): an explicit list, not every add.
    const CARD_LIST_ADDS = ["+ Add legal requirement", "+ Add expense", "+ Add Profile", "+ Add Competitor", "+ Add Offering"];
    const GRIDS = ".founders-profile-row, .business-capability-cost-grid, .business-founder-grid, .card-field-pairs-grid, .legal-entity-grid, .strategy-metric-fields";

    const rect = element => element.getBoundingClientRect();
    const visible = element => { const box = rect(element); return box.width > 0 && box.height > 0; };
    const describe = element => {
        const label = element.getAttribute("aria-label") || element.querySelector?.(".field-label")?.textContent?.trim() || element.className || element.tagName;
        return String(label).replace(/\s+/g, " ").slice(0, 80);
    };
    const place = element => {
        const card = element.closest("[data-anchor]");
        return (card ? card.getAttribute("data-anchor").split(" ")[0] + " › " : "") + describe(element);
    };

    /** The text of a card head's number, as drawn. */
    function numberBox(head) {
        const number = head.querySelector(":scope > .strategy-box-number, :scope > .legal-entity-card-number");
        if (!number || !visible(number)) {
            return null;
        }
        // Its text as drawn: the digits (and a nested kind, "1. Goal").
        const range = document.createRange();
        range.selectNodeContents(number);
        const text = range.getBoundingClientRect();
        const digits = number.querySelector(".list-number");
        const first = digits ? (() => { const inner = document.createRange(); inner.selectNodeContents(digits); return inner.getBoundingClientRect(); })() : text;
        return { column: rect(number), text: { left: first.left, right: text.right } };
    }

    /** A card's name cell: its box, or its name drawn as a link where the name belongs to another page (a Customer Engagement card's Offering, a child card's parent). */
    function nameBox(head) {
        const name = head.querySelector(":scope > .card-name-input, :scope > .strategy-name-input, :scope > .strategy-name-static, :scope > .strategy-theme-name, :scope > .business-capability-child-name, :scope > textarea");
        return name && visible(name) ? rect(name) : null;
    }

    /** Where a card's body starts: the left edge of the first visible block after its head. */
    function bodyLeft(head) {
        const card = head.parentElement ? rect(head.parentElement) : null;
        for (let next = head.nextElementSibling; next; next = next.nextElementSibling) {
            // (A group's band in a floating card runs from side to side of the card, 1px in (layout-rules, "A floating card has the one width"): it is not where the body's content starts.)
            if (visible(next) && next.matches(".fold-group-head") && card && rect(next).left <= card.left + 2) {
                continue;
            }
            if (visible(next)) {
                return rect(next).left;
            }
        }
        return null;
    }

    function inventory() {
        const heads = [...document.querySelectorAll(".fold-card-head")].filter(visible);
        const numberToName = [], numberToBody = [], nameFromNumber = [], padding = [], removes = [];
        for (const head of heads) {
            const number = numberBox(head);
            const name = nameBox(head);
            if (number && name) {
                numberToName.push(name.left - number.text.right);
                nameFromNumber.push(name.left - number.text.left);
            }
            const body = bodyLeft(head);
            if (number && body !== null) {
                numberToBody.push(number.text.left - body);
            }
            const card = head.parentElement;
            padding.push(rect(head).left - rect(card).left);
            const remove = head.querySelector(".strategy-box-remove");
            if (remove && visible(remove)) {
                removes.push(rect(remove).width);
            }
        }
        const fields = [...document.querySelectorAll(FIELD)].filter(visible);
        const labelGap = [], labelHeight = [], widths = [];
        for (const field of fields) {
            const label = field.querySelector(":scope > .field-label, :scope > .business-foundation-label-info, :scope > .legal-entity-label-info, :scope > span > .field-label");
            const control = field.querySelector(CONTROL);
            if (label && control && visible(label) && visible(control) && !field.classList.contains("business-field-inline") && !field.classList.contains("business-field-side")) {
                labelGap.push(rect(control).top - rect(label).bottom);
                labelHeight.push(rect(label).height);
            }
            if (control && visible(control)) {
                widths.push(rect(control).width);
            }
        }
        const rowGaps = [];
        for (const grid of document.querySelectorAll(GRIDS)) {
            const rows = rules.rowsOf([...grid.children].filter(visible).map(rect));
            for (let index = 1; index < rows.length; index++) {
                rowGaps.push(rows[index][0].top - Math.max(...rows[index - 1].map(box => box.bottom)));
            }
        }
        const cardGaps = [];
        for (const list of new Set([...document.querySelectorAll(CARD)].map(card => card.parentElement))) {
            const cards = [...list.children].filter(child => child.matches(CARD) && visible(child)).map(rect).sort((one, other) => one.top - other.top);
            for (let index = 1; index < cards.length; index++) {
                if (rules.near(cards[index].left, cards[index - 1].left, 1)) {
                    cardGaps.push(cards[index].top - cards[index - 1].bottom);
                }
            }
        }
        return {
            numberToName: rules.distinct(numberToName),
            nameFromNumber: rules.distinct(nameFromNumber),
            numberToBody: rules.distinct(numberToBody),
            headPadding: rules.distinct(padding),
            removeSize: rules.distinct(removes),
            labelToControl: rules.distinct(labelGap),
            labelHeight: rules.distinct(labelHeight),
            rowGap: rules.distinct(rowGaps),
            cardGap: rules.distinct(cardGaps),
            controlWidth: rules.distinct(widths).slice(0, 12)
        };
    }

    /**
     * THE "+" BOX (a tile's, 36px; the Activity card's Add Performer, 32px): a swap of two colours -- at rest the ground of what it stands on, a
     * stroke and its "+" in the darker tone (3:1 or more between them); the "+" is two bars drawn from the middle of the box, so its centre is the
     * box's centre to the pixel (measured from the bars' computed boxes).
     */
    function plusBoxChecks(plus, name, fail, rules) {
        // (Its look at rest: a box under the check's own pointer (its tile hovered, as found at 1366 on the Legal Entity and Brand pages) shows
        // its swapped hover colours, which are no fault.)
        if (plus.matches(":hover") || plus.closest(":hover")?.matches(".section-tile-slot, .card-tile-slot")) {
            return;
        }
        const style = getComputedStyle(plus);
        const box = plus.getBoundingClientRect();
        if (plus.textContent.trim() !== "") {
            fail(name + " draws its + with bars, no glyph of text", plus, { text: plus.textContent });
        }
        const ground = rules.parseColor(style.backgroundColor);
        const tone = rules.parseColor(style.color);
        const border = rules.parseColor(style.borderTopColor);
        // (The box has no ground of its own at rest: it stands on the ground of its surface, so that is the ground measured.)
        const surface = rules.effectiveGround(plus);
        if (!ground || !tone) {
            fail(name + " is filled with the ground at rest", plus, { background: style.backgroundColor });
        } else if (rules.contrast(tone, surface) < (plus.closest(".business-capability-frozen") ? 2.5 : 3)) {
            fail(name + " holds 3:1 between its + and its ground", plus, { contrast: rules.contrast(tone, surface) });
        }
        if (border && tone && (Math.abs(border[0] - tone[0]) > 2 || Math.abs(border[1] - tone[1]) > 2 || Math.abs(border[2] - tone[2]) > 2)) {
            fail(name + " has its stroke in the colour of its +", plus, { border: style.borderTopColor, color: style.color });
        }
        if (!(parseFloat(style.borderTopWidth) > 0)) {
            fail(name + " has a stroke at rest", plus, { width: style.borderTopWidth });
        }
        const inner = { w: box.width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth), h: box.height - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth) };
        for (const which of ["::before", "::after"]) {
            const bar = getComputedStyle(plus, which);
            const width = parseFloat(bar.width);
            const height = parseFloat(bar.height);
            const matrix = new DOMMatrixReadOnly(bar.transform === "none" ? undefined : bar.transform);
            const centreX = parseFloat(bar.left) + matrix.e + width / 2;
            const centreY = parseFloat(bar.top) + matrix.f + height / 2;
            if (Math.abs(centreX - inner.w / 2) > 0.5 || Math.abs(centreY - inner.h / 2) > 0.5) {
                fail(name + "'s + is centred in the box (optical centre within 0.5px)", plus, { bar: which, centre: [centreX, centreY], box: [inner.w / 2, inner.h / 2] });
            }
        }
    }

    /**
     * The rulebook's checks (docs/08-design/02-layout-rules.md). `spec` holds the
     * values: { nameFromNumber, tolerance }.
     */
    /**
     * THE PAGE TILES' HOVER SCALE IS NOT A LAYOUT (it is the tiles' reaction under the pointer, left as it is): while the probe measures, the slots do not grow, so
     * a tile the pointer happens to rest on (after a dialog closed over it) is read at its size, not at 150% of it.
     */
    function holdHover() {
        if (!document.getElementById("layout-probe-hold-hover")) {
            const style = document.createElement("style");
            style.id = "layout-probe-hold-hover";
            style.textContent = ".section-tile-slot, .section-tile-slot:hover, .card-tile-slot:hover { transform: none !important; transition: none !important; } .section-tile-slot *, .section-tile-slot:hover *, .section-tile *, .section-tile:hover * { transition: none !important; }";
            document.head.appendChild(style);
        }
    }

    function check(spec) {
        holdHover();
        const tolerance = spec.tolerance ?? 0.5;
        const failures = [];
        // A card whose body scrolls on its own (page 3) is measured at the top of its body, as a person first sees it.
        document.querySelectorAll(".card-scroll").forEach(body => { body.scrollTop = 0; });
        const fail = (rule, element, detail) => failures.push({ rule, where: place(element), detail });

        // 0b. THE CARDS OF A LIST SHARE ONE LEFT AND ONE RIGHT EDGE (owner, 2026-11-16 14:24: "Ensure the cards align properly within each row"): every line of a
        //     numbered list (a stage's actions, a channel's links) stands between the same two edges, and a link line drawn on one keeps inside its rounded corners.
        for (const list of [...document.querySelectorAll(".numbered-list")].filter(visible)) {
            const lines = [...list.querySelectorAll(":scope > .numbered-list-row, :scope > * > .numbered-list-row")].filter(visible);
            if (lines.length < 2) {
                continue;
            }
            const first = lines[0].getBoundingClientRect();
            for (const line of lines.slice(1)) {
                const box = line.getBoundingClientRect();
                if (Math.abs(box.left - first.left) > tolerance || Math.abs(box.right - first.right) > tolerance) {
                    fail("the cards of a list share one left and one right edge", line, { left: [first.left, box.left], right: [first.right, box.right] });
                }
            }
            // (An action's card: "1.", its text and its x on the top line; its order number and its marks on one bottom line, clear of the card's foot.)
            for (const line of lines.filter(row => row.classList.contains("is-action-line"))) {
                const box = line.getBoundingClientRect();
                const order = line.querySelector(".numbered-list-order");
                const marks = line.querySelector(".action-marks");
                for (const part of [order, marks].filter(Boolean)) {
                    if (part.getBoundingClientRect().bottom > box.bottom - 4) {
                        fail("an action card's order number and marks stand clear of its foot", line, { part: part.className, bottom: part.getBoundingClientRect().bottom, card: box.bottom });
                    }
                }
                if (order && marks && marks.getBoundingClientRect().height > 0 && Math.abs(order.getBoundingClientRect().bottom - marks.getBoundingClientRect().bottom) > 4) {
                    fail("an action card's order number and marks share one bottom line", line, { order: order.getBoundingClientRect().bottom, marks: marks.getBoundingClientRect().bottom });
                }
            }
            for (const line of lines.filter(row => row.classList.contains("has-line-right") || row.classList.contains("has-line-left"))) {
                const radius = getComputedStyle(line).borderTopRightRadius;
                const mark = getComputedStyle(line, line.classList.contains("has-line-right") ? "::after" : "::before");
                const corner = line.classList.contains("has-line-right") ? mark.borderTopRightRadius : mark.borderTopLeftRadius;
                if (radius !== "0px" && corner !== radius) {
                    fail("a card's link line keeps inside its rounded corners", line, { card: radius, line: corner });
                }
            }
        }
        // 0c. A DIVIDING LINE RUNS EDGE TO EDGE (owner, 2026-11-14 19:09: "Make the dividing lines extend from edge to edge"): the line between two values of a
        //     table cell (a lined or numbered list) meets both sides of its cell; the line between two channels in a stage's fold meets the card's side and the
        //     column's line (its column's padding taken back).
        for (const item of [...document.querySelectorAll("td .channel-resource-lined > li + li, td .channel-resource-numbered > li + li")].filter(visible)) {
            const cell = item.closest("td, th").getBoundingClientRect();
            const box = item.getBoundingClientRect();
            const style = getComputedStyle(item.closest("td, th"));
            const inner = { left: cell.left + parseFloat(style.borderLeftWidth), right: cell.right - parseFloat(style.borderRightWidth) };
            if (Math.abs(box.left - inner.left) > 1 || Math.abs(box.right - inner.right) > 1) {
                fail("a dividing line meets both edges of its cell", item, { left: box.left - inner.left, right: inner.right - box.right });
            }
        }
        // 0d. ONE LINE IN A TABLE (owner, 2026-11-14 23:25: "Fix the lines weight"): a dividing line inside a table's cell -- a lined or numbered list's, a
        //     channel's or a Type's rule -- is the table's own line: the width and colour of the line under its cell (a stage table's bold heading lines and
        //     the bold line before a subchannel's expenses are their own, 2px).
        for (const line of [...document.querySelectorAll("td .channel-resource-lined > li + li, td .channel-resource-numbered > li + li, td .channel-resource-place-rule, td .channel-resource-head-rule")].filter(visible)) {
            const cell = getComputedStyle(line.closest("td, th"));
            const own = getComputedStyle(line);
            if (cell.borderBottomWidth !== "0px" && (own.borderTopWidth !== cell.borderBottomWidth || own.borderTopColor !== cell.borderBottomColor)) {
                fail("a line inside a table's cell is the table's own line", line, { line: own.borderTopWidth + " " + own.borderTopColor, row: cell.borderBottomWidth + " " + cell.borderBottomColor });
            }
        }
        // 0e. THE DOCUMENTS' PAPER READS IN EVERY MODE (owner, 2026-11-14 23:37: the Forecast's pickers unreadable in dark): a label, a picker or a cell's text on
        //     the Business Documents' page holds 4.5:1 on the ground it stands on, whatever the reading mode around the paper.
        for (const part of [...document.querySelectorAll(".business-documents-page :is(.business-documents-option, .option-picker-trigger, label, th, td)")].filter(visible)) {
            if (!part.textContent.trim()) {
                continue;
            }
            const ink = rules.parseColor(getComputedStyle(part).color);
            const ground = rules.effectiveGround(part);
            if (ink && ground && rules.contrast(ink, ground) < 4.5) {
                fail("the documents' paper holds 4.5:1 in every reading mode", part, { contrast: rules.contrast(ink, ground), text: part.textContent.trim().slice(0, 40) });
            }
        }
        // 0f. A CHART'S WORDS STAY INSIDE IT AND APART (owner, 2026-12-14 12:08 UTC+2, the charts proposal: "labels never overlap or clip at the document width";
        //     Design 2 s14, "One chart part for every money chart"): every tick, month and marker label of a FinancialChart lies inside its drawing, and no two
        //     month labels touch.
        for (const svg of [...document.querySelectorAll(".financial-chart-plot > svg")].filter(visible)) {
            const outer = svg.getBoundingClientRect();
            const words = [...svg.querySelectorAll("text")].map(text => ({ text, box: text.getBoundingClientRect() })).filter(word => word.box.width > 0);
            for (const word of words) {
                if (word.box.left < outer.left - 1 || word.box.right > outer.right + 1 || word.box.top < outer.top - 1 || word.box.bottom > outer.bottom + 1) {
                    fail("a chart's words stay inside the chart", word.text, { text: word.text.textContent.slice(0, 30) });
                }
            }
            const months = words.filter(word => word.box.top > outer.top + outer.height * 0.8).sort((a, b) => a.box.left - b.box.left);
            for (let at = 1; at < months.length; at++) {
                if (months[at].box.left < months[at - 1].box.right + 2) {
                    fail("a chart's month labels stand apart", months[at].text, { text: months[at - 1].text.textContent + " / " + months[at].text.textContent });
                }
            }
        }
        // 0b. A DIALOG'S BANDS RUN SIDE TO SIDE (owner, 2026-11-14 12:41: "Fix the coloured bands to be side to side"): a band of a dialog's body that meets its left edge
        //     meets its right edge too (a field alone in its grid keeps no gap for a second column).
        for (const band of [...document.querySelectorAll(".section-tile-dialog-body .legal-entity-org-section")].filter(visible)) {
            const body = band.closest(".section-tile-dialog-body");
            const outer = body.getBoundingClientRect();
            const inner = { left: outer.left + body.clientLeft, right: outer.left + body.clientLeft + body.clientWidth };
            const box = band.getBoundingClientRect();
            // (DECLARED: a band in a column of a pair dialog -- Mission beside Vision, Values beside Principles -- spans its column, as the other column's bands do.)
            if (band.closest(".purpose-pair")) continue;
            if (Math.abs(box.left - inner.left) <= 1 && band.closest(".legal-entity-field")?.matches(":only-child") && Math.abs(box.right - inner.right) > 1) {
                fail("a dialog's band meets both of its edges", band, { left: box.left - inner.left, right: inner.right - box.right });
            }
        }

        // 1-2. A card head: the number where the body starts; the name one fixed step after it.
        //      (A Metric box's head too: a grip, no fold arrow.)
        for (const head of [...document.querySelectorAll(".fold-card-head, .strategy-metric-box:not(.strategy-initiatives-box) > .strategy-box-head")].filter(visible)) {
            const number = numberBox(head);
            if (!number) {
                continue;
            }
            const body = bodyLeft(head);
            // (A colour or typeface card's body is no exception any more: it starts where the number does, as every card's; owner, 2026-12-05.)
            const name = nameBox(head);
            // THE NUMBER INSIDE THE NAME CELL (layout rules, "Order number inside the name cell"): the number is drawn over the left of the name cell, spec.numberInName in; the cell starts where the body does.
            if (name && number.column.left >= name.left - tolerance && number.column.right <= name.right + tolerance) {
                // (A name that is words, not a cell -- a card made from an earlier answer --: its number on the labels' edge, 0 in; owner, 2026-11-30, round 13.)
                const frameless = head.querySelector(":scope > .strategy-name-static") !== null;
                if (!rules.near(number.text.left - name.left, frameless ? 0 : spec.numberInName, tolerance)) {
                    fail("number inside the name cell", head, { number: number.text.left - name.left, expected: frameless ? 0 : spec.numberInName });
                }
                if (body !== null && !rules.near(name.left, body, tolerance)) {
                    fail("name cell left = body-left", head, { name: name.left, body });
                }
                continue;
            }
            if (body !== null && !rules.near(number.text.left, body, tolerance)) {
                fail("number-left = body-left", head, { number: number.text.left, body });
            }
            if (name && !rules.near(name.left - number.text.right, spec.numberToName, tolerance)) {
                fail("number → name gap", head, { gap: name.left - number.text.right, expected: spec.numberToName });
            }
        }

        // 3-4. A field grid: a control starts at its cell's left edge; the
        // controls of one row share their top edge.
        for (const grid of [...document.querySelectorAll(GRIDS)].filter(visible)) {
            const cells = [...grid.children].filter(visible);
            const controls = [];
            for (const cell of cells) {
                const control = cell.matches(CONTROL) ? cell : cell.querySelector(CONTROL);
                // A cell that is a row of its own (the VAT tick and its number, a list of numbers) is checked as one.
                // (A box of bands in one column -- a Customer Engagement card, the Delivery and Revenue Stream cards: layout rules, "A floating card's groups are boxes of the shared bands" -- is one cell of many rows, each band a row of its own whose label and control the side-row and band checks measure: declared, 2026-11-18.)
                // (The right column of a grid of bands, the Positioning's and the Organisation's, starts its controls 12px after the middle divider, inside its own padding; a Legal card's row is a band from the card's side, its control inside its padding: declared, 2026-11-09.)
                if (!control || !visible(control) || cell.classList.contains("business-field-inline") || cell.classList.contains("business-field-side") || cell.classList.contains("legal-entity-field-side") || cell.matches(".business-capability-cost-after:has(> .business-field-side), .legal-entity-tax-row, .legal-entity-registrations, .legal-entity-field-wide:has(.legal-entity-number-row), .legal-entity-field:has(> .numbered-list), .legal-entity-side-row, .founders-profile-row, .legal-entity-audience > .legal-entity-field + .legal-entity-field, .legal-entity-grid-requirement > *, .legal-entity-grid-expense-card > .legal-entity-field-wide, .founders-profile .founder-band, .business-segment-grid-single > .legal-entity-field")) {
                    continue;
                }
                // DECLARED (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "Text holders and side cells"): in a box of bands (the Segment and Profile cards) a label with its cell beside it has the cell at the right end of the band, level with the label; `npm run check:card` measures it.
                const pairLabel = control.closest(".business-segment-box .legal-entity-pair")?.querySelector(".field-label");
                if (pairLabel && visible(pairLabel) && rect(pairLabel).top < rect(control).bottom && rect(pairLabel).bottom > rect(control).top && rect(pairLabel).right <= rect(control).left) {
                    continue;
                }
                // (A founder's field on one row, its label beside its cell: layout rules section 8, "A field on one row"; owner, 2026-11-19.)
                const founderLabel = control.closest(".business-founder-grid > *")?.firstElementChild;
                if (founderLabel && !founderLabel.contains(control) && rect(founderLabel).right <= rect(control).left + 0.5 && rect(founderLabel).top < rect(control).bottom && rect(founderLabel).bottom > rect(control).top) {
                    continue;
                }
                // (A floated card's field on the card's grid (Design 2 s4, "One grid in a floated card", 2026-12-09): a side-label row, its label in the label
                // column and its cell from the control column; the walk's "floated-card-grid" measures it.)
                const gridRow = cell.closest(".floating-card-body") ? control.closest(".business-foundation-field, .business-field-inline, .business-field-side") : null;
                const gridLabel = gridRow && cell.contains(gridRow) && getComputedStyle(gridRow).display === "grid" ? gridRow.firstElementChild : null;
                if (gridLabel && !gridLabel.contains(control) && rect(gridLabel).right <= rect(control).left + 0.5 && rect(gridLabel).top < rect(control).bottom && rect(gridLabel).bottom > rect(control).top) {
                    continue;
                }
                if (!rules.near(rect(control).left, rect(cell).left, tolerance)) {
                    fail("control at its column's left edge", control, { control: rect(control).left, column: rect(cell).left });
                }
                controls.push({ cell: rect(cell), control: rect(control), element: control });
            }
            for (const row of rules.rowsOf(controls.map(entry => ({ ...entry.cell, entry })), 1)) {
                const tops = row.map(box => box.entry.control.top);
                if (Math.max(...tops) - Math.min(...tops) > tolerance) {
                    fail("same-row controls share a top edge", row[0].entry.element, { tops });
                }
            }
        }

        // 5. Lists with a ×: the × on every row in one column.
        for (const list of new Set([...document.querySelectorAll(".legal-entity-number-row, .numbered-list-row")].map(row => row.parentElement))) {
            const xs = [...list.querySelectorAll(":scope > .legal-entity-number-row > .strategy-box-remove, :scope > .numbered-list-row .numbered-list-remove")]
                .filter(visible).map(button => ({ left: rect(button).left, element: button }));
            for (const box of rules.misalignedLefts(xs, tolerance)) {
                fail("list × in one column", box.element, { left: box.left, expected: box.expected });
            }
        }

        // 5b. Action lines (Customer Channel): at least one text line high, symbols 24 x 24 and clear of the x.
        for (const row of [...document.querySelectorAll(".numbered-list-row.is-action-line:not(.is-collapsed)")].filter(visible)) {
            const field = row.querySelector("textarea");
            if (field && rect(field).height < 42.5) {
                fail("action line one line high", field, { height: rect(field).height });
            }
            const x = row.querySelector(".numbered-list-remove");
            for (const symbol of row.querySelectorAll(".action-symbol")) {
                const a = rect(symbol);
                const b = x ? rect(x) : null;
                if (a.width < 23.5 || a.height < 23.5) {
                    fail("action symbol hit area", symbol, { width: a.width, height: a.height });
                }
                if (b && a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5) {
                    fail("action symbol clear of the ×", symbol, { symbol: [a.left, a.top], x: [b.left, b.top] });
                }
            }
        }

        // 5c. The Customer Channel table's Journey Stage picker shows its whole word (it is as
        //     wide as its longest option), and, while the table has four columns, the Journey
        //     Stage column is exactly the picker, the gap, the × and the 12px padding at both sides
        //     -- or, where wider, the "+ Add Journey Stage" button on ONE line and the padding.
        for (const trigger of [...document.querySelectorAll(".business-channel-table:not(.business-relationship-table) .business-channel-pick-stage .option-picker-trigger")].filter(visible)) {
            const value = trigger.querySelector(".option-picker-value");
            if (value && value.scrollWidth > value.clientWidth + 1) {
                fail("journey stage picker shows its whole word", trigger, { scroll: value.scrollWidth, width: value.clientWidth });
            }
            const pick = trigger.closest(".business-channel-pick");
            const cell = trigger.closest("td");
            const steps = pick && pick.querySelector(".business-channel-steps");
            if (cell && steps && getComputedStyle(cell).display === "table-cell") {
                const picker = trigger.closest(".option-picker");
                const padding = 2 * parseFloat(getComputedStyle(cell).paddingLeft);
                let wanted = rect(picker).width + parseFloat(getComputedStyle(steps).marginLeft) + rect(steps).width + padding;
                // The add button as wide as it is on one line (measured as it is drawn, then put back).
                const add = [...cell.closest("table").querySelectorAll(".business-channel-pick > .business-step-add-row > .strategy-add-button")].find(button => /Journey Stage/.test(button.textContent));
                if (add) {
                    const style = add.getAttribute("style");
                    add.style.flex = "none";
                    add.style.whiteSpace = "nowrap";
                    add.parentElement.style.width = "max-content";
                    const natural = rect(add).width;
                    add.parentElement.style.width = "";
                    if (style === null) { add.removeAttribute("style"); } else { add.setAttribute("style", style); }
                    wanted = Math.max(wanted, Math.ceil(natural + 2) + padding);
                    if (rect(add).height > 44.5) {
                        fail("journey stage add button on one line", add, { height: rect(add).height });
                    }
                }
                if (!rules.near(rect(cell).width, wanted, 3)) {
                    fail("journey stage column fits its picker", cell, { width: rect(cell).width, expected: wanted });
                }
            }
        }

        // 6. An add button at a list's end spans the list.
        for (const button of [...document.querySelectorAll(".legal-entity-list-add")].filter(visible)) {
            const list = button.parentElement;
            const row = list.querySelector(".legal-entity-number-row");
            if (row && !(rules.near(rect(button).left, rect(row).left, tolerance) && rules.near(rect(button).right, rect(row).right, tolerance))) {
                fail("add button spans its list", button, { button: [rect(button).left, rect(button).right], list: [rect(row).left, rect(row).right] });
            }
        }

        // 7. Side by side: equal bottoms.
        for (const row of [...document.querySelectorAll(".brand-slot-row")].filter(visible)) {
            const bottoms = [...row.children].filter(visible).map(child => rect(child).bottom);
            if (bottoms.length > 1 && Math.max(...bottoms) - Math.min(...bottoms) > tolerance) {
                fail("side-by-side bottoms equal", row, { bottoms });
            }
        }

        // 8. Text boxes: never clipped; a written answer at least two lines.
        for (const box of [...document.querySelectorAll("textarea")].filter(visible)) {
            // (THE ONE EXCEPTION: a card's name cell takes two rows at most; past them it keeps its height and scrolls, the rule of every name cell, CardNameInput.)
            const atNameCap = box.classList.contains("card-name-input") && box.style.maxHeight !== "" && box.clientHeight >= parseFloat(box.style.maxHeight) - 3;
            if (box.scrollHeight > box.clientHeight + 1 && !atNameCap) {
                fail("text box not clipped", box, { scroll: box.scrollHeight, client: box.clientHeight });
            }
            const line = parseFloat(getComputedStyle(box).lineHeight) || 24;
            const oneLine = box.matches(".card-name-input, .numbered-list-input, .suggested-input-field, .notepad-note-text, .business-channel-resource-name");
            if (!oneLine && box.clientHeight < 2 * line - 0.5) {
                fail("text box at least two lines", box, { height: box.clientHeight, line });
            }
        }

        // 9. A closed picker is one line.
        for (const value of [...document.querySelectorAll(".option-picker-value")].filter(visible)) {
            const line = parseFloat(getComputedStyle(value).lineHeight) || 27;
            if (rect(value).height > line * 1.5) {
                fail("picker one line", value.closest(".option-picker") ?? value, { height: rect(value).height });
            }
        }

        // 10. Nothing overflows its frame, nor the page.
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) {
            fail("no page overflow", document.documentElement, { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth });
        }
        // (The one owner's founder card is the dialog's body, unframed: the dialog is its frame.)
        for (const card of [...document.querySelectorAll(CARD + ", .legal-entity-section")].filter(visible).filter(box => !box.matches(".business-founder-unframed"))) {
            const frame = rect(card);
            for (const child of card.querySelectorAll("input, textarea, button, .option-picker, .notepad-chip, img, table")) {
                // (A tablet upright's Back stands left of the page at the first card's top, outside the dialog by design: Design 2 s4, "A touch screen (a tablet)".)
                if (!visible(child) || child.matches(".page-top-back") || child.closest(".info-note-panel, .option-picker-list, .notepad-suggestions, .numbered-list-suggestions, .option-picker-sizer")) {
                    continue;
                }
                // Inside a box that scrolls sideways (a wide table), it is not overflowing.
                let scrolled = false;
                for (let up = child.parentElement; up && up !== card; up = up.parentElement) {
                    if (["auto", "scroll", "hidden"].includes(getComputedStyle(up).overflowX)) {
                        scrolled = true;
                        break;
                    }
                }
                const box = rect(child);
                if (!scrolled && (box.right > frame.right + tolerance || box.left < frame.left - tolerance)) {
                    fail("nothing overflows its card", child, { child: [box.left, box.right], card: [frame.left, frame.right] });
                    break;
                }
            }
        }

        // 11. Text beside a control: its first line centred on the control's
        // centre line (side labels, a tick's words beside a field, "px", "h").
        const firstLineMid = element => {
            // (Words that wrap: the first line's own box, where the element flows as text; its middle is the first line's.)
            const lines = element.getClientRects();
            if (lines.length > 1 && getComputedStyle(element).display === "inline") {
                return lines[0].top + lines[0].height / 2;
            }
            const box = rect(element);
            const line = parseFloat(getComputedStyle(element).lineHeight) || box.height;
            return box.top + Math.min(line, box.height) / 2;
        };
        const mid = element => { const box = rect(element); return box.top + box.height / 2; };
        const pairs = [];
        for (const field of [...document.querySelectorAll(".business-field-inline, .business-field-side")].filter(visible)) {
            const label = field.querySelector(".field-label");
            // (The control on the label's own row: a Production card's Unit Qty stands on the row under its list by design, Questions 19 s4.26.)
            const controls = [...field.querySelectorAll(CONTROL)].filter(visible);
            const top = Math.min(...controls.map(node => rect(node).top));
            const control = controls.find(node => rect(node).top < top + 1);
            if (label && control && visible(label) && visible(control) && rect(control).left > rect(label).right - 1) {
                pairs.push([label, control.matches(".option-picker") ? control.querySelector(".option-picker-trigger") ?? control : control]);
            }
        }
        for (const row of [...document.querySelectorAll(".legal-entity-tax-row")].filter(visible)) {
            const words = row.querySelector(".legal-entity-switch-label");
            const control = row.querySelector("input.interview-input");
            if (words && control && visible(control)) {
                pairs.push([words, control]);
            }
        }
        for (const unit of [...document.querySelectorAll(".brand-hierarchy-unit")].filter(visible)) {
            const control = unit.parentElement.querySelector("input.interview-input");
            if (control && visible(control)) {
                pairs.push([unit, control]);
            }
        }
        for (const [text, control] of pairs) {
            if (!rules.near(firstLineMid(text), mid(control), tolerance)) {
                fail("text beside a control on its centre line", control, { text: firstLineMid(text), control: mid(control) });
            }
        }
        // A tick box on its words' first line.
        for (const box of [...document.querySelectorAll("input[type=checkbox]")].filter(visible)) {
            // A Text Hierarchy level: a fixed-height row whose tick, name
            // (its whole block) and px box share the row's centre line.
            const level = box.closest(".brand-hierarchy-row");
            if (level) {
                // The tick on its px square's centre line; the name never below the
                // square's foot, never above its row (into the row above).
                const size = level.querySelector(".brand-size-input");
                const words = box.nextElementSibling;
                if (size && visible(size)) {
                    if (!rules.near(mid(box), mid(size), 1)) {
                        fail("a hierarchy tick on its square's centre line", box, { box: mid(box), square: mid(size) });
                    }
                    if (words && rect(words).bottom > rect(size).bottom + 0.5) {
                        fail("a hierarchy name not below its square", words, { name: rect(words).bottom, square: rect(size).bottom });
                    }
                }
                if (words && rect(words).top < rect(level).top - 0.5) {
                    fail("a hierarchy name within its row", words, { name: rect(words).top, row: rect(level).top });
                }
                continue;
            }
            const words = box.nextElementSibling;
            if (words && visible(words) && !rules.near(mid(box), firstLineMid(words), tolerance)) {
                fail("tick box on its words' first line", box, { box: mid(box), words: firstLineMid(words) });
            }
        }

        // 12. Every control one of the size steps: a set width (spec.widths),
        // or its column's / its container's whole width; single-line controls
        // one height.
        for (const control of [...document.querySelectorAll("input.interview-input:not([type=checkbox]), .option-picker > .option-picker-trigger, .month-picker-trigger")].filter(visible)) {
            if (control.closest("table, .numbered-list, .notepad-panel, .business-channel-cost-add")) {
                continue;
            }
            const width = rect(control).width;
            const holder = control.closest(".option-picker") ?? control;
            // Its column: the nearest box around it that has a width of its own.
            let cell = holder.parentElement;
            while (cell && rect(cell).width === 0) {
                cell = cell.parentElement;
            }
            const inner = cell ? cell.clientWidth - parseFloat(getComputedStyle(cell).paddingLeft) - parseFloat(getComputedStyle(cell).paddingRight) : 0;
            // Or one track of the grid it stands in (a card's two columns).
            const tracks = cell && getComputedStyle(cell).display.includes("grid")
                ? getComputedStyle(cell).gridTemplateColumns.split(" ").map(parseFloat).filter(Number.isFinite)
                : [];
            // THE HUG EXCEPTION: a side-label picker marked to hug (data-size
            // "hug") is as wide as its widest option and its padding and border.
            // (And a hugging picker alone in its row (data-size "full") held at its widest option, as a founder's Frequency in its pair: owner, 2026-12-10,
            // "Mont..." at a monitor's 18px.)
            const hugs = holder.matches(".option-picker[data-size=\"hug\"], .option-picker[data-size=\"full\"]") && (() => {
                const style = getComputedStyle(control);
                const chrome = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
                const widest = Math.max(0, ...[...control.querySelectorAll(".option-picker-sizer, .option-picker-value")].map(optionWords));
                return rules.near(width, Math.ceil(widest + chrome), 1);
            })();
            // THE WORKSPACE FORM: its pickers and boxes fill the control column (the form's second track).
            const form = control.closest(".workspace-form");
            const formFills = form !== null && (() => {
                const tracks = getComputedStyle(form).gridTemplateColumns.split(" ").map(parseFloat).filter(Number.isFinite);
                return tracks.length > 1 && rules.near(width, tracks[1], 1);
            })();
            // A FOUNDER'S FOUR CELLS: --founder-cell wide (checked by the founder-card rule), whatever their column.
            const founderCell = control.closest(".business-founder-grid") !== null && rules.near(width, parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--founder-cell")) || 108, 1);
            // A FILLING picker of an opened card (Status, Responsible, Provider) runs to the right edge of the name cell: its width is what is left of the
            // content column (checked by "a filling dropdown ... end at the name cell's right edge").
            const fillsCard = holder.matches(".option-picker[data-size=\"fit\"]") && control.closest(".card-box-open > .business-capability-slot") !== null;
            // THE NAMED SHORT BOXES (declared in the CSS): how many people a performer is (56px), the number of instalments (a digit), and the plan's type picker that gives the box its room.
            const shortBox = control.matches(".business-capability-people, .business-capability-plan-count, .business-capability-share") || control.closest(".business-capability-plan-type") !== null;
            const allowed = hugs || formFills || founderCell || fillsCard || shortBox || (spec.widths ?? []).some(step => rules.near(width, step, 1)) || rules.near(width, inner, 1) || (cell && rules.near(width, rect(cell).width, 1)) ||
                tracks.some(track => rules.near(width, track, 1)) ||
                (spec.square && rules.near(width, spec.square, 1) && rules.near(rect(control).height, spec.square, 1));
            // Groups and list rows are measured as the group (the column), not each part.
            if (!allowed && !control.closest(GROUPS)) {
                fail("control width is a size step", control, { width, column: inner });
            }
            if (spec.controlHeight && !control.matches("textarea") && !control.closest(".brand-image-text") && !rules.near(rect(control).height, spec.controlHeight, 1)) {
                fail("single-line control height", control, { height: rect(control).height, expected: spec.controlHeight });
            }
        }

        // 14. An "i" right after its words: on their (last) line's centre, one gap after the last word.
        for (const button of [...document.querySelectorAll(".info-note-button")].filter(visible)) {
            const note = button.closest(".info-note");
            // (The "i" of an add tile stands in the tile's corner, with no words of its own.)
            if (note.closest(".add-card-slot")) {
                continue;
            }
            const holder = note.closest(".info-note-glue") ?? note.previousElementSibling;
            if (!holder) {
                continue;
            }
            const walker = document.createTreeWalker(holder, NodeFilter.SHOW_TEXT);
            let last = null;
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                // The words BEFORE the "i" (a full stop after it is not what it follows).
                if (node.textContent.trim() && !node.parentElement.closest(".info-note") && (node.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING)) {
                    last = node;
                }
            }
            if (!last) {
                continue;
            }
            // Words cut by an ellipsis (a long header's sub-view name): the range is the whole text, the ink is what shows.
            const range = document.createRange();
            range.selectNodeContents(last);
            // (Or any box that cuts its words with an ellipsis, the header's page title on a tablet upright among them: "Identity Syste...".)
            let cut = last.parentElement.closest(".dialog-heading-sub");
            for (let up = last.parentElement, i = 0; !cut && up && i < 4; up = up.parentElement, i++) {
                if (getComputedStyle(up).textOverflow === "ellipsis" && up.scrollWidth > up.clientWidth) cut = up;
            }
            if (cut && (cut.scrollWidth > cut.clientWidth || range.getBoundingClientRect().right > cut.getBoundingClientRect().right + 1)) {
                continue;
            }
            const lines = range.getClientRects();
            // After a badge (a figure in a pill), the badge is what it follows.
            const holderStyle = getComputedStyle(holder);
            const boxed = parseFloat(holderStyle.borderLeftWidth) > 0 || holderStyle.backgroundColor !== "rgba(0, 0, 0, 0)";
            const words = boxed ? rect(holder) : lines[lines.length - 1];
            if (!words) {
                continue;
            }
            const box = rect(button);
            if (!rules.near(box.top + box.height / 2, words.top + words.height / 2, 1)) {
                fail("an i on its words' centre line", button, { i: box.top + box.height / 2, words: words.top + words.height / 2 });
            }
            if (Math.abs(box.top - words.top) < words.height && !rules.near(box.left - words.right, 6, 0.5)) {
                fail("an i one gap after its words", button, { gap: box.left - words.right });
            }
        }

        // 15. ONE VERTICAL RHYTHM in every card and section box: a label 6px
        // (spec.labelGap) above its control, and a control, list row or add
        // button 12px (spec.fieldGap) above what follows it. Measured from a
        // label's line box (its words' middle, half a line either way), between
        // things that stand one above the other in one column; gaps of 30px or
        // more are separations of their own (a subhead, a group) and are not
        // this rule's.
        if (spec.labelGap && spec.fieldGap) {
            const lineBox = label => {
                const range = document.createRange();
                range.selectNodeContents(label);
                // (The words only: the "i" after them is measured by its own box, below.)
                const noteEl = label.querySelector(".info-note");
                if (noteEl) {
                    range.setEndBefore(noteEl);
                }
                const glyphs = [...range.getClientRects()].filter(box => box.width > 0);
                const line = parseFloat(getComputedStyle(label).lineHeight);
                if (!glyphs.length || !Number.isFinite(line)) {
                    return null;
                }
                const first = glyphs[0], last = glyphs[glyphs.length - 1];
                // The head of an optional field or the Completed row (a tick, the words, the "i"): its row is what the box stands 6px under, not the words' line.
                const head = label.closest(".optional-field-head, .business-capability-done");
                if (head) {
                    const row = rect(head);
                    const mark = head.querySelector(".info-note-button");
                    return { top: Math.min(row.top, mark ? rect(mark).top : row.top), bottom: Math.max(row.bottom, mark ? rect(mark).bottom : row.bottom), left: Math.min(...glyphs.map(g => g.left)), right: Math.max(...glyphs.map(g => g.right)) };
                }
                // An "i" in the label (it can stand taller than the words' line) is part of its last line: the box stands 6px under it.
                const mark = label.querySelector(".info-note-button");
                const markBox = mark && visible(mark) ? rect(mark) : null;
                return { top: Math.min(first.top + first.height / 2 - line / 2, markBox ? markBox.top : Infinity), bottom: Math.max(last.top + last.height / 2 + line / 2, markBox ? markBox.bottom : -Infinity), left: Math.min(...glyphs.map(g => g.left)), right: Math.max(...glyphs.map(g => g.right)) };
            };
            for (const card of [...document.querySelectorAll(CARDS)].filter(visible)) {
                const items = [];
                // The options of one tick list are one line each, a row gap (spec.fieldGap)
                // apart -- the same distance as two tick fields stand from each other
                // (every stack of tick rows: the Links, a field's tick options).
                for (const list of card.querySelectorAll(".legal-entity-links, .business-foundation-field")) {
                    const rows = [...list.querySelectorAll(":scope > label:has(> input[type=checkbox])")].filter(visible);
                    for (let n = 1; n < rows.length; n++) {
                        const gap = rect(rows[n]).top - rect(rows[n - 1]).bottom;
                        if (!rules.near(gap, spec.fieldGap, 1)) {
                            fail("tick-list options a row gap (" + spec.fieldGap + "px) apart", rows[n], { gap });
                        }
                    }
                }
                for (const label of card.querySelectorAll(".field-label, .legal-entity-column-head, label:has(> input[type=checkbox])")) {
                    if (!visible(label) || label.closest(".info-note-panel, table, .fold-card-head, .legal-entity-number-row")) {
                        continue;
                    }
                    // DECLARED EXCEPTION (layout-rules 7): a side label whose control is the empty message ("Add a
                    // founder under ...", a card of an organization with no founder yet) is centred on that
                    // message, which may wrap to two lines.
                    if (label.closest(".business-foundation-field")?.querySelector(":scope > .business-foundation-empty")) {
                        continue;
                    }
                    // An option of a tick list (several ticks under one label) is a row
                    // of that one field, not a field of its own.
                    if (label.matches("label") && label.parentElement && label.parentElement.querySelectorAll(":scope > label:has(> input[type=checkbox]), :scope > * > label:has(> input[type=checkbox])").length > 1) {
                        continue;
                    }
                    const box = lineBox(label);
                    if (box) {
                        items.push({ kind: "label", element: label, ...box });
                    }
                }
                for (const control of card.querySelectorAll("input.interview-input:not([type=checkbox]), textarea.interview-input, input.date-cell-input, .option-picker-trigger, .month-picker-trigger, .strategy-add-button")) {
                    // A Text Hierarchy level is measured as its fixed row (rows a field gap apart).
                    if (!visible(control) || control.closest(".info-note-panel, table, .fold-card-head, .numbered-list, .notepad-panel, .brand-hierarchy-card")) {
                        continue;
                    }
                    const box = rect(control);
                    items.push({ kind: "control", element: control, top: box.top, bottom: box.bottom, left: box.left, right: box.right });
                }
                // The muted cost lines under a list of resources: what the next field stands under (they are not checked themselves).
                for (const line of card.querySelectorAll(".business-capability-cost-line")) {
                    if (visible(line)) {
                        const box = rect(line);
                        items.push({ kind: "text", element: line, top: box.top, bottom: box.bottom, left: box.left, right: box.right, unchecked: true });
                    }
                }
                // A label BESIDE a control (a side label) is part of the control's row.
                const beside = item => item.kind === "label" && items.some(other => other.kind === "control" &&
                    other.top <= item.top + 1 && other.bottom >= item.bottom - 1 && (other.left >= item.right - 1 || other.right <= item.left + 1));
                const stack = items.filter(item => !beside(item));
                for (const item of stack) {
                    if (item.unchecked) {
                        continue;
                    }
                    // DECLARED (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "Three levels" and "Flush"): a box of bands (the Segment and Profile cards) stacks its questions as bands that follow each other with no gap, each with its own padding, not as fields a row gap apart; `npm run check:card` measures those bands.
                    // (The Profile's Needs are bands of the same grid, outside a box: since their Emotional and Social notes became the shared Notes,
                    // 2026-11-05, a box's text stands over the next band's question as in every box.)
                    // (The Value Proposition's bands, 2026-11-09: a section of bands straight in its full-width grid, as the Needs are in theirs.)
                    // (The Organisation's and the Positioning's bands, 2026-11-09: their fields and questions are bands of their columns; so are the rows of a Legal card and the fields of a founder's card in its dialog.)
                    if (item.element.closest(".business-segment-box, .business-segment-grid-single .legal-entity-org-section, .business-segment-grid-full > .legal-entity-field > .legal-entity-org-section, .business-proposition-needs > .legal-entity-field > .legal-entity-org-section, .legal-entity-audience > .legal-entity-field .legal-entity-org-section, .floating-card-body .legal-entity-grid-requirement > *, .floating-card-body .legal-entity-grid-expense-card > *, .column-tile-content .founders-profile .founder-band")) {
                        continue;
                    }
                    // What stands directly above it, in its column, in the same card.
                    const home = item.element.closest(CARDS);
                    let above = null;
                    for (const other of stack) {
                        if (other === item || other.bottom > item.top + 0.5 || other.right <= item.left + 1 || other.left >= item.right - 1 || other.element.closest(CARDS) !== home) {
                            continue;
                        }
                        if (!above || other.bottom > above.bottom) {
                            above = other;
                        }
                    }
                    if (!above) {
                        continue;
                    }
                    const gap = item.top - above.bottom;
                    if (gap >= 30) {
                        continue;
                    }
                    // (The words of a tick box are not a label of the control under them: a field gap, not a label gap.)
                    // (An optional field is a label over its box like any other: the tick and its words are the label, the box 6px under them: layout-rules 17.)
                    const expected = above.kind === "label" && item.kind === "control" && (above.element.closest(".optional-field")?.querySelector(":scope > .optional-field-body")?.contains(item.element) || !above.element.closest(".tick-field, label:has(> input[type=checkbox])")) ? spec.labelGap : spec.fieldGap;
                    // A GROUP GAP: two groups divided by a rule, a field gap either side of it.
                    let divided = false;
                    for (let node = item.element; node && node !== card; node = node.parentElement) {
                        const top = rect(node).top;
                        if (parseFloat(getComputedStyle(node).borderTopWidth) > 0 && top >= above.bottom - 0.5 && top <= item.top + 0.5) {
                            divided = true;
                        }
                    }
                    // (The activity card's rule above Completed is an element of its own, 1px: a field gap either side of it.)
                    for (const rule of card.querySelectorAll(".business-capability-card-rule")) {
                        const line = rect(rule);
                        if (line.top >= above.bottom - 0.5 && line.bottom <= item.top + 0.5 && rules.near(gap, 2 * spec.fieldGap + line.height, 1)) {
                            divided = true;
                        }
                    }
                    if (divided && rules.near(gap, 2 * spec.fieldGap, 1.5)) {
                        continue;
                    }
                    // A BAND'S EDGE: two bands of a card, each with its 12px above and below its content (the band rule, set once in the shared band style), so a
                    // field gap either side of the edge where the next band starts (the Founders & Ownership's capital switch, then its table; 2026-11-19).
                    let banded = false;
                    // (The band's own top line, 1px where a single divider is drawn on it, stands in the edge too: 12 + line + 12.)
                    let edgeLine = 0;
                    for (let node = item.element; node && node !== card; node = node.parentElement) {
                        const ground = getComputedStyle(node).backgroundColor;
                        const top = rect(node).top;
                        // (A band level with its columns' foot is drawn clear, its colour painted on the card's end by cardEndGround: data-end-band.)
                        if ((!/^(transparent|rgba\([^)]*,\s*0\))$/.test(ground) || node.dataset.endBand) && top >= above.bottom - 0.5 && top <= item.top + 0.5) {
                            banded = true;
                            edgeLine = Math.max(edgeLine, parseFloat(getComputedStyle(node).borderTopWidth) || 0);
                        }
                    }
                    if (banded && gap >= 2 * spec.fieldGap - 1.5 && gap <= 2 * spec.fieldGap + 4.5 + edgeLine) {
                        continue;
                    }
                    // A cell of a grid row stands under the row's TALLEST cell, which may be
                    // in the next column: measured from the lowest thing above it in the card.
                    const lowest = Math.max(...stack.filter(other => other !== item && other.bottom <= item.top + 0.5 && other.element.closest(CARDS) === home).map(other => other.bottom));
                    if (lowest > above.bottom && rules.near(item.top - lowest, spec.fieldGap, 1)) {
                        continue;
                    }
                    // The first thing in a field of a grid: its field is a row gap under the
                    // grid row above (whose tallest cell sets it).
                    // (Any field it stands in counts, the nearest or the one around it: a Notes box is a wide field with a field of its own inside.)
                    let underField = false;
                    for (let field = item.element.closest(FIELD); field && !underField; field = field.parentElement ? field.parentElement.closest(FIELD) : null) {
                        if (field.parentElement && getComputedStyle(field.parentElement).display.includes("grid") && item.top - rect(field).top < spec.fieldGap) {
                            const fieldTop = rect(field).top;
                            const bottoms = [...field.parentElement.children].map(child => rect(child).bottom).filter(bottom => bottom <= fieldTop + 0.5);
                            if (bottoms.length && rules.near(fieldTop - Math.max(...bottoms), spec.fieldGap, 1)) {
                                underField = true;
                            }
                        }
                    }
                    if (underField) {
                        continue;
                    }
                    // DECLARED: the Rate override is a side-label row as tall as its percent cell (36px) with the label centred in it, so a label under it is 6px lower than a label under a one-line row.
                    if (above.kind === "label" && item.kind === "label" && (above.element.closest(".optional-field-inline") || item.element.closest(".optional-field-inline")) && rules.near(gap, expected + 8, 1)) {
                        continue;
                    }
                    // DECLARED: a side label (Billing type) is centred on a row as tall as its control, so what stands under it is up to 8px lower than under a one-line label.
                    if (above.kind === "label" && item.kind === "label" && above.element.closest(".business-field-side, .brand-side-rows") && gap > expected && gap <= expected + 8.5) {
                        continue;
                    }
                    // DECLARED: a Brand card's title band is drawn on its ground down to 12px under the name cell, so its first row stands 12px under that (owner,
                    // 2026-12-05: "Make them all to follow the rules").
                    // So is a nested Strategy card's (a Goal's, an Objective's, a Metric's) and a Theme's: its band takes the 12px under the head and the first field
                    // keeps the card's 12px under the band (owner, 2026-12-08, "Check the gaps (description, card's header)"; title-band.css; the walk's
                    // strategy-band-gap row measures it from the band's foot).
                    if (above.element.closest(BANDED_HEADS) && rules.near(gap, 2 * spec.fieldGap, 1)) {
                        continue;
                    }
                    if (!rules.near(gap, expected, 1)) {
                        fail(above.kind === "label" && item.kind === "control" ? "label gap" : "row gap", item.element, { gap, expected, above: describe(above.element) });
                    }
                }
            }
        }

        // 13. Every card and section box: one inner side margin (--card-padding).
        if (spec.cardPadding) {
            for (const box of [...document.querySelectorAll(CARDS)].filter(visible)) {
                if (box.matches(".legal-entity-unframed .legal-entity-section")) continue; // DECLARED: no frame in the dialogs, so no padding to measure
                if (box.matches(".founders-profile > .legal-entity-card")) continue; // DECLARED: a founder's card in bands from side to side (owner, 2026-11-10 06:23), its content 12px in by each band's own padding
                if (box.matches(".business-founder-unframed")) continue; // DECLARED: the one owner's founder card is the dialog's body, framed by the dialog
                if (box.matches(".legal-entity-unframed .legal-entity-card") && box.querySelector(".founders-profile-sole-row")) continue; // DECLARED: the one owner's card is the dialog's body, framed by the dialog
                const style = getComputedStyle(box);
                // The Text Hierarchy box: a declared 12px more each side.
                const margin = box.matches(".brand-hierarchy-card") ? spec.cardPadding + 12 : spec.cardPadding;
                for (const side of ["paddingLeft", "paddingRight"]) {
                    // (A founder's card is a card like the others since 2026-10-25: the card padding, no marker column of its own.)
                    const wanted = margin;
                    // (A Goal's or Objective's box has no side padding: its head is inset by the card padding as a margin, which is the same side margin.)
                    const headInset = box.matches(".strategy-goal-box, .strategy-objective-box") ? parseFloat(getComputedStyle(box.querySelector(":scope > .strategy-box-head") || box)[side === "paddingLeft" ? "marginLeft" : "marginRight"]) || 0 : 0;
                    if (!rules.near(parseFloat(style[side]) + headInset, wanted, 0.01)) {
                        fail("card side margin", box, { side, padding: parseFloat(style[side]), expected: wanted });
                    }
                }
            }
        }

        // 15. A card's head to its body: the one head gap (--space-field),
        //     from the head's lowest edge to the body's highest.
        for (const card of [...document.querySelectorAll(CARD)].filter(visible)) {
            if (card.matches(".strategy-initiatives-box")) {
                continue;
            }
            const head = card.querySelector(":scope > .strategy-box-head, :scope > .fold-card-head");
            if (!head || !visible(head)) {
                continue;
            }
            const headParts = [...head.children].filter(visible).map(rect);
            const bodyParts = [];
            for (let next = head.nextElementSibling; next; next = next.nextElementSibling) {
                if (next.matches(".business-card-summary")) {
                    continue;
                }
                // (An "i" or a tick box stands on its row's centre line: it may rise above a row of words, so it does not count for where the body starts.)
                bodyParts.push(...[next, ...next.querySelectorAll("*")].filter(element => visible(element) && !element.closest(".info-note") && !element.matches("input[type=checkbox]")).map(rect));
            }
            // Only what stands UNDER the head: a column set beside it (a
            // Segment's proposition at full width) is not its body's first row.
            const headLeft = Math.min(...headParts.map(part => part.left));
            const headRight = Math.max(...headParts.map(part => part.right));
            const under = bodyParts.filter(part => part.right > headLeft + 1 && part.left < headRight - 1);
            if (!headParts.length || !under.length) {
                continue;
            }
            // (A body that starts with a field band flush under the head (Design 2 s8, "Flush"; a founder's Roles): the band's own 12px inside it is the gap, checked by the
            // walk's band-content-top row, so no gap stands between the head and the band.)
            const firstBand = [...card.querySelectorAll('[data-part~="field-band"]')].find(visible);
            if (firstBand && rules.near(rect(firstBand).top, Math.max(...headParts.map(part => part.bottom)), 1)) {
                continue;
            }
            const gap = Math.min(...under.map(part => part.top)) - Math.max(...headParts.map(part => part.bottom));
            if (!rules.near(gap, spec.fieldGap, 1) && !(head.matches(BANDED_HEADS) && rules.near(gap, 2 * spec.fieldGap, 1))) {
                fail("head → body gap", head, { gap, expected: spec.fieldGap });
            }
        }

        // 15b. A Business Foundation Segment's top (wide layout): the name box
        //      ends at the right edge of the FIRST column (Profiles) by default and
        //      at most at the SECOND's (Competitors); the Description card and the
        //      Value Proposition start at one top, below the name box.
        for (const card of [...document.querySelectorAll(".business-foundation:not(.business-engagement) > .business-foundation-input")].filter(visible)) {
            const name = card.querySelector(":scope > .fold-card-head > .strategy-name-input");
            const first = card.querySelector(":scope > .business-foundation-profiles");
            const second = card.querySelector(":scope > .business-foundation-competitors");
            const description = card.querySelector(":scope > .business-foundation-description");
            const proposition = card.querySelector(":scope > .business-foundation-proposition");
            if (!name || !first || !second || !description || !proposition || !visible(first) || !visible(second) || !visible(description) || !visible(proposition)) {
                continue;
            }
            const nameRect = rect(name);
            const wide = rect(second).left > rect(first).right + 1 && rect(proposition).left > rect(description).left + 1;
            if (!wide) {
                continue;
            }
            if (nameRect.right < rect(first).right - tolerance || nameRect.right > rect(second).right + tolerance) {
                fail("segment name between the first and second column edges", name, { right: nameRect.right, first: rect(first).right, second: rect(second).right });
            }
            if (!rules.near(rect(description).top, rect(proposition).top, tolerance)) {
                fail("description card level with the value proposition", description, { description: rect(description).top, proposition: rect(proposition).top });
            }
            if (rect(description).top < nameRect.bottom - tolerance) {
                fail("description card below the name box", description, { top: rect(description).top, name: nameRect.bottom });
            }
        }

        // 15c. 4. Tax & Business Registration: the tax number's label and the VAT
        //      tick (with its "i") end at the right edge of column 1 (the Tax /
        //      Registration cell's).
        for (const row of [...document.querySelectorAll(".legal-entity-number-row > .legal-entity-row-label, .legal-entity-number-row > .legal-entity-switch-cell")].filter(visible)) {
            const column = rect(row);
            const last = [...row.querySelectorAll("*")].filter(visible).map(rect).reduce((edge, box) => Math.max(edge, box.right), -Infinity);
            if (last < column.right - tolerance - 1 || last > column.right + tolerance) {
                fail("tax label / VAT tick right-aligned to the Tax / Registration cell's right edge", row, { right: last, column: column.right });
            }
        }

        // 15d. 3. Formation & Registration: the Status label starts at the card body's
        //      left edge (the side row's), i.e. aligned with the Authority / Name label.
        for (const side of [...document.querySelectorAll(".legal-entity-side-row")].filter(visible)) {
            const picker = side.querySelector(":scope > .legal-entity-field > .option-picker");
            const label = picker && picker.parentElement.querySelector(".field-label");
            if (!picker || !visible(picker) || !label || rect(label).right > rect(picker).left + 1) {
                continue;
            }
            if (!rules.near(rect(label).left, rect(side).left, tolerance)) {
                fail("Status label left edge = the card body's", label, { label: rect(label).left, body: rect(side).left });
            }
        }

        // 16. A head's action buttons (filter, x): a cell gap apart.
        for (const actions of [...document.querySelectorAll(".strategy-box-actions")].filter(visible)) {
            const buttons = [...actions.children].filter(visible).map(rect).sort((one, other) => one.left - other.left);
            for (let index = 1; index < buttons.length; index++) {
                const gap = buttons[index].left - buttons[index - 1].right;
                if (!rules.near(gap, spec.fieldGap, 0.5)) {
                    fail("action buttons a cell gap apart", actions, { gap, expected: spec.fieldGap });
                }
            }
        }

        // 16. FOCUS MODE NEVER NARROWS THE PAGE (owner, 2026-11-09: "the focus mode has smaller tiles / interface than the regular mode"):
        //     the page's card measured with and without html.focus-mode; in focus it is at least as wide.
        {
            const card = document.querySelector(".conversation-card");
            const html = document.documentElement;
            if (card && visible(card)) {
                const was = html.classList.contains("focus-mode");
                // (The page's scroll is kept: the header's band goes in focus, and the window must not move under the checks after this one.)
                const scrolled = [window.scrollX, window.scrollY];
                html.classList.remove("focus-mode");
                const regular = card.getBoundingClientRect().width;
                html.classList.add("focus-mode");
                const focused = card.getBoundingClientRect().width;
                html.classList.toggle("focus-mode", was);
                card.getBoundingClientRect();
                window.scrollTo(scrolled[0], scrolled[1]);
                if (focused + 0.5 < regular) {
                    fail("focus mode keeps the page at least as wide as the regular view", card, { regular, focused });
                }
            }
        }

        // 16d. EVERY TILE IS A SQUARE, AT EVERY WIDTH (docs/08-design/02-layout-rules.md, section 23; owner, 2026-11-09: "Does not matter the screen's width, the tiles
        //      should always be squares"): a master tile on a page, a sub tile, a card tile and an add box inside a dialog; width equals height within 1px.
        //      (The Inventory and Completed row's rectangles are no tiles of a grid: section 12.)
        for (const tile of [...document.querySelectorAll(".section-tile")].filter(visible)) {
            if (tile.closest(".section-tiles-completed")) continue;
            // (The Strategic Period's Roadmap draws its Objectives as timeline bars, as long as their period: the decided exception, Thanos, 2026-11-09: they stay timeline bars.)
            if (tile.closest(".strategy-period-roadmap")) continue;
            if (Math.abs(tile.offsetWidth - tile.offsetHeight) > 1) {
                fail("every tile is a square, at every width", tile, { width: tile.offsetWidth, height: tile.offsetHeight });
            }
        }

        // 16c. THE ARROWS NEVER MOVE, AND THE TAB'S LIST FLOWS ROUND THEM (docs/08-design/02-layout-rules.md, section 10, "Carousel arrows" and "Page tab"): the two arrows
        //      stand level with each other, and no line of the page tab lies under an arrow (the line that would reach it continues after it).
        {
            const arrows = [...document.querySelectorAll(".page-arrow.carousel-arrow")].filter(visible).filter(arrow => getComputedStyle(arrow).display !== "none");
            if (arrows.length === 2 && Math.abs(rect(arrows[0]).top - rect(arrows[1]).top) > 1) {
                fail("the two carousel arrows stand level, at the middle of their layer", arrows[0], { tops: arrows.map(arrow => rect(arrow).top) });
            }
            for (const arrow of arrows) {
                const a = rect(arrow);
                for (const line of [...document.querySelectorAll(".carousel-rail-tab .bullet-rail-list > li, .carousel-rail-tab .carousel-rail-back")].filter(visible)) {
                    const l = rect(line);
                    if (l.left < a.right && l.right > a.left && l.top < a.bottom && l.bottom > a.top) {
                        fail("no line of the page tab lies under a carousel arrow (it continues after it)", line, { line: [l.left, l.top, l.right, l.bottom], arrow: [a.left, a.top, a.right, a.bottom] });
                    }
                }
            }
        }

        // 16e. A PAGE RAIL'S ARROW IS CENTRED ON ITS RAIL (docs/08-design/02-layout-rules.md, "Rails and arrows": "Each arrow is centred on its rail"; owner, 2026-11-26
        //      18:02 UTC+2, the right arrow 23px off its rail at 1366 x 640, where the rail stands against a chapter that ends short): where the chapters stand side
        //      by side, a page rail's arrow and its bullets share one centre across.
        if (window.matchMedia("(min-width: 900.02px) and (orientation: landscape) and (min-height: 640px)").matches) {
            for (const railNode of [...document.querySelectorAll(".bullet-rails .bullet-rail")].filter(visible)) {
                const arrow = railNode.querySelector(":scope > .bullet-rail-head > .page-arrow");
                const dot = railNode.querySelector(".bullet-rail-dot");
                if (!arrow || !dot || !visible(arrow) || !visible(dot)) continue;
                const a = rect(arrow), d = rect(dot);
                const off = Math.abs((a.left + a.width / 2) - (d.left + d.width / 2));
                if (off > 2) {
                    fail("a page rail's arrow is centred on its rail", arrow, { direction: arrow.getAttribute("data-direction"), off: Math.round(off) });
                }
            }
        }

        // 16f. EVERY BULLET OF THE RAIL IN USE TAKES ITS PRESS (owner, 2026-11-26 20:51 UTC+2: "On work book hovring over the rail bullets does not react, either work
        //      when clicking on them. Check if all the rails work properly"): each bullet in the window, of the rails of the layer opened last (the page's where none is
        //      open), is the topmost thing at its centre -- no page box over the Workbook's tab, no bullet scrolled under a band's arrow.
        {
            const overlays = [...document.querySelectorAll(".section-tile-overlay")].filter(visible);
            const scope = overlays.length > 0 ? overlays[overlays.length - 1] : document;
            for (const item of [...scope.querySelectorAll(".bullet-rail-item")].filter(visible)) {
                const r = rect(item);
                if (r.top < 0 || r.bottom > window.innerHeight || r.left < 0 || r.right > window.innerWidth) continue;
                if (getComputedStyle(item).visibility === "hidden" || item.closest("[hidden], [aria-hidden='true']")) continue;
                // (A bullet scrolled out of its row's view is out of reach by design -- the row scrolls, as Apple's page control, the lit one brought to its middle.)
                const row = item.closest(".bullet-rail-list");
                if (row && (row.scrollWidth > row.clientWidth + 1 || row.scrollHeight > row.clientHeight + 1)) {
                    const box = rect(row), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                    if (cx < box.left || cx > box.right || cy < box.top || cy > box.bottom) continue;
                }
                const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                if (top && top !== item && !item.contains(top)) {
                    fail("every bullet of the rail in use takes its press", item, { covering: (top.className && top.className.baseVal !== undefined ? top.className.baseVal : top.className) || top.tagName });
                }
            }
        }

        // 16b. THE CAROUSEL ARROWS ARE NEVER COVERED (owner, 2026-11-09: "Where is the left arrow?"): each arrow of the layer opened last is
        //      the topmost thing at its own centre -- not under the page tab (.carousel-rail), however long its list.
        for (const arrow of [...document.querySelectorAll(".page-arrow.carousel-arrow")].filter(visible)) {
            if (getComputedStyle(arrow).display === "none" || getComputedStyle(arrow).visibility === "hidden") continue;
            const box = rect(arrow);
            const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            if (top && top !== arrow && !arrow.contains(top)) {
                fail("a carousel arrow is never covered", arrow, { direction: arrow.getAttribute("data-direction"), covering: (top.className && top.className.baseVal !== undefined ? top.className.baseVal : top.className) || top.tagName });
            }
        }

        // 16g. A CATEGORY'S DATES STAND ON ITS TITLE BAND (owner, 2026-12-27 13:15 UTC+2: "There is text intersecting, place it better on the top of the card,
        //      next to active 8"; Design 2 s8, "The dialog header"): an opened category's "FROM ..." is inside the dialog's title band, after its count, and
        //      meets no tile or Add Card of the dialog.
        for (const aside of [...document.querySelectorAll(".dialog-heading-aside")].filter(visible)) {
            const band = aside.closest('[data-part="dialog-title"]');
            const box = rect(aside);
            const frame = band ? rect(band) : null;
            const outside = !frame || box.left < frame.left - 0.5 || box.right > frame.right + 0.5 || box.top < frame.top - 0.5 || box.bottom > frame.bottom + 0.5;
            const met = [...(aside.closest(".section-tile-dialog") || document).querySelectorAll(".section-tile, .add-card-slot")].filter(visible)
                .find(tile => { const other = rect(tile); return other.left < box.right && other.right > box.left && other.top < box.bottom && other.bottom > box.top; });
            if (outside || met) {
                fail("a category's dates stand on its title band, clear of its tiles", aside, { text: aside.textContent, outside, met: met ? met.className : null });
            }
        }

        // 16a. The page grids (answer columns, Brand's columns, Legal Entity's
        //      section boxes): columns, rows and stacked boxes all 12px apart
        //      (--space-column / --space-field / --space-card), never 24px.
        for (const grid of [...document.querySelectorAll(".answer-columns, .brand-style, .brand-inventory, .legal-entity-body, .legal-entity-row")].filter(visible)) {
            const style = getComputedStyle(grid);
            if (!style.display.includes("grid") && !style.display.includes("flex")) {
                continue;
            }
            for (const [name, value] of [["column", style.columnGap], ["row", style.rowGap]]) {
                const gap = parseFloat(value);
                if (Number.isFinite(gap) && !rules.near(gap, spec.fieldGap, 0.5)) {
                    fail("page grid " + name + " gap is 12px", grid, { gap, expected: spec.fieldGap });
                }
            }
        }

        // 16b. A Strategy card's head buttons: a cell gap after the name box,
        //      the last at the card's side margin (padding + edge).
        for (const card of [...document.querySelectorAll(".strategy-theme-box, .strategy-goal-box, .strategy-objective-box, .strategy-metric-box")].filter(visible)) {
            const head = card.querySelector(":scope > .strategy-box-head");
            const actions = head && head.querySelector(":scope > .strategy-box-actions");
            const buttons = actions ? [...actions.children].filter(visible).map(rect) : [];
            if (!buttons.length) {
                continue;
            }
            const style = getComputedStyle(card);
            // (A Goal's or Objective's box has no side padding: its head is inset by its own 12px margin, declared in the CSS.)
            const edge = rect(card).right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight) - (parseFloat(getComputedStyle(head).marginRight) || 0);
            const last = Math.max(...buttons.map(button => button.right));
            if (!rules.near(last, edge, 0.5)) {
                fail("head buttons at the side margin", head, { right: last, edge });
            }
            const name = nameBox(head);
            if (name) {
                const gap = Math.min(...buttons.map(button => button.left)) - name.right;
                if (!rules.near(gap, spec.fieldGap, 0.5)) {
                    fail("name → head buttons a cell gap", head, { gap, expected: spec.fieldGap });
                }
            }
        }

        // 16c. A field set in a card head under the name (a Competitor's or an
        //      Offering's Type): its control (the picker) ends at the name box's
        //      right edge.
        for (const row of [...document.querySelectorAll(".fold-card-head > .fold-card-head-row")].filter(visible)) {
            const name = nameBox(row.parentElement);
            const last = [...row.querySelectorAll(".option-picker, input, textarea, select")].filter(visible).pop() ?? row;
            if (name && !rules.near(rect(last).right, name.right, 0.5)) {
                fail("head row under the name box", row, { right: rect(last).right, name: name.right });
            }
        }

        // 18. CONTENT STARTS AT THE TITLE: under every head with a fold arrow --
        //     a numbered card, section, sub-block or item ("1. Segment",
        //     "2. Customer Relationship") or a titled block with no number
        //     ("Sales Forecast", "Electricity") -- the content starts at
        //     the left edge of the title's text (its number, where it has
        //     one). Fold arrows, grips and "Expand all" are not content.
        //     Named exceptions: a Brand colour or typeface card (its body
        //     under its name box). A table's band heads (a cell, or a cell's own
        //     row) are set by its cells.
        {
            const HEADS = ".fold-card-head, .fold-group-head, .business-engagement-section-head, .business-capability-subsection-head, .financial-cost-group-head, .business-demand-head, .strategy-box-head";
            const aside = element => element.closest(".strategy-box-toggle, .label-arrow, .strategy-drag-handle, .fold-all-toggle, .info-note-panel, .option-picker-list, .month-picker-panel, .business-card-summary");
            for (const arrow of [...document.querySelectorAll(".strategy-box-toggle")].filter(visible)) {
                const head = arrow.closest(HEADS) ?? arrow.parentElement;
                if (!head || head.matches("th, td, tr") || (head.parentElement && head.parentElement.matches("th, td, .brand-style-card"))) {
                    continue;
                }
                // DECLARED: a reference row's fold arrow stands at the RIGHT of its link text (layout-rules 5, "reference column").
                if (arrow.closest(".business-engagement-reference-name-row")) {
                    continue;
                }
                // DECLARED EXCEPTION (layout-rules 7): a founder's card has no arrow column, and its
                // Responsibilities list stands at the card's content edge (the arrow's x), not past the
                // arrow -- checked by the founder-card rule (17e) instead.
                if (head.matches(".business-capability-responsibilities-head") && head.closest(".business-founder-open")) {
                    continue;
                }
                // The title: the first text after the arrow (or, for a card, its number or name box).
                let titleLeft = null;
                const walker = document.createTreeWalker(head, NodeFilter.SHOW_TEXT);
                for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                    if (!node.textContent.trim() || aside(node.parentElement) || node.parentElement.closest("textarea, input, .business-demand-figure, .financial-subtotal")) {
                        continue;
                    }
                    if (arrow.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING) {
                        continue;
                    }
                    const range = document.createRange();
                    range.selectNodeContents(node);
                    const boxes = [...range.getClientRects()].filter(box => box.width > 0);
                    if (boxes.length) {
                        titleLeft = Math.min(...boxes.map(box => box.left));
                        break;
                    }
                }
                if (titleLeft === null) {
                    const name = nameBox(head);
                    titleLeft = name ? name.left : null;
                }
                if (titleLeft === null) {
                    continue;
                }
                const content = [];
                for (let next = head.nextElementSibling; next; next = next.nextElementSibling) {
                    for (const element of [next, ...next.querySelectorAll("*")]) {
                        if (visible(element) && !aside(element)) {
                            content.push(rect(element).left);
                        }
                    }
                }
                if (!content.length) {
                    continue;
                }
                const left = Math.min(...content);
                if (!rules.near(left, titleLeft, 1)) {
                    fail("content starts at the title", head, { content: left, title: titleLeft });
                }
            }
        }

        // 17. A drag grip to what follows it (the fold arrow, or the
        //     number's first character where there is no arrow): the head's
        //     one 8px gap.
        for (const grip of [...document.querySelectorAll(".strategy-drag-handle")].filter(visible)) {
            let next = grip.nextElementSibling;
            while (next && !visible(next)) {
                next = next.nextElementSibling;
            }
            if (!next) {
                continue;
            }
            let left = rect(next).left;
            if (next.matches(".strategy-box-number, .legal-entity-card-number")) {
                const range = document.createRange();
                range.selectNodeContents(next);
                const glyphs = [...range.getClientRects()].filter(box => box.width > 0);
                if (glyphs.length) {
                    left = Math.min(...glyphs.map(box => box.left));
                }
            }
            const gap = left - rect(grip).right;
            if (!rules.near(gap, spec.numberToName, 1)) {
                fail("grip → next gap", grip, { gap, expected: spec.numberToName, next: describe(next) });
            }
        }

        // 14. The card-list adds the rulebook names (and only those): the
        //     cards' whole width, from the cards' left edge to their right
        //     (the list's content width while it has none), label centred.
        for (const button of [...document.querySelectorAll("button.strategy-add-button")].filter(visible)) {
            if (!CARD_LIST_ADDS.includes(button.textContent.trim()) || button.closest(".business-step-add-row")) {
                continue;
            }
            const list = button.parentElement;
            const cards = [...list.children].filter(child => child.matches(CARD) && visible(child)).map(rect);
            const style = getComputedStyle(list);
            const span = cards.length
                ? [Math.min(...cards.map(card => card.left)), Math.max(...cards.map(card => card.right))]
                : [rect(list).left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft), rect(list).right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight)];
            const box = rect(button);
            if (!rules.near(box.left, span[0], 1) || !rules.near(box.right, span[1], 1) || getComputedStyle(button).textAlign !== "center") {
                fail("card-list add spans the cards", button, { button: [box.left, box.right], cards: span, textAlign: getComputedStyle(button).textAlign });
            }
        }

        // 15. A shown bulleted list (.business-engagement-channel-list): the
        //     dot's right edge stands --bullet-gap (12px) from the text.
        for (const item of [...document.querySelectorAll(".business-engagement-channel-list > li")].filter(visible)) {
            const dot = getComputedStyle(item, "::before");
            const range = document.createRange();
            range.selectNodeContents(item);
            const text = range.getClientRects()[0];
            const gap = text ? text.left - (rect(item).left + parseFloat(dot.left) + parseFloat(dot.width)) : 12;
            if (!rules.near(gap, 12, 1)) {
                fail("bullet → text gap", item, { gap, expected: 12 });
            }
        }

        // 19. The Channel resources table (read-only, auto-generated): 12px
        //     (--space-field) from every cell's edge to its text (the name
        //     cell's left edge has the 4px colour stripe besides), and no
        //     sideways scroll inside its box from 1366px wide up.
        for (const wrap of [...document.querySelectorAll(".channel-resource-table-wrap")].filter(visible)) {
            for (const cell of wrap.querySelectorAll("th, td")) {
                const style = getComputedStyle(cell);
                const left = cell.matches("tbody th") ? 16 : 12;
                if (![style.paddingTop, style.paddingRight, style.paddingBottom].every(value => rules.near(parseFloat(value), 12, 0.5)) || !rules.near(parseFloat(style.paddingLeft), left, 0.5)) {
                    fail("channel resources cell margins", cell, { padding: style.padding, expected: 12 });
                    break;
                }
            }
            if (window.innerWidth >= 1366 && wrap.scrollWidth > wrap.clientWidth + 1) {
                fail("channel resources table fits its card", wrap, { scroll: wrap.scrollWidth, width: wrap.clientWidth });
            }

            // The text of every cell of a list column (Channel, Offerings, Journey
            // stages) starts at one x, a single value (indented) or a bullet's item;
            // the Actions cell has no bullets and its "#N" buttons stay on one line.
            const table = wrap.querySelector("table");
            for (const column of [4, 5, 6]) {
                const lefts = [...table.querySelectorAll("tbody tr > :nth-child(" + column + ")")].filter(visible).map(cell => {
                    const item = cell.querySelector(".channel-resource-single, li");
                    return item ? rect(item).left + (item.matches("li") || item.matches(".channel-resource-single") ? parseFloat(getComputedStyle(item).paddingLeft) : 0) : null;
                }).filter(value => value !== null);
                if (lefts.length > 1 && Math.max(...lefts) - Math.min(...lefts) > 1) {
                    fail("channel resources: one text start per column", table, { column, lefts });
                }
            }
            for (const button of [...wrap.querySelectorAll(".channel-resource-action")].filter(visible)) {
                if (button.getClientRects().length !== 1 || rect(button).height > 2 * parseFloat(getComputedStyle(button).fontSize) * 1.4 || button.closest("li")?.matches(".channel-resource-bullets > li")) {
                    fail("channel resources: an action button is one line, no bullet", button, { height: rect(button).height });
                }
            }
        }

        // 16. A Relationship Type's cell: its picker, Purpose and + Add stand a
        //     field gap (12px) apart; its × a cell gap (12px) from the picker.
        for (const cell of [...document.querySelectorAll(".business-relationship-type-cell:not(.business-channel-cell-derived)")].filter(visible)) {
            const parts = [cell.querySelector(".business-channel-pick"), cell.querySelector(".business-relationship-purpose"), cell.querySelector(".business-relationship-add button")]
                .filter(part => part && visible(part)).map(rect);
            parts.slice(1).forEach((below, index) => {
                if (!rules.near(below.top - parts[index].bottom, 12, 1)) {
                    fail("relationship type cells a field gap apart", cell, { gap: below.top - parts[index].bottom, expected: 12 });
                }
            });
            const picker = cell.querySelector(".business-channel-pick .option-picker");
            const remove = cell.querySelector(".business-channel-pick .business-channel-steps button");
            if (picker && remove && !rules.near(rect(remove).left - rect(picker).right, 12, 1)) {
                fail("relationship type picker → × gap", cell, { gap: rect(remove).left - rect(picker).right, expected: 12 });
            }
        }

        // 17. A Customer Engagement reference column (Segment / Profiles /
        //     Offerings): one left edge -- the title's text, every link's text
        //     and every details block's text start at the same x.
        for (const column of [...document.querySelectorAll(".business-engagement-reference-column")].filter(visible)) {
            const left = (element) => {
                const range = document.createRange();
                range.selectNodeContents(element);
                const first = range.getClientRects()[0];
                return first ? first.left : null;
            };
            const title = column.querySelector(".business-foundation-subhead");
            const edge = title ? left(title.querySelector(".business-engagement-reference-number") || title.querySelector(":scope > span:not(.strategy-box-toggle)") || title) : null;
            const parts = [
                ...[...column.querySelectorAll(".business-engagement-reference-name-row > :not(.strategy-box-toggle):not(.info-note)")].map(left),
                ...[...column.querySelectorAll(".business-engagement-reference-label, .business-engagement-reference-text")].map(left)
            ].filter(x => x !== null);
            if (edge !== null && parts.some(x => !rules.near(x, edge, 1))) {
                fail("reference column one left edge", column, { title: edge, parts });
            }
        }

        // 18. A reference link's fold arrow: centred on the link's FIRST line, and
        //     its right edge no further than the column's right edge (12px short
        //     of the next column's hanging rule; the last column's: 12px short of
        //     the Segment card's right side).
        for (const row of [...document.querySelectorAll(".business-engagement-reference-name-row")].filter(visible)) {
            const arrow = row.querySelector(":scope > .strategy-box-toggle");
            const link = row.querySelector(":scope > :not(.strategy-box-toggle)");
            const column = row.closest(".business-engagement-reference-column");
            if (!arrow || !link || !column) continue;
            const range = document.createRange();
            range.selectNodeContents(link);
            const first = range.getClientRects()[0];
            const a = rect(arrow);
            if (first && !rules.near((a.top + a.bottom) / 2, (first.top + first.bottom) / 2, 1)) {
                fail("reference arrow centred on the link's first line", row, { arrow: (a.top + a.bottom) / 2, line: (first.top + first.bottom) / 2 });
            }
            // The last column's limit is the card's right side (inside its border) less 12px.
            const card = column.closest(".business-engagement-input");
            const last = column === column.parentElement.lastElementChild;
            let limit = rect(column).right;
            if (last && card) {
                limit = Math.min(limit, rect(card).right - (parseFloat(getComputedStyle(card).borderRightWidth) || 0) - spec.fieldGap);
            }
            if (a.right > limit + 1) {
                fail("reference arrow within the column's limit", row, { arrow: a.right, limit });
            }
        }

        // 20. A FOLDED CARD IS ONE FIXED HEIGHT (card-folding.css, the flat card lists
        //     that carry .fold-card-fixed; not Customer Engagement, Strategy): the
        //     head whose arrow says it is folded has its written name on one line,
        //     ellipsis-cut (a name carrying an "i" aside), its summary on one line, and
        //     the heads of one kind (same classes, same summary or none) stand equally high.
        {
            const kinds = new Map();
            for (const head of [...document.querySelectorAll(".fold-card-fixed")].filter(visible)) {
                if (!head.querySelector(":scope > .strategy-box-toggle[aria-expanded='false']")) {
                    continue;
                }
                const name = head.querySelector(":scope > .strategy-name-static");
                const summary = head.querySelector(":scope > .business-card-summary");
                if (name && !name.querySelector(".info-note")) {
                    const style = getComputedStyle(name);
                    if (style.whiteSpace !== "nowrap" || style.textOverflow !== "ellipsis" || name.getClientRects().length !== 1 || rect(name).height > 1.5 * parseFloat(style.fontSize) * 1.5 + 18) {
                        fail("a folded card's name is one ellipsis-cut line", name, { whiteSpace: style.whiteSpace, textOverflow: style.textOverflow, height: rect(name).height });
                    }
                }
                if (summary) {
                    const style = getComputedStyle(summary);
                    if (style.whiteSpace !== "nowrap" || style.textOverflow !== "ellipsis" || rect(summary).height > 1.6 * parseFloat(style.fontSize) * 1.5) {
                        fail("a folded card's summary is one ellipsis-cut line", summary, { whiteSpace: style.whiteSpace, textOverflow: style.textOverflow, height: rect(summary).height });
                    }
                }
                const key = head.className + "|" + (summary ? "summary" : "head-only");
                kinds.set(key, [...(kinds.get(key) ?? []), head]);
            }
            for (const heads of kinds.values()) {
                const heights = heads.map(head => rect(head).height);
                if (heads.length > 1 && Math.max(...heights) - Math.min(...heights) > 1) {
                    fail("folded cards of a kind are equally high", heads[0], { heights });
                }
            }
        }

        // 17a. MASTER TILES NEVER CHANGE THEIR SIZES, AND LAYOUT (owner, 2026-11-09; layout rules, section 23): on a page, every
        //      master tile of every chapter (the tiles of a .section-tiles-quad: four, three in the 2 x 2 with its fourth place
        //      empty, two large ones) has one and the same side, min((the box's width - the gap) / 2, its --quad-max-side).
        {
            const masters = [...document.querySelectorAll(".section-tiles-quad")]
                .filter(quad => !quad.closest(".section-tile-dialog, .floating-card-host") && visible(quad));
            const sides = [];
            for (const quad of masters) {
                const style = getComputedStyle(quad);
                const gap = parseFloat(style.getPropertyValue("--space-card")) || spec.fieldGap;
                const most = parseFloat(style.getPropertyValue("--quad-max-side")) || Infinity;
                const inner = quad.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
                // (In the vertical layout from 880px the master tiles stand in one row of four: --quad-across, owner, 2026-11-22 19:37 UTC+2, layout rules section 23.)
                const across = parseFloat(style.getPropertyValue("--quad-across")) || 2;
                const wanted = Math.min((inner - (across - 1) * gap) / across, most);
                for (const tile of [...quad.querySelectorAll(".section-tile[data-tile]")].filter(visible)) {
                    // (offsetWidth: the tile under the pointer is grown on hover, and a rect would read that.)
                    const side = tile.offsetWidth;
                    sides.push(side);
                    if (!rules.near(side, wanted, 1.5)) {
                        fail("a chapter's master tiles are min((the box's width - the gap) / 2, --quad-max-side) a side, whatever their number", tile, { side, wanted });
                    }
                }
            }
            if (sides.length > 1 && Math.max(...sides) - Math.min(...sides) > 1.5) {
                fail("every master tile of every chapter of a page has one side", masters[0], { sides: [...new Set(sides)] });
            }
            // 17b. ONE SIDE ON EVERY PAGE OF A WINDOW (owner, 2026-11-19: "Why did you change the master tiles' size?"): the first side seen at a window size is kept for
            //      the run (sessionStorage), as the arrows' level is (C3), and every later page's master tiles are held to it -- Foundation & Engagement's seven as
            //      Definition's four (326px at 1920 x 1000, 210px at 1366 x 768).
            if (sides.length > 0) {
                const key = "layout-probe-master-side-" + window.innerWidth + "x" + window.innerHeight;
                let seen = null;
                try { seen = sessionStorage.getItem(key); } catch { /* (no storage: the check within the page stands) */ }
                if (seen === null) {
                    try { sessionStorage.setItem(key, String(sides[0])); } catch { /* (as above) */ }
                } else if (Math.abs(sides[0] - Number(seen)) > 1.5) {
                    fail("every page's master tiles have one side in a window", masters[0], { side: sides[0], elsewhere: Number(seen) });
                }
            }
        }

        // 16a. A TILE'S TITLE IS IN CAPITALS, BUT ON A TILE THAT OPENS A FLOATING CARD (owner, 2026-11-20 21:27 UTC+2: "All tile titles are capitalised, except the
        //      tiles that open floated cards"; layout rules section 9, "Tile title"): a card tile (`CardTile`, `.card-tile`: one card, opened floating) keeps its name as written.
        for (const title of [...document.querySelectorAll(".section-tile .section-tile-title")].filter(visible)) {
            const floats = title.closest(".section-tile.card-tile") !== null;
            const transform = getComputedStyle(title).textTransform;
            if (floats ? transform === "uppercase" : transform !== "uppercase") {
                fail(floats ? "a tile that opens a floating card keeps its title as written" : "a tile's title is in capitals", title, { title: title.textContent, transform });
            }
        }

        // 16a2. A TILE'S SYMBOL HAS ONE GAP ABOVE AND BELOW (owner, 2026-11-23 18:29 and 18:30 UTC+2: "The gap above and bellow the capability's and system's symbol
        //       should be the same"; "Across all tiles"): 12px from the title's rule to the symbol; the list under the title stands 12px under it, the symbol's foot.
        for (const mark of [...document.querySelectorAll(".section-tile-title-mark")].filter(visible)) {
            const words = mark.parentElement?.querySelector(".section-tile-title-words");
            if (words && !rules.near(rect(mark).top - rect(words).bottom, 12, 2)) {
                fail("a tile's symbol stands 12px under its title's rule, as the list stands 12px under the symbol", mark, { gap: rect(mark).top - rect(words).bottom });
            }
        }

        // 16b. THE 2 x 2 OF MASTER TILES (layout rules section 23; owner, 2026-11-20 21:01 UTC+2, the Financials): the tiles of one chapter are equal squares on
        //      the shared grid -- one side, two columns and two rows of that side, one gap apart, the first place top left -- so three tiles leave the fourth
        //      place empty and nothing overlaps at rest. (Measured at rest: the probe's own style holds the hover growth back.)
        // (And ONE CHAPTER SIZE ON EVERY PAGE (owner, 2026-11-11 and 2026-11-20 21:33 UTC+2, the Financials: "fix the size of the Financial Tile and its chapter"):
        //  where chapters stand side by side (a window of 1100px and wider than tall: owner, 2026-11-22 09:58 UTC+2, replacing the 1200px line) a chapter of a 2 x 2 is
        //  half the page card less the 12px between two chapters, on every page, one chapter or two; a Segment's chapter, two groups in one frame, is its own kind
        //  (section 13).)
        if (!window.matchMedia("(max-width: 1099px), (orientation: portrait)").matches) {
            const card = document.querySelector(".conversation-card");
            // (THE CHAPTER HUGS ITS TILES (owner, 2026-11-22 20:38 UTC+2, option A): its width is its tiles' -- two sides and the gap -- and its own padding and edge,
            // never more than half the page less 12px. TWO CHAPTERS SIDE BY SIDE ON THE PAGE'S BORDERS (owner, 2026-11-23 16:19 UTC+2: "Fix the layout of all the
            // pages to follow the proper borders"): each is half the page less 6px, the pair's outer edges on the page title's rule.)
            const chapters = [...document.querySelectorAll(".business-foundation-card")].filter(visible).filter(frame => frame.querySelector(".section-tiles-quad") && !frame.closest(".segment-chapter, .section-tile-dialog"));
            for (const frame of chapters) {
                const partner = chapters.find(other => other !== frame && Math.abs(rect(other).top - rect(frame).top) < 2);
                if (partner && card) {
                    // (The pair's room: from the outer edge of one to the outer edge of the other -- the page's width less its rails, 2026-11-23 18:07 UTC+2.)
                    const half = (Math.max(rect(frame).right, rect(partner).right) - Math.min(rect(frame).left, rect(partner).left) - 12) / 2;
                    if (!rules.near(rect(frame).width, half, 3)) {
                        fail("two chapters side by side stand on the page's borders (half the page each, 12px apart)", frame, { width: rect(frame).width, expected: half });
                    }
                    continue;
                }
                const style = getComputedStyle(frame);
                const tiles = [...frame.querySelectorAll(".section-tiles-quad .section-tile[data-tile]")].filter(visible);
                const side = tiles.length > 0 ? tiles[0].offsetWidth : 0;
                const chrome = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0) + (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
                const expected = side > 0 ? 2 * side + 12 + chrome : rect(frame).width;
                const most = card ? (rect(card).width - 12) / 2 : Infinity;
                if (!rules.near(rect(frame).width, expected, 3) || rect(frame).width > most + 2) {
                    fail("a chapter of master tiles hugs them (two sides, the gap, its padding)", frame, { width: rect(frame).width, expected, most });
                }
            }
        }
        for (const quad of [...document.querySelectorAll(".section-tiles-quad > .section-tiles")].filter(visible)) {
            const slots = [...quad.children].filter(slot => slot.matches(".section-tile-slot") && visible(slot)).map(slot => ({ slot, box: rect(slot) }));
            if (slots.length < 2) continue;
            // (Two columns, or the vertical layout's row of four from 880px: --quad-across.)
            const columns = parseFloat(getComputedStyle(quad.parentElement).getPropertyValue("--quad-across")) || 2;
            const side = slots[0].box.width;
            // (12px apart, rows and columns, at EVERY window height: no narrowing with the height; owner, 2026-11-20 21:07 UTC+2.)
            const gap = 12;
            const drawn = getComputedStyle(quad);
            if (!rules.near(parseFloat(drawn.columnGap) || 0, gap, 0.5) || !rules.near(parseFloat(drawn.rowGap) || 0, gap, 0.5)) {
                fail("the master tiles of a chapter are 12px apart at every window height", quad, { columnGap: drawn.columnGap, rowGap: drawn.rowGap });
            }
            slots.forEach(({ slot, box }, at) => {
                const column = at % columns, row = Math.floor(at / columns);
                const x = slots[0].box.left + column * (side + gap), y = slots[0].box.top + row * (side + gap);
                if (!rules.near(box.width, side, 1) || !rules.near(box.height, side, 1) || !rules.near(box.left, x, 1) || !rules.near(box.top, y, 1)) {
                    fail("the master tiles of a chapter are equal squares on the shared 2 x 2 grid (one row of four from 880px in the vertical layout)", slot, { at, width: box.width, height: box.height, left: box.left, top: box.top, x, y });
                }
            });
        }

        // 17. SECTION TILES (docs/08-design/02-layout-rules.md, "Section tiles and dialog"): every
        //     tile is a true square of the one size -- a third of its group's width less the
        //     two gaps (--section-tile-size, never under --section-tile-min), so three across
        //     fill the group -- the tiles of a group are 12px apart and left-aligned, the
        //     title is centred in its tile and wholly inside it, and a card's groups all use
        //     the same size.
        {
            const tiles = [...document.querySelectorAll(".section-tile")].filter(visible);
            const smallest = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--section-tile-min")) || 120;
            const sizes = new Map();
            for (const tile of tiles) {
                // DECLARED: the squeezed row (Inventory, Completed) shows titles only, 57px high: not a square, no list, no anatomy.
                if (tile.closest(".section-tiles-completed[data-squeezed]")) continue;
                // DECLARED: a DIAGRAM tile (the Roadmap) is a category of its own: a wide banner with a large title, no list, not a square of the page tile size.
                if (tile.matches(".section-tile-diagram")) continue;
                const box = rect(tile);
                const holder = tile.closest(".section-tiles-box");
                // The Founders' closed boxes (more than 8 founders) are squares of their own fixed size
                // (--section-box-size); the SUBCATEGORY boxes (a section with several subcategories) are
                // squares sized so the set stands in two rows (checked below, per group); the add box is half
                // their side. Neither is a third of a group's width.
                const founderBox = tile.closest(".section-tiles-founders, .section-tiles-boxes, .card-tile-grid") !== null;
                // (Three across or fewer: a third of the width less two gaps; more across: the width less its gaps over them.)
                const across = Math.max(3, parseFloat(getComputedStyle(tile.parentElement).getPropertyValue("--tile-columns")) || 3);
                const size = holder ? Math.max(smallest, (rect(holder).width - (across - 1) * spec.fieldGap) / across) : box.width;
                if (tile.closest(".section-tiles-founders")) {
                    const boxSize = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--section-box-size")) || 160;
                    if (!rules.near(box.width, box.height, tolerance) || !rules.near(box.width, boxSize, tolerance)) {
                        fail("a founder's box is a square of the shared box size", tile, { width: box.width, height: box.height, boxSize });
                    }
                } else if (founderBox) {
                    if (!rules.near(box.width, box.height, tolerance)) {
                        fail("a subcategory or card box is a square", tile, { width: box.width, height: box.height });
                    }
                } else if (tile.closest(".section-tiles-quad")) {
                    // The four tiles of a page card (2 x 2): squares as large as the card allows, 12px apart (never more than half the width less the gap).
                    const half = (rect(holder).width - spec.fieldGap) / 2;
                    if (!rules.near(box.width, box.height, tolerance) || box.width > half + 1) {
                        fail("the four tiles of a page card are squares, at most half the group's width less the gap", tile, { width: box.width, height: box.height, half });
                    }
                } else if (tile.closest(".section-tiles-completed")) {
                    // (The Inventory and Completed row is no grid of tiles (layout rules section 23, "Every tile is a square"): squeezed into the footer's band, two
                    // rectangles; where the window is tall enough (2560 x 1300), squares of their own side.)
                    if (!tile.closest(".section-tiles-completed[data-squeezed]") && !rules.near(box.width, box.height, tolerance)) {
                        fail("a section tile is a square", tile, { width: box.width, height: box.height });
                    }
                } else if (tile.closest(".section-tiles-small, .business-engagement-section")) {
                    // (Tiles kept at the page's own small size -- 215px -- whatever their number: squares all the same.)
                    if (!rules.near(box.width, box.height, tolerance)) {
                        fail("a section tile is a square", tile, { width: box.width, height: box.height });
                    }
                } else if (!rules.near(box.width, size, tolerance) || !rules.near(box.height, size, tolerance)) {
                    fail("a section tile is a square, a third of its group's width less the gaps", tile, { width: box.width, height: box.height, size });
                }
                if (!founderBox) {
                    const home = tile.closest(".business-foundation-card");
                    sizes.set(home, [...(sizes.get(home) ?? []), box.width]);
                }
                const title = tile.querySelector(".section-tile-title");
                if (title && !tile.classList.contains("section-tile-add")) {
                    // A title that wraps has room between its lines (line-height 1.45 of its size, not
                    // under 1.4), and an "&" never ends a line: it is joined to the next word with a no-break space.
                    {
                        const style = getComputedStyle(title);
                        const lines = new Set([...title.getClientRects()].map(line => Math.round(line.top))).size;
                        const range = document.createRange();
                        range.selectNodeContents(title);
                        const rows = new Set([...range.getClientRects()].map(line => Math.round(line.top))).size;
                        const ratio = (parseFloat(style.lineHeight) || 0) / parseFloat(style.fontSize);
                        if (rows > 1 && ratio < 1.4) {
                            fail("a tile title that wraps has the roomy line height (1.45)", tile, { ratio, rows });
                        }
                        if (/ &( |$)/.test(title.textContent)) {
                            fail("an & in a title is joined to the next word (no-break space)", tile, { text: title.textContent });
                        }
                        void lines;
                    }
                    // TILE ANATOMY (docs/08-design/02-layout-rules.md, "Tile anatomy"): the title is centred across the
                    // square, its first line's centre one third down it (--tile-title-top), underlined by a rule
                    // of its own (a 1px bottom border on the title element); under it the list of what the
                    // section includes (small, muted, bulleted, one line each, inside the square) or, for an
                    // empty section, the "+"; a founder's box / a card box adds its one small line.
                    // (On a page tile the list is laid over the square, in its slot: the tile's button, the list and the "+" are the slot's parts.)
                    const slot = tile.parentElement && tile.parentElement.classList.contains("section-tile-slot") ? tile.parentElement : null;
                    const listOfTile = tile.querySelector(":scope > .section-tile-list") || (slot ? slot.querySelector(":scope > .section-tile-links-layer > .section-tile-list") : null);
                    const below = tile.querySelector(".section-tile-sub") || listOfTile || title;
                    const ink = { left: Math.min(rect(title).left, rect(below).left), right: Math.max(rect(title).right, rect(below).right), top: rect(title).top, bottom: rect(below).bottom };
                    if (ink.left < box.left - tolerance || ink.right > box.right + tolerance || ink.top < box.top - tolerance || ink.bottom > box.bottom + tolerance) {
                        fail("a section tile's title is inside its square", tile, { tile: [box.left, box.top, box.right, box.bottom], title: [ink.left, ink.top, ink.right, ink.bottom] });
                    }
                    const titleBox = rect(title);
                    const aside = Math.abs((titleBox.left + titleBox.right) / 2 - (box.left + box.right) / 2);
                    if (aside > 2) {
                        fail("a section tile's title is centred across its square", tile, { aside });
                    }
                    // THE TITLE'S FIRST LINE STANDS 24px FROM THE SQUARE'S TOP (+ the tile's 1px edge) on every tile of every size (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21): a title of two lines keeps its first line there.
                    // (A dialog's small tiles have it 12px from the top, so four lines of the list fit above the tile's foot: owner, 2026-11-09.)
                    // (A title moved down to end on its row's line (round 14, --tile-title-shift) is measured where it stands of itself.)
                    const firstFromTop = titleBox.top - box.top - (parseFloat(getComputedStyle(tile).getPropertyValue("--tile-title-shift")) || 0);
                    // (A page's square tile holds its title in a band two lines high, 12px under the square's top, the words centred in it (owner, 2026-12-09, round 3:
                    // "It should be enough to cover 2 rows. The gap above the text should be the same as below it"; Design 2 s8, "Tile anatomy"; row tile-title-band-two-lines).)
                    const banded = !!title.querySelector(":scope > .section-tile-title-lines") && getComputedStyle(title).display === "flex";
                    const wantedTop = banded || tile.closest(".section-tile-dialog") ? 13 : 25;
                    // (A tile too small for any line of its list shows none, and its title stands alone on the tile's middle (Design 2 s4, round 14: "a title standing alone
                    // on its tile's middle keeps its own place and band"): the 1366 x 768 window's dialog tiles. The list's checks then have nothing drawn to measure.)
                    const listHidden = !!listOfTile && getComputedStyle(listOfTile).visibility === "hidden";
                    if (!listHidden && Math.abs(firstFromTop - wantedTop) > 2.5) {
                        fail("a tile's title has its first line 24px from the top of the square (12px on a dialog's small tile), whatever the number of lines", tile, { firstFromTop, wanted: wantedTop, tile: box.height });
                    }
                    if (titleBox.top - box.top < 12 - tolerance - 1) {
                        fail("a tile's title is 12px or more from the top of the square", tile, { fromTop: titleBox.top - box.top });
                    }
                    // A MASTER TILE'S TITLE WRAPS BEFORE IT IS CUT (layout rules section 8, "Tile anatomy"; 2026-11-20): cut only after its third line, never on one line.
                    {
                        const style = getComputedStyle(title);
                        const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.45;
                        const shownLines = Math.round((title.clientHeight - (parseFloat(style.paddingBottom) || 0)) / lineHeight);
                        const cutAcross = title.scrollWidth > title.clientWidth + 1;
                        const cutDown = title.scrollHeight > title.clientHeight + 1 && shownLines < 3;
                        // (A Master Tile only: a tile in a dialog keeps its one sliding line, owner 2026-10-15; layout rules section 9.)
                        if (title.closest(".section-tiles-quad") && (cutAcross || cutDown)) {
                            fail("a Master Tile's title wraps before it is cut, three lines at most", tile, { text: title.textContent, shownLines, scrollWidth: title.scrollWidth, width: title.clientWidth });
                        }
                    }
                    {
                        const rule = getComputedStyle(title);
                        if (parseFloat(rule.borderBottomWidth) < 0.5 || rule.borderBottomStyle !== "solid") {
                            fail("a tile's title is underlined by a hairline of its own", tile, { width: rule.borderBottomWidth, style: rule.borderBottomStyle });
                        }
                    }
                    const list = listHidden ? null : listOfTile;
                    if (list) {
                        const listBox = rect(list);
                        const small = tokenPx("--font-small") || 14;
                        if (listBox.top < titleBox.bottom - tolerance || listBox.bottom > box.bottom + tolerance || listBox.left < box.left || listBox.right > box.right) {
                            fail("a tile's list stands under the title, inside the square", tile, { list: [listBox.left, listBox.top, listBox.right, listBox.bottom], tile: [box.left, box.top, box.right, box.bottom], title: titleBox.bottom });
                        }
                        if (Math.abs((listBox.left + listBox.right) / 2 - (box.left + box.right) / 2) > 2.5) {
                            fail("a tile's list block is centred under its title", tile, { list: (listBox.left + listBox.right) / 2, tile: (box.left + box.right) / 2 });
                        }
                        // THE LIST STARTS 12px UNDER THE UNDERLINE of the title AT THE LEAST (it comes up with the lifted title); on a master tile it is centred in the room
                        // under it, so it may stand lower (owner, 2026-11-24 03:14 UTC+2: "place the tile's content ... in the centre of the Tile"; TileList, --list-centre).
                        // (The tile under the pointer grows, and its title's lift is measured on that frame: a pixel more or less, 1.25 here.)
                        const centred = true;
                        if (centred ? listBox.top - titleBox.bottom < spec.fieldGap - 1.25 : !rules.near(listBox.top - titleBox.bottom, spec.fieldGap, 1.25)) {
                            fail("a tile's list starts 12px under the title's underline", tile, { gap: listBox.top - titleBox.bottom });
                        }
                        // (A line of two columns -- a name and its figure -- is drawn by its two parts: the line itself has no box, display: contents.)
                        const items = [...list.children].filter(item => visible(item) || (getComputedStyle(item).display === "contents" && [...item.children].some(visible)));
                        // A list holds EVERY item and scrolls inside its bounds when they do not fit (thin themed scrollbar, no "+N more").
                        // (Not a grid of symbols: it holds only the whole rows that fit (data-symbol-off) and stands open for a symbol's growth and its press area, overflow visible.)
                        const scrolls = !list.hasAttribute("data-symbols") && list.scrollHeight > list.clientHeight + 1;
                        if (scrolls && (getComputedStyle(list).overflowY !== "auto" || !list.hasAttribute("data-scrolls"))) {
                            fail("a tile's list that does not fit scrolls inside its bounds", list, { overflowY: getComputedStyle(list).overflowY });
                        }
                        if (/\+\d+ more/.test(list.textContent)) {
                            fail("a tile's list has no '+N more' item: it scrolls", list, { text: list.textContent });
                        }
                        for (const item of items) {
                            // (A dialog tile's list is the small step, a master tile's the body step: Design 2 s4, "Text sizes by screen group"; owner, 2026-12-12, "Keep the
                            // text in the listed dialogue tiles as it is", "At the Master Tiles (chapter) use the next larger text type".)
                            const wanted = item.closest(".section-tile-dialog") ? small : (tokenPx("--font-body") || 16);
                            if (!rules.near(parseFloat(getComputedStyle(item).fontSize), wanted, 0.5)) {
                                fail("a dialog tile's list is the small step, a master tile's the body step", item, { size: getComputedStyle(item).fontSize, wanted });
                            }
                            // (An item whose text carries a forced break -- "Cooling & Air" / "Conditioning" -- is two lines, each cut by its own ellipsis; no other item breaks.)
                            const broken = item.querySelectorAll(".section-tile-list-line").length;
                            if (!item.closest(".column-tiles-page") && ((!item.closest(".section-tile-list[data-symbols]") && rect(item).height > Math.max(1, broken) * 1.6 * small * 1.45) || (!scrolls && rect(item).bottom > listBox.bottom + tolerance))) {
                                fail("a tile's list items are one line each (two where a forced break is) and inside the list", item, { height: rect(item).height, bottom: rect(item).bottom, list: listBox.bottom });
                            }
                            // (A Master Tile of a page of column tiles may set an answer under its name -- an Offering and its relationship types: layout rules 12,
                            // the owner's points of 2026-11-13 13:56.)
                            if (broken > 1 && !item.closest(".column-tiles-page") && !/^(Cooling & Air|Online Presence)/.test(item.textContent.trim())) {
                                fail("only the named subcategory items break onto a second line", item, { text: item.textContent });
                            }
                        }
                        if (items.length === 0) {
                            fail("a tile's list shows at least one line", tile, {});
                        }
                        const ground = rules.parseColor(getComputedStyle(tile).backgroundColor);
                        const ink = rules.parseColor(getComputedStyle(list).color);
                        if (ground && ink && rules.contrast(ink, ground) < 4.5) {
                            fail("a tile's list text holds 4.5:1 on the tile", tile, { contrast: rules.contrast(ink, ground) });
                        }
                    }
                }
            }
            for (const [home, widths] of sizes) {
                if (Math.max(...widths) - Math.min(...widths) > tolerance) {
                    fail("every group of tiles in a card uses one tile size", home, { sizes: rules.distinct(widths) });
                }
            }
            // SUBCATEGORY BOXES: the boxes and the add box stand in TWO ROWS across the dialog's content
            // width -- ceil(n / 2) columns, the side (width less the gaps) / columns, at most a third of
            // the width and low enough for two rows in the dialog; the add box half that side, at the
            // top left of its cell.
            for (const group of [...document.querySelectorAll(".section-tiles-boxes")].filter(visible)) {
                const all = [...group.querySelectorAll(":scope > .section-tile")].filter(visible);
                const add = all.find(tile => tile.classList.contains("section-tile-add"));
                const boxes = all.filter(tile => tile !== add);
                if (boxes.length === 0) continue;
                const columns = rules.gridColumns(all.length);
                const shapeRows = Math.ceil(all.length / columns);
                const width = rect(group).width;
                const dialog = group.closest(".section-tile-dialog");
                const side = Math.min((width - (columns - 1) * spec.fieldGap) / columns, width / 3, dialog ? (rect(dialog).height - 160 - (shapeRows - 1) * spec.fieldGap) / shapeRows : Infinity);
                const side0 = rect(boxes[0]);
                if (!rules.near(side0.width, side, tolerance + 0.5)) {
                    fail("subcategory boxes take the one shape (a row of up to 3, a 2 x 2 square, else two rows) and the side that fits", group, { side: side0.width, expected: side, columns, n: all.length });
                }
                const tops = rules.distinct(all.map(tile => Math.round(rect(tile).top)));
                if (tops.length !== shapeRows) {
                    fail("subcategory boxes stand in the rows of the one shape", group, { rows: tops.length, expected: shapeRows, n: all.length });
                }
                if (add) {
                    const a = rect(add);
                    if (!rules.near(a.width, side0.width, tolerance + 0.5) || !rules.near(a.height, a.width, tolerance)) {
                        fail("the add box is a square of the other boxes' side", add, { width: a.width, height: a.height, side: side0.width });
                    }
                    if (add !== all[all.length - 1]) {
                        fail("the add box comes after the last subcategory box", add, {});
                    }
                    if (add.getAttribute("aria-label") !== "Add Other") {
                        fail("the add box is named 'Add Other'", add, { label: add.getAttribute("aria-label") });
                    }
                }
            }
            // THE "+" OF AN EMPTY SECTION: under the title, inside the square, centred, 24px, decorative, the tile
            // described as "No items yet"; and only a section that holds no cards shows it.
            for (const tile of [...document.querySelectorAll(".section-tile")].filter(visible)) {
                const plus = tile.querySelector(":scope > .section-tile-empty");
                if (!plus) {
                    continue;
                }
                const title = tile.querySelector(":scope > .section-tile-title");
                const p = rect(plus);
                const t = rect(title);
                const b = rect(tile);
                if (p.top < t.bottom - tolerance) {
                    fail("the + of an empty section stands under the title", tile, { plus: p.top, title: t.bottom });
                }
                if (p.left < b.left || p.right > b.right || p.bottom > b.bottom) {
                    fail("the + of an empty section is inside the tile's square", tile, { plus: [p.left, p.top, p.right, p.bottom], tile: [b.left, b.top, b.right, b.bottom] });
                }
                if (Math.abs((p.left + p.right) / 2 - (t.left + t.right) / 2) > 2) {
                    fail("the + of an empty section is centred under the title", tile, { plus: (p.left + p.right) / 2, title: (t.left + t.right) / 2 });
                }
                if (!rules.near(parseFloat(getComputedStyle(plus).fontSize), 24, 1) || plus.getAttribute("aria-hidden") !== "true") {
                    fail("the + of an empty section is a decorative 24px glyph", tile, { size: getComputedStyle(plus).fontSize, hidden: plus.getAttribute("aria-hidden") });
                }
                const note = tile.querySelector(":scope > .section-tile-empty-note");
                if (!note || note.textContent.trim() !== "No items yet") {
                    fail("an empty section's tile is described as 'No items yet'", tile, {});
                }
                if ((tile.getAttribute("data-holds") || "").trim() !== "") {
                    fail("only a section with no cards shows the +", tile, { holds: tile.getAttribute("data-holds") });
                }
            }
            // THE GREY OF THE FINISHED ONES: the Completed tile is the neutral completed grey (ground and edge), its text grey
            // and still 4.5:1 on that ground; no category hue.
            for (const tile of [...document.querySelectorAll(".section-tile-completed")].filter(visible)) {
                const root = getComputedStyle(document.documentElement);
                const grey = rules.parseColor(getComputedStyle(tile).backgroundColor);
                const edge = rules.parseColor(getComputedStyle(tile).borderTopColor);
                const edgeToken = rules.parseColor((() => { const probe = document.createElement("span"); probe.style.color = "var(--line-completed)"; document.body.append(probe); const colour = getComputedStyle(probe).color; probe.remove(); return colour; })());
                if (!grey || Math.max(...grey) - Math.min(...grey) > 24) {
                    fail("the Completed tile's ground is a neutral grey", tile, { ground: getComputedStyle(tile).backgroundColor });
                }
                // NO STROKE AND NO BORDER: a box's edge is its inset light and shade (--box-inset); a transparent border left a hairline of plain
                // ground outside the shadow, in the opposite tone.
                if (parseFloat(getComputedStyle(tile).borderTopWidth) !== 0 || parseFloat(getComputedStyle(tile).borderLeftWidth) !== 0) {
                    fail("a box has no border at all (its edge is the inset light and shade, with no hairline outside it)", tile, { border: getComputedStyle(tile).borderTopWidth });
                }
                void edge;
                void edgeToken;
                for (const part of tile.querySelectorAll(".section-tile-title, .section-tile-list > li")) {
                    const ink = rules.parseColor(getComputedStyle(part).color);
                    if (grey && ink && rules.contrast(ink, grey) < 4.5) {
                        fail("the Completed tile's text holds 4.5:1 on its grey ground", tile, { contrast: rules.contrast(ink, grey), text: part.textContent });
                        break;
                    }
                }
                void root;
            }
            // CARD TILES (docs/08-design/02-layout-rules.md, "Card tiles"): every grid of cards (a dialog's, the Inventory overlay's) is the ONE card tile (CardTile.tsx),
            // squares of the page tile's own side, 12px apart from the left; the add box half the side, last in the flow, named "Add <item>"; titles 18px unless
            // they are too long for their room (14px); the tile lists at least one line.
            for (const grid of [...document.querySelectorAll(".card-tile-grid")].filter(visible)) {
                const all = [...grid.querySelectorAll(":scope > .card-tile-slot > .section-tile, :scope > .section-tile")].filter(visible);
                const adds = all.filter(tile => tile.classList.contains("card-box-add"));
                const add = adds[0];
                const boxes = all.filter(tile => !adds.includes(tile));
                if (all.length === 0) continue;
                const pageTile = document.querySelector(".answer-columns.business-capability .section-tile-slot:not(.card-tile-slot) > .section-tile");
                // (offsetWidth: the tile under the pointer is grown on hover, and a rect would read that.)
                // (The tile of every dialog is the one a page card of three across would have; the four tiles of a page card are scaled up from it.)
                const quadBox = pageTile ? pageTile.closest(".section-tiles-quad") : null;
                // (THE VERTICAL LAYOUT (layout rules section 23; owner, 2026-11-22 09:58 UTC+2, "Two a row on tablet, one on phone"): where chapters stack, a dialog's
                // grid of cards is two a row, one on a phone (600px and under), each its share of the grid's box (TileGrid, useVerticalAcross).)
                // (Since 2026-11-26 three a row wider than a phone, two on a phone, in the app's own vertical layout query: useVerticalLayout.ts, verticalAcross.)
                const verticalAcross = grid.closest(".capability-overview-scroll") || !window.matchMedia("(max-width: 900px), (orientation: portrait), (max-height: 639px)").matches ? 0 : window.matchMedia("(max-width: 600px)").matches ? 2 : 3;
                const verticalSide = verticalAcross && grid.parentElement ? Math.max(72, (grid.parentElement.clientWidth - (verticalAcross - 1) * spec.fieldGap) / verticalAcross - 0.01) : null;
                const pageSide = verticalSide ?? (quadBox ? Math.floor((quadBox.clientWidth - 2 * spec.fieldGap) / 3 - 0.01) : pageTile ? pageTile.offsetWidth : (boxes.length > 0 ? boxes[0].offsetWidth : null));
                // (A dialog whose page tiles are under 180px keeps three across, filling its width (TileGrid's touchThree: owner, 2026-11-26 17:04 UTC+2, "keep 3 tiles per
                // row"): its tiles are a third of the grid less the two gaps, not the page's side -- the Registrations' 172px against the page's 171px at 1366.)
                const touchThree = !verticalSide && pageSide !== null && pageSide < 180 && grid.closest(".section-tile-dialog") && !grid.closest(".capability-overview-scroll");
                const side = touchThree ? Math.max(72, Math.floor((grid.clientWidth - 2 * spec.fieldGap) / 3)) : pageSide;
                // (The Inventory's tiles fill their row to the last pixel, its last tile 12px before the bar (owner, 2026-11-10): squares of the page tile's side
                // or a little more, never more than one tile and gap shared across the row.)
                const fills = !!grid.closest(".capability-overview-scroll");
                for (const box of boxes) {
                    if (fills && side !== null) {
                        const w = rect(box).width;
                        if (!rules.near(w, rect(box).height, tolerance) || w < side - tolerance || w > side + (side + spec.fieldGap) / Math.max(1, Math.floor((grid.clientWidth + spec.fieldGap) / (side + spec.fieldGap))) + tolerance) {
                            fail("card tiles are squares of the page tile's side", box, { width: w, height: rect(box).height, side, fills });
                        }
                    } else if (side !== null && (!rules.near(rect(box).width, side, tolerance) || !rules.near(rect(box).height, side, tolerance))) {
                        fail("card tiles are squares of the page tile's side", box, { width: rect(box).width, height: rect(box).height, side });
                    }
                    const title = box.querySelector(".section-tile-title");
                    if (title) {
                        const size = parseFloat(getComputedStyle(title).fontSize);
                        // (A title too long for its room takes the small step; in a dialog every tile's does together, and every dialog tile's on a phone: owner,
                        // 2026-12-15, replacing 2026-12-11's item step in every dialog. Design 2 s8, "Tile anatomy".)
                        const smallStep = tokenPx("--font-small") || 14;
                        const phoneDialog = !!box.closest(".section-tile-dialog") && window.matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
                        // (The body step since 2026-12-27: owner, 09:48 UTC+2, "the next lower in the hierarchy"; Design 2 s4.)
                        const bodyStep = tokenPx("--font-body") || 16;
                        if (!rules.near(size, box.hasAttribute("data-title-small") || phoneDialog ? smallStep : bodyStep, 0.5)) {
                            fail("a card tile's title is the body step (the small step where it is too long for its room)", box, { size });
                        }
                        // A CUT TITLE ENDS IN A WHOLE "…" INSIDE ITS CENTRED LINE (Design 2 s9, "Tile title"; owner, 2026-12-27 10:48 UTC+2, "1 and 5 tile title have
                        // different alignment, why?"): words of several that still run past their rows are the browser's clamp, its "…" after the centred line
                        // (leaning right, or clipped at the edge); TileTitle's cutWords leaves them fitting, and every row centred in the title.
                        const words = title.querySelector(":scope > :is(.section-tile-title-lines, .section-tile-title-named)");
                        if (words && words.clientHeight > 0 && words.children.length === 0) {
                            const several = (words.textContent || "").trim().includes(" ");
                            const range = document.createRange();
                            range.selectNodeContents(words);
                            const frame = rect(title);
                            const leaning = [...range.getClientRects()].filter(line => line.width > 0.5).find(line => Math.abs((line.left - frame.left) - (frame.right - line.right)) > 2);
                            if ((several && words.scrollHeight > words.clientHeight + 1) || leaning) {
                                fail("a cut tile title ends in a whole ellipsis inside its centred line", box, { text: words.textContent, scroll: words.scrollHeight, client: words.clientHeight, leaning: leaning ? [leaning.left - frame.left, frame.right - leaning.right] : null });
                            }
                        }
                    }
                    if ((box.closest(".section-tile-slot") || box).querySelectorAll(".section-tile-list > li").length === 0 && !box.closest(".section-tile-completed") && !box.closest(".section-tile-slot-empty") && !box.closest("[data-own]") && !box.hasAttribute("data-own")) {
                        fail("a card tile lists at least one line", box, {});
                    }
                    // THE LIST KEEPS CLEAR OF THE CIRCLES (layout rules section 9, "Card tiles"; the owner's bug report of 2026-11-19): its last line ends 4px above them.
                    const circles = box.closest(".card-tile-slot")?.querySelector(":scope > .card-tile-symbols");
                    const lines = [...(box.closest(".section-tile-slot") || box).querySelectorAll(".section-tile-list > li")].filter(visible);
                    if (circles && visible(circles) && lines.length > 0) {
                        const list = lines[0].parentElement;
                        const lastBottom = Math.min(rect(list).bottom, Math.max(...lines.map(line => rect(line).bottom)));
                        if (lastBottom > rect(circles).top - 4 + tolerance) {
                            fail("a card tile's list keeps clear of its circles", box, { list: lastBottom, circles: rect(circles).top });
                        }
                    }
                }
                for (const row of rules.rowsOf(boxes.map(rect), 2)) {
                    const ordered = row.sort((one, other) => one.left - other.left);
                    for (let at = 1; at < ordered.length; at++) {
                        if (!rules.near(ordered[at].left - ordered[at - 1].right, spec.fieldGap, tolerance)) {
                            fail("card tiles are 12px apart", grid, { gap: ordered[at].left - ordered[at - 1].right });
                        }
                    }
                }
                if (boxes.length > 0 && !rules.near(rect(boxes.sort((one, other) => rect(one).left - rect(other).left)[0]).left, rect(grid).left, tolerance + 1)) {
                    fail("card tiles start at the grid's left edge", grid, { first: rect(boxes[0]).left, grid: rect(grid).left });
                }
                // A DIALOG'S LIST OF CARDS WITH NO ADD BOX is three in a row too (owner, 2026-11-18 00:46: "Place 3 tiles per row, like the other dialogue cards"),
                // where the grid is wide enough for three at the tile size.
                if (!add && !fills && boxes.length > 1 && grid.closest(".card-list") && !grid.closest(".strategy-goal-box")) {
                    const placed = boxes.map(rect);
                    const across = rules.distinct(placed.map(tile => Math.round(tile.left))).length;
                    const wanted = Math.min(3, placed.length);
                    if (wanted * placed[0].width + (wanted - 1) * spec.fieldGap <= rect(grid).width + 1 && across !== wanted) {
                        fail("a dialog's list of cards is three in a row", grid, { across, wanted, n: boxes.length });
                    }
                }
                if (add) {
                    const a = rect(add);
                    if (side !== null && (!rules.near(a.width, side, tolerance + 0.5) || !rules.near(a.height, a.width, tolerance))) {
                        fail("the add box of a list of cards is a square of the tiles' side", add, { width: a.width, height: a.height, side });
                    }
                    // (A grid may end with several add boxes: Resources has "Add Resource" and "Add Workspace".)
                    if (all.indexOf(add) !== all.length - adds.length) {
                        fail("the add box comes after the last card tile", add, {});
                    }
                    // A LIST OF CARDS ONE ADDS TO (layout-rules, "Tile grids"; owner, 2026-11-09): three in a row, the add box in the next free place,
                    // where the grid is wide enough for three at the tile size (a narrower dialog wraps to fewer).
                    if (boxes.length > 0 && !grid.closest(".strategy-goal-box")) {
                        const placedAll = [...boxes, add].map(rect);
                        const across = rules.distinct(placedAll.map(tile => Math.round(tile.left))).length;
                        const wanted = Math.min(3, placedAll.length);
                        const fits = wanted * placedAll[0].width + (wanted - 1) * spec.fieldGap <= rect(grid).width + 1;
                        if (fits && across !== wanted) {
                            fail("a list of cards with an add box is three in a row", grid, { across, wanted, n: boxes.length });
                        }
                        const last = rect(boxes[boxes.length - 1]);
                        const next = boxes.length % 3 === 0 ? null : last.right + spec.fieldGap;
                        if (fits && next !== null && (!rules.near(a.left, next, tolerance + 1) || !rules.near(a.top, last.top, tolerance + 1))) {
                            fail("the add box of a list of cards takes the next free place", add, { left: a.left, top: a.top, expected: [next, last.top] });
                        }
                    }
                    if (!/^Add [A-Z]/.test(add.getAttribute("aria-label") || "")) {
                        fail("the add box is named 'Add <Item>' (title case)", add, { label: add.getAttribute("aria-label") });
                    }
                }
            }
            // THE ONE SHAPE (docs/08-design/02-layout-rules.md, "Tile grids"): every group of tiles on the page is a row of up
            // to 3, exactly 4 a 2 x 2 square, 5 or more two rows (ceil(n / 2) across) -- where the group is wide
            // enough for that many at the tile size (a narrow group wraps to fewer across).
            for (const group of [...document.querySelectorAll(".section-tiles")].filter(visible)) {
                if (group.closest(".section-tile-dialog")) continue;
                const tail = [...group.querySelectorAll(":scope > .section-tile[data-tail], :scope > .section-tile-slot > .section-tile[data-tail]")].filter(visible).map(rect);
                const tiles = [...group.querySelectorAll(":scope > .section-tile:not([data-tail]), :scope > .section-tile-slot > .section-tile:not([data-tail])")].filter(visible).map(rect);
                if (tiles.length === 0) continue;
                const across = rules.distinct(tiles.map(tile => Math.round(tile.left))).length;
                // (A chapter's master tiles in the vertical layout's row of four: four across, three leaving the fourth place empty.)
                const four = parseFloat(getComputedStyle(group.parentElement).getPropertyValue("--quad-across")) === 4;
                const wanted = four ? Math.min(tiles.length, 4) : rules.gridColumns(tiles.length);
                const fitsAll = wanted * tiles[0].width + (wanted - 1) * spec.fieldGap <= rect(group).width + 1;
                if (fitsAll && across !== wanted) {
                    fail("a group of tiles takes the one shape (a row of up to 3, a 2 x 2 square, else two rows)", group, { across, wanted, n: tiles.length });
                }
                // THE DECLARED EXCEPTION (layout-rules 5a): the TAIL tile (Infrastructure's grey Completed tile) is not
                // counted in the shape. It stands in the first free cell of the last row, beside the last tile; with the 2 x 2
                // square (its last row full) in a third column of that row, the first row's third cell empty; with three
                // across or more, on a row of its own under the first column.
                for (const tile of tail) {
                    const place = rules.tailPlacement(tiles.length, wanted);
                    const first = rules.rowsOf(tiles, 2).sort((one, other) => one[0].top - other[0].top);
                    const lastRow = first[first.length - 1];
                    const lastBottom = Math.max(...tiles.map(other => other.bottom));
                    const columnLeft = Math.min(...tiles.map(other => other.left)) + (place.column - 1) * (tiles[0].width + spec.fieldGap);
                    const rowTop = Math.min(...tiles.map(other => other.top)) + (place.row - 1) * (tiles[0].height + spec.fieldGap);
                    void lastRow;
                    void lastBottom;
                    if (fitsAll && (!rules.near(tile.left, columnLeft, tolerance + 1) || !rules.near(tile.top, rowTop, tolerance + 1))) {
                        fail("the tail tile (Completed) stands beside the last tile in the final row, or on a new row when that row is full", group, { left: tile.left, top: tile.top, expected: [columnLeft, rowTop], place });
                    }
                    if (!rules.near(tile.width, tiles[0].width, tolerance) || !rules.near(tile.height, tiles[0].height, tolerance)) {
                        fail("the tail tile is the size of the others", group, { width: tile.width, height: tile.height });
                    }
                }
            }
            // ONE RIGHT EDGE FOR THE WIDE FIELDS OF A CARD'S STACKED COLUMNS (owner, 2026-11-27 15:43 UTC+2, the Organisation on a phone: its first fields ended
            // 12px short of the Legal Form's): where the Organisation's or the Positioning's columns stand one under the other, every field as wide as most of the
            // column ends on one line.
            for (const grid of document.querySelectorAll(".legal-entity-grid-organization.legal-entity-audience")) {
                if (!visible(grid) || getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length !== 1) {
                    continue;
                }
                const width = rect(grid).width;
                // (Not a Survival Budget row's type: the card borrows this grid, but its dropdowns keep the step of their longest option beside the + or x --
                // the probe's "a picker in an opened card is not stretched across it", 2026-12-15 -- so the debt's L ends 4px short of the amounts. Nightly 2026-12-16.)
                const rights = [...grid.querySelectorAll("input.interview-input:not([type=checkbox]):not([type=radio]), textarea.interview-input, .option-picker:not(.survival-row .option-picker)")].filter(visible).map(rect).filter(box => box.width > width * 0.6).map(box => Math.round(box.right));
                if (rights.length > 1 && Math.max(...rights) - Math.min(...rights) > tolerance + 1) {
                    fail("the wide fields of stacked columns end on one right edge", grid, { rights: [...new Set(rights)] });
                }
            }
            for (const group of document.querySelectorAll(".section-tiles")) {
                const boxes = [...group.querySelectorAll(":scope > .section-tile, :scope > .section-tile-slot > .section-tile")].filter(visible).map(rect);
                const rows = rules.rowsOf(boxes, 2).map(row => row.sort((one, other) => one.left - other.left));
                // (THE INVENTORY AND COMPLETED ROW (owner, 2026-11-27 13:46 UTC+2): each under one of the two middle columns of the page's tiles, its edges on
                // theirs, so their gap is those columns' -- the cards' gap where the chapters stand side by side -- and not the tiles' 12px.)
                if (group.closest(".section-tiles-completed")) {
                    const page = [...document.querySelectorAll(".answer-columns.business-capability .section-tile-slot > .section-tile")].filter(visible).map(rect);
                    const columns = [...new Map(page.map(box => [Math.round(box.left), box])).values()].sort((one, other) => one.left - other.left);
                    const middle = Math.max(0, Math.floor(columns.length / 2) - 1);
                    const pair = rows[0] ?? [];
                    if (columns.length >= 2 && pair.length === 2 && pair.some((box, index) => !rules.near(box.left, columns[middle + index].left, tolerance + 1) || !rules.near(box.right, columns[middle + index].right, tolerance + 1))) {
                        fail("Inventory and Completed stand under the two middle columns of tiles, their edges on theirs", group, { pair: pair.map(box => [box.left, box.right]), columns: columns.slice(middle, middle + 2).map(box => [box.left, box.right]) });
                    }
                    continue;
                }
                rows.forEach((row, at) => {
                    for (let index = 1; index < row.length; index++) {
                        if (!rules.near(row[index].left - row[index - 1].right, spec.fieldGap, tolerance)) {
                            fail("section tiles are 12px apart", group, { gap: row[index].left - row[index - 1].right });
                        }
                    }
                    if (at > 0 && !rules.near(row[0].top - rows[at - 1][0].bottom, spec.fieldGap, tolerance)) {
                        fail("section tiles are 12px apart", group, { rowGap: row[0].top - rows[at - 1][0].bottom });
                    }
                    // A group in a dialog is a block centred in it (its boxes left-aligned inside the block: the
                    // first row's first box is the block's left edge); a group on the page is left-aligned.
                    if (!group.closest(".section-tile-dialog, .section-tiles-completed") && !rules.near(row[0].left, rect(group).left, tolerance)) {
                        fail("section tiles are left-aligned in their group", group, { first: row[0].left, group: rect(group).left });
                    }
                    if (at > 0 && group.closest(".section-tile-dialog") && !rules.near(row[0].left, rows[0][0].left, tolerance)) {
                        fail("the boxes of a dialog's grid are left-aligned in their block", group, { first: row[0].left, block: rows[0][0].left });
                    }
                });
            }
        }

        // 17j. A PAGE TILE'S SLOT (docs/08-design/02-layout-rules.md, "Tile anatomy", "Reactions"): the tile's button, its list (a button an
        //      item) and, on the tiles that take new cards, the "+" box all stand INSIDE the square -- nothing of the tile
        //      overflows it; the "+" box is a 36px square 12px from the square's lower right with the list clear of it; the
        //      slot is the tile's size (it is what scales); and at 150% (the hover) the tile stays inside its card's
        //      scrolling body, scaled from the corner, edge or centre its place in the group sets.
        {
            const slots = [...document.querySelectorAll(".section-tile-slot")].filter(visible);
            for (const slot of slots) {
                const tile = slot.querySelector(":scope > .section-tile");
                if (!tile) continue;
                const box = rect(slot);
                if (!rules.near(rect(tile).width, box.width, tolerance) || !rules.near(rect(tile).height, box.height, tolerance)) {
                    fail("a page tile's slot is the tile's size", slot, { slot: [box.width, box.height], tile: [rect(tile).width, rect(tile).height] });
                }
                // (A list with no room is kept at its size but not drawn (TileList, data-no-room: visibility hidden; Design 2 s4 "A tile with too little room"):
                // nothing of it is in the square, so it is not measured -- nightly layout check, 2026-12-11, the tablet's Resources dialog, 36 findings.)
                const drawn = element => visible(element) && getComputedStyle(element).visibility !== "hidden";
                const parts = [...slot.querySelectorAll(".section-tile-title, .section-tile-empty, .section-tile-list, .section-tile-list > li, .section-tile-link, .section-tile-plus")].filter(drawn);
                for (const part of parts) {
                    const inner = rect(part);
                    // (An item of a list that scrolls may lie beyond the list: the list is what must be inside the square.)
                    if (part !== part.closest(".section-tile-list") && part.closest(".section-tile-list[data-scrolls]")) continue;
                    if (inner.left < box.left - tolerance || inner.right > box.right + tolerance || inner.top < box.top - tolerance || inner.bottom > box.bottom + tolerance) {
                        fail("the content of a tile (title, list, items, +) is inside its square, no overflow", part, { part: [inner.left, inner.top, inner.right, inner.bottom], tile: [box.left, box.top, box.right, box.bottom] });
                    }
                }
                // Every item of a list that leads somewhere is a button of its own: one line, inside the list.
                for (const item of slot.querySelectorAll(".section-tile-list > li")) {
                    const control = item.querySelector(":scope > button.section-tile-link");
                    const brokenLines = item.querySelectorAll(".section-tile-list-line").length;
                    if (control && !item.closest(".column-tiles-page") && ((!item.closest(".section-tile-list[data-symbols]") && rect(control).height > Math.max(1, brokenLines) * 1.6 * parseFloat(getComputedStyle(control).fontSize) * 1.45) || rect(control).right > rect(item).right + tolerance)) {
                        fail("a list item's button is one line (two where a forced break is) inside its row", control, { height: rect(control).height });
                    }
                }
                const plus = slot.querySelector(":scope > .section-tile-plus");
                if (plus) {
                    const p = rect(plus);
                    if (!rules.near(p.width, 32, tolerance) || !rules.near(p.height, 32, tolerance)) {
                        fail("a tile's + box is a 32px square", plus, { width: p.width, height: p.height });
                    }
                    if (!rules.near(box.right - p.right, spec.cardPadding, tolerance + 1) || !rules.near(box.bottom - p.bottom, spec.cardPadding, tolerance + 1)) {
                        fail("a tile's + box stands at its lower right, 12px from the edges", plus, { right: box.right - p.right, bottom: box.bottom - p.bottom });
                    }
                    // (FOUR LISTED ITEMS, BESIDE THE "+" (owner, 2026-12-09, item 12; Design 2 s4): the list may run down beside the "+"; a line beside it ends,
                    // by its padding and its ellipsis, 12px before it.)
                    for (const line of [...slot.querySelectorAll(".section-tile-list > li")].filter(drawn)) {
                        const r = rect(line);
                        const list = rect(line.parentElement);
                        const end = r.right - (parseFloat(getComputedStyle(line).paddingRight) || 0);
                        // (A line under its list's foot is not drawn -- the list ends at a whole item -- so only a drawn line counts.)
                        if (r.top < list.bottom - tolerance && Math.min(r.bottom, list.bottom) > p.top + tolerance && r.top < p.bottom - tolerance && end > p.left - 12 + tolerance) {
                            fail("a tile's list stays clear of its + box", plus, { line: end, plus: p.left });
                        }
                    }
                    // (THE EYE TAKES THE SAME CORNER (Design 2 s6, owner 2026-12-27): an Offering's tile carries its eye, .eye-box.section-tile-plus, where
                    // other tiles carry the "+". Size and place are checked above for both. The "+" name and bars are the plus box's own, and the eye
                    // is named for what it switches.)
                    if (plus.classList.contains("eye-box")) {
                        if (!/^Include [A-Z]/.test(plus.getAttribute("aria-label") || "")) {
                            fail("a tile's eye is named 'Include <Item> in the plan'", plus, { label: plus.getAttribute("aria-label") });
                        }
                    } else {
                        if (!/^Add [A-Z][A-Za-z ]* to /.test(plus.getAttribute("aria-label") || "")) {
                            fail("a tile's + box is named 'Add <Item> to <tile>'", plus, { label: plus.getAttribute("aria-label") });
                        }
                        plusBoxChecks(plus, "a tile's + box", fail, rules);
                    }
                }
            }
            // THE HOVER (150%): the aim is taken the way the pointer does (pointerover), the scale applied by hand (a stylesheet's :hover
            // cannot be forced), the scaled rect compared with the scrolling body of the card the tile stands in, then undone.
            const scrolled = new Set();
            // (The window's scroll is given back too: bringing a page tile into view scrolled the page under an open layer, and every later measure read a moved page;
            // layout rules section 18, 2026-11-20.)
            const windowY = window.scrollY;
            for (const slot of slots) {
                const body = slot.closest(".card-scroll");
                if (!body) continue;
                const keep = body.scrollTop;
                slot.scrollIntoView({ block: "nearest" });
                slot.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
                const before = slot.style.cssText;
                slot.style.transition = "none";
                slot.style.transform = "scale(1.5)";
                const grown = rect(slot);
                const room = rect(body);
                const resting = { width: grown.width / 1.5 };
                if (!rules.near(grown.width, resting.width * 1.5, 1)) {
                    fail("a page tile grows to 150%", slot, { width: grown.width });
                }
                if (grown.left < room.left - 0.5 || grown.right > room.right + 0.5 || grown.top < room.top - 0.5 || grown.bottom > room.bottom + 0.5) {
                    fail("a page tile at 150% stays inside its card", slot, { tile: [grown.left, grown.top, grown.right, grown.bottom], card: [room.left, room.top, room.right, room.bottom], origin: slot.style.transformOrigin });
                }
                slot.style.cssText = before;
                // (The pointer leaves: the next stay is aimed afresh.)
                slot.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body }));
                scrolled.add(body);
                void keep;
            }
            for (const body of scrolled) body.scrollTop = 0;
            window.scrollTo(0, windowY);
        }

        // 17b. THE TITLE ARROW (docs/08-design/02-layout-rules.md, "The title arrow"): the column title is
        //      the one label of its card, the card's first row (12px of padding above it, no head
        //      row of its own, nothing in the card folds); the arrow beside it is 24px or more to
        //      hit, 8px after the title's text, centred on the title's line, its glyph the
        //      title's size (three quarters of its font size); the card's content follows the
        //      title row at 12px; an open guidance panel FLOATS (absolutely positioned under the
        //      title, the card's content width, over what is below: it moves nothing).
        {
            for (const arrow of [...document.querySelectorAll(".title-arrow")].filter(visible)) {
                const row = arrow.closest(".card-title-row");
                const heading = row && row.querySelector(".answer-column-label");
                const card = row && row.closest(".business-foundation-card");
                if (!heading || !card) {
                    fail("a title arrow stands beside a card's title", arrow, {});
                    continue;
                }
                const box = rect(arrow);
                const title = rect(heading);
                const text = document.createRange();
                text.selectNodeContents(heading);
                const ink = text.getBoundingClientRect();
                if (box.width < 24 || box.height < 24) {
                    fail("a title arrow is at least 24px to hit", arrow, { width: box.width, height: box.height });
                }
                // (After the title's text -- or after the column's "i", which follows the text at the same gap.)
                const note = row.querySelector(":scope > .info-note");
                const from = note ? note.getBoundingClientRect().right : ink.right;
                if (!rules.near(box.left - from, 8, tolerance + 1)) {
                    fail("a title arrow is 8px after its title's text (and its i)", arrow, { gap: box.left - from });
                }
                if (!rules.near((box.top + box.bottom) / 2, (title.top + title.bottom) / 2, tolerance + 1)) {
                    fail("a title arrow is centred on its title's line", arrow, { arrow: (box.top + box.bottom) / 2, title: (title.top + title.bottom) / 2 });
                }
                const glyph = getComputedStyle(arrow, "::before");
                const open = arrow.getAttribute("aria-expanded") === "true";
                // (The glyph is a wired triangle drawn as a mask over a box: its long side is that box's width open, its height closed.)
                const side = open ? parseFloat(glyph.width) : parseFloat(glyph.height);
                if (!/svg/.test(glyph.maskImage || glyph.webkitMaskImage || "")) {
                    fail("a title arrow is drawn as a wired triangle (a mask), filled under the pointer", arrow, { mask: glyph.maskImage });
                }
                const wanted = parseFloat(getComputedStyle(heading).fontSize) * 0.75;
                if (!rules.near(side, wanted, 1.5)) {
                    fail("a title arrow's glyph is the title's size", arrow, { glyph: side, wanted });
                }
                // Title row: the card's padding (and border) above it; the content 12px under it.
                const edge = rect(card);
                const border = parseFloat(getComputedStyle(card).borderTopWidth) || 1;
                if (!rules.near(rect(row).top - edge.top, spec.cardPadding + border, tolerance + 0.5)) {
                    fail("a card's title is its first row, one card padding from its top", card, { gap: rect(row).top - edge.top });
                }
                const block = row.parentElement;
                const next = block.nextElementSibling;
                // (A card whose body scrolls on its own keeps 6px of padding inside the clip, for the
                // tiles' glow: the content starts 12px under the title all the same.)
                const nextInset = next ? parseFloat(getComputedStyle(next).paddingTop) || 0 : 0;
                if (next && visible(next) && !rules.near(rect(next).top + nextInset - rect(row).bottom, spec.fieldGap, tolerance + 0.5)) {
                    fail("a card's content is 12px under its title", card, { gap: rect(next).top + nextInset - rect(row).bottom });
                }
                const help = document.getElementById(arrow.getAttribute("aria-controls"));
                if (help && visible(help)) {
                    const panel = rect(help);
                    const holder = rect(block);
                    if (getComputedStyle(help).position !== "absolute") {
                        fail("an open guidance floats over the card (absolutely positioned)", help, { position: getComputedStyle(help).position });
                    }
                    if (!rules.near(panel.left, holder.left, tolerance) || !rules.near(panel.right, holder.right, tolerance)) {
                        fail("an open guidance is the card content's width", help, { panel: [panel.left, panel.right], card: [holder.left, holder.right] });
                    }
                    if (!rules.near(panel.top - rect(row).bottom, spec.labelGap, tolerance + 0.5)) {
                        fail("an open guidance hangs 6px under its title", help, { gap: panel.top - rect(row).bottom });
                    }
                    if (!rules.near(holder.height, rect(row).height, tolerance)) {
                        fail("an open guidance takes no room (the title block keeps its height)", help, { block: holder.height, row: rect(row).height });
                    }
                }
            }
            // Side by side (tops level; stacked under 1100px there is nothing to line up), the two
            // cards' first tile rows start at one y; and a card has no head row of its own.
            const cardsOnPage = [...document.querySelectorAll(".answer-columns.business-capability > .business-foundation-card:not(.section-tile-dialog)")].filter(visible);
            const sideBySide = cardsOnPage.length > 1 && Math.abs(rect(cardsOnPage[0]).top - rect(cardsOnPage[1]).top) <= tolerance;
            const firsts = sideBySide
                ? cardsOnPage.map(card => card.querySelector(".section-tile")).filter(Boolean).map(tile => rect(tile).top)
                : [];
            if (firsts.length > 1 && Math.max(...firsts) - Math.min(...firsts) > tolerance) {
                fail("the first tile rows of the two cards start at one y", document.querySelector(".business-capability"), { tops: firsts });
            }
            const head = document.querySelector(".answer-columns.business-capability .business-capability-card-head");
            if (head) {
                fail("the cards of Infrastructure & Capability have no head of their own", head, {});
            }
        }

        // 17d. THE WORKSPACE FORM (docs/08-design/02-layout-rules.md, "The Workspace dialog"): one CARD (the shared
        //      glass ground, 12px padding, 560px wide at most) centred in its dialog and at its top, holding
        //      one form on two columns: a label column as wide as the widest label (no more than 2px
        //      over) and the control column 12px after it; every label at one x, every control at one x,
        //      rows 12px apart (a wrapped label 6px); the pickers HUG their longest option and stand at the
        //      control column's left; the Deposit is a row like the others (tick and label in the label
        //      column, amount and currency on its line in the control column).
        {
            for (const form of [...document.querySelectorAll(".workspace-form")].filter(visible)) {
                const card = form.closest(".workspace-card");
                if (!card) {
                    fail("the workspace form is inside a card", form, {});
                    continue;
                }
                const box = rect(card);
                const holder = card.parentElement ? rect(card.parentElement) : box;
                if (box.width > 560 + tolerance) {
                    fail("the workspace card is 560px wide at most", card, { width: box.width });
                }
                if (!rules.near((box.left + box.right) / 2, (holder.left + holder.right) / 2, tolerance + 0.5)) {
                    fail("the workspace card is centred in its dialog", card, { card: (box.left + box.right) / 2, holder: (holder.left + holder.right) / 2 });
                }
                if (!rules.near(rect(form).left - box.left, spec.cardPadding + 1, 1.5) || !rules.near(box.right - rect(form).right, spec.cardPadding + 1, 1.5)) {
                    fail("the workspace form is a card padding (12px) in from its card", card, { left: rect(form).left - box.left, right: box.right - rect(form).right });
                }
                const fields = [...form.children].filter(visible);
                const controlsAt = [];
                const labelsAt = [];
                const naturals = [];
                const rights = [];
                let previous = null;
                let labelWidth = 0;
                for (const field of fields) {
                    const label = field.children[0];
                    const control = field.children[1];
                    if (label) {
                        labelsAt.push(Math.round(rect(label).left * 2) / 2);
                        labelWidth = Math.max(labelWidth, rect(label).width);
                        const range = document.createRange();
                        range.selectNodeContents(label);
                        naturals.push(range.getBoundingClientRect().width);
                    }
                    if (control) controlsAt.push(Math.round(rect(control).left * 2) / 2);
                    if (previous && !rules.near(rect(field).top - rect(previous).bottom, spec.fieldGap, tolerance + 0.5)) {
                        fail("the workspace form's rows are 12px apart", field, { gap: rect(field).top - rect(previous).bottom });
                    }
                    if (label && control && !rules.near(rect(control).left - rect(label).right, spec.fieldGap, tolerance + 0.5)) {
                        fail("a workspace label is 12px before its control", field, { gap: rect(control).left - rect(label).right });
                    }
                    if (control) {
                        const picker = control.matches(".option-picker") ? control : null;
                        if (picker) {
                            if (!["fill", "fit"].includes(picker.getAttribute("data-size"))) {
                                fail("a workspace picker fills the control column (the widest of them sets it)", picker, { size: picker.getAttribute("data-size") });
                            }
                            rights.push(Math.round(rect(picker).right * 2) / 2);
                        }
                        // The price row (price box, 8px, currency picker) ends where the pickers do.
                        const price = control.matches(".business-capability-price") ? control : null;
                        if (price) {
                            rights.push(Math.round(rect(price).right * 2) / 2);
                            const parts = [...price.children].filter(visible);
                            if (parts.length === 2 && !rules.near(rect(parts[1]).left - rect(parts[0]).right, 8, tolerance + 0.5)) {
                                fail("the price box and its currency are 8px apart", price, { gap: rect(parts[1]).left - rect(parts[0]).right });
                            }
                        }
                        // Deposit: tick and label in the label column, amount and currency on its line; the row is the
                        // control's 45px high ticked or not, so it never moves when clicked.
                        if (field.matches(".optional-field")) {
                            if (!rules.near(rect(field).height, spec.controlHeight, 1)) {
                                fail("the Deposit row is 45px high, ticked or not", field, { height: rect(field).height });
                            }
                            const tick = field.querySelector("input[type=checkbox]");
                            if (tick && !rules.near(rect(tick).left, rect(label).left, tolerance + 1)) {
                                fail("the Deposit's tick stands at the label column's left edge", tick, { tick: rect(tick).left, column: rect(label).left });
                            }
                            const line = [...control.querySelectorAll("input:not([type=checkbox]), .business-capability-deposit-currency")].filter(visible);
                            const centre = (rect(label).top + rect(label).bottom) / 2;
                            for (const part of line) {
                                if (!rules.near((rect(part).top + rect(part).bottom) / 2, centre, 3)) {
                                    fail("the Deposit's amount and currency stand on its label's line", part, { part: (rect(part).top + rect(part).bottom) / 2, label: centre });
                                }
                            }
                        }
                    }
                    previous = field;
                }
                if (rules.distinct(controlsAt).length > 1) {
                    fail("every control of the workspace form starts at one x", form, { x: rules.distinct(controlsAt) });
                }
                if (rules.distinct(rights).length > 1) {
                    fail("every picker and the price row of the workspace form end at one x", form, { x: rules.distinct(rights) });
                }
                if (rules.distinct(labelsAt).length > 1) {
                    fail("every label of the workspace form starts at one x", form, { x: rules.distinct(labelsAt) });
                }
                if (naturals.length > 0 && labelWidth - Math.max(...naturals) > 2 + tolerance) {
                    fail("the workspace label column is as wide as its widest label (and no wider)", form, { column: labelWidth, widest: Math.max(...naturals) });
                }
            }
        }

        // 17e. A FOUNDER'S CARD (the Founders' dialog; layout-rules 5a "A founder's card: one left edge"):
        //      ONE left text edge -- the content edge (card border + 12px padding + the inset + the 26.3px marker column).
        //      The name, the roles' TEXT, the labels, the cells (inputs, pickers), the share line, the
        //      Responsibilities label, the list items' TEXT and "Completed N" all start there; the bullets and
        //      numbers (the head's "1.", the roles' bullets, the list numbers) and the fold arrows hang in
        //      the marker column, at the card's padding edge, to the left of it. The pairs are two equal
        //      columns 12px apart; wrapped list lines align under their first line's text; lists have line
        //      height 1.45 and 6px between items.
        {
            const textLeft = (element) => {
                const range = document.createRange();
                range.selectNodeContents(element);
                return range.getBoundingClientRect().left;
            };
            for (const card of [...document.querySelectorAll(".business-founder-open")].filter(visible)) {
                const style = getComputedStyle(card);
                // (The founder's card is a card like the others since 2026-10-25: its own --founder-marker is 0, so its markers stand at the content edge, the card's padding.)
                const markerValue = parseFloat(style.getPropertyValue("--founder-marker"));
                const marker = Number.isFinite(markerValue) ? markerValue : 26.3;
                const cardLike = marker === 0;
                const content = rect(card).left + (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.paddingLeft) || 0);
                const hang = content - marker;
                const edgeOk = (value, wanted) => rules.near(value, wanted, tolerance + 0.75);
                if ([...card.querySelectorAll(".field-label")].some(label => /^Roles/.test(label.textContent.trim()))) {
                    fail("a founder's card has no Roles label", card, {});
                }
                for (const roleText of card.querySelectorAll(".bullet-list-static-text")) {
                    if (!cardLike && !edgeOk(textLeft(roleText), content)) {
                        fail("a founder's roles (text) start at the card's content edge", roleText, { left: textLeft(roleText), edge: content });
                    }
                }
                for (const bullet of card.querySelectorAll(".bullet-list-static > li")) {
                    if (!edgeOk(rect(bullet).left, hang)) {
                        fail("a founder's bullets hang in the marker column", bullet, { left: rect(bullet).left, marker: hang });
                    }
                }
                const number = card.querySelector(":scope > .strategy-box-head .list-number");
                const name = card.querySelector(":scope > .strategy-box-head .strategy-name-static, :scope > .strategy-box-head textarea");
                // (Or drawn inside its name cell, 10px in, as every card's number is: a founder's floating card in its content box, owner, 2026-11-18 20:20 UTC+2.)
                const numberInName = number && name && rules.near(textLeft(number) - rect(name).left, spec.numberInName ?? 10, tolerance + 0.75);
                if (number && !numberInName && !edgeOk(textLeft(number), hang)) {
                    fail("a founder's head number hangs in the marker column", number, { left: textLeft(number), marker: hang });
                }
                if (name && !cardLike && !edgeOk(name.matches("textarea") ? rect(name).left : textLeft(name), content)) {
                    fail("a founder's name starts at the card's content edge", name, { left: textLeft(name), edge: content });
                }
                // THE HEAD: the number and the name are on one line -- the same vertical centre and the same baseline --
                // and the number ends 8px before the name (a single-digit number in tabular figures).
                if (number && name && !name.matches("textarea")) {
                    const range = (element) => { const r = document.createRange(); r.selectNodeContents(element); return r.getBoundingClientRect(); };
                    const baseline = (element) => {
                        const probe = document.createElement("span");
                        probe.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
                        element.appendChild(probe);
                        const y = probe.getBoundingClientRect().bottom;
                        probe.remove();
                        return y;
                    };
                    const one = range(number);
                    const other = range(name);
                    if (!rules.near((one.top + one.bottom) / 2, (other.top + other.bottom) / 2, 0.75)) {
                        fail("a founder's head number and name share a vertical centre", number, { number: (one.top + one.bottom) / 2, name: (other.top + other.bottom) / 2 });
                    }
                    if (!rules.near(baseline(number), baseline(name), 0.75)) {
                        fail("a founder's head number and name share a baseline", number, { number: baseline(number), name: baseline(name) });
                    }
                    if (!cardLike && /^\d\.$/.test(number.textContent.trim()) && !rules.near(other.left - one.right, 8, 0.75)) {
                        fail("a founder's head number ends 8px before the name", number, { gap: other.left - one.right });
                    }
                }
                // (A label that follows a fold arrow stands where a tick box's words do, 26px from the edge; only the share line is at the edge.)
                for (const label of card.querySelectorAll(cardLike ? ".business-founder-share" : ".business-founder-share, .business-capability-responsibilities-head .business-foundation-label")) {
                    if (visible(label) && !edgeOk(textLeft(label), content)) {
                        fail("a founder's text starts at the card's content edge", label, { left: textLeft(label), edge: content });
                    }
                }
                // THE FOUR CELLS (Salary, Frequency, Working Hrs, Delivery Hrs): one size (--founder-cell wide, 45px high),
                // two columns side by side 12px apart at the LEFT -- the first at the content edge; each label over its cell,
                // left-aligned to it: Salary and Frequency on one line, Working Hrs and Delivery Hrs on TWO; every label inside
                // the card; the labels of a row never touch.
                const grid = card.querySelector(".business-founder-grid");
                if (grid) {
                    // (EACH CELL AT ITS OWN STEP (owner, 2026-12-08; Design 7 VAR019): a number cell the step its field's limits give (Salary S, hours XS), the
                    // Frequency as wide as its longest option (hug). Replaces round 14's one --founder-cell width for all four.)
                    const rootStyle = getComputedStyle(document.documentElement);
                    const stepWidth = { square: "--control-square", xs: "--control-xs", code: "--control-code", s: "--control-s" };
                    const fields = [...grid.children].filter(visible);
                    const controls = fields.map(field => field.querySelector("input, .option-picker")).filter(Boolean);
                    for (const control of controls) {
                        const box = rect(control);
                        const token = control.matches("input.number-cell") ? stepWidth[control.getAttribute("data-size")] : undefined;
                        const cellW = token ? parseFloat(rootStyle.getPropertyValue(token)) : box.width;
                        if (!rules.near(box.width, cellW, tolerance + 0.5) || !rules.near(box.height, spec.controlHeight, 1)) {
                            fail("a founder's cells each at their width step and 45px high", control, { width: box.width, height: box.height, cell: cellW });
                        }
                    }
                    // (A FOUNDER'S FIELD ON ONE ROW -- its label beside its cell, where the row holds them (the Founders dialog's one founder): layout rules section 8, "A
                    // field on one row, its cell at its step"; owner, 2026-11-19 13:34 and 13:45 UTC+2. The pairs' rules below are for the label over its cell.)
                    const besideRow = (control) => { const field = control.closest(".business-founder-grid > *"); const label = field?.firstElementChild; if (!label || label.contains(control)) return false; const l = rect(label), c = rect(control); return l.right <= c.left + 0.5 && l.top < c.bottom && l.bottom > c.top; };
                    const left = controls.filter((control, at) => at % 2 === 0 && !besideRow(control));
                    const right = controls.filter((control, at) => at % 2 === 1 && !besideRow(control));
                    for (const control of left) {
                        if (!edgeOk(rect(control).left, content)) {
                            fail("a founder's left cells start at the card's content edge", control, { left: rect(control).left, edge: content });
                        }
                    }
                    for (const control of right) {
                        if (!cardLike && left.length > 0 && !rules.near(rect(control).left - rect(left[0]).right, spec.fieldGap, tolerance + 0.5)) {
                            fail("a founder's two columns of cells are 12px apart (the right one moved to the left)", control, { gap: rect(control).left - rect(left[0]).right });
                        }
                    }
                    fields.forEach((field, at) => {
                        const label = field.firstElementChild;
                        const control = field.querySelector("input, .option-picker");
                        if (!label || !control) return;
                        // (Lines by height: the "i" button is taller than a line of text.)
                        const lines = rect(label).height > 36 ? 2 : 1;
                        const wanted = at >= 2 && at < 4 ? 2 : 1;
                        if (!cardLike && lines !== wanted) {
                            fail("a founder's Working Hrs and Delivery Hrs labels are two lines, Salary and Frequency one", label, { lines, wanted, at });
                        }
                        const box = rect(label);
                        const cell = rect(control);
                        if (!besideRow(control) && !edgeOk(box.left, cell.left)) {
                            fail("a founder's label is left-aligned to its cell", label, { label: box.left, cell: cell.left });
                        }
                        if (box.left < rect(card).left || box.right > rect(card).right - (parseFloat(style.borderRightWidth) || 0)) {
                            fail("a founder's label stays inside the card", label, { label: [box.left, box.right] });
                        }
                    });
                    for (let at = 0; at + 1 < fields.length; at += 2) {
                        const one = fields[at].firstElementChild;
                        const other = fields[at + 1].firstElementChild;
                        if (one && other && Math.abs(rect(one).top - rect(other).top) < 8 && rect(other).left < rect(one).right - 0.5) {
                            fail("a founder's two labels of a row never touch", one, { first: rect(one).right, second: rect(other).left });
                        }
                    }
                }
                const list = card.querySelector(".business-capability-responsibilities-head ~ div .numbered-list-static");
                if (list) {
                    const items = [...list.querySelectorAll(":scope > li")].filter(visible);
                    // (A two-digit number is wider than the marker column: the column grows and the text follows it, by that much.)
                    const numberColumn = parseFloat(getComputedStyle(list).gridTemplateColumns.split(" ")[0]) || marker;
                    const textEdge = content + Math.max(0, numberColumn - marker);
                    for (const item of items) {
                        const text = item.querySelector(".numbered-list-static-text");
                        if (!edgeOk(rect(item).left, hang)) {
                            fail("a founder's Responsibilities numbers hang in the marker column", item, { left: rect(item).left, marker: hang });
                        }
                        if (text && !cardLike && !edgeOk(textLeft(text), textEdge)) {
                            fail("a founder's Responsibilities text starts at the card's content edge (further right only by a two-digit number)", item, { left: textLeft(text), edge: textEdge });
                        }
                        const lh = parseFloat(getComputedStyle(item).lineHeight) / parseFloat(getComputedStyle(item).fontSize);
                        if (!(lh >= 1.4)) {
                            fail("a founder's list lines have the roomy line height (1.45)", item, { lineHeight: lh });
                        }
                    }
                    for (let at = 1; at < items.length; at++) {
                        const gap = rect(items[at]).top - rect(items[at - 1]).bottom;
                        if (!rules.near(gap, 6, tolerance + 0.5)) {
                            fail("a founder's list items are 6px apart", items[at], { gap });
                        }
                    }
                }
                const roles = [...card.querySelectorAll(".bullet-list-static > li")].filter(visible);
                for (let at = 1; at < roles.length; at++) {
                    const gap = rect(roles[at]).top - rect(roles[at - 1]).bottom;
                    if (!rules.near(gap, 6, tolerance + 0.5)) {
                        fail("a founder's roles are 6px apart", roles[at], { gap });
                    }
                }
                // THE TWO FOLD ARROWS (Responsibilities, Completed) are the STANDARD arrow, one component: the same size
                // (36px, the app's default) and the same reaction (the same classes, so the same hover and focus rules); the
                // GLYPHS (not their boxes) start at the markers' x, as the head number and the bullets do.
                const arrow = card.querySelector(".business-capability-responsibilities-head:not(.business-capability-completed-head) > .strategy-box-toggle");
                const completed = card.querySelector(".business-capability-completed-head > .strategy-box-toggle");
                // (The box does not move when toggled, so the glyph turns about its centre: the closed glyph's left edge is the markers' x, the
                // open one's 3.5px further left.)
                const glyphLeft = (button) => {
                    const closed = button.getAttribute("aria-expanded") !== "true";
                    const glyph = getComputedStyle(button, "::before");
                    const width = closed ? 11 : parseFloat(glyph.width);
                    return rect(button).left + (rect(button).width - width) / 2 + (closed ? 0 : 3.5);
                };
                for (const button of [arrow, completed]) {
                    if (!button) continue;
                    if (!rules.near(rect(button).width, 36, 0.5) || !rules.near(rect(button).height, 36, 0.5)) {
                        fail("a founder's fold arrow keeps the standard 36px size", button, { width: rect(button).width, height: rect(button).height });
                    }
                    if (!edgeOk(glyphLeft(button), hang)) {
                        fail("a founder's fold arrow starts at the markers' x (numbers, bullets)", button, { glyph: glyphLeft(button), marker: hang });
                    }
                    // (Its focus ring, 4px of glow, stays inside the card.)
                    if (rect(button).left - 4 < rect(card).left - 0.5) {
                        fail("a founder's fold arrow keeps its focus ring inside the card", button, { left: rect(button).left, card: rect(card).left });
                    }
                }
                if (arrow && completed) {
                    const one = getComputedStyle(arrow);
                    const other = getComputedStyle(completed);
                    if (arrow.className !== completed.className.replace(/\s+/g, " ") && arrow.className.split(" ")[0] !== completed.className.split(" ")[0]) {
                        fail("a founder's two fold arrows are the same control", completed, { arrow: arrow.className, completed: completed.className });
                    }
                    if (one.borderRadius !== other.borderRadius || one.backgroundColor !== other.backgroundColor) {
                        fail("a founder's two fold arrows are drawn alike", completed, { arrow: [one.borderRadius, one.backgroundColor], completed: [other.borderRadius, other.backgroundColor] });
                    }
                }
                const completedLabel = card.querySelector(".business-capability-completed-head .business-foundation-label");
                if (completedLabel && !cardLike && !edgeOk(textLeft(completedLabel), content)) {
                    fail("a founder's Completed label starts at the card's content edge", completedLabel, { left: textLeft(completedLabel), edge: content });
                }
            }
        }

        // 17e2. THE HEADER STANDS ABOVE THE LAYERS (docs/08-design/02-layout-rules.md, "The header over the layers"): with a dialog or floating card open the app header
        //       is not inert, not covered (the element at its centre is the header's own) and not dimmed.
        {
            const header = document.querySelector(".app-header");
            if (header && document.querySelector(".section-tile-overlay")) {
                const box = header.getBoundingClientRect();
                const at = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
                if (header.closest("[inert]")) {
                    fail("the header is never inert", header, {});
                }
                // (Where the page's title stands in the header -- a tablet upright, a small laptop: Design 2 s4, "The page title in the header" -- the title and the
                // System's name drawn there are the header's own row, not a layer over it: nightly check, 2026-12-11, 76 findings at 768 with a card open.)
                const titleRow = at && at.closest(".interview-header") && (() => { const own = at.getBoundingClientRect(); return own.top >= box.top - 1 && own.bottom <= box.bottom + 1; })();
                if (!at || (!header.contains(at) && !titleRow)) {
                    fail("the header is never covered by a layer", header, { covering: at && (at.className || at.tagName) });
                }
            }
        }

        // 17f. THE CONTENT OF A DIALOG IS CENTRED, AT THE TOP (docs/08-design/02-layout-rules.md, "Section tiles and
        //      dialog"): the block of a dialog's content -- a grid of tiles or boxes (its boxes left-aligned
        //      inside the block), the open card, the workspace card, a founder's cards, an empty message --
        //      is centred across the dialog's body (the same room left and right) and starts at the top,
        //      not in the middle of the body's height.
        {
            for (const dialog of [...document.querySelectorAll(".section-tile-dialog")].filter(visible)) {
                const body = dialog.querySelector(".section-tile-dialog-body");
                if (!body) continue;
                const inner = rect(body);
                const left = inner.left + 6;
                const right = inner.right - 6;
                const scrolls = body.scrollHeight > body.clientHeight + 1;
                const blocks = [
                    ...dialog.querySelectorAll(".card-tile-grid, .section-tiles-boxes, .workspace-card, .card-box-open, .founder-row, .section-tile-dialog-body > div > .business-foundation-empty")
                ].filter(visible);
                for (const block of blocks) {
                    // The grids: their tracks (the boxes), not the container the grid fills.
                    const parts = block.matches(".card-tile-grid, .section-tiles-boxes")
                        ? [...block.querySelectorAll(":scope > .section-tile, :scope > .card-tile-slot > .section-tile")].filter(visible)
                        : block.matches(".founder-row") ? [...block.children].filter(visible) : [block];
                    if (parts.length === 0) continue;
                    let first = Math.min(...parts.map(part => rect(part).left));
                    let last = Math.max(...parts.map(part => rect(part).right));
                    if (block.matches(".card-tile-grid, .section-tiles-boxes")) {
                        const columns = getComputedStyle(block).gridTemplateColumns.split(" ").length;
                        const side = rect(parts[0]).width;
                        last = first + columns * side + (columns - 1) * spec.fieldGap;
                    }
                    // (A grid of card tiles stands from the left, as the page's tiles do: it is not centred.)
                    if (!block.matches(".card-tile-grid") && Math.abs((first - left) - (right - last)) > 3) {
                        fail("the content of a dialog is centred across it", block, { left: first - left, right: right - last });
                    }
                    const topGap = Math.min(...parts.map(part => rect(part).top)) - inner.top;
                    // (The dialog's content starts at its top where its FIRST block does: a block under another is not the start.)
                    if (!scrolls && topGap > 120 && !blocks.some(other => other !== block && rect(other).top < rect(block).top - 0.5)
                        // (Nor where the dialog's own content, a section with its heading and capacity, stands above the block.)
                        && ![...body.querySelectorAll("*")].some(above => !above.contains(block) && !block.contains(above) && visible(above) && rect(above).height > 20 && rect(above).bottom <= rect(block).top + 0.5)) {
                        fail("the content of a dialog starts at its top (not in the middle)", block, { fromTop: topGap, body: inner.height });
                    }
                }
            }
        }

        // 17g. TITLE SIZES OF PAGE 3 (docs/08-design/02-layout-rules.md, "Title sizes"): the type scale only, and a
        //      hierarchy -- page title 36, column title 28, dialog title and section heading 24, tile and
        //      box titles, subcategory headings and card names 18 (14 in a card box under 120px).
        {
            const scale = name => tokenPx(name);
            const size = element => parseFloat(getComputedStyle(element).fontSize);
            const h1 = scale("--font-h1") || 36;
            const h2 = scale("--font-h2") || 28;
            const h3 = scale("--font-h3") || 24;
            const body = scale("--font-body") || 18;
            const item = scale("--font-item") || 18;
            const expect = (elements, wanted, what) => {
                for (const element of elements.filter(visible)) {
                    if (!rules.near(size(element), wanted, 0.5)) {
                        fail(what, element, { size: size(element), wanted });
                    }
                }
            };
            expect([...document.querySelectorAll(".interview-header h1")], h1, "the page title is the h1 size (36)");
            expect([...document.querySelectorAll(".business-capability > .business-foundation-card:not(.section-tile-dialog) .answer-column-label")], h2, "a column title is the h2 size (28)");
            expect([...document.querySelectorAll(".business-capability-tiles-section > .business-engagement-section-head .field-group-title")].filter(title => !title.closest(".column-tiles-page")), h3, "a section heading is the h3 size (24)");
            expect([...document.querySelectorAll(".section-tile-dialog-body > div > .business-engagement-section-head .field-group-title")], h3, "a dialog title is the h3 size (24), never smaller than the tile that opened it");
            // (A dialog's tiles keep the item step even where a title is too long: owner, 2026-12-11; Design 2 s9 "Tile anatomy".)
            // (Since 2026-12-15 a dialog's tiles take the small step all together where one title is too long, and on a phone always: Design 2 s8, "Tile anatomy".)
            const phoneNow = window.matchMedia("(max-width: 600px), (orientation: landscape) and (max-height: 479px)").matches;
            expect([...document.querySelectorAll(".section-tile:not(.card-tile):not([data-title-small]) .section-tile-title:not(.card-box-add-words)")].filter(title => !title.closest(".section-tile-add, .section-tile-diagram, .section-tiles-completed[data-squeezed]") && !(phoneNow && title.closest(".section-tile-dialog"))), body, "a tile title is the body step (owner, 2026-12-27)");
            expect([...document.querySelectorAll(".section-tile[data-title-small] .section-tile-title")], scale("--font-small") || 14, "a title too long for its room is the small size (14), in a dialog every title with it");
            expect([...document.querySelectorAll(".section-tile-dialog .section-tile-list > li")], scale("--font-small") || 14, "a dialog tile's list is the small step");
            expect([...document.querySelectorAll(".section-tile-list > li")].filter(line => !line.closest(".section-tile-dialog")), body, "a master tile's list is the body step");
            expect([...document.querySelectorAll(".section-tile-empty, .section-tile-add-plus")], h3, "the + of an empty section and of an add box is the h3 size (24)");
            expect([...document.querySelectorAll(".card-box-add-words")], scale("--font-small") || 14, "an add box's words are the small size (14)");
            expect([...document.querySelectorAll(".section-tile-dialog .business-capability-subhead")], body, "a subcategory heading is the body size (18)");
            expect([...document.querySelectorAll(".section-tile-dialog textarea.card-name-input")], body, "a card's name is the body size (18)");
            const columnTitle = document.querySelector(".business-capability > .business-foundation-card:not(.section-tile-dialog) .answer-column-label");
            const sectionHeading = document.querySelector(".business-capability-tiles-section > .business-engagement-section-head .field-group-title");
            const tileTitle = document.querySelector(".section-tile:not(.card-tile) .section-tile-title");
            if (columnTitle && sectionHeading && !(size(columnTitle) > size(sectionHeading))) {
                fail("the column title is larger than a section heading", columnTitle, { column: size(columnTitle), section: size(sectionHeading) });
            }
            if (sectionHeading && tileTitle && !(size(sectionHeading) > size(tileTitle))) {
                fail("a section heading is larger than a tile title", sectionHeading, { section: size(sectionHeading), tile: size(tileTitle) });
            }
        }

        // 17h. THE DIALOG HEADER (docs/08-design/02-layout-rules.md, "The dialog header"): the views opened in a dialog follow the title
        //      on the SAME line, after a slash (8px either side), the names regular and muted; one line high; a fixed
        //      subcategory has no head row of its own (an Other one keeps its name box).
        {
            for (const heading of [...document.querySelectorAll(".section-tile-dialog .dialog-heading")].filter(visible)) {
                const line = heading.querySelector(".dialog-heading-line");
                const title = heading.querySelector(".dialog-heading-title");
                if (!line || !title) continue;
                if (rect(line).height > 1.6 * parseFloat(getComputedStyle(title).fontSize) * 1.3) {
                    fail("a dialog's header is one line (the views follow the title after a slash)", heading, { height: rect(line).height });
                }
                for (const slash of heading.querySelectorAll(".dialog-heading-slash")) {
                    const before = slash.previousElementSibling;
                    const after = slash.nextElementSibling;
                    // (The slashes after the first are set closer, 6px, so a long path fits; the first is 8px.)
                    const gap = slash.matches(".dialog-heading-slash-trail") ? 6 : 8;
                    if (before && !rules.near(rect(slash).left - rect(before).right, gap, tolerance + 0.5)) {
                        fail("a header's slash is " + gap + "px after the name before it", slash, { gap: rect(slash).left - rect(before).right });
                    }
                    if (after && !rules.near(rect(after).left - rect(slash).right, gap, tolerance + 0.5)) {
                        fail("a header's slash is " + gap + "px before the name after it", slash, { gap: rect(after).left - rect(slash).right });
                    }
                }
                // (ONE HEADER AS DEEP AS THE USER GOES (owner, 2026-12-09: "All the dialogue cards headers should look the same, as deeper the user goes"; "In bold
                // should be the current part of the dialogue card, not the 1st one"): every name of the trail is the title's size; the current one bold, the
                // ones before it regular; walk row "dialog-header-one-style".)
                const titleSize = parseFloat(getComputedStyle(heading.querySelector(".dialog-heading-title") ?? heading).fontSize);
                for (const sub of heading.querySelectorAll(".dialog-heading-sub")) {
                    const current = sub.matches(".dialog-heading-current");
                    const weight = parseInt(getComputedStyle(sub).fontWeight, 10);
                    if (current ? weight < 600 : weight > 500) {
                        fail(current ? "a header's current name is bold" : "a header's earlier name is regular weight", sub, { weight: getComputedStyle(sub).fontWeight });
                    }
                    if (!rules.near(parseFloat(getComputedStyle(sub).fontSize), titleSize, 0.5)) {
                        fail("a header's names are the title's size", sub, { size: getComputedStyle(sub).fontSize, title: titleSize });
                    }
                }
            }
            for (const head of [...document.querySelectorAll(".section-tile-dialog .business-capability-subsection-head")].filter(visible)) {
                if (!head.querySelector("input.business-capability-subsection-name")) {
                    fail("only an added subsection has a head row of its own (a fixed one is named in the header)", head, {});
                }
            }
        }

        // 17i. THE OPENED CARD (docs/08-design/02-layout-rules.md, "The opened card"): 480px at most; nothing stretched -- a currency hugging its code, a
        //      picker hugging its longest option (never across the card); the COST ROW ([Qty] [Price] [currency] ... [Frequency]): the Qty as wide as
        //      its label's column (the XS step, 80px), 12px between Qty, Price and currency, the currency's left edge the side pickers' (Status's, Responsible's),
        //      the Frequency's right edge the name cell's.
        {
            const onCardGrid = node => {
                const field = node.matches(".business-capability-cost-row") ? node.querySelector(":scope > .business-foundation-field") : node.closest(".business-capability-cost-row > .business-foundation-field");
                return Boolean(node.closest(".floating-card-body")) && Boolean(field) && getComputedStyle(field).display === "grid";
            };
            for (const card of [...document.querySelectorAll(".card-box-open > *")].filter(visible)) {
                const box = rect(card);
                const holder = rect(card.parentElement);
                if (box.width > (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--open-card-width")) || 480) + tolerance) {
                    fail("an opened card is 480px wide at most", card, { width: box.width });
                }
                const content = box.width - 2 * (spec.cardPadding + 1);
                for (const input of card.querySelectorAll("input.interview-input:not([type=checkbox])")) {
                    if (!visible(input)) continue;
                    const label = (input.getAttribute("aria-label") || "").toLowerCase();
                    const width = rect(input).width;
                    // (A floated card's cost row stands on the card's grid (Design 2 s4, "One grid in a floated card", 2026-12-09): each field a side-label row, its
                    // cell at its own step from the control column; checked by the walk's "floated-card-grid". The rules below are the opened card's own row.)
                    if (/ quantity$/.test(label) && !onCardGrid(input)) {
                        const column = input.closest(".business-foundation-field");
                        // (The XS step, 80px: 4 whole digits or 999.99 of a unit that can be split; owner, 2026-12-12, Design 2 s4 "Units and counts".)
                        if (!rules.near(width, 80, tolerance + 0.5) || (column && !rules.near(width, rect(column).width, tolerance + 0.5))) {
                            fail("a card's Qty is as wide as its label's column (the XS step, 80px)", input, { width, column: column ? rect(column).width : null });
                        }
                        if (column && column.querySelector(".field-label") && column.querySelector(".field-label").textContent.trim() !== "Qty") {
                            fail("a Resource's Qty field is labelled Qty", input, { label: column.querySelector(".field-label").textContent });
                        }
                    }
                }
                for (const picker of card.querySelectorAll(".option-picker")) {
                    if (!visible(picker)) continue;
                    // A dropdown that is the ONLY control in its row takes the row (OptionPicker `alone`, data-size "full"; or `fill="fit"`, which fills its column by
                    // design, as the Responsible founder's): not stretched, filled on purpose.
                    const alone = ["full", "fit"].includes(picker.getAttribute("data-size")) && picker.parentElement && ![...picker.parentElement.querySelectorAll("input:not([type=checkbox]):not([type=file]), textarea, select, .date-cell, .month-picker, .option-picker")].some(other => other !== picker && !picker.contains(other));
                    if (alone) continue;
                    if (picker.getAttribute("data-size") === "full" || (picker.getAttribute("data-size") !== "hug" && rect(picker).width > 0.9 * content)) {
                        fail("a picker in an opened card is not stretched across it", picker, { width: rect(picker).width, size: picker.getAttribute("data-size") });
                    }
                }
                const row = card.querySelector(".business-capability-cost-row");
                if (row && visible(row) && !onCardGrid(row)) {
                    const name = card.querySelector("textarea.card-name-input") || card.querySelector(".strategy-box-head > .strategy-name-static");
                    const price = row.querySelector("input[aria-label$=' price'], input[aria-label*=' price (']");
                    const qty = row.querySelector("input[aria-label$=' quantity']");
                    const frequency = [...row.querySelectorAll(".option-picker-trigger")].filter(trigger => /payment frequency| charged$/.test(trigger.getAttribute("aria-label") || "")).pop();
                    // The side pickers (Status's, Responsible's) of the card: where the Frequency's left edge stands (the currency is in the Price's label, Research 15).
                    // (A side row whose list stands under its label (data-control-under, side-row.css) has no picker beside a label: it is not one of them.)
                    const side = card.querySelector(".business-field-side:not([data-control-under]) .option-picker-trigger, .business-field-side:not([data-control-under]) .business-capability-automatic");
                    const stacked = frequency && price && rect(frequency).top > rect(price).bottom + 4;
                    // (In a card of bands too: what stands in a band ends at the name cell's right edge, the x column clear; owner's screenshot, 2026-11-19 00:45 UTC+2.)
                    const edgeRight = name && rect(name).right;
                    if (name && frequency && !stacked && !rules.near(rect(frequency).right, edgeRight, tolerance + 0.75)) {
                        fail("the Frequency's right edge is the name cell's", frequency, { frequency: rect(frequency).right, name: edgeRight });
                    }
                    // (With a Qty the Price keeps the Code step and the Frequency follows it 12px after, past the side pickers' edge: Design 2 s11, the cost row, owner
                    // 2026-12-12. The 12px after the Price is checked below.)
                    if (side && frequency && !stacked && !qty && !rules.near(rect(frequency).left, rect(side).left, tolerance + 0.75)) {
                        fail("the Frequency's left edge is the side pickers' (Status's, Responsible's)", frequency, { frequency: rect(frequency).left, side: rect(side).left });
                    }
                    if (price && frequency && !stacked && !rules.near(rect(frequency).left - rect(price).right, spec.fieldGap, tolerance + 0.75)) {
                        fail("the Price ends 12px before the Frequency", price, { gap: rect(frequency).left - rect(price).right });
                    }
                    if (qty && price && !rules.near(rect(price).left - rect(qty).right, spec.fieldGap, tolerance + 0.75)) {
                        fail("the Price starts 12px after the Qty", price, { gap: rect(price).left - rect(qty).right });
                    }
                    if (name && price && !qty && !rules.near(rect(price).left, rect(name).left, tolerance + 0.75)) {
                        fail("the Price starts at the name cell's left edge", price, { price: rect(price).left, name: rect(name).left });
                    }
                }
                if (!rules.near((box.left + box.right) / 2, (holder.left + holder.right) / 2, tolerance + 1)) {
                    fail("an opened card is centred in its dialog", card, { card: (box.left + box.right) / 2, holder: (holder.left + holder.right) / 2 });
                }
            }
        }

        // 17c. PAGE 3 SCROLLS IN ITS CARDS (docs/08-design/02-layout-rules.md, "Section tiles and dialog"): with the
        //      two cards side by side (a window from 1212px wide, 560px high) the PAGE does not scroll
        //      and its heading, the footer and each card's title row stay put; each card's body
        //      (.card-scroll) scrolls on its own below the title row (its clip edge is under the
        //      title block, nothing shows behind or over the title), the card standing between
        //      the heading's underline (12px under it) and the footer (12px above it). Offering's
        //      Capability needs no bar in a window 900px high or more. Not in a dialog.
        {
            const cards = [...document.querySelectorAll(".business-capability > .business-foundation-card:not(.section-tile-dialog)")].filter(visible);
            const bodies = cards.map(card => card.querySelector(":scope > .card-scroll")).filter(Boolean);
            const fixed = bodies.length > 1 && window.innerWidth >= 1212 && window.innerHeight >= 560 &&
                Math.abs(rect(cards[0]).top - rect(cards[1]).top) <= tolerance;
            if (fixed) {
                const underline = document.querySelector(".interview-divider");
                const footer = document.querySelector(".workspace-footer");
                const root = document.documentElement;
                // (Page 3 GROWS DOWN where its tiles do not fit: the page scrolls and no card scrolls inside -- no rule keeps it to the window.)
                cards.forEach((card, at) => {
                    const body = bodies[at];
                    const block = card.querySelector(":scope > .card-title-block");
                    const style = getComputedStyle(body);
                    if (style.overflowY !== "visible") {
                        fail("a card's body does not scroll on its own (a card grows down)", card, { overflowY: style.overflowY });
                    }
                    if (block && rect(body).top < rect(block).bottom - tolerance) {
                        fail("a card's scrolling body starts under its title row (nothing behind the title)", card, { body: rect(body).top, title: rect(block).bottom });
                    }
                    if (underline && !rules.near(rect(card).top - underline.getBoundingClientRect().bottom, spec.fieldGap, tolerance + 0.5)) {
                        fail("a card starts 12px under the page heading's underline", card, { gap: rect(card).top - underline.getBoundingClientRect().bottom });
                    }
                    if (footer && rect(card).bottom > footer.getBoundingClientRect().top - spec.fieldGap + tolerance + 0.5) {
                        fail("a card ends 12px above the footer at the lowest", card, { bottom: rect(card).bottom, footer: footer.getBoundingClientRect().top });
                    }
                    // (While they are two rows: with six tiles the grey Completed tile makes a third row, and the body scrolls to it.)
                    const rowsOfTiles = new Set([...body.querySelectorAll(".section-tile-slot")].map(slot => slot.getAttribute("data-row"))).size;
                    if (at === 1 && !document.querySelector(".section-tiles-completed") && rowsOfTiles <= 2 && window.innerHeight >= 900 && body.scrollHeight > body.clientHeight + 1) {
                        fail("Offering's Capability shows all its tiles without a bar in a window 900px high or more (two rows of tiles)", card, { scrollHeight: body.scrollHeight, clientHeight: body.clientHeight });
                    }
                });
            }
        }

        // 18. THE ACTIVITY CARD (docs/08-design/02-layout-rules.md, 5a "The Activity card"): the Performer's label and its dropdown on one line, 12px apart, the dropdown
        //     running to the right edge of the name cell above it; the "+" (first row) or the x (the rows after) in the x's column, the x's size
        //     (32px), centred on the dropdown; the Responsible's dropdown at the Performer's x; Completed's tick at the other ticks' x; a child
        //     has no name cell and no x; a finished activity is frozen but for its Completed tick.
        for (const card of [...document.querySelectorAll(".business-capability-activity")].filter(visible)) {
            const name = card.querySelector("textarea.card-name-input") || card.querySelector(".business-capability-child-name");
            const head = card.querySelector(".business-capability-activity-head");
            const remove = head && head.querySelector(".strategy-box-remove");
            const rows = [...card.querySelectorAll(".business-capability-performer:not(.business-capability-resource-row)")].filter(visible);
            const label = card.querySelector(".business-capability-performer-field > .business-foundation-label");
            if (name && rows.length > 0) {
                const picker = rows[0].querySelector(".option-picker");
                // (Where a performer is a partner or a supplier, the row holds the link symbol's place, 8px after the dropdown: the dropdown ends that much earlier, in every row.)
                // (The link symbol stands BEFORE the dropdown now, between the label and it: only a symbol or spacer AFTER the dropdown takes room from it.)
                // (A Team row with hours holds the hours cell, or its spacer, after the dropdown too, 8px apart: the dropdown ends before both, in every row.)
                const after = rows.map(row => [...row.querySelectorAll(":scope > .business-link-symbol, :scope > .business-capability-row-spacer, :scope > .business-capability-performer-hours")]
                    .filter(node => picker && rect(node).width > 0 && rect(node).left >= rect(picker).right - 1)
                    .reduce((sum, node) => sum + rect(node).width + 8, 0));
                const wanted = rect(name).right - Math.max(0, ...after);
                if (picker && !rules.near(rect(picker).right, wanted, tolerance + 0.5)) {
                    fail("the Performer's dropdown ends where the name cell ends", picker, { picker: rect(picker).right, name: wanted });
                }
                if (picker && label && !rules.near(rect(picker).left - rect(label).right, spec.fieldGap, tolerance + 0.5)) {
                    fail("the Performer's label and dropdown are 12px apart", picker, { gap: rect(picker).left - rect(label).right });
                }
                const lead = rect(card).right - (parseFloat(getComputedStyle(card).borderRightWidth) || 0) - (parseFloat(getComputedStyle(card).paddingRight) || 0) - 32;
                rows.forEach((row, index) => {
                    const action = row.querySelector(":scope > .plus-box, :scope > .strategy-box-remove");
                    const rowPicker = row.querySelector(".option-picker");
                    if (!rowPicker) return;
                    if (!rules.near(rect(rowPicker).left, rect(picker).left, 0.5) || !rules.near(rect(rowPicker).right, rect(picker).right, 0.5)) {
                        fail("every Performer dropdown has one left and one right edge", rowPicker, { row: index, left: rect(rowPicker).left, first: rect(picker).left });
                    }
                    if (!action) return;
                    const a = rect(action);
                    if (!rules.near(a.width, 32, 0.5) || !rules.near(a.height, 32, 0.5)) {
                        fail("the + or the x beside a Performer is the x's size (32px)", action, { width: a.width, height: a.height });
                    }
                    if (!rules.near(a.left, lead, 0.75) || (remove && !rules.near(a.left, rect(remove).left, 0.75))) {
                        fail("the + or the x beside a Performer stands in the head's x column", action, { left: a.left, x: remove ? rect(remove).left : lead });
                    }
                    if (!rules.near((a.top + a.bottom) / 2, (rect(rowPicker).top + rect(rowPicker).bottom) / 2, 0.75)) {
                        fail("the + or the x beside a Performer is centred on the dropdown", action, { action: (a.top + a.bottom) / 2, picker: (rect(rowPicker).top + rect(rowPicker).bottom) / 2 });
                    }
                    if (index > 0 && !action.classList.contains("strategy-box-remove")) {
                        fail("a further Performer row ends in an x", action, {});
                    }
                    if (index === 0 && action.classList.contains("strategy-box-remove")) {
                        fail("the + stays on the first Performer row", action, {});
                    }
                    if (action.classList.contains("plus-box")) {
                        plusBoxChecks(action, "the Add Performer +", fail, rules);
                    }
                });
                // THE RESOURCES LIST: its dropdowns share one left and one right edge (the units and the link keep their places in every row), and its "+" and x stand in the head's x column.
                // (One list at a time: a Production card's Unit rows and its Inputs are two lists, the Unit's running to the x column, Design 2 s17.)
                const resourceRows = [...card.querySelectorAll(".business-capability-resource-row")].filter(visible);
                resourceRows.forEach((row, index) => {
                    const rowPicker = row.querySelector(".option-picker");
                    const firstPicker = resourceRows.find(other => other.parentElement === row.parentElement)?.querySelector(".option-picker");
                    if (rowPicker && firstPicker && (!rules.near(rect(rowPicker).left, rect(firstPicker).left, 0.5) || !rules.near(rect(rowPicker).right, rect(firstPicker).right, 0.5))) {
                        fail("every Resource dropdown has one left and one right edge", rowPicker, { row: index, left: rect(rowPicker).left, first: rect(firstPicker).left });
                    }
                    const action = row.querySelector(":scope > .plus-box, :scope > .strategy-box-remove");
                    if (action && !rules.near(rect(action).left, lead, 0.75)) {
                        fail("the + or the x beside a Resource stands in the head's x column", action, { left: rect(action).left, x: lead });
                    }
                });
                const resp = [...card.querySelectorAll(".business-foundation-field:has(> .business-foundation-label-info > .business-foundation-tick-inline)")].find(field => /^Responsible/.test(field.textContent.trim()));
                const respControl = resp && resp.querySelector(".option-picker, .business-capability-automatic");
                if (respControl && picker && !rules.near(rect(respControl).left, rect(picker).left, 0.75)) {
                    fail("the Responsible's dropdown starts at the Performer's x", respControl, { responsible: rect(respControl).left, performer: rect(picker).left });
                }
            }
            const ticks = [...card.querySelectorAll(".brand-tick-box")].filter(visible).map(tick => rect(tick).left);
            if (ticks.length > 1 && Math.max(...ticks) - Math.min(...ticks) > 0.75) {
                fail("the Completed tick stands with the other ticks (one x)", card, { ticks });
            }
            const frozen = card.hasAttribute("data-frozen");
            if (frozen !== card.classList.contains("business-capability-activity-completed")) {
                fail("a finished activity is frozen, and only a finished one", card, { frozen });
            }
            if (frozen) {
                const live = [...card.querySelectorAll("input, textarea, button")].filter(control => !control.matches(":disabled") && !control.classList.contains("business-capability-child-name") && !control.classList.contains("info-note-button"));
                // (Its state stays live, nothing else: a routine's Completed tick and the day it Ended on; a one-off's End date, which can move it back
                // (owner, 2026-12-18 10:37 UTC+2: "the only editable part would be the end date").)
                if (live.length === 0 || live.some(control => !control.closest(".business-capability-done, .business-capability-ended"))) {
                    fail("a frozen activity has only its state live (Completed and Ended on, or a one-off's End date)", card, { live: live.map(control => control.getAttribute("aria-label") || control.className) });
                }
                for (const control of card.querySelectorAll(".business-capability-frozen :is(.interview-input, .option-picker-trigger):disabled")) {
                    const ink = rules.parseColor(getComputedStyle(control).color);
                    const ground = rules.parseColor(getComputedStyle(control).backgroundColor);
                    // (An inactive control is exempt from WCAG 1.4.3; a completed card's text, in the one dimmed grey --completed-dim, 2.68:1, still holds 2.5:1 so it never fades out.)
                    if (ink && ground && rules.contrast(ink, ground) < 2.5) {
                        fail("a frozen activity's text holds 2.5:1 on its ground", control, { contrast: rules.contrast(ink, ground) });
                        break;
                    }
                }
            }
            const child = card.querySelector(".business-capability-child-head");
            if (child && (card.querySelector("textarea.card-name-input") || card.querySelector(".business-capability-activity-head .strategy-box-remove"))) {
                fail("a child activity has no name cell and no x", card, {});
            }
            if (card.textContent.includes("Follows “")) {
                fail("a child activity has no message under its name", card, {});
            }
        }
        // 18b. The parent's one line under its Status.
        for (const card of [...document.querySelectorAll(".business-capability-slot:not(.business-capability-activity)")].filter(visible)) {
            const lines = card.querySelectorAll(".business-capability-alarm, .business-capability-activity-line");
            if (lines.length > 1 || /Recorded under 2\. Activities/.test(card.textContent)) {
                fail("a parent says ONE thing under its Status: Open Activity “...”", card, { lines: lines.length });
            }
        }
        // 18c. THE OPENED CARD'S COLUMNS (docs/08-design/02-layout-rules.md, 5a "The opened card's columns"): in a Resource / Activity / Partner / Provider card
        //      everything under the head starts at the name cell's LEFT edge (the number stands in the marker column) and ends at its RIGHT edge
        //      (the x column stays right, empty but for an Activity's "+" / x beside a performer); a picker that fills (Status, Responsible, Provider)
        //      and the Description's text box end exactly there; the number stands at the card's padding edge; nothing clips.
        for (const card of [...document.querySelectorAll(".card-box-open > .business-capability-slot:not(.delivery-card)")].filter(visible)) {
            const name = card.querySelector("textarea.card-name-input") || card.querySelector(".business-capability-child-name") || card.querySelector(".strategy-box-head > .strategy-name-static");
            const head = card.querySelector(".strategy-box-head");
            if (!name || !head) continue;
            // A card a Customer Channel made (it says "For channel: ...") is auto-generated: its name is plain text and it has no x.
            if (card.querySelector(".business-capability-channel-line") && (head.querySelector("textarea, input, .strategy-box-remove") || !head.querySelector(".strategy-name-static"))) {
                fail("a channel's card has no name cell and no x: its name is plain text", card, { cell: !!head.querySelector("textarea, input"), x: !!head.querySelector(".strategy-box-remove") });
            }
            const nameBox = rect(name);
            const edge = rect(card);
            const border = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
            const number = head.querySelector(".strategy-box-number");
            if (number && !rules.near(rect(number).left - edge.left - border, spec.cardPadding, tolerance + 0.5)) {
                fail("a card's number stands at its padding edge (12px in)", number, { gap: rect(number).left - edge.left - border });
            }
            // (The number is drawn INSIDE the name cell, over its left: the name's text starts after it. Only a number outside the cell keeps the 8px.)
            const numberInside = number && rect(number).left >= nameBox.left - 0.5 && rect(number).right <= nameBox.right + 0.5;
            if (number && !numberInside && !rules.near(nameBox.left - rect(number).right, 8, tolerance + 1.5)) {
                fail("a card's number and its name are 8px apart", name, { gap: nameBox.left - rect(number).right });
            }
            // (A head on the card's title band (a floating card on a wider screen, round 16) starts at the card's top, its words one padding in: measured from its content.)
            const headTop = rect(head).top + (parseFloat(getComputedStyle(head).paddingTop) || 0) - edge.top - (parseFloat(getComputedStyle(card).borderTopWidth) || 0);
            if (!rules.near(headTop, spec.cardPadding, tolerance + 0.5)) {
                fail("a card's head is one card padding (12px) from its top", head, { gap: headTop });
            }
            if (card.querySelector(".business-capability-child-head") && number) {
                const textOf = (node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); };
                const one = textOf(number.querySelector(".list-number")), two = textOf(name);
                if (!rules.near((one.top + one.bottom) / 2, (two.top + two.bottom) / 2, 1)) {
                    fail("a child's number and name text are on one centre line", name, { number: (one.top + one.bottom) / 2, name: (two.top + two.bottom) / 2 });
                }
                if (!rules.near(two.left, nameBox.left, 1)) {
                    fail("a child's name text starts at the name cell's left edge", name, { text: two.left, cell: nameBox.left });
                }
            }
            // (IN A CARD OF BANDS every control -- a cell, a picker, a text box -- ends at the name cell's right edge, the x column clear; only the bands' tints run on to
            // the card's sides: owner's screenshot, 2026-11-19 00:45 UTC+2, layout rules section 11, "Page 3's cards in bands". The bands' own boxes are measured by it.)
            for (const control of [...card.querySelectorAll(".business-segment-grid-single .legal-entity-org-section :is(input.interview-input, .option-picker, textarea, .date-cell)")].filter(visible)) {
                if (rect(control).right > nameBox.right + 0.75) {
                    fail("in a card of bands, a control ends at the name cell's right edge", control, { right: rect(control).right, name: nameBox.right });
                }
            }
            for (const element of card.querySelectorAll("*")) {
                // (A divider line runs across the whole card, the x column too: rule 18. A card's BANDS run out to its sides (their boxes: the check above measures
                // what stands in them): owner, 2026-11-18 20:20 and 2026-11-19 00:45 UTC+2, layout rules section 11, "Page 3's cards in bands".)
                // (The Completed row is a band too, from side to side: its box is skipped, what stands in it is measured; owner, 2026-11-19 00:16 and 01:08 UTC+2.)
                if (head.contains(element) || element.closest(".option-picker-list, .business-segment-grid-single") || element.matches(".business-capability-card-rule, .business-segment-grid-single, .card-box-open > .business-capability-slot > .business-capability-done") || !visible(element)) continue;
                const style = getComputedStyle(element);
                if (style.display === "contents" || style.display === "none") continue;
                const box = rect(element);
                if (box.width === 0 || box.height === 0) continue;
                if (box.left < nameBox.left - 0.75) {
                    fail("under a card's head, nothing starts left of the name cell", element, { left: box.left, name: nameBox.left });
                }
                const inX = element.matches(".strategy-box-remove, .plus-box, .business-capability-performer-slot, .optional-field:has(.business-capability-resource-rows)") || element.querySelector(".strategy-box-remove, .plus-box, .business-capability-performer-slot, .business-capability-resource-rows");
                if (!inX && box.right > nameBox.right + 0.75 && !element.closest(".optional-field:has(.business-capability-resource-rows)")) {
                    fail("under a card's head, nothing ends right of the name cell", element, { right: box.right, name: nameBox.right });
                }
                if (element.matches(".option-picker[data-size=\"fit\"], textarea.business-foundation-note") && !element.closest(".business-capability-performers") && !rules.near(box.right, nameBox.right, 0.75)) {
                    fail("a filling dropdown and the Description's box end at the name cell's right edge", element, { right: box.right, name: nameBox.right });
                }
                if (element.matches(".business-foundation-field, .business-capability-stack, .optional-field-body, label") && element.scrollWidth > element.clientWidth + 1) {
                    fail("nothing in an opened card clips", element, { scroll: element.scrollWidth, client: element.clientWidth });
                }
            }
        }
        // 18d. A Delivery card's order number stands at the card's padding edge too (it was held in a 44px box, right-aligned).
        for (const card of [...document.querySelectorAll(".delivery-card")].filter(visible)) {
            const number = card.querySelector(".strategy-box-head > .strategy-box-number");
            const border = parseFloat(getComputedStyle(card).borderLeftWidth) || 0;
            if (number && !rules.near(rect(number).left - rect(card).left - border, spec.cardPadding, tolerance + 0.5)) {
                fail("a Delivery card's number stands at its padding edge (12px in)", number, { gap: rect(number).left - rect(card).left - border });
            }
            const text = card.querySelector(".strategy-box-number .list-number");
            if (text) {
                const range = document.createRange();
                range.selectNodeContents(text);
                // (The number is drawn inside the name cell, spec.numberInName in from the padding edge: "Order number inside the name cell".)
                const wantedLeft = spec.cardPadding + spec.numberInName;
                if (!rules.near(range.getBoundingClientRect().left - rect(card).left - border, wantedLeft, 1.5)) {
                    fail("a Delivery card's number is left-aligned in its box (no space before it)", text, { text: range.getBoundingClientRect().left - rect(card).left - border, wanted: wantedLeft });
                }
            }
            if (/\((founder|external)\)/.test(card.textContent)) {
                fail("a Delivery card does not draw '(founder)' or '(external)' after a person", card, {});
            }
        }
        // 18e. AN OPEN DROPDOWN LIST is a card of its own under the cell (or above it): no stroke, exactly the cell's width and left edge.
        for (const list of [...document.querySelectorAll(".option-picker-list")].filter(visible)) {
            const cell = list.parentElement && list.parentElement.querySelector(":scope > .option-picker-trigger");
            if (!cell) continue;
            if (!rules.near(rect(list).width, rect(cell).width, 0.75) || !rules.near(rect(list).left, rect(cell).left, 0.75)) {
                fail("an open dropdown list is exactly its cell's width, from its left edge", list, { list: [rect(list).left, rect(list).width], cell: [rect(cell).left, rect(cell).width] });
            }
            if (parseFloat(getComputedStyle(list).borderTopWidth) !== 0) {
                fail("an open dropdown list has no stroke", list, { border: getComputedStyle(list).borderTopWidth });
            }
        }
        // 18f. NO TRUNCATED PICKER in an opened card: what a picker displays fits its cell (no ellipsis), and the cell is at least as wide as its widest option
        //      (and its placeholder). The one exception is a Status picker, whose longest option (282px of text) is wider than the 264px left beside its label in
        //      the 480px card: it ends in an ellipsis there, the whole text is in its list, option tooltip and the field's accessible name.
        //      The other exception is the supplier / partner cascade's Group and Name pickers (aria-label "... supplier group: ..." / "... supplier: ..."): a group
        //      name ("Property, Vehicles & Facilities", 284px) and a name the user gave ("Hackney Wick Maker Yard (landlord)") can be wider than the 212px beside
        //      the label, so they end in an ellipsis there, the whole text in the list, the tooltip and the accessible name. An activity's Team pickers
        //      (aria-label "... team 1: ...") are the same, and a Group picker of a Resource, Partner or Provider card (aria-label "... group: ...", a fixed list whose longest name,
        //      "Landlords, Leasing & Warehouses", is 322px with its padding): a person's name and role, or a partner's, can be wider than the 290px left beside the label.
        // (An activity's Team pickers are named "... team N: ..." since 2026-11-16 20:22.)
        const cascadeText = trigger => /(supplier|partner)( group)?:|team [0-9]+:| group:| category:| cost option:| resource [0-9]+:| production (input [0-9]+|unit( [0-9]+)?):| rent:| linked registration:/.test(trigger.getAttribute("aria-label") || "");
        for (const trigger of [...document.querySelectorAll(".card-box-open .option-picker-trigger")].filter(visible)) {
            const value = trigger.querySelector(".option-picker-value");
            if (value && value.scrollWidth > value.clientWidth + 1 && !trigger.closest(".business-field-side")?.textContent.startsWith("Status") && !cascadeText(trigger)) {
                fail("a picker shows its whole displayed text", trigger, { scroll: value.scrollWidth, client: value.clientWidth, text: value.textContent });
            }
            if (!trigger.closest(".business-field-side")?.textContent.startsWith("Status") && !cascadeText(trigger)) {
                const style = getComputedStyle(trigger);
                const chrome = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
                const widest = Math.max(0, ...[...trigger.querySelectorAll(".option-picker-sizer, .option-picker-value")].filter(span => !span.hasAttribute("data-empty")).map(optionWords));
                // (The plan's type picker shares its row with the instalments box: it is as wide as its widest option when that box is not there, which is when another type is chosen.)
                if (rect(trigger).width + 1 < widest + chrome && trigger.closest(".business-capability-slot") && !trigger.closest(".business-capability-plan-type") && !/ payment frequency:/.test(trigger.getAttribute("aria-label") || "")) {
                    fail("a picker is as wide as its widest option", trigger, { width: rect(trigger).width, need: widest + chrome });
                }
            }
        }
        // 18g. THE x IS THE APP'S ONE (remove-button.css): no inset light or shade, no ground of its own, and every x at rest the same as every other (its Legal
        //      Entity card's too): the page-3 edges (inset light / shade) are for the cards, their cells and the Back buttons only.
        {
            const looks = new Map();
            for (const x of [...document.querySelectorAll(".strategy-box-remove")].filter(visible).filter(button => !button.disabled && !button.matches(":hover, :focus-visible"))) {
                const style = getComputedStyle(x);
                if (style.boxShadow !== "none") {
                    fail("the x has no inset light or shade", x, { shadow: style.boxShadow });
                }
                const look = [style.borderTopColor, style.borderLeftColor, style.borderRadius, style.backgroundColor, style.color, style.width, style.height].join("|");
                if (!looks.has(look)) looks.set(look, x);
            }
            if (looks.size > 1) {
                const first = [...looks.values()][0];
                fail("every x looks the same at rest", first, { looks: [...looks.keys()] });
            }
        }
        // 18h. NO SECTION CARD SQUEEZED: a page's section cards (the big cards of every page, Financial's too) are never narrower than 200px or
        //      taller than a few windows of an empty page; the page-3 layout rules are scoped to page 3's own root (.answer-columns.business-capability)
        //      -- the two Financial pages carry .business-capability as well and once had their cards shrunk to 25px by a page-3 rule.
        for (const card of [...document.querySelectorAll(".business-foundation-input.business-foundation-card, .financial-section")].filter(visible)) {
            if (card.closest(".section-tile-overlay, .floating-card-host")) continue;
            if (rect(card).width < 200) {
                fail("a section card is not squeezed (at least 200px wide)", card, { width: rect(card).width, height: rect(card).height });
            }
        }
        // 18i. EVERY TEXT ON PAGE 3 IS ON THE TYPE SCALE (global.css: --font-small 14, --font-body 18, --font-h3 24, --font-h2 28, --font-h1 36); the 0px of a glyph drawn
        //      by shapes (an arrow, an x) is not text.
        if (document.querySelector(".answer-columns.business-capability, .section-tile-overlay.business-capability")) {
            // (The steps as the window draws them: since the responsive layout (2026-11-23) the tokens are fluid -- --font-body 16px at 768 to 18px at 1536 and wider
            // (Design 2 s4, "Sizes by screen") -- so a text on --font-body at 1366 is 17.1px and on the scale. The fixed numbers were the desktop's alone and flagged it.)
            const probe = document.createElement("span");
            document.body.appendChild(probe);
            const scale = ["--font-small", "--font-body", "--font-item", "--font-h3", "--font-h2", "--font-h1"].map(token => {
                probe.style.fontSize = "var(" + token + ")";
                return parseFloat(getComputedStyle(probe).fontSize);
            });
            probe.remove();
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
            const seen = new Set();
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                const element = node.parentElement;
                if (!element || !node.textContent.trim() || seen.has(element) || !element.closest(".business-capability, .floating-card-host") || !visible(element)) continue;
                // (A specimen shows a size the user chose -- a typeface's "Aa", a text level's name at its own size -- not the app's text.)
                if (element.closest(".picture-box-specimen, .brand-text-hierarchy, .brand-hierarchy-card")) continue;
                // (The "i" is a mark, one size on every screen: its letter is --info-letter, 12px, not a text step (Design 2 s5; owner, 2026-12-13). Check 19 holds its size.)
                if (element.closest(".info-note-button")) continue;
                seen.add(element);
                const size = parseFloat(getComputedStyle(element).fontSize);
                if (size > 0 && !scale.some(step => rules.near(size, step, 0.5))) {
                    fail("every text of page 3 is on the type scale (its screen group's steps)", element, { size, text: node.textContent.trim().slice(0, 30) });
                }
            }
        }
        // 19. THE "i" of a coloured card: the ground of its surface (opaque), a stroke and its letter in the darker tint, 3:1 between them, its one size, 16px
        //     (--info-disc; owner, 2026-12-13; the library's contract for the "i").
        const infoDisc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--info-disc")) || 16;
        for (const button of [...document.querySelectorAll(".business-capability .info-note-button, .business-capability.info-note-button")].filter(visible)) {
            const style = getComputedStyle(button);
            const ground = rules.parseColor(style.backgroundColor);
            const ink = rules.parseColor(style.color);
            if (!rules.near(rect(button).width, infoDisc, 0.75) || !rules.near(rect(button).height, infoDisc, 0.75)) {
                fail("an i keeps its size (16px)", button, { width: rect(button).width, height: rect(button).height });
            }
            if (button.getAttribute("aria-expanded") === "true" || button.matches(":hover, :focus-visible")) continue;
            // (An "i" has no background of its own: it stands on the ground of its surface, so that is the ground measured.)
            const surface = rules.effectiveGround(button);
            if (!ink || rules.contrast(ink, surface) < 3) {
                fail("an i holds 3:1 between its letter and its ground", button, { ground: surface.map(Math.round), ink: style.color, contrast: ink ? rules.contrast(ink, surface) : null });
            }
            if (!(parseFloat(style.borderTopWidth) > 0)) {
                fail("an i has its stroke at rest", button, { width: style.borderTopWidth });
            }
        }

        // 21. ONE QUESTION PER BAND (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "One band pattern"): in a box of bands (the Foundation page's cards and dialogs, on the page or in a dialog) each band
        // holds one question -- one labelled field row, the outermost in the band -- so the tints alternate question by question. `npm run check:card` measures it on the floating cards too.
        // (A band of a SECTION -- page 3's cards, data-section -- holds its section's questions, the card's thin line between them: owner, 2026-11-18 21:45 and 22:00
        // UTC+2; layout rules section 11, "Page 3's cards in bands".)
        for (const band of [...document.querySelectorAll(".business-segment-box > .legal-entity-org-section, .business-segment-grid > .legal-entity-field > .legal-entity-org-section")].filter(visible).filter(band => !band.hasAttribute("data-section"))) {
            const questions = [...band.querySelectorAll(".legal-entity-pair, .legal-entity-field")].filter(row => {
                const up = row.parentElement.closest(".legal-entity-pair, .legal-entity-field");
                // (A field row can be display: contents, no box of its own: its label is what is measured.)
                const label = row.querySelector(".field-label");
                return (!up || !band.contains(up)) && label && visible(label);
            });
            if (questions.length > 1) {
                fail("a band holds one question", band, { questions: questions.map(row => row.querySelector(".field-label").textContent.trim().slice(0, 30)) });
            }
        }

        // 21b. A BAND'S DIVIDER RUNS EDGE TO EDGE (layout rules section 6, 18, "A divider line runs from edge to edge of its card"; owner, 2026-11-14 19:09 and
        //      2026-11-20 19:00 UTC+2, "Dividing lines from edge to edge!"): a line between the questions of a section's band meets both sides of its band.
        for (const line of [...document.querySelectorAll(".legal-entity-org-section[data-section] > .business-capability-card-rule")].filter(line => visible(line) && rect(line).height > 0)) {
            const band = rect(line.parentElement);
            const own = rect(line);
            if (Math.abs(own.left - band.left) > 1 || Math.abs(own.right - band.right) > 1) {
                fail("a band's divider runs edge to edge", line, { line: [own.left, own.right], band: [band.left, band.right] });
            }
        }

        // 21c. A TITLED SECTION HAS THE SHARED DOUBLE RULE ABOVE ITS TITLE BAND (layout rules section 9, the Segment card: "Profiles are a section under the boxes: the
        //      shared double rule, a title band"; owner, 2026-11-20 19:45 UTC+2: "is missing a double line above the section"): a card's section band (OFFERINGS, LINKS)
        //      that follows other bands stands right under one.
        for (const heading of [...document.querySelectorAll(".legal-entity-org-section.business-section-band")].filter(visible)) {
            const before = heading.previousElementSibling;
            // (A shared section band (section-band.css) draws its own double rule as its top edge: no line before it.)
            const ownRule = getComputedStyle(heading).borderTopStyle === "double" && parseFloat(getComputedStyle(heading).borderTopWidth) >= 3;
            if (before && visible(before) && !before.matches(".business-capability-card-rule-double") && !ownRule) {
                fail("a titled section has the double rule above it", heading, { title: heading.textContent.trim().slice(0, 30) });
            }
        }

        // 21d. THE BANDS' ORDER (layout rules section 8, "One band pattern on every card and dialog"; owner, 2026-12-01 19:02 UTC+2: "Check in all cards, the coloured
        //      tint band sequence"): in a run of bands that follow one another, the tints alternate -- never two tinted or two untinted side by side -- and the first
        //      band under a title band is untinted.
        {
            // (A band is tinted where its ground shows any colour: "rgba(r, g, b, a)" or "color(srgb r g b / a)", whose last number is its alpha; an opaque colour counts.)
            const tinted = band => {
                // (The last band drawn clear while its colour is painted under it says its own colour in data-end-band: cardEndGround.ts.)
                const ground = band.dataset.endBand ?? getComputedStyle(band).backgroundColor;
                if (ground === "transparent") return false;
                const alpha = /\/\s*([\d.]+)\s*\)$/.exec(ground) ?? /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/.exec(ground);
                return alpha ? parseFloat(alpha[1]) > 0 : true;
            };
            // (A title band: a section's or a box's head, a box title (Design 2 s8 "Box title"), or a band on the opaque section fill -- a Funding source's name.)
            // (A dividing rule is no title, though its line is an opaque colour in dark: the Early Positioning's group rule over "Audience Specialisation", nightly 2026-12-09.)
            const isTitle = node => !node.matches(".business-capability-card-rule, .business-capability-card-rule-double") && node.matches(".business-engagement-section-head, .business-section-band, .business-segment-box > .legal-entity-org-section:first-child, .legal-entity-org-section:has(> .business-box-subtitle)") || (!node.matches(".business-capability-card-rule, .business-capability-card-rule-double") && /^rgb\(/.test(getComputedStyle(node).backgroundColor));
            const parents = new Set([...document.querySelectorAll(".legal-entity-org-section")].filter(visible).map(band => band.parentElement));
            for (const parent of parents) {
                const kids = [...parent.children].filter(node => visible(node) && rect(node).height > 0 && !node.matches(".business-capability-card-rule, .business-capability-card-rule-double"));
                kids.forEach((node, at) => {
                    // (A section band of page 3 (data-section) is drawn as its section is, and a card's head on the ground is no title band: its first band is tinted.)
                    if (!node.matches(".legal-entity-org-section") || isTitle(node) || node.hasAttribute("data-section")) return;
                    const before = kids[at - 1];
                    const name = (node.querySelector(".field-label, .legal-entity-label-info") ?? node).textContent.trim().slice(0, 30);
                    if (before && before.matches(".legal-entity-org-section") && !isTitle(before) && tinted(before) === tinted(node)) {
                        fail("the bands alternate their tints", node, { band: name, tinted: tinted(node) });
                    }
                    // (The first band of a run under a title band: the title is the run's previous sibling, or its container's.)
                    const title = before ?? (() => { let up = parent; while (up && !up.previousElementSibling) up = up.parentElement; return up?.previousElementSibling ?? null; })();
                    if ((!before || isTitle(before)) && title && isTitle(title) && tinted(node)) {
                        fail("the first band under a title is untinted", node, { band: name, title: title.textContent.trim().slice(0, 30) });
                    }
                });
            }
        }

        // A remove x never lies on a cell, and keeps 12px from the cell beside it (it stands in the x column): no text box, picker or text area of the same card overlaps it
        // or ends less than 12px before it on its row.
        for (const remove of [...document.querySelectorAll(".strategy-box-remove, .card-remove")].filter(visible)) {
            const box = rect(remove);
            const scope = remove.closest(".business-foundation-card, .legal-entity-card, .business-capability-slot, .business-relationship-block, .strategy-box") ?? remove.parentElement;
            for (const cell of [...scope.querySelectorAll("input.interview-input, textarea.interview-input, .option-picker, .option-picker-trigger")].filter(visible)) {
                if (remove.contains(cell) || cell.contains(remove)) {
                    continue;
                }
                const other = rect(cell);
                const overlapsRow = other.top < box.bottom && other.bottom > box.top;
                if (!overlapsRow) {
                    continue;
                }
                const gap = box.left - other.right;
                const lies = other.left < box.right && other.right > box.left;
                if (lies || (gap >= 0 && gap < 11.5)) {
                    fail("a remove x keeps 12px from the cell beside it and never lies on one", remove, { gap, cell: [other.left, other.right], x: [box.left, box.right] });
                    break;
                }
            }
        }

        // THE SOURCE RULES (owner, 2026-11-11: "all these should already exist as rules, and because everywhere used the same components"): four rules that the
        // shared components keep, checked here so a card or page that steps outside them is caught.

        // A. Every section of a card after the first is split from the one before it by the double rule, drawn by the section heading itself (BusinessGroup).
        for (const head of [...document.querySelectorAll(".business-group-fold-head")].filter(visible)) {
            let earlier = false;
            for (let node = head.previousElementSibling; node; node = node.previousElementSibling) {
                if (node.matches(".business-group-fold-head")) {
                    earlier = true;
                    break;
                }
            }
            if (!earlier) {
                continue;
            }
            // (The Section band part draws the double line as its own top edge (section-band.css), and the separate line before it is hidden.)
            const own = getComputedStyle(head);
            if (own.borderTopStyle === "double" && Math.round(parseFloat(own.borderTopWidth)) === 4) {
                continue;
            }
            const before = head.previousElementSibling;
            if (!before || !before.matches(".business-capability-card-rule-double") || !visible(before)) {
                fail("a card's section after the first is split from the one before it by the double rule", head, { before: before ? before.className : null });
            }
        }

        // A2. A DIALOG'S TITLE BAND REACHES ITS TOP EDGE (owner, 2026-11-30 23:35 UTC+2, "This is how titles top coloured band should be", the Colours dialog): the
        //     dialog's scrolling body starts at the dialog's top, so the band carried up over the room above the title is not cut, leaving a pale strip.
        for (const dialog of [...document.querySelectorAll(".section-tile-dialog")].filter(visible)) {
            const head = dialog.querySelector(".column-tile-content > .business-engagement-section-head:first-child");
            const body = dialog.querySelector(":scope > .section-tile-dialog-body");
            if (!head || !body || !visible(head) || getComputedStyle(head).getPropertyValue("--title-band").trim() === "" || getComputedStyle(body).overflowY === "visible") {
                continue;
            }
            const strip = rect(body).top - (rect(dialog).top + dialog.clientTop);
            if (strip > 1) {
                fail("a dialog's title band reaches its top edge", dialog, { strip });
            }
        }

        // B. A card or dialog ends in its last band's colour: the lowest band of see-through tint (a band is as wide as the card or half of it) runs to the
        //    card's end, or the card paints its end in that colour (data-end-ground, cardEndGround.ts). Measured from the colours drawn, not from a list of
        //    band classes, so a band the end-colour helper does not know is caught.
        const seeThrough = colour => /\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(colour) && !/\/\s*0\)$|,\s*0\)$/.test(colour);
        for (const layer of [...document.querySelectorAll(".section-tile-dialog, .floating-card-body")].filter(visible)) {
            const box = rect(layer);
            let lowest = null;
            for (const band of layer.querySelectorAll("div, section")) {
                // (Nor a layer's title band (--title-band): the card's head, never its last band -- round 15, cardEndGround.ts.)
                if (band.closest(".section-tile-dialog, .floating-card-body") !== layer || band.closest(".section-tile, .floating-card-caption") || !visible(band) || getComputedStyle(band).getPropertyValue("--title-band").trim() !== "") {
                    continue;
                }
                const colour = band.dataset.endBand ?? getComputedStyle(band).backgroundColor;
                const r = rect(band);
                if (!seeThrough(colour) || r.width < box.width * 0.45 || r.bottom > box.bottom + 1) {
                    continue;
                }
                if (!lowest || r.bottom > lowest.r.bottom + 0.5) {
                    lowest = { band, r, colour };
                }
            }
            if (!lowest || box.bottom - lowest.r.bottom <= 1.5) {
                continue;
            }
            // (A later band without a tint, or a field, standing under it: the card ends in its own ground, rightly.)
            const under = [...layer.querySelectorAll(".legal-entity-org-section, .optional-field, .business-foundation-field, .founder-band")].filter(visible).some(other => rect(other).top >= lowest.r.bottom - 0.5 && other.closest(".section-tile-dialog, .floating-card-body") === layer);
            if (!under && layer.dataset.endGround !== lowest.colour) {
                fail("a card ends in its last band's colour", layer, { band: place(lowest.band), colour: lowest.colour, endGround: layer.dataset.endGround ?? null, gap: box.bottom - lowest.r.bottom });
            }
        }

        // C. A layer's tab (its bullets and names) is edged in the layer's own edge colour, at full strength, and stands behind its layer.
        // (Not a rail drawn as the footer's band, side to side at the window's foot: a tablet upright's, Design 2 s4, "A touch screen (a tablet)".)
        const inBand = tab => { const box = rect(tab); return box.width >= window.innerWidth - 1 && box.bottom >= window.innerHeight - 1; };
        for (const tab of [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].filter(visible).filter(tab => !inBand(tab))) {
            const style = getComputedStyle(tab);
            // (The edge as the browser draws it: a colour written as hex or as rgb is the same colour.)
            const swatch = document.createElement("span");
            swatch.style.color = tab.style.getPropertyValue("--tab-edge").trim();
            document.body.appendChild(swatch);
            const edge = swatch.style.color ? getComputedStyle(swatch).color : "";
            swatch.remove();
            const sides = ["Top", "Bottom"].map(side => style["border" + side + "Color"]);
            if (edge && sides.some(colour => colour.replace(/\s/g, "") !== edge.replace(/\s/g, ""))) {
                fail("a layer's tab is edged in the layer's own edge colour", tab, { edge, drawn: sides });
            }
            if (!(Number(style.zIndex) < 0)) {
                fail("a layer's tab stands behind its layer", tab, { zIndex: style.zIndex });
            }
        }

        // C2. EVERY LAYER'S TAB IS ONE GEOMETRY (layout rules section 10, "One rail for every layer"; owner, 2026-11-18 20:00 UTC+2: "All rails should have same width,
        //     same side, in between dots, and top and bottom gap"; 20:13: "Floated cards - Rails, only with dots and tooltips"): a tab is the dots-only width or, named, as wide as its own names lit (2026-12-09), its padding the one tab padding
        //     on every side, every row 16px, 18px between rows (the arrow's place aside), 12px under its layer's top.
        {
            const root = getComputedStyle(document.documentElement);
            const px = name => { const probe = document.createElement("div"); probe.style.cssText = "position:absolute;visibility:hidden;width:var(" + name + ")"; document.body.appendChild(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return w; };
            const widths = [px("--rail-tab-dots-width"), px("--rail-tab-named-width")];
            const padding = px("--rail-tab-padding");
            for (const tab of [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].filter(visible).filter(tab => { const box = rect(tab); return !(box.width >= window.innerWidth - 1 && box.bottom >= window.innerHeight - 1); })) {
                const box = rect(tab);
                const style = getComputedStyle(tab);
                const named = tab.classList.contains("carousel-rail-named");
                // (A named tab hugs its own names (owner, 2026-12-09, "Each rail hugs its names"; "the tag's width should not effect from the hovering over text
                //  with change"): as wide as the tab drawn with every name lit, so lighting a name or the pointer over one never changes it.)
                let wanted = widths[0];
                if (named) {
                    const copy = tab.cloneNode(true);
                    copy.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;width:max-content;max-width:none;max-height:none;";
                    copy.querySelectorAll(".bullet-rail-item").forEach(item => item.classList.add("active"));
                    (tab.parentElement ?? document.body).appendChild(copy);
                    // (Its names' width and the 2px the tab keeps over it: CarouselArrows, measureNamedTab.)
                    wanted = Math.ceil(copy.getBoundingClientRect().width) + 2;
                    copy.remove();
                }
                if (Math.abs(box.width - wanted) > 1) {
                    fail("every tab is the dots-only width or, named, hugs its own names lit", tab, { width: box.width, wanted, named });
                }
                // (A dots-only tab's sides count its padding from the edge's outer side, its 1px edge included (Design 2 s10, "Two kinds of width", round 3): its
                // 53px holds the 12px dot whole between them.)
                const pads = ["Top", "Right", "Bottom", "Left"].map(side => parseFloat(style["padding" + side]) + (!named && (side === "Left" || side === "Right") ? parseFloat(style["border" + side + "Width"]) || 0 : 0));
                if (pads.some(value => Math.abs(value - padding) > 0.6)) {
                    fail("every tab has the one tab padding on every side", tab, { pads, wanted: padding });
                }
                const items = [...tab.querySelectorAll(".bullet-rail-item")].filter(visible).map(rect);
                const cut = [...tab.querySelectorAll(".strategy-card-nav-tip")].filter(tip => named && visible(tip) && tip.scrollWidth > tip.clientWidth + 1).map(tip => tip.textContent);
                if (cut.length) {
                    fail("a named tab shows every name whole", tab, { cut });
                }
                if (named && tab.closest(".floating-overlay")) {
                    fail("a floating card's tab shows dots and tooltips only", tab, {});
                }
                if (items.some(item => Math.abs(item.height - 16) > 0.6)) {
                    fail("every tab row is 16px, with or without its name", tab, { heights: items.map(item => item.height) });
                }
                const arrows = [...document.querySelectorAll(".carousel-arrow")].filter(visible).map(rect).filter(arrow => arrow.left < box.right && arrow.right > box.left);
                const gaps = items.slice(1).map((item, i) => ({ gap: item.top - items[i].bottom, across: arrows.some(arrow => items[i].bottom <= arrow.top + 1 && item.top >= arrow.bottom - 1) })).filter(g => !g.across).map(g => g.gap);
                // (One even gap, 18px at the least: the room the side arrow leaves is shared among the gaps -- owner, 2026-11-26 12:20 UTC+2, "Check the rail
                // bullets to follow a proper sequence"; useRailSlot.)
                if (gaps.length && (Math.min(...gaps) < 17.4 || Math.max(...gaps) - Math.min(...gaps) > 0.6)) {
                    fail("every tab has one even gap between its rows, 18px at the least", tab, { gaps });
                }
                const layer = [...document.querySelectorAll(".floating-card-body, .section-tile-dialog")].filter(visible).pop();
                if (layer && Math.abs(box.top - rect(layer).top - 12) > 0.6 && box.top > 80) {
                    fail("every tab starts 12px under its layer's top", tab, { offset: box.top - rect(layer).top, scrollY: window.scrollY, scrolled: (() => { let s = 0; for (let e = layer.parentElement; e && e !== document.documentElement; e = e.parentElement) s += e.scrollTop; return s; })() });
                }
            }
        }

        // C2b. THE PAGE'S RAILS TOO (owner, 2026-11-18 21:49 UTC+2: "Check the page (chapter) rail width"): the Pages and Sections rails are the dots-only or the
        //      named width, the one tab padding, 16px rows, 18px between them, and a name that shows is whole. (2026-11-19 22:58 UTC+2: a named page rail is as wide as its
        //      longest name lit needs, the named width at least, and keeps 12px on the names' side, by the window's edge; a lit name stays inside that inset.)
        {
            const px = name => { const probe = document.createElement("div"); probe.style.cssText = "position:absolute;visibility:hidden;width:var(" + name + ")"; document.body.appendChild(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return w; };
            const dotsWidth = px("--rail-tab-dots-width"), namedWidth = px("--rail-tab-named-width"), padding = px("--rail-tab-padding");
            // (Only a rail that shows: the page's rails are hidden while a layer is open -- layout rules section 10, "The page is a layer too" -- and their places then are
            // nobody's to read; 2026-11-20, at 768 a hidden rail read a 97px gap.)
            // (And only a rail standing at a side: a rail laid as a row in the footer's band -- a tablet upright's, Design 2 s4, "A touch screen (a tablet)" -- has its
            // dots side by side and its own band rules; nightly check, 2026-12-11, 56 findings at 768 read it as a side rail.)
            for (const rail of [...document.querySelectorAll("nav.bullet-rail.bullet-rail-left, nav.bullet-rail.bullet-rail-right")].filter(visible).filter(rail => getComputedStyle(rail).visibility !== "hidden" && getComputedStyle(rail).flexDirection !== "row")) {
                const box = rect(rail);
                const style = getComputedStyle(rail);
                const named = !rail.classList.contains("bullet-rail-compact") && Math.abs(box.width - dotsWidth) > 0.6;
                const own = parseFloat(rail.style.getPropertyValue("--rail-own-named-width")) || namedWidth;
                if (!(Math.abs(box.width - dotsWidth) <= 0.6 || (named && box.width >= namedWidth - 0.6 && Math.abs(box.width - own) <= 0.6))) {
                    fail("a page rail is the dots-only or the named width", rail, { width: box.width, widths: [dotsWidth, namedWidth, own] });
                }
                const nameSide = rail.classList.contains("bullet-rail-left") ? "Left" : "Right";
                // (A dots-only tab that holds the page arrows counts its sides from the edge's outer side, its 1px edge included, as a carousel tab does (Design 2
                // s10, "Carousel arrows", the page tab, 2026-12-09).)
                const armed = !named && rail.classList.contains("bullet-rail-armed");
                const pads = ["Top", "Right", "Bottom", "Left"].map(side => parseFloat(style["padding" + side]) + (armed && (side === "Left" || side === "Right") ? parseFloat(style["border" + side + "Width"]) || 0 : 0));
                const wanted = ["Top", "Right", "Bottom", "Left"].map(side => named && side === nameSide ? 12 : padding);
                if (pads.some((value, at) => Math.abs(value - wanted[at]) > 0.6)) {
                    fail("a page rail has the one tab padding on every side", rail, { pads, wanted });
                }
                for (const label of [...rail.querySelectorAll(".bullet-rail-item.active .bullet-rail-label")].filter(visible)) {
                    if (getComputedStyle(label).position === "absolute") {
                        continue;
                    }
                    const edge = rect(label);
                    if (edge.right > box.right - pads[1] + 0.6 || edge.left < box.left + pads[3] - 0.6) {
                        fail("a page rail holds its lit name inside its padding", label, { label: [edge.left, edge.right], tab: [box.left + pads[3], box.right - pads[1]] });
                    }
                }
                const items = [...rail.querySelectorAll(".bullet-rail-item")].filter(visible).map(rect);
                if (items.some(item => Math.abs(item.height - 16) > 0.6)) {
                    fail("a page rail's rows are 16px, with or without names", rail, { heights: items.map(item => item.height) });
                }
                // (The arrow's place aside: where the rail stands under its page arrow, the arrow takes one line's place in the list.)
                const arrows = [...document.querySelectorAll(".page-arrow")].filter(arrow => visible(arrow) && getComputedStyle(arrow).visibility !== "hidden").map(rect).filter(arrow => arrow.left < box.right && arrow.right > box.left);
                const gaps = items.slice(1).map((item, i) => ({ gap: item.top - items[i].bottom, across: arrows.some(arrow => items[i].bottom <= arrow.top + 1 && item.top >= arrow.bottom - 1) })).filter(g => !g.across).map(g => g.gap);
                if (gaps.some(gap => Math.abs(gap - 18) > 0.6)) {
                    fail("a page rail has 18px between its rows", rail, { gaps });
                }
                // EVERY RAIL STARTS 12px UNDER ITS FRAME'S TOP (layout rules section 10, "One rail for every layer"; owner, 2026-11-19 12:52 UTC+2: "Why the rails
                // (chapter/page and dialogue card) have different Top gaps"): the page's rails as a layer's tab, 12px under the top of the page's frame as it rests.
                // (The frame as it shows, as useRailTab reads it: a frame whose holder paints its colour -- a Segment's chapter -- is that holder; owner, 2026-11-19.)
                const clear = colour => colour === "" || colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);
                const shown = node => { if (!clear(getComputedStyle(node).backgroundColor)) return node; for (let up = node.parentElement; up && !up.matches(".conversation-card"); up = up.parentElement) { if (!clear(getComputedStyle(up).backgroundColor)) return up; } return node; };
                const found = [...document.querySelectorAll(".conversation-card .business-foundation-card:not(.section-tile-dialog)")].find(candidate => rect(candidate).width > 300);
                const frame = found ? shown(found) : undefined;
                if (frame && getComputedStyle(rail).visibility !== "hidden") {
                    let scrolled = window.scrollY;
                    for (let node = frame.parentElement; node; node = node.parentElement) {
                        scrolled += node.scrollTop;
                    }
                    // (Measured as the page rests: a page scrolled inside moves its frame, not the rail.)
                    if (scrolled === window.scrollY && Math.abs(box.top - (rect(frame).top + 12)) > 1) {
                        fail("every rail starts 12px under its frame's top", rail, { gap: box.top - rect(frame).top, wanted: 12 });
                    }
                }
                const cut = [...rail.querySelectorAll(".bullet-rail-label")].filter(label => visible(label) && getComputedStyle(label).position !== "absolute" && label.scrollWidth > label.clientWidth + 1).map(label => label.textContent);
                if (cut.length) {
                    fail("a page rail shows every name whole", rail, { cut });
                }
            }
        }

        // C2d. A FIELD ON ONE ROW, ITS CELL AT ITS STEP (layout rules section 8; owner, 2026-11-19 13:34 UTC+2: "check the input and drop-down cells to ensure they are
        //      the proper size. If it is possible, make the fields align horizontally, to save space"): a floating card's number cell with a step is that step's width
        //      (or the room left, where narrower), and a tick that opens one cell beside it (an inline optional field) has the cell on its own row.
        {
            const steps = { xs: "--control-xs", code: "--control-code", s: "--control-s" };
            const px = name => { const probe = document.createElement("div"); probe.style.cssText = "position:absolute;visibility:hidden;width:var(" + name + ")"; document.body.appendChild(probe); const w = probe.getBoundingClientRect().width; probe.remove(); return w; };
            const widths = Object.fromEntries(Object.entries(steps).map(([key, name]) => [key, px(name)]));
            for (const cell of [...document.querySelectorAll(".floating-card-body input.number-cell[data-size]")].filter(visible)) {
                const wanted = widths[cell.dataset.size];
                if (wanted && rect(cell).width > wanted + 0.6) {
                    fail("a floating card's number cell is its step's width", cell, { width: rect(cell).width, step: cell.dataset.size, wanted });
                }
            }
            for (const field of [...document.querySelectorAll(".floating-card-body .optional-field-inline")].filter(visible)) {
                const head = field.querySelector(":scope > .optional-field-head");
                const cell = field.querySelector(":scope > .optional-field-body input, :scope > .optional-field-body .option-picker");
                if (head && cell && visible(cell) && rect(cell).top >= rect(head).bottom - 1) {
                    fail("a tick and its cell stand on one row", cell, { head: rect(head).bottom, cell: rect(cell).top });
                }
            }
        }

        // C2c. ONE FACE FOR EVERY TILE (owner, 2026-11-18 22:56 UTC+2: "fix the listed items on the financial tiles, to follow the other tiles"): a tile's list in
        //      two columns holds one-word figures only; a figure with words stands under its name (TileList).
        for (const figure of [...document.querySelectorAll(".section-tile-list-pairs .section-tile-pair-right")].filter(visible)) {
            if (figure.querySelector("strong, b") && /[  ]/.test(figure.textContent.trim())) {
                fail("a tile's two-column list holds one-word figures only", figure, { figure: figure.textContent.trim() });
            }
        }
        // (The financial pages' tiles follow the shared tile list: each name, its figure under it -- never two columns; owner, 2026-11-18 23:08 UTC+2: "Financial
        // tiles' lists should follow the shared tile list".)
        if (/Financials/.test(document.querySelector(".interview-header h1")?.textContent ?? "")) {
            // (Capital & Funding keeps its two columns, each status and its count: owner, 2026-11-18 23:18 UTC+2, "Capital & Funding could be as before".)
            for (const list of [...document.querySelectorAll(".section-tile-list-pairs")].filter(visible).filter(list => !list.closest('[data-tile="financial-funding"]') && !list.closest(".section-tile-slot")?.querySelector('[data-tile="financial-funding"]'))) {
                fail("a financial tile's list is the shared tile list, never two columns", list, { first: list.textContent.trim().slice(0, 40) });
            }
        }

        // C3. ONE ARROW LEVEL (layout rules section 10, "One arrow level"; owner, 2026-11-18 21:34 UTC+2: "A: Level page arrows everywhere"): every page arrow and
        //     every dialog's and floating card's carousel arrow has its centre at one height in a window -- on every page. The first height seen at a window size is
        //     kept for the run (sessionStorage), and every later page, dialog and card is checked against it; the arrows shown now are level with each other.
        {
            const arrows = [...document.querySelectorAll(".page-arrow")].filter(arrow => visible(arrow) && getComputedStyle(arrow).visibility !== "hidden" && !arrow.closest(".strategy-card-nav, .notepad-panel, .org-calendar") && !arrow.matches(".notepad-close, .org-calendar-month-arrow, .carousel-rail-arrow"));
            // (A rail's own arrows stand in the rail, on its bullets' line: owner, 2026-12-09, "place the carousel rail arrows in the rail, as they are in the Theme card".)
            const centres = arrows.map(arrow => { const box = rect(arrow); return (box.top + box.bottom) / 2; });
            if (centres.length > 0) {
                if (Math.max(...centres) - Math.min(...centres) > 1) {
                    fail("every arrow shown stands at one height", arrows[0], { centres });
                }
                const key = "layout-probe-arrow-level-" + window.innerWidth + "x" + window.innerHeight;
                let seen = null;
                try { seen = sessionStorage.getItem(key); } catch { /* (no storage: the check within the page stands) */ }
                if (seen === null) {
                    try { sessionStorage.setItem(key, String(centres[0])); } catch { /* (as above) */ }
                } else if (Math.abs(centres[0] - Number(seen)) > 1) {
                    fail("the arrows stand at one height on every page of a window", arrows[0], { centre: centres[0], elsewhere: Number(seen) });
                }
            }
        }

        // C4. SHADED ONCE (layout rules 22.16; owner, 2026-11-18 22:05 UTC+2: "When the background has already shadow, and open a floated card, does not need an extra
        //     shade"): while a category's dialog is open (its own dim shades the page), no chapter shade is drawn for a floating card.
        {
            const dialog = [...document.querySelectorAll(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")].filter(visible).pop();
            const shade = [...document.querySelectorAll(".floating-chapter-shade")].find(visible);
            // (A card standing over its dialog shades the dialog it covers, inside it -- no second dim over the page: allowed.)
            const inside = dialog && shade && rect(shade).left >= rect(dialog).left - 1 && rect(shade).right <= rect(dialog).right + 1 && rect(shade).top >= rect(dialog).top - 1 && rect(shade).bottom <= rect(dialog).bottom + 1;
            if (dialog && shade && !inside && dialog.dataset.tile !== "overview" && dialog.dataset.tile !== "completed") {
                fail("a floating card adds no shade over a dialog's dim", shade, { dialog: dialog.dataset.tile ?? null });
            }
        }

        // D. A page of tiles whose chapters all stand above the footer does not scroll: there is nothing lower to reveal (what adds to the page stands in the
        //    footer's band, as Inventory, Completed and "+ Add Segment" do).
        if (!document.querySelector(".section-tile-overlay") && window.innerWidth >= 1212 && window.innerHeight >= 640) {
            const chapters = [...document.querySelectorAll(".conversation-card .business-foundation-card:not(.section-tile-dialog)")].filter(chapter => visible(chapter) && chapter.querySelector(".section-tile") && !chapter.parentElement.closest(".business-foundation-card"));
            const footer = document.querySelector(".workspace-footer");
            const footerTop = footer ? rect(footer).top : window.innerHeight;
            if (chapters.length > 0 && chapters.every(chapter => rect(chapter).bottom + window.scrollY <= footerTop + 0.5) && document.documentElement.scrollHeight > window.innerHeight + 1) {
                fail("a page of tiles whose chapters fit above the footer does not scroll", chapters[0], { scrollHeight: document.documentElement.scrollHeight, window: window.innerHeight });
            }
        }

        // E. WCAG 2.2 AA, 2.5.8 TARGET SIZE (owner, 2026-11-11): a button narrower or lower than 24px takes the click across a 24px box centred on it
        //    (its invisible click area, as the rail dots and the Back arrow have), or no other button reaches into a 24px circle round its middle
        //    (the spacing exception). Links inside text are exempt, as WCAG allows.
        {
            const targets = [...document.querySelectorAll("button, [role=button], a[href]")].filter(target => visible(target) && !target.closest("p, li > span"));
            const centres = targets.map(target => { const box = rect(target); return { target, box, x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }; });
            for (const { target, box, x, y } of centres) {
                if (box.width >= 24 && box.height >= 24) {
                    continue;
                }
                if (x < 12 || y < 12 || x > window.innerWidth - 12 || y > window.innerHeight - 12) {
                    continue;
                }
                const takes = (px, py) => { const hit = document.elementFromPoint(px, py); return !!hit && (hit === target || target.contains(hit)); };
                // (A button under an open dialog or its dim takes no click at all for now: not a target while it is covered.)
                if (!takes(x, y)) {
                    continue;
                }
                const covered = [[-11, -11], [11, -11], [-11, 11], [11, 11]].every(([dx, dy]) => takes(x + dx, y + dy));
                if (covered) {
                    continue;
                }
                // (Only a button that can be pressed crowds: a page's tile under an open dialog takes no click and is no target -- nightly check, 2026-12-11, the
                // Differentiation's competitor links at 768 over the page's tiles.)
                const live = other => { const hit = document.elementFromPoint(other.x, other.y); return !!hit && (hit === other.target || other.target.contains(hit)); };
                const crowded = centres.some(other => other.target !== target && !other.target.contains(target) && !target.contains(other.target) && live(other) &&
                    Math.max(other.box.left - x, 0, x - other.box.right) ** 2 + Math.max(other.box.top - y, 0, y - other.box.bottom) ** 2 < 12 * 12);
                if (crowded) {
                    fail("a button smaller than 24px takes the click across a 24px box, or stands clear of the others (WCAG 2.2, 2.5.8)", target, { width: box.width, height: box.height });
                }
            }
        }

        // F. WCAG 2.2 AA, 2.4.11 FOCUS NOT OBSCURED (owner, 2026-11-11): a field reached by the keyboard from below the page's top is not hidden under the
        //    app header and the page's sticky title. Up to five fields of the page are each scrolled out of view above, then focused, as Shift+Tab does.
        {
            const band = document.querySelector(".interview-header");
            const header = document.querySelector("header.app-header");
            const cover = Math.max(band && getComputedStyle(band).position === "sticky" ? rect(band).bottom : 0, header ? rect(header).bottom : 0);
            const fields = [...document.querySelectorAll(".conversation-card input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .conversation-card textarea, .conversation-card select")]
                .filter(field => visible(field) && !field.disabled && !field.closest(".section-tile-overlay, .interview-header"));
            const sample = fields.filter((field, index) => index % Math.max(1, Math.ceil(fields.length / 5)) === 0).slice(0, 5);
            const start = window.scrollY;
            for (const field of sample) {
                if (cover <= 0) {
                    break;
                }
                field.blur();
                window.scrollBy(0, rect(field).bottom + 5);
                if (rect(field).bottom > 0) {
                    continue; // (the page cannot scroll the field out of view: nothing to test)
                }
                field.focus();
                if (document.activeElement !== field) {
                    continue; // (a field under an open dialog takes no focus: not reached by the keyboard now)
                }
                const top = band ? rect(band).bottom : cover;
                if (rect(field).bottom <= Math.max(top, header ? rect(header).bottom : 0) + 0.5) {
                    fail("a field reached by the keyboard is not hidden under the header and the sticky title (WCAG 2.2, 2.4.11)", field, { field: rect(field).bottom, cover: top });
                }
                field.blur();
            }
            window.scrollTo(0, start);
        }

        return failures;
    }

    /**
     * THE PAGE AT REST (2026-11-22, the owner chose "Make the check steady"): waits until the fonts are loaded, every finite animation and
     * transition has ended, and two frames have been drawn, at most `limit` ms. A busy machine (many pages checked side by side, the dev app
     * running) had measured pages mid-transition, so the wide check found different things from run to run (the 24px entries were found
     * only on busy runs). An endless animation (a spinner) is not waited for. Returns whether the page came to rest within the limit.
     */
    async function quiet(limit = 3000) {
        const started = Date.now();
        const frame = () => new Promise(resolve => requestAnimationFrame(() => resolve()));
        if (document.fonts && document.fonts.status !== "loaded") {
            await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, limit))]);
        }
        const moving = () => (document.getAnimations ? document.getAnimations() : []).filter(animation => {
            if (animation.playState !== "running" && animation.playState !== "pending") {
                return false;
            }
            const end = animation.effect && animation.effect.getComputedTiming ? animation.effect.getComputedTiming().endTime : Infinity;
            return Number.isFinite(end);
        });
        while (Date.now() - started < limit) {
            const running = moving();
            if (running.length === 0) {
                await frame();
                await frame();
                if (moving().length === 0) {
                    return true;
                }
                continue;
            }
            await Promise.race([Promise.all(running.map(animation => animation.finished.catch(() => null))), new Promise(resolve => setTimeout(resolve, 100))]);
        }
        return false;
    }

    /**
     * EVERY SECTION TILE'S DIALOG (docs/08-design/02-layout-rules.md, "Section tiles and
     * dialog"): the sections of 3. Infrastructure & Capability are drawn only
     * while their tile's dialog is open, so the check opens each tile in turn,
     * unfolds everything in the dialog ("Expand all", then any arrow still
     * folded), runs check() with the dialog open, and closes it with its Back
     * button. Returns the failures of the page as drawn (a plain check()) and
     * of every dialog, each naming the tile it was found in. Async:
     *
     *     await window.__layoutProbe.checkWithTiles(spec, { settle: 220, only: null })
     */
    async function checkWithTiles(spec, { settle = 220, only = null } = {}) {
        // (Each settle is the fixed wait, then the page at rest: see quiet().)
        const pause = async ms => {
            await new Promise(resolve => setTimeout(resolve, ms));
            if (ms === settle) {
                await quiet();
            }
        };
        const failures = check(spec);
        // (What was opened, for a run's report: root.__layoutProbe.stats.)
        const stats = root.__layoutProbe.stats = { dialogs: 0, boxes: 0 };
        const tiles = [...document.querySelectorAll(".section-tile")].filter(visible);
        for (const tile of tiles) {
            const title = (tile.querySelector(".section-tile-title") || tile).textContent.trim().replace(/\u00a0/g, " ");
            // `only`: the titles to open (a slow window can run a few at a time).
            if (only && !only.includes(title)) {
                continue;
            }
            // (A KNOWN SCROLL BEFORE EACH SCENE (2026-11-20): the window at its top, then the tile brought into view as a reader brings it -- a lower chapter's tile on a
            // stacked page under 1200px opens from a scrolled page, the case "Every dialog opens at its frame's top" covers -- and the scroll left to settle, so a run
            // never starts where the last scene left the page.)
            window.scrollTo(0, 0);
            tile.scrollIntoView({ block: "nearest", inline: "nearest" });
            await pause(60);
            root.__layoutProbe.openSide = tile.getBoundingClientRect().width;
            tile.click();
            await pause(settle);
            // WAIT FOR WHAT OPENS, THEN RETRY ONCE (2026-11-09): a faded tile (a channel the Segment does not use yet) makes its channel and opens the new card
            // only after a timer, and on a busy page the dialog's or card's transition can outlast the settle, so the check failed "no dialog" on a different
            // tile from run to run (Quillfield's Customer Engagement). It waits up to 1.5s for a dialog or a floating card; if neither came, it presses the
            // tile once more (found again by its title: the press may have redrawn the tiles) and waits again; then the transition is given its settle.
            const openedNow = () => !!(document.querySelector(".section-tile-dialog") || document.querySelector(".floating-card-host"));
            const waitOpened = async (limit) => {
                for (let waited = 0; waited < limit && !openedNow(); waited += 50) {
                    await pause(50);
                }
                return openedNow();
            };
            if (!openedNow()) {
                if (!(await waitOpened(1500))) {
                    const again = [...document.querySelectorAll(".section-tile")].filter(visible)
                        .find(other => (other.querySelector(".section-tile-title") || other).textContent.trim().replace(/ /g, " ") === title) ?? (tile.isConnected ? tile : null);
                    if (again) {
                        again.click();
                        await waitOpened(1500);
                    }
                }
                await pause(settle);
            }
            stats.dialogs++;
            const dialog = document.querySelector(".section-tile-dialog");
            // A TILE THAT HOLDS ONE CARD (or none: a blank one is made) opens that card ALONE, floating on its section part (the Workspace: its form, over its
            // group of tiles); no dialog is drawn around it.
            if (!dialog && document.querySelector(".floating-card-host")) {
                stats.floating = (stats.floating || 0) + 1;
                const host = document.querySelector(".floating-card-host");
                const kind = host.classList.contains("floating-card-workspace") ? "workspace" : host.classList.contains("floating-card-founder") ? "founder" : "card";
                failures.push(...checkFloating(spec, title + " (tile)", kind === "workspace" ? tile.closest(".section-tiles-box") : tile.closest(".business-foundation-input"), kind, false));
                failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles|a tile|the tail tile|the first tile rows|a page tile|page tile)/.test(failure.rule)).map(failure => ({ ...failure, tile: title + " (floating card)" })));
                closeCard();
                await pause(settle);
                continue;
            }
            if (!dialog) {
                failures.push({ rule: "a section tile opens its dialog", where: title, detail: "no dialog" });
                continue;
            }
            for (let round = 0; round < 3; round++) {
                for (const button of dialog.querySelectorAll("button.fold-all-toggle, button.strategy-box-toggle[aria-expanded='false'], button.label-arrow[aria-expanded='false']")) {
                    if (button.matches(".fold-all-toggle") && !/^Expand all/.test(button.getAttribute("aria-label") || "")) {
                        continue;
                    }
                    button.click();
                }
                await pause(settle);
            }
            // EVERY dialog has the one frame: the width of the page's card area (at most 92vw), from the
            // page heading's underline to the footer (the CSS fallback without those lines: the least of
            // 92vw and 1400px wide, 88vh high). Its Back button stands at its lower left inside it. Its
            // ground is solid (no transparency, no blur), as is the ground of the cards in it.
            {
                const box = dialog.getBoundingClientRect();
                const underline = document.querySelector(".interview-divider");
                const header = document.querySelector(".app-header");
                const footer = document.querySelector(".workspace-footer");
                const card = document.querySelector(".conversation-card");
                const back = dialog.querySelector(".section-tile-back").getBoundingClientRect();
                const most = window.innerWidth * 0.92;
                let width = Math.min(most, 1400);
                let height = window.innerHeight * 0.88;
                let top = (window.innerHeight - height) / 2;
                // A dialog covers the area of the card of its section (its left and right edges, top and height); a page-level dialog keeps the page frame.
                const sectionCard = tile.closest(".section-tiles-completed") ? null : tile.closest(".business-foundation-input");
                // (EVERY DIALOG OPENS AT ITS FRAME'S TOP (owner, 2026-11-19 23:15 UTC+2; layout rules section 23): the section's top is that of the frame as it shows, a
                // Segment's chapter with its title band, where that stands above it; its sides and foot stay the section's.)
                const ownBox = sectionCard ? sectionCard.getBoundingClientRect() : null;
                let shownBox = null;
                if (sectionCard && ownBox) {
                    const clear = colour => colour === "" || colour === "transparent" || /rgba\([^)]*,\s*0\)$/.test(colour);
                    let shown = sectionCard;
                    for (let node = sectionCard; node && !node.matches(".conversation-card"); node = node.parentElement) {
                        if (!clear(getComputedStyle(node).backgroundColor)) {
                            shown = node;
                            break;
                        }
                    }
                    shownBox = shown.getBoundingClientRect();
                }
                const lifted = ownBox && shownBox && shownBox.top < ownBox.top && shownBox.bottom >= ownBox.bottom - 1 ? shownBox.top : null;
                const cardBox = ownBox ? (lifted === null ? ownBox : { left: ownBox.left, width: ownBox.width, top: lifted, bottom: ownBox.bottom, height: ownBox.bottom - lifted }) : null;
                // (A card taller than the window -- the Customer Channels' -- cannot be covered by its dialog: the dialog then fills the window under the header, and only its width is the card's.)
                const tallCard = !!cardBox && cardBox.height > window.innerHeight;
                // (A page scrolled past the frame's top: the dialog stands 12px under the page title's underline, the frame's place at rest, and runs to the frame's foot or the
                // window's, 12px above the footer; layout rules section 23, "Every dialog opens at its frame's top", 2026-11-20.)
                const rest = Math.max(header ? header.getBoundingClientRect().bottom : 0, underline ? underline.getBoundingClientRect().bottom : 0) + 12;
                if (cardBox && cardBox.width > 200 && cardBox.height > 200 && !tallCard) {
                    width = cardBox.width;
                    height = cardBox.height;
                    top = cardBox.top;
                    if (cardBox.top < rest - 0.5) {
                        top = rest;
                        height = Math.min(cardBox.bottom, footer ? footer.getBoundingClientRect().top - 12 : window.innerHeight) - rest;
                    }
                } else if (tallCard) {
                    width = cardBox.width;
                    height = 0;
                    // (Under the header and the page title that stays under it while the page scrolls; owner, 2026-11-11.)
                    top = Math.max(cardBox.top, rest);
                } else if (underline) {
                    // A page-wide dialog (Inventory, Completed) stands from the top of the page's cards to 12px above the window's foot, over the footer's band (owner, 2026-11-12).
                    const cardsTop = document.querySelector(".answer-columns.business-capability > .business-foundation-card");
                    const upper = Math.max(cardsTop ? cardsTop.getBoundingClientRect().top : 0, underline.getBoundingClientRect().bottom, header ? header.getBoundingClientRect().bottom : 0);
                    const lower = window.innerHeight - 12;
                    if (lower - upper >= 200) {
                        width = Math.min(card ? card.getBoundingClientRect().width : most, most);
                        height = lower - upper;
                        top = upper;
                    }
                }
                // (A SECTION DIALOG IS AS LONG AS ITS TILES, AND AT THE LEAST ITS CARD'S AREA (owner, 2026-11-26 18:01 and 20:38 UTC+2: "All the cards have 12 px
                // margin"; "There is a minimum size for the dialogue cards. They should cover the cards behind them").)
                if (Math.abs(box.width - width) > 1.5 || box.height < height - 1.5) {
                    failures.push({ rule: "a section dialog is the page card area's width, and covers it at the least", where: title, detail: { width: box.width, height: box.height, expected: [width, height] } });
                }
                if (Math.abs(box.top - top) > 1.5) {
                    failures.push({ rule: "a section tile's dialog starts at the heading's underline", where: title, detail: { top: box.top, expected: top } });
                }
                if (cardBox && cardBox.width > 200 && cardBox.height > 200) {
                    if (Math.abs(box.left - cardBox.left) > 1.5) {
                        failures.push({ rule: "a section tile's dialog starts at its section card's left edge", where: title, detail: { left: box.left, expected: cardBox.left } });
                    }
                } else if (Math.abs((box.left + box.right) / 2 - window.innerWidth / 2) > 1.5) {
                    failures.push({ rule: "a section tile's dialog is centred across the window", where: title, detail: { centre: (box.left + box.right) / 2, window: window.innerWidth / 2 } });
                }
                // THE BACK STANDS IN THE LAYER'S TAB (the dialog's own foot has none while the tab does): then it is the tab's Back that is checked, in the window and beside the dialog; a dialog with no tab keeps its Back at its lower left.
                // (The topmost layer's tab is the last in the page: the tabs of the layers under it are still there, and may stand elsewhere.)
                const tabBack = [...document.querySelectorAll(".carousel-rail .carousel-rail-back")].map(node => node.getBoundingClientRect()).filter(box2 => box2.width > 0 && box2.height > 0).pop();
                if (tabBack) {
                    if (tabBack.left < 0 || tabBack.bottom > window.innerHeight || tabBack.top < 0 || Math.min(Math.abs(tabBack.right - box.left), Math.abs(tabBack.left - box.right)) > 400) {
                        failures.push({ rule: "a dialog's Back button stands in its tab, beside the dialog", where: title, detail: { left: tabBack.left, top: tabBack.top, dialog: [box.left, box.right] } });
                    }
                } else if (dialog.querySelector('[data-part~="dialog-title"] > .dialog-title-back')?.getClientRects().length) {
                    // (A dialog with a list of views keeps its Back beside its title, the rail's arrows in the rail: owner, 2026-12-09, "Next to the resources add a
                    // (back) arrow, and remove the back arrow from the rail"; walk row "dialog-title-back".)
                    const titleBack = dialog.querySelector('[data-part~="dialog-title"] > .dialog-title-back').getBoundingClientRect();
                    if (titleBack.left < box.left || titleBack.right > box.right || titleBack.top < box.top || titleBack.top - box.top > 120) {
                        failures.push({ rule: "a dialog's Back stands beside its title", where: title, detail: { left: titleBack.left - box.left, top: titleBack.top - box.top } });
                    }
                } else if (!dialog.hasAttribute("data-path-deep") && !dialog.querySelector(".page-top-back")?.getClientRects().length && (back.left < box.left || back.bottom > box.bottom || back.left - box.left > 40 || box.bottom - back.bottom > 40)) {
                    failures.push({ rule: "a dialog's Back button stands at its lower left", where: title, detail: { left: back.left - box.left, bottom: box.bottom - back.bottom } });
                }
                const alphaOf = (element) => {
                    const colour = getComputedStyle(element).backgroundColor;
                    const found = colour.match(/\/\s*([\d.]+)\s*\)/) || colour.match(/rgba\([^)]*,\s*([\d.]+)\)/);
                    return found ? parseFloat(found[1]) : 1;
                };
                const blurred = (element) => /blur/.test(getComputedStyle(element).backdropFilter || getComputedStyle(element).webkitBackdropFilter || "");
                if (alphaOf(dialog) < 0.99 || blurred(dialog)) {
                    failures.push({ rule: "a dialog's ground is solid (no transparency, no blur)", where: title, detail: { alpha: alphaOf(dialog), blur: getComputedStyle(dialog).backdropFilter } });
                }
                for (const inner of dialog.querySelectorAll(".business-foundation-card")) {
                    if (!visible(inner) || inner.matches(".business-founder-unframed")) continue; // (the one owner's founder card is the dialog's body, unframed)
                    if (alphaOf(inner) < 0.99 || blurred(inner)) {
                        failures.push({ rule: "a card in a dialog has a solid ground (no transparency, no blur)", where: title, detail: { alpha: alphaOf(inner), blur: getComputedStyle(inner).backdropFilter } });
                        break;
                    }
                }
            }
            failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles)/.test(failure.rule)).map(failure => ({ ...failure, tile: title })));
            // The boxes inside the dialog, level by level (docs/08-design/02-layout-rules.md, "Card boxes"): the dialog is only a GRID to choose from
            // (a section's SUBCATEGORY boxes -- Utilities, Workstation, Equipment, Digital Infrastructure, Offering's Partners & Suppliers:
            // every one -- and the CARD boxes of a list: the first three of each). A box that leads to ONE card, or to none (a blank card is
            // made), or a card box, closes the grid and opens that card as a FLOATING card on its section part: it is checked as a floating
            // card, left with Back (which returns to the page), and the grid is reached again by the same route. A box that groups several
            // opens the next grid; Back returns to the level it came from.
            const grid = () => document.querySelector(".section-tile-dialog");
            const labelsOf = () => [...(grid() ? grid().querySelectorAll("[data-opens]") : [])].map(box => box.getAttribute("aria-label") || box.textContent.trim()).join("|");
            const reopen = async (route) => {
                tile.click();
                await pause(settle);
                for (const position of route) {
                    const box = grid() && grid().querySelectorAll("[data-opens]")[position];
                    if (!box) {
                        return false;
                    }
                    box.click();
                    await pause(settle);
                }
                return !!grid();
            };
            const walk = async (path, route) => {
                const level = labelsOf();
                const count = grid().querySelectorAll("[data-opens]").length;
                const limit = grid().querySelector(".section-tiles-boxes") ? 12 : route.length > 0 ? 3 : 2;
                for (let position = 0; position < Math.min(count, limit); position++) {
                    // (The grid is drawn again after Back: the box is found again each time.)
                    const box = grid() && grid().querySelectorAll("[data-opens]")[position];
                    if (!box) {
                        break;
                    }
                    const boxName = (box.getAttribute("aria-label") || box.textContent.trim()).replace(/ /g, " ");
                    stats.boxes++;
                    box.click();
                    await pause(settle);
                    if (document.querySelector(".floating-card-host")) {
                        // The card floats over the view it was opened from, which stays open under it.
                        stats.floating = (stats.floating || 0) + 1;
                        failures.push(...checkFloating(spec, path + " > " + boxName + " (box)", tile.closest(".business-foundation-input") || document.querySelector('[data-anchor="capability-offering-capability"]'), document.querySelector(".floating-card-host.floating-card-workspace") ? "workspace" : "card", false));
                        failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles|a founder|a tile|the tail tile|the first tile rows|a page tile|page tile)/.test(failure.rule)).map(failure => ({ ...failure, tile: path + " > " + boxName })));
                        closeCard();
                        await pause(settle);
                        if (document.querySelector(".floating-card-host") || !grid()) {
                            failures.push({ rule: "A press outside a floating card closes it and returns to the view it was opened from", where: path + " > " + boxName, detail: "still open or the view is gone" });
                            return;
                        }
                        continue;
                    }
                    if (!grid()) {
                        failures.push({ rule: "a box opens a grid or a floating card", where: path + " > " + boxName, detail: "nothing is open" });
                        return;
                    }
                    failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles|a founder)/.test(failure.rule)).map(failure => ({ ...failure, tile: path + " > " + boxName })));
                    if (route.length < 2 && grid().querySelectorAll("[data-opens]").length > 0) {
                        await walk(path + " > " + boxName, [...route, position]);
                    }
                    // Back until the level this box was opened from is drawn again.
                    for (let back = 0; back < 3 && grid() && labelsOf() !== level; back++) {
                        grid().querySelector(".section-tile-back").click();
                        await pause(settle);
                    }
                    if (!grid() || labelsOf() !== level) {
                        failures.push({ rule: "Back from a box returns to the level it was opened from", where: path + " > " + boxName, detail: { level, now: labelsOf() } });
                        return;
                    }
                }
            };
            await walk(title, []);
            for (let back = 0; back < 3 && grid(); back++) {
                grid().querySelector(".section-tile-back").click();
                await pause(settle);
            }
            if (grid()) {
                failures.push({ rule: "Back closes a section tile's dialog", where: title, detail: "still open" });
            }
        }
        // THE FLOATING CARDS (list items and "+" boxes of the page tiles): each tile's first list link and its "+" box are pressed in
        // turn; the card is checked like any card (check) and as a floating card (checkFloating), then left with Back (a blank
        // card added by the "+" is removed again).
        for (const slot of [...document.querySelectorAll(".section-tile-slot")].filter(visible)) {
            const tile = slot.querySelector(":scope > .section-tile");
            const title = (tile.querySelector(".section-tile-title") || tile).textContent.trim().replace(/\u00a0/g, " ");
            if (only && !only.includes(title)) {
                continue;
            }
            const leave = async () => {
                if (document.querySelector(".floating-card-host")) {
                    closeCard();
                    await pause(settle);
                }
                if (document.querySelector(".floating-card-host")) {
                    failures.push({ rule: "Back closes a floating card", where: title, detail: "still open" });
                }
            };
            const link = slot.querySelector(".section-tile-link[data-link]");
            // (An item that names a category of several cards opens the section's view in a dialog, not a card: the dialog is closed again and checked with its tile.)
            let opensDialog = false;
            if (link) {
                slot.scrollIntoView({ block: "nearest" });
                link.click();
                await pause(settle);
                // (An empty category opens its view with a blank card floating over it: the card goes with a press outside it, then the dialog level by level.)
                opensDialog = !!document.querySelector(".section-tile-dialog");
                if (opensDialog && document.querySelector(".floating-card-host")) {
                    closeCard();
                    await pause(settle);
                }
                if (opensDialog) {
                    // (Back goes one level up at a time: until the dialog is gone.)
                    for (let step = 0; step < 4 && document.querySelector(".section-tile-dialog"); step++) {
                        const back = document.querySelector(".section-tile-dialog .section-tile-back");
                        if (back) { back.click(); await pause(settle); }
                    }
                }
                else if (document.querySelector(".floating-card-host")) {
                    closeCard();
                    await pause(settle);
                }
            }
            if (link && !opensDialog && !/^(Utilities|Workstation|Equipment|Digital Infrastructure)$/.test(title)) {
                const group = slot.closest(".section-tiles-box");
                const isWorkspace = title === "Workspace";
                slot.scrollIntoView({ block: "nearest" });
                link.click();
                await pause(settle);
                stats.floating = (stats.floating || 0) + 1;
                const opensWorkspace = !!document.querySelector(".floating-card-host.floating-card-workspace");
                failures.push(...checkFloating(spec, title + " (list item)", isWorkspace || opensWorkspace ? group : (slot.closest(".business-foundation-input") || document.querySelector('[data-anchor="capability-offering-capability"]')), isWorkspace || opensWorkspace ? "workspace" : title === "Founders" ? "founder" : "card", false));
                failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles|a tile|the tail tile|the first tile rows|a page tile|page tile)/.test(failure.rule)).map(failure => ({ ...failure, tile: title + " (floating card)" })));
                // A CHILD ACTIVITY (made by a resource's Status): its name is not the user's to change, it has no x, and its link opens it
                // with its parent: the PARENT ABOVE the CHILD, 12px apart on one centre line, each under its own box name, centred over the page's card.
                const parentLink = document.querySelector(".floating-card-host .business-capability-parent-link .business-capability-link");
                if (parentLink) {
                    const nameBox = document.querySelector(".floating-card-host textarea.card-name-input");
                    if (!nameBox || !nameBox.disabled) {
                        failures.push({ rule: "a child activity's name is not the user's to change (a disabled cell)", where: title, detail: {} });
                    }
                    if (document.querySelector(".floating-card-host .strategy-box-remove")) {
                        failures.push({ rule: "a child activity cannot be deleted (no x)", where: title, detail: {} });
                    }
                    parentLink.click();
                    await pause(settle);
                    stats.pairs = (stats.pairs || 0) + 1;
                    const host = document.querySelector(".floating-card-host[data-pair]");
                    if (!host) {
                        failures.push({ rule: "the link of a child opens it with its parent", where: title, detail: "no pair" });
                    } else {
                        const items = [...host.querySelectorAll(".floating-card-item")];
                        const boxes = items.map(item => item.querySelector(".floating-card-body").getBoundingClientRect());
                        if (items.length !== 2 || boxes[0].bottom > boxes[1].top) {
                            failures.push({ rule: "a parent and its child are stacked, the parent above", where: title, detail: { n: items.length, parent: boxes[0] && boxes[0].bottom, child: boxes[1] && boxes[1].top } });
                        } else {
                            const gap = items[1].getBoundingClientRect().top - boxes[0].bottom;
                            // (The child's box name stands between: 12px under the parent, then the name's height, then 12px over the child.)
                            const caption = items[1].querySelector(".floating-card-caption").getBoundingClientRect();
                            if (Math.abs(gap - 12) > 1.5 && Math.abs(caption.top - boxes[0].bottom - 12) > 1.5) {
                                failures.push({ rule: "the parent and its child are 12px apart", where: title, detail: { gap } });
                            }
                            if (Math.abs((boxes[0].left + boxes[0].right) / 2 - (boxes[1].left + boxes[1].right) / 2) > 1.5 && host.querySelector("[data-kind=workspace]") === null) {
                                failures.push({ rule: "the parent and its child stand on one centre line", where: title, detail: {} });
                            }
                        }
                        failures.push(...checkFloating(spec, title + " (parent and child)", slot.closest(".business-foundation-input"), "card", false).filter(failure => !/a floating card is wholly in the window/.test(failure.rule)));
                        closeCard();
                        await pause(settle);
                    }
                }
                await leave();
            }
            const plus = slot.querySelector(":scope > .section-tile-plus:not(.eye-box)");
            if (plus) {
                const counted = slot.querySelectorAll(".section-tile-list > li").length;
                const column = slot.closest(".business-foundation-input");
                slot.scrollIntoView({ block: "nearest" });
                const layersBefore = document.querySelectorAll(".section-tile-overlay").length;
                plus.click();
                await pause(settle);
                // (A busy machine can draw the new card, and put the focus in it, later than one settle: it is waited for, two seconds at most, so a slow frame is not a finding.)
                for (let waited = 0; waited < 2000; waited += 50) {
                    const host = document.querySelector(".floating-card-host");
                    const asDialog = !host && document.querySelectorAll(".section-tile-overlay").length > layersBefore;
                    const named = host && host.querySelector("textarea.card-name-input");
                    const active = document.activeElement;
                    // (Drawn, and the focus taken: in its name where it has one to type, else on the card -- a channel's name is written by the app.)
                    if ((named && active === named) || (host && !named && host.contains(active)) || (asDialog && active && active.closest(".section-tile-overlay"))) {
                        break;
                    }
                    await pause(50);
                }
                stats.floating = (stats.floating || 0) + 1;
                // (On the Strategy page the new card opens as a dialog of its own, over the one it was made in: a card shown at once all the same.)
                const shownAsDialog = !document.querySelector(".floating-card-host") && document.querySelectorAll(".section-tile-overlay").length > layersBefore;
                if (!shownAsDialog) {
                    failures.push(...checkFloating(spec, title + " (+ box)", column, "card", false));
                }
                const name = document.querySelector(".floating-card-host textarea.card-name-input");
                const focusOnCard = !name && document.activeElement && (document.activeElement.closest(".floating-card-host") || (shownAsDialog && document.activeElement.closest(".section-tile-overlay")));
                if (!focusOnCard && (!name || document.activeElement !== name)) {
                    failures.push({ rule: "a card added with the + box takes the focus in its name", where: title, detail: { active: document.activeElement && document.activeElement.tagName } });
                }
                failures.push(...check(spec).filter(failure => !/^(a section tile|section tiles|a tile|the tail tile|the first tile rows|a page tile|page tile)/.test(failure.rule)).map(failure => ({ ...failure, tile: title + " (card added with +)" })));
                await leave();
                // (The same title stands in Infrastructure and in Offering's Capability: look in the card the tile was in.)
                const after = [...(column || document).querySelectorAll(".section-tile-slot")].find(candidate => (candidate.querySelector(".section-tile-title") || {}).textContent === (tile.querySelector(".section-tile-title") || {}).textContent);
                if (after && after.querySelectorAll(".section-tile-list > li").length !== counted) {
                    failures.push({ rule: "a card added with the + box and left blank is removed again", where: title, detail: { before: counted, after: after.querySelectorAll(".section-tile-list > li").length } });
                }
            }
        }
        return failures;
    }

    /**
     * A FLOATING CARD (docs/08-design/02-layout-rules.md, "Floating cards"): one card alone over the dimmed, inert page -- a role=dialog
     * with a drop shadow, a Back button under it, 480px wide (a founder's: the founder card width), centred over its
     * anchor (the page's card area, the card of the page the tile stands in, or the tile's group) and wholly in the window.
     * `anchor` says which. Returns the failures found, each naming `where`.
     */
    // A floating card is closed by a press outside it (the topmost card answers it).
    function closeCard() {
        document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    }

    function checkFloating(spec, where, anchor, kind, bandOnly) {
        const failures = [];
        const tolerance = spec.tolerance;
        const host = document.querySelector(".floating-card-host");
        if (!host) {
            return [{ rule: "a floating card opens", where, detail: "none" }];
        }
        const box = (element) => element.getBoundingClientRect();
        // THE CHAPTER A DIALOG COVERS, CHAPTERS ONE UNDER THE OTHER (layout rules section 8, "Placed on the first row"; the app's acrossFrom): the first chapter that
        // still shows a row (120px) under the dialog's top as it shows, else the one it overlaps most. Read as the app reads it: a tall dialog covers both
        // chapters, and the one it covers most was the wrong one (nightly layout check, 2026-12-11: a Segment's Profile card read against the second chapter;
        // Infrastructure's Inventory and Completed cards, the page scrolled, against Offering's Capability).
        const dialogChapter = () => {
            const dialog = [...document.querySelectorAll(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")].filter(visible).pop();
            const chapters = [...document.querySelectorAll(".business-foundation-input[data-anchor]")].filter(frame => !frame.closest(".section-tile-overlay, .floating-card-host") && visible(frame));
            if (!dialog || chapters.length < 2) return null;
            const boxes = chapters.map(box);
            const middle = (Math.min(...boxes.map(b => b.left)) + Math.max(...boxes.map(b => b.right))) / 2;
            if (boxes.some(b => Math.abs(b.left + b.width / 2 - middle) > 1)) return null;
            const d = box(dialog);
            const shownTop = Math.max(d.top, document.querySelector(".interview-divider")?.getBoundingClientRect().bottom ?? 0);
            const order = chapters.map((_c, at) => at).sort((one, other) => boxes[one].top - boxes[other].top);
            const at = order.find(i => boxes[i].bottom > shownTop + 120);
            if (at !== undefined) return chapters[at];
            const overlap = i => Math.max(0, Math.min(boxes[i].bottom, d.bottom) - Math.max(boxes[i].top, d.top));
            const most = order.filter(i => overlap(i) > 0).sort((one, other) => overlap(other) - overlap(one))[0];
            return most !== undefined ? chapters[most] : null;
        };
        // (The card is the visible box: a wrapper that only carries a hue is looked through.)
        let card = host.querySelector(".floating-card-body > *");
        for (let depth = 0; card && card.firstElementChild && getComputedStyle(card).boxShadow === "none" && depth < 4; depth++) {
            card = card.firstElementChild;
        }
        const overlay = host.closest(".floating-overlay");
        const fail = (rule, detail) => failures.push({ rule, where, detail });
        if (host.getAttribute("role") !== "dialog" || host.getAttribute("aria-modal") !== "true") {
            fail("a floating card is a modal dialog", { role: host.getAttribute("role") });
        }
        if (!card || getComputedStyle(card).boxShadow === "none") {
            fail("a floating card has a drop shadow", { shadow: card && getComputedStyle(card).boxShadow });
        }
        // A FLOATING CARD DOES NOT DARKEN THE PAGE BEHIND IT (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21).
        if (overlay && !/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(overlay).backgroundColor) && !document.querySelector(".section-tile-dialog")) {
            fail("a floating card does not darken the page behind it", { background: getComputedStyle(overlay).backgroundColor });
        }
        // THE PAGE BEHIND IT IS ONLY DIMMED: a flat scrim, no blur or lift of brightness on the page; the names above the cards hold 4.5:1
        // on the scrim over the brightest page (white).
        if (overlay) {
            const overlayStyle = getComputedStyle(overlay);
            if (overlayStyle.backdropFilter !== "none" && overlayStyle.backdropFilter !== "") {
                fail("the page behind a floating card has no backdrop filter (a flat scrim only)", { filter: overlayStyle.backdropFilter });
            }
            const scrim = rules.parseColor(overlayStyle.backgroundColor);
            if (scrim && scrim.length > 3) {
                const over = scrim.slice(0, 3).map(channel => channel * scrim[3] + 255 * (1 - scrim[3]));
                for (const caption of host.querySelectorAll(".floating-card-caption")) {
                    const ink = rules.parseColor(getComputedStyle(caption).color);
                    if (ink && rules.contrast(ink, over) < 4.5) {
                        fail("a box name over a floating card holds 4.5:1 on the scrim over a white page", { contrast: rules.contrast(ink, over) });
                    }
                }
            }
        }
        if (host.querySelector(".floating-card-back")) {
            fail("a floating card has no Back button (a press outside it, or Escape, closes it)", {});
        }
        const cardBox = card ? box(card) : box(host);
        // The STACK (the box name above each card, and the cards) is what is centred; the Back button hangs under it.
        const stackEl = host.querySelector(".floating-card-stack");
        const mine = stackEl ? box(stackEl) : cardBox;
        // THE BOX NAME ABOVE EACH CARD (item: "place its box name above the card, centred, not in a cell"): plain title text, centred over its card, 12px above it,
        // outside the card and not inside any cell, box or input.
        for (const item of host.querySelectorAll(".floating-card-item")) {
            const caption = item.querySelector(":scope > .floating-card-caption");
            const body = item.querySelector(":scope > .floating-card-body");
            // (A card opened from its own tile's dialog has none: the dialog's heading says it -- owner, 2026-11-12 17:33.)
            const dialogsOpen = [...document.querySelectorAll(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")];
            const fromItsDialog = dialogsOpen.some(dialog => dialog.dataset.tile === host.closest("[data-floating]")?.dataset.floating || dialog.dataset.tile === item.closest("[data-floating]")?.dataset.floating);
            if (!caption && body && fromItsDialog) {
                continue;
            }
            if (!caption || !body || caption.textContent.trim() === "") {
                fail("every floating card has its box name above it", { caption: caption && caption.textContent });
                continue;
            }
            const c = box(caption);
            const b = box(body);
            if (Math.abs((c.left + c.right) / 2 - (b.left + b.right) / 2) > 1.5) fail("a floating card's box name is centred over the card", { caption: (c.left + c.right) / 2, card: (b.left + b.right) / 2 });
            if (Math.abs(b.top - c.bottom - 12) > 1) fail("a floating card's box name is 12px above the card", { gap: b.top - c.bottom });
            if (body.contains(caption) || caption.closest("input, textarea, button, .option-picker, .business-foundation-card, .section-tile")) fail("a floating card's box name is plain text outside any cell or box", {});
        }
        // (A card taller than the window is wholly in it as far as the window goes: it extends down and scrolls in its host. So is a card standing level with
        // the dialog beside it whose layer scrolls: it scrolls until its foot stands on the dialog's -- FloatingCards, data-level, 2026-12-03.)
        const levelScrolls = host.hasAttribute("data-level") && !!host.parentElement && host.parentElement.scrollHeight > host.parentElement.clientHeight + 1;
        // (A card longer than the room under its start runs on past the window's foot, the window scrolling it (Design 2 s8, "A card's length", owner 2026-11-26
        // 18:01 UTC+2: "continue after the screen's end"): it is in the window as long as what scrolls it can bring its foot into view.)
        let scroller = host;
        while (scroller && !(/(auto|scroll)/.test(getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight + 1)) scroller = scroller.parentElement;
        const scrollsIntoView = !!scroller && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop >= mine.bottom - (window.innerHeight - 7.5) - 1;
        if (mine.left < 7.5 || mine.top < 7.5 || mine.right > window.innerWidth - 7.5 || (!levelScrolls && !scrollsIntoView && mine.bottom > window.innerHeight - 7.5 && mine.height <= window.innerHeight - 15 && mine.top > 140)) {
            fail("a floating card is wholly in the window", { card: [mine.left, mine.top, mine.right, mine.bottom] });
        }
        // A CARD OPENED FROM A DIALOG STANDS ON THE OTHER HALF OF THE PAGE, clear of the dialog's tiles (layout rules, "A floating card opens on the half of the page its tile
        // is NOT in"; acrossFrom): wherever the page has chapters side by side, and on a page of one chapter, in the empty half beside it (emptyHalfCentre).
        {
            const dialogs = [...document.querySelectorAll(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")];
            const dialog = dialogs[dialogs.length - 1];
            const chapters = [...document.querySelectorAll(".business-foundation-input[data-anchor]")].filter(frame => !frame.closest(".section-tile-overlay") && frame.getBoundingClientRect().width > 0);
            const sideBySide = chapters.length >= 2 && chapters.some(frame => Math.abs(frame.getBoundingClientRect().top - chapters[0].getBoundingClientRect().top) < 2 && frame !== chapters[0]);
            // (A page of one chapter has the empty half beside it, where the window has room for a second chapter.)
            const lone = chapters.length === 1 && (() => {
                const only = chapters[0].getBoundingClientRect();
                const left = only.left + only.width / 2 < window.innerWidth / 2 ? only.right + 12 : only.left - 12 - only.width;
                return left >= 0 && left + only.width <= window.innerWidth;
            })();
            if (dialog && (sideBySide || lone) && dialog.dataset.tile !== "overview" && dialog.dataset.tile !== "completed") {
                const covered = [...dialog.querySelectorAll(".section-tile, .card-tile")].map(tile => tile.getBoundingClientRect())
                    .filter(tile => tile.width > 0 && tile.left < mine.right - 1 && tile.right > mine.left + 1 && tile.top < mine.bottom - 1 && tile.bottom > mine.top + 1);
                if (covered.length > 0) {
                    fail("a floating card opened from a dialog stands on the other half of the page, clear of the dialog's tiles", { dialog: dialog.dataset.tile, covered: covered.length });
                }
            }
        }
        const wanted = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--open-card-width")) || 480;
        // (Every floating card, whatever it holds: no Goal or Roadmap floats -- a Goal is nested in its Theme's card, the Roadmap is drawn in its dialog; Questions 21.)
        // (The Workspace's form and a founder's card too: one width for every floating card; owner, 2026-11-19 01:41 UTC+2.)
        if (Math.abs(cardBox.width - Math.min(wanted, window.innerWidth - 16)) > 1.5) {
            fail("a floating card is the open card width", { width: cardBox.width, wanted, kind });
        }
        // ITS ARROWS STAND 12px FROM THE CARD ITSELF, AND ITS RAIL'S TAB TOUCHES IT (layout rules section 10, "Carousel arrows stand CAROUSEL_ARROW_GAP (12px) from the
        // card or dialog", "Page tab": a rail stands in a tab touching the frame; the owner's screenshots of 2026-11-19, a financial card stood 13px off its own box).
        {
            // (An arrow in the footer's band -- a tablet held upright, where the rails and their arrows lie in the band at the window's edges (Design 2 s4, "A touch screen
            // (a tablet)") -- stands by the band, not by the card.)
            const inFooterBand = arrow => { for (let up = arrow.parentElement, i = 0; up && i < 5; up = up.parentElement, i++) { const box = rect(up); if (box.width >= window.innerWidth - 1 && box.bottom >= window.innerHeight - 1) return true; } return false; };
            const arrows = [...document.querySelectorAll(".carousel-arrow")].filter(visible).filter(arrow => !inFooterBand(arrow)).map(rect);
            const left = arrows.find(box => box.right <= cardBox.left + cardBox.width / 2);
            const right = arrows.find(box => box.left >= cardBox.left + cardBox.width / 2);
            // (An arrow held in the window at its 4px edge -- a card as wide as a narrow window -- is not measured.)
            if (left && left.left > 4.5 && !rules.near(cardBox.left - left.right, 12, 1)) {
                fail("a floating card's arrows stand 12px from the card", { side: "left", gap: cardBox.left - left.right });
            }
            if (right && right.right < window.innerWidth - 4.5 && !rules.near(right.left - cardBox.right, 12, 1)) {
                fail("a floating card's arrows stand 12px from the card", { side: "right", gap: right.left - cardBox.right });
            }
            const tab = [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].find(visible);
            if (tab) {
                const t = rect(tab);
                const gap = tab.classList.contains("carousel-rail-tab-left") ? cardBox.left - t.right : t.left - cardBox.right;
                if (gap > 1.5) {
                    fail("a floating card's rail tab touches the card", { gap });
                }
            }
        }
        // ONE LEVEL: THE FIRST ROW OF TILES (layout rules section 8; owner, 2026-11-19 13:45 UTC+2, of the Infrastructure Partners & Suppliers card: "This is the
        // proper layout for the floated cards"): the first card's top stands on the top of the first row of tiles of the column it stands over, its box name above it.
        {
            const frames = [...document.querySelectorAll(".conversation-card .business-foundation-card:not(.section-tile-dialog)")].filter(frame => visible(frame) && rect(frame).width > 300 && !frame.closest(".section-tile-overlay, .floating-card-host"));
            // (Frames one under the other, below 1200px: the column is the chapter the open dialog covers, else the one the card's top stands in; layout rules section 8.)
            const across = frames.filter(frame => { const r = rect(frame); return cardBox.left < r.right && cardBox.right > r.left; });
            const dialogOpen = [...document.querySelectorAll(".section-tile-dialog")].filter(visible).pop();
            const overlap = frame => { if (!dialogOpen) return 0; const r = rect(frame), d = rect(dialogOpen); return Math.max(0, Math.min(r.bottom, d.bottom) - Math.max(r.top, d.top)); };
            const covered = dialogChapter();
            const under = across.length > 1
                ? (covered && across.includes(covered) ? covered : dialogOpen && across.some(frame => overlap(frame) > 0) ? across.reduce((best, frame) => overlap(frame) > overlap(best) ? frame : best) : across.find(frame => rect(frame).top <= cardBox.top && rect(frame).bottom > cardBox.top) ?? across[0])
                : across[0];
            const row = under?.querySelector(".section-tile-slot");
            const first = host.querySelector(".floating-card-body");
            // (The page as it rests: the window unscrolled too -- a stacked page under 1200px scrolls the window, and a card fixed to it then stands over a row that moved;
            // the rest place is the next rule's, "a floating card's top stands on the top of the first row", which undoes the scroll.)
            const unscrolled = (!document.querySelector("main.conversation-content") || document.querySelector("main.conversation-content").scrollTop === 0) && window.scrollY < 1;
            if (row && first && unscrolled && rect(row).top - rect(under).top <= 120 && rect(row).top < window.innerHeight - 260) {
                const gap = rect(first).top - rect(row).top;
                if (Math.abs(gap) > 1.5) {
                    fail("a floating card opens on its column's first row of tiles", { gap, card: Math.round(rect(first).top), row: Math.round(rect(row).top), scrollY: Math.round(window.scrollY) });
                }
            }
        }
        // ITS RAIL GOES THROUGH THE BOX IT WAS OPENED FROM (layout rules section 10, "Carousel arrows": "the cards of its tile (of its box, where it was opened from
        // one)"; the owner's bug report of 2026-11-19, a Production Machinery card stepped on into Devices & Tools): over a dialog that shows a box of cards alone
        // (no category tiles), the card's rail has one bullet per card tile of that box.
        {
            const under = [...document.querySelectorAll(".section-tile-dialog")].pop();
            const tab = [...document.querySelectorAll(".carousel-rail.carousel-rail-tab")].find(element => element.getBoundingClientRect().width > 0 && getComputedStyle(element).visibility !== "hidden");
            if (under && tab && under.querySelectorAll("button.section-tile:not(.card-tile)").length === 0) {
                const tiles = under.querySelectorAll("button.card-tile").length;
                const bullets = tab.querySelectorAll(".bullet-rail-list > li").length;
                if (tiles > 0 && bullets > 0 && bullets !== tiles) {
                    fail("a floating card's rail goes through the cards of the box it was opened from", { bullets, tiles, dialog: under.dataset.tile });
                }
            }
        }
        // Centred over its anchor.
        const underline = document.querySelector(".interview-divider");
        const header = document.querySelector(".app-header");
        const footer = document.querySelector(".workspace-footer");
        const bandTop = underline ? Math.max(underline.getBoundingClientRect().bottom, header ? header.getBoundingClientRect().bottom : 0) : 0;
        const bandBottom = footer ? footer.getBoundingClientRect().top : window.innerHeight;
        let centreX = window.innerWidth / 2;
        let centreY = (bandTop + bandBottom) / 2;
        // A card pops up over the OTHER section's column (Infrastructure's over Offering's Capability's and the reverse), at the level of its first row of tiles.
        const columns = [...document.querySelectorAll(".answer-columns.business-capability > .business-foundation-card")];
        if (anchor && columns.length === 2 && columns.includes(anchor)) {
            // (Side by side only: stacked below 1200px, the card keeps its own chapter; layout rules section 8, "Placed on the first row".)
            const other = columns[columns[0] === anchor ? 1 : 0];
            if (Math.abs(box(other).top - box(anchor).top) < box(anchor).height) {
                anchor = other;
            }
        }
        // (The same on every page of two chapters side by side -- the app's otherColumn: a card opens over the chapter on the other half -- such as a Segment's two
        // chapters on Foundation & Engagement; layout rules section 10.)
        else if (anchor) {
            const pair = [...document.querySelectorAll(".business-foundation-input[data-anchor]")].filter(frame => !frame.closest(".section-tile-overlay") && frame.getBoundingClientRect().width > 0);
            const own = box(anchor);
            const beside = pair.filter(frame => frame !== anchor && Math.abs(box(frame).top - own.top) < own.height && (box(frame).left + box(frame).width / 2 < window.innerWidth / 2) !== (own.left + own.width / 2 < window.innerWidth / 2));
            if (pair.length === 2 && pair.includes(anchor) && beside.length === 1) {
                anchor = beside[0];
            }
        }
        // (Chapters one under the other, a dialog open: the card stands over the chapter the dialog covers, as the app places it.)
        anchor = dialogChapter() ?? anchor;
        if (anchor) {
            const a = box(anchor);
            centreX = a.left + a.width / 2;
            // (A card opened from a dialog of a page's one chapter stands in the empty half beside it, where the window has room: emptyHalfCentre.)
            {
                const lone = [...document.querySelectorAll(".business-foundation-input[data-anchor]")].filter(frame => !frame.closest(".section-tile-overlay") && frame.getBoundingClientRect().width > 0);
                const fromDialog = !!document.querySelector(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog");
                if (fromDialog && lone.length === 1 && lone[0] === anchor) {
                    const left = a.left + a.width / 2 < window.innerWidth / 2 ? a.right + 12 : a.left - 12 - a.width;
                    if (left >= 0 && left + a.width <= window.innerWidth) {
                        centreX = left + a.width / 2;
                    }
                }
            }
            if (!bandOnly) {
                const top = Math.max(a.top, bandTop);
                const bottom = Math.min(a.bottom, bandBottom);
                if (bottom - top >= mine.height) centreY = (top + bottom) / 2;
            }
        }
        const x = (mine.left + mine.right) / 2;
        const y = (mine.top + mine.bottom) / 2;
        // (Kept inside the window: the card with its Back button under it is held 8px from every edge.)
        const hostBox = box(host);
        const clampedX = hostBox.left <= 8.5 || hostBox.right >= window.innerWidth - 8.5;
        // (A card opened from a tile inside a dialog stands over the frame on the other half from that tile: either column's centre is right.)
        // (The same with chapters side by side: a card opened from a dialog stands over the chapter on the other half, acrossFrom.)
        const sideChapters = document.querySelector(".section-tile-overlay:not(.floating-overlay) > .section-tile-dialog")
            ? [...document.querySelectorAll(".business-foundation-input[data-anchor]")].filter(frame => !frame.closest(".section-tile-overlay") && frame.getBoundingClientRect().width > 0)
            : [];
        const overEitherColumn = (columns.length === 2 && columns.some(column => Math.abs(x - (box(column).left + box(column).width / 2)) <= 2)) ||
            (sideChapters.length >= 2 && sideChapters.some(frame => Math.abs(x - (box(frame).left + box(frame).width / 2)) <= 2));
        if (!clampedX && !overEitherColumn && Math.abs(x - centreX) > 2) {
            fail("a floating card is centred horizontally over its anchor", { card: x, anchor: centreX });
        }
        // THE TOP of the first card stands on the top of the first row of tiles of its page's column as the page rests (scrolled up): that row's top now
        // plus how far its body is scrolled. The box name stands above that line.
        void centreY; void y; void bandOnly;
        const firstSlot = anchor ? anchor.querySelector(".section-tile-slot") : null;
        const firstBody = host.querySelector(".floating-card-body");
        if (firstSlot && firstBody) {
            const scrolled = firstSlot.closest(".card-scroll") ? firstSlot.closest(".card-scroll").scrollTop : 0;
            const rowTop = box(firstSlot).top + scrolled;
            // (Where that row is out of view -- the cards stacked, the page scrolled -- the stack stands at the top of the band: under the heading's underline.)
            const offset = box(firstBody).top - box(host).top;
            // (Where the box name standing there would cover the words of its column's chapter title, the card stands lower: the name 12px under that
            // title (owner, 2026-11-14 23:25: "1. Homeware Collection" over "2. Designers & Boutique Hotels").)
            // (A card that stands lower is right only where its box name, at that level, would cover the words of a chapter title it stands over: then the name
            // stands 12px under that title.)
            const wanted = Math.min(Math.max(rowTop - offset, bandTop + 8), Math.max(bandTop + 8, bandBottom - 200)) + offset;
            const name = host.querySelector(".floating-card-caption");
            const clearOfTitle = !!name && [...document.querySelectorAll(".tiles-frame-head .field-group-title")].some(title => {
                const t = box(title);
                const n = box(name);
                const nameAbove = box(firstBody).top - n.top;
                return t.width > 0 && t.height > 0 && !title.closest(".section-tile-overlay") && n.left < t.right && n.right > t.left &&
                    wanted - nameAbove < t.bottom + 12 && wanted - nameAbove + n.height > t.top && Math.abs(n.top - (t.bottom + 12)) <= 3;
            });
            if (rowTop < window.innerHeight && Math.abs(box(firstBody).top - wanted) > 3 && !clearOfTitle) {
                fail("a floating card's top stands on the top of the first row of tiles of its column", { card: box(firstBody).top, row: rowTop, wanted, anchor: (anchor.dataset.anchor || anchor.className).slice(0, 60), scrollY: Math.round(window.scrollY) });
            }
            // A stack taller than the room under that top scrolls in itself.
            if (host.hasAttribute("data-tall")) {
                const stack = host.querySelector(".floating-card-stack");
                if (!stack || getComputedStyle(stack).overflowY !== "auto") {
                    fail("a tall floating card scrolls in its stack", { overflowY: stack && getComputedStyle(stack).overflowY });
                }
            }
        }
        // A CHANNEL'S CARD: each Journey Stage's words and its x on one centre line (owner, 2026-11-15 15:01).
        for (const pick of host.querySelectorAll(".business-subchannel-card .business-channel-pick-stage")) {
            const words = pick.querySelector(".option-picker-record-value");
            const x = pick.querySelector(".business-channel-steps > button");
            if (words && x && box(words).height > 0 && box(x).height > 0) {
                const middle = b => (b.top + b.bottom) / 2;
                if (Math.abs(middle(box(words)) - middle(box(x))) > 1) {
                    fail("a channel card's Journey Stage and its x are on one centre line", { stage: words.textContent.trim(), words: middle(box(words)), x: middle(box(x)) });
                }
            }
        }
        return failures;
    }

    root.__layoutProbe = { inventory, check, checkWithTiles, checkFloating, quiet, rules };

})(typeof window !== "undefined" ? window : globalThis);
