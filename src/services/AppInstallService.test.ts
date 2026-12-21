import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { AppInstallService, takeUpdateOrReload, UPDATE_TAKEOVER_MS, watchForUpdates } from "./AppInstallService";

describe("AppInstallService", () => {

    it("offers Install once the browser fires its install prompt, and opens the browser's dialog", async () => {
        AppInstallService.start();
        expect(AppInstallService.state().canInstall).toBe(false);

        const prompt = vi.fn(async () => {});
        const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), { prompt });
        window.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
        expect(AppInstallService.state().canInstall).toBe(true);

        await AppInstallService.install();
        expect(prompt).toHaveBeenCalledOnce();
        expect(AppInstallService.state().canInstall).toBe(false);
    });

    it("looks for a new version when the app comes back to the screen, and every hour while it stays open", () => {
        vi.useFakeTimers();
        const check = vi.fn();
        let visibility = "hidden";
        const page = Object.defineProperty(new EventTarget(), "visibilityState", { get: () => visibility }) as unknown as Document;
        watchForUpdates(check, page, 1000);
        page.dispatchEvent(new Event("visibilitychange"));
        expect(check).not.toHaveBeenCalled();
        visibility = "visible";
        page.dispatchEvent(new Event("visibilitychange"));
        expect(check).toHaveBeenCalledTimes(1);
        vi.advanceTimersByTime(1000);
        expect(check).toHaveBeenCalledTimes(2);
        vi.useRealTimers();
    });

    it("reloads the page when no new version waits", async () => {
        const reload = vi.fn();
        const original = window.location;
        Object.defineProperty(window, "location", { configurable: true, value: { ...original, reload } });
        await AppInstallService.reload();
        expect(reload).toHaveBeenCalledOnce();
        Object.defineProperty(window, "location", { configurable: true, value: original });
    });


    it("reloads anyway when the waiting version does not take over in time (it was replaced by a newer one)", async () => {
        vi.useFakeTimers();
        const reload = vi.fn();
        await takeUpdateOrReload(async () => {}, reload, UPDATE_TAKEOVER_MS);
        expect(reload).not.toHaveBeenCalled();
        vi.advanceTimersByTime(UPDATE_TAKEOVER_MS);
        expect(reload).toHaveBeenCalledOnce();
        vi.useRealTimers();
    });

    it("keeps the fonts for offline use as woff2 only, not their older .woff copies (Research 12, s4)", () => {
        const config = readFileSync("vite.config.ts", "utf8");
        const patterns = /globPatterns:\s*\[([^\]]*)\]/.exec(config)?.[1] ?? "";
        expect(patterns).toMatch(/\bwoff2\b/);
        expect(patterns).not.toMatch(/\bwoff\b(?!2)/);
    });

    it("leaves the industry code lists out of the install and stores each the first time it is read (Research 12, s4)", async () => {
        const { readdirSync } = await import("node:fs");
        const config = readFileSync("vite.config.ts", "utf8");
        const ignored = /INDUSTRY_CODE_LISTS = "([^"]*)"/.exec(config)?.[1] ?? "";
        const lists = readdirSync("src/data/classifications").filter(name => name.endsWith(".json")).map(name => name.replace(/\.json$/, ""));
        expect(lists.length).toBeGreaterThan(0);
        for (const list of lists) {
            expect(ignored).toContain(list);
            expect(/INDUSTRY_CODE_LIST_URL = (.*);/.exec(config)?.[1] ?? "").toContain(list);
        }
        expect(config).toMatch(/globIgnores: \[INDUSTRY_CODE_LISTS\]/);
        expect(config).toMatch(/urlPattern: INDUSTRY_CODE_LIST_URL, handler: "CacheFirst"/);
    });

});
