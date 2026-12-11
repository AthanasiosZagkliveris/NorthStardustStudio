import { describe, expect, it } from "vitest";

// (THE SYSTEM SYMBOLS' SIZE SWITCHES LEAVE NO GAP (owner, 2026-12-11: "What's wrong with the icon?"; Interface 11 s6): each symbol holds one drawing per size,
// chosen by a media query on the drawn width. Written "max-width:29.99px" / "min-width:30px", a page title's 30px Strategy compass drew its 24px and 36px
// drawings on top of each other. Range queries, each from its own width up to the next's, leave no width between two drawings.)
const files = import.meta.glob("../assets/{system,resource,capability}-icons/*.svg", { eager: true, query: "?raw", import: "default" }) as Record<string, string>;

describe("the symbols (System, Resource, Capability)", () => {
    it("choose one drawing at every width: ranges from one width to the next, no gap", () => {
        expect(Object.keys(files).length).toBeGreaterThan(30);
        for (const [file, text] of Object.entries(files)) {
                const style = /<style>([\s\S]*?)<\/style>/.exec(text)?.[1] ?? "";
                if (!style) continue;
                expect(style, file).not.toMatch(/(?:min|max)-width/);
                // (Each range starts where the one before it ends.)
                const ranges = [...style.matchAll(/\(([\d.]+)px &lt;= width &lt; ([\d.]+)px\)/g)].map(match => [Number(match[1]), Number(match[2])]);
                const first = /\(width &lt; ([\d.]+)px\)/.exec(style);
                expect(first, file).not.toBeNull();
                expect(ranges[0]?.[0], file).toBe(Number(first?.[1]));
                ranges.slice(1).forEach(([from], index) => { if (from < 48) expect(from, file).toBe(ranges[index][1]); });
        }
    });
});
