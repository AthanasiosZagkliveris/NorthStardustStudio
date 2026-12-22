import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render as renderBase, screen } from "@testing-library/react";
import { openFolds } from "../../../test/openFolds.ts";

/** The page as it opens, its structural sections opened (every fold arrow starts closed: see openFolds). */
function render(ui: Parameters<typeof renderBase>[0], options?: Parameters<typeof renderBase>[1]) {
    const result = renderBase(ui, options);
    openFolds(result.container);
    return result;
}

import FinancialFoundationEditor from "./FinancialFoundationEditor";
import FinancialSustainabilityEditor from "./FinancialSustainabilityEditor";
import FinancialPlanSettings from "./FinancialPlanSettings";
import { asLegalEntityValue } from "../../../framework/engine/answers/AnswerUtils";
import { openTile, typeInto } from "../../../test/interviewTestUtils";

/** A revenue stream's card, opened from its tile in the Revenue Streams dialog (owner, 2026-11-18 10:38: the streams are tiles). */
function openStream(number: number) {
    const tiles = [...document.querySelectorAll<HTMLElement>(".section-tile-overlay [aria-label='Revenue Streams'] button.card-tile")];
    fireEvent.click(tiles[number - 1]);
}
/** The words of the stream tiles. */
const streamTiles = () => [...document.querySelectorAll<HTMLElement>(".section-tile-overlay [aria-label='Revenue Streams'] button.card-tile")].map(tile => tile.textContent ?? "");
import { asFinancialFoundationValue, asFinancialSustainabilityValue, createFundingSource } from "../../../framework/engine/financial/FinancialModel";

function Harness({ initial }: { initial: unknown }) {
    const [value, setValue] = useState<unknown>(initial);
    return <FinancialFoundationEditor value={value} onChange={setValue} />;
}


afterEach(cleanup);

describe("FinancialFoundationEditor folding", () => {

    it("draws each funding source as a tile whose card opens from it (owner, 2026-11-18 12:41: \"make the Funding Sources into tiles\")", () => {

        const initial = {
            ...asFinancialFoundationValue(undefined),
            // (Internal is removed, 2026-11-20: a source saved under it is read under Other, its figures kept; Questions 20, section 14.)
            funding: [{ ...createFundingSource("other"), category: "internal" as unknown as "other", name: "Savings" }, { ...createFundingSource("other"), name: "Reinvested" }]
        };

        render(<Harness initial={initial} />);
        openTile("Funding");

        const tiles = [...document.querySelectorAll<HTMLElement>(".section-tile-overlay [aria-label='Other funding sources'] button.card-tile")];
        expect(tiles.map(tile => tile.textContent ?? "").map(text => text.includes("Savings") || text.includes("Reinvested"))).toEqual([true, true]);
        fireEvent.click(tiles[0]);
        expect(screen.getByLabelText("Savings amount")).toBeTruthy();
        expect(document.querySelector("[aria-label='Internal funding sources']")).toBeNull();

    });

});

