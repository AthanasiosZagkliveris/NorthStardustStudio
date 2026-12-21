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

/** Sets style on every element a selector finds, in its own style attribute with !important: the app's sheets sit in cascade layers, and a layer's
 *  !important outranks any sheet put in after it (CSS Cascade 5), so a fault that must win is written on the element itself. */
const force = (selector, declarations) => "document.querySelectorAll(" + JSON.stringify(selector) + ").forEach(node => { for (const [name, value] of Object.entries(" + JSON.stringify(declarations) + ")) node.style.setProperty(name, value, 'important'); });";

/** Takes a part's mark off every element that carries it: the element then draws its kind by hand, as a look-alike would. */
const unmark = (part, keep = 0) => "[...document.querySelectorAll('[data-part~=\"" + part + "\"]')].slice(" + keep + ").forEach(node => node.removeAttribute('data-part'));";
const LAYER = ".section-tile-dialog, .floating-card-item";

/** The example with every payment plan switched on, a deposit and its balance, on a cost by the project: the walk opens few of the cards that hold one, so
 *  every card that can hold a plan draws its rows for this proof. */
const plansOn = example => {
    let at = 0;
    const visit = node => {
        if (Array.isArray(node)) {
            node.forEach(visit);
        } else if (node && typeof node === "object") {
            if (node.paymentPlan && typeof node.paymentPlan === "object") {
                at += 1;
                node.paymentPlan = { on: true, type: "deposit-balance", count: "", lines: [{ id: "prove-" + at + "-a", title: "", percent: "50", date: "" }, { id: "prove-" + at + "-b", title: "", percent: "50", date: "" }] };
                if (node.cost && typeof node.cost === "object") {
                    node.cost = { ...node.cost, frequency: "per-project", price: node.cost.price || "1000" };
                }
                if (typeof node.status === "string") {
                    node.status = "costs";
                }
            }
            Object.values(node).forEach(visit);
        }
    };
    const data = JSON.parse(example);
    visit(data);
    return JSON.stringify(data);
};

