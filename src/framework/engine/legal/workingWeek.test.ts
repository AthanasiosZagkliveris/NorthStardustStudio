import { describe, expect, it } from "vitest";
import { monthOfWeek, weekOfMonth, workingHoursMost, workingHoursWeekly, workingWeekInfo } from "./workingWeek.ts";

/* WORKING HOURS A WEEK OR A MONTH, AND THE LAW'S WEEK (Questions 19 s4.32). */

const money = (amount: number) => "£" + amount.toFixed(2);
const texts = (points: ReturnType<typeof workingWeekInfo>) => points.filter((point): point is string => typeof point === "string");

describe("workingWeek", () => {
    it("reads a week where the country pays by the week, a month in Great Britain or for a Monthly pay", () => {
        expect(workingHoursWeekly("IE", "per-unit")).toBe(true);
        expect(workingHoursWeekly("IE", "monthly")).toBe(false);
        expect(workingHoursWeekly("US", "annually")).toBe(true);
        expect(workingHoursWeekly("GB", "per-unit")).toBe(false);
        expect(workingHoursWeekly("GB", "annually")).toBe(false);
    });

    it("keeps the hours a month: a week is x 52 / 12", () => {
        expect(monthOfWeek("37.5")).toBe("162.5");
        expect(weekOfMonth("162.5")).toBe("37.5");
        expect(weekOfMonth("")).toBe("");
    });

    it("holds the box at a hard limit only: Ireland 48, the Northwest Territories and Nunavut 60", () => {
        expect(workingHoursMost("IE", "", "2027-03-01", true)).toBe(48);
        expect(workingHoursMost("IE", "", "2027-03-01", false)).toBe(208);
        expect(workingHoursMost("CA", "NT", "2027-03-01", true)).toBe(60);
        expect(workingHoursMost("CA", "NU", "2027-03-01", true)).toBe(60);
        expect(workingHoursMost("CA", "ON", "2027-03-01", true)).toBeNull();
        expect(workingHoursMost("GB", "", "2027-03-01", false)).toBeNull();
    });

    it("names each country's own week and sick pay in the \"i\", each figure laid out by date with one value a row (Interface 9 s8.9)", () => {
        const figures = (country: string, place = "") => workingWeekInfo(country, place, "2027-03-01", money).filter(point => typeof point === "object" && "figure" in point) as { title: string; figure: { periods: { heading: string; rows: { label: string; value: string }[] }[]; note?: string } }[];
        const gb = figures("GB");
        expect(gb.map(point => point.title)).toEqual(["Maximum weekly working hours", "Statutory Sick Pay"]);
        expect(gb[0].figure.note).toBe("On average, normally over 17 weeks. The worker may opt out.");
        expect(gb[1].figure.periods[0].rows).toEqual([{ label: "Up to", value: "£123.25 a week" }]);
        expect(figures("IE")[0].figure.periods[0].rows).toEqual([{ label: "", value: "48 hours a week" }]);
        expect(figures("IE")[0].figure.note).toContain("The box takes no more.");
        expect(figures("IE")[1].figure.periods[0].rows).toEqual([{ label: "", value: "5 days a year" }]);
        expect(figures("NZ")[1].figure.note).toContain("After 6 months");
        expect(figures("CA", "NT")[0].figure.periods[0].rows).toEqual([{ label: "A week", value: "60 hours" }, { label: "A day", value: "10 hours" }]);
        expect(texts(workingWeekInfo("GB", "", "2027-03-01", money))).toContain("Sick days are kept in the Log, so they are not planned or costed.");
        expect(texts(workingWeekInfo("US", "TX", "2027-03-01", money))).toEqual(["Federal law sets no limit on the hours a week. Each hour past 40 is overtime.", "Federal law sets no paid sick leave. Some states and cities set their own."]);
        expect(texts(workingWeekInfo("CA", "ON", "2027-03-01", money))).toEqual(["Each province and territory sets its own hours of work."]);
    });

    it("names a state's or province's own paid sick leave, laid out by date with one value a row (the law by place proposal, Interface 9 s8.9)", () => {
        const sick = (country: string, place: string) => (workingWeekInfo(country, place, "2027-03-01", money).filter(point => typeof point === "object" && "figure" in point) as { title: string; figure: { periods: { rows: { label: string; value: string }[] }[] } }[])
            .find(point => /sick/i.test(point.title));
        expect(sick("US", "CA")?.title).toBe("Paid sick leave (California)");
        expect(sick("US", "CA")?.figure.periods[0].rows).toEqual([{ label: "Up to", value: "40 hours a year" }, { label: "Earned", value: "1 hour for each 30 hours worked" }]);
        expect(sick("US", "WA")?.figure.periods[0].rows).toEqual([{ label: "", value: "No yearly limit" }, { label: "Earned", value: "1 hour for each 40 hours worked" }]);
        expect(sick("CA", "BC")?.figure.periods[0].rows).toEqual([{ label: "", value: "5 days a year" }]);
        expect(sick("CA", "QC")?.title).toBe("Paid sick days (Quebec)");
        expect(sick("CA", "QC")?.figure.periods[0].rows).toEqual([{ label: "", value: "2 days a year" }]);
        // (No point holds a semicolon or an em dash: owner, 2026-12-27.)
        for (const place of ["CA", "NY", "WA", "NE", "AK"]) {
            expect(JSON.stringify(workingWeekInfo("US", place, "2027-03-01", money))).not.toMatch(/[;—]/);
        }
    });
});
