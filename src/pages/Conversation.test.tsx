import { beforeAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { preloadBusinessEditors } from "../components/interview/editors/answer/renderPageAnswers";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import Conversation from "./Conversation";
import { OrganizationService } from "../services/OrganizationService";
import lumen from "../data/examples/lumen-and-loom-studio.json";
import { systems } from "../data/systems";
import { FocusModeService } from "../services/FocusModeService";

// (The Business System's editors load when first needed; the pages here draw them at once.)
beforeAll(() => preloadBusinessEditors());

// The Strategy confirmation is only reached through real Strategy
// content; a stand-in Foundation page asks for it directly.
vi.mock("../components/interview/editors/StrategyFoundationEditor.tsx", () => ({
    default: (props: { guardSituationRefresh?: (apply: () => void) => void }) => (
        <button type="button" onClick={() => props.guardSituationRefresh?.(() => {})}>
            Ask to refresh
        </button>
    )
}));

vi.mock("../components/calendar/OrganizationCalendarPanel", () => ({
    default: () => null,
    openCalendar: () => undefined
}));

const strategy = systems.find(system => system.id === "strategy")!;
const client = systems.find(system => system.id === "client")!;

// Stands in for the System Selection page: shows which capability
// Back asked it to open.
function AssistantProbe() {
    const location = useLocation();
    return <p>Assistant {location.state?.capability}</p>;
}

// A cross-System jump: the same Conversation route, another System.
function JumpToClient() {
    const navigate = useNavigate();
    return (
        <button type="button" onClick={() => navigate("/conversation", { state: { system: client } })}>
            Jump to Client
        </button>
    );
}

function renderConversation() {
    return render(
        <MemoryRouter initialEntries={[{ pathname: "/conversation", state: { system: strategy } }]}>
            <JumpToClient />
            <Routes>
                <Route path="/conversation" element={<Conversation />} />
                <Route path="/assistant" element={<AssistantProbe />} />
            </Routes>
        </MemoryRouter>
    );
}

beforeEach(() => {
    localStorage.clear();
    vi.spyOn(OrganizationService, "getSelected").mockReturnValue("org-1");
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe("Conversation Escape", () => {

    it("closes the Strategy confirmation and stays on the page", () => {

        renderConversation();

        fireEvent.click(screen.getByRole("button", { name: "Ask to refresh" }));
        expect(screen.getByText("Replace your Current Situation?")).toBeTruthy();

        fireEvent.keyDown(window, { key: "Escape" });

        expect(screen.queryByText("Replace your Current Situation?")).toBeNull();
        expect(screen.queryByText(/^Assistant/)).toBeNull();
        expect(screen.getByRole("button", { name: "Ask to refresh" })).toBeTruthy();

    });

    it("offers Focus on the Business System's pages only, and Escape still goes Back", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);
        renderConversation();

        // (Focus is offered on the Business System's pages only (owner, 2026-11-23 17:57 UTC+2): not on the Strategy System's.)
        fireEvent.click(screen.getByRole("button", { name: "Menu" }));
        expect(screen.queryByRole("menuitem", { name: "Focus" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Menu" }));
        expect(FocusModeService.isOn()).toBe(false);

        // Then Back, as ever.
        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.getByText(`Assistant ${strategy.capability}`)).toBeTruthy();

    });

    it("goes Back to the current System's capability after a cross-System jump", () => {

        renderConversation();

        fireEvent.click(screen.getByRole("button", { name: "Jump to Client" }));
        fireEvent.keyDown(window, { key: "Escape" });

        expect(screen.getByText(`Assistant ${client.capability}`)).toBeTruthy();

    });

});

describe("Conversation records the last place worked", () => {

    const identity = systems.find(system => system.id === "identity")!;

    const business = systems.find(system => system.id === "business")!;

    function renderSystem(system: typeof identity, state: Record<string, unknown>) {
        return render(
            <MemoryRouter initialEntries={[{ pathname: "/conversation", state: { system, ...state } }]}>
                <Routes>
                    <Route path="/conversation" element={<Conversation />} />
                </Routes>
            </MemoryRouter>
        );
    }

    // The Identity System is one page: the Definition chapter and the Purpose chapter.
    function renderIdentity(state: Record<string, unknown>) {
        return renderSystem(identity, state);
    }

    // The Business System has three pages: 1. Foundation & Engagement (sections 1 and 2), 2. Infrastructure & Capability (3), 3. Financials (4 and 5).
    function renderBusiness(state: Record<string, unknown>) {
        return renderSystem(business, state);
    }

    const pagesRail = () => screen.getByRole("navigation", { name: "Pages" });
    const current = () => pagesRail().querySelector("[aria-current='true']")?.getAttribute("aria-label");

    it("records the System and page once the interview shows, and the card a field is focused in", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({});

        // (A System opens at its page (owner, 2026-12-02 10:27 UTC+2: no Introduction page), so the place is recorded at once.)
        expect(OrganizationService.getLastPlace(organization.id)).toEqual({ systemNumber: 1, sectionIndex: 0 });

        // (The Identity System's one page holds the Definition chapter and the Purpose chapter: Philosophy & Manifesto's dialog opens, and the field in it is focused.)
        fireEvent.click(screen.getByRole("button", { name: /^Philosophy/ }));
        const card = document.querySelector<HTMLElement>(".column-tile-content[data-rail]")!;
        const field = card.querySelector<HTMLElement>("textarea, input")!;
        fireEvent.focus(field);

        expect(OrganizationService.getLastPlace(organization.id)).toEqual({
            systemNumber: 1,
            sectionIndex: 0,
            anchor: card.dataset.rail
        });
        cleanup();

        // A System of several pages records the page opened from the Pages rail, found by its name.
        renderBusiness({});
        expect(OrganizationService.getLastPlace(organization.id)).toEqual({ systemNumber: 3, sectionIndex: 0 });
        fireEvent.click(within(pagesRail()).getByRole("button", { name: /Infrastructure & Capability/ }));
        expect(OrganizationService.getLastPlace(organization.id)).toEqual({ systemNumber: 3, sectionIndex: 2 });

    });

    it("has no Sections rail on a page of tiles; the tile carries the column", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({ targetSectionNumber: 1, resume: {} });

        expect(screen.queryByRole("navigation", { name: "Sections" })).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: /^Organisation/ }));
        fireEvent.change(document.querySelector<HTMLTextAreaElement>(".column-tile-content[data-rail] textarea")!, {
            target: { value: "We automate small offices." }
        });

        expect(screen.getAllByRole("button", { name: /^Organisation/ }).length).toBeGreaterThan(0);

    });

    it("draws Founders & Ownership and Registrations & Expenses on Definition, each saved in the Legal Entity's answer as before (owner, 2026-11-09 and 2026-11-20)", async () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({ targetSectionNumber: 1, resume: {} });

        const tilesOf = (frame: Element) => [...frame.querySelectorAll(".section-tile[data-tile]")].map(tile => tile.getAttribute("data-tile"));
        // Registrations & Expenses stands fourth in the Definition chapter, keeping the Legal Entity's field key.
        expect(tilesOf(document.querySelectorAll(".column-tiles-page")[0])).toEqual(["organization", "positioning", "legal-entity-founders", "legal-entity-registrations"]);
        const registrations = document.querySelector<HTMLElement>(".section-tile[data-tile=legal-entity-registrations]")!;
        expect(registrations.dataset.fieldSection).toBe("3");
        // (It is drawn once the Legal Entity has handed it over, and marked when the page sees it come.)
        await waitFor(() => expect((registrations.closest<HTMLElement>(".section-tile-slot") ?? registrations).dataset.fieldKey).toBe("1.3:legal-entity-registrations"));

        // Its dialog is the Ownership; a founder named there is saved in the Legal Entity section (3), not in Definition.
        fireEvent.click(screen.getByRole("button", { name: /^Founders & Ownership/ }));
        fireEvent.change(document.querySelector<HTMLElement>(".section-tile-dialog textarea, .section-tile-dialog input[type=text]")!, { target: { value: "Jordan Ellis" } });
        const saved = OrganizationService.loadSystemState(organization.id, 1) as { responses: Array<{ sectionNumber: number; value: Record<string, unknown> }> };
        const section = (number: number) => saved.responses.find(response => response.sectionNumber === number)?.value ?? {};
        expect(JSON.stringify(section(3).founders)).toContain("Jordan Ellis");
        expect(section(1).founders).toBeUndefined();

        // The Identity System is one page: no Pages rail, and so no Legal Entity page on it.
        expect(document.querySelectorAll("[aria-label='Pages'] .bullet-rail-item").length).toBe(0);

    });

    it("draws Purpose as three pair tiles, Mission & Vision saved in Definition under its own keys (Questions 9)", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({ targetSectionNumber: 1, resume: {} });

        // The two frames: Definition without Mission and Vision; Purpose with the three pairs, in their order.
        const heads = [...document.querySelectorAll(".tiles-frame-head")].map(head => head.textContent?.trim());
        expect(heads).toEqual(["1. Definition", "2. Purpose"]);
        const frames = [...document.querySelectorAll(".column-tiles-page")];
        const tilesOf = (frame: Element) => [...frame.querySelectorAll(".section-tile[data-tile]")].map(tile => tile.getAttribute("data-tile"));
        expect(tilesOf(frames[0])).not.toContain("mission");
        expect(tilesOf(frames[0])).not.toContain("vision");
        expect(tilesOf(frames[1])).toEqual(["mission-vision", "values-principles", "philosophy-manifesto"]);

        // The pair's dialog holds both texts, each with its heading; what is written is saved where it always was.
        fireEvent.click(screen.getByRole("button", { name: /^Mission & Vision/ }));
        // (Each text is its column's last band, labelled "Mission statement" or "Vision statement", always shown, no tick: owner, 2026-12-26, M1.)
        expect(screen.queryAllByRole("checkbox", { name: /^Notes/ })).toHaveLength(0);
        const mission = screen.getByRole("textbox", { name: "Mission statement" });
        const vision = screen.getByRole("textbox", { name: "Vision statement" });
        fireEvent.change(mission, { target: { value: "We automate small offices." } });
        fireEvent.change(vision, { target: { value: "Every small office runs itself." } });
        const saved = OrganizationService.loadSystemState(organization.id, 1) as { responses: Array<{ sectionNumber: number; value: Record<string, unknown> }> };
        const section = (number: number) => saved.responses.find(response => response.sectionNumber === number)?.value ?? {};
        expect(section(1).mission).toBe("We automate small offices.");
        expect(section(1).vision).toBe("Every small office runs itself.");
        expect(section(2).mission).toBeUndefined();

    });

    it("turns the page with the arrows above the rails and with ← / →, no further back than the first page", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderBusiness({ targetSectionNumber: 1, resume: {} });

        expect(current()).toMatch(/^1. /);
        fireEvent.click(screen.getByRole("button", { name: "Next page" }));
        expect(current()).toMatch(/^2. /);
        fireEvent.keyDown(document.body, { key: "ArrowLeft" });
        expect(current()).toMatch(/^1. /);
        fireEvent.keyDown(document.body, { key: "ArrowRight" });
        expect(current()).toMatch(/^2. /);

        // From the second page, back to the first.
        fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
        expect(current()).toMatch(/^1. /);

        // The first page has no Previous page arrow, and ← keeps it.
        expect(screen.queryByRole("button", { name: "Previous page" })).toBeNull();
        fireEvent.keyDown(document.body, { key: "ArrowLeft" });
        expect(current()).toMatch(/^1. /);

    });

    it("keeps the page while typing: ← in a box of the Identity System's one page stays there", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({ targetSectionNumber: 1, resume: {} });
        const page = () => document.querySelector(".interview-header h1")?.textContent;
        expect(page()).toMatch(/^Identity System/);

        // (The Organisation tile's dialog holds boxes.)
        fireEvent.click(screen.getByRole("button", { name: /^Organisation/ }));
        const box = document.querySelector<HTMLElement>("[role='dialog'] textarea, [role='dialog'] input, .section-tile-dialog textarea, .section-tile-dialog input")!;
        fireEvent.keyDown(box, { key: "ArrowLeft" });
        expect(page()).toMatch(/^Identity System/);
        fireEvent.keyDown(document.body, { key: "Escape" });

        // Its one page has no page arrow (owner, 2026-11-22: "If a system consists of only a single page there is no need for navigation arrow") and no Pages rail.
        expect(screen.queryByRole("button", { name: "Previous page" })).toBeNull();
        expect(document.querySelectorAll("[aria-label='Pages'] .bullet-rail-item").length).toBe(0);

    });

    it("lists the pages alone on the Pages rail, and opens a System never opened at its first page", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderBusiness({});
        const items = [...pagesRail().querySelectorAll(".bullet-rail-item")].map(item => item.textContent ?? "");
        expect(items).toHaveLength(3);
        expect(items[0]).toMatch(/^1. /);
        expect(items.some(item => item.includes("Introduction"))).toBe(false);
        expect(current()).toMatch(/^1. /);

    });

    it("opens the interview itself, at the page, when continued", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderBusiness({ targetSectionNumber: 3, resume: {} });

        expect(screen.queryByRole("button", { name: "Start Interview" })).toBeNull();
        expect(current()).toMatch(/^2. Infrastructure & Capability/);
        expect(OrganizationService.getLastPlace(organization.id)).toEqual({ systemNumber: 3, sectionIndex: 2 });

    });

    it("opens the Identity System's one page when continued at the Legal Entity", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderIdentity({ targetSectionNumber: 3, resume: {} });

        expect(screen.queryByRole("button", { name: "Start Interview" })).toBeNull();
        expect(document.querySelector(".interview-header h1")?.textContent).toMatch(/^Identity System/);
        expect(document.querySelector("[data-tile=legal-entity-registrations]")).toBeTruthy();

    });

});