describe("FinancialSustainabilityEditor folding", () => {

    // One Offering per stream, no add button on this page: streams
    // are derived from the Foundation page's Offerings, so folding
    // is only meaningful as "do they start closed", not "does
    // adding one open it".
    const foundation = {
        segments: [{
            offerings: [
                { id: "offering-1", name: "Offering One" },
                { id: "offering-2", name: "Offering Two" }
            ]
        }]
    };

    it("draws each revenue stream as a tile whose card opens from it", () => {

        render(
            <FinancialSustainabilityEditor
                value={asFinancialSustainabilityValue(undefined)}
                foundation={foundation}
                onChange={() => {}}
            />
        );
        openTile("Revenue Streams");

        expect(streamTiles().length).toBe(2);
        openStream(1);
        expect(screen.getByLabelText(/Revenue Stream 1 price/)).toBeTruthy();

    });

    it("shows the frequency's label on a stream's tile, not its raw id", () => {

        const value = asFinancialSustainabilityValue({
            streams: [
                { offeringId: "offering-1", price: "1200", unit: "Client", frequency: "monthly" }
            ]
        });

        render(
            <FinancialSustainabilityEditor
                value={value}
                foundation={foundation}
                onChange={() => {}}
            />
        );
        openTile("Revenue Streams");

        expect(streamTiles()[0]).toMatch(/1\D?200 \/ Client/);
        expect(streamTiles()[0]).toContain("Monthly");
        expect(streamTiles()[0]).not.toMatch(/monthly/);

    });

    it("says the three pricing lines beside the price, always: the full cost, the market and what an hour earns (Questions 20 s1)", () => {
        const value = asFinancialSustainabilityValue({ streams: [{ offeringId: "offering-1", price: "1200", unit: "Client", frequency: "monthly" }] });
        render(<FinancialSustainabilityEditor value={value} foundation={foundation} currency="GBP" onChange={() => {}} />);
        openTile("Revenue Streams");
        openStream(1);
        const price = [...document.querySelectorAll<HTMLElement>(".financial-tile")].find(tile => tile.querySelector(".financial-tile-label")?.textContent?.startsWith("Price"));
        const lines = [...(price?.querySelectorAll(".financial-tile-detail") ?? [])].map(line => line.textContent);
        expect(lines).toHaveLength(3);
        expect(lines[0]).toMatch(/full cost/i);
        expect(lines[1]).toMatch(/^Market/);
        expect(lines[2]).toMatch(/hour/);
        // (The suggested price beside it, never under the full cost (Questions 20 s12).)
        const suggested = [...document.querySelectorAll<HTMLElement>(".financial-tile")].find(tile => tile.querySelector(".financial-tile-label")?.textContent?.startsWith("Suggested price"));
        expect(suggested?.querySelector(".financial-tile-value")?.textContent).toMatch(/£/);
    });

    it("keeps a low-income Segment's suggested price out of the market's upper third (Questions 20 s12.4)", () => {
        const competitor = { name: "Rival", type: "direct", questions: { k1: ["Product"], k15: ["60", "150"], "k8-rating": ["quality-and-results:2"] } };
        const segmentWith = (income: string) => ({ segments: [{ questions: { income: [income] }, competitors: [competitor], offerings: [{ id: "offering-1", name: "Offering One", category: "Product", questions: { o4: ["quality-and-results"] } }] }] });
        const value = asFinancialSustainabilityValue({ streams: [{ offeringId: "offering-1", price: "100", unit: "Product", frequency: "per-unit" }] });
        const suggested = () => [...document.querySelectorAll<HTMLElement>(".financial-tile")].find(tile => tile.querySelector(".financial-tile-label")?.textContent?.startsWith("Suggested price"))?.querySelector(".financial-tile-detail")?.textContent;
        render(<FinancialSustainabilityEditor value={value} foundation={segmentWith("5")} currency="GBP" onChange={() => {}} />);
        openTile("Revenue Streams");
        openStream(1);
        expect(suggested()).toBe("Upper part of the market");
        cleanup();
        render(<FinancialSustainabilityEditor value={value} foundation={segmentWith("1")} currency="GBP" onChange={() => {}} />);
        openTile("Revenue Streams");
        openStream(1);
        expect(suggested()).toBe("Middle of the market");
    });

    it("formats a stream tile's price as money and drops an empty unit", () => {

        const value = asFinancialSustainabilityValue({
            streams: [
                { offeringId: "offering-1", price: "1200", unit: "Client", frequency: "monthly" },
                { offeringId: "offering-2", price: "80", unit: "", frequency: "monthly" }
            ]
        });

        render(
            <FinancialSustainabilityEditor
                value={value}
                foundation={foundation}
                currency="GBP"
                onChange={() => {}}
            />
        );
        openTile("Revenue Streams");

        expect(streamTiles()[0]).toContain("£1,200 / Client");
        expect(streamTiles()[1]).toContain("£80");
        expect(streamTiles()[1]).not.toContain("/");

    });

});

/** Types into a box one keystroke at a time. */

