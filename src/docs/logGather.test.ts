/**
 * THE LOG'S ENTRIES, ONE FILE EACH (docs/standard.md, section 3; 2026-12-27). Every pull request used to add its row at the top of the log, so any two
 * open pull requests conflicted there. A pull request now writes its row as its own file in docs/09-records/log/, and the gathering moves the rows into
 * Records 1. This test fails where an entry that is not one row dated as its name is taken, or the gathering changes a word or the order.
 */
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain script, without types
import { gather, readEntry } from "../../tools/scripts/docs/log-gather.mjs";

const LOG = "# 1. Log\n\n## 4.1 Timeline\n\n| Dates | What happened |\n|---|---|\n| 2026-12-26 | **Older** row. |\n";

describe("the log's entries, one file each", () => {
    it("takes one row dated as its name, word for word", () => {
        expect(readEntry("2026-12-27-a.md", "| 2026-12-27 | **A** change. |\n")).toEqual({ name: "2026-12-27-a.md", date: "2026-12-27", row: "| 2026-12-27 | **A** change. |" });
    });

    it("refuses a name without its date, a row of another day and two rows", () => {
        expect(typeof readEntry("a.md", "| 2026-12-27 | A. |")).toBe("string");
        expect(typeof readEntry("2026-12-27-a.md", "| 2026-12-26 | A. |")).toBe("string");
        expect(typeof readEntry("2026-12-27-a.md", "| 2026-12-27 | A. |\n| 2026-12-27 | B. |")).toBe("string");
    });

    it("gathers the rows under the table's head, newest day on top, and keeps every row there was", () => {
        const entries = ["2026-12-27-a.md", "2026-12-28-b.md"].map(name => readEntry(name, "| " + name.slice(0, 10) + " | **" + name + "** |"));
        expect(gather(LOG, entries)).toBe("# 1. Log\n\n## 4.1 Timeline\n\n| Dates | What happened |\n|---|---|\n| 2026-12-28 | **2026-12-28-b.md** |\n| 2026-12-27 | **2026-12-27-a.md** |\n| 2026-12-26 | **Older** row. |\n");
    });

    it("keeps the log's folder when every entry is gathered, so the log's link to it holds (nightly issue 798, 2026-12-28)", () => {
        expect(existsSync("docs/09-records/log/.gitkeep")).toBe(true);
    });
});
