import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import Landing from "./Landing";
import { WelcomeService } from "../services/WelcomeService";
import { OrganizationService } from "../services/OrganizationService";

afterEach(() => {
    cleanup();
    localStorage.clear();
});

function importFile(contents: unknown) {

    const input = screen.getByLabelText("Organisation file to import");

    fireEvent.change(input, {
        target: { files: [new File([JSON.stringify(contents)], "organization.json", { type: "application/json" })] }
    });

}

describe("Landing import of an Organisation file", () => {

    it("says plainly that a file from a newer version cannot be imported", async () => {

        render(<MemoryRouter><Landing /></MemoryRouter>);

        importFile({ formatVersion: 4, name: "Future", systems: {}, products: [] });

        expect((await screen.findByRole("alert")).textContent)
            .toBe("That file was saved by a newer version of North Stardust. Update the app, then import it again.");
        expect(screen.queryByDisplayValue("Future")).toBeNull();

    });

    it("imports a version 1 file as before", async () => {

        render(<MemoryRouter><Landing /></MemoryRouter>);

        importFile({ name: "Quillfield", systems: {}, products: [] });

        expect(await screen.findByDisplayValue("Quillfield")).toBeTruthy();
        expect(screen.queryByRole("alert")).toBeNull();

    });

});

describe("Landing reload", () => {

    it("offers Reload beside Add, Import and Export, which reloads the app view and keeps the data", async () => {

        const reload = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", { configurable: true, value: { ...original, reload } });

        try {
            render(<MemoryRouter><Landing /></MemoryRouter>);
            const button = screen.getByRole("button", { name: /^Reload the app/ });
            // (With Add, Import and Export, owner, 2026-11-22 20:35 UTC+2: "Place the reload with the other similar buttons".)
            expect(button.closest(".organization-actions")).toBeTruthy();
            fireEvent.click(button);
            await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
        } finally {
            Object.defineProperty(window, "location", { configurable: true, value: original });
        }

    });


    it("refreshes the saved examples from the current example files, and no other Organisation", async () => {

        const reload = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", { configurable: true, value: { ...original, reload } });

        try {
            const { OrganizationService } = await import("../services/OrganizationService");
            const lumen = (await import("../data/examples/lumen-and-loom-studio.json")).default as { id: string };
            // An old copy of the example (and an Organization of the user's own) are saved.
            localStorage.setItem("northstardust-organizations", JSON.stringify([{ id: lumen.id, name: "Lumen & Loom Studio", createdAt: 1 }, { id: "mine", name: "Mine", createdAt: 2 }]));
            localStorage.setItem("northstardust-organization-" + lumen.id, JSON.stringify({ id: lumen.id, name: "Lumen & Loom Studio", createdAt: 1, systems: { old: true }, products: [] }));
            localStorage.setItem("northstardust-organization-mine", JSON.stringify({ id: "mine", name: "Mine", createdAt: 2, systems: { mine: true }, products: [] }));
            render(<MemoryRouter><Landing /></MemoryRouter>);
            fireEvent.click(screen.getByRole("button", { name: /^Reload the app/ }));
            await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
            const refreshed = OrganizationService.loadDocument(lumen.id)!;
            expect(Object.keys(refreshed.systems)).not.toContain("old");
            expect(OrganizationService.loadDocument("mine")!.systems).toEqual({ mine: true });
            expect(OrganizationService.list().map(entry => entry.id).sort()).toEqual([lumen.id, "mine"].sort());
        } finally {
            Object.defineProperty(window, "location", { configurable: true, value: original });
        }

    });

});

describe("Landing header Workbook", () => {

    it("shows the Handbook in the header's place of the Workbook, and it opens the Handbook (owner, 2026-11-22)", () => {

        function Where() {
            const location = useLocation();
            return <p>{location.pathname + " " + JSON.stringify((location.state as { total?: boolean } | null)?.total)}</p>;
        }
        render(
            <MemoryRouter>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/workbook" element={<Where />} />
                </Routes>
            </MemoryRouter>
        );

        // The Review and Glossary buttons are gone: the Workbook holds them (owner, 2026-11-09).
        expect(screen.queryByRole("button", { name: /^Review/ })).toBeNull();
        expect(screen.queryByRole("button", { name: /^Glossary/ })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: /^Handbook/ }));
        expect(screen.getByText("/workbook true")).toBeTruthy();

    });

});

describe("Landing user name", () => {

    it("has no label above the box: the words inside it say what is asked and why, and name it for a screen reader", () => {

        render(<MemoryRouter><Landing /></MemoryRouter>);

        const box = screen.getByRole("textbox", { name: "Your name" });
        expect(box.getAttribute("placeholder")).toBe("Your name");
        expect(document.querySelector(".user-name-label")).toBeNull();
        expect(screen.queryByText(/^User Name$/i)).toBeNull();

    });

});

describe("Landing storage warning", () => {

    it("asks for an Export when the browser will not keep the data, and says nothing when it will", async () => {

        const { IndexedDbStorage } = await import("../services/IndexedDbStorage");
        const text = "Export each Organisation to keep a copy: this browser may clear its stored data when space runs low.";

        const keep = vi.spyOn(IndexedDbStorage, "keep").mockResolvedValue(false);
        render(<MemoryRouter><Landing /></MemoryRouter>);
        expect(await screen.findByText(text)).toBeTruthy();
        cleanup();

        keep.mockResolvedValue(true);
        render(<MemoryRouter><Landing /></MemoryRouter>);
        await waitFor(() => expect(keep).toHaveBeenCalledTimes(2));
        expect(screen.queryByText(text)).toBeNull();
        keep.mockRestore();

    });

});

describe("Landing welcome (PR 206; Interface 12 replaces it)", () => {

    function renderWelcome() {
        vi.spyOn(WelcomeService, "mustShow").mockImplementation(what => !WelcomeService.seen(what));
        function Where() {
            return <span data-testid="where">{useLocation().pathname}</span>;
        }
        render(
            <MemoryRouter initialEntries={["/"]}>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/assistant" element={<Where />} />
                </Routes>
            </MemoryRouter>
        );
    }

    afterEach(() => vi.restoreAllMocks());

    it("shows once: its title, three lines and two buttons; Start my business selects the Organisation's name box", async () => {

        renderWelcome();

        const dialog = screen.getByRole("dialog", { name: "How TILES works" });
        expect(dialog.querySelectorAll(".confirmation-question")).toHaveLength(3);
        expect([...dialog.querySelectorAll("button")].map(button => button.textContent)).toEqual(["Open an example", "Start my business"]);

        fireEvent.click(screen.getByRole("button", { name: "Start my business" }));
        expect(screen.queryByRole("dialog", { name: "How TILES works" })).toBeNull();
        await waitFor(() => expect(document.activeElement?.classList.contains("organization-name-input")).toBe(true));
        expect(WelcomeService.seen("welcome")).toBe(true);

        cleanup();
        renderWelcome();
        expect(screen.queryByRole("dialog", { name: "How TILES works" })).toBeNull();

    });

    it("closes with Escape", () => {

        renderWelcome();
        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.queryByRole("dialog", { name: "How TILES works" })).toBeNull();
        expect(WelcomeService.seen("welcome")).toBe(true);

    });

    it("opens an example with Open an example, adding it when the device has none", async () => {

        renderWelcome();
        fireEvent.click(screen.getByRole("button", { name: "Open an example" }));
        expect((await screen.findByTestId("where")).textContent).toBe("/assistant");
        expect(OrganizationService.list().some(organization => organization.name === "Lumen & Loom Studio")).toBe(true);

    });

});
