import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import SystemSelection from "./SystemSelection";
import lumen from "../data/examples/lumen-and-loom-studio.json";

function lumenIdentity(change: (organisation: Record<string, unknown>) => void = () => undefined) {
    const state = structuredClone((lumen as unknown as { systems: Record<string, unknown> }).systems["1"]) as { responses: Array<{ value?: { organisation?: Record<string, unknown> } }> };
    const entity = state.responses.find(response => response.value?.organisation);
    change(entity!.value!.organisation!);
    return state;
}

// The page bounces to "/" without a selected Organization, and the
// Navigator rail reads a whole Organization document -- neither is
// what these tests are about, so both are stubbed.
const SAVED = vi.hoisted(() => ({ status: "saved" }));

// The last place worked, as each test sets it.
const lastPlace = vi.hoisted(() => ({ value: null as null | { systemNumber: number; sectionIndex: number; anchor?: string } }));

// (Identity's saved answers, which the Business System waits for (U1, U2): Lumen's, whole, unless a test clears some.)
const identity = vi.hoisted(() => ({ state: null as unknown }));

vi.mock("../services/OrganizationService", () => ({
    OrganizationService: {
        getSelected: () => "org-1",
        getSummary: () => ({ id: "org-1", name: "Test Org" }),
        getSaveState: () => SAVED,
        subscribeSaveState: () => () => undefined,
        getLastPlace: () => lastPlace.value,
        loadSystemState: (_id: string, systemNumber: number) => systemNumber === 1 ? identity.state : null
    }
}));

vi.mock("../components/calendar/OrganizationCalendarPanel", () => ({
    default: () => null
}));

// Stands in for the Conversation page: shows which System it was
// opened with, so a test can see where a click landed.
function IntroductionProbe() {

    const location = useLocation();

    return (
        <p>
            Opened {location.state?.system?.title}
            {location.state?.targetSectionNumber ? " at page " + location.state.targetSectionNumber : ""}
            {location.state?.resume ? " to continue" + (location.state.resume.anchor ? " at " + location.state.resume.anchor : "") : ""}
        </p>
    );

}

function renderAt(state?: unknown) {

    return render(
        <MemoryRouter initialEntries={[{ pathname: "/assistant", state }]}>
            <Routes>
                <Route path="/assistant" element={<SystemSelection />} />
                <Route path="/introduction" element={<IntroductionProbe />} />
            </Routes>
        </MemoryRouter>
    );

}

afterEach(() => {
    cleanup();
    lastPlace.value = null;
    identity.state = lumenIdentity();
});

identity.state = lumenIdentity();

/* CAPABILITIES AS MASTER TILES (owner, 2026-11-22 20:35 UTC+2): the page is titled Capabilities; a tile for each Capability lists its Systems; pressed, its dialog
   holds a tile for each System, which opens it at once. */
describe("SystemSelection: the Capabilities as tiles", () => {

    it("is titled Capabilities, with a tile for each Capability listing its Systems", () => {

        renderAt();

        expect(screen.getByRole("heading", { level: 1, name: "Capabilities" })).toBeTruthy();
        const foundation = screen.getByRole("button", { name: /^Foundation/ });
        expect(foundation.closest(".section-tile-slot")?.textContent).toContain("Identity");
        // (By its name alone: owner, 2026-11-22 21:11 UTC+2, "remove the System word".)
        expect(foundation.closest(".section-tile-slot")?.textContent).not.toContain("System");
        expect(screen.getByRole("button", { name: /^Value Delivery/ })).toBeTruthy();

    });

    it("opens a Capability's page of its Systems, its description in the title's 'i' (owner, 2026-12-03), the arrow keys turn its pages, and a System opens at once", () => {

        renderAt();

        fireEvent.click(screen.getByRole("button", { name: /^Foundation/ }));
        expect(document.querySelector(".interview-header h1")?.textContent).toContain("Foundation");
        fireEvent.click(screen.getByRole("button", { name: "What Foundation covers: what this means" }));
        const note = screen.getByRole("dialog", { name: "What Foundation covers" });
        expect(note.querySelector("p")?.textContent).toBe("Developing organisational alignment");
        expect(screen.getByText("Core principle:")).toBeTruthy();
        fireEvent.keyDown(note, { key: "Escape" });
        expect(screen.queryByText("Core principle:")).toBeNull();
        fireEvent.keyDown(window, { key: "ArrowRight" });
        expect(document.querySelector(".interview-header h1")?.textContent).toContain("Value Delivery");
        fireEvent.keyDown(window, { key: "ArrowLeft" });
        expect(document.querySelector(".interview-header h1")?.textContent).toContain("Foundation");
        fireEvent.click(screen.getByRole("button", { name: /^01. Identity System/ }));

        expect(screen.getByText("Opened Identity System")).toBeTruthy();

    });

    it("reopens the Capability's page that Back from a System passes, and Escape returns to the Capabilities", () => {

        renderAt({ capability: "foundation" });

        expect(screen.getByRole("button", { name: /^01. Identity System/ })).toBeTruthy();
        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.getByRole("button", { name: /^Value Delivery/ })).toBeTruthy();

    });

});

describe("SystemSelection continue where you left off", () => {

    it("offers one line back to the last place worked, and opens it there", () => {

        lastPlace.value = { systemNumber: 3, sectionIndex: 2, anchor: "founders" };

        renderAt();

        const line = screen.getByRole("button", { name: "Continue: 3. Business System — 3. Infrastructure & Capability" });

        fireEvent.click(line);

        expect(screen.getByText("Opened Business System at page 3 to continue at founders")).toBeTruthy();

    });

    it("is hidden when nothing has been worked on", () => {

        renderAt();

        expect(screen.queryByRole("button", { name: /^Continue:/ })).toBeNull();

    });

    it("is hidden when the place no longer exists", () => {

        lastPlace.value = { systemNumber: 3, sectionIndex: 40 };

        renderAt();

        expect(screen.queryByRole("button", { name: /^Continue:/ })).toBeNull();

    });

});

/* THE BUSINESS SYSTEM WAITS FOR IDENTITY (U2; owner, 2026-12-23 15:51 UTC+2: "business system requires the minimum, information / data from the identity system to
   be unlocked"): its tile is drawn waiting, says what to answer, and opens page 1's waiting page; with Identity's minimum it opens as before. */
describe("SystemSelection: the Business System waits for Identity", () => {

    it("draws the Business tile waiting, names what to answer, and a press opens page 1", () => {

        identity.state = lumenIdentity(organisation => { organisation.customerType = []; });
        renderAt({ capability: "foundation" });

        const tile = screen.getByRole("button", { name: "03. Business System. Answer Seller & Buyer Relationship in Identity first." });
        expect(tile.closest(".section-tile-slot")?.hasAttribute("data-waiting")).toBe(true);
        fireEvent.click(tile);
        expect(screen.getByText("Opened Business System at page 1 to continue")).toBeTruthy();

    });

    it("opens as before once Identity holds the minimum", () => {

        renderAt({ capability: "foundation" });

        const tile = screen.getByRole("button", { name: /^03. Business System/ });
        expect(tile.closest(".section-tile-slot")?.hasAttribute("data-waiting")).toBe(false);
        expect(tile.getAttribute("aria-label")).not.toContain("first.");

    });

});
