import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import BusinessCapabilityEditor from "../BusinessCapabilityEditor";
import { openTile, topDialog } from "../../../../test/interviewTestUtils";
import { incompleteCards } from "../../../../framework/engine/cards/CardCompleteness";
import { steadyActivityHours } from "../../../../framework/engine/capability/activityHours";
import {
    activityDateIssues,
    activityPeriod,
    asBusinessCapabilityValue,
    createBusinessActivity,
    createBusinessPartner,
    createBusinessResourceSlot,
    resourcesStartingTooLate
} from "../../../../framework/engine/answers/AnswerUtils";

/* H1: an activity's period, its Start date and Type, the resources it uses, and how many people a performer is. */

afterEach(cleanup);

type Value = ReturnType<typeof asBusinessCapabilityValue>;

function Harness({ initial, onValue, openingDate }: { initial: unknown; onValue?: (value: Value) => void; openingDate?: string }) {
    const [value, setValue] = useState<unknown>(initial);
    return <BusinessCapabilityEditor value={value} onChange={(next) => { setValue(next); onValue?.(next as Value); }} openingDate={openingDate} legalEntityFounders={[{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }]} />;
}

const base = () => asBusinessCapabilityValue(undefined);
const activity = (fields: Record<string, unknown> = {}) => ({ ...createBusinessActivity(), id: "a1", name: "Weave", category: "operational", timing: "routine", frequency: "monthly", startDate: "2027-03-01", performerIds: ["f1"], ...fields });

describe("the period of an activity", () => {

    it("Pre-Operational runs from Plan Start to the day before the Opening Date; Operational and Sales from the Opening Date; Production and Marketing from Plan Start", () => {
        expect(activityPeriod("pre-operational", "2027-01-01", "2027-06-01")).toEqual({ from: "2027-01-01", to: "2027-05-31" });
        expect(activityPeriod("operational", "2027-01-01", "2027-06-01")).toEqual({ from: "2027-06-01", to: "" });
        expect(activityPeriod("sales", "2027-01-01", "2027-06-01")).toEqual({ from: "2027-06-01", to: "" });
        expect(activityPeriod("production", "2027-01-01", "2027-06-01")).toEqual({ from: "2027-01-01", to: "" });
        expect(activityPeriod("marketing", "2027-01-01", "2027-06-01")).toEqual({ from: "2027-01-01", to: "" });
        expect(activityPeriod("pre-operational", "2027-01-01", "")).toEqual({ from: "2027-01-01", to: "" });
    });

    it("says a start before the period, an end past it, and an end before the start", () => {
        const period = { from: "2027-01-01", to: "2027-05-31" };
        expect(activityDateIssues({ startDate: "2027-02-01", endDate: "2027-03-01" }, period)).toEqual([]);
        expect(activityDateIssues({ startDate: "2026-12-01", endDate: "" }, period)).toEqual(["The Start date is before the period begins."]);
        expect(activityDateIssues({ startDate: "2027-04-01", endDate: "2027-07-01" }, period)).toEqual(["The dates run past the end of the period."]);
        expect(activityDateIssues({ startDate: "2027-04-01", endDate: "2027-03-01" }, period)).toEqual(["The End date is before the Start date."]);
    });

    it("a linked resource that starts after the activity ends is found (the activity without an end counts as one day)", () => {
        const linked = [{ id: "r1", units: "" }, { id: "r2", units: "" }];
        expect(resourcesStartingTooLate({ startDate: "2027-03-01", endDate: "2027-03-31" }, { r1: "2027-03-15", r2: "2027-04-02" }, linked)).toEqual(["r2"]);
        expect(resourcesStartingTooLate({ startDate: "2027-03-01", endDate: "" }, { r1: "2027-03-01", r2: "2027-03-02" }, linked)).toEqual(["r2"]);
    });

});

