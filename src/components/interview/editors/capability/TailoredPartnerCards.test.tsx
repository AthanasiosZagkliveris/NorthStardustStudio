import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile } from "../../../../test/interviewTestUtils";
import {
    asBusinessCapabilityValue,
    createBusinessPartner,
    extraLabelOf,
    groupsInOfferingOrder,
    paidAsCustomDays,
    paidDays,
    paidTermsFor,
    partnerExtraFieldKeys,
    partnerGroupChange,
    BUSINESS_PARTNER_GROUPS
} from "../../../../framework/engine/answers/AnswerUtils";

/*
 * THE SUPPLIER & PARTNER CARDS TAILORED TO THE EARLIER ANSWERS (owner's go 2027-01-02 17:40 UTC+2, changes 1 to 9; Questions 2 s3.1): Paid by country with a Custom
 * number of days, a contractor asked by how they charge, a landlord by what it rents, a producer in three ticks, the Group list in the Offerings' order.
 */

afterEach(cleanup);

type Value = ReturnType<typeof asBusinessCapabilityValue>;

function Harness({ initial, onValue, country = "GB", foundation }: { initial: unknown; onValue?: (value: Value) => void; country?: string; foundation?: unknown }) {
    const [value, setValue] = useState<unknown>(initial);
    return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue?.(next as Value); }} organisationCurrency="GBP"
        legalEntity={{ organisation: { country } }} {...(foundation ? { foundation } : {})} />;
}

const base = () => asBusinessCapabilityValue(undefined);
const cost = (price: string, frequency: string, unit = "") => ({ price, frequency, frequencyOther: "", unit, currency: "" });
const supplier = (name: string, group: string, fields: Record<string, unknown> = {}) =>
    ({ ...createBusinessPartner(name, "suppliers"), id: "p1", name, group, startDate: "2027-01-01", cost: cost("20", "per-unit", "kg"), ...fields });
const withSupplier = (partner: object) => ({ ...base(), offering: { ...base().offering, providers: [partner] } });
const fieldLabels = () => [...document.querySelectorAll(".field-label")].map(node => node.textContent?.replace(/i$/, "").trim() ?? "");

describe("change 1: Paid by country, with a Custom number of days", () => {

    it("each country lists its own terms, and every list ends with Custom", () => {
        expect(paidTermsFor("GB").map(term => term.label)).toEqual(["On order", "On delivery", "30 days after delivery", "60 days after delivery", "Custom"]);
        expect(paidTermsFor("AU").map(term => term.label)).toEqual(["On order", "On delivery", "7 days after delivery", "14 days after delivery", "30 days after delivery", "Custom"]);
        expect(paidTermsFor("NZ").map(term => term.label)).toEqual(["On order", "On delivery", "20th of the following month", "Custom"]);
        expect(paidTermsFor("US").map(term => term.label)).toEqual(["On order", "On delivery", "30 days after delivery", "Custom"]);
        expect(paidTermsFor("").slice(-1)[0].label).toBe("Custom");
    });

    it("a Custom term is paid its days after delivery, at most 120; a saved term the country does not list reads as Custom with its days", () => {
        expect(paidDays({ paid: "custom", paidCustom: "45", leadDays: "" })).toBe(45);
        expect(paidDays({ paid: "custom", paidCustom: "400", leadDays: "" })).toBe(120);
        expect(paidAsCustomDays({ paid: "after-21" }, "GB")).toBe("21");
        expect(paidAsCustomDays({ paid: "after-30" }, "GB")).toBeNull();
        expect(paidAsCustomDays({ paid: "custom", paidCustom: "45" }, "NZ")).toBe("45");
        // (The days are kept only with Custom.)
        const read = asBusinessCapabilityValue(withSupplier(supplier("Mill", "producers-wholesalers", { paid: "custom", paidCustom: "4a5" })));
        expect(read.offering.providers[0]).toMatchObject({ paid: "custom", paidCustom: "45" });
        expect(asBusinessCapabilityValue(withSupplier(supplier("Mill", "producers-wholesalers", { paid: "after-30", paidCustom: "45" }))).offering.providers[0].paidCustom).toBeUndefined();
    });

    it("the card offers its country's terms; Custom opens Custom (days), and another term closes it", () => {
        let latest: Value | undefined;
        render(<Harness initial={withSupplier(supplier("Mill", "producers-wholesalers"))} onValue={(next) => { latest = next; }} country="NZ" />);
        openTile("Partners & Suppliers", "Suppliers", "Mill");
        fireEvent.click(screen.getByLabelText(/Mill paid/));
        expect(screen.getAllByRole("option").map(option => option.textContent)).toEqual(["On order", "On delivery", "20th of the following month", "Custom"]);
        fireEvent.click(screen.getByRole("option", { name: "Custom" }));
        expect(latest!.offering.providers[0].paid).toBe("custom");
        fireEvent.change(screen.getByLabelText("Mill days after delivery"), { target: { value: "45" } });
        expect(latest!.offering.providers[0]).toMatchObject({ paid: "custom", paidCustom: "45" });
        expect(fieldLabels()).toContain("Custom (days)");
        fireEvent.click(screen.getByLabelText(/Mill paid/));
        fireEvent.click(screen.getByRole("option", { name: "On delivery" }));
        expect(latest!.offering.providers[0].paid).toBeUndefined();
        expect(latest!.offering.providers[0].paidCustom).toBeUndefined();
        expect(screen.queryByLabelText("Mill days after delivery")).toBeNull();
    });

});

