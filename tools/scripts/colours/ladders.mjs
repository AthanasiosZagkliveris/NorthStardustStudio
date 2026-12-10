/**
 * The colour ladders (Interface 13 s2.1): the few colours every token is drawn from.
 *
 * Each reading mode has six families -- neutral, blue, red, orange, amber, green -- and each
 * family is one ladder of tones: the same OKLab lightness steps in every family, the
 * family's own hue, its chroma tapering toward white and black. A token takes the tone
 * of its family nearest its old value; a state (hover, pressed, selected...) never
 * lands on its base's tone, a ground never on the page's, card's, surface's or panel's,
 * and an ink that would miss its contrast pair steps away from its ground.
 *
 *   node tools/scripts/colours/ladders.mjs           report what would change
 *   node tools/scripts/colours/ladders.mjs --write   write the new values into tokens.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolveMode, parseColour } from "../tokens/build.ts";
import { cardTint, modeSources, pairs, seeds } from "../../../src/styles/tokens/tokens.ts";

const lin = x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
const gam = x => x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
export function oklab(c) {
    const r = lin(c.r), g = lin(c.g), b = lin(c.b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720453 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}
function fromOklab([L, a, b]) {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
const inGamut = rgb => rgb.every(v => v >= -1e-6 && v <= 1 + 1e-6);
function lchToHex(L, C, h) {
    let c = C;
    for (let i = 0; i < 60; i++) { const rgb = fromOklab([L, c * Math.cos(h), c * Math.sin(h)]); if (inGamut(rgb)) return "#" + rgb.map(v => Math.round(gam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, "0")).join(""); c *= 0.94; }
    const v = Math.round(gam(Math.min(1, Math.max(0, L ** 3))) * 255).toString(16).padStart(2, "0"); return "#" + v + v + v;
}
const lch = p => [p[0], Math.hypot(p[1], p[2]), Math.atan2(p[2], p[1])];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hueOf = hex => lch(oklab(parseColour(hex)))[2];

/** The tones: OKLab lightness, the same steps in every family and mode. */
export const TONES = [1, 0.985, 0.97, 0.955, 0.94, 0.92, 0.89, 0.84, 0.76, 0.68, 0.6, 0.52, 0.45, 0.38, 0.32, 0.27, 0.25, 0.23, 0.21, 0.19, 0];

/** Each family's hue (from the token that names it) and its strongest chroma, per mode. */
const FAMILY = {
    light: { neutral: ["text-default", 0.012], blue: ["text-primary", 0.19], red: ["text-danger", 0.2], orange: ["#c2410c", 0.17], amber: ["#b7791f", 0.13], green: ["text-good", 0.15] },
    dark: { neutral: ["bg-card-tint", 0.01], blue: ["text-primary", 0.19], red: ["#eb7b6f", 0.17], orange: ["#e07839", 0.15], amber: ["#d7c38c", 0.12], green: ["#55b56e", 0.15] },
    sepia: { neutral: ["bg-page", 0.022], blue: ["text-primary", 0.08], red: ["#a8493f", 0.12], orange: ["#a8541c", 0.11], amber: ["#8f7b66", 0.08], green: ["#40734c", 0.09] }
};
const taper = L => Math.max(0, Math.min(1, (1 - L) / 0.3, L / 0.3));

/** The tokens a ladder passes through exactly: the four seeds of a mode and the inks set by the owner (Interface 13 s6). */
export const ANCHORS = ["bg-page", "bg-surface", "bg-panel", "bg-card-tint", "text-body", "text-default", "text-faint", "text-subtle", "line-rule", "text-primary", "bg-primary", "text-danger"];

