import { describe, expect, it } from "vitest";
import { timeBudget } from "./timeBudget.ts";

/* THE TIME BUDGET, T3 (Questions 19 s4.10). */
describe("a person's time budget", () => {
    it("takes Time Off and the month's activities from the working hours, then the expected sales; marks the busiest month and the first above 85% and 100%", () => {
        // Lumen's Maya from 2027, about: 160 working, 5.6 weeks off, 14 for activities, the sales rising to 145 hours.
        const budget = timeBudget({ working: 160, timeOffShare: 5.6 / 52, activities: [14, 14, 14, 14], used: [100, 112, 145, 120], length: 4 });
        expect(budget.months[0].timeOff).toBeCloseTo(17.23, 2);
        expect(budget.months[0].delivery).toBeCloseTo(128.77, 2);
        expect(budget.busiest?.index).toBe(2);
        expect(budget.busiest?.share).toBeCloseTo(1.126, 3);
        expect(budget.busiest?.free).toBeCloseTo(-16.23, 2);
        expect(budget.firstAboveCeiling).toBe(1);
        expect(budget.firstShort).toBe(2);
    });

    it("starts at the person's own start, and reads a dated activity only in its months", () => {
        const budget = timeBudget({ working: 100, timeOffShare: 0, activities: [0, 40, 0], used: [0, 50, 50], start: 1, length: 3 });
        expect(budget.months.map(month => month.index)).toEqual([1, 2]);
        expect(budget.months.map(month => month.delivery)).toEqual([60, 100]);
        expect(budget.busiest?.index).toBe(1);
        expect(budget.firstShort).toBeNull();
        expect(budget.firstAboveCeiling).toBeNull();
    });
});
