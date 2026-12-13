/**
 * THE INTERFACE DOCS KEPT IN STEP WITH THE CODE (docs/08-design/01-design-system-map.md, "kept in step by").
 * The Interface docs written by hand (Interface 2, 4, 6, 7, 9, 10, 11, and the shared components, Design 4) say how the app reacts, pops up, names its
 * controls and answers its keys. Nothing used to fail when the code moved on and the doc did not. This test reads
 * them and fails where they part:
 * 1. every name a doc quotes in backticks (a component, a file, a class, a token, a data- or aria- attribute) is in the code;
 * 2. Interface 7 s1: every name pattern of the table is turned into a "Click to ..." sentence by tipWords;
 * 3. Interface 7 s4: every tooltip "Written as" is said exactly as the doc's "Said" column, and its words are in the code
 *    (built from the code's strings; a one-word piece only beside a piece the code joins, "Sort " + "all tiles");
 * 4. Interface 7 s5: the Ctrl keys of the table are the keys the code answers to (isShortcut), no more and no fewer.
 * (Design 5 is written by `npm run docs:colours`; Interface 1, 3, 5 and 8 are generated and compared on their own.)
 */
import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { tipWords } from "../components/controls/TitleTooltips";

const ROOT = new URL("../../", import.meta.url);
const BY_HAND = ["02", "04", "06", "07", "09", "10", "11", "design/04"];

/** The code files under a folder (tests left out), as paths from the repository's root. */
const codeFiles = (folder: string): string[] => readdirSync(new URL(folder, ROOT), { recursive: true })
    .filter(file => /\.(tsx?|css|mjs)$/.test(file) && !/\.test\./.test(file))
    .map(file => folder + file.replace(/\\/g, "/"));
const read = (file: string) => readFileSync(new URL(file, ROOT), "utf8");
const baseName = (file: string) => file.split("/").pop() ?? file;

