import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ErrorBoundary from "./ErrorBoundary.tsx";
import { forgetStaleReload, isStalePartError, partAddress, reloadForStalePart, STALE_RELOAD_GUARD_MS, STALE_RELOAD_KEY } from "./staleChunk.ts";

describe("a part of the app from an older release (a tab opened before a new release)", () => {

    beforeEach(() => { sessionStorage.clear(); forgetStaleReload(); });
    afterEach(() => { cleanup(); vi.restoreAllMocks(); });

    it("is told by the browsers' words for a lazily loaded part that could not be fetched", () => {
        expect(isStalePartError(new TypeError("Failed to fetch dynamically imported module: /assets/OrganizationCalendarPanel-BMJyJ_-M.js"))).toBe(true);
        expect(isStalePartError(new TypeError("error loading dynamically imported module"))).toBe(true);
        expect(isStalePartError(new TypeError("Importing a module script failed."))).toBe(true);
        expect(isStalePartError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
        expect(isStalePartError(new Error("Cannot read properties of undefined"))).toBe(false);
        expect(isStalePartError(undefined)).toBe(false);
    });

    it("reloads with the app's Reload first, then straight from the server, then shows the screen (no reload loop)", () => {
        const reload = vi.fn();
        const fromServer = vi.fn();
        expect(reloadForStalePart(undefined, 100_000, reload, fromServer)).toBe(true);
        expect(sessionStorage.getItem(STALE_RELOAD_KEY)).toBe("100000:1");
        expect(reload).toHaveBeenCalledTimes(1);
        // (The reloaded page, still out of date: the old service worker served the old release again.)
        forgetStaleReload();
        expect(reloadForStalePart(undefined, 105_000, reload, fromServer)).toBe(true);
        expect(fromServer).toHaveBeenCalledTimes(1);
        forgetStaleReload();
        expect(reloadForStalePart(undefined, 110_000, reload, fromServer)).toBe(false);
        expect(reload).toHaveBeenCalledTimes(1);
        expect(fromServer).toHaveBeenCalledTimes(1);
        // (Long after, a new release again: it reloads again.)
        forgetStaleReload();
        expect(reloadForStalePart(undefined, 100_000 + STALE_RELOAD_GUARD_MS + 1, reload, fromServer)).toBe(true);
        expect(reload).toHaveBeenCalledTimes(2);
    });

    it("fetches the failed part afresh on the second try: a page kept under the part's name is replaced by the part", () => {
        const fromServer = vi.fn();
        const error = new TypeError("Failed to fetch dynamically imported module: http://localhost/assets/BetaPopups-Brpzaqa_.js");
        expect(reloadForStalePart(error, 100_000, vi.fn(), fromServer)).toBe(true);
        forgetStaleReload();
        expect(reloadForStalePart(error, 105_000, vi.fn(), fromServer)).toBe(true);
        expect(fromServer).toHaveBeenCalledWith("http://localhost/assets/BetaPopups-Brpzaqa_.js");
        expect(partAddress(new TypeError("Importing a module script failed."))).toBeNull();
    });

    it("never lets go of the offline files while offline", () => {
        const reload = vi.fn();
        const fromServer = vi.fn();
        expect(reloadForStalePart(undefined, 100_000, reload, fromServer)).toBe(true);
        forgetStaleReload();
        vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
        expect(reloadForStalePart(undefined, 105_000, reload, fromServer)).toBe(false);
        expect(fromServer).not.toHaveBeenCalled();
    });

    it("waits for a reload already under way: a second part failing in the same page reloads nothing more", () => {
        const reload = vi.fn();
        expect(reloadForStalePart(undefined, 100_000, reload)).toBe(true);
        expect(reloadForStalePart(undefined, 100_001, reload)).toBe(true);
        expect(reload).toHaveBeenCalledTimes(1);
    });

    it("shows no error screen for it, even when two parts fail together; a failure after both tries shows the screen", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const reload = vi.fn();
        Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, reload } });
        function Stale(): never {
            throw new TypeError("Failed to fetch dynamically imported module: /assets/FirstVisitTour-old.js");
        }
        function Gone(): never {
            throw new Error("lazy: Expected the result of a dynamic import() call.");
        }
        const first = render(<><ErrorBoundary><Stale /></ErrorBoundary><ErrorBoundary><Gone /></ErrorBoundary></>);
        expect(reload).toHaveBeenCalledTimes(1);
        expect(screen.queryByText("Something went wrong.")).toBeNull();
        first.unmount();
        // (Both tries made in this tab within the guard's time: the failure is a real one.)
        sessionStorage.setItem(STALE_RELOAD_KEY, `${Date.now()}:2`);
        forgetStaleReload();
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
