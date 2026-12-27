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

    it("names each country's own week and sick pay in the \"i\"", () => {
        expect(texts(workingWeekInfo("GB", "", "2027-03-01", money)).join(" ")).toContain("Statutory Sick Pay: up to £123.25 a week");
        expect(texts(workingWeekInfo("GB", "", "2027-03-01", money))[0]).toContain("the worker may opt out");
        expect(texts(workingWeekInfo("IE", "", "2027-03-01", money)).join(" ")).toContain("48 hours a week, so the box takes no more");
        expect(texts(workingWeekInfo("IE", "", "2027-03-01", money)).join(" ")).toContain("5 days a year");
        expect(texts(workingWeekInfo("NZ", "", "2027-03-01", money)).join(" ")).toContain("After 6 months");
        expect(texts(workingWeekInfo("US", "TX", "2027-03-01", money))).toEqual(["Federal law sets no limit on the hours a week. Each hour past 40 is overtime.", "Federal law sets no paid sick leave. Some states and cities set their own."]);
        expect(texts(workingWeekInfo("CA", "ON", "2027-03-01", money))).toEqual(["Each province and territory sets its own hours of work."]);
    });

    it("names a state's or province's own paid sick leave, one point for each thing (the law by place proposal)", () => {
        const california = texts(workingWeekInfo("US", "CA", "2027-03-01", money));
        expect(california).toContain("Paid sick leave (California): up to 40 hours a year.");
        expect(california).toContain("1 hour is earned for each 30 hours worked.");
        expect(texts(workingWeekInfo("US", "WA", "2027-03-01", money))).toContain("Paid sick leave (Washington): no yearly limit.");
        expect(texts(workingWeekInfo("US", "WA", "2027-03-01", money))).toContain("1 hour is earned for each 40 hours worked.");
        expect(texts(workingWeekInfo("CA", "BC", "2027-03-01", money))).toContain("Paid sick leave (British Columbia): 5 days a year.");
        expect(texts(workingWeekInfo("CA", "QC", "2027-03-01", money))).toContain("Paid sick days (Quebec): 2 days a year.");
        // (No point holds a semicolon or an em dash: owner, 2026-12-27.)
        for (const place of ["CA", "NY", "WA", "NE", "AK"]) {
            expect(texts(workingWeekInfo("US", place, "2027-03-01", money)).join(" ")).not.toMatch(/[;—]/);
        }
    });
});
