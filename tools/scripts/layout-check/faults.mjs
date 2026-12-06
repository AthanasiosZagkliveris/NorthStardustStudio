/*
    THE FAULTS (prove.mjs): for rows of the rule table (rules.mjs), the fault that breaks each on purpose -- the size it runs at, the pages it is put on, and a
    style sheet (css) or a script run every 100ms (js) that breaks the rule the way a slip in the app would. prove.mjs runs each row with its fault and fails
    where the row stays quiet.
*/

// (Where the faults are put: a System whose pages open the kinds of layer a rule reads.)
const IDENTITY = ["Identity System"];
const BRAND = ["Brand System"];
const STRATEGY = ["Strategy System"];
const FINANCIALS = ["Financials"];
const ENGAGEMENT = ["Foundation & Engagement"];
const INFRASTRUCTURE = ["Infrastructure & Capability"];

/** Takes a part's mark off every element that carries it: the element then draws its kind by hand, as a look-alike would. */
const unmark = (part, keep = 0) => "[...document.querySelectorAll('[data-part~=\"" + part + "\"]')].slice(" + keep + ").forEach(node => node.removeAttribute('data-part'));";
const LAYER = ".section-tile-dialog, .floating-card-item";

export const FAULTS = [
    // ---- Each kind drawn by its one component. ----
    { rules: ["title-band-owner"], size: "phone", pages: IDENTITY, js: unmark("dialog-title") + unmark("card-title") + unmark("layer-title") },
    { rules: ["title-band-lookalike"], size: "laptop", pages: IDENTITY, js: "for (const layer of document.querySelectorAll('" + LAYER + "')) { const ground = [...layer.querySelectorAll('[data-part~=\"dialog-title\"], [data-part~=\"card-title\"], [data-part~=\"layer-title\"]')].map(node => getComputedStyle(node).backgroundColor).find(colour => !/rgba\\(0, 0, 0, 0\\)|transparent/.test(colour)); const band = [...layer.querySelectorAll('[data-part~=\"field-band\"]')].pop(); if (ground && band) band.style.backgroundColor = ground; }" },
    { rules: ["tile-owner"], size: "phone", pages: IDENTITY, js: unmark("tile") },
    { rules: ["tick-box-owner"], size: "laptop", pages: INFRASTRUCTURE, js: unmark("tick-box") },
    { rules: ["cell-owner"], size: "phone", pages: IDENTITY, js: unmark("cell") },
    { rules: ["tile-list-clear"], size: "laptop", pages: IDENTITY, css: ".section-tile-list { margin-top: -48px !important; }" },
    { rules: ["label-owner"], size: "phone", pages: IDENTITY, js: unmark("label", 1) },
    { rules: ["line-owner"], size: "phone", pages: IDENTITY, js: unmark("line") + unmark("double-line") },
    { rules: ["field-band-owner"], size: "phone", pages: IDENTITY, js: unmark("field-band") },
    { rules: ["part-tints"], size: "laptop", pages: IDENTITY, css: ":is(" + LAYER + ") [data-part~=\"field-band\"] { background-color: rgba(200, 0, 0, 0.3) !important; }" },
    // ---- The rhythm table, in every layer. ----
    { rules: ["band-content-top"], size: "phone", pages: IDENTITY, css: ":is(" + LAYER + ") .legal-entity-org-section { padding-top: 32px !important; }" },
    { rules: ["band-content-foot"], size: "phone", pages: IDENTITY, css: ":is(" + LAYER + ") .legal-entity-org-section { padding-bottom: 32px !important; }" },
    { rules: ["bands-meet"], size: "phone", pages: IDENTITY, css: ":is(" + LAYER + ") .legal-entity-org-section { margin-bottom: 10px !important; }" },
    { rules: ["section-band-gap"], size: "phone", pages: INFRASTRUCTURE, js: () => {
        // (A line of words stuck on a Section band's double line, with no 12px between.)
        for (const band of document.querySelectorAll(".section-tile-dialog .business-section-band:not([data-prove]), .floating-card-item .business-section-band:not([data-prove])")) {
            band.setAttribute("data-prove", "");
            const words = Object.assign(document.createElement("p"), { textContent: "A line stuck to the band" });
            words.style.margin = "0";
            const rule = band.previousElementSibling?.matches(".business-capability-card-rule-double") ? band.previousElementSibling : band;
            rule.before(words);
        }
    } },
    { rules: ["section-band-double"], size: "phone", pages: INFRASTRUCTURE, css: ":is(" + LAYER + ") .business-capability-card-rule-double { display: none !important; } :is(" + LAYER + ") .business-section-band { border-top: 0 !important; }" },
    { rules: ["first-band-on-title"], size: "phone", pages: ENGAGEMENT, js: () => {
        // (A Section band put under the title band with a strip between them.)
        for (const head of document.querySelectorAll(".section-tile-dialog .business-engagement-section-head:has([data-top-title]):not([data-prove])")) {
            head.setAttribute("data-prove", "");
            const band = Object.assign(document.createElement("div"), { className: "legal-entity-org-section business-section-band", textContent: "A SECTION" });
            band.style.cssText = "margin-top: 12px; height: 48px";
            head.after(band);
            // (From side to side of the layer, as a Section band is.)
            const layer = head.closest(".section-tile-dialog").getBoundingClientRect(), box = band.getBoundingClientRect();
            band.style.marginLeft = layer.left - box.left + "px";
            band.style.marginRight = box.right - layer.right + "px";
        }
    } },
    { rules: ["title-after-back"], size: "phone", pages: IDENTITY, css: "[data-top-title] { padding-left: 32px !important; }" },
    { rules: ["notes-own-band"], size: "phone", pages: BRAND, css: ".brand-asset-slot-icon > .brand-slot-aside { background-color: transparent !important; }" }
];
