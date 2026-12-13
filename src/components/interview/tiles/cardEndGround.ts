import { useLayoutEffect, type RefObject } from "react";

/**
 * THE CARD'S END TAKES ITS LAST BAND'S COLOUR (owner, 2026-11-09: "The end of all the cards' colour should follow the last field's colour"; docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21,
 * "One band pattern"). A card or a dialog whose bands end above its own foot (its padding, the room a dialog keeps under its content) is painted from the foot of its LAST band
 * down to its end in that band's colour: a tinted last band runs to the card's end, an untinted one leaves the card's own ground. The bands are the `legal-entity-org-section`s, the rows of a Legal card and
 * a founder's bands (owner, 2026-11-11: the Founder card's end in its Skills band's colour); the last is the one that ends lowest (two side by side end together). The colour drawn is said in `data-end-ground` for the card audit.
 *
 * NO SEAM UNDER THE LAST BAND (owner, 2026-11-11: a faint line under the Registrations card's last band). The band's tint is see-through, so where the band and the colour
 * painted under it meet, part of a screen pixel drawn by both shows as a darker line, or by neither as a lighter one; on a display scaled to 125% or 150% a CSS pixel is not a
 * screen pixel and the two cannot be made to meet. So where the last band stands alone under its own divider line (the opaque 1px line between two bands), the colour is
 * painted from the middle of that line down, under the band too, and the band itself is drawn clear (`data-end-band` keeps its colour): the one edge is under the line.
 */
/**
 * THE BANDS OF A CARD, in one place (docs/08-design/02-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "One band pattern"): an Organisation section, a Legal card's row, an Expense card's row,
 * a founder's band and a Brand inventory's row (its Notes the last). Every band draws the same tokens (--tint-row-band, --space-cell, --band-divider); a new kind of band is added here, and the layout check
 * ("a card ends in its last band's colour", measured from the colours drawn) fails on any band this list does not know.
 */
export const CARD_BANDS = ".legal-entity-org-section, .legal-entity-grid-requirement > *, .legal-entity-grid-expense-card > *, .founders-profile .founder-band, .brand-inventory-rows > .brand-asset-slot, .business-foundation-field.optional-field.band-note, .brand-style-card > .business-foundation-field.optional-field";

const CLEAR = "transparent";

function isTinted(colour: string): boolean {
    return !!colour && colour !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(colour) && !/\/\s*0\)$/.test(colour);
}

/** A colour's channels and alpha, from "rgb(a)(...)" or "color(srgb ...)" (0..1 each). */
function channels(colour: string): [number, number, number, number] | null {
    const srgb = /color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)/.exec(colour);
    if (srgb) {
        return [Number(srgb[1]), Number(srgb[2]), Number(srgb[3]), srgb[4] === undefined ? 1 : Number(srgb[4])];
    }
    const rgb = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/.exec(colour);
    if (rgb) {
        return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255, rgb[4] === undefined ? 1 : Number(rgb[4])];
    }
    return null;
}

/** A see-through colour over a solid ground, as one solid colour (the ground's own colour where either cannot be read). */
function overGround(tint: string, ground: string): string {
    const top = channels(tint);
    const under = channels(ground);
    if (!top || !under) {
        return tint;
    }
    const mix = (index: number) => Math.round((top[index] * top[3] + under[index] * (1 - top[3])) * 255);
    return "rgb(" + mix(0) + ", " + mix(1) + ", " + mix(2) + ")";
}

/** The band drawn clear again, its own colour back. */
function restoreBand(band: HTMLElement): void {
    band.style.removeProperty("background-color");
    delete band.dataset.endBand;
}

/** The card's own column line taken away (no single divider, or the card no longer ends under its columns). */
function clearColumnLine(card: HTMLElement): void {
    card.removeAttribute("data-column-line");
    for (const name of ["--column-line-top", "--column-line-left", "--column-line-colour", "--column-line-width"]) {
        card.style.removeProperty(name);
    }
}

