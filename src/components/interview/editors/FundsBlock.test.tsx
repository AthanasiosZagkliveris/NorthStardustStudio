import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render as renderBase, screen, waitFor } from "@testing-library/react";
import { openFolds } from "../../../test/openFolds.ts";
import { openTile } from "../../../test/interviewTestUtils.ts";

/** The page as it opens, its structural sections opened (every fold arrow starts closed: see openFolds). */
function render(ui: Parameters<typeof renderBase>[0], options?: Parameters<typeof renderBase>[1]) {
    const result = renderBase(ui, options);
    openFolds(result.container);
    return result;
}

import FinancialFoundationEditor from "./FinancialFoundationEditor";
import FinancialSustainabilityEditor from "./FinancialSustainabilityEditor";
import { asBusinessCapabilityValue, asLegalEntityValue, createBusinessResourceSlot } from "../../../framework/engine/answers/AnswerUtils";
import { calculatedLines } from "../../../framework/engine/financial/CalculatedLines";
import { launchNeedOf } from "../../../framework/engine/financial/ContingencyFunds";
import { asFinancialFoundationValue, asFinancialSustainabilityValue, assetUnitCostsOf, consolidateCosts, financialPosition, fundingNeeds } from "../../../framework/engine/financial/FinancialModel";
import { createGlobalSettings } from "../../../framework/engine/GlobalSettings";

/* I6: the cash to raise before the opening and the Operational Contingency Fund, said by the Workbook's Funding Request (Questions 20, section 14). */

afterEach(cleanup);

const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const base = asBusinessCapabilityValue(undefined);
const capability = {
    ...base,
    resources: {
        equipment: [{ id: "devices-tools", name: "", slots: [{ ...createBusinessResourceSlot(), id: "machine", name: "Loom", status: "costs", category: "equipment", group: "devices-tools", quantity: "1", startDate: "2027-02-01", cost: cost("30000", "per-unit", "item") }] }],
        utilities: [{ id: "premises-utilities", name: "", slots: [{ ...createBusinessResourceSlot(), id: "rent", name: "Rent", status: "costs", category: "utilities", group: "premises-utilities", startDate: "2027-04-01", cost: cost("4000", "monthly") }] }]
    }
};

/** The launch need and its contingency funds, as the Funding Request reads them (Questions 20, section 14). */
function launchedOf(openingDate: string) {
    const foundation = { ...asFinancialFoundationValue({}), planStart: { month: "01", year: "2027" } };
    const value = asBusinessCapabilityValue(capability);
    const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability: value, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
    const settings = { ...createGlobalSettings(), capitalisationLimit: "500" };
    const calculated = calculatedLines({ foundation, revenuePage: asFinancialSustainabilityValue({ streams: [] }), lines, capability: value, settings, openingDate, drawings: false });
    return launchNeedOf(lines, { openingDate, capitalisationLimit: 500, assetUnitCosts: assetUnitCostsOf(value) }, settings, {}, calculated);
}

describe("the funds before and after the opening", () => {

    it("the Costs tile asks for the Opening Date while there is none", () => {
        render(
            <FinancialFoundationEditor
                value={{ ...asFinancialFoundationValue(undefined), planStart: { month: "01", year: "2027" } }}
                onChange={() => undefined}
                capability={capability}
                currency="EUR"
                openingDate=""
                globalSettings={{ ...createGlobalSettings(), capitalisationLimit: "500" }}
            />
        );
        openTile("Costs");
        expect(screen.getByText(/Give the Opening Date, on the Organization tile/)).toBeTruthy();
    });

    it("works out the budget before the opening, the Startup Contingency and the cash to raise: 30,000 of CapEx + 10% = 33,000", () => {
        const { funds } = launchedOf("2027-04-01")!;
        expect(funds.schedule.total).toBe(30000);
        expect(funds.startupRate).toBe(10);
        expect(funds.startupFund).toBe(3000);
        expect(funds.cashToRaise).toBe(33000);
    });

    it("works out the Operational Contingency: OpEx a month, the target and the months to reach it", () => {
        const { funds } = launchedOf("2027-04-01")!;
        expect(funds.monthlyOpEx).toBe(4000);
        expect(funds.target).toBe(12000);
        expect(funds.monthsToTarget).toBe(57);
    });

});