export const FAULTS = [
    // ---- Each kind drawn by its one component. ----
    { rules: ["title-band-owner"], size: "phone", pages: IDENTITY, js: unmark("dialog-title") + unmark("card-title") + unmark("layer-title") },
    { rules: ["title-band-lookalike"], size: "laptop", pages: IDENTITY, js: "for (const layer of document.querySelectorAll('" + LAYER + "')) { const ground = [...layer.querySelectorAll('[data-part~=\"dialog-title\"], [data-part~=\"card-title\"], [data-part~=\"layer-title\"]')].map(node => getComputedStyle(node).backgroundColor).find(colour => !/rgba\\(0, 0, 0, 0\\)|transparent/.test(colour)); const band = [...layer.querySelectorAll('[data-part~=\"field-band\"]')].pop(); if (ground && band) band.style.backgroundColor = ground; }" },
    { rules: ["tile-owner"], size: "phone", pages: IDENTITY, js: unmark("tile") },
    { rules: ["tick-box-owner"], size: "laptop", pages: INFRASTRUCTURE, js: unmark("tick-box") },
    { rules: ["cell-owner"], size: "phone", pages: IDENTITY, js: unmark("cell") },
    { rules: ["layer-no-side-scroll"], size: "phone", pages: IDENTITY, css: ":is(" + LAYER + ") [data-part~=\"label\"] { min-width: 600px !important; }" },
    { rules: ["row-x-column"], size: "phone", pages: FINANCIALS, js: force(".financial-milestone, .business-capability-plan-stage", { "margin-right": "0px" }) },
    { rules: ["card-frame-owner"], size: "laptop", pages: INFRASTRUCTURE, js: "document.querySelectorAll('[data-card-frame]').forEach(node => node.removeAttribute('data-card-frame'));" },
    { rules: ["cell-width-step"], size: "laptop", pages: INFRASTRUCTURE, css: ".number-cell[data-size] { width: 103px !important; }" },
    { rules: ["card-frame-room"], size: "laptop", pages: INFRASTRUCTURE, js: force("[data-card-frame]", { "padding-left": "4px" }) },
    { rules: ["card-frame-x"], size: "laptop", pages: INFRASTRUCTURE, js: force("[data-card-frame] [data-part~='card-title'] .strategy-box-remove", { "position": "relative", "left": "-20px" }) },
    { rules: ["card-frame-band"], size: "laptop", pages: INFRASTRUCTURE, js: force("[data-card-frame] [data-part~='card-title']", { "margin-right": "40px" }) },
    { rules: ["tile-list-clear"], size: "laptop", pages: IDENTITY, css: ".section-tile-list { margin-top: -48px !important; }" },
    { rules: ["label-owner"], size: "phone", pages: IDENTITY, js: unmark("label", 1) },
    { rules: ["line-owner"], size: "phone", pages: IDENTITY, js: unmark("line") + unmark("double-line") },
    { rules: ["field-band-owner"], size: "phone", pages: IDENTITY, js: unmark("field-band") },
    { rules: ["part-tints"], size: "laptop", pages: IDENTITY, css: ":is(" + LAYER + ") [data-part~=\"field-band\"] { background-color: rgba(200, 0, 0, 0.3) !important; }" },
    { rules: ["foot-band-takes-tap"], size: "phone", pages: STRATEGY, js: force(".carousel-rail.carousel-rail-tab", { "pointer-events": "none" }) },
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
    { rules: ["notes-own-band"], size: "phone", pages: BRAND, css: ".brand-asset-slot-icon > .brand-slot-aside { background-color: transparent !important; }" },
    // ---- A layer's bands, lines and arrows. ----
    { rules: ["rail-arrows-in-card"], size: "phone", css: ".strategy-card-nav-lane > .strategy-card-nav .page-arrow { margin-inline: 24px !important; }" },
    { rules: ["payment-plan-rows"], size: "phone", pages: INFRASTRUCTURE, seed: plansOn, css: ".business-capability-plan-row { padding-left: 24px !important; }" },
    { rules: ["layer-end"], size: "phone", pages: IDENTITY, css: ".carousel-rail { height: 320px !important; }" },
    { rules: ["name-middle"], size: "phone", pages: IDENTITY, css: ".fold-card-head { padding-top: 12px !important; }" },
    { rules: ["double-before-section"], size: "phone", pages: INFRASTRUCTURE, css: ".business-capability-card-rule-double + .legal-entity-org-section { background-color: transparent !important; }" },
    { rules: ["section-double-every-screen"], size: "phone", pages: INFRASTRUCTURE, css: ".business-capability-card-rule-double { height: 1px !important; border-bottom-width: 0 !important; }" },
    { rules: ["fields-meet"], size: "phone", pages: STRATEGY, css: ".legal-entity-grid + .legal-entity-grid { margin-top: 8px !important; }" },
    { rules: ["line-1px"], size: "phone", pages: IDENTITY, css: ".business-capability-card-rule:not(.business-capability-card-rule-double) { border: 0 !important; height: 3px !important; background-color: rgb(0, 0, 0) !important; }" },
    { rules: ["double-4px"], size: "phone", pages: INFRASTRUCTURE, css: ".business-capability-card-rule-double { height: 7px !important; }" },
    { rules: ["section-band-48", "section-band-height"], size: "phone", pages: INFRASTRUCTURE, css: ".business-section-band { padding-block: 20px !important; }" },
    { rules: ["section-band-no-line"], size: "phone", pages: ENGAGEMENT, js: () => document.querySelectorAll(":is(.section-tile-dialog, .floating-card-body) :is(.section-band, .fold-group-head)").forEach(band => { if (!/^rgb\(/.test(getComputedStyle(band).backgroundColor) || band.querySelector(":scope > [data-prove]")) return; band.style.setProperty("position", "relative", "important"); band.insertAdjacentHTML("beforeend", "<div data-prove style='position: absolute; left: 0; right: 0; top: 24px; height: 0; border-top: 1px solid rgb(255, 0, 0)'></div>"); }) },
    { rules: ["info-answers"], size: "phone", pages: IDENTITY, js: "document.querySelectorAll('.info-note-button').forEach(button => { button.disabled = true; });" },
    { rules: ["fold-arrow-line"], size: "phone", pages: ENGAGEMENT, css: ".strategy-box-toggle svg, .label-arrow svg, .fold-arrow-shape { transform: translateY(6px) !important; }" },
    // ---- A phone's layer, upright. ----
    { rules: ["phone-layer-side-to-side"], size: "phone", pages: IDENTITY, css: ".section-tile-overlay > .section-tile-dialog { width: calc(100% - 24px) !important; }" },
    { rules: ["phone-layer-under-header"], size: "phone", pages: IDENTITY, css: ".section-tile-overlay > .section-tile-dialog { transform: translateY(24px) !important; }" },
    { rules: ["phone-layer-no-frame"], size: "phone", pages: IDENTITY, css: ".section-tile-overlay > .section-tile-dialog { box-shadow: 0 0 6px rgb(0, 0, 0) !important; }" },
    { rules: ["phone-back-arrow-alone"], size: "phone", pages: IDENTITY, js: "document.querySelectorAll('.layer-top-back:not(:has(.prove-words))').forEach(back => back.insertAdjacentHTML('beforeend', '<span class=\"prove-words\">Back</span>'));" },
    { rules: ["phone-back-named"], size: "phone", pages: IDENTITY, js: "document.querySelectorAll('.layer-top-back').forEach(back => { back.setAttribute('aria-label', ''); back.querySelectorAll('.sr-only, .visually-hidden').forEach(node => node.remove()); });" },
    { rules: ["phone-dialog-two-a-row"], size: "phone", pages: IDENTITY, css: ".section-tile-dialog .section-tile-slot { grid-column: 1 / -1 !important; }" },
    { rules: ["phone-open-answer-two-lines"], size: "phone", pages: IDENTITY, css: "textarea.interview-input { height: 24px !important; min-height: 0 !important; }" },
    { rules: ["phone-back-24"], size: "phone", pages: IDENTITY, css: ".back-arrow { width: 32px !important; height: 32px !important; }" },
    { rules: ["phone-layer-title-h2"], size: "phone", pages: IDENTITY, css: "[data-top-title], [data-top-title] * { font-size: 30px !important; }" },
    { rules: ["phone-rail-even"], size: "phone", pages: IDENTITY, js: "document.querySelectorAll('.carousel-rail').forEach(rail => { const dot = rail.querySelector('.bullet-rail-item'); if (dot) dot.style.transform = 'translateX(-10px)'; });" },
    // (THE PHONE RAIL, ONE PART (Design 2 s4, "The phone rail"): each of its rows broken the way a slip would -- an arrow dropped, a bullet off the line, an arrow
    // moved in, the bullets bunched to one arrow, a bullet against an arrow, a layer running under its rail held sideways.)
    { rules: ["phone-rail-parts"], size: "phone", pages: INFRASTRUCTURE, css: ".bullet-rails .page-arrow[data-direction=\"previous\"] { display: none !important; }" },
    { rules: ["phone-rail-line"], size: "phone", pages: INFRASTRUCTURE, css: ".bullet-rails .bullet-rail-dot { translate: 0 -5px !important; }" },
    { rules: ["phone-rail-inset"], size: "phone", pages: INFRASTRUCTURE, css: ".bullet-rails .page-arrow[data-direction=\"previous\"] { translate: 8px 0 !important; }" },
    { rules: ["phone-rail-spread"], size: "phone", pages: INFRASTRUCTURE, js: force(".bullet-rails .bullet-rail-left .bullet-rail-list > li:first-child", { translate: "-10px 0" }) },
    { rules: ["phone-rail-gaps"], size: "phone", pages: INFRASTRUCTURE, js: force(".bullet-rails .bullet-rail-left .bullet-rail-list > li:first-child", { translate: "-72px 0" }) },
    { rules: ["phone-layer-rail-parts"], size: "sideways", pages: IDENTITY, css: ".page-arrow.carousel-arrow[data-direction=\"next\"] { visibility: hidden !important; }" },
    { rules: ["phone-layer-rail-line"], size: "sideways", pages: IDENTITY, css: ".carousel-rail .bullet-rail-dot { translate: -5px 0 !important; }" },
    { rules: ["phone-layer-rail-inset"], size: "sideways", pages: IDENTITY, js: force(".page-arrow.carousel-arrow", { right: "4px" }) },
    { rules: ["phone-layer-rail-spread"], size: "sideways", pages: IDENTITY, js: force(".carousel-rail .bullet-rail-list", { "justify-content": "flex-start" }) },
    { rules: ["phone-layer-rail-gaps"], size: "sideways", pages: IDENTITY, js: force(".carousel-rail", { top: "calc(var(--layer-rail-arrow-top) + 24px)" }) + force(".carousel-rail .bullet-rail-list", { "justify-content": "flex-start" }) },
    { rules: ["phone-layer-rail-clear"], size: "sideways", pages: IDENTITY, js: force(".section-tile-overlay > .section-tile-dialog", { width: "100%", "max-width": "100%", "margin-right": "0" }) + force(".carousel-rail, .page-arrow.carousel-arrow", { "z-index": "100" }) },
    { rules: ["phone-one-no-arrows"], size: "phone", pages: IDENTITY, js: "document.querySelectorAll('.carousel-rail').forEach(rail => [...rail.querySelectorAll('.bullet-rail-item')].slice(1).forEach(dot => { dot.style.display = 'none'; }));" },
    { rules: ["phone-layer-scroll-marker"], size: "phone", pages: IDENTITY, css: ".phone-scroll-marker { display: none !important; }" },
    { rules: ["opener-halo"], size: "laptop", pages: FINANCIALS, css: ".section-tile[data-opener-tile] { box-shadow: none !important; }" },
    { rules: ["figures-grouped"], size: "phone", pages: FINANCIALS, js: "for (const input of document.querySelectorAll('input')) { if (/\\((£|€|\\$|[A-Z]{3})\\)/.test(input.getAttribute('aria-label') ?? '') && document.activeElement !== input) input.value = '13000'; }" },
    { rules: ["stacked-rows"], size: "phone", pages: INFRASTRUCTURE, css: ".business-foundation-field:not(.optional-field):has(> .business-foundation-label-info > .business-foundation-tick-inline) > :not(:first-child) { margin-left: 32px !important; }" },
    { rules: ["static-name-edge"], size: "phone", pages: FINANCIALS, css: ".strategy-box-number, .legal-entity-card-number { margin-left: 12px !important; }" },
    { rules: ["dialog-symbol"], size: "phone", pages: INFRASTRUCTURE, css: ".section-tile-title-symbol { width: 60px !important; height: 60px !important; }" },
    { rules: ["resource-symbols-layer"], size: "laptop", pages: INFRASTRUCTURE, css: ".section-tile-list[data-symbols] > * { width: 30px !important; height: 30px !important; }" },
    { rules: ["one-tile-rule-layer"], size: "phone", pages: IDENTITY, css: ".section-tile-dialog .section-tile-list { display: block !important; visibility: visible !important; height: auto !important; }", js: "document.querySelectorAll('.section-tile-dialog .section-tile-list[data-no-room]').forEach(list => list.removeAttribute('data-no-room'));" },
    // ---- A phone's layer, the narrowest. ----
    { rules: ["phone-on-screen"], size: "phone-narrow", pages: IDENTITY, css: ".section-tile-dialog .legal-entity-org-section { transform: translateX(48px) !important; }" },
    { rules: ["phone-words-on-screen"], size: "phone-narrow", pages: IDENTITY, js: "document.querySelectorAll('.section-tile-dialog [data-top-title]:not(:has([data-prove]))').forEach(title => title.insertAdjacentHTML('beforeend', '<span data-prove style=\"display: inline-block !important; width: 40px !important; white-space: nowrap !important; overflow: visible !important\">Words that never wrap run past the side</span>'));" },
    { rules: ["recorded-gap"], size: "phone-narrow", pages: FINANCIALS, css: ".floating-card-recorded { margin-bottom: 32px !important; }" },
    { rules: ["label-beside-clear"], size: "phone-narrow", pages: IDENTITY, css: ".legal-entity-field { display: flex !important; flex-direction: row !important; } .legal-entity-field > :first-child { flex: none !important; width: 60px !important; white-space: nowrap !important; overflow: visible !important; }" },
    { rules: ["label-over-6"], size: "phone-narrow", pages: IDENTITY, css: ":is(.legal-entity-label-info, .business-foundation-label-info, .field-label) + * { margin-top: 20px !important; }" },
    // ---- A phone held sideways. ----
    { rules: ["sideways-back-on-title"], size: "sideways", pages: IDENTITY, js: "document.querySelectorAll('.section-tile-dialog > .layer-top-back, .floating-card-host > .layer-top-back').forEach(back => back.parentElement.parentElement.append(back));" },
    { rules: ["sideways-one-back"], size: "sideways", pages: IDENTITY, css: ".layer-top-back { display: none !important; }" },
    { rules: ["sideways-back-inside"], size: "sideways", pages: IDENTITY, css: ".layer-top-back { transform: translateX(-16px) !important; }" },
    { rules: ["sideways-back-line"], size: "sideways", pages: IDENTITY, css: ".layer-top-back { transform: translateY(40px) !important; }" },
    { rules: ["sideways-no-reserve"], size: "sideways", pages: IDENTITY, css: ".section-tile-overlay { padding-bottom: 40px !important; }" },
    { rules: ["roadmap-full-width"], size: "sideways", pages: STRATEGY, css: ".section-tile-dialog:has(.roadmap-bar), .floating-card-body:has(.roadmap-bar) { width: 70% !important; }" },
    { rules: ["roadmap-bar-name"], size: "sideways", pages: STRATEGY, css: ".roadmap-bar { max-width: 40px !important; } .roadmap-bar-label { overflow: hidden !important; }", js: "document.querySelectorAll('.roadmap-bar[data-name-out]').forEach(bar => bar.removeAttribute('data-name-out'));" },
    // ---- A laptop's layer. ----
    { rules: ["tint-steps"], size: "laptop", pages: IDENTITY, css: ".legal-entity-org-section { background-color: rgba(0, 0, 200, 0.3) !important; }" },
    { rules: ["float-top-band"], size: "laptop", pages: FINANCIALS, css: ".floating-card-item *, .floating-card-item { background-color: transparent !important; background-image: none !important; }" },
    { rules: ["roadmap-month-lines"], size: "laptop", pages: STRATEGY, css: ".roadmap-column-line:nth-child(2n) { border-left-color: rgb(255, 0, 0) !important; }" },
    { rules: ["completed-band-grey"], size: "laptop", pages: INFRASTRUCTURE, css: ".section-tile-dialog-completed .business-capability-column > .business-engagement-section-head:first-child { background-color: rgb(200, 0, 0) !important; }" },
    { rules: ["dates-day-first"], size: "laptop", pages: INFRASTRUCTURE, js: "document.querySelectorAll('.date-cell input').forEach(input => { if (document.activeElement !== input) input.value = '04/13/2026'; });" },
    // ---- A page. ----
    { rules: ["phone-band-48"], size: "phone", pages: INFRASTRUCTURE, css: ".workspace-footer { height: 60px !important; }" },
    { rules: ["phone-only-tiles-coloured"], size: "phone", pages: INFRASTRUCTURE, js: force(".page-group, .segment-chapter, .column-tiles-page, .business-foundation-input:has(.section-tiles-quad)", { "background-color": "rgb(255, 230, 230)" }) },
    { rules: ["phone-page-end"], size: "phone", pages: INFRASTRUCTURE, css: "main.conversation-content { padding-bottom: 96px !important; }" },
    { rules: ["phone-page-rail-even"], size: "phone", pages: FINANCIALS, js: "document.querySelectorAll('.bullet-rails .bullet-rail').forEach(rail => { const dot = rail.querySelector('.bullet-rail-item'); if (dot) dot.style.transform = 'translateX(-10px)'; });" },
    // (Only once the page is open: the walk opens a page from its Pages rail.)
    { rules: ["phone-page-one-no-arrows"], size: "phone", pages: FINANCIALS, js: () => {
        // (Put in from the second time the Financials page is drawn: the first is the walk reading the Business System's pages from its rail, which must still
        // list them all.)
        if (!/Financials/.test(document.querySelector(".interview-header h1")?.textContent ?? "")) return;
        if (!window.__proveCounted) { window.__proveCounted = true; sessionStorage.setItem("prove-financials", String(Number(sessionStorage.getItem("prove-financials") ?? 0) + 1)); }
        if (Number(sessionStorage.getItem("prove-financials")) < 2) return;
        document.querySelectorAll(".bullet-rails .bullet-rail").forEach(rail => [...rail.querySelectorAll(".bullet-rail-item")].slice(1).forEach(dot => dot.style.setProperty("display", "none", "important")));
    } },
    { rules: ["phone-scroll-marker"], size: "phone", pages: INFRASTRUCTURE, css: "main.conversation-content { min-height: 2400px !important; } .phone-scroll-marker { display: none !important; }" },
    { rules: ["tile-lists-edge"], size: "phone", pages: INFRASTRUCTURE, css: ".card-tile-slot:nth-child(odd) > .section-tile-links-layer > .section-tile-list { margin-left: 8px !important; }" },
    { rules: ["title-arrow-list"], size: "phone", pages: IDENTITY, js: "const head = document.querySelector('.interview-header'); if (head && !head.querySelector('.label-arrow')) head.insertAdjacentHTML('beforeend', '<button class=\"label-arrow\" aria-label=\"Opens help\">▷</button>');" },
    { rules: ["press-area"], size: "phone", pages: IDENTITY, css: ":root { --press-area: 30px !important; }" },
    { rules: ["part-places"], size: "phone", pages: FINANCIALS, css: ".bullet-rails .bullet-rail { transform: translateY(-240px) !important; }" },
    { rules: ["tablet-back"], size: "tablet-upright", pages: IDENTITY, css: ".back-button { transform: translateY(24px) !important; }" },
    { rules: ["completed-row-columns"], size: "phone", pages: INFRASTRUCTURE, css: ".section-tiles-completed .section-tile { transform: translateX(24px) !important; }" },
    { rules: ["header-title"], size: "tablet", pages: IDENTITY, css: ".app-header-organization-name { display: inline !important; visibility: visible !important; }" },
    { rules: ["rail-across"], size: "laptop-small", pages: INFRASTRUCTURE, js: force(".bullet-rails .bullet-rail", { transform: "translateY(520px)" }) },
    { rules: ["page-tags-12"], size: "laptop", pages: INFRASTRUCTURE, css: ".bullet-rails .bullet-rail { margin-top: 24px !important; }" },
    { rules: ["resource-symbols"], size: "laptop", pages: INFRASTRUCTURE, css: ".section-tile-list[data-symbols] > * { width: 30px !important; height: 30px !important; }" },
    { rules: ["one-tile-rule"], size: "phone-narrow", pages: INFRASTRUCTURE, css: ".section-tile-list[data-no-room], .section-tile-list { display: block !important; visibility: visible !important; height: auto !important; }", js: "document.querySelectorAll('.section-tile-list[data-no-room]').forEach(list => list.removeAttribute('data-no-room'));" },
    { rules: ["first-row-gap"], size: "phone", pages: IDENTITY, js: force(".page-group, .conversation-card > .field-page", { "margin-top": "20px" }) },
    { rules: ["phone-title-gaps"], size: "phone", pages: IDENTITY, css: ".interview-header h1 { margin-left: 24px !important; }" },
    { rules: ["phone-title-button"], size: "phone", pages: IDENTITY, css: ".interview-header h1 button { height: 64px !important; }" },
    { rules: ["landscape-no-scroll"], size: "window-1440x770", pages: IDENTITY, css: "main { min-height: 2400px !important; }" },
    { rules: ["master-square"], size: "window-1440x770", pages: IDENTITY, css: ".section-tiles-quad .section-tile-slot:first-child .section-tile { aspect-ratio: auto !important; height: 80px !important; }" },
    { rules: ["back-under-logo"], size: "laptop", pages: IDENTITY, css: ".back-button { margin-left: 24px !important; }" },
    { rules: ["chapters-centred"], size: "laptop", pages: IDENTITY, css: ".page-group, .segment-chapter, .column-tiles-page, .business-foundation-input:has(.section-tiles-quad) { transform: translateX(-120px) !important; }" },
    // ---- What a press, a scroll or a resize shows. ----
    { rules: ["list-stays-open"], size: "phone", pages: ENGAGEMENT, js: "if ([...document.querySelectorAll('.section-tile-overlay, .floating-card-host')].some(host => host.scrollTop > 0)) document.querySelectorAll('.label-arrow[aria-expanded=\"true\"]:not([aria-controls])').forEach(arrow => arrow.click());" },
    { rules: ["back-after-resize"], size: "phone", pages: IDENTITY, css: ".layer-top-back { transform: translateY(80px) !important; }" },
    { rules: ["tapped-back"], size: "phone", pages: IDENTITY, css: ".layer-top-back:focus, .layer-top-back:focus * { color: rgb(0, 0, 255) !important; }" },
    { rules: ["touch-scroll"], size: "phone", pages: IDENTITY, css: ".section-tile-overlay, .section-tile-overlay * { touch-action: none !important; overflow: hidden !important; }" },
    { rules: ["card-top-band"], size: "laptop", pages: IDENTITY, js: force(".section-tile-dialog *", { "background-color": "transparent", "background-image": "none", "box-shadow": "none" }) },
    { rules: ["note-type"], size: "phone", pages: IDENTITY, css: ".info-note-panel p, .info-note-panel li { font-style: italic !important; }" },
    { rules: ["note-gaps"], size: "phone", pages: IDENTITY, css: ".info-note-paragraph + .info-note-paragraph { margin-top: 24px !important; }" },
    { rules: ["popup-closes"], size: "phone", pages: IDENTITY, js: "const open = document.querySelector('.info-note-panel:not([data-prove])'); if (open) { window.proveKept = open.cloneNode(true); window.proveKept.dataset.prove = ''; } else if (window.proveKept && !window.proveKept.isConnected) document.body.append(window.proveKept);" },
    { rules: ["no-empty-band"], size: "phone", pages: IDENTITY, css: ".workspace-footer { background-color: rgb(255, 0, 0) !important; display: block !important; height: 48px !important; } .workspace-footer button, .workspace-footer a, .bullet-rails .bullet-rail-dot, .bullet-rails .page-arrow { display: none !important; }" },
    { rules: ["empty-band-no-room"], size: "phone", pages: IDENTITY, css: ".workspace-footer button, .workspace-footer a, .bullet-rails .bullet-rail-dot, .bullet-rails .page-arrow { display: none !important; } main.conversation-content { padding-bottom: 80px !important; }" },
    { rules: ["page-titles-one"], size: "phone", pages: ["Identity System", "Brand System"], js: "const title = document.querySelector('.interview-header h1 > span'); if (title) title.style.fontSize = /Brand/.test(title.textContent) ? '30px' : '';" },
    { rules: ["chapter-titles-one"], size: "phone", pages: ["Identity System", "Brand System", "Infrastructure & Capability", "Foundation & Engagement"], js: "const other = /Infrastructure/.test(document.querySelector('.interview-header h1')?.textContent ?? ''); document.querySelectorAll('.business-foundation-input .answer-column-label, .segment-chapter:not([hidden]) .tiles-frame-head .field-group-title').forEach(head => head.style.setProperty('font-size', other ? '30px' : '', other ? 'important' : ''));" },
    { rules: ["phone-title-place"], size: "phone", pages: ["Financials", "Infrastructure & Capability"], js: "const title = document.querySelector('.interview-header h1'); if (title) title.style.paddingTop = /Financials/.test(title.textContent) ? '24px' : '';" },
    // (On a System of several pages: a one-page System is opened by its title, so a title that does not name it is not opened at all.)
    { rules: ["title-names-system"], size: "laptop", pages: FINANCIALS, js: "const title = document.querySelector('.interview-header h1'); const walker = title && document.createTreeWalker(title, NodeFilter.SHOW_TEXT); while (walker?.nextNode()) { if (walker.currentNode.textContent.includes('Business System')) walker.currentNode.textContent = walker.currentNode.textContent.replace('Business System', 'A page'); }" },
    // ---- The hover reactions in a layer, with a mouse. ----
    { rules: ["card-hover-date", "card-hover-calendar"], size: "laptop", pages: INFRASTRUCTURE, js: force(".date-cell, .date-cell > *", { "box-shadow": "none", transition: "none" }) + force(".date-cell-calendar-button", { "background-color": "transparent", transition: "none" }) },
    { rules: ["card-hover-box", "card-hover-i"], size: "laptop", pages: IDENTITY, js: force(".section-tile-dialog .section-tile", { "box-shadow": "none", transition: "none" }) + force(".info-note-button", { "background-color": "transparent", transition: "none" }) },
    { rules: ["card-hover-text-link"], size: "laptop", pages: ENGAGEMENT, js: force(".text-link", { "text-decoration-line": "none", transition: "none" }) },
    { rules: ["card-hover-link-symbol", "card-hover-funnel"], size: "laptop", pages: INFRASTRUCTURE, css: ".business-link-symbol-icon, .business-link-symbol:hover .business-link-symbol-icon { transform: none !important; transition: none !important; } .funnel-box, .funnel-box:hover { background-color: transparent !important; transition: none !important; }" },
    { rules: ["calendar-card"], size: "laptop", pages: STRATEGY, css: ".date-cell-popup button { border-width: 1px !important; }" },
    { rules: ["colour-card"], size: "laptop", pages: BRAND, js: "if (!window.proveEscape) { window.proveEscape = true; addEventListener('keydown', event => { if (event.key === 'Escape' && document.querySelector('.date-cell-popup')) event.stopImmediatePropagation(); }, true); }" },
    // ---- The places outside the System pages. ----
    { rules: ["plan-milestone-rows"], size: "laptop", css: ".business-capability-plan-row.business-capability-plan-stage { margin-right: 0 !important; }" },
    { rules: ["title-menu-card"], size: "laptop", css: ".card-title-block > .card-title-help[role=\"menu\"] { left: 0 !important; right: 0 !important; width: auto !important; translate: none !important; background: var(--bg-help) !important; }" },
    { rules: ["title-menu-pitch"], size: "laptop", css: ".card-title-block > .card-title-help[role=\"menu\"] { gap: 8px !important; --menu-option-padding-block: 8px !important; --menu-option-height: auto !important; }" },
    { rules: ["stray-key-no-ring"], size: "laptop", js: "if (!window.proveStrayKey) { window.proveStrayKey = true; addEventListener('keydown', event => { if (event.key === 'Shift' || event.key === 'PrintScreen') event.stopImmediatePropagation(); }, true); }" },
    { rules: ["panels-over-layers"], size: "laptop", css: "body:has(.section-tile-overlay) :is(.notepad-panel, .org-calendar-panel) { z-index: 29 !important; } body::after { content: none !important; }" },
    { rules: ["strategy-nested-cards"], size: "laptop", css: ".strategy-metric-box > .strategy-box-head::before { content: none !important; }" },
    { rules: ["strategy-nested-cards"], size: "laptop", css: ".section-tile-dialog:has(.strategy-theme-dialog) { padding-top: 12px !important; }" },
    { rules: ["strategy-nested-cards"], size: "laptop", css: ".strategy-box-body > .optional-field:first-child { margin-top: 0 !important; }" },
    { rules: ["strategy-nested-cards"], size: "laptop", css: ".strategy-theme-dialog :is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box) { border-color: rgb(201, 201, 201) !important; }" },
    { rules: ["dialog-tile-titles-one-size"], size: "laptop", pages: ["Strategy System"], css: ".strategy-period-roadmap .section-tile-title { font-size: 31px !important; }" },
    { rules: ["dialog-tile-titles-item-size"], size: "laptop", pages: ["Strategy System"], css: ".section-tile-dialog .section-tile[data-title-small] > .section-tile-title { font-size: var(--font-small) !important; }" },
    { rules: ["view-choice-title-one-row"], size: "laptop", pages: ["Foundation & Engagement"], css: ".business-engagement-section-head > .capability-overview-views { --radio-choice-size: var(--font-h3); } .business-engagement-section-head:has(> .capability-overview-views) { flex-wrap: nowrap !important; }" },
    { rules: ["title-band-hugs-row"], size: "laptop", css: ".strategy-box-head:has(> .strategy-numbered-name) { --strategy-head-row: 44px !important; }" },
    { rules: ["title-band-title-only"], size: "laptop", css: ":is(.strategy-goal-box, .strategy-objective-box, .strategy-metric-box, .strategy-theme-fields) > .strategy-box-head:not([data-top-title])::before { height: auto !important; bottom: -12px !important; }" },
    { rules: ["theme-title-dialog-size"], size: "laptop", css: ".strategy-theme-fields > .strategy-box-head.strategy-theme-head > .strategy-head-kind { font-size: var(--font-item) !important; }" },
    // (A divider the paint never marks: its line stops at the columns' foot (owner, 2026-12-12). The check once read only marked dividers and missed it.)
    { rules: ["column-divider-full-length"], size: "window-2040x1110", pages: ENGAGEMENT, js: "const set = Element.prototype.setAttribute; Element.prototype.setAttribute = function (name, value) { if (name === 'data-divider-run') return; return set.call(this, name, value); }; for (const field of document.querySelectorAll('[data-divider-run]')) { field.removeAttribute('data-divider-run'); field.style.removeProperty('border-left-color'); }" },
    { rules: ["divider-card-hue"], size: "laptop", pages: ["Foundation & Engagement"], css: ".segment-chapter-groups::before { background: rgb(54, 68, 97) !important; }" },
    { rules: ["page-title-no-period"], size: "laptop", pages: ["Financials"], css: ".interview-header-page-title::after { content: \" · Feb 2025 – Jan 2028\"; }" },
    { rules: ["typeface-names-size"], size: "laptop", pages: BRAND, css: ".brand-specimens { font-size: var(--font-body) !important; }" },
    { rules: ["back-arrow-12-before-title"], size: "laptop", pages: ["Strategy System"], css: "[data-title-back] > .back-button.dialog-title-back.dialog-title-back, [data-part~=\"dialog-title\"] > .back-button.dialog-title-back.dialog-title-back { margin-right: 12px !important; }" },
    { rules: ["paired-cells-one-width"], size: "laptop", pages: ["Infrastructure & Capability"], css: ".number-cell[data-step-shared] { width: 80px !important; }" },
    { rules: ["age-band-one-row"], size: "laptop", pages: ["Foundation & Engagement"], css: ".business-profile-age-band { grid-column: 1 / -1 !important; grid-row: 2 !important; }" },
    { rules: ["floated-x-room"], size: "laptop", pages: ["Foundation & Engagement"], css: ".floating-card-body .column-tile-content > .business-foundation-card { --card-x-column: 0px !important; }" },
    { rules: ["status-pill-tick-end"], size: "laptop", pages: ["Identity System"], css: ".legal-entity-total-tick { order: -1 !important; margin-left: 0 !important; }" },
    { rules: ["title-alone-middle"], size: "laptop", pages: ["Strategy System"], css: ".section-tile-dialog .section-tile[data-title-alone] > .section-tile-title { padding-bottom: 12px !important; }" },
    { rules: ["card-band-run"], size: "laptop", pages: ["Foundation & Engagement"], css: ".section-tile-dialog .legal-entity-org-section, .floating-card-body .legal-entity-org-section { background-color: rgba(120, 80, 60, 0.12) !important; }" },
    { rules: ["question-group-line"], size: "laptop", pages: ["Foundation & Engagement"], css: ".radio-choice > .business-tick-heading:not(:first-child) { border-top: 0 !important; }" },
    { rules: ["divider-edge-to-edge"], size: "laptop", pages: IDENTITY, css: ".section-tile-dialog::after { top: 40px !important; }" },
    { rules: ["divider-one-weight"], size: "laptop", pages: IDENTITY, css: ".legal-entity-grid-organization::before { border-left-width: 3px !important; }" },
    { rules: ["note-card-tint", "notes-card-tint"], size: "laptop", css: ".notepad-note{background:#fafafa !important}" },
    { rules: ["calendar-note-tone"], size: "laptop", js: force(".notepad-note .date-cell", { "--plus-fill": "rgb(132, 62, 62)" }) },
    { rules: ["landing-name"], size: "phone", css: ".organization-name { width: 2000px !important; max-width: none !important; flex: none !important; }" },
    { rules: ["cell-not-login"], size: "laptop", js: "document.querySelectorAll('.your-name-input').forEach(node => node.id = 'username');" },
    // (A dropdown whose options are written in the page again, before a cell: Bitwarden reads "email" as the cell's label; owner, 2026-12-16.)
    { rules: ["cell-not-login-layer"], size: "laptop", pages: INFRASTRUCTURE, js: "document.querySelectorAll('.number-cell, .interview-input:not(button)').forEach(node => { if (!node.previousElementSibling?.matches('.fault-words')) { const words = document.createElement('span'); words.className = 'fault-words'; words.hidden = true; words.textContent = 'Klaviyo email marketing'; node.before(words); } });" },
    { rules: ["landing-phone-buttons"], size: "phone", js: force(".landing button.strategy-add-button:not(header *)", { width: "64px", "min-width": "64px", "max-width": "none", flex: "none" }) },
    { rules: ["capability-arrows"], size: "window-1870x1000", css: ".bullet-rail-head > .page-arrow { transform: translateY(32px) !important; }" },
    { rules: ["systems-centred"], size: "laptop", css: ".capability-systems-frame { border: 1px solid rgb(255, 0, 0) !important; }" },
    { rules: ["header-note-after-title"], size: "sideways", pages: INFRASTRUCTURE, js: force(".interview-header h1 > .info-note", { order: "0" }) + force(".interview-header h1 > .interview-header-page-title", { order: "1" }) },
    { rules: ["capability-title-centred"], size: "laptop", js: force(".conversation-card > .interview-header > .interview-header-title-row", { "justify-content": "flex-start" }) },
    { rules: ["systems-fill"], size: "laptop", css: ".capability-systems-frame .section-tile { height: 100px !important; }" },
    { rules: ["system-symbol"], size: "laptop", css: ".section-tile-title-mark { width: 10px !important; }" },
    { rules: ["taskbook-planner-rows"], size: "phone", css: ".taskbook .taskbook-person-rows.taskbook-person-rows { grid-template-columns: 120px 80px 80px 160px 44px !important; }" },
    { rules: ["taskbook-time-grid"], size: "phone", css: ".taskbook .time-grid-table { grid-template-columns: var(--time-grid-side) repeat(7, var(--control-date)) !important; }" },
    { rules: ["taskbook-leave-rows"], size: "phone", css: ".taskbook .taskbook-leave-row { grid-template-columns: 18px 360px 160px 44px !important; }" },
    { rules: ["taskbook-year"], size: "phone", css: ".taskbook .taskbook-year-months { grid-template-columns: repeat(3, 260px) !important; }" },
    { rules: ["workbook-back"], size: "laptop", js: force(".workspace-footer .back-link", { "margin-left": "32px" }) },
    { rules: ["workbook-top-band"], size: "laptop", css: ".workbook-panel *, .workbook-panel::before, .workbook-panel::after { background-color: transparent !important; background-image: none !important; box-shadow: none !important; } .workbook-panel { box-shadow: none !important; background-image: none !important; }" },
    { rules: ["band-heights"], size: "laptop", js: "const head = document.querySelector('.workbook-panel > .workbook-head'); if (head) for (const name of ['height', 'min-height']) head.style.setProperty(name, head.textContent.length % 2 ? '80px' : '56px', 'important');" },
    { rules: ["settings-cell-width-step"], size: "laptop", css: ".settings-page .number-cell[data-size] { width: 103px !important; }" },
    { rules: ["settings-level"], size: "laptop", css: ".settings-page > .review-title { padding-top: 24px !important; }" },
    { rules: ["settings-stages"], size: "phone", js: force(".settings-stages-table tbody td[data-label]:nth-of-type(2)", { "grid-template-columns": "minmax(0, 1fr) 136px" }) },
    { rules: ["settings-section-band"], size: "phone", css: ".settings-page .settings-section .review-group-title { background-color: transparent !important; }" },
    { rules: ["settings-asset-band"], size: "phone", css: ".settings-assets-table tr.settings-assets-category, .settings-assets-table tr.settings-assets-category th { background-color: transparent !important; }" },
    { rules: ["phone-only-control"], size: "laptop", css: ".settings-page .settings-top-back { display: inline-flex !important; visibility: visible !important; }" },
    { rules: ["phone-calendar"], size: "phone", css: ".org-calendar-side .org-calendar-month-label { transform: translateX(24px) !important; }" },
    { rules: ["calendar-month"], size: "laptop", css: ".org-calendar-day-outside { display: none !important; }" },
    { rules: ["calendar-day-list"], size: "laptop", css: ".org-calendar-selected-title .org-calendar-today { margin-left: 0 !important; }" },
    { rules: ["calendar-entry"], size: "laptop", css: ".org-calendar-day-note .card-x-row > .card-title-remove { margin-right: 20px !important; }" },
    { rules: ["settings-band-48"], size: "phone", css: ".settings-page .settings-section .review-group-title { min-height: 64px !important; }" },
    { rules: ["settings-order"], size: "laptop", js: "const sheet = document.querySelector('.settings-page'); const first = sheet?.querySelector('.settings-section'); if (first && !sheet.dataset.prove) { sheet.dataset.prove = ''; sheet.append(first); }" },
    { rules: ["settings-no-table-reset"], size: "phone", js: "const head = document.querySelector('.settings-page thead th'); if (head && !head.querySelector('[data-prove]')) head.insertAdjacentHTML('beforeend', '<button data-prove aria-label=\"Reset the table\">Reset</button>');" },
    { rules: ["settings-row-reset-gap"], size: "phone", css: ".settings-page button[aria-label^=\"Reset \"] { margin-left: 24px !important; }" },
    { rules: ["settings-one-set-of-columns"], size: "laptop", js: force(".settings-page .settings-stages-table col:first-child, .settings-page .settings-stages-table tr > :first-child", { width: "480px" }) },
    // (The same-style rows (one look per kind): a look-alike is one place of a kind drawn another way, so each fault changes about half its places, by the
    //  parity of their words, and leaves the rest; on every element in the place but its "i", as a part's words sit in a child that sets its own type.)
    { rules: ["section-bands-one-look"], size: "phone", pages: ENGAGEMENT, js: () => { const deep = (node, name, value) => [node, ...node.querySelectorAll("*")].filter(each => !each.closest(".info-note")).forEach(each => each.style.setProperty(name, value, "important")); document.querySelectorAll(".section-band").forEach(band => { if (band.textContent.trim().length % 2) deep(band, "font-size", "22px"); }); } },
    { rules: ["dialog-titles-one-look"], size: "laptop", pages: IDENTITY, js: () => { const deep = (node, name, value) => [node, ...node.querySelectorAll("*")].filter(each => !each.closest(".info-note")).forEach(each => each.style.setProperty(name, value, "important")); document.querySelectorAll("[data-part~='dialog-title']").forEach(title => { if (title.textContent.trim().length % 2) deep(title, "letter-spacing", "4px"); }); } },
    { rules: ["card-titles-one-look"], size: "laptop", pages: ENGAGEMENT, js: () => { const deep = (node, name, value) => [node, ...node.querySelectorAll("*")].filter(each => !each.closest(".info-note")).forEach(each => each.style.setProperty(name, value, "important")); document.querySelectorAll("[data-part~='card-title']").forEach(title => { if (title.textContent.trim().length % 2) deep(title, "letter-spacing", "4px"); }); } },
    { rules: ["layer-titles-one-look"], size: "laptop", pages: ENGAGEMENT, js: () => { const deep = (node, name, value) => [node, ...node.querySelectorAll("*")].filter(each => !each.closest(".info-note")).forEach(each => each.style.setProperty(name, value, "important")); document.querySelectorAll("[data-part~='layer-title']").forEach(title => { if (title.textContent.trim().length % 2) deep(title, "letter-spacing", "4px"); }); } },
    { rules: ["box-titles-one-look"], size: "laptop", pages: ENGAGEMENT, js: () => { const deep = (node, name, value) => [node, ...node.querySelectorAll("*")].filter(each => !each.closest(".info-note")).forEach(each => each.style.setProperty(name, value, "important")); document.querySelectorAll(".business-segment-box > .legal-entity-org-section:first-child > .legal-entity-label-info:only-child").forEach(title => { if (title.textContent.trim().length % 2) deep(title, "font-size", "24px"); }); } },
    { rules: ["labels-one-look"], size: "laptop", pages: IDENTITY, js: () => document.querySelectorAll("[data-part~='label']").forEach(label => { if (label.textContent.trim().length % 2) label.style.setProperty("font-size", "22px", "important"); }) },
    { rules: ["title-i-one-place"], size: "laptop", pages: IDENTITY, js: () => document.querySelectorAll(":is([data-part~='dialog-title'], [data-part~='card-title'], [data-part~='layer-title']) .info-note").forEach(note => { if (note.parentElement.textContent.trim().length % 2) note.style.setProperty("margin-left", "32px", "important"); }) },
    { rules: ["settings-cell-12-in"], size: "laptop", css: ".settings-page td { padding-left: 28px !important; }" },
    { rules: ["free-text-two-lines"], size: "laptop", pages: IDENTITY, css: "textarea:not([rows='1']) { min-height: 180px !important; }" },
    { rules: ["hyphen-words-whole"], size: "laptop", pages: ENGAGEMENT, js: "document.querySelectorAll('.business-relationship-stage-head').forEach(head => { if (!head.querySelector('.business-capability-links-list')) head.querySelector('button[aria-label^=\"Maximise\"]')?.click(); }); for (const line of document.querySelectorAll('.business-capability-card-link.fold-list-line-wrap')) { const node = [...line.childNodes].find(child => child.nodeType === 3 && /\\p{L}-\\u2060?\\p{L}/u.test(child.data)); if (!node) continue; node.data = node.data.replace(/\\u2060/g, ''); const at = node.data.search(/\\p{L}-\\p{L}/u) + 2; const range = document.createRange(); range.setStart(node, 0); range.setEnd(node, at); const left = line.getBoundingClientRect().left; const right = Math.max(...[...range.getClientRects()].map(rect => rect.right)); line.style.setProperty('width', Math.ceil(right - left + 1) + 'px', 'important'); line.style.setProperty('overflow-wrap', 'normal', 'important'); }" },
    { rules: ["approach-words-whole"], size: "laptop", pages: ENGAGEMENT, css: ".business-relationship-stage-row { --stage-col: 220px !important; }" },
    { rules: ["dialog-tile-four-items"], size: "window-2040x1110", pages: ENGAGEMENT, css: ".section-tile-dialog .section-tile-slot:not(.card-tile-slot) .section-tile-list { max-height: 76px !important; }" }
];
