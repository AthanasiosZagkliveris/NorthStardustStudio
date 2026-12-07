import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import SettingsPreferences from "./SettingsPreferences";
import { PreferencesService } from "../../services/PreferencesService";

/* THE PREFERENCES (Research 22, S1 and S2): the person's own choices at the top of Settings, kept on this device. */
describe("Settings' Preferences", () => {

    afterEach(() => {
        cleanup();
        localStorage.clear();
    });

    it("holds Appearance, Date presentation, Week starts on and Your name, in that order", () => {
        const { container } = render(<SettingsPreferences />);
        const labels = [...container.querySelectorAll(".settings-field .settings-label")].map(label => label.textContent?.trim().replace(/i$/, "").trim());
        expect(labels).toEqual(["Appearance", "Date presentation", "Week starts on", "Your name"]);
    });

    it("shows the stored choices and keeps a new week start for every calendar", () => {
        PreferencesService.setDateFormat("US");
        render(<SettingsPreferences />);
        expect(screen.getByRole("button", { name: "Date presentation: MM/DD (US)" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Week starts on: Monday" }));
        fireEvent.click(screen.getByRole("option", { name: "Sunday" }));
        expect(PreferencesService.getWeekStart()).toBe("sunday");
    });

    it("keeps Your name once it is typed and the box is left", () => {
        render(<SettingsPreferences />);
        const box = screen.getByRole("textbox", { name: "Your name" });
        fireEvent.change(box, { target: { value: "  Ada  " } });
        fireEvent.blur(box);
        expect(PreferencesService.getUserName()).toBe("Ada");
    });

});