describe("FinancialFoundationEditor number limits", () => {

    it("refuses an interest rate over 100%, a minus sign and more than 600 payments", () => {

        const initial = {
            ...asFinancialFoundationValue(undefined),
            funding: [{ ...createFundingSource("external"), type: "bank-loan" }]
        };

        render(<Harness initial={initial} />);
        openTile("Funding");

        // (The source's card floats from its tile: owner, 2026-11-18 12:41.)
        fireEvent.click(document.querySelector<HTMLElement>(".section-tile-overlay [aria-label='External funding sources'] button.card-tile")!);

        const rate = screen.getByLabelText("Bank Loan interest rate") as HTMLInputElement;
        typeInto(rate, "150");
        expect(rate.value).toBe("15");

        const amount = screen.getByLabelText("Bank Loan amount") as HTMLInputElement;
        typeInto(amount, "-5");
        expect(amount.value).toBe("");

        const payments = screen.getByLabelText("Bank Loan number of payments") as HTMLInputElement;
        typeInto(payments, "6001");
        expect(payments.value).toBe("600");

    });

});

describe("FinancialSustainabilityEditor number limits", () => {

    it("refuses an Upfront share over 100% and letters in a price", () => {

        function StreamHarness() {
            const [value, setValue] = useState<unknown>(asFinancialSustainabilityValue({
                streams: [{ offeringId: "offering-1", paymentTiming: "split" }]
            }));
            return (
                <FinancialSustainabilityEditor
                    value={value}
                    foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
                    onChange={setValue}
                />
            );
        }

        render(<StreamHarness />);
        openTile("Revenue Streams");

        openStream(1);

        const upfront = screen.getByLabelText(/percent paid at start$/) as HTMLInputElement;
        typeInto(upfront, "101");
        expect(upfront.value).toBe("10");

        const price = screen.getByLabelText(/ price$/) as HTMLInputElement;
        typeInto(price, "30x");
        expect(price.value).toBe("30");

    });

});

describe("FinancialSustainabilityEditor price options (Questions 20 s29)", () => {

    it("turns one price into two options, the price their average by share, and back to one price when the second goes", () => {

        let latest: unknown;
        function StreamHarness() {
            const [value, setValue] = useState<unknown>(asFinancialSustainabilityValue({
                streams: [{ offeringId: "offering-1", price: "8" }]
            }));
            latest = value;
            return (
                <FinancialSustainabilityEditor
                    value={value}
                    foundation={{ segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] }}
                    onChange={setValue}
                />
            );
        }

        render(<StreamHarness />);
        openTile("Revenue Streams");
        openStream(1);

        fireEvent.click(screen.getByText("+ Add Price Option"));
        typeInto(screen.getByLabelText(/price option 1 title$/), "Starter");
        typeInto(screen.getByLabelText(/price option 2 title$/), "Pro");
        typeInto(screen.getByLabelText(/price option 2 price/), "14");
        typeInto(screen.getByLabelText(/price option 1 share of the sales percent$/), "70");
        typeInto(screen.getByLabelText(/price option 2 share of the sales percent$/), "30");

        const stream = asFinancialSustainabilityValue(latest).streams[0];
        expect(stream.options?.map(option => [option.name, option.price, option.share])).toEqual([["Starter", "8", "70"], ["Pro", "14", "30"]]);
        expect(stream.price).toBe("9.8");
        expect((screen.getAllByLabelText(/Revenue Stream 1 price/)[0] as HTMLInputElement).readOnly).toBe(true);

        fireEvent.click(screen.getByLabelText(/Remove .*price option 2/));
        const single = asFinancialSustainabilityValue(latest).streams[0];
        expect(single.options).toBeUndefined();
        expect(single.price).toBe("8");

    });

});

