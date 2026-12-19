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

    it("lists each person's activities, tasks by Due day and leave on one page, the Plan, one card a person", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual(["Plan", "Log", "Overview"]);
        const maya = document.querySelector<HTMLElement>(".taskbook-card")!;
        expect(within(maya).getByRole("heading").textContent).toBe("Maya Chen");
        expect(within(maya).getAllByLabelText(/^Maya Chen task \d+ title/).map(box => (box as HTMLInputElement).value)).toEqual([
            "File the 2026 confirmation statement", "Book the Handmade Chelsea stand for 2027", "File the 2027 confirmation statement"
        ]);
        expect(within(maya).getAllByLabelText(/^Maya Chen leave \d+ kind/)).toHaveLength(6);
        expect([...maya.querySelectorAll(".taskbook-group .fold-head-name")].map(head => head.textContent)).toEqual(["Activities", "Tasks", "Leave"]);
        // (A group folds by its arrow; the Opening Hours & Sessions are folded at first.)
        act(() => { fireEvent.click(within(maya).getByRole("button", { name: "Minimise Leave of Maya Chen" })); });
        expect(within(maya).queryAllByLabelText(/^Maya Chen leave \d+ kind/)).toHaveLength(0);
        expect(document.querySelector(".taskbook-opening-hours #taskbook-opening-hours-body")).toBeNull();
    });

    it("saves a new task on the person, and the Calendar shows it on its Due day", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        const oliver = document.querySelectorAll<HTMLElement>(".taskbook-card")[1];
        act(() => { fireEvent.click(within(oliver).getByText("+ Add Task")); });
        const boxes = within(oliver).getAllByLabelText(/^Oliver Grant task \d+ title/).filter(box => (box as HTMLInputElement).value === "");
        expect(boxes).toHaveLength(1);
        act(() => { fireEvent.change(boxes[0], { target: { value: "Order the spring yarn" } }); });
        OrganizationService.flushPendingWrites();
        const saved = taskbookPeople(id).find(person => person.name === "Oliver Grant")!.tasks;
        expect(saved.map(task => task.name)).toContain("Order the spring yarn");
        expect(getCalendarTasks(id).some(task => task.kind === "task" && task.name === "Oliver Grant: Order the spring yarn")).toBe(true);
    });

    it("ticks a task Done, and the funnel can leave the done ones out", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        const maya = document.querySelector<HTMLElement>(".taskbook-card")!;
        const ticks = within(maya).getAllByRole("checkbox", { name: "Done" });
        expect(ticks.map(tick => (tick as HTMLInputElement).checked)).toEqual([true, false, false]);
        act(() => { fireEvent.click(ticks[1]); });
        expect(taskbookPeople(id)[0].tasks.find(task => task.id === "task-maya-chelsea-2027")?.done).toBe(true);
    });

    it("reads the people where their rows always were: the founders' own card values", () => {
        const people = taskbookPeople(id);
        expect(people.map(person => [person.name, person.group, person.leave.length])).toEqual([["Maya Chen", "Founder", 6], ["Oliver Grant", "Founder", 6]]);
    });
    it("shows the Opening Hours and each person's activities with their rhythm and start time on the Plan", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours & Sessions" }));
        const opening = document.querySelector<HTMLElement>(".taskbook-opening-hours")!;
        expect(within(opening).getByLabelText("Usual Hours from")).toHaveProperty("value", "09:00");
        expect(within(opening).getByLabelText("Saturday from")).toHaveProperty("value", "10:00");
        expect(within(opening).queryByLabelText("Sunday from")).toBeNull();
        const oliver = document.querySelector<HTMLElement>("[data-anchor='founder-z2jgpf8v']")!;
        expect(within(oliver).getByLabelText("Oliver Grant usual start")).toHaveProperty("value", "09:00");
        expect(within(oliver).getByRole("button", { name: "Open Pack and send orders" }).textContent).toBe("Weekly, 2.40 hours");
        expect(within(oliver).getByLabelText("Pack and send orders start time for Oliver Grant")).toHaveProperty("value", "11:00");
        // (A Start Time of its own is saved on the activity; one equal to the Usual Start follows it.)
        fireEvent.change(within(oliver).getByLabelText("Pack and send orders start time for Oliver Grant"), { target: { value: "13:00" } });
        const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
        expect(post.startTimes).toEqual({ "founder-z2jgpf8v": "13:00" });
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
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours & Sessions" }));
            const oliver = document.querySelector<HTMLElement>("[data-anchor='founder-z2jgpf8v']")!;
            expect(within(oliver).getByLabelText("Pack and send orders for Oliver Grant hours on Monday")).toHaveProperty("value", "0.62");
            expect(within(oliver).getByLabelText("Monthly bookkeeping for Oliver Grant key day: First working day")).toBeTruthy();
            fireEvent.change(within(oliver).getByLabelText("Pack and send orders for Oliver Grant hours on Tuesday"), { target: { value: "0.5" } });
            const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
            expect(post.placements?.["founder-z2jgpf8v"].days).toEqual({ mon: "0.62", tue: "0.5", wed: "0.61", thu: "0.28", fri: "0.61" });
            expect(within(oliver).getAllByText("2.62 of 2.40 hours placed").length).toBe(1);
            const sessions = document.querySelector<HTMLElement>(".taskbook-sessions")!;
            expect(within(sessions).getByRole("checkbox", { name: "By Turn" })).toHaveProperty("checked", true);
        } finally {
            vi.useRealTimers();
        }
        // (Friday 1 January 2027 is New Year's Day: the bookkeeping moves to the next working day, Saturday 2 January (the studio opens on Saturdays), from its
        // own Start Time for Oliver and the day's opening for the accountant; the workshop Saturdays go to one of them a week.)
        const days = taskbookPlanDays(id, "2027-01-01", "2027-01-10");
        expect(days.filter(day => day.activityId === "activity-lm-bookkeeping").map(day => [day.personId, day.date, day.start, day.end])).toEqual([["founder-z2jgpf8v", "2027-01-02", "10:00", "13:00"], ["professional-accountant", "2027-01-02", "10:00", "15:00"]]);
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
            expect(calendar.find(task => task.date === "2026-12-21" && task.name === "Oliver Grant: Pack and send orders")?.label).toBe("11:00 to 11:37");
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
            expect(within(timeline).getAllByRole("rowheader").map(cell => cell.textContent)).toEqual(["Organisation", "Maya Chen", "Oliver Grant", "Accountant – Hale & Co"]);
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
        expect(placementText(find("activity-lm-ig-make"), "founder-z2jgpf8v")).toBe("Monday 0.92 hours, Tuesday 2.42 hours, Wednesday 1.42 hours, Thursday 0.42 hours, Friday 0.42 hours, Saturday 0.42 hours, from 10:00");
        expect(placementText(find("activity-lm-bookkeeping"), "founder-z2jgpf8v")).toBe("First working day, from 10:00");
    });

});
