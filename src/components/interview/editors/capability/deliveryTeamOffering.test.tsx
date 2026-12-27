import { afterEach, describe, expect, it } from "vitest";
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

function Harness({ onValue, country = "IE" }: { onValue: (value: Value) => void; country?: string }) {
    const [value, setValue] = useState<unknown>(asBusinessCapabilityValue(undefined));
    return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue(next as Value); }} foundation={FOUNDATION} legalEntity={{ organisation: { country } }} />;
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

});
