import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

// No Organisation selected in storage: the header draws its links without the Organisation's mark.
const SAVED = vi.hoisted(() => ({ status: "saved" }));

vi.mock("../../services/OrganizationService", () => ({
    OrganizationService: {
        getSaveState: () => SAVED,
        subscribeSaveState: () => () => undefined,
        getSelected: () => null
    }
}));

import AppHeader from "./AppHeader";

afterEach(cleanup);

/** Where the router stands, and the Capability it was asked for. */
function Where() {
    const location = useLocation();
    return <output data-testid="where">{location.pathname + " " + ((location.state as { capability?: string } | null)?.capability ?? "")}</output>;
}

function renderAt(path: string, organizationName?: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AppHeader organizationName={organizationName} />
            <Routes><Route path="*" element={<Where />} /></Routes>
        </MemoryRouter>
    );
}

// Interface 1, "The header's two links" (owner, 2026-12-11).
describe("The header's two links", () => {

    it("the TILES logo and word open the Organisations (the Landing page)", () => {

        renderAt("/conversation", "Lumen & Loom Studio");

        const home = screen.getByRole("link", { name: "Tiles" });
        expect(home.getAttribute("href")).toBe("/");
        fireEvent.click(home);
        expect(screen.getByTestId("where").textContent).toBe("/ ");

    });

    it("the Organisation's name opens its Foundation page", () => {

        renderAt("/conversation", "Lumen & Loom Studio");

        const foundation = screen.getByRole("link", { name: /Lumen & Loom Studio/ });
        expect(foundation.getAttribute("href")).toBe("/assistant");
        fireEvent.click(foundation);
        expect(screen.getByTestId("where").textContent).toBe("/assistant foundation");

    });

    it("on the Landing page the TILES link says it is the current page, and there is no Organisation link", () => {

        renderAt("/");

        expect(screen.getByRole("link", { name: "Tiles" }).getAttribute("aria-current")).toBe("page");
        expect(document.querySelector(".app-header-home")).toBeNull();

    });

});
