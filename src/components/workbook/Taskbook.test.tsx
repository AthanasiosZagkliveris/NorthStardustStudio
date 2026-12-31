import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import Taskbook from "./Taskbook";
import SaveStatus from "../shell/SaveStatus";
import { BreaksParts } from "./TaskbookActivities";
import { newBreaks } from "../../framework/engine/capability/taskbookBreaks";
import { breakRuleOf } from "../../framework/engine/legal/BreakRules";
import { OrganizationService, type OrganizationDocument } from "../../services/OrganizationService";
import { taskbookActivities, taskbookLog, taskbookOverview, taskbookPeople, taskbookPlanDays, taskbookPlanBlocks, saveActivityPlacement } from "../../services/TaskbookService";
import { MemoryRouter } from "react-router-dom";
import { asBusinessCapabilityValue } from "../../framework/engine/answers/AnswerUtils";
import { steadyActivityHours } from "../../framework/engine/capability/activityHours";
import { getCalendarTasks } from "../../services/CalendarTaskService";
import lumen from "../../data/examples/lumen-and-loom-studio.json";
import quillfield from "../../data/examples/quillfield-automation-llc.json";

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
        expect([...plan.querySelectorAll(".taskbook-group > .taskbook-section-head .fold-head-name, .taskbook-group > .fold-head .fold-head-name")].map(head => head.textContent)).toEqual(["Weekly", "Monthly", "Quarterly", "Annually", "Events & one-time", "Leave"]);
        act(() => { fireEvent.click(within(plan).getByRole("button", { name: "Maximise Weekly" })); });
        expect(within(plan).getByRole("button", { name: "Open Pack and send orders" }).textContent).toContain("Pack and send orders: 01:30 Hrs");
    });

    it("opens an activity into a person's rows, and a lowered Total Hrs leaves the rest on a row directly below", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Open Pack and send orders" })); });
        const row = document.querySelector<HTMLElement>("[data-activity='activity-lm-shop']")!;
        expect(within(row).getByLabelText("Pack and send orders for Oliver Grant row 1 Total Hrs")).toHaveProperty("value", "00:50");
        // (All of it placed: no line; owner, 2026-12-21: "only if was missing some time, should be presented as a warning".)
        expect(row.querySelector(".taskbook-warning")).toBeNull();
        act(() => { fireEvent.change(within(row).getByLabelText("Pack and send orders for Oliver Grant row 1 Total Hrs"), { target: { value: "00:20" } }); });
        expect(within(row).getByLabelText("Pack and send orders for Oliver Grant row 2 Total Hrs")).toHaveProperty("value", "00:30");
        const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
        expect(post.placements?.["founder-z2jgpf8v"].slots?.map(slot => [slot.day ?? "", slot.hours])).toEqual([["tue", "0.3333"], ["", "0.5"], ["fri", "0.6667"]]);
        // (A row taken away leaves time not placed: said as a warning, in hours and minutes.)
        act(() => { fireEvent.click(within(row).getByRole("button", { name: "Remove Pack and send orders for Oliver Grant row 2" })); });
        expect(row.querySelector(".taskbook-warning")?.textContent).toBe("00:30 Hrs of the card's 01:30 Hrs not placed yet");
    });

    it("keeps the people's tasks as One-off Activity cards on their dates", () => {
        const activities = taskbookActivities(id)!.people.find(person => person.name === "Maya Chen")!.activities;
        // (The one done in March 2026 has passed its End date: Completed, so it leaves the Plan.)
        expect(activities.filter(activity => activity.id.startsWith("activity-task-")).map(activity => [activity.name, activity.timing, activity.endDate])).toEqual([
            ["Book the Handmade Chelsea stand for 2027", "one-off", "2027-01-29"]
        ]);
    });

    it("reads the people where their rows always were: the founders' own card values", () => {
        const people = taskbookPeople(id);
        expect(people.map(person => [person.name, person.group, person.leave.length])).toEqual([["Maya Chen", "Founder", 5], ["Oliver Grant", "Founder", 5]]);
    });
    it("shows the Opening Hours, folded at first, with the shop-hours law in its \"i\"", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        expect(document.querySelector(".taskbook-opening-hours #taskbook-opening-hours-body")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours" }));
        const opening = document.querySelector<HTMLElement>(".taskbook-opening-hours")!;
        expect(within(opening).getByLabelText("Usual Hours from")).toHaveProperty("value", "09:00");
        expect(within(opening).getByLabelText("Saturday from")).toHaveProperty("value", "10:00");
        // (Sunday closed: its tick off and no hours: only a ticked day has opening hours (owner, 2026-12-21: "only ticked (active) days should get opening hours").)
        expect(within(opening).getByLabelText("Sunday open")).toHaveProperty("checked", false);
        expect(within(opening).queryByLabelText("Sunday from")).toBeNull();
        // (The public holidays, each with its date, closed until ticked.)
        expect(within(opening).getByText("Public Holidays")).toBeTruthy();
        expect(within(opening).getByLabelText("Christmas Day open")).toHaveProperty("checked", false);
        expect(screen.getByRole("button", { name: "Opening Hours: what this means" })).toBeTruthy();
    });

    it("counts a Daily routine on every open day, and a Completed routine up to the day it Ended on", () => {
        const base = asBusinessCapabilityValue({});
        const activity = { ...base.offering.activities[0], id: "a", name: "Emails", performerIds: ["p"], timing: "routine" as const, frequency: "daily", startDate: "2026-01-01", endDate: "", completed: false, hours: { p: "1" } };
        const capability = { ...base, offering: { ...base.offering, activities: [activity] } };
        expect(steadyActivityHours(capability).p).toBeCloseTo(21.67, 2);
        const six = { ...capability, openingHours: { from: "09:00", to: "17:00", special: [], openOnHolidays: false, holidays: {}, days: { mon: { open: true, from: "", to: "" }, tue: { open: true, from: "", to: "" }, wed: { open: true, from: "", to: "" }, thu: { open: true, from: "", to: "" }, fri: { open: true, from: "", to: "" }, sat: { open: true, from: "10:00", to: "15:00" }, sun: { open: false, from: "", to: "" } } } };
        expect(steadyActivityHours(six).p).toBeCloseTo(26, 2);
        expect(steadyActivityHours({ ...capability, offering: { ...base.offering, activities: [{ ...activity, completed: true, endDate: "2026-03-10" }] } }).p).toBeUndefined();
    });


    it("places a weekly routine's hours on its weekdays, a monthly one on its key day, and the workshop each Saturday with both founders, Maya for its 5 hours and Oliver for 2 of them (owner, 2026-12-31)", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            const post = taskbookActivities(id)!.people.find(person => person.id === "founder-z2jgpf8v")!.activities.find(activity => activity.id === "activity-lm-shop")!;
            // (Arranged as a planner would: each activity one block a day, one after the other (owner, 2026-12-21: "gather all the same activities in a day together").)
            expect(post.placements?.["founder-z2jgpf8v"].slots?.map(slot => [slot.day, slot.hours, slot.start])).toEqual([["tue", "0.8333", "10:30"], ["fri", "0.6667", "09:20"]]);
        } finally {
            vi.useRealTimers();
        }
        // (Oliver's bookkeeping is arranged on the First Tuesday, 5 January, from 14:00, after his morning's work and the 13:30 to 14:00 break, in one block; the accountant, a partner, is not
        // in the Taskbook (owner, 2026-12-21); the workshop Saturdays go to one of the founders a week.)
        const days = taskbookPlanDays(id, "2027-01-01", "2027-01-10");
        expect(days.filter(day => day.activityId === "activity-lm-bookkeeping").map(day => [day.personId, day.date, day.start, day.end])).toEqual([["founder-z2jgpf8v", "2027-01-05", "14:00", "17:00"]]);
        expect(days.some(day => day.activityId === "activity-lm-bookkeeping" && day.pastClosing)).toBe(false);
        // (The yarn and frames are ordered on the Third Tuesday, 19 January, at the end of Oliver's day: the throws' Suppliers & stock 1:00 and the workshops' 0:30, his weaving shortened by the
        // 1:30 they take, so the day ends at the 17:30 closing (owner, 2026-12-27: "lets set a specific day per month for the orders").)
        const third = taskbookPlanDays(id, "2027-01-19", "2027-01-19").filter(day => day.personId === "founder-z2jgpf8v" && day.hours > 0);
        expect(third.filter(day => day.activityId === "activity-lm-studio-admin" || day.activityId === "activity-lm-ws-stock").map(day => [day.activityId, day.start, day.end])).toEqual([["activity-lm-studio-admin", "16:00", "17:00"], ["activity-lm-ws-stock", "17:00", "17:30"]]);
        expect(third.some(day => day.pastClosing || day.notPlaced)).toBe(false);
        // (The throws sold online are packed and posted from the opening, on Tuesday and Friday before the Post Office's 12:00 cut-off (owner, 2026-12-27: "Do not forget to place the
        // packing and sending days"); a bank holiday or a closed week skips the day.)
        const opening = taskbookPlanDays(id, "2025-03-25", "2025-04-18").filter(day => day.activityId === "activity-lm-shop");
        expect(opening.map(day => [day.date, day.start, day.end, day.skipped ?? ""])).toEqual([["2025-04-01", "10:30", "11:20", ""], ["2025-04-04", "09:20", "10:00", ""], ["2025-04-08", "10:30", "11:20", ""], ["2025-04-11", "09:20", "10:00", ""], ["2025-04-15", "10:30", "11:20", ""], ["2025-04-18", "", "", "holiday"]]);
        // (Maya works the 5 hours of the class, Oliver 2 of them: he presses, inspects and labels the week's throws in his other 3 (owner, 2026-12-31: "During the class, by Oliver").)
        expect(days.filter(day => day.kind === "session").map(day => [day.date, day.hours])).toEqual([["2027-01-02", 5], ["2027-01-02", 2], ["2027-01-09", 5], ["2027-01-09", 2]]);
        expect(new Set(days.filter(day => day.kind === "session").map(day => day.personId)).size).toBe(2);
        // (No paid session on the free opening workshop's Saturday: the sessions run from the Deliver card's Start, 12 April 2025.)
        expect(taskbookPlanDays(id, "2025-04-05", "2025-04-12").filter(day => day.kind === "session").map(day => day.date)).toEqual(["2025-04-12", "2025-04-12"]);
    });

    it("opens without writing while it draws, so the header's saved signal is never updated mid-draw", () => {
        // (The Log is brought up to yesterday just after the first draw: writing it during the draw made React warn "Cannot update a component (SaveStatus)
        // while rendering a different component (Taskbook)". The saved signal is drawn first, as in the app's header; the document's own updates run first.)
        taskbookPeople(id);
        OrganizationService.flushPendingWrites();
        const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
        const view = render(<MemoryRouter><SaveStatus /></MemoryRouter>);
        view.rerender(<MemoryRouter><SaveStatus /><Taskbook organizationId={id} /></MemoryRouter>);
        const warnings = errors.mock.calls.map(call => String(call[0])).filter(text => text.includes("while rendering a different component"));
        errors.mockRestore();
        expect(warnings).toEqual([]);
        expect(taskbookLog(id).loggedTo).not.toBe("");
    });

    it("writes each passed day into the Log once, so a later change to the plan never rewrites it", () => {
        const first = taskbookLog(id, "2026-12-18");
        expect(first.loggedTo).toBe("2026-12-17");
        const wednesday = first.records.filter(record => record.date === "2026-12-16" && record.personId === "founder-z2jgpf8v" && record.kind === "activity");
        expect(wednesday.find(record => record.ref === "activity-lm-care")).toMatchObject({ planned: 0.33, hours: "0.33", start: "09:00", end: "09:20", done: true });
        saveActivityPlacement(id, "activity-lm-shop", "founder-z2jgpf8v", { days: { thu: "2" } });
        const again = taskbookLog(id, "2026-12-18");
        expect(again.records.length).toBe(first.records.length);
        expect(again.records.find(record => record.date === "2026-12-15" && record.ref === "activity-lm-shop")?.planned).toBe(0.83);
        // (The next day adds that day only, with the plan as it stands.)
        const next = taskbookLog(id, "2026-12-19");
        expect(next.records.find(record => record.date === "2026-12-18" && record.ref === "activity-lm-shop")).toBeUndefined();
    });

    it("shows the Log's records to edit, and each placed day on the Calendar", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            fireEvent.click(screen.getByRole("tab", { name: "Log" }));
            const oliver = document.querySelector<HTMLElement>("[data-anchor='founder-z2jgpf8v']")!;
            const hours = within(oliver).getByLabelText("Pack and send orders on Tue 15 Dec 2026 for Oliver Grant hours worked");
            fireEvent.change(hours, { target: { value: "01:00" } });
            expect(taskbookLog(id, "2026-12-18").records.find(record => record.date === "2026-12-15" && record.ref === "activity-lm-shop")?.hours).toBe("1");
            fireEvent.click(within(oliver).getByRole("button", { name: /Record/ }));
            expect(taskbookLog(id, "2026-12-18").records.filter(record => record.kind === "added" && record.personId === "founder-z2jgpf8v").map(record => record.date)).toEqual(["2026-12-17"]);
            const calendar = getCalendarTasks(id).filter(task => task.kind === "activity");
            expect(calendar.find(task => task.date === "2026-12-22" && task.name === "Oliver Grant: Pack and send orders")?.label).toBe("10:30 to 11:20");
            expect(calendar.find(task => task.date === "2026-12-15" && task.name === "Oliver Grant: Pack and send orders")?.label).toBe("Done, 1 h");
        } finally {
            vi.useRealTimers();
        }
    });


    it("keeps the example's edited records and writes the other days around them", () => {
        const log = taskbookLog(id, "2026-12-18");
        const pack = log.records.filter(record => record.date === "2026-11-27" && record.ref === "activity-lm-shop");
        expect(pack.map(record => [record.hours, record.note])).toEqual([["2.25", "Black Friday: 9 throws to pack, and two trips to the post office."]]);
        expect(log.records.some(record => record.date === "2026-11-24" && record.ref === "activity-lm-shop")).toBe(true);
    });

    it("shows the organisation on a linear timeline: a row a person, zoomed by Week, Month, Quarter or Year, moved by the arrows, any period by From and To", () => {
        taskbookLog(id, "2026-12-18");
        const overview = taskbookOverview(id, "2026-11-01", "2026-12-31", "2026-12-18")!;
        const christmas = overview.days.find(day => day.date === "2026-12-25")!;
        expect([christmas.closed, christmas.holiday]).toEqual([true, "Christmas Day"]);
        const market = overview.days.find(day => day.date === "2026-11-28")!;
        expect(market.entries.find(entry => entry.kind === "added")).toMatchObject({ personId: "founder-3aux8uyh", done: 6 });
        const monday = overview.days.find(day => day.date === "2026-12-21")!;
        expect(monday.open["founder-z2jgpf8v"]).toBe(8.5);
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-18T12:00:00"));
        try {
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
            const timeline = screen.getByRole("grid", { name: "Timeline from Tue 1 Dec 2026 to Thu 31 Dec 2026" });
            // (The looms are hand machines: their weavers carry the hours, so they have no lane of their own (owner, 2026-12-22: "did you add team members?").)
            expect(within(timeline).getAllByRole("rowheader").map(cell => cell.textContent)).toEqual(["Organisation", "Maya Chen", "Oliver Grant"]);
            fireEvent.click(within(timeline).getByRole("gridcell", { name: /^Oliver Grant, Tue 15 Dec 2026:/ }));
            const day = document.querySelector<HTMLElement>(".taskbook-overview-day")!;
            // (The yarn is ordered on the Third Tuesday of the month.)
            expect(within(day).getByRole("heading").textContent).toBe("Tue 15 Dec 2026");
            expect(within(day).getByText("Suppliers & stock: Handwoven Throws")).toBeTruthy();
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



    it("draws Daily to Annually as a typical day, week or month, never a date (owner, 2026-12-20)", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const week = document.querySelector<HTMLElement>("[data-grid='weekly']")!;
        expect([...week.querySelectorAll(".time-grid-head > span:first-child")].map(head => head.textContent)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
        expect(within(week).queryByRole("button", { name: /Previous|Next week/ })).toBeNull();
        // (A typical week holds the Weekly and Daily work only: Monthly's change on the First Tuesday is not in it (owner, 2026-12-22, Lumen's week).)
        const weaving = [...week.querySelectorAll(".time-grid-block")].map(block => block.getAttribute("aria-label") ?? "").filter(label => label.startsWith("Make the products: Handwoven Throws, Oliver Grant"));
        // (Oliver weaves from late morning to 13:30 (from 11:00 on Thursday) and from 14:00 to closing: the weaving fills the opening hours his other work and the
        // break leave (Questions 19 s4.35; owner, 2026-12-28: "Total opening hours - admin (breaks including) = production hours"), so no weekday has a gap;
        // on Friday it goes round the studio tidy, 15:30 to 17:00.)
        expect(weaving).toContain("Make the products: Handwoven Throws, Oliver Grant, 11:00 to 13:30, 02:30 Hrs");
        expect(weaving.filter(label => /Oliver Grant, (14|17):00 to /.test(label))).toEqual([
            "Make the products: Handwoven Throws, Oliver Grant, 14:00 to 17:30, 03:30 Hrs",
            "Make the products: Handwoven Throws, Oliver Grant, 14:00 to 17:30, 03:30 Hrs",
            "Make the products: Handwoven Throws, Oliver Grant, 14:00 to 17:30, 03:30 Hrs",
            "Make the products: Handwoven Throws, Oliver Grant, 14:00 to 17:30, 03:30 Hrs",
            "Make the products: Handwoven Throws, Oliver Grant, 14:00 to 15:30, 01:30 Hrs",
            "Make the products: Handwoven Throws, Oliver Grant, 17:00 to 17:30, 00:30 Hrs"
        ]);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Monthly" })); });
        const month = document.querySelector<HTMLElement>("[data-grid='monthly']")!;
        expect([...month.querySelectorAll(".time-grid-head > span:first-child")].map(head => head.textContent)).toEqual(["First Tuesday", "Third Tuesday"]);
    });

    it("lists a person's Leave by kind, numbered under it, each row's days and the year's total; earlier years are the Log's", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Leave" })); });
        const maya = document.querySelector<HTMLElement>("[data-group='leave'] [data-anchor='founder-cnwm32cw']") ?? document.querySelectorAll<HTMLElement>("[data-group='leave'] .taskbook-person-rows")[0];
        // (Each year its own block, this one and the next (owner, 2026-12-21), each kind once in it; the waiting row under the last books more.)
        expect(within(maya).getAllByText("Holiday")).toHaveLength(2);
        const rows = maya.querySelectorAll(".taskbook-leave-row:not(.taskbook-leave-waiting)");
        expect(rows.length).toBeGreaterThan(0);
        expect(rows[0].querySelector(".taskbook-leave-days")?.textContent).toMatch(/^\d+ days?$/);
        expect(within(maya).getAllByText(/^Total in \d{4}: /)[0].textContent).toMatch(/^Total in \d{4}: \d+ days?$/);
        const year = new Date().getFullYear();
        const shown = taskbookPeople(id)[0].leave.filter(row => Number(row.from.slice(0, 4)) <= year + 1 && Number((row.to || row.from).slice(0, 4)) >= year).length;
        expect(rows.length).toBe(shown);
        expect(maya.querySelectorAll(".taskbook-leave-waiting").length).toBeGreaterThan(0);
        expect(within(maya.closest<HTMLElement>(".taskbook-leave-person") ?? maya).queryByRole("button", { name: /Request Leave/ })).toBeTruthy();
    });

    it("lays Lumen's Handmade Chelsea on the fair's own days each year: set-up and the Wednesday preview, one founder a day, and on the Saturday Maya teaches the workshop and then clears while Oliver runs the stand (the sales plan's fair days, 2026-12-28; owner, 2026-12-31)", () => {
        const fair = (from: string, to: string) => taskbookPlanBlocks(id, from, to).filter(block => !block.removed && block.name === "Run the Handmade Chelsea stand")
            .map(block => [block.date, block.personId, block.start + "-" + block.end].join(" "));
        const oliver = "founder-z2jgpf8v";
        const maya = "founder-3aux8uyh";
        // (2026: the fair runs from Thursday 12 to Saturday 14 November, its preview on the Wednesday evening; Maya teaches on Saturday 14 November, Oliver's session that day taken off by a dated change.)
        expect(fair("2026-11-09", "2026-11-15")).toEqual([
            `2026-11-11 ${oliver} 13:00-13:30`, `2026-11-11 ${oliver} 14:00-21:00`,
            `2026-11-12 ${maya} 10:30-13:30`, `2026-11-12 ${maya} 14:00-18:30`,
            `2026-11-13 ${oliver} 10:30-13:30`, `2026-11-13 ${oliver} 14:00-18:30`,
            `2026-11-14 ${oliver} 10:30-13:30`, `2026-11-14 ${oliver} 14:00-18:30`,
            `2026-11-14 ${maya} 17:30-21:30`
        ]);
        const saturday = taskbookPlanBlocks(id, "2026-11-14", "2026-11-14").filter(block => !block.removed && block.kind === "session");
        expect(saturday.map(block => block.personId)).toEqual([maya]);
        // (2025: Wednesday 5 to Saturday 8 November, Maya teaching the Saturday too.)
        expect(fair("2025-11-08", "2025-11-08")).toEqual([`2025-11-08 ${oliver} 10:30-13:30`, `2025-11-08 ${oliver} 14:00-18:30`, `2025-11-08 ${maya} 17:30-21:30`]);
        expect(taskbookPlanBlocks(id, "2025-11-08", "2025-11-08").filter(block => !block.removed && block.kind === "session").map(block => block.personId)).toEqual([maya]);
    });

    it("lays nothing of Quillfield's past the 17:30 closing in its first two years: the monthly bookkeeping on the first Friday and the social media on the third, the lightest days (the sales plan's Taskbook check, 2026-12-28)", () => {
        const document = JSON.parse(JSON.stringify(quillfield)) as OrganizationDocument;
        OrganizationService.saveDocument(document);
        OrganizationService.flushPendingWrites();
        const late = taskbookPlanBlocks(document.id, "2027-02-01", "2029-01-31").filter(block => !block.removed && block.pastClosing).map(block => block.date + " " + block.name);
        expect(late).toEqual([]);
    });

    it("orders the activities from the least Hrs by default, and by Most, A to Z or Z to A from the funnel (owner, 2026-12-21)", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const names = () => [...document.querySelectorAll<HTMLElement>("[data-group='weekly'] [data-activity]")].map(row => row.getAttribute("data-activity"));
        expect(names()[0]).toBe("activity-lm-listings");
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Choose which sections and people show" })); });
        act(() => { fireEvent.click(screen.getByRole("radio", { name: "Most Hrs first" })); });
        expect(names()[0]).toBe("activity-lm-weaving");
        act(() => { fireEvent.click(screen.getByRole("radio", { name: "A to Z" })); });
        expect(names()[0]).toBe("activity-lm-care");
    });

    it("shows each section by team member from the funnel, each one carrying their activities (owner, 2026-12-27 00:39 UTC+2)", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Choose which sections and people show" })); });
        act(() => { fireEvent.click(screen.getByRole("radio", { name: "Team member" })); });
        const weekly = document.querySelector<HTMLElement>("[data-group='weekly']")!;
        expect(weekly.querySelectorAll("[data-activity]").length).toBe(0);
        expect([...weekly.querySelectorAll<HTMLElement>("[data-member] .taskbook-activity-name")].map(row => row.textContent?.split(":")[0])).toEqual(["Maya Chen", "Oliver Grant"]);
        const oliver = () => weekly.querySelector<HTMLElement>("[data-member='founder-z2jgpf8v']")!;
        act(() => { fireEvent.click(within(oliver()).getByRole("button", { name: "Open Oliver Grant" })); });
        const titles = [...oliver().querySelectorAll(".taskbook-person-name")].map(title => title.textContent);
        expect(titles).toContain("Pack and send orders: 01:30 Hrs");
        expect(within(oliver()).getByLabelText("Pack and send orders for Oliver Grant row 1 Total Hrs")).toHaveProperty("value", "00:50");
        expect(within(oliver()).getByRole("button", { name: "Open Pack and send orders" })).toBeTruthy();
        act(() => { fireEvent.click(screen.getByRole("radio", { name: "Activity" })); });
        expect(weekly.querySelectorAll("[data-member]").length).toBe(0);
    });

    it("keeps one break for the owners in Weekly, Optional by its tick, each open weekday with its own times (owner, 2026-12-27 00:10 UTC+2)", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const part = () => document.querySelector<HTMLElement>("[data-group='weekly'] [data-anchor='breaks']")!;
        expect(within(part()).getByLabelText("Usual Break from")).toHaveProperty("value", "13:30");
        expect(within(part()).getByLabelText("Monday break to")).toHaveProperty("value", "14:00");
        // (The example's Saturday course is open, so Saturday has a row; Sunday is closed and has none.)
        expect(within(part()).queryByLabelText("Sunday break from")).toBeNull();
        expect(taskbookPlanBlocks(id, "2027-03-01", "2027-03-01").filter(block => block.isBreak).map(block => block.personId + " " + block.start + " " + block.end))
            .toEqual(expect.arrayContaining(["founder-3aux8uyh 13:30 14:00"]));
        act(() => { fireEvent.click(within(part()).getByRole("checkbox", { name: "Take a break" })); });
        expect(within(part()).queryByLabelText("Usual Break from")).toBeNull();
        expect(taskbookPlanBlocks(id, "2027-03-01", "2027-03-01").filter(block => block.isBreak)).toEqual([]);
        act(() => { fireEvent.click(within(part()).getByRole("checkbox", { name: "Take a break" })); });
        act(() => { fireEvent.change(within(part()).getByLabelText("Monday break from"), { target: { value: "12:30" } }); });
        act(() => { fireEvent.change(within(part()).getByLabelText("Monday break to"), { target: { value: "13:00" } }); });
        expect(taskbookActivities(id)!.breaks?.days.mon).toEqual({ from: "12:30", to: "13:00" });
        expect(taskbookActivities(id)!.breaks?.days.tue).toEqual({ from: "", to: "" });
    });

    it("lets the owners remove one weekday's break and add it back (owner, 2026-12-27: \"Add delete to the break at least to the owners\")", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const part = () => document.querySelector<HTMLElement>("[data-group='weekly'] [data-anchor='breaks']")!;
        act(() => { fireEvent.click(within(part()).getByRole("button", { name: /Remove.*Monday break/ })); });
        expect(taskbookActivities(id)!.breaks?.days.mon.off).toBe(true);
        expect(within(part()).queryByLabelText("Monday break from")).toBeNull();
        // (2027-03-01 is a Monday: no shared break that day, Tuesday keeps its own.)
        expect(taskbookPlanBlocks(id, "2027-03-01", "2027-03-01").filter(block => block.isBreak)).toEqual([]);
        expect(taskbookPlanBlocks(id, "2027-03-02", "2027-03-02").some(block => block.isBreak)).toBe(true);
        act(() => { fireEvent.click(within(part()).getByRole("button", { name: "+ Add Monday break" })); });
        expect(taskbookActivities(id)!.breaks?.days.mon.off).toBeUndefined();
        expect(within(part()).getByLabelText("Monday break from")).toBeTruthy();
    });

    it("gives each Staff card its break, never under the law's least, and a Usual Start kept inside the law's window (owner, 2026-12-27 01:45 UTC+2)", () => {
        const saved: string[] = [];
        let breaks = { ...newBreaks(), from: "13:30", to: "14:00" };
        const draw = () => render(<BreaksParts value={breaks} onChange={(next) => { breaks = next; }} onUsualStart={(person, time) => saved.push(person + " " + time)} openDays={["mon"]} staff={[{ id: "s1", name: "Ava", usualStart: "", dayHours: 8 }]} rule={breakRuleOf("CA", "Ontario")} opening="09:00" />);
        draw();
        // (No tick with staff; the law's "i".)
        expect(screen.queryByRole("checkbox", { name: "Take a break" })).toBeNull();
        expect(screen.getByText("At least 30 minutes for 08:00 Hrs")).toBeTruthy();
        const start = screen.getByLabelText("Ava Usual Start");
        expect(start.getAttribute("min")).toBe("08:30");
        // (07:00 puts the break 6:30 Hrs in: once the cell is left it comes to the window's earliest.)
        act(() => { fireEvent.change(start, { target: { value: "07:00" } }); });
        act(() => { fireEvent.blur(start, { target: { value: "07:00" } }); });
        expect(saved).toEqual(["s1 07:00", "s1 08:30"]);
        cleanup();
        draw();
        expect(screen.getByLabelText("Usual Break from").getAttribute("max")).toBe("14:00");
        // (Ontario gives Ava a break for her 08:00 Hrs, so the shared break that holds it has no ×.)
        expect(screen.queryByRole("button", { name: /Remove.*Monday break/ })).toBeNull();
    });

    it("opens an activity by its folded arrow once, puts its team side by side, and names the Responsible without placing their Hrs", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Weekly" })); });
        const row = () => document.querySelector<HTMLElement>("[data-group='weekly'] [data-activity='activity-lm-tidy']")!;
        act(() => { fireEvent.click(within(row()).getByRole("button", { name: "Maximise Operating a studio or shop" })); });
        expect(within(row()).getByRole("button", { name: "Minimise Operating a studio or shop" })).toBeTruthy();
        expect(row().querySelector(".taskbook-crew")?.children.length).toBe(2);
        expect(row().querySelector(".taskbook-responsible")?.textContent).toMatch(/^Responsible: .+, overseeing \(no Hrs placed\)$/);
    });

    it("keeps partners and suppliers out of the Taskbook: their card holds their Hrs and cost (owner, 2026-12-21)", () => {
        const people = taskbookActivities(id)!.people.map(person => person.id);
        expect(people).not.toContain("professional-accountant");
        expect(taskbookPlanDays(id, "2027-01-01", "2027-01-31").some(day => day.personId === "professional-accountant")).toBe(false);
    });

    it("adds a Special Day as one row: closed (unticked, no hours) until ticked, then its hours beside its date, no Closed word (owner, 2026-12-21: \"Closed - no point!\")", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours" }));
        const opening = document.querySelector<HTMLElement>(".taskbook-opening-hours")!;
        act(() => { fireEvent.click(within(opening).getByRole("button", { name: /Special Day/ })); });
        const row = opening.querySelector<HTMLElement>(".taskbook-special-row:last-of-type")!;
        expect(within(row).queryByText("Closed")).toBeNull();
        expect(within(row).getByLabelText("Special day open")).toHaveProperty("checked", false);
        expect(within(row).queryByLabelText("Special day from")).toBeNull();
        act(() => { fireEvent.click(within(row).getByLabelText("Special day open")); });
        expect(within(row).getByLabelText("Special day from")).toHaveProperty("value", "09:00");
    });

    it("lists each public holiday with its date, closed and without hours until ticked, then open with the usual hours", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", { name: "Maximise Opening Hours" }));
        const opening = document.querySelector<HTMLElement>(".taskbook-opening-hours")!;
        const tick = within(opening).getByLabelText("Boxing Day open");
        expect(within(opening).queryByLabelText("Boxing Day from")).toBeNull();
        act(() => { fireEvent.click(tick); });
        expect(within(opening).getByLabelText("Boxing Day open")).toHaveProperty("checked", true);
        expect(within(opening).getByLabelText("Boxing Day from")).toHaveProperty("value", "09:00");
        act(() => { fireEvent.click(within(opening).getByLabelText("Boxing Day open")); });
        expect(within(opening).queryByLabelText("Boxing Day from")).toBeNull();
        act(() => { fireEvent.click(within(opening).getByLabelText("Boxing Day open")); });
        expect(taskbookOverview(id, "2026-12-26", "2026-12-26", "2026-12-21")!.days[0].closed).toBe(false);
    });

    it("shows Events & one-time over the days booked, an event of several days a column a day (owner, 2026-12-21: \"Events could be more that one day\")", () => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date("2026-12-21T09:00:00"));
        try {
            render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
            act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Events & one-time" })); });
            act(() => { fireEvent.click(screen.getByRole("button", { name: /^Events & one-time days/ })); });
            const popup = screen.getByRole("dialog", { name: "Events & one-time days" });
            act(() => { fireEvent.click(within(popup).getByRole("button", { name: "Next month" })); });
            act(() => { fireEvent.click(within(popup).getByRole("button", { name: /^4\b/ })); });
            act(() => { fireEvent.click(within(popup).getByRole("button", { name: /^6\b/ })); });
            const grid = document.querySelector<HTMLElement>("[data-grid='events']")!;
            expect([...grid.querySelectorAll(".time-grid-head > span:first-child")].map(head => head.textContent)).toEqual(["Mon 4 Jan 2027", "Tue 5 Jan 2027", "Wed 6 Jan 2027"]);
            expect([...document.querySelectorAll(".taskbook-date-day")].map(day => day.getAttribute("data-date"))).toEqual(["2027-01-04", "2027-01-05", "2027-01-06"]);
        } finally {
            vi.useRealTimers();
        }
    });
    it("lists a one-off in its own row only, not again under its day, its untimed Hrs on the grid unrounded (owner, 2026-12-22: \"The set up is very weird\")", () => {
        render(<MemoryRouter><Taskbook organizationId={id} /></MemoryRouter>);
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Maximise Events & one-time" })); });
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Open Send the spring workshop dates to the mailing list" })); });
        const day = document.querySelector<HTMLElement>(".taskbook-date-day[data-date='2027-01-08']")!;
        expect(day.querySelector("[data-activity='activity-task-oliver-workshop-dates']")).toBeNull();
        expect(day.querySelectorAll(".taskbook-day-work").length).toBeGreaterThan(0);
        const block = [...document.querySelectorAll("[data-grid='events'] .time-grid-block")].find(entry => entry.getAttribute("aria-label")?.startsWith("Send the spring workshop dates"));
        expect(block?.getAttribute("aria-label")).toContain("01:00 Hr");
    });
});
