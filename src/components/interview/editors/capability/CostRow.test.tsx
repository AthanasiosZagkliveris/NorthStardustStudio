import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { offeringCard, openBox, openCard, openTile } from "../../../../test/interviewTestUtils";
import {
    asBusinessCapabilityValue,
    createBusinessPartner,
    createBusinessResourceSlot,
    frequencyIdsOf,
    normalCostOf,
    soleUnitOf,
    unitsOf
} from "../../../../framework/engine/answers/AnswerUtils";

/* G6: the cost row (Qty, Price, currency, Frequency, Unit), the frequencies and units of each group, useful life, warranty and the rate override. */

afterEach(cleanup);

type Value = ReturnType<typeof asBusinessCapabilityValue>;

function Harness({ initial, onValue }: { initial: unknown; onValue?: (value: Value) => void }) {
    const [value, setValue] = useState<unknown>(initial);
    return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue?.(next as Value); }} />;
}

const base = () => asBusinessCapabilityValue(undefined);
const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const card = (name: string, fields: Record<string, unknown> = {}) => ({ ...createBusinessResourceSlot(), name, status: "costs", ...fields });
const options = () => screen.getAllByRole("option").map(option => option.textContent);

describe("the frequencies and units of a group", () => {

    it("a group offers its own frequencies, Every two years only in Licences (owner, 2026-11-20 13:31 UTC+2); one it does not know offers the default seven", () => {
        expect(frequencyIdsOf("infrastructure", "premises-utilities")).toEqual(["monthly"]);
        expect(frequencyIdsOf("infrastructure", "devices-tools")).toEqual(["monthly", "per-unit"]);
        expect(frequencyIdsOf("offering", "devices-tools")).toEqual(["annually", "per-unit"]);
        expect(frequencyIdsOf("offering", "royalties")).toEqual(["one-time", "monthly", "annually", "percent-revenue"]);
        expect(frequencyIdsOf("infrastructure", "licences")).toEqual(["one-time", "annually", "biennially", "per-unit"]);
        expect(frequencyIdsOf("infrastructure", "unassigned")).toHaveLength(7);
        expect(frequencyIdsOf("infrastructure", "unassigned")).not.toContain("biennially");
    });

    it("a group has its units, \"unit\" always among them; one unit besides \"unit\" is text", () => {
        expect(unitsOf("infrastructure", "furniture-fittings")).toEqual(["item", "set", "unit"]);
        expect(unitsOf("infrastructure", "premises-utilities")).toEqual(["unit"]);
        expect(soleUnitOf("infrastructure", "company-vehicles")).toBe("vehicle");
        expect(soleUnitOf("offering", "delivery-team")).toBe("hour");
        expect(soleUnitOf("infrastructure", "furniture-fittings")).toBe("");
    });

    it("fills what the group fixes, once a price is typed: the one frequency, and a Per unit price\x27s unit; and keeps what is there", () => {
        expect(normalCostOf(cost("", ""), "infrastructure", "premises-utilities").frequency).toBe("");
        expect(normalCostOf(cost("40", ""), "infrastructure", "premises-utilities").frequency).toBe("monthly");
        expect(normalCostOf(cost("40", "per-unit"), "infrastructure", "company-vehicles").unit).toBe("vehicle");
        expect(normalCostOf(cost("40", "per-unit"), "infrastructure", "furniture-fittings").unit).toBe("unit");
        expect(normalCostOf(cost("40", "per-unit", "set"), "infrastructure", "furniture-fittings").unit).toBe("set");
        expect(normalCostOf(cost("40", "annually"), "infrastructure", "premises-utilities").frequency).toBe("annually");
        const read = asBusinessCapabilityValue({ formatVersion: 3, resources: { utilities: [{ id: "premises-utilities", slots: [{ id: "u", cost: { price: "40" } }] }] } });
        expect(read.resources.utilities[0].slots[0].cost.frequency).toBe("monthly");
        expect(asBusinessCapabilityValue(read)).toEqual(read);
    });

});

