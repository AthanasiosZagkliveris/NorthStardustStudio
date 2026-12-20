import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import Taskbook from "./Taskbook";
import { OrganizationService, type OrganizationDocument } from "../../services/OrganizationService";
import { taskbookActivities, taskbookLog, taskbookOverview, taskbookPeople, taskbookPlanDays, saveActivityPlacement } from "../../services/TaskbookService";
import { placementText } from "../../framework/engine/capability/activityPlacement";
import { MemoryRouter } from "react-router-dom";
import { asBusinessCapabilityValue } from "../../framework/engine/answers/AnswerUtils";
import { steadyActivityHours } from "../../framework/engine/capability/activityHours";
import { getCalendarTasks } from "../../services/CalendarTaskService";
import lumen from "../../data/examples/lumen-and-loom-studio.json";

/* THE TASKBOOK (the Workbook's section after the Review; owner, 2026-12-17; Workbook spec, "The section: Taskbook"): each person's tasks and leave, kept on
   their card value, on the Calendar. */

let id = "";

beforeEach(() => {
    OrganizationService.flushPendingWrites();
    localStorage.clear();
    const document = JSON.parse(JSON.stringify(lumen)) as OrganizationDocument;
    localStorage.setItem("northstardust-organizations", JSON.stringify([{ id: document.id, name: document.name, createdAt: document.createdAt }]));
    OrganizationService.saveDocument(document);
    OrganizationService.flushPendingWrites();
    OrganizationService.setSelected(document.id);
    id = document.id;
});

afterEach(cleanup);

