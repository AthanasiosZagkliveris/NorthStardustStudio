import { describe, expect, it } from "vitest";

import { stepWindow, stepZoom, timelineColumns, windowLabel, windowOf } from "./timelineWindow";

/* THE OVERVIEW'S LINEAR TIMELINE (owner, 2026-12-18 14:03 UTC+2): its window at each zoom, its step and its columns. */

describe("the Taskbook timeline's window", () => {

    it("shows a day's week, month, quarter or year, and steps by one of them", () => {
        expect(windowOf("week", "2026-12-18")).toEqual({ from: "2026-12-14", to: "2026-12-20" });
        expect(windowOf("month", "2026-02-10")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
        expect(windowOf("quarter", "2026-11-05")).toEqual({ from: "2026-10-01", to: "2026-12-31" });
        expect(windowOf("year", "2026-11-05")).toEqual({ from: "2026-01-01", to: "2026-12-31" });
        expect(stepWindow("month", "2026-12-01", "2026-12-31", 1)).toEqual({ from: "2027-01-01", to: "2027-01-31" });
        expect(stepWindow("week", "2026-12-14", "2026-12-20", -1)).toEqual({ from: "2026-12-07", to: "2026-12-13" });
        expect(stepWindow("period", "2026-12-10", "2026-12-19", 1)).toEqual({ from: "2026-12-20", to: "2026-12-29" });
        expect([stepZoom("month", -1), stepZoom("week", -1), stepZoom("year", 1)]).toEqual(["week", null, null]);
    });

    it("draws a column a day up to 100 days, else a column a week", () => {
        const week = timelineColumns("2026-12-14", "2026-12-20");
        expect([week.unit, week.columns.map(column => column.label)]).toEqual(["day", ["Mon 14", "Tue 15", "Wed 16", "Thu 17", "Fri 18", "Sat 19", "Sun 20"]]);
        const year = timelineColumns("2026-01-01", "2026-12-31");
        expect(year.unit).toBe("week");
        expect(year.columns[0]).toEqual({ from: "2026-01-01", to: "2026-01-04", label: "", month: "Jan" });
        expect(year.columns.filter(column => column.month).map(column => column.month)).toEqual(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]);
    });
});

describe("windowLabel", () => {
    it("names the window between the arrows", () => {
        expect(windowLabel("month", "2026-12-01", "2026-12-31")).toBe("December 2026");
        expect(windowLabel("quarter", "2026-10-01", "2026-12-31")).toBe("Q4 2026");
        expect(windowLabel("year", "2026-01-01", "2026-12-31")).toBe("2026");
        expect(windowLabel("week", "2026-12-14", "2026-12-20")).toBe("14 to 20 Dec 2026");
        expect(windowLabel("week", "2026-12-28", "2027-01-03")).toBe("28 Dec 2026 to 3 Jan 2027");
        expect(windowLabel("period", "2026-11-25", "2026-12-04")).toBe("25 Nov to 4 Dec 2026");
    });
});