describe("what an activity needs to be complete", () => {

    it("a Start date (a Pre-Operational activity has no Type to give)", () => {
        const value = asBusinessCapabilityValue({
            founders: [{ id: "f1", name: "Ann", ownership: "100", capital: "", roles: [""], experience: "" }],
            activities: [
                { id: "operational", name: "", activities: [{ ...activity({ id: "a1", startDate: "" }) }, { ...activity({ id: "a2" }) }] },
                { id: "pre-operational", name: "", activities: [{ ...activity({ id: "a3", category: "pre-operational" }) }, { ...activity({ id: "a4", category: "pre-operational", type: "capex" }) }] }
            ]
        });
        const missing = incompleteCards(value);
        expect(missing.get("a1")).toEqual(["Start date"]);
        expect(incompleteCards(asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [activity({ timing: "routine", frequency: "" }), activity({ id: "a2", timing: "" })] }] })).get("a1")).toEqual(["Frequency"]);
        expect(missing.has("a2")).toBe(false);
        expect(missing.has("a3")).toBe(false);
        expect(missing.has("a4")).toBe(false);
    });

});

describe("the Activity card", () => {

    function open(extra: Record<string, unknown> = {}, resources: ReturnType<typeof createBusinessResourceSlot>[] = []) {
        let latest: Value | undefined;
        render(<Harness
            initial={{
                ...base(),
                resources: resources.length > 0 ? { equipment: [{ id: "devices-tools", name: "", slots: resources }] } : {},
                activities: [{ id: "operational", name: "", activities: [activity(extra)] }]
            }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Operational", undefined, "Weave");
        return { card: topDialog().querySelector(".business-capability-activity") as HTMLElement, latest: () => latest! };
    }

    const kiln = (fields: Record<string, unknown> = {}) => ({ ...createBusinessResourceSlot(), id: "kiln", name: "Kiln", status: "exists", category: "equipment", group: "devices-tools", ...fields });

    it("a performer card that holds several people gets a number box, never more than the card holds; one that holds one gets none", () => {
        let latest: Value | undefined;
        render(<Harness
            initial={{
                ...base(),
                providers: [{ ...createBusinessPartner("Crew", "suppliers"), id: "crew", name: "Crew", quantity: "4" }],
                activities: [{ id: "operational", name: "", activities: [activity({ performerIds: ["crew"] })] }]
            }}
            onValue={(next) => { latest = next; }}
        />);
        openTile("Operational", undefined, "Weave");
        fireEvent.change(screen.getByLabelText("Activity 1 team 1 people"), { target: { value: "9x" } });
        expect(latest!.activities[0].activities[0].performerPeople).toEqual({ crew: "4" });
    });

    it("a founder is one person: no number box", () => {
        open();
        expect(screen.queryByLabelText("Activity 1 team 1 people")).toBeNull();
    });

    it("the Resources tick opens a dropdown row per resource, with its link symbol and a + for another", () => {
        const { latest } = open({}, [kiln()]);
        fireEvent.click(screen.getByRole("checkbox", { name: /Resources/ }));
        fireEvent.click(screen.getByLabelText(/Activity 1 resource 1: /));
        fireEvent.click(screen.getByRole("option", { name: "Kiln" }));
        expect(latest().activities[0].activities[0].resources).toEqual([{ id: "kiln", units: "" }]);
        expect(screen.getByRole("button", { name: /Open Resource “Kiln”/ })).toBeTruthy();
    });

    it("says a resource that begins after the activity ends", () => {
        open({ endDate: "2027-03-31", resources: [{ id: "kiln", units: "" }] }, [kiln({ startDate: "2027-05-01" })]);
        expect(screen.getByText("Kiln begins after this activity ends.")).toBeTruthy();
    });

    it("a Per unit resource takes the units the activity uses, and the Cost is the price times them", () => {
        open({ resources: [{ id: "kiln", units: "3" }] }, [kiln({ status: "costs", quantity: "5", cost: { price: "10", frequency: "per-unit", frequencyOther: "", unit: "hour", currency: "" } })]);
        expect((screen.getByLabelText("Activity 1 units of Kiln") as HTMLInputElement).value).toBe("3");
        expect(document.querySelector(".business-capability-cost-line")?.textContent).toMatch(/Kiln.*30/);
        // (Never more units than the resource holds.)
        fireEvent.change(screen.getByLabelText("Activity 1 units of Kiln"), { target: { value: "99" } });
        expect((screen.getByLabelText("Activity 1 units of Kiln") as HTMLInputElement).value).toBe("5");
    });

    it("a Pre-Operational activity has no Type field", () => {
        const base0 = base();
        render(<Harness
            initial={{ ...base0, activities: [{ id: "pre-operational", name: "", activities: [activity({ category: "pre-operational" })] }] }}
        />);
        openTile("Pre-Operational", undefined, "Weave");
        expect(screen.queryByLabelText(/Activity 1 type: /)).toBeNull();
    });

});

/* Owner, 2026-11-16 20:22: an activity's Team, its choices headed, a new card from it, the links both ways and Staff costs. */
describe("an activity's Team", () => {

    const staffSlot = { ...createBusinessResourceSlot(), id: "s1", name: "Maria", quantity: "2", cost: { ...createBusinessResourceSlot().cost, price: "1500", frequency: "monthly" } };
    const start = () => ({
        ...base(),
        resources: { ...base().resources, hr: [{ id: "admin-team", name: "", slots: [staffSlot] }] },
        professionals: [{ ...createBusinessPartner("Studio Co", "partners"), id: "p1", name: "Studio Co" }],
        providers: [{ ...createBusinessPartner("Courier Ltd", "suppliers"), id: "v1", name: "Courier Ltd" }],
        activities: [{ id: "operational", name: "", activities: [activity({ performerIds: ["f1", "s1"] })] }]
    });

    it("heads its choices Founders, Staff, Partners and Suppliers, the last three ending in a new card", () => {
        render(<Harness initial={start()} />);
        openTile("Operational", undefined, "Weave");
        expect(topDialog().textContent).toContain("Team");
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 team 1/ }));
        const list = document.querySelector(".option-picker-list")!;
        expect([...list.querySelectorAll(".option-picker-heading")].map(heading => heading.textContent)).toEqual(["Founders", "Staff", "Partners", "Suppliers"]);
        expect([...list.querySelectorAll("[role=option]")].map(option => option.textContent)).toEqual(["Ann", "+ New staff card", "Studio Co", "+ New partner card", "Courier Ltd", "+ New supplier card"]);
    });

    it("makes a new card from the picker and puts it in the row; a Staff card's cost stands under the Team; each card lists the activity it works on", () => {
        let latest: Value | undefined;
        render(<Harness initial={start()} onValue={(next) => { latest = next; }} />);
        openTile("Operational", undefined, "Weave");
        // (Staff cost: 1,500 x 2 people.)
        expect(document.querySelector(".business-capability-resource-costs")?.textContent).toContain("Maria");
        expect(document.querySelector(".business-capability-resource-costs")?.textContent).toMatch(/3,000/);
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 team 1/ }));
        fireEvent.click(screen.getByRole("option", { name: "+ New supplier card" }));
        const made = latest!.providers.find(partner => partner.id !== "v1")!;
        expect(made).toBeTruthy();
        expect(latest!.activities[0].activities[0].performerIds).toEqual([made.id, "s1"]);
    });

});