describe("the plan's income tax setting (Global Settings)", () => {

    it("asks for a basis, with none chosen at first, and a rate from 0 to 100 with two decimals", () => {

        let saved: unknown;
        function TaxHarness() {
            const [value, setValue] = useState<unknown>(asFinancialFoundationValue(undefined));
            return (
                <FinancialPlanSettings
                    value={asFinancialFoundationValue(value)}
                    legalEntity={asLegalEntityValue(undefined)}
                    planStart={{ month: "10", year: "2026" }}
                    onChange={(next) => { saved = next; setValue(next); }}
                />
            );
        }

        render(<TaxHarness />);

        expect(screen.getByRole("button", { name: "Income Tax: what this means" })).toBeTruthy();
        expect(screen.queryByLabelText("Tax rate (%)")).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: "Income tax: Select" }));
        expect(screen.getAllByRole("option").map(option => option.textContent))
            .toEqual(["No tax at business level", "Rate on profit"]);
        fireEvent.click(screen.getByRole("option", { name: "Rate on profit" }));
        expect(asFinancialFoundationValue(saved).incomeTax).toBe("rate");

        const rate = screen.getByLabelText("Tax rate (%)") as HTMLInputElement;
        // The keystroke that would take it past 100 is refused.
        typeInto(rate, "120");
        expect(rate.value).toBe("12");
        // More decimals than 2 are rounded (owner, 2026-12-08: 39.258 turns into 39.26).
        typeInto(rate, "21.125");
        expect(rate.value).toBe("21.13");
        expect(asFinancialFoundationValue(saved).incomeTaxRate).toBe("21.13");

    });

});

describe("a revenue stream's Begins & Payment and Orders & Delivery", () => {

    // A courier at 6 a delivery: a cost per order, so the stream asks about orders.
    const capability = {
        offering: { professionals: [], providers: [{ id: "courier", name: "Courier", offeringId: "offering-1", startDate: "2026-10-01",
            cost: { price: "6", frequency: "per-order", frequencyOther: "", currency: "" } }], resources: [], activities: [] }
    };
    const foundation = { segments: [{ offerings: [{ id: "offering-1", name: "Offering One" }] }] };

    function band(paymentTiming: string, withOrders = true) {
        render(
            <FinancialSustainabilityEditor
                value={asFinancialSustainabilityValue({ streams: [{ offeringId: "offering-1", paymentTiming }] })}
                foundation={foundation}
                capability={withOrders ? capability : undefined}
                onChange={() => {}}
            />
        );
        // (The stream cards are in the Revenue Streams tile's dialog.)
        openTile("Revenue Streams");
        openStream(1);
        return document.querySelector(".financial-stream-floating")!;
    }
    /** The titles of the floating card's boxes, in order (owner, 2026-11-18 10:38: its groups as Customer Engagement's boxes of bands). */
    const boxTitles = (card: Element) => [...card.querySelectorAll(".business-segment-box > .legal-entity-org-section:first-child [role='heading']")].map(head => head.textContent ?? "");

    it("stand as boxes of the shared bands, Begins & Payment then Orders & Delivery", () => {
        const heads = boxTitles(band(""));
        expect(heads[0].startsWith("Price")).toBe(true);
        expect(heads.findIndex(head => head.startsWith("Begins & Payment"))).toBeGreaterThan(0);
        expect(heads.findIndex(head => head.startsWith("Begins & Payment"))).toBeLessThan(heads.findIndex(head => head.startsWith("Orders & Delivery")));
        // The group says why it is asked; its fields what they ask.
        for (const name of ["Orders & Delivery", "Items per Order", "Delivery Charge"]) {
            expect(screen.queryAllByRole("button", { name: new RegExp("^" + name.replace(/[()£]/g, ".") + ".*: what this means$") }).length).toBeGreaterThan(0);
        }
    });

    it("ask about orders only where the Offering has a cost per order", () => {
        expect(boxTitles(band("split")).some(head => head.startsWith("Orders & Delivery"))).toBe(true);
        cleanup();
        expect(boxTitles(band("", false)).some(head => head.startsWith("Orders & Delivery"))).toBe(false);
    });

});