describe("What a System does: the title's drop-down (owner, 2026-12-02 10:27 UTC+2, in place of the Introduction page)", () => {

    function renderOpening(id: string) {
        const system = systems.find(candidate => candidate.id === id)!;
        return render(
            <MemoryRouter initialEntries={[{ pathname: "/conversation", state: { system } }]}>
                <Routes>
                    <Route path="/conversation" element={<Conversation />} />
                    <Route path="/assistant" element={<div>Assistant</div>} />
                </Routes>
            </MemoryRouter>
        );
    }

    it("opens at the page, titled with the System's name, with no Introduction and no Start Interview", () => {

        renderOpening("business");

        expect(screen.queryByRole("button", { name: "Start Interview" })).toBeNull();
        expect(document.querySelector(".interview-header h1")?.textContent).not.toContain("Introduction");
        expect(screen.getByRole("navigation", { name: "Pages" }).querySelector("[aria-current='true']")?.getAttribute("aria-label")).toMatch(/^1. /);

    });

    it("opens what the System does from the 'i' beside its name (owner, 2026-12-03): its guiding question, then its purpose and its parts, the parts in bold, as bullets", () => {

        renderOpening("identity");

        expect(screen.queryByRole("dialog", { name: "What Identity System does" })).toBeNull();
        expect(document.querySelector(".interview-header .label-arrow")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "What Identity System does: what this means" }));
        const panel = screen.getByRole("dialog", { name: "What Identity System does" });
        expect(panel.classList.contains("info-note-panel")).toBe(true);
        expect(panel.querySelector("p")?.textContent).toBe("Who are we, and why do we exist?");
        expect(panel.textContent).toContain("Identity sets out who your business is and what it stands for");
        expect([...panel.querySelectorAll("li strong")].map(name => name.textContent)).toEqual(["Definition", "Purpose"]);

    });

    it("closes it with Escape, staying on the page, and with a press outside it", () => {

        renderOpening("business");

        fireEvent.click(screen.getByRole("button", { name: "What Business System does: what this means" }));
        const panel = screen.getByRole("dialog", { name: "What Business System does" });
        fireEvent.keyDown(panel, { key: "Escape" });
        expect(screen.queryByRole("dialog", { name: "What Business System does" })).toBeNull();
        expect(screen.queryByText("Assistant")).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: "What Business System does: what this means" }));
        fireEvent.mouseDown(document.body);
        expect(screen.queryByRole("dialog", { name: "What Business System does" })).toBeNull();

    });

});

