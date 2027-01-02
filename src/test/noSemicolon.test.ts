// @vitest-environment node

import { readdirSync, readFileSync } from "node:fs";

import ts from "typescript";
import { describe, expect, it } from "vitest";

/**
 * NO SEMICOLON AND NO EM DASH IN WHAT A PERSON READS (owner, 2026-12-27
 * 12:07 UTC+2: "Avoid using semi colon (em dashes too), it makes it
 * looking too AI generated"; Questions 2, the wording rules). A sentence
 * that held a semicolon is two sentences, or one joined by a comma or a
 * word. The em dash rule of 2026-09-29 is kept by noEmDash.test.ts and
 * is carried here to the two examples.
 *
 * Scanned: every string, template and JSX text of the .ts/.tsx files
 * under src/ (tests and the generated catalogue tables left out: tests
 * repeat the app's strings, the tables are probe records), the content
 * Markdown under src/assets outside its <!-- --> notes, and every string
 * of the two examples. A stylesheet or data URL inside a string is code,
 * not wording, and is passed over, as is an HTML entity (&amp;).
 */
const SRC = new URL("../", import.meta.url);

/** A source's own published title, quoted as it stands in a citation (Cite Them Right); Sources.ts holds them all. */
const SOURCE_TITLES = ["framework/engine/Sources.ts"];
const QUOTED_TITLES = ["Part-time employment; Lunch breaks"];


/** Files whose strings only developers read: the token notes (written into the stylesheet's comments) and a migration's console note. */
const DEVELOPER_TEXTS = ["styles/tokens/tokens.ts", "services/storageMigrations.ts"];

/** Two hyphens standing in for a dash between words: "a -- b" (owner, 2027-01-02: "only what is visible and readable in the app"). */
const DOUBLE_HYPHEN = /\S\s+--,?\s+\S|\s--,/;
/** A semicolon between two words: "a; b". */
const SEMICOLON = /[^\s"'`]; +\S/;
/** Code that only looks like wording: a data URL, CSS declarations. */
const CODE = /^data:|base64|url\(|:\s*[a-z-]+\s*;|^\s*[a-z-]+\s*:/;

function wordingFault(text: string): string | null {
    if (CODE.test(text) || QUOTED_TITLES.includes(text)) {
        return null;
    }
    const plain = text.replace(/&#?[a-z0-9]+;/gi, "");
    if (SEMICOLON.test(plain)) {
        return "semicolon";
    }
    if (plain.includes("—")) {
        return "em dash";
    }
    if (DOUBLE_HYPHEN.test(plain)) {
        return "dash";
    }
    return null;
}

function files(): string[] {
    return readdirSync(SRC, { recursive: true }).map(entry => String(entry).replace(/\\/g, "/"));
}

function codeOffenders(): string[] {
    const found: string[] = [];
    for (const path of files()) {
        if (!/\.(ts|tsx)$/.test(path) || /\.test\.(ts|tsx)$/.test(path) || /\.generated\.ts$/.test(path) || path.startsWith("test/") || SOURCE_TITLES.includes(path)) {
            continue;
        }
        const source = readFileSync(new URL(path, SRC), "utf8");
        const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
        const visit = (node: ts.Node): void => {
            const wording = ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node)
                || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || ts.isJsxText(node);
            if (wording) {
                const text = (node as ts.LiteralLikeNode).text;
                const fault = wordingFault(text);
                // The em dash of a title separator stays (noEmDash.test.ts lists them); a lone dash is an empty cell.
                if (fault === "semicolon" || (fault === "dash" && !DEVELOPER_TEXTS.includes(path))) {
                    found.push(path + ":" + (file.getLineAndCharacterOfPosition(node.getStart()).line + 1) + ": " + text.trim().slice(0, 120));
                }
            }
            ts.forEachChild(node, visit);
        };
        visit(file);
    }
    return found;
}

function contentOffenders(): string[] {
    const found: string[] = [];
    for (const path of files()) {
        if (!path.startsWith("assets/") || !path.endsWith(".md")) {
            continue;
        }
        const text = readFileSync(new URL(path, SRC), "utf8").replace(/<!--[\s\S]*?-->/g, match => match.replace(/[^\n]/g, " "));
        text.split(/\r?\n/).forEach((line, index) => {
            const fault = wordingFault(line);
            if (fault) {
                found.push(path + ":" + (index + 1) + ": " + fault + ": " + line.trim().slice(0, 120));
            }
        });
    }
    return found;
}

function exampleOffenders(): string[] {
    const found: string[] = [];
    for (const path of files()) {
        if (!path.startsWith("data/examples/") || !path.endsWith(".json")) {
            continue;
        }
        const walk = (value: unknown, where: string): void => {
            if (typeof value === "string") {
                const fault = wordingFault(value);
                if (fault) {
                    found.push(path + " " + where + ": " + fault + ": " + value.slice(0, 120));
                }
            } else if (Array.isArray(value)) {
                value.forEach((item, index) => walk(item, where + "[" + index + "]"));
            } else if (value && typeof value === "object") {
                for (const [key, item] of Object.entries(value)) {
                    walk(item, where + "." + key);
                }
            }
        };
        walk(JSON.parse(readFileSync(new URL(path, SRC), "utf8")), "");
    }
    return found;
}

describe("no semicolon and no em dash in the app's wording", () => {

    it("finds a semicolon between words, and passes code and entities over", () => {
        expect(wordingFault("Say what you do today; the future belongs in the Vision.")).toBe("semicolon");
        expect(wordingFault("A plan — then a start.")).toBe("em dash");
        expect(wordingFault("Should add up to 100% -- currently 80%")).toBe("dash");
        expect(wordingFault("--space-card")).toBeNull();
        expect(wordingFault("Say what you do today. The future belongs in the Vision.")).toBeNull();
        expect(wordingFault("color: red; width: 2px")).toBeNull();
        expect(wordingFault("Fish &amp; chips")).toBeNull();
    });

    it("finds none in the source's strings", () => {
        expect(codeOffenders()).toEqual([]);
    });

    it("finds none in the content Markdown", () => {
        expect(contentOffenders()).toEqual([]);
    });

    it("finds none in the two examples", () => {
        expect(exampleOffenders()).toEqual([]);
    });

});
