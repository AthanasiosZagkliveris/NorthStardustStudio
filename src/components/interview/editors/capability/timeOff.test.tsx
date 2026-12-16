import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { infrastructureCard, openBox, openCard, openTile, tileButton } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue, createBusinessResourceSlot } from "../../../../framework/engine/answers/AnswerUtils";

/* THE TIME BUDGET, T2 (owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.8): Time Off in weeks a year on the Founder and Staff
   cards; a Staff card's never under the country's least paid leave, a founder's their own. */

afterEach(cleanup);

describe("Time Off, weeks a year", () => {

    it("keeps what a founder types, even under an employee's least", () => {
        let saved: unknown;
        function Harness() {
            const [value, setValue] = useState<unknown>(asBusinessCapabilityValue(undefined));
            return <BusinessCapabilityEditor value={value} onChange={(next) => { saved = next; setValue(next); }}
                legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
                legalEntity={{ organisation: { country: "GB" } }} />;
        }
        render(<Harness />);
        openTile("Founders");
        const cell = () => screen.getByLabelText(/^Ann time off, weeks a year/);
        fireEvent.change(cell(), { target: { value: "2" } });
        fireEvent.blur(cell());
        expect(asBusinessCapabilityValue(saved).founders[0].timeOff).toBe("2");
    });

    it("raises a Staff card's to the country's least when the cell is left, and keeps one above it", () => {
        const value = asBusinessCapabilityValue(undefined);
        let saved: unknown;
        function Harness() {
            const [current, setValue] = useState<unknown>({ ...value, offering: { ...value.offering, resources: [
                { ...createBusinessResourceSlot(), name: "Weaver", status: "exists", category: "hr", group: "delivery-team" }
            ] } });
            return <BusinessCapabilityEditor value={current} onChange={(next) => { saved = next; setValue(next); }} legalEntity={{ organisation: { country: "GB" } }} />;
        }
        render(<Harness />);
        openTile("Resources", "Human Resources");
        openBox("Delivery Team");
        openCard("Weaver");
        const cell = () => screen.getByLabelText(/time off, weeks a year/);
        expect(cell().getAttribute("placeholder")).toBe("5.6");
        fireEvent.change(cell(), { target: { value: "3" } });
        fireEvent.blur(cell());
        expect(asBusinessCapabilityValue(saved).offering.resources[0].timeOff).toBe("5.6");
        fireEvent.change(cell(), { target: { value: "6" } });
        fireEvent.blur(cell());
        expect(asBusinessCapabilityValue(saved).offering.resources[0].timeOff).toBe("6");
    });

    // (D2 and D3, the merged time plan (owner's go 2026-12-16 11:00 UTC+2; Questions 19 s4.13): every Staff card asks Working Hours, the Admin Team's too,
    // with its Weeks Off raised to the legal least; a saved "Hours a month they can give" is read as Working Hours.)
    it("asks an Admin Team card its Working Hours and Weeks Off, the saved hours read as Working Hours", () => {
        const value = asBusinessCapabilityValue(undefined);
        let saved: unknown;
        function Harness() {
            const [current, setValue] = useState<unknown>({ ...value, resources: { ...value.resources, hr: [{ id: "admin-team", name: "", slots: [
                { ...createBusinessResourceSlot(), name: "Bookkeeper", status: "exists", hoursAvailable: "60" }
            ] }] } });
            return <BusinessCapabilityEditor value={current} onChange={(next) => { saved = next; setValue(next); }} legalEntity={{ organisation: { country: "GB" } }} />;
        }
        render(<Harness />);
        fireEvent.click(tileButton("Resources", infrastructureCard()));
        openBox("Human Resources");
        openBox("Admin Team");
        openCard("Bookkeeper");
        expect((screen.getByLabelText(/working hours a month/) as HTMLInputElement).value).toBe("60");
        expect(screen.queryByLabelText(/hours a month they can give/)).toBeNull();
        const cell = () => screen.getByLabelText(/time off, weeks a year/);
        fireEvent.change(cell(), { target: { value: "2" } });
        fireEvent.blur(cell());
        expect(asBusinessCapabilityValue(saved).resources.hr[0].slots[0].timeOff).toBe("5.6");
    });
});
