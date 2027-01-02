import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LEGAL_FIGURES, figureOn } from "./LegalFigures.ts";

/*
    THE EVIDENCE BEHIND EACH ROW (Research 25 s5.8; the refresh proposal R2, owner's go 2026-12-27 07:19 UTC+2): every row of the figures register has an
    entry in tools/scripts/figures/evidence.json, with the lines its page shows the value in, word for word, the time it was read and the page's fingerprint;
    or, where a machine cannot read the page, why it waits for a person. The reader's own rules (quote.mjs) are tested here too.
*/

const evidence: Record<string, { url: string; read?: string; quote?: string; fingerprint?: string; waiting?: string }> =
    JSON.parse(readFileSync(new URL("../../../../tools/scripts/figures/evidence.json", import.meta.url), "utf8"));
// (The tools are plain JavaScript, loaded by path.)
const quotes = "../../../../tools/scripts/figures/quote.mjs";
const { quoteOf, formsOf, changeOf, announcedOf, numbersHeld } = await import(/* @vite-ignore */ quotes);
const logs = "../../../../tools/scripts/figures/log.mjs";
const { logAfter } = await import(/* @vite-ignore */ logs);

describe("the evidence behind each row of the figures register", () => {
    it("has an entry for every row, on the row's own page", () => {
        for (const figure of LEGAL_FIGURES) {
            const entry = evidence[figure.id + "|" + figure.country];
            expect(entry, figure.id + "|" + figure.country).toBeDefined();
            expect(entry.url).toBe(figure.source.url);
        }
    });

    it("gives each entry its quote, time and fingerprint, or the reason it waits for a person", () => {
        for (const [key, entry] of Object.entries(evidence)) {
            if (entry.waiting) {
                expect(entry.waiting.length, key).toBeGreaterThan(0);
                continue;
            }
            expect(entry.quote?.length, key).toBeGreaterThan(0);
            expect(entry.read, key).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
            expect(entry.fingerprint, key).toMatch(/^[0-9a-f]{16}$/);
        }
    });

    it("keeps no entry for a row the register no longer holds", () => {
        const keys = new Set(LEGAL_FIGURES.map(figure => figure.id + "|" + figure.country));
        expect(Object.keys(evidence).filter(key => !keys.has(key))).toEqual([]);
    });
});

describe("the reader's quote", () => {
    it("finds a number in the forms a page writes it, never inside a larger one", () => {
        expect(formsOf(12000)).toContain("12,000");
        expect(formsOf(5_000_000)).toContain("5 million");
        expect(formsOf(1.5)).toContain("1½");
        expect(formsOf(9.975)[0]).toBe("9.975");
        expect(formsOf(14)).toContain("14.00");
        expect(quoteOf("Founded in 2014\nYou have 14 days to cancel.", 14, "", "days")).toBe("You have 14 days to cancel.");
        expect(quoteOf("Rates for 2012.71\nThe rate is £12.71 an hour.", 12.71)).toBe("The rate is £12.71 an hour.");
    });

    it("reads a page of many places by the part under the place's name", () => {
        const page = "Alaska\nBasic Minimum Rate (per hour): $14.00\nFlorida\nBasic Minimum Rate (per hour): $15.00";
        expect(quoteOf(page, { "0": 15 }, "Florida")).toBe("Basic Minimum Rate (per hour): $15.00");
        expect(quoteOf(page, { "0": 14 }, "Florida")).toBeNull();
    });

    it("says nothing where the page no longer shows the value, or the value holds no number", () => {
        expect(quoteOf("The rate is £13.21 an hour.", 12.71)).toBeNull();
        expect(quoteOf("Every item is hallmarked.", { gold: 0 })).toBeNull();
    });

    it("takes the line that names a part first, and a date in the words a page uses", () => {
        expect(quoteOf("gold 1 gram\npalladium 1 gram", { palladium: 1 }, "", "grams")).toBe("palladium 1 gram");
        expect(quoteOf("may not be used after 31 December 2027.", "2027-12-31")).toBe("may not be used after 31 December 2027.");
        // (A deadline's day of the month and its month, written as ordinals; a day of the year: the bookkeeping proposal, change 4.)
        expect(quoteOf("Intro\nA corporation must file by the 15th day of the 4th month after the end of its tax year.", { months: 4, day: 15 })).toBe("A corporation must file by the 15th day of the 4th month after the end of its tax year.");
        expect(quoteOf("File on, or before, the 23rd of the ninth month.", { months: 9, day: 23 })).toBe("File on, or before, the 23rd of the ninth month.");
        expect(quoteOf("Your filing deadline is June 15.", "06-15")).toBe("Your filing deadline is June 15.");
        expect(quoteOf("Your filing deadline is June 16.", "06-15")).toBeNull();
    });
});

