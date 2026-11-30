import { useEffect, type RefObject } from "react";

/**
 * THE CARD'S END TAKES ITS LAST BAND'S COLOUR (owner, 2026-11-09: "The end of all the cards' colour should follow the last field's colour"; docs/ai/09-layout-rules.md, the tile and card pattern folded in on 2026-11-21,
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
 * THE BANDS OF A CARD, in one place (docs/ai/09-layout-rules.md, the tile and card pattern folded in on 2026-11-21, "One band pattern"): an Organisation section, a Legal card's row, an Expense card's row,
 * a founder's band and a Brand inventory's row (its Notes the last). Every band draws the same tokens (--tint-row-band, --space-cell, --band-divider); a new kind of band is added here, and the layout check
 * ("a card ends in its last band's colour", measured from the colours drawn) fails on any band this list does not know.
 */
export const CARD_BANDS = ".legal-entity-org-section, .legal-entity-grid-requirement > *, .legal-entity-grid-expense-card > *, .founders-profile .founder-band, .brand-inventory-rows > .brand-asset-slot";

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
export function overGround(tint: string, ground: string): string {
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
    // A band drawn clear by an earlier paint that is no longer the last gets its colour back.
    for (const band of card.querySelectorAll<HTMLElement>("[data-end-band]")) {
        if (band !== last && band.closest(".section-tile-dialog, .floating-card-body") === card) {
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
        return;
    }
    // Where the colour starts, down the page: the middle of the last band's own divider line, when it stands alone under one (nothing beside it ends with it);
    // otherwise the band's foot, on whole pixels (a stop at a part of a pixel tinted the band's last row twice).
    const lastBox = last.getBoundingClientRect();
    const lastStyle = getComputedStyle(last);
    const line = parseFloat(lastStyle.borderTopWidth) || 0;
    const alone = !bands.some(band => band !== last && Math.abs(band.getBoundingClientRect().bottom - lowest) <= 1);
    const underLine = alone && line >= 1 && lastStyle.borderTopStyle !== "none" && !/\/\s*0?\.\d+\)$|rgba\([^)]*,\s*0?\.\d+\)$/.test(lastStyle.borderTopColor);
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
    // (The vertical dividers below start at the band's foot, as before.)
    const foot = Math.round(lowest) - Math.round(box.top) - card.clientTop;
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
    const dividers = [...card.querySelectorAll<HTMLElement>(".legal-entity-field + .legal-entity-field")].filter(field => {
        const r = field.getBoundingClientRect();
        return parseFloat(getComputedStyle(field).borderLeftWidth) >= 1 && Math.abs(r.bottom - lowest) <= 1 && field.closest(".section-tile-dialog, .floating-card-body") === card;
    });
    const layers = ["linear-gradient(to bottom, transparent " + from + "px, " + ground + " " + from + "px)"];
    const positions = ["0 0"];
    const sizes = ["auto"];
    for (const divider of dividers) {
        const colour = getComputedStyle(divider).borderLeftColor;
        layers.unshift("linear-gradient(" + colour + ", " + colour + ")");
        positions.unshift(Math.round((divider.getBoundingClientRect().left - box.left - card.clientLeft) * 10) / 10 + "px " + foot + "px");
        sizes.unshift("1px calc(100% - " + foot + "px)");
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
export function useCardEndGround(root: RefObject<HTMLElement | null>, active = true): void {
    useEffect(() => {
        const node = root.current;
        if (!node || !active) {
            return;
        }
        let frame = 0;
        const paint = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const cards = [...(node.matches(".section-tile-dialog, .floating-card-body") ? [node] : []), ...node.querySelectorAll<HTMLElement>(".section-tile-dialog, .floating-card-body")];
                cards.forEach(paintCardEnd);
            });
        };
        paint();
        const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(paint);
        resize?.observe(node);
        const mutation = typeof MutationObserver === "undefined" ? null : new MutationObserver(paint);
        mutation?.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "open", "aria-expanded"] });
        window.addEventListener("resize", paint);
        return () => {
            cancelAnimationFrame(frame);
            resize?.disconnect();
            mutation?.disconnect();
            window.removeEventListener("resize", paint);
        };
    }, [root, active]);
}