export function ladders(mode) {
    const raw = resolveMode(mode);
    const out = {};
    for (const [family, [from, chroma]] of Object.entries(FAMILY[mode])) {
        const h = hueOf(from.startsWith("#") ? from : raw.get(from));
        // (Sepia's greys are its paper's warm brown at every tone: tapered toward black only, or its paper would lose its warmth.)
        const fade = mode === "sepia" && family === "neutral" ? L => Math.min(1, L / 0.3) : taper;
        const steps = TONES.map(L => ({ L, hex: L === 1 ? "#ffffff" : L === 0 ? "#000000" : lchToHex(L, chroma * fade(L), h), anchor: false }));
        for (const name of ANCHORS) {
            const hex = raw.get(name)?.trim().toLowerCase();
            const c = hex && parseColour(hex);
            if (!c || c.a < 1 || familyOf(oklab(c), mode, raw) !== family) continue;
            const L = oklab(c)[0];
            if (steps.some(s => s.hex === hex)) continue;
            let at = 0;
            steps.forEach((s, i) => { if (Math.abs(s.L - L) < Math.abs(steps[at].L - L)) at = i; });
            if (steps[at].anchor) steps.push({ L, hex, anchor: true });
            else steps[at] = { L, hex, anchor: true };
        }
        steps.sort((a, b) => b.L - a.L);
        out[family] = steps.map(s => s.hex);
    }
    return out;
}

function familyOf(p, mode, raw) {
    const [, C, h] = lch(p);
    const fam = FAMILY[mode];
    const neutralHue = hueOf(raw.get(fam.neutral[0]));
    const angle = (x, y) => Math.abs(((x - y + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    const near = angle(h, neutralHue) < 0.6;
    // (A pale tint keeps its hue in light: the noted field's orange, the met row's green, 0.008 of chroma or more.)
    const floor = mode === "light" && p[0] > 0.9 ? 0.008 : 0.012;
    if (C < floor || (p[0] <= 0.9 && C < 0.05) || (mode === "sepia" && near && C < 0.06)) return "neutral";
    let best = null, bd = 9;
    for (const [f, [from]] of Object.entries(fam)) { if (f === "neutral") continue; const a = angle(h, hueOf(from.startsWith("#") ? from : raw.get(from))); if (a < bd) { bd = a; best = f; } }
    return best;
}

/** The data colours (chart series, budget, financial lines) are categories, not ladder tones: they stay as they are. */
export const DATA = /^(bg|line)-(series|budget|financial)/;

const SUFFIXES = ["-hover", "-selected", "-pressed", "-alt", "-active", "-head", "-strong", "-soft", "-deep", "-deeper", "-faint", "-light", "-tint"];
const GROUNDS = ["bg-page", "bg-card-tint", "bg-surface", "bg-panel"];

/** Every opaque token of a mode moved onto its ladder, with the rules above kept. */
export function solve(mode) {
    const raw = resolveMode(mode), lad = ladders(mode);
    const step = new Map(), fam = new Map(), alpha = new Map();
    for (const [name, value] of raw) {
        if (cardTint[name] || DATA.test(name)) continue;
        const c = parseColour(value);
        if (!c) continue;
        const p = oklab(c);
        // (A value already on a ladder stays where it is, so a second --write changes nothing.)
        const own = rgbHex(value);
        const on = Object.entries(lad).find(([, steps]) => steps.includes(own));
        const f = on ? on[0] : familyOf(p, mode, raw);
        let bi = on ? on[1].indexOf(own) : 0;
        if (!on) lad[f].forEach((hex, i) => { if (dist(oklab(parseColour(hex)), p) < dist(oklab(parseColour(lad[f][bi])), p)) bi = i; });
        step.set(name, bi); fam.set(name, f); alpha.set(name, c.a);
    }
    const value = n => lad[fam.get(n)][step.get(n)];
    const same = (x, y) => fam.get(x) === fam.get(y) && step.get(x) === step.get(y);
    const rgbOf = n => { const c = parseColour(raw.get(n)); return [c.r, c.g, c.b].map(v => Math.round(v * 255)).join(); };
    const rawSame = (x, y) => rgbOf(x) === rgbOf(y);
    // states and grounds stay apart: the state moves one tone further from the page's paper
    const darkMode = oklab(parseColour(raw.get(seeds[mode].paper)))[0] < 0.5;
    const nudge = n => { const s = step.get(n) + (darkMode ? -1 : 1); if (s >= 0 && s < lad[fam.get(n)].length) step.set(n, s); };
    for (let round = 0; round < 6; round++) {
        let moved = false;
        for (const n of step.keys()) {
            for (const s of SUFFIXES) {
                if (!n.endsWith(s)) continue;
                const b = n.slice(0, -s.length);
                if (step.has(b) && same(b, n) && !rawSame(b, n)) { nudge(n); moved = true; }
            }
            if (n.startsWith("bg-") && !GROUNDS.includes(n) && alpha.get(n) === 1) for (const g of GROUNDS) if (step.has(g) && same(g, n) && !rawSame(g, n)) { nudge(n); moved = true; }
        }
        if (!moved) break;
    }
    // contrast: an ink that misses its pair steps away from its ground
    const luminance = hex => { const c = parseColour(hex); return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b); };
    const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05); };
    for (let round = 0; round < 12; round++) {
        let moved = false;
        for (const pair of pairs) {
            if (!step.has(pair.ink) || !step.has(pair.ground) || alpha.get(pair.ink) < 1 || alpha.get(pair.ground) < 1) continue;
            if (ratio(value(pair.ink), value(pair.ground)) >= pair.min) continue;
            const lightness = n => oklab(parseColour(value(n)))[0];
            const s = step.get(pair.ink) + (lightness(pair.ink) < lightness(pair.ground) ? 1 : -1);
            if (s >= 0 && s < lad[fam.get(pair.ink)].length) { step.set(pair.ink, s); moved = true; }
        }
        if (!moved) break;
    }
    const result = new Map();
    for (const n of step.keys()) {
        const hex = value(n), a = alpha.get(n);
        if (a < 1) { const c = parseColour(hex); result.set(n, "rgba(" + [c.r, c.g, c.b].map(v => Math.round(v * 255)).join(", ") + ", " + Number(a.toFixed(3)) + ")"); }
        else result.set(n, hex);
    }
    return { result, raw, fam, step, lad };
}

