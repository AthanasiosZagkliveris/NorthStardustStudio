// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://app.northstardust.studio/?source=play"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** The counts the device sends, read from the fetch calls. */
let sent: Record<string, unknown>[] = [];

async function load(timeZone = "Europe/London") {
    vi.resetModules();
    vi.stubEnv("VITE_COUNTS", "on");
    vi.doMock("../data/edition", async (original) => ({ ...await original<typeof import("../data/edition")>(), EDITION: "foundation" }));
    vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({ timeZone } as Intl.ResolvedDateTimeFormatOptions);
    return (await import("./UsageCountService")).UsageCounts;
}

beforeEach(() => {
    localStorage.clear();
    sent = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => { sent.push(JSON.parse(String(init.body))); return new Response(null, { status: 204 }); }));
});
afterEach(() => { vi.doUnmock("../data/edition"); vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("the usage counts on a device", () => {
    it("send only the listed fields, after the first press, with the store's source", async () => {
        const counts = await load();
        counts.start();
        expect(sent).toEqual([]);
        window.dispatchEvent(new Event("pointerdown"));
        expect(sent.map(count => count.event)).toEqual(["opened", "active-week"]);
        const allowed = ["event", "place", "weeksSinceFirst", "source", "detail", "group", "version"];
        sent.forEach(count => Object.keys(count).forEach(key => expect(allowed).toContain(key)));
        expect(sent[0].source).toBe("play");
        expect(Object.keys(JSON.parse(localStorage.getItem("northstardust-usage-counts")!)).sort()).toEqual(["firstWeek", "lastDay", "lastWeek"]);
    });

    it("count a document exported in the founder's own Organisation, never in an example", async () => {
        const counts = await load();
        counts.step("document-exported", { id: "own-1", name: "Harbour Kayaks" }, "business-plan");
        counts.step("document-exported", { id: "example-lumen", name: "Lumen & Loom Studio" }, "business-plan");
        expect(sent.map(count => count.detail)).toEqual(["business-plan"]);
    });

    it("stop when the Settings switch is turned off", async () => {
        const counts = await load();
        expect(counts.isOn()).toBe(true);
        counts.setOn(false);
        expect(counts.isOn()).toBe(false);
        counts.step("system-completed", { id: "own-1", name: "Harbour Kayaks" }, "identity");
        expect(sent).toEqual([]);
    });

    it("ask first on an Irish time zone, and count only after Yes", async () => {
        const counts = await load("Europe/Dublin");
        expect(counts.mustAsk()).toBe(true);
        expect(counts.noticeShown()).toBe(false);
        expect(counts.isOn()).toBe(false);
        counts.start();
        window.dispatchEvent(new Event("keydown"));
        expect(sent).toEqual([]);
        counts.answer(true);
        expect(counts.mustAsk()).toBe(false);
        expect(sent.map(count => count.event)).toEqual(["opened", "active-week"]);
    });
});