describe("change 2: a contractor asked by how they charge", () => {

    it("Per project asks the Days to deliver and the Payment plan, no Hours and no Paid; Per hour asks the Hours and Paid, no Days", () => {
        render(<Harness initial={withSupplier(supplier("Dye works", "contractors-advisers", { cost: cost("900", "per-project") }))} />);
        openTile("Partners & Suppliers", "Suppliers", "Dye works");
        expect(screen.getByLabelText(/Dye works days to deliver/i)).toBeTruthy();
        expect(screen.queryByLabelText(/Dye works hours a month/i)).toBeNull();
        expect(screen.queryByLabelText(/Dye works paid/)).toBeNull();
        cleanup();
        render(<Harness initial={withSupplier(supplier("Dye works", "contractors-advisers", { cost: cost("40", "per-unit", "hour") }))} />);
        openTile("Partners & Suppliers", "Suppliers", "Dye works");
        expect(screen.getByLabelText(/Dye works hours a month/i)).toBeTruthy();
        expect(screen.getByLabelText(/Dye works paid/)).toBeTruthy();
        expect(screen.queryByLabelText(/Dye works days to deliver/i)).toBeNull();
    });

    it("an answer already typed stays shown", () => {
        render(<Harness initial={withSupplier(supplier("Dye works", "contractors-advisers", { cost: cost("900", "per-project"), hoursAvailable: "12" }))} />);
        openTile("Partners & Suppliers", "Suppliers", "Dye works");
        expect(screen.getByLabelText(/Dye works hours a month/i)).toBeTruthy();
    });

});

describe("change 3: a landlord by what it rents, its property tax by the country's name", () => {

    it("the property tax is named as each country names it", () => {
        expect(["GB", "IE", "US", "CA", "AU", "NZ"].map(country => extraLabelOf("property-tax", country)))
            .toEqual(["Business rates", "Commercial rates", "Property tax", "Property tax", "Council rates", "Council rates"]);
    });

    it("the Cost option says which extras the card asks, and a figure already typed stays", () => {
        const none = { space: false, workshop: false, vehicle: false };
        const landlord = (costOption: string, extras: Record<string, string> = {}) => ({ group: "landlords-leasing-warehouses", costOption, extras, imported: undefined });
        expect(partnerExtraFieldKeys(landlord("pallet-storage"), none)).toEqual(["handling-pallet"]);
        expect(partnerExtraFieldKeys(landlord("vehicle-lease"), none)).toEqual(["road-tax"]);
        expect(partnerExtraFieldKeys(landlord("lease-unit"), { ...none, workshop: true })).toEqual(["deposit", "service-charge", "property-tax"]);
        expect(partnerExtraFieldKeys(landlord("vehicle-lease", { deposit: "500" }), none)).toEqual(["deposit", "road-tax"]);
    });

    it("the card shows Business rates in GB and Council rates in NZ", () => {
        const initial = withSupplier(supplier("Depot", "landlords-leasing-warehouses", { costOption: "lease-unit", cost: cost("900", "monthly") }));
        render(<Harness initial={initial} />);
        openTile("Partners & Suppliers", "Suppliers", "Depot");
        expect(fieldLabels()).toContain("Business rates (£)");
        cleanup();
        render(<Harness initial={initial} country="NZ" />);
        openTile("Partners & Suppliers", "Suppliers", "Depot");
        expect(fieldLabels().some(label => label.startsWith("Council rates"))).toBe(true);
    });

});

