import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { closeAllTiles, openBox, openTile } from "../../../../test/interviewTestUtils";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils";

/* A DELIVERY TEAM CARD ALWAYS HAS AN OFFERING TICKED (owner, 2026-12-27 05:25 UTC+2; Questions 19 s4.27): a new card starts with the first Offering, its last
   tick stays on, and a new card with nothing else written is still taken away. */

afterEach(cleanup);

type Value = ReturnType<typeof asBusinessCapabilityValue>;
// (A Sligo surf school: two lessons.)
const FOUNDATION = { segments: [{ offerings: [{ id: "lesson", name: "Group lesson" }, { id: "private", name: "Private lesson" }] }] };

function Harness({ onValue, country = "IE", activity = "" }: { onValue: (value: Value) => void; country?: string; activity?: string }) {
    const [value, setValue] = useState<unknown>(asBusinessCapabilityValue(undefined));
    return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue(next as Value); }} foundation={FOUNDATION} legalEntity={{ organisation: { country, activities: activity ? [{ code: activity, edition: "BIC 2022" }] : [] } }} organisationCurrency={({ GB: "GBP", IE: "EUR", NZ: "NZD", AU: "AUD" } as Record<string, string>)[country] ?? ""} />;
}

// (An empty group box opens with its first card made.)
function addDeliveryTeamCard() {
    openTile("Resources", "Human Resources");
    openBox("Delivery Team");
}

describe("a new Delivery Team card", () => {

    it("starts with the first Offering ticked and keeps its last tick", () => {
        let latest = asBusinessCapabilityValue(undefined);
        render(<Harness onValue={(value) => { latest = value; }} />);
        addDeliveryTeamCard();
        expect(latest.offering.resources[0].offeringIds).toEqual(["lesson"]);
        fireEvent.change(screen.getByRole("textbox", { name: /Resource 1 name/ }), { target: { value: "Instructor" } });
        const tick = screen.getByRole("checkbox", { name: /Group lesson/ }) as HTMLInputElement;
        expect(tick.checked).toBe(true);
        fireEvent.click(tick);
        expect(latest.offering.resources[0].offeringIds).toEqual(["lesson"]);
        // (A second Offering ticked, then the first can go.)
        fireEvent.click(screen.getByRole("checkbox", { name: /Private lesson/ }));
        fireEvent.click(screen.getByRole("checkbox", { name: /Group lesson/ }));
        expect(latest.offering.resources[0].offeringIds).toEqual(["private"]);
    });

    it("is taken away when left with nothing else written", () => {
        let latest = asBusinessCapabilityValue(undefined);
        render(<Harness onValue={(value) => { latest = value; }} />);
        addDeliveryTeamCard();
        expect(latest.offering.resources).toHaveLength(1);
        closeAllTiles();
        expect(latest.offering.resources).toHaveLength(0);
    });

});

