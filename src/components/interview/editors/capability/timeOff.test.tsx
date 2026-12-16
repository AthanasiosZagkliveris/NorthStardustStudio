import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { infrastructureCard, openBox, openCard, openTile, tileButton } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue, createBusinessResourceSlot } from "../../../../framework/engine/answers/AnswerUtils";

/* THE TIME BUDGET, T2 (owner, 2026-12-15 13:10 UTC+2, "Build both, staff first"; Questions 19 s4.8): Time Off in weeks a year on the Founder and Staff
   cards; a Staff card's never under the country's least paid leave. A founder's card has none since 2026-12-16 (Questions 19 s4.19). */

afterEach(cleanup);

describe("Time Off, weeks a year", () => {

    it("a Founder card asks no Weeks Off: a founder's month is the hours their work takes (Questions 19 s4.19)", () => {
        render(<BusinessCapabilityEditor value={asBusinessCapabilityValue(undefined)} onChange={() => undefined}
            legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]}
            legalEntity={{ organisation: { country: "GB" } }} />);
        openTile("Founders");
        expect(screen.queryByLabelText(/^Ann time off, weeks a year/)).toBeNull();
        expect(screen.queryByLabelText(/^Ann working hours/)).toBeNull();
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

    // (OVERTIME (holidays 9; Questions 19 s4.20): Working Hours past the country's week cost more; a line under them says how much, no field.)
    it("says under a Staff card's Working Hours what the hours past the law's week add, in the US and not in Great Britain", () => {
        const value = asBusinessCapabilityValue(undefined);
        const card = (country: string) => {
            render(<BusinessCapabilityEditor value={{ ...value, offering: { ...value.offering, resources: [
                { ...createBusinessResourceSlot(), name: "Technician", status: "costs", category: "hr", group: "delivery-team", hoursAvailable: "200",
                    cost: { price: "4000", frequency: "monthly", frequencyOther: "", unit: "", currency: "" } }
            ] } }} onChange={() => undefined} legalEntity={{ organisation: { country } }} />);
            openTile("Resources", "Human Resources");
            openBox("Delivery Team");
            openCard("Technician");
        };
        card("US");
        expect(screen.getByText(/^About 46\.15 hours a week: 6\.15 over the 40-hour week, each paid at 1\.5 times, so \$?266\.67 a month more\.$/)).toBeTruthy();
        cleanup();
        card("GB");
        expect(screen.queryByText(/over the \d+-hour week/)).toBeNull();
    });
});
