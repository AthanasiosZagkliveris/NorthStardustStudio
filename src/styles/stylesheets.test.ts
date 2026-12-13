import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { splitScreen, weightedLines } from "../../tools/scripts/lint/css-weight.ts";
import weightBaseline from "../../tools/scripts/lint/styles-weight-baseline.json";

/*
    ONE OWNER FOR THE ORDER OF THE STYLESHEETS (owner, 2026-11-30, phone round 12: "It looks a deeper root issue"; "do a clean up and update between the
    server dev and built app"). stylesheets.ts imports every stylesheet, in one order, and main.tsx imports it first: the order, which settles two rules of
    equal weight, is the same on the dev server and in the built app, whatever page opens first. No component imports a stylesheet of its own (the Library
    pages' sheet, development only, stays with them), and every stylesheet is either in the list or brought in by one that is (@import).
*/
const root = new URL("../../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), "utf8");
const LIST = "src/styles/stylesheets.ts";
const ORDER = "src/styles/app.css";
const DEV_ONLY = "src/styles/pages/library.css";

function filesUnder(folder: string, pattern: RegExp): string[] {
    return readdirSync(new URL(folder + "/", root), { recursive: true })
        .map(path => path.split("\\").join("/"))
        .filter(path => pattern.test(path))
        .map(path => folder + "/" + path);
}

/** The path, from the repository, of a relative import made by a file. */
function resolve(from: string, spec: string): string {
    const parts = from.split("/").slice(0, -1);
    for (const step of spec.split("/")) {
        if (step === "..") parts.pop();
        else if (step !== ".") parts.push(step);
    }
    return parts.join("/");
}

const sheetImports = (file: string): string[] => [...read(file).matchAll(/^import ["']([^"']+\.css)["'];/gm)].map(match => match[1]);
/** The sheets app.css brings in, in their order (each in the layer `app`). */
const layered = (): string[] => [...read(ORDER).matchAll(/^@import ["']([^"']+\.css)["'](?: layer\((?:app|parts)\))?;/gm)].map(match => match[1]);

/** A sheet's top-level statements, comments left out: each a rule, an at-rule with its block, or an at-rule statement. */
function topLevel(sheet: string): string[] {
    const text = read(sheet).replace(/\/\*[\s\S]*?\*\//g, "");
    const out: string[] = [];
    let depth = 0, start = 0;
    for (let at = 0; at < text.length; at++) {
        if (text[at] === "{") depth++;
        else if (text[at] === "}" && --depth === 0) { out.push(text.slice(start, at + 1).trim()); start = at + 1; }
        else if (text[at] === ";" && depth === 0) { out.push(text.slice(start, at + 1).trim()); start = at + 1; }
    }
    return out.filter(Boolean);
}

describe("the stylesheets' one order", () => {
    it("is imported first by main.tsx, and main.tsx imports no stylesheet of its own", () => {
        const imports = [...read("src/main.tsx").matchAll(/^import .*$/gm)].map(match => match[0]);
        expect(imports.find(line => /^import "\.\/|from "\.\//.test(line))).toBe('import "./styles/stylesheets";');
        expect(imports.filter(line => /\.css["'];$/.test(line))).toEqual([]);
    });

    it("is the only place a component imports a stylesheet from", () => {
        const owners = filesUnder("src", /\.tsx?$/)
            .filter(file => file !== LIST)
            .flatMap(file => sheetImports(file).map(spec => ({ file, sheet: spec.startsWith(".") ? resolve(file, spec) : spec })))
            .filter(({ sheet }) => sheet !== DEV_ONLY)
            .map(({ file, sheet }) => file + " imports " + sheet);
        expect(owners).toEqual([]);
    });

    it("holds every stylesheet, itself or through one that brings it in", () => {
        const listed = layered().filter(spec => spec.startsWith(".")).map(spec => resolve(ORDER, spec));
        const reached = new Set<string>();
        const visit = (sheet: string): void => {
            if (reached.has(sheet)) return;
            reached.add(sheet);
            for (const match of read(sheet).matchAll(/@import\s+(?:url\()?["']([^"']+\.css)["']/g)) {
                visit(resolve(sheet, match[1]));
            }
        };
        listed.forEach(visit);
        const left = filesUnder("src", /\.css$/).filter(sheet => !reached.has(sheet) && sheet !== DEV_ONLY && sheet !== ORDER);
        expect(left).toEqual([]);
    });

    it("brings every sheet into the cascade layer app, the layers declared once before any rule (Research 20, step 3)", () => {
        expect(sheetImports(LIST)).toEqual(["./app.css"]);
        expect(topLevel(ORDER)[0]).toBe("@layer app, screen, parts;");
        // (A sheet comes in through layer(app), and then names no layer of its own -- inside app a `@layer screen` would be app.screen, under every app
        // rule --, or it comes in plain and puts every rule of its own in a top-level `@layer app` or `@layer screen` block; an index of sheets comes in plain
        // and brings its sheets in the same two ways.)
        const wrong: string[] = [];
        const visit = (sheet: string): void => {
            for (const statement of topLevel(sheet).slice(sheet === ORDER ? 1 : 0)) {
                const sheetImport = /^@import ["']([^"']+\.css)["']( layer\((?:app|parts)\))?;$/.exec(statement);
                if (!sheetImport) {
                    if (sheet === ORDER || !/^@layer (app|screen) \{/.test(statement)) wrong.push(sheet + ": " + statement.slice(0, 80));
                    continue;
                }
                const spec = sheetImport[1];
                if (!spec.startsWith(".")) {
                    if (!sheetImport[2]) wrong.push(sheet + " brings " + spec + " in outside a layer");
                    continue;
                }
                const child = resolve(sheet, spec);
                if (sheetImport[2]) {
                    const names = (path: string): boolean => /@layer\b/.test(read(path).replace(/\/\*[\s\S]*?\*\//g, "")) || [...read(path).matchAll(/@import\s+["']([^"']+\.css)["']/g)].some(match => names(resolve(path, match[1])));
                    if (names(child)) wrong.push(child + " names a layer inside layer(app)");
                } else {
                    visit(child);
                }
            }
        };
        visit(ORDER);
        expect(wrong).toEqual([]);
        expect(read(DEV_ONLY)).toMatch(/^@layer app \{/m);
    });

    it("holds no extra weight in the layer screen, and elsewhere no more than recorded (Research 20, step 3)", () => {
        // (Extra weight: a `:root` before a selector, an `!important` not marked "over an inline style" -- tools/scripts/lint/css-weight.ts. Outside the
        // layer `screen` the count per sheet may only go down: after taking weight out, npm run lint:weight:baseline records the lower count.)
        const sheets = filesUnder("src/styles", /\.css$/).filter(sheet => !/\.generated\.css$/.test(sheet));
        const inScreen = sheets.flatMap(sheet => weightedLines(splitScreen(read(sheet)).screen).map(line => sheet + ": " + line));
        expect(inScreen).toEqual([]);
        const counts = Object.fromEntries(sheets.map(sheet => [sheet.replace("src/styles/", ""), weightedLines(splitScreen(read(sheet)).outside).length]).filter(([, count]) => count));
        expect(counts).toEqual(weightBaseline);
        expect(sheets.filter(sheet => /@layer screen\b/.test(read(sheet))).length).toBeGreaterThan(30);
    });
});

/*
    EVERY PART'S TINT IS A STEP OF THE TINT HIERARCHY, WRITTEN AS ITS TOKEN (owner, 2026-12-05: "Do not forget to apply the proper colour tint on each part of
    the tile or card"; Design 2 section 8, "Every tint has a reason"): a part drawn in its card's or dialog's ink -- var(--card-band-ink), or the hue's
    hsl(... var(--theme-bg-ink)) -- takes its strength from var(--tint-step-<kind>) (tokens.ts, tintSteps), never a number written in the sheet, so the
    steps have one owner and the layout check measures the same ones.
*/
describe("the tint steps", () => {
    it("are taken from their tokens wherever a part is drawn in its card's ink at a step's strength", () => {
        const steps = ["12", "18", "24"];
        const literal = new RegExp("(?:var\\(--card-band-ink\\)|var\\(--theme-bg-ink\\)\\))\\s+(" + steps.join("|") + ")%", "g");
        const found = filesUnder("src/styles", /\.css$/).filter(file => !file.endsWith(".generated.css"))
            .flatMap(file => [...read(file).matchAll(literal)].map(match => file + ": " + match[0]));
        expect(found).toEqual([]);
    });
});