describe("FinancialSustainabilityEditor starts from Page 1 (phase 5f, 2026-11-09)", () => {

    const foundation = {
        segments: [{
            id: "s",
            name: "Firms",
            offerings: [
                { id: "offering-1", name: "Build", category: "Service", questions: { o34: ["work"], o25: ["project"], o28: ["once"], o30: ["deposit"] } },
                { id: "offering-2", name: "Care", category: "Digital product", questions: { o31: ["software"], o25: ["access"], o28: ["subscription"], o28f: ["year"], o30: ["before"] } }
            ]
        }]
    };

    it("starts Charged from one sale and how often (O25, O28f), and shows the Payment Timing as the record of When do they pay? (O30)", () => {
        render(<FinancialSustainabilityEditor value={asFinancialSustainabilityValue(undefined)} foundation={foundation} onChange={() => {}} />);
        openTile("Revenue Streams");
        openStream(1);
        // (A one-off term leaves its one charge: a record, read only (owner, 2026-11-22 20:35 UTC+2; Questions 20, 15.7).)
        expect(screen.getByRole("textbox", { name: "Revenue Stream 1 charged: Per project" }).getAttribute("aria-readonly")).toBe("true");
        // (WHEN THEY PAY HAS ONE OWNER, the Offering's O30: one option, a record, read only; owner, 2026-11-16.)
        const timing = (stream: number, words: string) => screen.getByRole("textbox", { name: "Revenue Stream " + stream + " payment timing: " + words });
        expect(timing(1, "Split").getAttribute("aria-readonly")).toBe("true");
        openStream(2);
        expect(screen.getByRole("button", { name: "Revenue Stream 2 charged: Annually" })).toBeTruthy();
        expect(timing(2, "Upfront").getAttribute("aria-readonly")).toBe("true");
    });

    it("keeps the page's own stream over the starts, and saves the starts with the first thing written", () => {
        let saved: unknown;
        const value = asFinancialSustainabilityValue({ streams: [{ id: "stream-offering-1", offeringId: "offering-1", frequency: "per-sale", paymentTiming: "" }] });
        render(<FinancialSustainabilityEditor value={value} foundation={foundation} onChange={(next) => { saved = next; }} />);
        openTile("Revenue Streams");
        openStream(1);
        // (A charge saved outside the Offering's terms counts as the terms' own: a project is charged per project (Questions 20, 15.7).)
        expect(screen.getByRole("textbox", { name: "Revenue Stream 1 charged: Per project" }).getAttribute("aria-readonly")).toBe("true");
        // (The page's own timing gives way to O30's record: the Offering is paid by a deposit, so Split.)
        expect(screen.getByRole("textbox", { name: "Revenue Stream 1 payment timing: Split" }).getAttribute("aria-readonly")).toBe("true");
        openStream(2);
        fireEvent.change(screen.getByLabelText("Revenue Stream 2 price"), { target: { value: "90" } });
        expect(asFinancialSustainabilityValue(saved).streams.find(stream => stream.offeringId === "offering-2")).toMatchObject({ frequency: "annually", paymentTiming: "upfront", price: "90" });
    });

});

/* FINANCIALS' ONE CHAPTER, FINANCIAL FOUNDATION (PageGroups.ts, oneChapter; Questions 20, sections 11 and 14): Revenue & Pricing draws Revenue Streams, Costs, Funding & Position its
   Costs and Funding; each editor alone (outside the page) titles its frame "Financial Foundation" too. */
