import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { fieldLocation } from "./openField";
import { focusField } from "./jumpTo";
import FieldStatusLine from "../fields/FieldStatusLine";

afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.innerHTML = "";
});

describe("opening a field", () => {

    it("opens the field's System at its page, with the field to focus", () => {
        const location = fieldLocation("1.3:organization/legal-form", ["organization"]);
        expect(location?.pathname).toBe("/introduction");
        expect(location?.state.system.number).toBe(1);
        expect(location?.state.targetSectionNumber).toBe(3);
        expect(location?.state.focusField).toEqual({ key: "1.3:organization/legal-form", anchors: ["organization"] });
        expect(fieldLocation("99.1:x")).toBeNull();
    });

    it("focuses and highlights the field once it is on the page", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        const field = document.createElement("div");
        field.dataset.fieldKey = "1.3:organization/legal-form";
        const input = document.createElement("input");
        field.append(input);

        focusField("1.3:organization/legal-form");
        // Not rendered yet: it waits for it.
        vi.advanceTimersByTime(200);
        document.body.append(field);
        vi.advanceTimersByTime(200);

        expect(document.activeElement).toBe(input);
        expect(field.classList.contains("jump-highlight")).toBe(true);
    });

});

describe("a link to a page's section that a tile holds (Design 2 s10; the links walk, 2026-12-15)", () => {

    it("presses the tile that also holds the section: a link to the Vision opens Mission & Vision", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        const tile = document.createElement("button");
        tile.className = "section-tile";
        tile.dataset.fieldKey = "1.2:mission-vision";
        tile.dataset.rail = "mission";
        tile.dataset.also = "vision";
        const pressed = vi.fn();
        tile.addEventListener("click", pressed);
        document.body.append(tile);

        focusField("1.1:vision");
        vi.advanceTimersByTime(3000);

        expect(pressed).toHaveBeenCalledTimes(1);
    });

    it("lands on a section drawn as a chapter of the page, never on a tile", () => {
        vi.useFakeTimers();
        window.scrollTo = () => undefined;
        const chapter = document.createElement("section");
        chapter.dataset.rail = "infrastructure";
        chapter.textContent = "Infrastructure";
        document.body.append(chapter);

        focusField("3.3:infrastructure");
        vi.advanceTimersByTime(400);

        expect(chapter.classList.contains("jump-highlight")).toBe(true);
    });
});

describe("the field status line", () => {

    it("says nothing when there is nothing to say", () => {
        const { container } = render(<FieldStatusLine label="Legal Form" />);
        expect(container.textContent).toBe("");
    });

    it("says a scenario's own value, with its reset", () => {
        const reset = vi.fn();
        render(<FieldStatusLine label="Price" changedIn="Slow start" onReset={reset} />);
        expect(screen.getByText(/Changed in Slow start/)).toBeTruthy();
        screen.getByRole("button", { name: "Reset" }).click();
        expect(reset).toHaveBeenCalled();
    });

});