describe("the Costs and Funding Need sections with the cost nature and the cash to raise (I7)", () => {

    function Stateful({ onValue }: { onValue?: (value: ReturnType<typeof asFinancialFoundationValue>) => void }) {
        const [value, setValue] = useState<unknown>({ ...asFinancialFoundationValue(undefined), planStart: { month: "01", year: "2027" } });
        return (
            <FinancialFoundationEditor
                value={value}
                onChange={(next) => { setValue(next); onValue?.(next); }}
                capability={capability}
                currency="EUR"
                openingDate="2027-04-01"
                globalSettings={{ ...createGlobalSettings(), capitalisationLimit: "500" }}
            />
        );
    }

    it("is read only: the totals on top, then the cost of each Offering (Questions 20, 15.2); every cost in full is the Inventory's, and nothing is typed", () => {
        render(<Stateful />);
        openTile("Costs");
        const costs = (document.querySelector("[data-anchor=financial-costs]") as HTMLElement).textContent ?? "";
        expect(costs).toMatch(/Launch budget/);
        expect(costs).toMatch(/Running costs a month/);
        // (No "Cost of each sale": with several Offerings it added their costs of one sale into one figure that is no sale's; each Offering's direct cost is on its
        // own card. Design 2 s16, "Reading for everyone", item 2.)
        expect([...document.querySelectorAll(".financial-tile-label")].map(label => label.textContent)).not.toContain("Cost of each salei");
        const table = document.querySelector(".financial-offering-costs") as HTMLElement;
        expect(table.textContent).toMatch(/No Revenue Stream yet/);
        // (The ledger of every cost and its filters are gone: they repeated the Inventory.)
        expect(document.querySelector(".financial-cost-filters")).toBeNull();
        expect(table.textContent).not.toMatch(/Establishment/);
        expect(document.querySelector("[data-anchor=financial-costs] input, [data-anchor=financial-costs] textarea")).toBeNull();
    });

    it("says what the Global Settings contribute: the Opening Date, the capitalisation limit and the reserves", () => {
        render(<Stateful />);
        openTile("Costs");
        // (A list, one setting a line, the date in the reader's format and the limit in money: Design 2 s16, "Reading for everyone", item 3.)
        const lines = [...document.querySelectorAll(".financial-cost-note li")].map(line => line.textContent);
        expect(lines[0]).toMatch(/^Opening Date: \d{2}\/\d{2}\/2027$/);
        expect(lines).toContain("Capitalisation limit: €500");
        expect(document.querySelector(".financial-cost-note")?.textContent).not.toContain("\u00b7");
    });

    it("shows the Total Pre-operational Budget once, as the Launch budget tile, the cash to raise with the contingency under it", () => {
        render(<Stateful />);
        openTile("Costs");
        const total = document.querySelector("[data-anchor='financial-pre-operational-budget']") as HTMLElement;
        expect(total.className).toContain("financial-tile");
        expect(total.textContent).toMatch(/^Launch budgeti?€30,000€33,000 to raise before the opening, with the contingency$/);
        // (Its parts in its "i", no brackets: the round of 2026-11-20 18:35 UTC+2, item 9; the line that said the figure again is gone.)
        expect(total.textContent).not.toContain("(Capital expenditure");
        expect(document.body.textContent).not.toContain("Total Pre-operational Budget");
    });

    it("the Establishment need is the cash to raise before the opening: the 30,000 of CapEx and its 3,000 contingency, not counted again as running costs", () => {
        // (The Funding Need is a record, in the Workbook's Funding Request since 2026-11-20: Questions 20, section 14. Its figures, from the engine.)
        const { funds } = launchedOf("2027-04-01")!;
        expect(funds.schedule.capex).toBe(30000);
        expect(funds.startupFund).toBe(3000);
        expect(funds.cashToRaise).toBe(33000);
    });
});