describe("Financials' chapters", () => {

    it("draws Revenue & Pricing as Financial Foundation, writing nothing until a field is changed", () => {
        let wrote = false;
        render(<FinancialSustainabilityEditor value={asFinancialSustainabilityValue(undefined)} onChange={() => { wrote = true; }} />);
        expect(screen.getByText("Financial Foundation")).toBeTruthy();
        const tiles = screen.getAllByRole("button").map(button => (button.textContent ?? "").replace(/\s+/g, " "));
        // (Break-Even & Sustainability is a record, in the Workbook's Financial Plan since the round of 2026-11-20 18:35 UTC+2: Questions 20, section 14.)
        for (const title of ["Revenue Streams"]) {
            expect(tiles.some(text => text.startsWith(title))).toBe(true);
        }
        // (One card: the Revenue Summary and the Delivery Check in the Revenue Streams dialog; owner, 2026-11-18 10:38. Break-Even Point and Time one tile,
        // Sustainability and the Stress Test one tile: owner, 2026-11-18 16:55, "Do all 8".)
        for (const title of ["Revenue Summary", "Break-Even & Sustainability", "Break-Even Point", "Break-Even Time", "Stress Test", "Cash Flow"]) {
            expect(tiles.some(text => text.startsWith(title))).toBe(false);
        }
        expect(wrote).toBe(false);
    });

    it("draws Costs, Funding & Position as Financial Foundation alone", () => {
        render(<FinancialFoundationEditor value={asFinancialFoundationValue(undefined)} onChange={() => {}} />);
        expect(screen.getByText("Financial Foundation")).toBeTruthy();
        const tiles = screen.getAllByRole("button").map(button => (button.textContent ?? "").replace(/\s+/g, " "));
        // (Capital & Funding and Financial Position, one tile, Funding, since 2026-11-20: Questions 20, section 13, step 3.)
        for (const title of ["Costs", "Funding"]) {
            expect(tiles.some(text => text.startsWith(title))).toBe(true);
        }
        for (const title of ["Financial Position", "Capital & Funding", "Break-Even", "Sustainability", "Revenue Streams"]) {
            expect(tiles.some(text => text.startsWith(title))).toBe(false);
        }
    });

});

/* THE REVENUE CARD, 2026-11-20 (owner, 12:49 UTC+2: "proceed to changes"; Questions 20, sections 8 and 12.2): the competitors' range under the price, Volume from
   Each Month folded under Sales Volume, and the one click that charges a stream as its customers buy. */
describe("a revenue stream's card, 2026-11-20", () => {

    const foundation = {
        segments: [{
            offerings: [{ id: "offering-1", name: "Offering One" }],
            competitors: [{ id: "c1", name: "Rival", type: "direct", questions: { k15: ["40", "90"] } }]
        }]
    };

    function card(stream: Record<string, unknown>, engagement?: unknown, onChange: (next: unknown) => void = () => {}) {
        render(
            <FinancialSustainabilityEditor
                value={asFinancialSustainabilityValue({ streams: [{ offeringId: "offering-1", ...stream }] })}
                foundation={foundation}
                engagement={engagement}
                onChange={onChange}
            />
        );
        openTile("Revenue Streams");
        openStream(1);
        return document.querySelector(".financial-stream-floating")!;
    }

    it("says what the competitors charge under the price, writing nothing into it", () => {
        const shown = card({ price: "" });
        expect(shown.textContent).toContain("Your competitors charge about");
        expect(shown.textContent).toMatch(/40.*to.*90/);
    });

    it("says the competitors' prices once: with a price, as the Economics' Market line, not under the price", () => {
        const shown = card({ price: "60", frequency: "per-sale", unit: "Product" });
        expect(shown.textContent).not.toContain("competitors charge about");
        expect(shown.textContent).toMatch(/Market \D*40 to \D*90/);
        expect(shown.textContent).not.toMatch(/Expects \d/);
    });

    it("folds Volume from Each Month, open while it holds no month, with its count", () => {
        const empty = card({ development: "detailed", detailed: [] });
        expect(empty.querySelector(".financial-schedule")).not.toBeNull();
        cleanup();
        const listed = card({ development: "detailed", detailed: [{ id: "d1", month: "", volume: "4" }] });
        expect(listed.querySelector(".financial-schedule")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: /Maximise Volume from Each Month/ }));
        expect(document.querySelector(".financial-stream-floating .financial-schedule")).not.toBeNull();
    });

    it("charges a stream as its customers buy, in one click", () => {
        let saved: unknown = null;
        const engagement = { demand: { "offering-1": { recurring: true, sources: [{ id: "s1", kind: "visitors", volume: "100", rate: "10" }] } } };
        card({ frequency: "per-sale" }, engagement, next => { saved = next; });
        const fix = screen.getByRole("button", { name: "Charge it monthly" });
        fireEvent.click(fix);
        expect(JSON.stringify(saved)).toContain("\"frequency\":\"monthly\"");
    });

});
