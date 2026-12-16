import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import OrganizationCalendarPanel, { openCalendar } from "./OrganizationCalendarPanel";
import { OrganizationService } from "../../services/OrganizationService";
import { systems } from "../../data/systems";
import { NotepadService } from "../../services/NotepadService";
import { PreferencesService } from "../../services/PreferencesService";
import { organizationColor } from "../../services/UserCalendar";

afterEach(cleanup);

/** The Calendar alone, as the header holds it on every page but System Selection (owner, 2026-11-21 04:05 UTC+2). */
function renderAlone() {
    const organization = OrganizationService.create("Lumen");
    return render(
        <MemoryRouter>
            <OrganizationCalendarPanel alone organizationId={organization.id} capabilities={[]} systems={systems}
                onCapabilityOpen={() => undefined} onCapabilitySelect={() => undefined} onSystemOpen={() => undefined} />
            <p>Page</p>
        </MemoryRouter>
    );
}

describe("the Calendar opened from the Menu, on the page it is pressed on", () => {

    // (A note open in its day is the Notes' card, which loads its places module on demand: loaded first, so no load is left running when the tests end.)
    beforeAll(async () => {
        await import("../notepad/notepadPlaces");
    });

    it("draws nothing until it is asked for, then a side panel as the Notes panel: its title on top with the closing arrow, no handles (owner, 2026-11-22)", () => {
        renderAlone();
        expect(document.querySelector(".org-calendar-panel")).toBeNull();
        act(() => openCalendar());
        expect(document.querySelector(".org-calendar-content-main")).toBeTruthy();
        expect(document.querySelector("aside.org-calendar-side .notepad-head .notepad-title")?.textContent).toBe("Calendar");
        expect(document.querySelectorAll(".org-rail-handle").length).toBe(0);
        fireEvent.click(document.querySelector<HTMLElement>("[aria-label='Close calendar']")!);
        expect(document.querySelector(".org-calendar-panel")).toBeNull();
    });

    it("closes on Escape, and the key goes no further: the page never takes it as Back (the Notes panel's own Escape, useEscapeCloses)", () => {
        renderAlone();
        act(() => openCalendar());
        const page = vi.fn((event: KeyboardEvent) => event.key);
        window.addEventListener("keydown", page);
        fireEvent.keyDown(document.body, { key: "Escape" });
        window.removeEventListener("keydown", page);
        expect(page).not.toHaveBeenCalled();
        expect(document.querySelector(".org-calendar-panel")).toBeNull();
    });

    it("stays open on a press outside it, as the Notes panel does", () => {
        const { getByText } = renderAlone();
        act(() => openCalendar());
        fireEvent.mouseDown(getByText("Page"));
        expect(document.querySelector(".org-calendar-panel")).toBeTruthy();
    });

    it("holds \"+ Add note\" under every chosen day: a note dated that day opens in the day itself, and goes again when it closes empty (owner, 2026-12-06 and 2026-12-07)", () => {
        renderAlone();
        act(() => openCalendar());
        const days = document.querySelectorAll<HTMLElement>(".org-calendar-day:not(.org-calendar-day-outside)");
        fireEvent.click(days[0]);
        const before = NotepadService.count();
        fireEvent.click(document.querySelector<HTMLElement>(".org-calendar-day-add")!);
        const notes = NotepadService.notes();
        const made = notes[notes.length - 1];
        expect(NotepadService.count()).toBe(before + 1);
        expect(made.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(NotepadService.view().open).toBe(false);
        // (The Notes' own card, its name on top (owner, 2026-12-07 11:26 UTC+2: "Use existed components (Notes)", "Place a name field on the top of the card").)
        expect(document.querySelector(".org-calendar-day-note .notepad-note .card-name-input")).toBeTruthy();
        // (Its Notes are the cards' own optional Notes, a tick and its box (owner, 2026-12-09, item 3).)
        expect(document.querySelector('.org-calendar-day-note .notepad-note .optional-field[data-part="note"]')).toBeTruthy();
        fireEvent.click(days[1]);
        expect(NotepadService.notes().some(note => note.id === made.id)).toBe(false);
    });

    it("opens on today, and the week starts on Monday unless Sunday is chosen (Research 21 C1, C2)", () => {
        renderAlone();
        act(() => openCalendar());
        const names = () => [...document.querySelectorAll(".org-calendar-weekday")].map(cell => cell.textContent);
        const today = document.querySelector<HTMLElement>(".org-calendar-day[tabindex='0']")!;
        expect(today.getAttribute("aria-label")).toMatch(/, today/);
        expect(names()[0]).toMatch(/^M/);
        act(() => PreferencesService.setWeekStart("sunday"));
        expect(names()[0]).toMatch(/^S/);
        act(() => PreferencesService.setWeekStart("monday"));
    });

    it("moves the chosen day with the arrow keys, and names each day in full (Research 21 C6)", () => {
        renderAlone();
        act(() => openCalendar());
        const chosen = () => document.querySelector<HTMLElement>(".org-calendar-day[tabindex='0']")!;
        const first = chosen().dataset.iso!;
        fireEvent.keyDown(chosen(), { key: "ArrowRight" });
        const next = new Date(first + "T00:00:00");
        next.setDate(next.getDate() + 1);
        const iso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
        expect(chosen().dataset.iso).toBe(iso);
        expect(chosen().getAttribute("aria-label")).toMatch(/^\w+day \d{1,2} \w+ \d{4}/);
    });

    it("shows the month before or after when a finger swipes sideways on the month, not when it moves down (Research 21 C8)", () => {
        renderAlone();
        act(() => openCalendar());
        const label = () => document.querySelector(".org-calendar-month-label")!.textContent;
        const grid = document.querySelector<HTMLElement>(".org-calendar-grid[data-swipe-own]")!;
        const start = label();
        fireEvent.touchStart(grid, { touches: [{ clientX: 300, clientY: 100 }] });
        fireEvent.touchEnd(grid, { changedTouches: [{ clientX: 100, clientY: 120 }] });
        const next = label();
        expect(next).not.toBe(start);
        fireEvent.touchStart(grid, { touches: [{ clientX: 100, clientY: 100 }] });
        fireEvent.touchEnd(grid, { changedTouches: [{ clientX: 140, clientY: 300 }] });
        expect(label()).toBe(next);
        fireEvent.touchStart(grid, { touches: [{ clientX: 100, clientY: 100 }] });
        fireEvent.touchEnd(grid, { changedTouches: [{ clientX: 300, clientY: 90 }] });
        expect(label()).toBe(start);
    });

    it("gives each Organisation on Your Calendar its own colour: the six cool action hues, then the six warm, round again past twelve (Research 21 C7)", () => {
        expect(organizationColor(0)).toBe("hsl(var(--shared-hue-1) var(--theme-mark-ink))");
        expect(organizationColor(6)).toBe("hsl(var(--resource-hue-1) var(--theme-mark-ink))");
        expect(organizationColor(12)).toBe(organizationColor(0));
        expect(new Set(Array.from({ length: 12 }, (_, index) => organizationColor(index))).size).toBe(12);
    });

    it("goes to any month and year from the month's name (owner, 2026-12-16 18:59 UTC+2, \"I need a way to navigate per month and year\")", () => {
        renderAlone();
        act(() => openCalendar());
        const label = () => document.querySelector<HTMLElement>(".org-calendar-month-label")!;
        const before = label().textContent ?? "";
        const year = Number(before.trim().split(" ").pop());
        fireEvent.click(label());
        fireEvent.click(document.querySelector<HTMLElement>("[aria-label='Next year']")!);
        fireEvent.click(document.querySelector<HTMLElement>("[aria-label='March " + (year + 1) + "']")!);
        expect(label().textContent?.trim()).toBe("March " + (year + 1));
        expect(document.querySelector(".org-calendar-month-pick .date-cell-popup")).toBeNull();
    });

});