describe("3. Infrastructure & Capability: each title's guidance is its 'i'", () => {

    it("has no Hide Help button: each column title has its own 'i' (owner, 2026-12-03), the guidance closed to begin with", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);
        // (Identity holds what the Business System waits for (U1): Lumen's answers.)
        OrganizationService.saveSystemState(organization.id, 1, (lumen as unknown as { systems: Record<string, unknown> }).systems["1"]);
        const business = systems.find(system => system.id === "business")!;

        const renderPage = (targetSectionNumber: number) => render(
            <MemoryRouter initialEntries={[{ pathname: "/conversation", state: { system: business, targetSectionNumber, resume: {} } }]}>
                <Routes>
                    <Route path="/conversation" element={<Conversation />} />
                </Routes>
            </MemoryRouter>
        );

        // Page 3 (a number per page: Foundation 1, Customer Engagement 2).
        const page = renderPage(3);
        expect(screen.queryByRole("button", { name: /Hide Help|Need Help/ })).toBeNull();
        const note = screen.getByRole("button", { name: "Infrastructure: what this means" });
        expect(note.getAttribute("aria-expanded")).toBe("false");
        expect(screen.getByRole("button", { name: "Offering's Capability: what this means" })).toBeTruthy();
        expect(document.querySelector(".card-title-row .label-arrow")).toBeNull();
        fireEvent.click(note);
        // (One point since 2026-12-16 (Interface 9 s3.7): the page's own, what it records.)
        expect(screen.getByRole("dialog", { name: "Infrastructure" }).textContent).toMatch(/Record the resources/);
        page.unmount();

        // Page 2 (Customer Engagement) has none either: the guidance of each section title is its "i".
        const second = renderPage(2);
        expect(screen.queryByRole("button", { name: /Hide Help|Need Help/ })).toBeNull();
        second.unmount();

        // Page 1 (Foundation) is drawn as tiles too: no Hide Help button.
        renderPage(1);
        expect(screen.queryByRole("button", { name: /Hide Help|Need Help/ })).toBeNull();
        expect(document.querySelector(".card-title-row .info-note-button")).toBeNull();

    });

});

