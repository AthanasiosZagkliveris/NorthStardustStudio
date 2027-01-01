import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile, openCard } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue, createBusinessPartner, createBusinessResourceSlot, costOptionsOf, optionFrequenciesOf, frequencyIdsOf, unitsOf, BUSINESS_EXTRAS } from "../../../../framework/engine/answers/AnswerUtils";
import { BUSINESS_PARTNER_GROUPS } from "../../../../framework/engine/capability/partnerGroups";

/* THE WHOLE SWEEP (owner, 2027-01-01: "Did you check all the supplier and partner cards, every single different group, field and option for both infrastructure
   and offering?"): every Supplier & Partner group of both places, each cost option (and none), each driver it allows and each unit of a Per unit price, every extra
   typed and a landlord or lessor renting a space, a workshop and a vehicle, so every field a card can show is drawn; no unit stands outside its label (Design 2
   s8, "A figure's unit in its label"). */

afterEach(cleanup);

const unit = /[%£$€]|\bunits?\b/;
const allExtras = Object.fromEntries(Object.keys(BUSINESS_EXTRAS).map(key => [key, "5"]));

function cardReport(): { lines: string[]; faults: string[] } {
    const lines: string[] = [];
    const faults: string[] = [];
    const card = [...document.querySelectorAll(".floating-card-host")].pop() ?? document.body;
    for (const cell of card.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=file]), select")) {
        const label = cell.getAttribute("aria-label") ?? "";
        const placeholder = cell.getAttribute("placeholder") ?? "";
        const after = (cell.nextElementSibling?.textContent ?? "").trim();
        lines.push(label + (placeholder ? " [ph " + placeholder + "]" : "") + (after ? " [after " + after + "]" : ""));
        if (unit.test(placeholder)) faults.push(label + ": \"" + placeholder + "\" inside the cell");
        if (cell.tagName === "INPUT" && unit.test(after) && !/\(%\)|\(£\)/.test(after)) faults.push(label + ": \"" + after + "\" after the cell");
    }
    for (const word of card.querySelectorAll(".business-capability-deposit-currency")) {
        if (unit.test(word.textContent ?? "")) faults.push("\"" + (word.textContent ?? "").trim() + "\" after a cell");
    }
    for (const label of card.querySelectorAll(".field-label, label")) {
        const text = (label.textContent ?? "").replace(/\s+/g, " ").trim();
        lines.push("L " + text);
        if (/(GBP|EUR|USD)\b/.test(text)) faults.push("code in label: " + text);
    }
    for (const row of card.querySelectorAll(".business-capability-cost-row")) {
        const charged = (row.querySelector(".business-capability-cost-frequency")?.textContent ?? "").replace(/\s+/g, " ");
        const price = (row.querySelector(".field-label")?.textContent ?? "").replace(/\s+/g, " ").trim();
        if (/%/.test(charged) && /Price/.test(price)) faults.push("\"" + price + "\" charged as a rate");
        if (/Rate/.test(price) && !/%/.test(charged) && charged.trim() !== "") faults.push("\"" + price + "\" but charged " + charged);
    }
    return { lines, faults };
}

describe("every Supplier & Partner card, every group, option and driver: a figure's unit in its label (owner, 2027-01-01)", () => {
    it("sweeps", () => {
        const faults: string[] = [];
        let cards = 0;
        for (const place of ["infrastructure", "offering"] as const) {
            for (const kind of ["partners", "suppliers"] as const) {
                for (const group of BUSINESS_PARTNER_GROUPS[place][kind]) {
                    const options = ["", ...costOptionsOf(place, group.id).map(option => option.id)];
                    for (const option of options) {
                        const freqs = optionFrequenciesOf(place, group.id, option) ?? frequencyIdsOf(place, group.id);
                        for (const frequency of freqs) {
                            const units = frequency === "per-unit" ? unitsOf(place, group.id) : [""];
                            for (const u of units) {
                                const partner = { ...createBusinessPartner("Acme", kind), id: "p1", name: "Acme", group: group.id, costOption: option, cost: { price: "7", frequency, frequencyOther: "", unit: u, currency: "" }, extras: allExtras };
                                const list = kind === "partners" ? "professionals" : "providers";
                                const base = asBusinessCapabilityValue(undefined);
                                // (A landlord or lessor is connected to a rented space, workshop and vehicle, so every extra it can show is on it.)
                                const rents = (slotGroup: string, category: string) => ({ ...createBusinessResourceSlot(), id: "r-" + slotGroup, name: "Rented " + slotGroup, status: "rent", providerId: "p1", group: slotGroup, category, offeringIds: ["*"], startDate: "2027-02-01" });
                                const lessor = group.id === "property-vehicles-facilities" || group.id === "landlords-leasing-warehouses";
                                const value = place === "offering"
                                    ? { ...base, offering: { ...base.offering, [list]: [partner], ...(lessor ? { resources: [rents("workshop-storage", "workspace"), rents("delivery-vehicles", "vehicles")] } : {}) } }
                                    : { ...base, [list]: [partner], ...(lessor ? { resources: { workspace: [{ id: "premises", name: "", slots: [{ ...createBusinessResourceSlot(), name: "Studio", status: "rent", providerId: "p1" }] }], vehicles: [{ id: "company-vehicles", name: "", slots: [{ ...createBusinessResourceSlot(), name: "Van", status: "rent", providerId: "p1" }] }] } } : {}) };
                                render(<BusinessCapabilityEditor value={value} onChange={() => undefined} organisationCurrency="GBP" legalEntity={{ organisation: { country: "GB" } }} />);
                                try {
                                    if (place === "offering") openTile("Partners & Suppliers", kind === "partners" ? "Partners" : "Suppliers", "Acme");
                                    else { openTile(kind === "partners" ? "Partners" : "Suppliers"); openCard("Acme"); }
                                    const report = cardReport();
                                    const key = [place, kind, group.id, option || "-", frequency, u || "-"].join(" | ");
                                    report.faults.forEach(fault => faults.push(key + ": " + fault));
                                    cards++;
                                } catch (error) {
                                    faults.push([place, kind, group.id, option, frequency, u].join(" | ") + ": could not open (" + String(error).slice(0, 120) + ")");
                                }
                                cleanup();
                            }
                        }
                    }
                }
            }
        }
        expect(cards).toBeGreaterThan(60);
        expect(faults).toEqual([]);
    }, 600000);
});