describe("fundingNeeds and financialPosition with a launch", () => {

    it("a launch replaces the one-time costs it counts and the running months before the opening", () => {
        const foundation = { ...asFinancialFoundationValue({}), planStart: { month: "01", year: "2027" }, planYears: "1" };
        const value = asBusinessCapabilityValue(capability);
        const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability: value, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
        const settings = { ...createGlobalSettings(), capitalisationLimit: "500" };
        const context = { openingDate: "2027-04-01", capitalisationLimit: 500, assetUnitCosts: assetUnitCostsOf(value) };
        const calculated = calculatedLines({ foundation, revenuePage: asFinancialSustainabilityValue({ streams: [] }), lines, capability: value, settings, openingDate: "2027-04-01", drawings: false });
        const launched = launchNeedOf(lines, context, settings, {}, calculated)!;
        expect(launched.launch.cashToRaise).toBe(33000);
        const plain = fundingNeeds(foundation, lines, asLegalEntityValue({}), undefined, String);
        const withLaunch = fundingNeeds(foundation, lines, asLegalEntityValue({}), undefined, String, launched.launch);
        expect(withLaunch.find(need => need.id === "establishment")!.amount).toBe(33000);
        expect(plain.find(need => need.id === "establishment")!.amount).toBe(30000);
        const position = financialPosition(foundation, lines, asLegalEntityValue({}), "EUR", String, undefined, launched.launch);
        expect(position.need).toBeGreaterThanOrEqual(33000);
    });

    it("no launch without an Opening Date after the first month", () => {
        const foundation = { ...asFinancialFoundationValue({}), planStart: { month: "01", year: "2027" } };
        const value = asBusinessCapabilityValue(capability);
        const lines = consolidateCosts(foundation, { legalEntity: asLegalEntityValue({}), capability: value, resourceGroupLabels: {}, subsectionLabels: {}, currency: "EUR", foundersLinked: false });
        const settings = createGlobalSettings();
        const calculated = calculatedLines({ foundation, revenuePage: asFinancialSustainabilityValue({ streams: [] }), lines, capability: value, settings, openingDate: "", drawings: false });
        expect(launchNeedOf(lines, { openingDate: "", capitalisationLimit: null }, settings, {}, calculated)).toBeUndefined();
    });

});


describe("Cost of each Offering, with an Offering sold (Questions 20, 15.2)", () => {

    it("draws a tile for each Offering with its full cost, and floats its card: what one sale costs as a sum in words, its own costs, its share of the running costs, the full cost (A5)", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        render(
            <FinancialFoundationEditor
                value={valueOf(5)}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                sustainability={valueOf(4)}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        openTile("Costs");
        // (A tile for each Offering (owner, 2026-11-22): its number and name and its full cost; its price and margin are its Revenue Stream's (A5).)
        const tiles = [...document.querySelectorAll<HTMLElement>(".financial-offering-costs button[aria-label^='Offering ']")];
        expect(tiles.map(tile => tile.getAttribute("aria-label")?.split(",")[0])).toEqual(["Offering 1: Homeware Collection", "Offering 2: Weaving Workshops", "Offering 3: Bespoke Commissions", "Offering 4: Trade Collection"]);
        expect(tiles[0].textContent).toMatch(/Full cost £/);
        expect(tiles[0].textContent).not.toMatch(/Price|Margin/);
        // (Pressed, its card floats with the figures of one sale.)
        fireEvent.click(tiles[0]);
        // (Its name carries the Offering's "i" since 2026-12-15, so the name is read from the card's text.)
        const body = await waitFor(() => {
            const shown = document.querySelector<HTMLElement>(".floating-card-body");
            expect(shown?.textContent).toContain("Homeware Collection");
            return shown!;
        });
        // (What one sale costs as a sum in words (Interface 9 s5; Design 2 s16, "Reading for everyone"): one step a line, no sign, one result; no price (A5).)
        const rows = [...body.querySelectorAll(".sum-steps-table tr")].map(row => [row.querySelector("th")?.textContent?.replace(/i$/, ""), row.querySelector("td")?.textContent]);
        expect(rows.map(row => row[0])).toEqual(["Its own costs", "Add its share of the running costs", "Full cost of one sale"]);
        const pounds = rows.map(row => Number((row[1] ?? "").replace(/[£,]/g, "")));
        expect(pounds[0] + pounds[1]).toBe(pounds[2]);
        expect(body.textContent).not.toMatch(/[+−]|Price|of the price/);
        expect(document.querySelector("[data-anchor=financial-offering-rate]")?.textContent).toMatch(/a delivery hour/);
    });

});