describe("a Staff card's pay periods (Questions 19 s4.27)", () => {

    it("offers the periods its country pays by", () => {
        const periods = (country: string) => {
            render(<Harness onValue={() => undefined} country={country} />);
            addDeliveryTeamCard();
            fireEvent.click(screen.getByRole("button", { name: /Resource 1 status/ }));
            fireEvent.click(screen.getByRole("option", { name: "Costs" }));
            fireEvent.click(screen.getByRole("button", { name: /Resource 1 charged/ }));
            const names = screen.getAllByRole("option").map(option => option.textContent ?? "");
            cleanup();
            return names;
        };
        // (A Cardiff florist, a Cork café, a Boise print shop, a Regina bakery, a Geelong bike shop, a Napier vineyard.)
        expect(periods("GB")).toEqual(["Monthly", "Annually", "Per hour"]);
        expect(periods("IE")).toEqual(["Weekly", "Monthly", "Annually", "Per hour"]);
        for (const country of ["US", "CA", "AU", "NZ"]) {
            expect(periods(country)).toEqual(["Weekly", "Annually", "Per hour"]);
        }
    });

    it("shows the least pay in the period typed", () => {
        // (A Lincoln farm shop: Per hour, then Monthly for 100 hours.)
        render(<Harness onValue={() => undefined} country="GB" />);
        addDeliveryTeamCard();
        fireEvent.click(screen.getByRole("button", { name: /Resource 1 status/ }));
        fireEvent.click(screen.getByRole("option", { name: "Costs" }));
        fireEvent.click(screen.getByRole("button", { name: /Resource 1 charged/ }));
        fireEvent.click(screen.getByRole("option", { name: "Per hour" }));
        expect(screen.getByText("Least: £8 an hour, adult £12.71.")).toBeTruthy();
        fireEvent.change(screen.getByRole("textbox", { name: /Resource 1 working hours a month/ }), { target: { value: "100:00" } });
        fireEvent.click(screen.getByRole("button", { name: /Resource 1 charged/ }));
        fireEvent.click(screen.getByRole("option", { name: "Monthly" }));
        expect(screen.getByText("Least: £800 a month, adult £1,271, for 100:00 hours a month.")).toBeTruthy();
    });

    it("tells each country's pay law in the Price \"i\"", () => {
        const info = (country: string) => {
            render(<Harness onValue={() => undefined} country={country} />);
            addDeliveryTeamCard();
            fireEvent.click(screen.getByRole("button", { name: /Resource 1 status/ }));
            fireEvent.click(screen.getByRole("option", { name: "Costs" }));
            fireEvent.click(screen.getByRole("button", { name: /^Price.*what this means/ }));
            const text = document.body.textContent ?? "";
            cleanup();
            return text;
        };
        // (A Hull removals firm, a Tucson pool cleaner, a Nelson orchard, a Ballarat café and a Limerick florist. The day is pinned, so each
        // country's rates are the ones in force that day and the test does not break when a new year's rates start: Research 25.)
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2027-01-15T12:00:00"));
        let gb = "", us = "", nz = "", au = "", ie = "";
        try {
            gb = info("GB"); us = info("US"); nz = info("NZ"); au = info("AU"); ie = info("IE");
        } finally {
            vi.useRealTimers();
        }
        expect(gb).toContain("An apprentice under 19, or in the first year of the apprenticeship, can be paid the apprentice rate.");
        expect(us).toContain("The youth wage, $4.25 an hour, holds for an employee under 20 in their first 90 calendar days, where the state sets no more.");
        expect(us).toContain("A salaried manager or professional is owed overtime unless paid at least $684 a week.");
        expect(nz).toContain("first 6 months with you");
        expect(au).toContain("type the award's rate");
        // (The bands laid out one a row, whom each is for, then the rate: Interface 9 s8.9.)
        // (Ireland from 1 January 2027: €14.94 at 20 and over, 90%, 80% and 70% of it below.)
        expect(ie).toContain("19€13.45" + "18€11.95" + "Under 18€10.46");
        for (const [text, others] of [[gb, ["youth wage", "award", "starting-out"]], [ie, ["apprentice", "youth wage", "award", "starting-out"]], [us, ["apprentice", "award", "starting-out"]], [au, ["apprentice", "youth wage", "starting-out"]], [nz, ["apprentice", "youth wage", "award"]]] as const) {
            for (const other of others) {
                expect(text).not.toContain(other);
            }
        }
    });

    it("shows the employer's own costs on the pay, by country (Questions 19 s4.28)", () => {
        // (A Tralee bike shop: EUR 3,000 a month, EUR 692.31 a week, so 11.40% PRSI.)
        render(<Harness onValue={() => undefined} country="IE" />);
        addDeliveryTeamCard();
        fireEvent.click(screen.getByRole("button", { name: /Resource 1 status/ }));
        fireEvent.click(screen.getByRole("option", { name: "Costs" }));
        fireEvent.click(screen.getByRole("button", { name: /Resource 1 charged/ }));
        fireEvent.click(screen.getByRole("option", { name: "Monthly" }));
        fireEvent.change(screen.getByRole("textbox", { name: /Resource 1 price/ }), { target: { value: "3000" } });
        expect(screen.getByText("Employer costs a month: Employer's PRSI €342, MyFutureFund €45.")).toBeTruthy();
    });

    it("names New Zealand's ACC work levy by the main activity (Questions 19 s4.28)", () => {
        const line = (activity: string) => {
            render(<Harness onValue={() => undefined} country="NZ" activity={activity} />);
            addDeliveryTeamCard();
            fireEvent.click(screen.getByRole("button", { name: /Resource 1 status/ }));
            fireEvent.click(screen.getByRole("option", { name: "Costs" }));
            fireEvent.click(screen.getByRole("button", { name: /Resource 1 charged/ }));
            fireEvent.click(screen.getByRole("option", { name: "Weekly" }));
            fireEvent.change(screen.getByRole("textbox", { name: /Resource 1 price/ }), { target: { value: "1000" } });
            const text = [...document.querySelectorAll(".business-capability-total")].map(node => node.textContent ?? "").find(entry => entry.includes("ACC")) ?? "";
            cleanup();
            return text;
        };
        // (A Whanganui map publisher, BIC J541910: NZD 1,000 a week is 4,333.33 a month; KiwiSaver 3.5%, ACC $0.05 and WorkSafe $0.08 for every $100.)
        expect(line("J541910")).toBe("Employer costs a month: KiwiSaver employer contribution $151.67, ACC work levy $5.63. The ACC work levy is for classification unit 24231 Publishing (not elsewhere classified): $0.05 for every $100 of pay, and WorkSafe's $0.08.");
        expect(line("")).toBe("Employer costs a month: KiwiSaver employer contribution $151.67. The ACC work levy follows the main activity on the Organisation card, once it is chosen.");
    });

});