describe("change 4: a producer in three ticks", () => {

    it("Free over follows a Delivery charge typed; Imported reveals the duties and the clearance, and unticking it clears them", () => {
        let latest: Value | undefined;
        render(<Harness initial={withSupplier(supplier("Mill", "producers-wholesalers"))} onValue={(next) => { latest = next; }} />);
        openTile("Partners & Suppliers", "Suppliers", "Mill");
        const labels = () => [...document.querySelectorAll(".optional-field .field-label")].map(node => node.textContent?.replace(/i$/, "").trim()).filter(label => label !== "Notes");
        expect(labels()).toEqual(["Minimum order (kg)", "Delivery charge (£)", "Imported"]);
        fireEvent.click(screen.getByRole("checkbox", { name: "Delivery charge (£)" }));
        fireEvent.change(screen.getByLabelText(/Mill delivery charge/), { target: { value: "12" } });
        expect(labels()).toContain("Free over (£)");
        fireEvent.click(screen.getByRole("checkbox", { name: "Imported" }));
        expect(latest!.offering.providers[0].imported).toBe(true);
        expect(labels()).toEqual(expect.arrayContaining(["Duties on import (%)", "Clearance & handling (£)"]));
        fireEvent.click(screen.getByRole("checkbox", { name: "Duties on import (%)" }));
        fireEvent.change(screen.getByLabelText(/Mill duties on import/), { target: { value: "8" } });
        expect(latest!.offering.providers[0].extras["import-duty"]).toBe("8");
        fireEvent.click(screen.getByRole("checkbox", { name: "Imported" }));
        expect(latest!.offering.providers[0].imported).toBeUndefined();
        expect(latest!.offering.providers[0].extras["import-duty"]).toBeUndefined();
        expect(labels()).not.toContain("Duties on import (%)");
    });

    it("a duty saved before shows Imported ticked", () => {
        render(<Harness initial={withSupplier(supplier("Mill", "producers-wholesalers", { extras: { "customs-duty": "4" } }))} />);
        openTile("Partners & Suppliers", "Suppliers", "Mill");
        expect((screen.getByRole("checkbox", { name: "Imported" }) as HTMLInputElement).checked).toBe(true);
        expect((screen.getByLabelText(/Mill duties on import/) as HTMLInputElement).value).toBe("4");
    });

});

describe("change 9: the Group list in the Offerings' order", () => {

    it("the groups a form calls for come first; nothing is hidden", () => {
        const suppliers = BUSINESS_PARTNER_GROUPS.offering.suppliers;
        const ordered = groupsInOfferingOrder(suppliers, ["classes"]).map(entry => entry.id);
        expect(ordered[0]).toBe("venues-organisers");
        expect([...ordered].sort()).toEqual(suppliers.map(entry => entry.id).sort());
        expect(groupsInOfferingOrder(suppliers, ["digital"])[0].id).toBe("platforms-payments");
        expect(groupsInOfferingOrder(suppliers, ["physical"]).slice(0, 2).map(entry => entry.id)).toEqual(["producers-wholesalers", "logistics-fulfilment"]);
        expect(groupsInOfferingOrder(suppliers, ["service"]).map(entry => entry.id)).toEqual(suppliers.map(entry => entry.id));
    });


    it("a card moved to another group drops the Paid, Imported and Days to deliver the new group does not ask (Questions 2 s3.1, behaviour 6)", () => {
        const producer = { ...createBusinessPartner("Yarn mill", "suppliers"), group: "producers-wholesalers", paid: "custom", paidCustom: "45", imported: true, leadDays: "14" };
        expect(partnerGroupChange(producer, "platforms-payments")).toEqual({ group: "platforms-payments", paid: "", paidCustom: "", imported: false, leadDays: "" });
        expect(partnerGroupChange(producer, "contractors-advisers")).toEqual({ group: "contractors-advisers", imported: false });
        expect(partnerGroupChange(producer, "producers-wholesalers")).toEqual({ group: "producers-wholesalers" });
    });

    it("delivery times are typed in days: a lead time and a Calendar Time saved in weeks read as their days, and On order pays the days ahead", () => {
        const saved = asBusinessCapabilityValue({
            offering: { providers: [{ id: "mill", name: "Yarn mill", category: "suppliers", group: "producers-wholesalers", leadWeeks: "2", paid: "order" }] },
            delivery: { o1: { duration: "0.4" } }
        });
        expect(saved.offering.providers[0].leadDays).toBe("14");
        expect(saved.delivery.o1.calendarDays).toBe("3");
        expect(paidDays(saved.offering.providers[0])).toBe(-14);
    });
});