describe("Costs by group (Questions 20, s1)", () => {

    it("lists the running costs by the group where each was recorded, the largest first, and a group opens to its own costs, each a share of the whole", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        render(
            <FinancialFoundationEditor
                value={valueOf(5)}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                sustainability={valueOf(4)}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        openTile("Costs");
        const table = document.querySelector<HTMLElement>("[data-anchor=financial-running-groups]")!;
        const groups = () => [...table.querySelectorAll(".financial-cost-group > th")].map(cell => cell.textContent);
        const amounts = [...table.querySelectorAll(".financial-cost-group > td:first-of-type")].map(cell => Number((cell.textContent ?? "").replace(/[£,]/g, "")));
        expect(amounts).toEqual([...amounts].sort((a, b) => b - a));
        expect(table.querySelectorAll(".financial-cost-group-line")).toHaveLength(0);
        fireEvent.click(screen.getByRole("button", { name: "Maximise " + groups()[0] }));
        const lines = [...table.querySelectorAll(".financial-cost-group-line")];
        expect(lines.length).toBeGreaterThan(0);
        expect(lines[0].textContent).toMatch(/£[\d,.]+(\d+%|under 1%)$/);
        expect(table.textContent).toMatch(/Total£[\d,.]+100%$/);
    });

    it("names the three largest expenses besides the founders' pay, and each opens the card where it was recorded", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        const opened: (readonly string[] | undefined)[] = [];
        render(
            <FinancialFoundationEditor
                value={valueOf(5)}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                sustainability={valueOf(4)}
                currency="GBP"
                openingDate="2025-04-01"
                onOpenCapability={path => opened.push(path)}
                onOpenLegalEntity={path => opened.push(path)}
            />
        );
        openTile("Costs");
        const line = document.querySelector<HTMLElement>("[data-anchor=financial-largest-expenses]")!;
        expect(line.textContent).toMatch(/^Largest expenses/);
        const links = [...line.querySelectorAll<HTMLButtonElement>("button.business-engagement-link")];
        expect(links.length).toBeGreaterThan(0);
        expect(links.length).toBeLessThanOrEqual(3);
        expect(line.textContent).not.toMatch(/Salary:/);
        // (The card is looked for again and again for up to four seconds: run that out here, so no look is left
        // running once the file's page has closed.)
        vi.useFakeTimers();
        try {
            fireEvent.click(links[0]);
            expect(opened).toHaveLength(1);
            vi.advanceTimersByTime(10_000);
        } finally {
            vi.useRealTimers();
        }
    });

    it("says the cash to break even, the Total Funding Need, with the month the cash stops falling", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        render(
            <FinancialFoundationEditor
                value={valueOf(5)}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                sustainability={valueOf(4)}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        openTile("Funding");
        const tile = [...document.querySelectorAll<HTMLElement>(".financial-tile")].find(entry => entry.querySelector(".financial-tile-label")?.textContent?.startsWith("Total Funding Need"));
        expect(tile?.querySelector(".financial-tile-value")?.textContent).toMatch(/^£[\d,]+$/);
        expect(tile?.querySelector(".financial-tile-detail")?.textContent).toMatch(/^Until [A-Z][a-z]{2} \d{4}$/);
    });


    it("says what to do when the money recorded does not cover the cash to break even (owner, 2026-12-14 07:59 UTC+2)", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        render(
            <FinancialFoundationEditor
                value={{ ...(valueOf(5) as object), funding: [] }}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                sustainability={valueOf(4)}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        openTile("Funding");
        const tile = [...document.querySelectorAll<HTMLElement>(".financial-tile")].find(entry => entry.querySelector(".financial-tile-label")?.textContent?.startsWith("Total Funding Need"));
        expect(tile?.className).toContain("financial-tile-risk");
        expect(tile?.textContent).toMatch(/£[\d,]+ not covered yet/);
        const notes = [...document.querySelectorAll(".financial-section-body > .financial-inline-note")].map(note => note.textContent);
        expect(notes.length).toBeGreaterThan(0);
        expect(notes.length).toBeLessThanOrEqual(3);
        // (The shortfall is the tile's line; the note says what to do and does not say the figure again: Design 2 s16, "Reading for everyone", item 2.)
        expect(notes[0]).toMatch(/^(The funding you are seeking covers what is not covered yet|Ask for at least the amount not covered yet)/);
    });

});

