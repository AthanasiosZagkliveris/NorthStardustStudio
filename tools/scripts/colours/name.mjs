/*
    NAMES A DRAWN COLOUR BY ITS TOKEN (Interface 13, "Colours"): every colour of src/styles/tokens/tokens.ts in a reading mode, the plain tokens and each
    card-tint family in the seven palette hues, as the browser draws it (0-255), and the token or tokens a colour read from the app matches.
*/
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MODES, cardTint, hues } from "../../../src/styles/tokens/tokens.ts";
import { resolveMode, parseColour, hsl } from "../tokens/build.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** Custom properties the hand-written stylesheets declare on :root and on each reading mode: name -> { light, dark, sepia } (the first declaration wins). */
export function rootDeclarations() {
    const out = new Map();
    const sheets = [];
    const walk = dir => { for (const name of readdirSync(dir)) { const p = path.join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (name.endsWith(".css") && !name.includes("generated")) sheets.push(p); } };
    walk(path.join(ROOT, "src/styles"));
    sheets.sort();
    for (const file of sheets) {
        const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
            const selectors = match[1].split(",").map(s => s.trim());
            const mode = selectors.includes(":root") ? "light" : selectors.includes(":root[data-theme=\"dark\"]") ? "dark" : selectors.includes(":root[data-theme=\"sepia\"]") ? "sepia" : null;
            if (!mode) continue;
            for (const decl of match[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
                const entry = out.get(decl[1]) ?? {};
                entry[mode] ??= decl[2].replace(/\s+/g, " ").trim();
                out.set(decl[1], entry);
            }
        }
    }
    return out;
}

/** The six Capability colours (src/data/capabilities.ts): [title, "#rrggbb"]. */
export function capabilityColours() {
    const text = readFileSync(path.join(ROOT, "src/data/capabilities.ts"), "utf8");
    return [...text.matchAll(/title:\s*"([^"]+)"[\s\S]*?color:\s*"(#[0-9A-Fa-f]{6})"/g)].map(m => [m[1], m[2]]);
}

const mix = (a, b, w) => ({ r: a.r * w + b.r * (1 - w), g: a.g * w + b.g * (1 - w), b: a.b * w + b.b * (1 - w), a: 1 });

/** The lightness of a colour mirrored at its hue and saturation (the dark mode's Capability colours, colors.css). */
function mirrored(colour) {
    const { r, g, b } = colour;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return hsl(((h * 60) + 360) % 360, s * 100, (1 - l) * 100);
}

const rgb = colour => [colour.r, colour.g, colour.b].map(c => Math.round(Math.min(1, Math.max(0, c)) * 255));

/** Every token colour of a mode: [name, [r, g, b], alpha]. A card-tint family once per palette hue, named "family (hue)". */
export function tokenColours(mode) {
    const values = resolveMode(mode);
    const out = [];
    for (const [name, text] of values) {
        if (cardTint[name]) continue;
        const colour = parseColour(text);
        if (colour) out.push([name, rgb(colour), colour.a]);
    }
    const weight = Number(String(values.get("theme-ground-weight") ?? "100%").replace("%", "")) / 100;
    const paper = parseColour(values.get("theme-ground-paper") ?? "#fff");
    for (const [role, byMode] of Object.entries(cardTint)) {
        const own = byMode[mode] ?? byMode.light;
        for (const { name, hue } of hues) {
            const plain = hsl(hue, own[0], own[1]);
            out.push([role + " (" + name + ")", rgb(plain), 1]);
            if (paper && weight < 1) {
                const mixed = { r: plain.r * weight + paper.r * (1 - weight), g: plain.g * weight + paper.g * (1 - weight), b: plain.b * weight + paper.b * (1 - weight) };
                out.push([role + " (" + name + ", on paper)", rgb(mixed), 1]);
            }
        }
    }
    // The tones the stylesheets work out from the tokens (global.css, section 6): the "+" box tone, the line between two bands, the Completed band's ink,
    // the completed card's dimmed words, and the Capability colours (dark: their lightness mirrored).
    const own = rootDeclarations();
    const number = (name, fallback) => Number(String(own.get(name)?.[mode] ?? own.get(name)?.light ?? fallback).replace("%", ""));
    const plusS = number("plus-fill-saturation", 36), plusL = number("plus-fill-lightness", 38), divider = number("band-divider-weight", 70) / 100;
    const ink = cardTint["theme-bg-ink"][mode] ?? cardTint["theme-bg-ink"].light, inner = cardTint["theme-bg-inner"][mode] ?? cardTint["theme-bg-inner"].light;
    for (const { name, hue } of hues) {
        out.push(["the \"+\" box tone (" + name + ")", rgb(hsl(hue, plusS, plusL)), 1]);
        out.push(["the line between bands (" + name + ")", rgb(mix(hsl(hue, ink[0], ink[1]), hsl(hue, inner[0], inner[1]), divider)), 1]);
    }
    const completedHue = number("completed-band-hue", 150);
    out.push(["the Completed band's ink (hue " + completedHue + ")", rgb(hsl(completedHue, ink[0], ink[1])), 1]);
    const completed = parseColour(values.get("text-completed-ink") ?? ""), completedCard = parseColour(values.get("bg-completed-card") ?? "");
    if (completed && completedCard) out.push(["the completed card's dimmed words (--completed-dim)", rgb(mix(completed, completedCard, 0.55)), 1]);
    for (const [title, hex] of capabilityColours()) {
        const colour = parseColour(hex);
        out.push([title + "'s colour" + (mode === "dark" ? ", mirrored" : ""), rgb(mode === "dark" ? mirrored(colour) : colour), 1]);
    }
    return out;
}

/** The tokens whose colour is `key` ("r,g,b" or "r,g,b@alpha%"), within one step of 255 on each channel. */
export function namesOf(key, colours) {
    const [body, alpha] = key.split("@");
    const [r, g, b] = body.split(",").map(Number);
    return colours.filter(([, c, a]) => Math.abs(c[0] - r) <= 1 && Math.abs(c[1] - g) <= 1 && Math.abs(c[2] - b) <= 1
        && (alpha === undefined || a >= 0.995 || Math.abs(a * 100 - Number(alpha)) <= 1)).map(([name]) => name + (alpha !== undefined ? " at " + alpha + "%" : ""));
}

export { MODES };
