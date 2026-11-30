import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

/*
    ONE OWNER FOR THE ORDER OF THE STYLESHEETS (owner, 2026-11-30, phone round 12: "It looks a deeper root issue"; "do a clean up and update between the
    server dev and built app"). stylesheets.ts imports every stylesheet, in one order, and main.tsx imports it first: the order, which settles two rules of
    equal weight, is the same on the dev server and in the built app, whatever page opens first. No component imports a stylesheet of its own (the Library
    pages' sheet, development only, stays with them), and every stylesheet is either in the list or brought in by one that is (@import).
*/
const root = new URL("../../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), "utf8");
const LIST = "src/styles/stylesheets.ts";
const DEV_ONLY = "src/styles/library.css";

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
        const listed = sheetImports(LIST).filter(spec => spec.startsWith(".")).map(spec => resolve(LIST, spec));
        const reached = new Set<string>();
        const visit = (sheet: string): void => {
            if (reached.has(sheet)) return;
            reached.add(sheet);
            for (const match of read(sheet).matchAll(/@import\s+(?:url\()?["']([^"']+\.css)["']/g)) {
                visit(resolve(sheet, match[1]));
            }
        };
        listed.forEach(visit);
        const left = filesUnder("src", /\.css$/).filter(sheet => !reached.has(sheet) && sheet !== DEV_ONLY);
        expect(left).toEqual([]);
    });
});
