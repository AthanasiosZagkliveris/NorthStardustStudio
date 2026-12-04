/**
 * Writes tools/scripts/lint/styles-weight-baseline.json: per stylesheet, how many lines outside its `@layer screen` blocks still carry extra weight
 * (tools/scripts/lint/css-weight.ts). src/styles/stylesheets.test.ts fails when a sheet holds more, and when it holds fewer than recorded, so the count
 * only goes down: run this after taking weight out.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { splitScreen, weightedLines } from "./css-weight.ts";

const styles = new URL("../../../src/styles/", import.meta.url);
const counts = {};
for (const name of readdirSync(styles, { recursive: true }).map((path) => String(path).split("\\").join("/")).filter((path) => path.endsWith(".css")).sort()) {
    if (/\.generated\.css$/.test(name)) continue;
    const count = weightedLines(splitScreen(readFileSync(new URL(name, styles), "utf8")).outside).length;
    if (count) counts[name] = count;
}
writeFileSync(new URL("./styles-weight-baseline.json", import.meta.url), JSON.stringify(counts, null, 4) + "\n");
console.log(Object.values(counts).reduce((sum, count) => sum + count, 0) + " weighted lines in " + Object.keys(counts).length + " sheets recorded.");
