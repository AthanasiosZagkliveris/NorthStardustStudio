import { SOURCES } from "../Sources.ts";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHANNEL_FEE_DATA } from "../channels/ChannelFeeData.ts";

/*
    THE SOURCES CHECKED AGAIN EACH NIGHT (Research 1 s2.1b; owner, 2026-12-28 11:24 UTC+2, "C - Go on": "check fees and funding regularly"): the channel
    fees, the US state fees, the funding schemes, the asset lives and the studies behind the typical figures, each read again on its page
    (tools/scripts/figures/sources.mjs), the way the figures refresh reads the law.
*/

// (The tools are plain JavaScript, loaded by path.)
const tool = "../../../../tools/scripts/figures/sources.mjs";
const { dueOf, feePageOf, issueOf, readSources, schemeNumbers, sourceRows } = await import(/* @vite-ignore */ tool);

/** A page's address without its scheme: a vendor's page is never a reference of the app (Research 1 s2.1, Sources.test), only a page the check reads. */
/** Etsy's fees page, as a fee row's source gives it. */
const ETSY = feePageOf("etsy.com/legal/fees");
const page = (url: string) => url.replace(/^https:\/\//, "");

type Row = { key: string; label: string; urls: string[]; numbers: { number: number; unit: string }[]; checked: string; kind: string };
type Reading = { key: string; url: string; result: string; quote?: string; reason?: string; fingerprint?: string };

describe("the sources checked again each night", () => {

    it("gives every checked channel fee its provider's own page", () => {
        const rows: Row[] = sourceRows();
        for (const row of CHANNEL_FEE_DATA.filter(entry => entry.status === "checked")) {
            const found = rows.find(entry => entry.key === "fee|" + row.provider + "|" + row.country);
            expect(found, row.provider + " " + row.country).toBeDefined();
        }
        expect(page(feePageOf("etsy.com/legal/fees, Etsy Payments Policy"))).toBe("etsy.com/legal/fees");
        expect(page(feePageOf("support.rover.com 205385304"))).toBe("support.rover.com/hc/en-us/articles/205385304");
        expect(page(feePageOf("ebay.co.uk help 4809"))).toBe("www.ebay.co.uk/help/selling/fees-credits-invoices/selling-fees?id=4809");
        expect(page(feePageOf("fiverr.com, Fiverr's own guide"))).toBe("fiverr.com");
        expect(feePageOf("TikTok Shop seller notice, via ChannelX 12/2025")).toBe("");
        // (The busiest payment pages, Stripe's, Shopify's, PayPal's and SumUp's, by their address in each country.)
        expect(rows.find(row => row.key === "fee|Stripe|NZ")?.urls.map(page)).toEqual(["stripe.com/nz/payments/pricing"]);
        expect(rows.find(row => row.key === "fee|PayPal|CA")?.urls.map(page)).toEqual(["paypal.com/ca/business/fees"]);
    });

    it("reads a Cardiff potter's Etsy rates, the US states' fees, each funding scheme's amounts and the asset lives' pages", () => {
        const rows: Row[] = sourceRows();
        expect(rows.find(row => row.key === "fee|Etsy|GB")?.numbers.map(entry => entry.number)).toEqual([6.5, 4, 0.48]);
        expect(rows.find(row => row.key === "us-state|CA")?.numbers.map(entry => entry.number)).toContain(800);
        expect(rows.filter(row => row.kind === "funding").every(row => row.numbers.length > 0)).toBe(true);
        expect(schemeNumbers(["Loan of £500 to £25,000 a person, 7.5% a year", "Gross assets £30 million or less"])).toEqual([
            { number: 500, unit: "" }, { number: 25000, unit: "" }, { number: 7.5, unit: "%" }, { number: 30_000_000, unit: "" }
        ]);
        expect(rows.some(row => row.key === "page|https://www.irs.gov/publications/p946")).toBe(true);
        expect(rows.some(row => row.key === "page|https://www.legislation.gov.au/F2025L01097/asmade/text")).toBe(true);
    });

    it("reads again each country's forms & guides page the Bookkeeping card offers (the bookkeeping proposal B7)", () => {
        const rows: Row[] = sourceRows();
        for (const source of [SOURCES.ukVatReturns, SOURCES.ieTaxAgent, SOURCES.usScheduleC, SOURCES.caT2125, SOURCES.auLodgeBas, SOURCES.nzActOnBehalf]) {
            expect(rows.find(row => row.key === "page|" + source.url)?.kind).toBe("page");
        }
    });

    it("finds a Galway jeweller's Etsy rates as held, and lists a changed rate at once", async () => {
        const row: Row = { key: "fee|Etsy|IE", label: "Etsy fees, IE", urls: [ETSY], numbers: [{ number: 6.5, unit: "%" }, { number: 4, unit: "%" }], checked: "2026-12-14", kind: "fee" };
        const held: Reading[] = await readSources({ rows: [row], texts: { [ETSY]: "Transaction fee\nA 6.5% transaction fee\nPayment processing 4% + €0.30" } });
        expect(held[0].result).toBe("found");
        expect(held[0].quote).toContain("6.5%");
        const moved: Reading[] = await readSources({ rows: [row], texts: { [ETSY]: "A 7% transaction fee\nPayment processing 4% + €0.30" } });
        expect(moved[0]).toMatchObject({ result: "missing", reason: "the page no longer shows 6.5%" });
        expect(issueOf([row], moved, {}, "2026-12-29")).toContain("| Etsy fees, IE | 2026-12-14 | the page no longer shows 6.5% |");
    });

    it("lists a page that has changed since it was last read, until a person reads it again", async () => {
        const row: Row = { key: "page|https://www.irs.gov/publications/p946", label: "Asset lives", urls: ["https://www.irs.gov/publications/p946"], numbers: [], checked: "2026-12-28", kind: "page" };
        const first: Reading[] = await readSources({ rows: [row], texts: { [row.urls[0]]: "Table B-1 2025" } });
        expect(first[0].result).toBe("found");
        const previous = { [row.key]: { url: row.urls[0], read: "2026-12-29T02:47:00Z", fingerprint: first[0].fingerprint } };
        const next: Reading[] = await readSources({ rows: [row], previous, texts: { [row.urls[0]]: "Table B-1 2026" } });
        expect(next[0]).toMatchObject({ result: "missing", reason: "the page has changed since it was last read" });
        const readAgain: Reading[] = await readSources({ rows: [{ ...row, checked: "2027-01-05" }], previous, texts: { [row.urls[0]]: "Table B-1 2026" } });
        expect(readAgain[0].result).toBe("found");
    });

    it("leaves a page a machine cannot read to a person once it is due, 90 days after a fee's check", async () => {
        const row: Row = { key: "fee|Fiverr|GB", label: "Fiverr fees, GB", urls: [], numbers: [{ number: 20, unit: "%" }], checked: "2026-12-22", kind: "fee" };
        const readings: Reading[] = await readSources({ rows: [row], texts: {} });
        expect(readings[0]).toMatchObject({ result: "person", reason: "its source names no page address" });
        expect(dueOf(row, undefined)).toBe("2027-03-22");
        expect(issueOf([row], readings, {}, "2027-03-21")).toBeNull();
        expect(issueOf([row], readings, {}, "2027-03-22")).toContain("| Fiverr fees, GB | 2027-03-22 |");
    });

    it("reads a fee the state's page gives as its parts, Florida's $35 filing and $35 agent, and Hawaii's $50 and $1 archives fee", () => {
        const rows: Row[] = sourceRows();
        const florida = rows.find(row => row.key === "us-state|FL")?.numbers.map(entry => entry.number) ?? [];
        expect(florida).toContain(35);
        expect(florida).not.toContain(70);
        expect(rows.find(row => row.key === "us-state|HI")?.numbers.map(entry => entry.number)).toEqual(expect.arrayContaining([50, 1, 15]));
    });

    it("leaves a Savannah florist's Georgia fee to a person at once when one of the state's pages could not be read", async () => {
        const fees = "https://sos.ga.gov/fees.pdf";
        const portal = "https://georgia.gov/register-llc";
        const row: Row = { key: "us-state|GA", label: "Georgia state fees", urls: [portal, fees], numbers: [{ number: 100, unit: "" }, { number: 60, unit: "" }], checked: "2026-11-19", kind: "us-state" };
        const readings: Reading[] = await readSources({ rows: [row], texts: { [portal]: "Pay the $100 filing fee" } });
        expect(readings[0]).toMatchObject({ result: "person", url: fees, reason: "the pages read show no 60, and this one could not be read (answered 403)" });
        expect(issueOf([row], readings, {}, "2026-12-29")).toContain("| Georgia state fees | 2027-11-19 |");
    });

    it("reads a Columbia bakery's South Carolina fee in the statute's words, $10 filing, a $100 tax and the $25 licence fee", async () => {
        const rows: Row[] = sourceRows();
        expect(rows.find(row => row.key === "us-state|SC")?.numbers.map(entry => entry.number)).toEqual(expect.arrayContaining([110, 10, 100, 25]));
        const code = "https://www.scstatehouse.gov/code/t33c001.php";
        const row: Row = { key: "us-state|SC", label: "South Carolina state fees", urls: [code], numbers: [{ number: 100, unit: "" }, { number: 25, unit: "" }, { number: 50, unit: "" }], checked: "2027-01-02", kind: "us-state" };
        const readings: Reading[] = await readSources({ rows: [row], texts: { [code]: "(d)(1) articles of incorporation, one hundred dollars plus the minimum license fee\nmay not be less than twenty-five dollars\na fee of one hundred fifty dollars" } });
        expect(readings[0]).toMatchObject({ result: "missing", reason: "the page no longer shows 50" });
    });

    it("reads Futurpreneur's $75,000 on its Startup Program page beside its eligibility page", () => {
        const row = sourceRows().find((entry: Row) => entry.key === "funding|ca-futurpreneur");
        expect(row?.urls.map(page)).toEqual(["futurpreneur.ca/eligibility/", "futurpreneur.ca/offering/core-startup/"]);
    });

    it("keeps an entry for every reading in the evidence, a page address with each", () => {
        const evidence: Record<string, { url: string }> = JSON.parse(readFileSync(new URL("../../../../tools/scripts/figures/sources-evidence.json", import.meta.url), "utf8"));
        for (const [key, entry] of Object.entries(evidence)) {
            expect(typeof entry.url, key).toBe("string");
        }
    });
});