export function paintCardEnd(card: HTMLElement): void {
    const box = card.getBoundingClientRect();
    // (And any box of see-through tint as wide as the card or half of it -- a Brand card's Notes, a band this list does not name: a card made full length shows
    // the room under its last band, so every band counts, as the layout check measures them (owner, 2026-11-26: "the floated and dialoge cards, should be full
    // size long").)
    const wide = [...card.querySelectorAll<HTMLElement>("div, section")].filter(band => {
        // (Nor a layer's title band (--title-band, back-button.css): it is the card's head, never its last band -- a dialog of tiles under its title took the
        // title's colour down to its end, a pale strip left at its top (owner, 2026-11-30 20:31 UTC+2, round 15: "Check the colours, and gaps in the dialogue cards!").)
        if (band.closest(".section-tile, .floating-card-caption") || getComputedStyle(band).getPropertyValue("--title-band").trim() !== "") {
            return false;
        }
        const colour = band.dataset.endBand ?? getComputedStyle(band).backgroundColor;
        return /\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(colour) && !/\/\s*0\)$|,\s*0\)$/.test(colour) && band.getBoundingClientRect().width >= box.width * 0.45;
    });
    const bands = [...new Set([...card.querySelectorAll<HTMLElement>(CARD_BANDS), ...wide])].filter(band => {
        const r = band.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && band.closest(".section-tile-dialog, .floating-card-body") === card;
    });
    let last: HTMLElement | null = null;
    let lowest = -Infinity;
    for (const band of bands) {
        const bottom = band.getBoundingClientRect().bottom;
        if (bottom > lowest + 0.5) {
            lowest = bottom;
            last = band;
        }
    }
    // (The bands that end level with the last, side by side: two columns ending together, each carried on to the card's end in its own colour.)
    const levelBands = last ? bands.filter(band => Math.abs(band.getBoundingClientRect().bottom - lowest) <= 1) : [];
    const sideBySide = levelBands.length > 1;
    // A band drawn clear by an earlier paint that is no longer the last (nor one of the level columns) gets its colour back.
    for (const band of card.querySelectorAll<HTMLElement>("[data-end-band]")) {
        if (band !== last && !(sideBySide && levelBands.includes(band)) && band.closest(".section-tile-dialog, .floating-card-body") === card) {
            restoreBand(band);
        }
    }
    const ground = last ? (last.dataset.endBand ?? getComputedStyle(last).backgroundColor) : "";
    const tinted = isTinted(ground);
    // (A FLOATING CARD ON A PHONE ENDS IN ONE COLOUR TO THE SCREEN'S FOOT (owner, 2026-11-29 17:05 UTC+2, phone round 11: "place the recorded information at the
    // bottom part of the page, also it does not need this part to have different colours"; "check again the hairlines"): its last band's colour is painted on the
    // card's host, from the band's top (under a band that stands alone, drawn clear) to the foot, so the room under the band and the "Recorded" note under the
    // card are one colour, with no edge where they meet.)
    const host = card.matches(".floating-card-body") && typeof window.matchMedia === "function" && window.matchMedia("(max-width: 600px)").matches
        ? card.closest<HTMLElement>(".floating-card-host")
        : null;
    if (host) {
        if (last && tinted) {
            if (last.dataset.endBand !== undefined) {
                restoreBand(last);
            }
            // (The band's colour as it shows -- its see-through tint over the host's ground -- painted solid from the band's foot: where the two meet inside one
            // screen pixel both are the one colour, so no line shows at any scale.)
            const solid = overGround(ground, getComputedStyle(host).backgroundColor);
            const hostBox = host.getBoundingClientRect();
            const at = Math.round((lowest - hostBox.top - host.clientTop) * 100) / 100;
            const hostImage = "linear-gradient(to bottom, transparent " + at + "px, " + solid + " " + at + "px)";
            if (host.style.backgroundImage !== hostImage) {
                host.style.backgroundImage = hostImage;
                host.dataset.endGround = ground;
            }
            if (card.dataset.endGround !== undefined) {
                card.style.backgroundImage = "";
                delete card.dataset.endGround;
            }
            for (const inner of card.querySelectorAll<HTMLElement>("[data-end-ground]")) {
                inner.style.removeProperty("background-image");
                delete inner.dataset.endGround;
            }
            clearColumnLine(card);
            return;
        }
        if (host.dataset.endGround !== undefined) {
            host.style.backgroundImage = "";
            delete host.dataset.endGround;
        }
    }
    if (!last || !tinted || lowest >= box.bottom - 1) {
        if (last?.dataset.endBand !== undefined) {
            restoreBand(last);
        }
        if (card.dataset.endGround !== undefined) {
            card.style.backgroundImage = "";
            card.style.backgroundPosition = "";
            card.style.backgroundSize = "";
            card.style.backgroundRepeat = "";
            delete card.dataset.endGround;
        }
        for (const inner of card.querySelectorAll<HTMLElement>("[data-end-ground]")) {
            inner.style.removeProperty("background-image");
            delete inner.dataset.endGround;
        }
        clearColumnLine(card);
        return;
    }
    // Where the colour starts, down the page: the middle of the last band's own divider line, when it stands alone under one (nothing beside it ends with it);
    // otherwise the band's foot, on whole pixels (a stop at a part of a pixel tinted the band's last row twice).
    const lastBox = last.getBoundingClientRect();
    const lastStyle = getComputedStyle(last);
    const line = parseFloat(lastStyle.borderTopWidth) || 0;
    const alone = !bands.some(band => band !== last && Math.abs(band.getBoundingClientRect().bottom - lowest) <= 1);
    const underLine = alone && line > 0 && lastStyle.borderTopStyle !== "none" && !/\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(lastStyle.borderTopColor);
    // (NO SEAM AT ANY SCALE (owner, 2026-11-29 17:05 UTC+2, phone round 11: "check again the hairlines" -- a phone at 2.625 device pixels a CSS pixel showed a
    // line where a last band with no divider of its own met the colour painted under it): a last band that stands alone is drawn clear and the colour painted
    // from its top, under it, so the band and the colour under it have no edge between them.)
    const under = alone;
    const seam = underLine ? lastBox.top + line / 2 : under ? lastBox.top : lowest;
    const stop = (top: number, border: number) => under
        ? Math.round((seam - top - border) * 100) / 100
        : Math.round(lowest) - Math.round(top) - border;
    // (Measured in the card's own box: where the colour starts, less its top edge.)
    const from = stop(box.top, card.clientTop);
    if (under) {
        if (last.dataset.endBand === undefined) {
            last.dataset.endBand = ground;
            last.style.setProperty("background-color", CLEAR, "important");
        }
    } else if (last.dataset.endBand !== undefined) {
        restoreBand(last);
    }
    // A vertical divider that ends with the last band (the right column's own left border, as the Value Proposition's needs) runs on to the card's end, through
    // the colour it divides (owner, 2026-11-09: "the vertical divide lines should reach ... the end of its sections (and colour varied part)").
    // (ANY DRAWN WIDTH (owner, 2026-12-12 22:14 UTC+2, the Value Proposition's needs once more): Chrome reports a 1px line on a screen at 150% as the one screen
    // pixel it draws, 0.666667px; ">= 1" found no divider there, so the column kept its own border, stopping at its foot, on his laptop only. A line is any
    // width above 0. Check: cardEndGround.test.ts.)
    const dividers = [...card.querySelectorAll<HTMLElement>(".legal-entity-field + .legal-entity-field")].filter(field => {
        const r = field.getBoundingClientRect();
        return parseFloat(getComputedStyle(field).borderLeftWidth) > 0 && Math.abs(r.bottom - lowest) <= 1 && field.closest(".section-tile-dialog, .floating-card-body") === card;
    });
    const layers = ["linear-gradient(to bottom, transparent " + from + "px, " + ground + " " + from + "px)"];
    const positions = ["0 0"];
    const sizes = ["auto"];
    // (TWO COLUMNS THAT END LEVEL, EACH IN ITS OWN COLOUR (owner, 2026-12-09 11:06 UTC+2, Mission & Vision: "Fix this part"): the left column's Notes tinted, the
    // right's clear, and the left's tint was painted the card's whole width under both, a strip under the right column's Notes. Each column's last band is
    // carried on to the card's end under itself alone, the outer ones out to the card's sides; a clear one leaves the card's own ground.)
    if (!alone) {
        const level = levelBands.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        // (THE COLOURS MEET UNDER THE DIVIDER (owner, 2026-12-12, the Value Proposition's needs: "Why this is still like this?"): each column's colour stopped at
        // its own band's side, and the divider's 1px between the two bands kept the card's own, lighter ground; where the line fell between two screen pixels,
        // or did not run on, that strip showed as a pale line. Each column's colour now runs on to the next column's band, under the line. Check
        // column-ground-under-divider.)
        const sides = level.map(band => Math.round((band.getBoundingClientRect().left - box.left - card.clientLeft) * 10) / 10);
        layers.length = 0;
        positions.length = 0;
        sizes.length = 0;
        // (NO HAIRLINE AT THE COLUMNS' FOOT, AT ANY SCALE (owner, 2026-12-11, Mission & Vision and the Value Proposition's needs: "There is a faint
        // hairline"): each column's colour was painted from its band's foot, and on a screen scaled to 125% or 150% the band (a see-through tint) and the
        // colour under it met inside one screen pixel, a pale line between them. Each level band is drawn clear and its colour painted from its TOP down to the
        // card's end, as one paint: no edge is left at its foot. Where the band stands under an opaque line (its own top border) the colour starts under the
        // middle of that line, so the band's top edge is hidden too. Check column-foot-seam.)
        level.forEach((band, index) => {
            const colour = band.dataset.endBand ?? getComputedStyle(band).backgroundColor;
            if (!isTinted(colour)) {
                if (band.dataset.endBand !== undefined) {
                    restoreBand(band);
                }
                return;
            }
            const r = band.getBoundingClientRect();
            const style = getComputedStyle(band);
            const width = parseFloat(style.borderTopWidth) || 0;
            const lined = width > 0 && style.borderTopStyle !== "none" && !/\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(style.borderTopColor);
            const top = Math.round(((lined ? r.top + width / 2 : r.top) - box.top - card.clientTop) * 100) / 100;
            if (band.dataset.endBand === undefined) {
                band.dataset.endBand = colour;
                band.style.setProperty("background-color", CLEAR, "important");
            }
            const left = index === 0 ? 0 : Math.round((r.left - box.left - card.clientLeft) * 10) / 10;
            const right = index === level.length - 1 ? card.clientWidth : Math.max(Math.round((r.right - box.left - card.clientLeft) * 10) / 10, sides[index + 1]);
            layers.push("linear-gradient(" + colour + ", " + colour + ")");
            positions.push(left + "px " + top + "px");
            sizes.push((right - left) + "px calc(100% - " + top + "px)");
        });
        if (!layers.length) {
            layers.push("none");
            positions.push("0 0");
            sizes.push("auto");
        }
    }
    // (THE DIVIDER CARRIES ON AS ITSELF (owner, 2026-12-09, round 3, the Value Proposition's needs: "the divider gets thin halfway"): a line painted in the
    // card's ground under the column's border fell between two screen pixels at a ratio of 1.25 or 1.5, thinner and paler from the last band's foot down. The
    // column's own border runs on instead -- its ::after, a border of the same width and colour, down to the card's end (01-tiles-and-dialog.css,
    // [data-divider-run]) --, drawn on the same pixel as the border above it. Check column-divider-one-weight.)
    // (ONE LINE FROM TOP TO END (owner, 2026-12-11, the Value Proposition's needs, reported many times: "Another line that I have requested many times to be
    // fixed"): the border above and its run below were two boxes, and at 125% the run fell beside the border's screen pixel, a line of another weight from
    // the columns' foot down. The run is now the whole line, from the column's top to the card's end, and the column's own border is drawn clear under it
    // (its colour kept in --divider-run-colour): one box, one weight. Check column-divider-full-length.)
    for (const field of card.querySelectorAll<HTMLElement>("[data-divider-run]")) {
        if (!dividers.includes(field)) {
            field.removeAttribute("data-divider-run");
            field.style.removeProperty("--divider-run");
            field.style.removeProperty("--divider-run-colour");
            field.style.removeProperty("border-left-color");
        }
    }
    for (const divider of dividers) {
        if (!divider.hasAttribute("data-divider-run")) {
            divider.style.setProperty("--divider-run-colour", getComputedStyle(divider).borderLeftColor);
            divider.style.setProperty("border-left-color", "transparent");
        }
        const run = Math.max(0, Math.round((box.bottom - card.clientTop - divider.getBoundingClientRect().bottom) * 100) / 100) + "px";
        if (divider.style.getPropertyValue("--divider-run") !== run) {
            divider.style.setProperty("--divider-run", run);
        }
        if (!divider.hasAttribute("data-divider-run")) {
            divider.setAttribute("data-divider-run", "");
        }
    }
    // (THE CARD DRAWS THE LINE (owner, 2026-12-12, the Value Proposition's needs, after PR 419: "Why does not behave my app?"): the column's run is its own
    // ::after reaching out of the column, and in the installed app on his laptop (Chrome, 150%) nothing of it was painted past the column's foot, though every
    // headless check saw it. A line drawn by the card itself, from the column's top to the card's foot (bottom: 0), is inside the card's own box: nothing
    // between can cut it and no length is measured. One divider: the card's ::before (01-tiles-and-dialog.css, [data-column-line]); more than one keep their
    // runs. Check column-divider-full-length.)
    const single = dividers.length === 1 && getComputedStyle(card).position !== "static" ? dividers[0] : null;
    if (single) {
        const r = single.getBoundingClientRect();
        const top = Math.round((r.top - box.top - card.clientTop) * 100) / 100 + "px";
        const left = Math.round((r.left - box.left - card.clientLeft) * 100) / 100 + "px";
        const colour = single.style.getPropertyValue("--divider-run-colour");
        const width = getComputedStyle(single).borderLeftWidth;
        if (card.style.getPropertyValue("--column-line-top") !== top) card.style.setProperty("--column-line-top", top);
        if (card.style.getPropertyValue("--column-line-left") !== left) card.style.setProperty("--column-line-left", left);
        if (card.style.getPropertyValue("--column-line-colour") !== colour) card.style.setProperty("--column-line-colour", colour);
        if (card.style.getPropertyValue("--column-line-width") !== width) card.style.setProperty("--column-line-width", width);
        if (!card.hasAttribute("data-column-line")) card.setAttribute("data-column-line", "");
    } else if (card.hasAttribute("data-column-line")) {
        clearColumnLine(card);
    }
    const image = layers.join(", ");
    if (card.style.backgroundImage !== image) {
        card.style.backgroundImage = image;
        card.style.backgroundPosition = positions.join(", ");
        card.style.backgroundSize = sizes.join(", ");
        card.style.backgroundRepeat = "no-repeat";
        card.dataset.endGround = ground;
    }
    // A box inside the card with a ground of its own that holds the last band and reaches below it (a Legal card's box, a Profile's card inside its floating
    // body): its end is what shows, so it is painted from the band's foot down too (owner, 2026-11-10: "the last part of the floated cards should have the same
    // colour as their last field").
    for (let inner = last.parentElement; inner && inner !== card; inner = inner.parentElement) {
        const own = getComputedStyle(inner).backgroundColor;
        const opaque = own !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(own) && !/\/\s*0\)$/.test(own);
        const r = inner.getBoundingClientRect();
        // (Under the line, a box that ends with the band is painted too: the band is drawn clear over it.)
        if (!opaque || (!under && r.bottom <= lowest + 1)) {
            continue;
        }
        const at = stop(r.top, inner.clientTop);
        const ownImage = "linear-gradient(to bottom, transparent " + at + "px, " + ground + " " + at + "px)";
        if (inner.style.getPropertyValue("background-image") !== ownImage) {
            inner.style.setProperty("background-image", ownImage, "important");
            inner.dataset.endGround = ground;
        }
    }
}

