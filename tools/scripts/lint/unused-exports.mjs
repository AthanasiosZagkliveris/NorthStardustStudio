/**
 * NO NAME IS OFFERED THAT NOTHING TAKES (the deep clean, 2026-12-10, owner: "the app should require a deep clean and tidy up, and optimisation"; Research 12, s4).
 * A function, value or type of the app (src, tests left out) marked `export` must be named in some other file -- the app, its tests, the tools or the docs.
 * One named nowhere else is either dead (named nowhere at all: remove it) or only used in its own file (drop the `export`).
 *
 *   node tools/scripts/lint/unused-exports.mjs          (lists them; exit 1 when there is any)
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const walk = dir => readdirSync(dir).flatMap(name => { const p = join(dir, name); return statSync(p).isDirectory() ? walk(p) : [p]; });
const isTest = file => /\.test\./.test(file) || /[\\/]test[\\/]/.test(file);
const appFiles = walk("src").filter(f => /\.tsx?$/.test(f) && !isTest(f));
const texts = new Map([...walk("src"), ...walk("tools"), ...walk("docs")]
    .filter(f => /\.(tsx?|m?js|md|css|json)$/.test(f))
    .map(f => [f, readFileSync(f, "utf8")]));

const found = [];
for (const file of appFiles) {
    const own = texts.get(file);
    for (const m of own.matchAll(/^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|class|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm)) {
        const name = m[1];
        const word = new RegExp(`(?<![\\w$])${name.replace(/\$/g, "\\$")}(?![\\w$])`);
        let elsewhere = false;
        for (const [other, text] of texts) if (other !== file && word.test(text)) { elsewhere = true; break; }
        if (elsewhere) continue;
        const inOwn = own.match(new RegExp(word.source, "g")).length;
        found.push(`${file.replace(/\\/g, "/")}: ${name} -- ${inOwn > 1 ? "only used in its own file: drop the export" : "used nowhere: remove it"}`);
    }
}
for (const line of found) console.error(line);
console.log(`unused exports: ${found.length}`);
if (found.length) process.exit(1);