describe("the Taskbook", () => {

    it("arranges the organisation's work on one Plan: sections by frequency, empty ones hidden, then Leave and the Opening Hours", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual(["Plan", "Log", "Overview"]);
        const plan = document.querySelector<HTMLElement>(".taskbook-planner")!;
        expect([...plan.querySelectorAll(".taskbook-group > .taskbook-section-head .fold-head-name, .taskbook-group > .fold-head .fold-head-name")].map(head => head.textContent)).toEqual(["Weekly", "Monthly", "Events & one-time", "Leave"]);
        act(() => { fireEvent.click(within(plan).getByRole("button", { name: "Maximise Weekly" })); });
        expect(within(plan).getByRole("button", { name: "Open Pack and send orders" }).textContent).toContain("Pack and send orders: 2.40 Hrs");
    });

    it("opens an activity into a person's rows, and a lowered Total Hrs leaves the rest on a row directly below", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Open Pack and send orders" })); });
        const row = document.querySelector<HTMLElement>("[data-activity='activity-lm-shop']")!;
        expect(within(row).getByLabelText("Pack and send orders for Oliver Grant row 1 Total Hrs")).toHaveProperty("value", "0.62");
        expect(within(row).getByText("Placed 2.40 of 2.40 Hrs")).toBeTruthy();
        act(() => { fireEvent.change(within(row).getByLabelText("Pack and send orders for Oliver Grant row 1 Total Hrs"), { target: { value: "0.3" } }); });
        expect(within(row).getByLabelText("Pack and send orders for Oliver Grant row 2 Total Hrs")).toHaveProperty("value", "0.32");
        const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
        expect(post.placements?.["founder-z2jgpf8v"].slots?.map(slot => [slot.day ?? "", slot.hours])).toEqual([["mon", "0.3"], ["", "0.32"], ["tue", "0.28"], ["wed", "0.61"], ["thu", "0.28"], ["fri", "0.61"]]);
    });

    it("keeps the people's tasks as One-off Activity cards on their dates", () => {
        const activities = taskbookActivities(id)!.people.find(person => person.name === "Maya Chen")!.activities;
        // (The one done in March 2026 has passed its End date: Completed, so it leaves the Plan.)
        expect(activities.filter(activity => activity.id.startsWith("activity-task-")).map(activity => [activity.name, activity.timing, activity.endDate])).toEqual([
            ["Book the Handmade Chelsea stand for 2027", "one-off", "2027-01-29"], ["File the 2027 confirmation statement", "one-off", "2027-03-02"]
        ]);
    });

    it("reads the people where their rows always were: the founders' own card values", () => {
        const people = taskbookPeople(id);
        expect(people.map(person => [person.name, person.group, person.leave.length])).toEqual([["Maya Chen", "Founder", 6], ["Oliver Grant", "Founder", 6]]);
    });
    it("shows the Opening Hours, folded at first, with the shop-hours law in its \"i\"", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        expect(document.querySelector(".taskbook-opening-hours #taskbook-opening-hours-body")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours" }));
        const opening = document.querySelector<HTMLElement>(".taskbook-opening-hours")!;
        expect(within(opening).getByLabelText("Usual Hours from")).toHaveProperty("value", "09:00");
        expect(within(opening).getByLabelText("Saturday from")).toHaveProperty("value", "10:00");
        expect(within(opening).queryByLabelText("Sunday from")).toBeNull();
        expect(screen.getByRole("button", { name: "Opening Hours: what this means" })).toBeTruthy();
    });

    it("counts a Daily routine on every open day, and a Completed routine up to the day it Ended on", () => {
        const base = asBusinessCapabilityValue({});
        const activity = { ...base.offering.activities[0], id: "a", name: "Emails", performerIds: ["p"], timing: "routine" as const, frequency: "daily", startDate: "2026-01-01", endDate: "", completed: false, hours: { p: "1" } };
        const capability = { ...base, offering: { ...base.offering, activities: [activity] } };
        expect(steadyActivityHours(capability).p).toBeCloseTo(21.67, 2);
        const six = { ...capability, openingHours: { from: "09:00", to: "17:00", special: [], openOnHolidays: false, days: { mon: { open: true, from: "", to: "" }, tue: { open: true, from: "", to: "" }, wed: { open: true, from: "", to: "" }, thu: { open: true, from: "", to: "" }, fri: { open: true, from: "", to: "" }, sat: { open: true, from: "10:00", to: "15:00" }, sun: { open: false, from: "", to: "" } } } };
        expect(steadyActivityHours(six).p).toBeCloseTo(26, 2);
        expect(steadyActivityHours({ ...capability, offering: { ...base.offering, activities: [{ ...activity, completed: true, endDate: "2026-03-10" }] } }).p).toBeUndefined();
    });


    it("places a weekly routine's hours on its weekdays, a monthly one on its key day, and the workshop each Saturday by turn", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
            expect(post.placements?.["founder-z2jgpf8v"].days).toEqual({ mon: "0.62", tue: "0.28", wed: "0.61", thu: "0.28", fri: "0.61" });
        } finally {
            vi.useRealTimers();
        }
        // (Friday 1 January 2027 is New Year's Day: the accountant's bookkeeping moves to the next working day, Saturday 2 January (the studio opens on Saturdays),
        // from the day's opening; Oliver's is arranged on the First Tuesday, 5 January, laid after the work already in that time (never the same time twice), so it
        // is split around his morning's work and stays inside the opening hours; the workshop Saturdays go to one of them a week.)
        const days = taskbookPlanDays(id, "2027-01-01", "2027-01-10");
        expect(days.filter(day => day.activityId === "activity-lm-bookkeeping").map(day => [day.personId, day.date, day.start, day.end])).toEqual([["professional-accountant", "2027-01-02", "10:00", "15:00"], ["founder-z2jgpf8v", "2027-01-05", "09:30", "10:00"], ["founder-z2jgpf8v", "2027-01-05", "12:42", "15:12"]]);
        expect(days.some(day => day.activityId === "activity-lm-bookkeeping" && day.pastClosing)).toBe(false);
        expect(days.filter(day => day.kind === "session").map(day => [day.date, day.hours])).toEqual([["2027-01-02", 5], ["2027-01-09", 5]]);
        expect(new Set(days.filter(day => day.kind === "session").map(day => day.personId)).size).toBe(2);
    });

    it("writes each passed day into the Log once, so a later change to the plan never rewrites it", () => {
        const first = taskbookLog(id, "2026-12-18");
        expect(first.loggedTo).toBe("2026-12-17");
        const thursday = first.records.filter(record => record.date === "2026-12-17" && record.personId === "founder-z2jgpf8v" && record.kind === "activity");
        expect(thursday.find(record => record.ref === "activity-lm-care")).toMatchObject({ planned: 0.5, hours: "0.5", start: "09:00", end: "09:30", done: true });
        saveActivityPlacement(id, "activity-lm-care", "founder-z2jgpf8v", { days: { thu: "2" } });
        const again = taskbookLog(id, "2026-12-18");
        expect(again.records.length).toBe(first.records.length);
        expect(again.records.find(record => record.date === "2026-12-17" && record.ref === "activity-lm-care")?.planned).toBe(0.5);
        // (The next day adds that day only, with the plan as it stands.)
        const next = taskbookLog(id, "2026-12-19");
        expect(next.records.find(record => record.date === "2026-12-18" && record.ref === "activity-lm-care")).toBeUndefined();
    });

    it("shows the Log's records to edit, and each placed day on the Calendar", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            fireEvent.click(screen.getByRole("tab", { name: "Log" }));
            const oliver = document.querySelector<HTMLElement>("[data-anchor='founder-z2jgpf8v']")!;
            const hours = within(oliver).getByLabelText("Pack and send orders on Thu 17 Dec 2026 for Oliver Grant hours worked");
            fireEvent.change(hours, { target: { value: "0.75" } });
            expect(taskbookLog(id, "2026-12-18").records.find(record => record.date === "2026-12-17" && record.ref === "activity-lm-shop")?.hours).toBe("0.75");
            fireEvent.click(within(oliver).getByRole("button", { name: /Record/ }));
            expect(taskbookLog(id, "2026-12-18").records.filter(record => record.kind === "added" && record.personId === "founder-z2jgpf8v").map(record => record.date)).toEqual(["2026-12-17"]);
            const calendar = getCalendarTasks(id).filter(task => task.kind === "activity");
            expect(calendar.find(task => task.date === "2026-12-21" && task.name === "Oliver Grant: Pack and send orders")?.label).toBe("11:25 to 12:02");
            expect(calendar.find(task => task.date === "2026-12-17" && task.name === "Oliver Grant: Pack and send orders")?.label).toBe("Done, 0.75 h");
        } finally {
            vi.useRealTimers();
        }
    });


    it("keeps the example's edited records and writes the other days around them", () => {
        const log = taskbookLog(id, "2026-12-18");
        const pack = log.records.filter(record => record.date === "2026-11-27" && record.ref === "activity-lm-shop");
        expect(pack.map(record => [record.hours, record.note])).toEqual([["2.25", "Black Friday: 9 throws to pack, and two trips to the post office."]]);
        expect(log.records.some(record => record.date === "2026-11-26" && record.ref === "activity-lm-shop")).toBe(true);
    });

    it("shows the organisation on a linear timeline: a row a person, zoomed by Week, Month, Quarter or Year, moved by the arrows, any period by From and To", () => {
        taskbookLog(id, "2026-12-18");
        const overview = taskbookOverview(id, "2026-11-01", "2026-12-31", "2026-12-18")!;
        const christmas = overview.days.find(day => day.date === "2026-12-25")!;
        expect([christmas.closed, christmas.holiday]).toEqual([true, "Christmas Day"]);
        const market = overview.days.find(day => day.date === "2026-11-28")!;
        expect(market.entries.find(entry => entry.kind === "added")).toMatchObject({ personId: "founder-3aux8uyh", done: 6 });
        const monday = overview.days.find(day => day.date === "2026-12-21")!;
        expect(monday.open["founder-z2jgpf8v"]).toBe(8);
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
            const timeline = screen.getByRole("grid", { name: "Timeline from Tue 1 Dec 2026 to Thu 31 Dec 2026" });
            expect(within(timeline).getAllByRole("rowheader").map(cell => cell.textContent)).toEqual(["Organisation", "Maya Chen", "Oliver Grant", "Accountant – Hale & Co", "Second-hand floor looms"]);
            fireEvent.click(within(timeline).getByRole("gridcell", { name: /^Oliver Grant, Mon 21 Dec 2026:/ }));
            const day = document.querySelector<HTMLElement>(".taskbook-overview-day")!;
            expect(within(day).getByRole("heading").textContent).toBe("Mon 21 Dec 2026");
            expect(within(day).getByText("Pack and send orders")).toBeTruthy();
            // (The arrows move a month; Year shows a column a week; a week pressed zooms to it; From and To choose a period.)
            fireEvent.click(screen.getByRole("button", { name: "Next month" }));
            expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("Timeline from Fri 1 Jan 2027 to Sun 31 Jan 2027");
            fireEvent.click(screen.getByRole("button", { name: "Today" }));
            fireEvent.click(screen.getByRole("button", { name: /^Timeline zoom/ }));
            fireEvent.click(screen.getByRole("option", { name: "Year" }));
            expect(screen.getByRole("grid").getAttribute("data-unit")).toBe("week");
            fireEvent.click(within(screen.getByRole("grid")).getByRole("gridcell", { name: /^Maya Chen, Mon 14 Dec 2026 to Sun 20 Dec 2026:/ }));
            expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("Timeline from Mon 14 Dec 2026 to Sun 20 Dec 2026");
        } finally {
            vi.useRealTimers();
        }
    });

    it("says where an activity's hours go in one line for its card", () => {
        const oliver = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!;
        const find = (activity: string) => oliver.activities.find(entry => entry.id === activity)!;
        expect(placementText(find("activity-lm-ig-make"), "founder-z2jgpf8v")).toBe("Monday 0.92 hours, Tuesday 2.42 hours, Wednesday 1.42 hours, Thursday 0.42 hours, Friday 0.84 hours, from 10:00");
        // (Arranged in the Taskbook's rows: each row's day, its Hrs and its own Start.)
        expect(placementText(find("activity-lm-bookkeeping"), "founder-z2jgpf8v")).toBe("First Tuesday 3 hours");
    });


    it("draws Daily to Annually as a typical day, week or month, never a date (owner, 2026-12-20)", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const week = document.querySelector<HTMLElement>("[data-grid='weekly']")!;
        expect([...week.querySelectorAll(".time-grid-head > span:first-child")].map(head => head.textContent)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
        expect(within(week).queryByRole("button", { name: /Previous|Next week/ })).toBeNull();
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Monthly" })); });
        const month = document.querySelector<HTMLElement>("[data-grid='monthly']")!;
        expect([...month.querySelectorAll(".time-grid-head > span:first-child")].map(head => head.textContent)).toEqual(["First working day", "First Tuesday", "Second Wednesday", "Last Friday"]);
    });

    it("lists a person's Leave by kind, numbered under it, each row's days and the year's total; earlier years are the Log's", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Leave" })); });
        const maya = document.querySelector<HTMLElement>("[data-group='leave'] [data-anchor='founder-cnwm32cw']") ?? document.querySelectorAll<HTMLElement>("[data-group='leave'] .taskbook-person-rows")[0];
        expect(within(maya).getAllByText("Holiday")).toHaveLength(1);
        const rows = maya.querySelectorAll(".taskbook-leave-row");
        expect(rows.length).toBeGreaterThan(0);
        expect(rows[0].querySelector(".taskbook-leave-days")?.textContent).toMatch(/^\d+ days?$/);
        expect(within(maya).getAllByText(/^Total in \d{4}: /)[0].textContent).toMatch(/^Total in \d{4}: \d+ days?$/);
        const year = new Date().getUTCFullYear() + "-01-01";
        const earlier = taskbookPeople(id)[0].leave.filter(row => (row.to || row.from) < year).length;
        expect(rows.length).toBe(taskbookPeople(id)[0].leave.length - earlier);
    });
});