/* A WAITING PAGE (U3; owner, 2026-12-23 15:58 UTC+2: "A- for foundation and Engagement / B - for the rest"): whatever opens a Business page, a page whose list is not
   answered in Identity says what to answer, each answer with Go there, in place of its content; nothing saved is touched. */
describe("The Business System's waiting pages", () => {

    const business = () => systems.find(system => system.id === "business")!;
    const renderPage = (targetSectionNumber: number) => render(
        <MemoryRouter initialEntries={[{ pathname: "/conversation", state: { system: business(), targetSectionNumber, resume: {} } }]}>
            <Routes>
                <Route path="/conversation" element={<Conversation />} />
            </Routes>
        </MemoryRouter>
    );

    it("a new Organisation's page 1 lists list A, each with Go there", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);

        renderPage(1);
        expect(screen.getByText("Answer Country, Activities and Seller & Buyer Relationship in Identity first.")).toBeTruthy();
        expect(screen.getAllByRole("button", { name: /Go there/ }).length + screen.queryAllByRole("link", { name: /Go there/ }).length).toBe(3);

    });

    it("page 3 waits for the Legal Form and a founder while page 1 opens", () => {

        const organization = OrganizationService.create("Quillfield");
        vi.spyOn(OrganizationService, "getSelected").mockReturnValue(organization.id);
        const state = structuredClone((lumen as unknown as { systems: Record<string, unknown> }).systems["1"]) as { responses: Array<{ value?: { organisation?: Record<string, unknown>; founders?: unknown[] } }> };
        const entity = state.responses.find(response => response.value?.organisation)!.value!;
        entity.organisation!.legalForm = "";
        entity.organisation!.legalFormOther = "";
        OrganizationService.saveSystemState(organization.id, 1, state);

        const first = renderPage(1);
        expect(document.querySelector(".business-waiting")).toBeNull();
        first.unmount();

        renderPage(3);
        expect(screen.getByText("Answer Legal Form in Identity first.")).toBeTruthy();

    });

});
