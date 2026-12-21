import { afterEach, describe, expect, it } from "vitest";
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

    // (STAFF HAVE NO WEEKS OFF EITHER (owner, 2026-12-16 16:09 UTC+2: "the time off should be removed from the human resource cards too ... Keep as information
    // only for now"; Questions 19 s4.21): the law's paid leave is in the Working Hours "i", taken out of nothing; a saved Weeks Off is left behind.)
    it("a Staff card asks no Weeks Off, and a saved one is left behind", () => {
        const value = asBusinessCapabilityValue({ offering: { resources: [
            { ...createBusinessResourceSlot(), id: "w", name: "Weaver", status: "exists", category: "hr", group: "delivery-team", hoursAvailable: "52", timeOff: "5.6" }
        ] } });
        expect("timeOff" in value.offering.resources[0]).toBe(false);
        render(<BusinessCapabilityEditor value={value} onChange={() => undefined} legalEntity={{ organisation: { country: "GB" } }} />);
        openTile("Resources", "Human Resources");
        openBox("Delivery Team");
        openCard("Weaver");
        expect(screen.queryByLabelText(/time off, weeks a year/)).toBeNull();
        expect((screen.getByLabelText(/working hours a month/) as HTMLInputElement).value).toBe("52:00");
    });

    // (D2 and D3, the merged time plan (owner's go 2026-12-16 11:00 UTC+2; Questions 19 s4.13): every Staff card asks Working Hours, the Admin Team's too,
    // a saved "Hours a month they can give" is read as Working Hours.)
    it("asks an Admin Team card its Working Hours, the saved hours read as Working Hours", () => {
        const value = asBusinessCapabilityValue(undefined);
        render(<BusinessCapabilityEditor value={{ ...value, resources: { ...value.resources, hr: [{ id: "admin-team", name: "", slots: [
            { ...createBusinessResourceSlot(), name: "Bookkeeper", status: "exists", hoursAvailable: "60" }
        ] }] } }} onChange={() => undefined} legalEntity={{ organisation: { country: "GB" } }} />);
        fireEvent.click(tileButton("Resources", infrastructureCard()));
        openBox("Human Resources");
        openBox("Admin Team");
        openCard("Bookkeeper");
        expect((screen.getByLabelText(/working hours a month/) as HTMLInputElement).value).toBe("60:00");
        expect(screen.queryByLabelText(/hours a month they can give/)).toBeNull();
        expect(screen.queryByLabelText(/time off, weeks a year/)).toBeNull();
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
