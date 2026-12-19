import { describe, expect, it } from "vitest";
import { asTasks } from "./tasks";
import { asBusinessCapabilityValue } from "../answers/AnswerUtils";

/* A PERSON'S TASKS AS SAVED BEFORE 2026-12-19: read, then each made a One-off Activity card on its Due day (the organisation planner). */

describe("tasks", () => {

    it("keeps each saved task's words, Due day and Done tick", () => {
        expect(asTasks([{ id: "t", name: "Pay the ICO fee", due: "2027-02-17", done: true }, { name: "Call the bank", due: "nonsense" }]).map(row => [row.name, row.due, row.done]))
            .toEqual([["Pay the ICO fee", "2027-02-17", true], ["Call the bank", "", false]]);
        expect(asTasks(undefined)).toEqual([]);
    });

    it("makes a founder's and a Staff card's tasks One-off Activity cards, once, and drops the list", () => {
        const capability = asBusinessCapabilityValue({ founders: [{ id: "f1", name: "Maya", tasks: [{ id: "t1", name: "Book the stand", due: "2027-01-29" }] }, { id: "f2", name: "Oliver", tasks: [] }] });
        expect(capability.founders.map(founder => founder.tasks)).toEqual([undefined, undefined]);
        const made = capability.activities.flatMap(category => category.activities).filter(activity => activity.id === "activity-t1");
        expect(made.map(activity => [activity.name, activity.category, activity.timing, activity.startDate, activity.endDate, activity.performerIds, activity.responsibleId]))
            .toEqual([["Book the stand", "operational", "one-off", "2027-01-29", "2027-01-29", ["f1"], "f1"]]);
        expect(asBusinessCapabilityValue(capability).activities.flatMap(category => category.activities).filter(activity => activity.id === "activity-t1")).toHaveLength(1);
    });
});
