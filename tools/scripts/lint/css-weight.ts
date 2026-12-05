/**
 * EXTRA WEIGHT IN THE STYLESHEETS (Research 20, step 3): a `:root` put before a selector to make it heavier (`:root .x`, `:root:root .x`) and an
 * `!important` are how a rule used to win over another before the cascade layers. Inside a sheet's top-level `@layer screen` block there is none; outside
 * it, what is left is counted per sheet and may only go down (`npm run lint:weight:baseline` records a lower count, styles-weight-baseline.json).
 * An `!important` that beats a style the code writes on the element itself says so on its line ("over an inline style") and is not counted.
 */

/** The text of a sheet without its comments and without its top-level `@layer screen { ... }` blocks, and the text of those blocks. */
export function splitScreen(text: string): { outside: string; screen: string } {
    const plain = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => (/over an inline style/.test(comment) ? "/*inline*/" : ""));
    let outside = "", screen = "", depth = 0, start = -1, cursor = 0;
    for (let at = 0; at < plain.length; at++) {
        if (depth === 0 && plain.startsWith("@layer screen", at)) { outside += plain.slice(cursor, at); start = at; }
        if (plain[at] === "{") depth++;
        else if (plain[at] === "}" && --depth === 0 && start >= 0) { screen += plain.slice(start, at + 1) + "\n"; start = -1; cursor = at + 1; }
    }
    return { outside: outside + plain.slice(cursor), screen };
}

/** The lines of a text that carry extra weight: a `:root` before a selector (`:root .x`) or doubled (`:root:root`), or an `!important` not marked as
 *  beating an inline style. A single `:root` with a condition of its own (`:root[data-theme="dark"] .x`, `:root:not([data-pointer-still]) .x`) is a
 *  condition on the page, not extra weight, and is not counted (2026-12-05). */
export function weightedLines(text: string): string[] {
    return text.split("\n").filter((line) => !/^\s*:root\s*[{,]/.test(line) && (/(^|[\s,(]):root\s+[.:#[(*a-z]|:root:root/i.test(line) || (/!important/i.test(line) && !/\/\*inline\*\//.test(line)))).map((line) => line.trim());
}