/** Keeps the end of every card and dialog under `root` in its last band's colour while they change (answers, folds, the window). */
/**
 * THE BANDS' ORDER, IN ONE PLACE (owner, 2026-12-01 19:02 UTC+2, round 23: "Check in all cards, the coloured tint band sequence"; docs/08-design/02-layout-rules.md,
 * section 8, "One band pattern"): under a title band the first band is untinted, then the tints alternate, band by band, as they stand one under the other. Each
 * card counted its own bands, and where two columns stand one under the other (an upright phone: Core Market Positioning's B2C and B2B, SWOT) or a question is
 * shown or hidden by an answer, two bands of one tint met. So the order is set here from what stands above each band: a band touching the one above it (in the
 * same column, at most 30px under it) takes the other tint; a band under a title band is untinted; a band with nothing above it keeps the tint its card gave it
 * (a card's head on the ground and its first band tinted). Only the shared band (legal-entity-org-section) is set; a section band (data-section), a box's title
 * band and a section's title band are left as drawn.
 */
// (A card's head (strategy-box-head) is no title band here: the head of a card stands on the ground and its first band is tinted, as the layout rules say.)
// (A head that is a layer's title on a phone -- a card the app makes -- stands on the title band, so it is one: round 24.)
// (And a floated card's own title band (its head a strategy-box-head marked card-title): the first band under it stands on the ground, as under any
// title band -- owner, 2026-12-08, "Fix the bands' colours of the journey stage cards"; Design 2 s8, "A card's parts".)
const BAND_TITLES = ".section-band, .section-band-stacked, .business-engagement-section-head, .business-section-band, .business-segment-box > .legal-entity-org-section:first-child, .strategy-box-head.fold-card-fixed[data-top-title], .floating-card-body .strategy-box-head[data-part~=\"card-title\"]";

