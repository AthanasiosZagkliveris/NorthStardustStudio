import { describe, expect, it } from "vitest";
import { activityHoursByOffering, activityHoursByPerson, activityHoursOf, channelActivities, steadyActivityHours, withChannelHours } from "./activityHours.ts";
import { asBusinessEngagementValue } from "../answers/AnswerUtils.ts";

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

/* THE HOURS EACH OFFERING CARRIES (the time budget, T8; Questions 19 s4.11). */
describe("the activity hours each Offering carries", () => {
    const activity = (fields: Partial<Parameters<typeof activityHoursOf>[0]> & { offeringIds?: string[]; offeringShares?: Record<string, string> }) =>
        ({ performerIds: ["f1"], startDate: "2027-01-01", endDate: "", hours: {}, offeringIds: [], offeringShares: {}, ...fields }) as never;

    it("gives a linked activity to its Offerings by its split, shares an unlinked one by delivery hours, and leaves out dated activities and partners", () => {
        const capability = {
            activities: [{ activities: [
                activity({ hours: { f1: "10" } }),
                activity({ hours: { f1: "50" }, endDate: "2027-03-31" })
            ] }],
            offering: { activities: [
                activity({ hours: { f1: "20", p1: "5" }, performerIds: ["f1", "p1"], offeringIds: ["a", "b"], offeringShares: { a: "75", b: "25", "~basis": "own" } })
            ] }
        };
        const result = activityHoursByOffering(capability, new Set(["f1"]), ["a", "b"], { a: 30, b: 10 });
        expect(result.a.own).toEqual({ f1: 15 });
        expect(result.b.own).toEqual({ f1: 5 });
        expect(result.a.shared.f1).toBeCloseTo(7.5, 5);
        expect(result.b.shared.f1).toBeCloseTo(2.5, 5);
    });
});

describe("the team's hours on a channel (channel cards, B8; Questions 18 s1.5)", () => {

    const engagement: Parameters<typeof channelActivities>[0] = {
        segments: [{
            channels: [
                { name: "Instagram", offerings: ["rug"], hours: { maya: "8", priya: "4" } },
                { name: "Website", offerings: ["all"], hours: { oliver: "6" } },
                { name: "Craft fair", offerings: ["rug"] }
            ]
        }]
    };

    it("makes each channel with hours one ongoing activity, its Team the people with hours", () => {
        expect(channelActivities(engagement)).toEqual([
            { name: "Instagram", performerIds: ["maya", "priya"], startDate: "", endDate: "", hours: { maya: "8", priya: "4" }, offeringIds: ["rug"], offeringShares: {} },
            { name: "Website", performerIds: ["oliver"], startDate: "", endDate: "", hours: { oliver: "6" }, offeringIds: ["all"], offeringShares: {} }
        ]);
    });

    it("takes the channels' hours out of each person's month beside the activities", () => {
        const capability = withChannelHours({ activities: [], offering: { activities: [] } }, engagement);
        expect(steadyActivityHours(capability)).toEqual({ maya: 8, priya: 4, oliver: 6 });
    });

    it("gives a channel's hours to its Offerings, and one for every Offering shared by delivery hours", () => {
        const capability = withChannelHours({ activities: [], offering: { activities: [] } }, engagement);
        const result = activityHoursByOffering(capability, new Set(["maya", "priya", "oliver"]), ["rug", "class"], { rug: 30, class: 10 });
        expect(result.rug.own).toEqual({ maya: 8, priya: 4 });
        expect(result.rug.shared.oliver).toBeCloseTo(4.5);
        expect(result.class.shared.oliver).toBeCloseTo(1.5);
    });

    it("keeps a channel's hours as typed numbers only, and none when none is given", () => {
        const read = asBusinessEngagementValue({ segments: [{ segmentId: "s1", channels: [{ id: "c1", name: "Instagram", hours: { maya: "8", priya: "abc", oliver: "" } }, { id: "c2", name: "Fair" }] }] });
        expect(read.segments[0].channels[0].hours).toEqual({ maya: "8" });
        expect(read.segments[0].channels[1]).not.toHaveProperty("hours");
    });
});
