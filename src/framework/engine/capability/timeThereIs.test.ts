import { describe, expect, it } from "vitest";
import { createDelivery, customersPerSession } from "../DemandCapacity.ts";
import { createBusinessActivity } from "../answers/AnswerBusinessCapability.ts";
import { withDeliveryShares } from "./activityHours.ts";
import { mostSales, timeThereIs } from "./timeThereIs.ts";
import { newOpeningHours } from "./openingHours.ts";

/*
    CAPACITY & DELIVERY, ONE COUNT (Questions 19 s4.33): the Delivery card holds one total a sale, shared by the Team hours of the card that plans it; a session
    counts the least it runs with; the time there is comes from the Opening Hours, closed days and Dates Away; the most an Offering can sell is information.
*/
const make = { ...createBusinessActivity("production"), id: "make", offeringActivity: "make:o1", offeringIds: ["o1"], performerIds: ["a", "b"], timing: "routine" as const, frequency: "weekly", hours: { a: "30", b: "10" } };

describe("Capacity & Delivery from the cards", () => {
    it("shares the Delivery card's one total by the Team hours of the card that plans it", () => {
        const shared = withDeliveryShares({ delivery: { o1: { ...createDelivery(), effort: "12" } }, offering: { activities: [make] } });
        expect(shared.delivery.o1.hours).toEqual({ a: "9", b: "3" });
        // (No card: the founders together.)
        expect(withDeliveryShares({ delivery: { o1: { ...createDelivery(), effort: "12" } }, offering: { activities: [] } }).delivery.o1.hours).toEqual({ "": "12" });
    });

    it("counts a session at the least it runs with", () => {
        expect(customersPerSession({ ...createDelivery(), perSession: "8", sessionLeast: "5" })).toBe(5);
    });

    it("gives the time there is from the Opening Hours less the closed days and Dates Away, and the most an Offering can sell in it", () => {
        // Monday to Friday, 09:00 to 17:00: 8 hours a day. 2027 has 261 weekdays; one public holiday closed, one person away 5 days.
        const context = { openingHours: newOpeningHours(), holidays: new Set(["2027-01-01"]) };
        const people = [{ id: "a" }, { id: "b", datesAway: [{ id: "x", from: "2027-06-07", to: "2027-06-11", kind: "holiday" as const }] }];
        const hours = (260 * 2 - 5) * 8 / 12;
        expect(timeThereIs(people, context, "2027-01-01")).toBeCloseTo(hours, 6);
        // The card plans 40 hours a week; one sale needs 12. The time there is, less nothing else, over 12 hours a sale.
        const capability = { activities: [], offering: { activities: [make] }, delivery: withDeliveryShares({ delivery: { o1: { ...createDelivery(), effort: "12" } }, offering: { activities: [make] } }).delivery, founders: people };
        expect(mostSales(capability, "o1", { o1: 10 }, list => timeThereIs(list, context, "2027-01-01"))).toBe(Math.floor(hours / 12));
    });
});
