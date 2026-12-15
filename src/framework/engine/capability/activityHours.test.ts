import { describe, expect, it } from "vitest";
import { activityHoursByPerson, activityHoursOf } from "./activityHours.ts";

const start = { month: "04", year: "2025" };

describe("the hours the activities take (the time budget, T1; Questions 19 s4.7)", () => {

    it("takes an ongoing activity's hours every month from its start", () => {
        const months = activityHoursOf({ performerIds: ["maya"], startDate: "2025-06-01", endDate: "", hours: { maya: "20" } }, start, 6);
        expect(months.maya).toEqual([0, 0, 20, 20, 20, 20]);
    });

    it("spreads an activity with an end date over its months, its hours in all", () => {
        const months = activityHoursOf({ performerIds: ["oliver"], startDate: "2025-04-01", endDate: "2025-06-30", hours: { oliver: "30" } }, start, 5);
        expect(months.oliver).toEqual([10, 10, 10, 0, 0]);
    });

    it("counts only the people who perform it, and only hours given", () => {
        const months = activityHoursOf({ performerIds: ["maya"], startDate: "2025-04-01", endDate: "", hours: { maya: "", priya: "5" } }, start, 2);
        expect(months).toEqual({});
    });

    it("adds every activity up by person", () => {
        const total = activityHoursByPerson([
            { performerIds: ["maya"], startDate: "2025-04-01", endDate: "", hours: { maya: "4" } },
            { performerIds: ["maya", "priya"], startDate: "2025-05-01", endDate: "", hours: { maya: "6", priya: "8" } }
        ], start, 3);
        expect(total).toEqual({ maya: [4, 10, 10], priya: [0, 8, 8] });
    });
});
