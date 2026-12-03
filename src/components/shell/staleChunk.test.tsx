import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ErrorBoundary from "./ErrorBoundary.tsx";
import { isStalePartError, reloadForStalePart, STALE_RELOAD_GUARD_MS, STALE_RELOAD_KEY } from "./staleChunk.ts";

describe("a part of the app from an older release (a tab opened before a new release)", () => {

    beforeEach(() => sessionStorage.clear());
    afterEach(() => { cleanup(); vi.restoreAllMocks(); });

    it("is told by the browsers' words for a lazily loaded part that could not be fetched", () => {
        expect(isStalePartError(new TypeError("Failed to fetch dynamically imported module: /assets/OrganizationCalendarPanel-BMJyJ_-M.js"))).toBe(true);
        expect(isStalePartError(new TypeError("error loading dynamically imported module"))).toBe(true);
        expect(isStalePartError(new TypeError("Importing a module script failed."))).toBe(true);
        expect(isStalePartError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
        expect(isStalePartError(new Error("Cannot read properties of undefined"))).toBe(false);
        expect(isStalePartError(undefined)).toBe(false);
    });

    it("reloads the page once, and not again within the guard's time (no reload loop)", () => {
        const reload = vi.fn();
        expect(reloadForStalePart(100_000, reload)).toBe(true);
        expect(sessionStorage.getItem(STALE_RELOAD_KEY)).toBe("100000");
        expect(reloadForStalePart(100_000 + STALE_RELOAD_GUARD_MS - 1, reload)).toBe(false);
        expect(reload).toHaveBeenCalledTimes(1);
        // (Long after, a new release again: it reloads again.)
        expect(reloadForStalePart(100_000 + STALE_RELOAD_GUARD_MS + 1, reload)).toBe(true);
        expect(reload).toHaveBeenCalledTimes(2);
    });

    it("shows no error screen for it: the page reloads itself; a second failure soon after shows the screen", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const reload = vi.fn();
        Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, reload } });
        function Stale(): never {
            throw new TypeError("Failed to fetch dynamically imported module: /assets/OrganizationCalendarPanel-old.js");
        }
        const first = render(<ErrorBoundary><Stale /></ErrorBoundary>);
        expect(reload).toHaveBeenCalledTimes(1);
        expect(screen.queryByText("Something went wrong.")).toBeNull();
        first.unmount();
        render(<ErrorBoundary><Stale /></ErrorBoundary>);
        expect(reload).toHaveBeenCalledTimes(1);
        expect(screen.getByText("Something went wrong.")).toBeTruthy();
    });

    it("leaves any other error to the error screen", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const reload = vi.fn();
        Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, reload } });
        function Broken(): never {
            throw new Error("Cannot read properties of undefined");
        }
        render(<ErrorBoundary><Broken /></ErrorBoundary>);
        expect(reload).not.toHaveBeenCalled();
        expect(screen.getByText("Something went wrong.")).toBeTruthy();
    });

});