describe("the cost row of a card", () => {

    // (EVERY TWO YEARS (owner, 2026-11-20 13:31 UTC+2): "only for the specific two-year filings and licences, or whenever there is as an existing option".)
    it("keeps Every two years on a card that already holds it, in a group that offers it no longer", () => {
        const value = base();
        let saved: unknown = null;
        render(<Harness initial={{ ...value, offering: { ...value.offering, resources: [card("Loom", { category: "equipment", group: "devices-tools", cost: cost("5", "biennially") })] } }} onValue={(next) => { saved = next; }} />);
        openTile("Resources", undefined, undefined, offeringCard());
        openBox("Equipment");
        openBox("Devices & Tools");
        openCard("Loom");
        fireEvent.click(screen.getByLabelText(/Resource 1 (payment frequency|charged): /));
        expect(options()).toContain("Every two years");
        // (The saved answer is never moved to another frequency.)
        expect(JSON.stringify(saved ?? "")).not.toMatch(/"frequency":"(annually|per-unit)"/);
    });

    it("a group with several frequencies lists only its own", () => {
        const value = base();
        render(<Harness initial={{ ...value, offering: { ...value.offering, resources: [card("Loom", { category: "equipment", group: "devices-tools", cost: cost("5", "annually") })] } }} />);
        openTile("Resources", undefined, undefined, offeringCard());
        openBox("Equipment");
        openBox("Devices & Tools");
        openCard("Loom");
        fireEvent.click(screen.getByLabelText(/Resource 1 (payment frequency|charged): /));
        // (Per unit is one option for each unit of the group; the plain "Per unit" is not among them where the group has its own.)
        expect(options()).toEqual(["Annually", "Per item", "Per set", "Per hour"]);
    });

    it("a group with one frequency shows it as text; a One-time one is not shown at all", () => {
        const value = base();
        render(<Harness initial={{ ...value, resources: { utilities: [{ id: "premises-utilities", name: "", slots: [card("Power")] }] } }} />);
        openTile("Utilities");
        openCard("Power");
        expect(screen.queryByLabelText(/payment frequency| charged/)).toBeNull();
        expect([...document.querySelectorAll(".business-capability-static-value")].map(node => node.textContent)).toContain("Monthly");
        cleanup();
        render(<Harness initial={{ ...value, resources: { workspace: [{ id: "premises", name: "", slots: [card("Studio", { status: "buy" })] }] } }} />);
        openTile("Workspace");
        openCard("Studio");
        expect(screen.getByLabelText("Resource 1 price")).toBeTruthy();
        expect(screen.queryByLabelText(/payment frequency| charged/)).toBeNull();
        expect(screen.queryByText("One-time")).toBeNull();
    });

    it("Per unit shows the group\x27s units beside the Frequency, with no label; another frequency shows none", () => {
        const value = base();
        let latest: Value | undefined;
        render(<Harness
            initial={{ ...value, resources: { workstation: [{ id: "furniture-fittings", name: "", slots: [card("Desk", { cost: cost("90", "per-unit", "item") })] }] } }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Workstation");
        openCard("Desk");
        expect(screen.queryByLabelText(/Resource 1 unit: /)).toBeNull();
        fireEvent.click(screen.getByLabelText(/Resource 1 (payment frequency|charged): /));
        expect(options()).toContain("Per item");
        expect(options()).toContain("Per set");
        fireEvent.click(screen.getByRole("option", { name: "Per set" }));
        expect(latest!.resources.workstation[0].slots[0].cost).toMatchObject({ frequency: "per-unit", unit: "set" });
        expect(screen.getByLabelText(/Resource 1 (payment frequency|charged): /).getAttribute("aria-label")).toMatch(/Per set$/);
    });

    it("one unit besides \"unit\" is text", () => {
        const value = base();
        render(<Harness initial={{ ...value, resources: { vehicles: [{ id: "company-vehicles", name: "", slots: [card("Van", { cost: cost("9000", "per-unit", "vehicle") })] }] } }} />);
        openTile("Vehicles", "Company Vehicles");
        openCard("Van");
        expect(screen.queryByLabelText(/Resource 1 unit: /)).toBeNull();
        // (Its one choice is text: there is nothing to choose.)
        expect([...document.querySelectorAll(".business-capability-static-value")].map(node => node.textContent)).toContain("Per vehicle");
    });

    it("a quantity takes whole numbers, and decimals when the unit is an hour, a metre, a litre or kWh", () => {
        const value = base();
        let latest: Value | undefined;
        render(<Harness
            initial={{ ...value, resources: { vehicles: [{ id: "vehicle-running-costs", name: "", slots: [card("Diesel", { cost: cost("1.5", "per-unit", "litre"), quantity: "1" })] }] } }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Vehicles", "Vehicle Running Costs");
        openCard("Diesel");
        fireEvent.change(screen.getByLabelText("Resource 1 quantity"), { target: { value: "2.5" } });
        expect(latest!.resources.vehicles[0].slots[0].quantity).toBe("2.5");
        fireEvent.click(screen.getByLabelText(/Resource 1 (payment frequency|charged): /));
        fireEvent.click(screen.getByRole("option", { name: "Per km" }));
        fireEvent.change(screen.getByLabelText("Resource 1 quantity"), { target: { value: "3.5" } });
        expect(latest!.resources.vehicles[0].slots[0].quantity).toBe("35");
    });

});

describe("the lower rows", () => {

    it("Useful life is not asked on the card of an asset bought", () => {
        const value = base();
        let latest: Value | undefined;
        render(<Harness
            initial={{ ...value, resources: { equipment: [{ id: "devices-tools", name: "", slots: [card("Laptop", { cost: cost("1500", "per-unit", "item") })] }] } }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Equipment");
        openCard("Laptop");
        // (Not asked on the card: Global Settings > Useful Life holds each asset's years, under its group.)
        expect(screen.queryByLabelText("Resource 1 useful life in years")).toBeNull();
        expect(latest).toBeUndefined();
    });

    it("a Warranty is a tick on equipment, with its date in a Calendar beside it once ticked", () => {
        const value = base();
        let latest: Value | undefined;
        render(<Harness
            initial={{ ...value, resources: { equipment: [{ id: "devices-tools", name: "", slots: [card("Laptop")] }] } }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Equipment");
        openCard("Laptop");
        expect(screen.queryByLabelText("Resource 1 warranty until")).toBeNull();
        fireEvent.click(screen.getByRole("checkbox", { name: "Resource 1 warranty" }));
        expect(latest!.resources.equipment[0].slots[0].warranty).toBe(true);
        const until = screen.getByLabelText("Resource 1 warranty until");
        fireEvent.change(until, { target: { value: "12/12/2030" } });
        fireEvent.blur(until);
        expect(latest!.resources.equipment[0].slots[0].warrantyUntil).toBe("2030-12-12");
        fireEvent.click(screen.getByRole("checkbox", { name: "Resource 1 warranty" }));
        expect(latest!.resources.equipment[0].slots[0]).toMatchObject({ warranty: false, warrantyUntil: "" });
    });

    it("a Percentage price is a rate: its label says %, no cell holds a unit, and no second rate is asked (owner, 2027-01-01)", () => {
        const value = base();
        let latest: Value | undefined;
        render(<Harness
            initial={{ ...value, offering: { ...value.offering, resources: [card("Author royalty", { category: "documents", group: "royalties", costOption: "royalty-on-sales", cost: cost("8", "percent-revenue") })] } }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Resources", undefined, undefined, offeringCard());
        openBox("Documents & Rights");
        openBox("Royalties");
        openCard("Author royalty");
        expect(screen.getByText("Rate (%)")).toBeTruthy();
        expect(screen.queryByText(/^Price/)).toBeNull();
        expect(screen.queryByLabelText("Rate override")).toBeNull();
        fireEvent.change(screen.getByLabelText("Resource 1 rate in percent"), { target: { value: "12.5" } });
        expect(latest!.offering.resources[0].cost.price).toBe("12.5");
        cleanup();
        render(<Harness initial={{ ...value, offering: { ...value.offering, providers: [{ ...createBusinessPartner("Shop", "partners"), group: "revenue-partners", costOption: "affiliate-commission", cost: cost("10", "percent-revenue") }], professionals: [] } }} />);
        openTile("Partners & Suppliers", "Partners", "Shop");
        expect(screen.getByText("Rate (%)")).toBeTruthy();
        expect(screen.queryByLabelText("Rate override")).toBeNull();
        document.querySelectorAll("input").forEach(input => expect(input.getAttribute("placeholder") ?? "").not.toMatch(/[%£$€]/));
    });

});