export function orderBands(card: HTMLElement): void {
    const own = (node: HTMLElement) => node.closest(".section-tile-dialog, .floating-card-body") === card && node.getClientRects().length > 0 && node.getBoundingClientRect().height > 0;
    const titles = [...card.querySelectorAll<HTMLElement>(BAND_TITLES)].filter(own);
    const bands = [...card.querySelectorAll<HTMLElement>(".legal-entity-org-section")].filter(own)
        .filter(band => !band.matches(BAND_TITLES) && !band.hasAttribute("data-section") && !band.parentElement?.closest(".legal-entity-org-section"));
    const all = [...new Set([...titles, ...bands])].map(node => ({ node, box: node.getBoundingClientRect(), title: titles.includes(node) }))
        .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left);
    const sectionBands = [...card.querySelectorAll<HTMLElement>(".legal-entity-org-section[data-section]")].filter(own).filter(band => !band.matches(BAND_TITLES)).map(node => ({ node, box: node.getBoundingClientRect() }));
    const tinted = (node: HTMLElement) => isTinted(node.dataset.endBand ?? getComputedStyle(node).backgroundColor);
    const placed: { box: DOMRect; title: boolean; tint: boolean; section?: boolean }[] = [];
    for (const entry of all) {
        // (What stands right above it, in its column: the lowest earlier entry that overlaps it across and ends within 30px over its top.)
        const above = placed.filter(prev => prev.box.left < entry.box.right - 2 && prev.box.right > entry.box.left + 2 && entry.box.top - prev.box.bottom <= 30 && entry.box.top >= prev.box.bottom - 2)
            .sort((a, b) => b.box.bottom - a.box.bottom)[0];
        if (entry.title) {
            // (A Section band with nothing but its layer's title over it is the first section: no double line on it (section-band.css). With nothing right
            // above it, it is the first only when no band stands anywhere above it in its column: the second of two columns one under the other is not.)
            if (entry.node.matches(".section-band, .section-band-stacked")) {
                const higher = placed.some(prev => prev.box.left < entry.box.right - 2 && prev.box.right > entry.box.left + 2 && prev.box.bottom <= entry.box.top + 2);
                // (A section's own bands (data-section, left out of the order above) between the title and this band make it a later section, not the first: a
                // Partner's Offerings band under its fields, 2026-12-06.)
                const over = above?.box.bottom ?? -Infinity;
                const fields = sectionBands.some(({ node, box }) => node !== entry.node && box.left < entry.box.right - 2 && box.right > entry.box.left + 2 && box.bottom <= entry.box.top + 2 && box.bottom > over + 2);
                const first = !fields && (above ? above.title && !above.section : !higher);
                if (first !== entry.node.hasAttribute("data-band-first")) {
                    entry.node.toggleAttribute("data-band-first", first);
                }
            }
            placed.push({ box: entry.box, title: true, tint: true, section: entry.node.matches(".section-band, .section-band-stacked") });
            continue;
        }
        const want = !above ? tinted(entry.node) : above.title ? false : !above.tint;
        if (want !== entry.node.classList.contains("legal-entity-org-band")) {
            entry.node.classList.toggle("legal-entity-org-band", want);
        }
        placed.push({ box: entry.box, title: false, tint: tinted(entry.node) });
    }
    // (A card's Notes standing on their own under its bands (the Mission's, a Brand card's, the Organisation's) are the next band of the run: tinted where the
    // band above them is not -- "Notes the next tint in the run".)
    for (const notes of [...card.querySelectorAll<HTMLElement>(".business-foundation-field.optional-field")].filter(own).filter(node => !node.closest(".legal-entity-org-section"))) {
        const box = notes.getBoundingClientRect();
        const above = placed.filter(prev => prev.box.left < box.right - 2 && prev.box.right > box.left + 2 && box.top - prev.box.bottom <= 30 && box.top >= prev.box.bottom - 2)
            .sort((x, y) => y.box.bottom - x.box.bottom)[0];
        // (Under a band, the Notes are a band of their own, tinted or clear: owner, 2026-12-01 21:48 UTC+2, round 24, "Some cards have the notes in separate".)
        const band = !!above && !above.title;
        if (band !== notes.classList.contains("band-note")) {
            notes.classList.toggle("band-note", band);
        }
        const want = band && !above.tint;
        if (want !== notes.classList.contains("band-note-tint")) {
            notes.classList.toggle("band-note-tint", want);
        }
    }
}

