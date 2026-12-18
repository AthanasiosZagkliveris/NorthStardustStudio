import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";

import GlobalSettings from "./GlobalSettings";
import ToolsMenu from "../components/menu/ToolsMenu";
import { asGlobalSettings } from "../framework/engine/GlobalSettings";
import { OrganizationService } from "../services/OrganizationService";

function Where({ name }: { name: string }) {
    const location = useLocation();
    return <p>{name + " at " + location.pathname}</p>;
}

let organizationId = "";

beforeEach(() => {
    localStorage.clear();
    organizationId = OrganizationService.create("Lumen").id;
    OrganizationService.setSelected(organizationId);
});

afterEach(cleanup);

const saved = () => asGlobalSettings(OrganizationService.getGlobalSettings(organizationId));

function open() {
    render(
        <MemoryRouter initialEntries={["/settings"]}>
            <Routes><Route path="/settings" element={<GlobalSettings />} /></Routes>
        </MemoryRouter>
    );
}

describe("opening Global Settings", () => {

    it("opens from the header button, and returns to where it was opened from on Escape", () => {
        render(
            <MemoryRouter initialEntries={["/introduction"]}>
                <ToolsMenu organizationOpen focusable={false} />
                <Routes>
                    <Route path="/introduction" element={<Where name="The interview" />} />
                    <Route path="/settings" element={<GlobalSettings />} />
                </Routes>
            </MemoryRouter>
        );
        act(() => { fireEvent.click(screen.getByRole("button", { name: "Menu" })); });
        act(() => { fireEvent.click(screen.getByRole("menuitem", { name: "Settings" })); });
        expect(screen.getByRole("heading", { name: /^Settings/ })).toBeTruthy();
        act(() => { fireEvent.keyDown(window, { key: "Escape" }); });
        expect(screen.getByText("The interview at /introduction")).toBeTruthy();
    });

});

describe("the Global Settings screen", () => {

    it("shows the starting values and lists the figures of the cost model", () => {
        open();
        for (const name of [
            "Employer on-cost coefficient", "Capitalisation limit",
            "Royalty on sales", "Affiliate network or influencer commission", "Sales agent or B2B broker commission", "Target operating reserve"
        ]) {
            expect(screen.getByLabelText(name)).toBeTruthy();
        }
        expect((screen.getByLabelText("Target operating reserve") as HTMLInputElement).value).toBe("3");
        // (No income tax rate of its own: Page 4's Plan Settings own it, Records 2, section 5.5.6.)
        expect(screen.queryByLabelText("Corporate income tax rate")).toBeNull();
        // (Only a group that holds an asset is listed: this organization has none.)
        expect(screen.queryByLabelText("Production Machinery")).toBeNull();
        // (No answer names a provider yet: the Channel Fee Table shows no row; the rows wait in the settings for an answer that names them.)
        expect(screen.queryByLabelText("Channel 1")).toBeNull();
    });

    it("saves a figure at once, kept to what a number box takes", () => {
        open();
        fireEvent.change(screen.getByLabelText("Employer on-cost coefficient"), { target: { value: "25" } });
        fireEvent.change(screen.getByLabelText("Capitalisation limit"), { target: { value: "5x00" } });
        expect(saved().onCostRate).toBe("25");
        expect(saved().capitalisationLimit).toBe("");
        fireEvent.change(screen.getByLabelText("Capitalisation limit"), { target: { value: "500" } });
        expect(saved().capitalisationLimit).toBe("500");
    });

    it("keeps the contingency rates: 10% for the startup fund and 4% for the operational one to begin with", () => {
        open();
        expect((screen.getByLabelText("Startup Contingency Fund") as HTMLInputElement).value).toBe("10");
        expect((screen.getByLabelText("Operational Contingency Fund") as HTMLInputElement).value).toBe("4");
        fireEvent.change(screen.getByLabelText("Startup Contingency Fund"), { target: { value: "15" } });
        expect(saved().startupContingencyRate).toBe("15");
    });

    it("lists only the groups that hold an asset", () => {
        open();
        expect(screen.queryByLabelText("Furniture & Fittings")).toBeNull();
    });

    it("draws the Channel Fee Table's rows from the channels alone: no row while no channel names one, no add and no x (owner, 2026-11-15 16:37)", () => {
        open();
        expect(screen.queryByRole("button", { name: "+ Add channel" })).toBeNull();
        expect(screen.queryByRole("button", { name: /^Remove channel/ })).toBeNull();
        expect(within(screen.getByRole("table", { name: "Channel Fee Table" })).getAllByRole("row")).toHaveLength(1);
    });

    it("has no table-wide Reset: a row puts back its own value from beside its name (owner, 2026-12-01 18:55 UTC+2)", () => {
        open();
        expect(screen.queryByTitle("Reset the Channel Fee Table to the app's rates for your country")).toBeNull();
        expect(screen.queryByRole("button", { name: "Reset" })).toBeNull();
    });

    it("is kept for the Organisation it belongs to", () => {
        const other = OrganizationService.create("Quillfield").id;
        OrganizationService.setSelected(organizationId);
        open();
        fireEvent.change(screen.getByLabelText("Capitalisation limit"), { target: { value: "40" } });
        expect(asGlobalSettings(OrganizationService.getGlobalSettings(other)).capitalisationLimit).toBe("");
        expect(saved().capitalisationLimit).toBe("40");
    });

});

