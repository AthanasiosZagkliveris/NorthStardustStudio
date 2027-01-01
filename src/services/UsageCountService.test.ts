import { describe, expect, it } from "vitest";
import { applyOwnerMark, Context, DeviceRecord, mayCount, mustAsk, openingCounts, screenGroup, stepCount } from "./UsageCountService";

const base: Context = { host: "app.northstardust.studio", edition: "foundation", tauri: false, online: true, timeZone: "Europe/London",
    search: "", interacted: true, standalone: false, now: new Date("2027-01-04T10:00:00Z") };
const at = (days: number) => new Date(base.now.getTime() + days * 86_400_000);

describe("the five scenarios of the proposal", () => {
    it("Aoife, Galway: asked first; No counts nothing; Yes counts her phone opening and stops at Business", () => {
        const ctx = { ...base, timeZone: "Europe/Dublin" };
        expect(mustAsk(ctx, {})).toBe(true);
        expect(openingCounts(ctx, {}).counts).toEqual([]);
        expect(openingCounts(ctx, { answer: "no" }).counts).toEqual([]);
        const yes = openingCounts(ctx, { answer: "yes" });
        expect(yes.counts.map(c => c.event)).toEqual(["opened", "active-week"]);
        expect(stepCount(ctx, yes.next, "system-completed", false, "identity")?.detail).toBe("identity");
    });

    it("Marcus, Leeds: installed on a laptop, opens weekly for 6 weeks: one install, 6 openings, back in week 5", () => {
        let rec: DeviceRecord = {};
        const events: string[] = [];
        const weeks: number[] = [];
        for (let w = 0; w < 6; w++) {
            const r = openingCounts({ ...base, standalone: true, now: at(w * 7) }, rec);
            r.counts.forEach(c => { events.push(c.event); if (c.event === "opened") weeks.push(c.weeksSinceFirst); });
            rec = r.next;
        }
        expect(events.filter(e => e === "installed")).toHaveLength(1);
        expect(weeks).toEqual([0, 1, 2, 3, 4, 5]);
        expect(events.filter(e => e === "active-week")).toHaveLength(6);
        expect(mayCount(base, { ...rec, off: true })).toBe(false);
    });

    it("Priya, Ontario: a Microsoft Store start address carries its source", () => {
        const r = openingCounts({ ...base, timeZone: "America/Toronto", standalone: true, search: "?source=msstore" }, {});
        expect(r.counts.every(c => c.source === "msstore")).toBe(true);
    });

    it("Tama, Tauranga: the iPhone install counts at the first Home Screen opening; offline counts nothing", () => {
        const ctx = { ...base, timeZone: "Pacific/Auckland", standalone: true };
        expect(openingCounts(ctx, {}).counts.map(c => c.event)).toEqual(["opened", "active-week", "installed"]);
        expect(openingCounts({ ...ctx, online: false }, {}).counts).toEqual([]);
    });

    it("Jess and Dan, Austin: each device counts once a day, so three devices, not two people", () => {
        const ctx = { ...base, timeZone: "America/Chicago" };
        const devices = [{}, {}, {}].map(rec => openingCounts(ctx, rec));
        expect(devices.flatMap(d => d.counts).filter(c => c.event === "active-week" && c.weeksSinceFirst === 0)).toHaveLength(3);
        expect(openingCounts(ctx, devices[0].next).counts).toEqual([]); // the same device again that day
        const nextDay = openingCounts({ ...ctx, now: at(1) }, devices[0].next).counts.map(c => c.event);
        expect(nextDay).toEqual(["opened"]); // the next day, the same week: an opening, not a new active week
    });
});

describe("what never counts", () => {
    it("the owner's device after ?owner, for good", () => {
        const rec = applyOwnerMark({ ...base, search: "?owner" }, { firstWeek: 1 });
        expect(rec).toEqual({ owner: true });
        expect(openingCounts(base, rec).counts).toEqual([]);
        expect(mustAsk({ ...base, timeZone: "Europe/Athens" }, rec)).toBe(false);
    });
    it("a page nobody acts on (bots, previews of links)", () => {
        expect(openingCounts({ ...base, interacted: false }, {}).counts).toEqual([]);
    });
    it("preview copies, the full build and the desktop app", () => {
        expect(mayCount({ ...base, host: "tiles-4lg.pages.dev" }, {})).toBe(false);
        expect(mayCount({ ...base, edition: "full" }, {})).toBe(false);
        expect(mayCount({ ...base, tauri: true }, {})).toBe(false);
    });
    it("the two examples", () => {
        expect(stepCount(base, {}, "document-exported", true, "business-plan")).toBeNull();
    });
});

describe("the screen group sent", () => {
    it("follows Design 2, s4", () => {
        expect(screenGroup(390, 844, true)).toBe("phone");
        expect(screenGroup(844, 390, true)).toBe("phone");
        expect(screenGroup(1024, 768, true)).toBe("tablet");
        expect(screenGroup(1440, 900, false)).toBe("laptop");
        expect(screenGroup(2560, 1440, false)).toBe("monitor");
    });
});