export function useCardEndGround(root: RefObject<HTMLElement | null>, active = true): void {
    // (BEFORE THE CARD IS DRAWN (owner, 2026-12-02 07:58 UTC+2: "when opening a tile, many parts flicker"): its bands and its end were painted a frame after it
    // showed, so a card's Notes were drawn once plain and then again as a band, a jump of their edge and padding. The paint runs as the card is put on the page
    // and as its observers report -- both before the browser draws -- and the records of its own writes are dropped, so it never calls itself again. Past three
    // runs in a frame, the next waits for the frame.)
    useLayoutEffect(() => {
        const node = root.current;
        if (!node || !active) {
            return;
        }
        let frame = 0;
        let runs = 0;
        let fresh = 0;
        const work = () => {
            const cards = [...(node.matches(".section-tile-dialog, .floating-card-body") ? [node] : []), ...node.querySelectorAll<HTMLElement>(".section-tile-dialog, .floating-card-body")];
            cards.forEach(card => { orderBands(card); paintCardEnd(card); });
            // (EACH CARD WATCHED FOR ITS OWN SIZE (owner, 2026-12-10, the Value Proposition's needs again: "This is still here"): a dialog that grows after it is
            // painted -- stretched to its page's height once the page is laid out -- kept the divider's run measured on its first, shorter box, and from there down
            // the gap between the two columns' grounds showed as a pale line. Observing a box again does nothing, so every card is simply observed each run.)
            cards.forEach(card => resize?.observe(card));
            // (AND EACH COLUMN THAT CARRIES A RUN (owner, 2026-12-12, the Value Proposition's needs: "Why this is still like this?"): a column that changes
            // height inside a card that keeps its own -- its text set again once the fonts arrive, a list grown or shortened -- left the run measured on its old
            // foot, and the line stopped short of the card's end. The columns are watched too, and the paint runs again when the fonts are in.)
            cards.forEach(card => card.querySelectorAll<HTMLElement>("[data-divider-run]").forEach(field => resize?.observe(field)));
            mutation?.takeRecords();
        };
        const later = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(work);
        };
        const now = () => {
            if (runs >= 3) {
                later();
                return;
            }
            runs += 1;
            if (fresh === 0) {
                fresh = requestAnimationFrame(() => { fresh = 0; runs = 0; });
            }
            work();
        };
        const mutation = typeof MutationObserver === "undefined" ? null : new MutationObserver(now);
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(now);
        resize?.observe(node);
        now();
        mutation?.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "open", "aria-expanded"] });
        window.addEventListener("resize", later);
        document.fonts?.addEventListener?.("loadingdone", later);
        return () => {
            cancelAnimationFrame(frame);
            cancelAnimationFrame(fresh);
            resize?.disconnect();
            mutation?.disconnect();
            window.removeEventListener("resize", later);
            document.fonts?.removeEventListener?.("loadingdone", later);
        };
    }, [root, active]);
}