const SRC = codeFiles("src/");
const SRC_TEXT = SRC.map(read).join("\n");
const FILE_NAMES = new Set([...SRC, ...codeFiles("tools/scripts/")].map(baseName));
/** An Interface doc by its number ("07"), or a design-system doc as "design/04" (docs/08-design/). */
const docOf = (number: string) => {
    const [folder, nn] = number.startsWith("design/") ? ["docs/08-design/", number.slice(7)] : ["docs/06-interface/", number];
    const name = readdirSync(new URL(folder, ROOT)).find(file => file.startsWith(nn + "-"));
    if (!name) {
        throw new Error(folder + nn + " is missing");
    }
    return { name, text: read(folder + name) };
};
const section = (text: string, number: number) => {
    const start = text.search(new RegExp("^## " + number + "\\. ", "m"));
    const rest = text.slice(start + 3);
    const end = rest.search(/^## /m);
    return end < 0 ? rest : rest.slice(0, end);
};
/** The rows of the markdown tables in a piece of a doc, as cells (head and rule rows left out). */
const rows = (text: string) => {
    const lines = text.split("\n").filter(line => line.startsWith("|"));
    return lines
        .filter((line, at) => !/^\|[\s|:-]+\|$/.test(line) && !(lines[at + 1] && /^\|[\s|:-]+\|$/.test(lines[at + 1])))
        .map(line => line.slice(1, -1).split(" | ").map(cell => cell.trim()));
};

/** Is a name quoted in backticks in the code? undefined where the quote is not a name (a value, a sentence, a pattern). */
function nameMissing(quoted: string): boolean | undefined {
    const name = quoted.trim();
    if (/NN|\bname\.svg|\*/.test(name)) {
        return undefined;
    }
    if (/^src\//.test(name)) {
        return !existsSync(new URL(name.replace(/[#:].*$/, ""), ROOT));
    }
    if (/^[\w.-]+\.(tsx?|css|mjs)$/.test(name)) {
        return !FILE_NAMES.has(name);
    }
    if (/^\.[a-z][\w-]+$/.test(name)) {
        return !SRC_TEXT.includes(name.slice(1));
    }
    if (/^(--[\w-]+|data-[\w-]+|aria-[\w-]+)/.test(name)) {
        return !SRC_TEXT.includes(name.match(/^[\w-]+/)![0]);
    }
    // A component or a function: PascalCase, or camelCase with a capital inside (maxLength is the input's own).
    if (/^[A-Za-z_]\w*$/.test(name) && /[A-Z]/.test(name.slice(1)) && name !== "maxLength") {
        return !new RegExp("\\b" + name + "\\b").test(SRC_TEXT);
    }
    return undefined;
}

/**
 * The pieces of words the code writes: string literals and the fixed parts of template strings. A piece that ends
 * or starts with a space ("Sort " of `Sort ${label}`, "Reset " + ...) joins the words a place gives it.
 */
const PIECES = (() => {
    const whole = new Set<string>();
    const joining = new Set<string>();
    for (const file of SRC.filter(name => /\.tsx?$/.test(name))) {
        const text = read(file);
        for (const [, , body] of text.matchAll(/(["'])((?:(?!\1)[^\\\n]|\\.){2,}?)\1/g)) {
            whole.add(body.trim());
            // A name written before its key ("Undo (" + keyLabel("z") + ")") is the name.
            whole.add(body.replace(/\s*\($/, "").trim());
            if (/^\s|\s$/.test(body)) {
                joining.add(body.trim());
            }
        }
        for (const [, body] of text.matchAll(/`([^`]*)`/g)) {
            for (const part of body.split(/\$\{[^}]*\}/)) {
                if (part.trim()) {
                    whole.add(part.trim());
                    joining.add(part.trim());
                }
            }
        }
        // Words between JSX tags.
        for (const [, body] of text.matchAll(/>([^<>{}\n]{2,})</g)) {
            whole.add(body.trim());
        }
    }
    return { whole, joining };
})();

/** Can the code's pieces build these words, one after the other? A one-word piece only beside a piece the code joins. */
function inCode(words: string): boolean {
    const parts = words.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return true;
    }
    // How far the words are built: "join" where the last piece joins what a place gives it, "any" otherwise.
    const reach: (false | "join" | "any")[] = new Array(parts.length + 1).fill(false);
    reach[0] = "join";
    for (let from = 0; from < parts.length; from++) {
        if (!reach[from]) {
            continue;
        }
        for (let to = from + 1; to <= parts.length; to++) {
            const piece = parts.slice(from, to).join(" ");
            if (PIECES.joining.has(piece)) {
                reach[to] = "join";
            } else if (PIECES.whole.has(piece) && (to - from > 1 || (from > 0 && reach[from] === "join") || (from === 0 && to === parts.length))) {
                reach[to] = reach[to] || "any";
            }
        }
    }
    return Boolean(reach[parts.length]);
}

describe("the Interface docs are in step with the code", () => {
    it("every name they quote is in the code", () => {
        const missing: string[] = [];
        for (const number of BY_HAND) {
            const { name, text } = docOf(number);
            for (const [, quoted] of text.matchAll(/`([^`\n]+)`/g)) {
                if (nameMissing(quoted)) {
                    missing.push(name + ": " + quoted);
                }
            }
        }
        expect(missing).toEqual([]);
    });

    it("Interface 7 s1: every name pattern becomes a \"Click to ...\" sentence", () => {
        const plain: string[] = [];
        for (const [names] of rows(section(docOf("07").text, 1))) {
            if (!/\bX\b/.test(names) || names.includes("...")) {
                continue;
            }
            for (const name of names.replace(/\s*\([^)]*\)/g, "").split(/,\s*/)) {
                if (!/^Click to /.test(tipWords(name.trim()))) {
                    plain.push(name.trim() + " -> " + tipWords(name.trim()));
                }
            }
        }
        expect(plain).toEqual([]);
    });

    it("Interface 7 s4: each tooltip is said as the doc says, and its words are in the code", () => {
        const wrong: string[] = [];
        const absent: string[] = [];
        for (const [where, written, said] of rows(section(docOf("07").text, 4))) {
            if (!said) {
                continue;
            }
            const first = (cell: string) => cell.split(" / ")[0].trim();
            const sample = (cell: string) => first(cell).replace(/<[^>]+>/g, "Alpha");
            if (/^Click to /.test(said) && tipWords(sample(written)) !== sample(said)) {
                wrong.push(where + ": \"" + first(written) + "\" is said \"" + tipWords(sample(written)) + "\", the doc says \"" + first(said) + "\"");
            }
            for (const words of first(written).replace(/\s*\([^)]*\)$/, "").split(/<[^>]+>|:/)) {
                if (!inCode(words)) {
                    absent.push(where + ": \"" + words.trim() + "\"");
                }
            }
        }
        expect(wrong).toEqual([]);
        expect(absent).toEqual([]);
    });

    it("Interface 7 s5: the Ctrl keys of the table are the keys the code answers to", () => {
        const documented = rows(section(docOf("07").text, 5))
            .map(([key]) => /^Ctrl\+(\S+)/.exec(key)?.[1].toLowerCase())
            .filter((key): key is string => Boolean(key))
            .sort();
        const answered = [...SRC_TEXT.matchAll(/isShortcut\(\w+, "([^"]+)"\)/g)].map(match => match[1].toLowerCase()).sort();
        expect(documented).toEqual([...new Set(answered)]);
    });
});
