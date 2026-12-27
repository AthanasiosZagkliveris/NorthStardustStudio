import { describe, expect, it } from "vitest";
import { createDelivery, customersPerSession } from "../DemandCapacity.ts";
import { createBusinessActivity } from "../answers/AnswerBusinessCapability.ts";
import { datedSessions, peopleASession, withDeliveryShares } from "./activityHours.ts";
import { mostSales, timeThereIs } from "./timeThereIs.ts";
import { newOpeningHours } from "./openingHours.ts";

/*
    CAPACITY & DELIVERY, ONE COUNT (Questions 19 s4.33): the Delivery card holds one total a sale, shared by the Team hours of the card that plans it; a session
    counts the places sold over the sessions the Taskbook dates (else the average); the time there is comes from the Opening Hours, closed days and Dates Away; the most an Offering can sell is information.
*/
const make = { ...createBusinessActivity("production"), id: "make", offeringActivity: "make:o1", offeringIds: ["o1"], performerIds: ["a", "b"], timing: "routine" as const, frequency: "weekly", hours: { a: "30", b: "10" } };

describe("Capacity & Delivery from the cards", () => {
    it("shares the Delivery card's one total by the Team hours of the card that plans it", () => {
        const shared = withDeliveryShares({ delivery: { o1: { ...createDelivery(), effort: "12" } }, offering: { activities: [make] } });
        expect(shared.delivery.o1.hours).toEqual({ a: "9", b: "3" });
        // (No card: the founders together.)
        expect(withDeliveryShares({ delivery: { o1: { ...createDelivery(), effort: "12" } }, offering: { activities: [] } }).delivery.o1.hours).toEqual({ "": "12" });
    });

    it("counts the people a session over the sessions the Taskbook dates, else at the average of the least and the most", () => {
        const delivery = { ...createDelivery(), perSession: "8", sessionLeast: "5" };
        // No dates: the average of 5 and 8, rounded.
        expect(customersPerSession(delivery)).toBe(7);
        // A weekly Deliver card dates 4.33 sessions a month: 21 places sold are about 4.85 a session, never more than the 8 a session holds.
        const deliver = { ...createBusinessActivity("production"), id: "deliver", offeringActivity: "deliver:o2", offeringIds: ["o2"], performerIds: ["a"], timing: "routine" as const, frequency: "weekly", hours: { a: "5" } };
        const capability = { delivery: { o2: delivery }, offering: { activities: [deliver] } };
        expect(datedSessions(capability, "o2")).toBeCloseTo(52 / 12, 6);
        expect(peopleASession(capability, "o2", 21)).toBeCloseTo(21 / (52 / 12), 6);
        expect(peopleASession(capability, "o2", 60)).toBe(8);
        expect(peopleASession({ ...capability, offering: { activities: [] } }, "o2", 21)).toBe(7);
    });

    it("leaves out the day another Offering's sessions take, where the making is laid on other days", () => {
        // Monday to Saturday open, 8 hours a day; the making is laid Monday to Friday, the other Offering's weekly session on Saturday.
        const openingHours = { ...newOpeningHours(), days: { ...newOpeningHours().days, sat: { open: true, from: "", to: "" } } };
        const context = { openingHours, holidays: new Set<string>() };
        const slots = (["mon", "tue", "wed", "thu", "fri"] as const).map(day => ({ id: day, hours: "6", times: "1", start: "09:00", day }));
        const laid = { ...make, hours: { a: "30" }, performerIds: ["a"], placements: { a: { slots } } };
        const session = { ...createBusinessActivity("production"), id: "deliver", offeringActivity: "deliver:o2", offeringIds: ["o2"], performerIds: ["a"], timing: "routine" as const, frequency: "weekly", hours: { a: "5" } };
        const capability = { activities: [], offering: { activities: [laid, session] }, openingHours, sessions: { o2: { day: "sat" as const, byTurn: false } }, delivery: { o1: { ...createDelivery(), effort: "12", hours: { a: "12" } } }, founders: [{ id: "a" }] };
        const weekdays = timeThereIs([{ id: "a", days: new Set(["mon", "tue", "wed", "thu", "fri"]) }], context, "2027-01-01");
        // The Saturdays leave the time, and the Saturday session leaves the other work: the weekdays over 12 hours a sale.
        expect(mostSales(capability, "o1", { o1: 10, o2: 20 }, list => timeThereIs(list, context, "2027-01-01"))).toBe(Math.floor(weekdays / 12));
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