describe("a price never under its full cost (owner, 2026-12-15 11:02 UTC+2; Questions 20 s12.5)", () => {

    it("raises a price left under its full cost by a cost to that cost, by itself (Lumen's Homeware typed at £100)", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        const typed = asFinancialSustainabilityValue(valueOf(4));
        const identity = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["1"].responses;
        const legalEntity = asLegalEntityValue(identity.find(response => response.sectionNumber === 3)?.value);
        const cheap = { ...typed, streams: typed.streams.map(stream => stream.id === "stream-lky54am1" ? { ...stream, price: "100" } : stream) };
        const written: unknown[] = [];
        render(
            <FinancialSustainabilityEditor
                value={cheap}
                onChange={(next) => written.push(next)}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                financialFoundation={valueOf(5)}
                legalEntity={legalEntity}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        const raised = asFinancialSustainabilityValue(written[written.length - 1]).streams.find(stream => stream.id === "stream-lky54am1");
        expect(Number(raised?.price)).toBeGreaterThan(100);
        // (A price at its full cost stands: the Trade Collection's £168.01, raised to it when the founders' hours became the hours their work takes (Questions 19
        // s4.19), is not written again.)
        expect(asFinancialSustainabilityValue(written[written.length - 1]).streams.find(stream => stream.id === "stream-xyojh0ww")?.price).toBe("168.01");
    });
});

describe("the Revenue Streams dialog carries the whole of the revenue (A3 and A4, approved 2026-12-15; Questions 20 s20)", () => {

    it("gives the revenue a month, break even, break even with a fair pay and each stream's share", async () => {
        const { default: lumen } = await import("../../../data/examples/lumen-and-loom-studio.json");
        const business = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["3"].responses;
        const valueOf = (section: number) => business.find(response => response.sectionNumber === section)?.value;
        const identity = (lumen as unknown as { systems: Record<string, { responses: { sectionNumber: number; value: unknown }[] }> }).systems["1"].responses;
        const legalEntity = asLegalEntityValue(identity.find(response => response.sectionNumber === 3)?.value);
        render(
            <FinancialSustainabilityEditor
                value={valueOf(4)}
                onChange={() => undefined}
                foundation={valueOf(1)}
                engagement={valueOf(2)}
                capability={valueOf(3)}
                financialFoundation={valueOf(5)}
                legalEntity={legalEntity}
                currency="GBP"
                openingDate="2025-04-01"
            />
        );
        openTile("Revenue Streams");
        const labels = [...document.querySelectorAll(".financial-tile-label")].map(label => label.textContent ?? "");
        expect(labels.some(label => label.startsWith("Revenue a month"))).toBe(true);
        expect(labels.some(label => label.startsWith("Break even with a fair pay"))).toBe(true);
        const rows = [...document.querySelectorAll("[data-anchor='financial-revenue-shares'] tbody tr")].map(row => row.textContent ?? "");
        expect(rows[rows.length - 1]).toMatch(/^Total£[\d,]+100%$/);
        expect(rows.length).toBeGreaterThan(2);
    });

});