describe("the Business stages of the Global Settings", () => {

    it("lists the four stages with their durations, Planning worked out (no box), Launching and Managing in months, Growing in years, and the defaults to start with", () => {
        open();
        const table = screen.getByRole("table", { name: "Business stages" });
        expect(within(table).getAllByRole("row").slice(1).map(row => within(row).getAllByRole("rowheader")[0].textContent?.replace(/i$/, ""))).toEqual(["Planning", "Launching", "Managing", "Growing"]);
        // The columns: the stage, the action, the date (the key point), the duration, the unit it is in.
        expect(within(table).getAllByRole("columnheader").map(head => head.textContent)).toEqual(["Stage", "Start", "End", "Duration"]);
        expect(within(within(table).getAllByRole("row")[4]).getAllByRole("cell").map(cell => cell.textContent).filter(Boolean)).toEqual(["years"]);
        // (Planning runs from the Plan Start to the Opening Date: shown, never typed.)
        expect(screen.queryByLabelText("Planning duration (months)")).toBeNull();
        expect((screen.getByLabelText("Launching duration (months)") as HTMLInputElement).value).toBe("12");
        expect((screen.getByLabelText("Managing duration (months)") as HTMLInputElement).value).toBe("12");
        expect((screen.getByLabelText("Growing duration (years)") as HTMLInputElement).value).toBe("3");
    });

    it("takes whole numbers only, keeps them, and resets a stage from beside its name", () => {
        open();
        const launching = screen.getByLabelText("Launching duration (months)") as HTMLInputElement;
        // (A decimal point, or more than 120 months, is refused: the box keeps what it had.)
        fireEvent.change(launching, { target: { value: "18.5" } });
        expect(launching.value).toBe("12");
        fireEvent.change(launching, { target: { value: "1200" } });
        expect(launching.value).toBe("12");
        fireEvent.change(launching, { target: { value: "18" } });
        expect(launching.value).toBe("18");
        expect(saved().stageDurations.launching).toBe("18");

        fireEvent.change(screen.getByLabelText("Growing duration (years)"), { target: { value: "5" } });
        expect(saved().stageDurations.growing).toBe("5");

        // Each changed stage has its own Reset beside its name, and only while it differs.
        fireEvent.click(screen.getByRole("button", { name: "Reset Launching to 12 months" }));
        expect(saved().stageDurations.launching).toBe("12");
        expect(screen.queryByRole("button", { name: "Reset Launching to 12 months" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Reset Growing to 3 years" }));
        expect(saved().stageDurations).toEqual({ launching: "12", managing: "12", growing: "3" });
    });

    it("highlights the stage the business is in today, from the Opening Date, and says the rest in the \"i\" of the title", () => {
        OrganizationService.saveGlobalSettings(organizationId, { ...saved(), openingDate: "2000-01-01" });
        open();
        const rows = within(screen.getByRole("table", { name: "Business stages" })).getAllByRole("row").slice(1);
        expect(rows.map(row => row.getAttribute("aria-current") === "true")).toEqual([false, false, false, true]);
        expect(rows[3].className).toContain("settings-stage-current");
        // (Start and End: Planning runs from the Plan Start (here the Opening Date's month: no cost comes before it) to the Opening Date, where Launching starts; Managing runs from 12 months after it to 24.)
        expect(within(rows[0]).getAllByRole("cell").map(cell => cell.textContent)).toEqual(["1 Jan 2000", "1 Jan 2000", "0months"]);
        expect(within(rows[2]).getAllByRole("cell").slice(0, 2).map(cell => cell.textContent)).toEqual(["1 Jan 2001", "1 Jan 2002"]);
        // (The label's last word stands with its "i" (LabelWords): the label is read whole.)
        expect(screen.getAllByText((_, node) => node?.classList.contains("settings-label") === true && node.textContent?.startsWith("Opening Date") === true).length).toBe(1);
        expect(screen.getByRole("button", { name: "Business stages: what this means" })).toBeTruthy();
    });

});

describe("what Search finds in Settings (Research 22, S6)", () => {

    it("every setting Search lists has its row or section on the page", async () => {
        const { SETTINGS_INDEX } = await import("../components/menu/settingsIndex");
        open();
        // (A new Organisation has no Financial Foundation answer yet, so no Financial plan section.)
        const missing = SETTINGS_INDEX
            .filter(setting => setting.section !== "Financial plan")
            .filter(setting => !document.querySelector('[data-anchor="' + setting.anchor + '"], [data-rail="' + setting.anchor + '"]'))
            .map(setting => setting.label);
        expect(missing).toEqual([]);
    });

    it("opens at the row a result names, its box focused", async () => {
        render(
            <MemoryRouter initialEntries={[{ pathname: "/settings", state: { land: "setting-target-operating-reserve" } }]}>
                <Routes><Route path="/settings" element={<GlobalSettings />} /></Routes>
            </MemoryRouter>
        );
        const row = document.querySelector('[data-anchor="setting-target-operating-reserve"]');
        expect(row).toBeTruthy();
        await waitFor(() => expect(row?.contains(document.activeElement)).toBe(true));
    });

});