/** A colour's own hex, without its alpha. */
export const rgbHex = value => { const c = parseColour(value); return "#" + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };

/** The tokens whose value is on no ladder of their mode: empty when the ladders hold. */
export function offLadder(ladderSet, sources = { resolveMode }) {
    const misses = [];
    for (const mode of ["light", "dark", "sepia"]) {
        const allowed = new Set(Object.values(ladderSet[mode]).flat().map(v => v.toLowerCase()));
        for (const [name, value] of sources.resolveMode(mode)) {
            if (cardTint[name] || DATA.test(name)) continue;
            const c = parseColour(value);
            if (!c) continue;
            if (!allowed.has(rgbHex(value))) misses.push(mode + " --" + name + ": " + value);
        }
    }
    return misses;
}

if (process.argv[1].endsWith("ladders.mjs") && process.argv.includes("--check")) {
    const { ladders: written } = await import("../../../src/styles/tokens/tokens.ts");
    const misses = offLadder(written);
    if (misses.length) { console.error("Colours on no ladder (Interface 13 s2.1):\n  " + misses.join("\n  ")); process.exit(1); }
    console.log("Every colour token is on its mode's ladder (" + ["light", "dark", "sepia"].map(m => m + " " + Object.values(written[m]).flat().length).join(", ") + " tones).");
} else if (process.argv[1].endsWith("ladders.mjs")) {
    const write = process.argv.includes("--write");
    const solved = Object.fromEntries(["light", "dark", "sepia"].map(m => [m, solve(m)]));
    for (const m of ["light", "dark", "sepia"]) {
        const { result, raw } = solved[m];
        const used = new Set([...result.values()].map(v => v.replace(/, [\d.]+\)$/, "")));
        let maxd = 0, sum = 0, worst = "";
        for (const [n, v] of result) { const d = dist(oklab(parseColour(raw.get(n))), oklab(parseColour(v))); sum += d; if (d > maxd) { maxd = d; worst = n + " " + raw.get(n) + " -> " + v; } }
 if (process.argv.includes("--list")) for (const [n, v] of result) { const d = dist(oklab(parseColour(raw.get(n))), oklab(parseColour(v))); if (d > 0.05) console.log("  " + m + " " + n + " " + raw.get(n) + " -> " + v + " " + d.toFixed(3)); }
        console.log(m + ": " + new Set([...raw].filter(([n]) => result.has(n)).map(([, v]) => v.toLowerCase())).size + " colours -> " + used.size + " ladder tones; mean shift " + (sum / result.size).toFixed(3) + ", largest " + maxd.toFixed(3) + " (" + worst + ")");
    }
    if (write) {
        const file = new URL("../../../src/styles/tokens/tokens.ts", import.meta.url);
        let text = readFileSync(file, "utf8");
        const blocks = { light: text.indexOf("    light: {\n        selector"), dark: text.indexOf("    dark: {\n        selector"), sepia: text.indexOf("    sepia: {\n        selector"), end: text.indexOf("export const cardTint") };
        const parts = [text.slice(0, blocks.light), text.slice(blocks.light, blocks.dark), text.slice(blocks.dark, blocks.sepia), text.slice(blocks.sepia, blocks.end), text.slice(blocks.end)];
        const declared = m => new Set([...modeSources[m].groups, ...(modeSources[m].rootGroups ?? [])].flatMap(g => g.tokens.map(t => t[0])));
        ["light", "dark", "sepia"].forEach((m, i) => {
            const own = declared(m);
            let block = parts[i + 1];
            const extra = [];
            for (const [n, v] of solved[m].result) {
                const re = new RegExp('\\["' + n.replace(/[-]/g, "\\-") + '", "[^"]*"\\]', "g");
                if (own.has(n)) block = block.replace(re, '["' + n + '", "' + v + '"]');
                else if (m !== "light" && v !== solved.light.result.get(n)) extra.push('                    ["' + n + '", "' + v + '"],');
            }
            if (extra.length) {
                const at = block.lastIndexOf("        ]\n    }");
                block = block.slice(0, at) + "            {\n                note: \"On this mode's ladder (Interface 13 s2.1): tones that differ from light's.\",\n                tokens: [\n" + extra.join("\n") + "\n                ]\n            },\n" + block.slice(at);
            }
            parts[i + 1] = block;
        });
        let joined = parts.join("");
        const block = "/* ladders:begin (written by tools/scripts/colours/ladders.mjs --write) */\n/**\n * The colour ladders (Interface 13 s2.1): every opaque token of a mode, outside the card hues and the data colours, is one of\n * these tones. `npm run tokens` fails a value that is not.\n */\nexport const ladders: Record<Mode, Record<string, readonly string[]>> = " +
            JSON.stringify(Object.fromEntries(["light", "dark", "sepia"].map(m => { const usedBy = f => new Set([...solved[m].result].filter(([n]) => solved[m].fam.get(n) === f).map(([, v]) => rgbHex(v))); return [m, Object.fromEntries(Object.entries(solved[m].lad).map(([f, steps]) => [f, steps.filter(hex => usedBy(f).has(hex))]).filter(([, steps]) => steps.length))]; })), null, 4).replace(/"([a-z]+)":/g, "$1:") + ";\n/* ladders:end */\n";
        joined = /\/\* ladders:begin[\s\S]*?ladders:end \*\/\n/.test(joined) ? joined.replace(/\/\* ladders:begin[\s\S]*?ladders:end \*\/\n/, block) : joined.replace("export const cardTint", block + "\nexport const cardTint");
        writeFileSync(file, joined);
        console.log("wrote tokens.ts");
    }
}