describe("a next value announced on its page (owner, 2026-12-27: check a law on the day it changes)", () => {
    // (A Swansea florist's minimum wage row: the page lists this year's rate and next year's, the register holds only this year's.)
    const page = "National Living Wage rates\nFrom 1 April 2026: £12.71\nFrom 1 April 2027: £13.21\nFrom 1 April 2025: £12.21";
    it("finds a later year's line beside the quoted one, with a number the row does not hold", () => {
        expect(announcedOf(page, "From 1 April 2026: £12.71", new Set([12.71, 12.21]), "2026-12-27")).toEqual({ quote: "From 1 April 2027: £13.21", numbers: [13.21] });
    });
    it("says nothing once the register holds the next value, nor for a past year's line", () => {
        expect(announcedOf(page, "From 1 April 2026: £12.71", new Set([12.71, 13.21]), "2026-12-27")).toBeNull();
        expect(announcedOf("From 1 April 2026: £12.71\nFrom 1 April 2024: £11.44", "From 1 April 2026: £12.71", new Set([12.71]), "2026-12-27")).toBeNull();
        expect(announcedOf(page, undefined, new Set([12.71]), "2026-12-27")).toBeNull();
    });
    it("gathers every number a row holds across its dated values", () => {
        expect([...numbersHeld([{ value: 12.71 }, { value: { rate: 15, threshold: 5000 } }])]).toEqual([12.71, 15, 5000]);
    });
});

describe("the nightly refresh's change and log (the refresh proposal R4 and R5)", () => {
    it("sees a changed figure where a line of the last quote now stands with another number, and only proposes it", () => {
        const page = "Alaska\nBasic Minimum Rate (per hour): $14.00\nFlorida\nBasic Minimum Rate (per hour): $15.00";
        expect(changeOf(page, "Basic Minimum Rate (per hour): $14.00", "Florida")).toEqual({ quote: "Basic Minimum Rate (per hour): $15.00", changes: [{ was: 14, is: 15 }] });
        expect(changeOf("The page was rewritten.", "Basic Minimum Rate (per hour): $14.00")).toBeNull();
        expect(changeOf("Basic Minimum Rate (per hour): $14.00", "Basic Minimum Rate (per hour): $14.00")).toBeNull();
    });

    it("keeps every change for good and the last 24 unchanged readings of a row", () => {
        const reading = (day: string, quote: string) => ({ key: "minimum-wage|GB", read: day + "T02:17:00Z", result: "found", quote, fingerprint: "0123456789abcdef" });
        let log = "";
        log = logAfter(log, [reading("2026-01-01", "£12.21")]);
        for (let night = 2; night <= 40; night++) {
            log = logAfter(log, [reading("2026-02-" + String(night).padStart(2, "0"), night === 20 ? "£12.71" : night > 20 ? "£12.71" : "£12.21")]);
        }
        const lines = log.trim().split("\n").map(line => JSON.parse(line));
        expect(lines.filter(line => line.changed).map(line => line.quote)).toEqual(["£12.21", "£12.71"]);
        expect(lines.filter(line => !line.changed)).toHaveLength(24);
    });
});

describe("the reader on saved copies of pages (the refresh proposal R7)", () => {
    // (Node's own modules by name, as the tools are: the app's types hold no Node types.)
    const reads = "../../../../tools/scripts/figures/read.mjs";
    const node = (name: string) => import(/* @vite-ignore */ "node:" + name);

    it("finds a value its page shows, says when the page shows another, and leaves a page it has no copy of to a person", async () => {
        const { readFigures } = await import(/* @vite-ignore */ reads);
        const [{ createHash }, { mkdtempSync, writeFileSync }, { tmpdir }, { join }] = await Promise.all(["crypto", "fs", "os", "path"].map(node));
        const saved = (dir: string, url: string, html: string) =>
            writeFileSync(join(dir, createHash("sha256").update(url).digest("hex").slice(0, 12) + ".bin"), html);
        const now = new Date("2027-01-10T02:17:00Z");
        const fee = LEGAL_FIGURES.find(row => row.id === "data-protection-fee" && row.country === "GB")!;
        const cover = LEGAL_FIGURES.find(row => row.id === "employers-liability-cover" && row.country === "GB")!;
        const cancel = LEGAL_FIGURES.find(row => row.id === "cancel-days" && row.country === "GB")!;
        const value = figureOn<{ fee: number }>("data-protection-fee", "GB", now)!.value.fee;
        const dir = mkdtempSync(join(tmpdir(), "figures-"));
        saved(dir, fee.source.url, "<html><body><p>Tier 1: micro organisations pay £" + value + " a year. Pay by Direct Debit and get £5 off.</p></body></html>");
        saved(dir, cover.source.url, "<html><body><p>You must be insured for at least £10 million.</p></body></html>");
        const readings = await readFigures({ figures: [fee, cover, cancel], pages: dir, now });
        expect(readings.map((reading: { result: string }) => reading.result)).toEqual(["found", "missing", "person"]);
        expect(readings[0].quote).toContain("£" + value);
        expect(readings[1].reason).toBe("the page no longer shows the value held");
        expect(readings[2].reason).toBe("no saved copy");
    });
});