describe("the cards on a Team link back", () => {
    // (In its one Responsibilities list: every activity the founder works on or is Responsible for, the latter marked; no Links section; owner, 2026-11-19 00:04 UTC+2.)
    it("a founder's card lists the activities it works on, in its one Responsibilities list", () => {
        render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity({ performerIds: ["f1"] })] }] }} />);
        openTile("Founders");
        const unfold = screen.queryAllByRole("button").find(button => /^Maximi[sz]e Links/.test(button.getAttribute("aria-label") ?? ""));
        if (unfold) {
            fireEvent.click(unfold);
        }
        const card = document.querySelector(".floating-card-host") ?? topDialog();
        expect(card?.textContent ?? "").toContain("Weave");
        expect(card?.textContent ?? "").not.toMatch(/Linkss*d/);
    });
});

describe("the hours an activity takes, by person (the time budget, T1; Questions 19 s4.7)", () => {

    it("asks each person of its Team for their hours beside their dropdown, for the card's period, and keeps them as typed", () => {
        let latest: Value | undefined;
        const { rerender } = render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity()] }] }} onValue={(next) => { latest = next; }} />);
        openTile("Operational", undefined, "Weave");
        expect(topDialog().textContent).not.toContain("by person");
        const cell = screen.getByLabelText("Activity 1 hours of Ann") as HTMLInputElement;
        expect(cell.title).toBe("Hours a month");
        // (On the Team row itself, beside the person's dropdown: owner, 2026-12-16 07:36 UTC+2, "place the team and their hours next to each other".)
        expect(cell.closest(".business-capability-performer")!.querySelector(".option-picker")).not.toBeNull();
        fireEvent.change(cell, { target: { value: "12" } });
        expect(latest?.activities[0].activities[0].hours).toEqual({ f1: "12" });
        rerender(<></>);
        cleanup();
        render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity({ timing: "one-off", frequency: "", endDate: "2027-05-31", hours: { f1: "30" } })] }] }} />);
        openTile("Operational", undefined, "Weave");
        expect((screen.getByLabelText("Activity 1 hours of Ann") as HTMLInputElement).title).toBe("Hours in all");
        expect((screen.getByLabelText("Activity 1 hours of Ann") as HTMLInputElement).value).toBe("30:00");
        expect(topDialog().textContent).toContain("Total: 30:00 hours in all");
    });

    it("is a Routine at a Frequency, or a One-off from its Start date to its End date, its hours for that period (owner, 2026-12-18 09:18 UTC+2)", () => {
        let latest: Value | undefined;
        render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity({ timing: "", frequency: "", hours: { f1: "6" } })] }] }} onValue={(next) => { latest = next; }} />);
        openTile("Operational", undefined, "Weave");
        // (Nothing chosen yet: no Frequency, no End date, no hours to type.)
        expect(screen.queryByRole("button", { name: /^Activity 1 frequency/ })).toBeNull();
        expect(screen.queryByLabelText("Activity 1 hours of Ann")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 timing/ }));
        fireEvent.click(screen.getByRole("option", { name: "Routine" }));
        expect(latest!.activities[0].activities[0]).toMatchObject({ timing: "routine", endDate: "" });
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 frequency/ }));
        fireEvent.click(screen.getByRole("option", { name: "Weekly" }));
        expect(latest!.activities[0].activities[0].frequency).toBe("weekly");
        expect((screen.getByLabelText("Activity 1 hours of Ann") as HTMLInputElement).title).toBe("Hours a week");
        expect(screen.queryByRole("textbox", { name: "Activity 1 end date" })).toBeNull();
        expect(topDialog().textContent).toContain("Total: 06:00 hours a week, about 26:00 hours a month");
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 timing/ }));
        fireEvent.click(screen.getByRole("option", { name: "One-off" }));
        expect(latest!.activities[0].activities[0]).toMatchObject({ timing: "one-off", frequency: "", endDate: "2027-03-01" });
        // (Its Start and End, one period: "1 Mar 2027" in words beside the calendar; pressing two days books them.)
        expect(screen.getByRole("button", { name: "Activity 1 dates: 1 Mar 2027" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Activity 1 dates: 1 Mar 2027" }));
        const popup = screen.getByRole("dialog", { name: "Activity 1 dates" });
        fireEvent.click(within(popup).getByRole("button", { name: /^3\b/ }));
        fireEvent.click(within(popup).getByRole("button", { name: /^5\b/ }));
        expect(latest!.activities[0].activities[0]).toMatchObject({ startDate: "2027-03-03", endDate: "2027-03-05" });
    });

    it("a Routine has no Completed tick: Ended On a date that has passed, it is Completed, its End date the one field it keeps (owner, 2026-12-28 12:01 UTC+2)", () => {
        let latest: Value | undefined;
        render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity({ timing: "routine", frequency: "weekly", startDate: "2020-01-01", hours: { f1: "6" } })] }] }} onValue={(next) => { latest = next; }} />);
        openTile("Operational", undefined, "Weave");
        expect(screen.queryByLabelText("Activity 1 completed")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 ends/ }));
        fireEvent.click(screen.getByRole("option", { name: "On a date" }));
        // (Its End date starts as its Start date, long past: Completed, frozen, the End date the one box left.)
        expect(latest!.activities[0].activities[0]).toMatchObject({ endsOn: "date", endDate: "2020-01-01", completed: true });
        expect(screen.queryByRole("button", { name: /^Activity 1 ends/ })).toBeNull();
        const end = screen.getByRole("textbox", { name: "Activity 1 end date" });
        fireEvent.change(end, { target: { value: "01/01/2099" } });
        fireEvent.blur(end);
        expect(latest!.activities[0].activities[0]).toMatchObject({ endsOn: "date", endDate: "2099-01-01", completed: false });
        expect(screen.getByRole("button", { name: /^Activity 1 ends/ })).toBeTruthy();
        // (A routine saved with the old tick stays Completed; a later End date brings it back.)
        expect(asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [{ id: "x", timing: "routine", frequency: "weekly", startDate: "2020-01-01", completed: true }] }] }).activities[0].activities[0].completed).toBe(true);
        expect(asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [{ id: "x", timing: "routine", frequency: "weekly", startDate: "2020-01-01", endsOn: "date", endDate: "2099-01-01", completed: true }] }] }).activities[0].activities[0].completed).toBe(false);
    });

    it("a Routine Starts with the Opening Date, the Plan Start or On a date (owner, 2026-12-18 10:27 UTC+2), and follows the Opening Date when it moves", () => {
        let latest: Value | undefined;
        const initial = { ...base(), activities: [{ id: "operational", name: "", activities: [activity({ timing: "routine", frequency: "weekly", hours: { f1: "6" } })] }] };
        const { rerender } = render(<Harness openingDate="2027-06-01" initial={initial} onValue={(next) => { latest = next; }} />);
        openTile("Operational", undefined, "Weave");
        expect(screen.getByRole("textbox", { name: "Activity 1 start date" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 starts/ }));
        fireEvent.click(screen.getByRole("option", { name: "Opening Date" }));
        expect(latest!.activities[0].activities[0]).toMatchObject({ startsOn: "opening", startDate: "2027-06-01" });
        expect(screen.queryByRole("textbox", { name: "Activity 1 start date" })).toBeNull();
        rerender(<Harness openingDate="2027-07-01" initial={initial} onValue={(next) => { latest = next; }} />);
        expect(latest!.activities[0].activities[0].startDate).toBe("2027-07-01");
        fireEvent.click(screen.getByRole("button", { name: /^Activity 1 starts/ }));
        fireEvent.click(screen.getByRole("option", { name: "On a date" }));
        expect(latest!.activities[0].activities[0].startsOn).toBeUndefined();
        expect(asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [{ id: "x", timing: "one-off", startsOn: "plan", startDate: "2027-03-01", endDate: "2027-03-02" }] }] }).activities[0].activities[0].startsOn).toBeUndefined();
    });

    it("a One-off has no Completed tick: it is Completed once its End date has passed (owner, 2026-12-18 10:37 UTC+2)", () => {
        const read = asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [
            { id: "x", timing: "one-off", startDate: "2020-01-01", endDate: "2020-01-31", completed: false },
            { id: "y", timing: "one-off", startDate: "2999-01-01", endDate: "2999-01-31", completed: true }
        ] }] }).activities[0].activities;
        expect(read.map(entry => entry.completed)).toEqual([true, false]);
        render(<Harness initial={{ ...base(), activities: [{ id: "operational", name: "", activities: [activity({ timing: "one-off", frequency: "", startDate: "2999-01-01", endDate: "2999-01-31" })] }] }} />);
        openTile("Operational", undefined, "Weave");
        expect(screen.queryByLabelText("Activity 1 completed")).toBeNull();
    });

    it("reads a card saved before as a one-off when it has an End date, else a monthly routine, so no figure moves", () => {
        const read = asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [
            { id: "x", name: "Old monthly", startDate: "2027-03-01", endDate: "", hours: { f1: "12" } },
            { id: "y", name: "Old dated", startDate: "2027-03-01", endDate: "2027-05-31", hours: { f1: "30" } }
        ] }] }).activities[0].activities;
        expect(read[0]).toMatchObject({ timing: "routine", frequency: "monthly", endDate: "" });
        expect(read[1]).toMatchObject({ timing: "one-off", frequency: "", endDate: "2027-05-31" });
        expect(steadyActivityHours({ activities: [{ activities: [{ ...read[0], timing: "routine", frequency: "weekly", hours: { f1: "6" }, performerIds: ["f1"] }] }], offering: { activities: [] } }).f1).toBeCloseTo(26, 5);
    });

    it("keeps only numbers when an activity is read", () => {
        const read = asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [activity({ hours: { f1: "12", f2: "abc", f3: "" } })] }] });
        expect(read.activities[0].activities[0].hours).toEqual({ f1: "12" });
        expect(asBusinessCapabilityValue({ activities: [{ id: "operational", name: "", activities: [activity()] }] }).activities[0].activities[0]).not.toHaveProperty("hours");
    });
});
