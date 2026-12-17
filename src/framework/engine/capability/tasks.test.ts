import { describe, expect, it } from "vitest";
import { asTasks, newTask, tasksByDue } from "./tasks";
import { capabilityCardDates } from "../cards/CalendarCardDates";
import { asBusinessCapabilityValue } from "../answers/AnswerUtils";

/* A PERSON'S TASKS (the Taskbook, T3 and T4; owner, 2026-12-17; Workbook spec, "The section: Taskbook"): kept on the person, ordered by Due, on the Calendar. */

describe("tasks", () => {

    it("keeps each task's words, Due day and Done tick as saved", () => {
        expect(asTasks([{ id: "t", name: "Pay the ICO fee", due: "2027-02-17", done: true }, { name: "Call the bank", due: "nonsense" }]).map(row => [row.name, row.due, row.done]))
            .toEqual([["Pay the ICO fee", "2027-02-17", true], ["Call the bank", "", false]]);
        expect(asTasks(undefined)).toEqual([]);
    });

    it("starts a new task due today, open", () => {
        expect(newTask("2027-01-04")).toMatchObject({ name: "", due: "2027-01-04", done: false });
    });

    it("orders the rows by Due, a row with no day last", () => {
        expect(tasksByDue([{ due: "2027-03-01" }, { due: "" }, { due: "2027-01-08" }]).map(row => row.due)).toEqual(["2027-01-08", "2027-03-01", ""]);
    });

    it("reads a founder's and a Staff card's tasks, and drops an empty list", () => {
        const capability = asBusinessCapabilityValue({ founders: [{ id: "f1", name: "Maya", tasks: [{ id: "t1", name: "Book the stand", due: "2027-01-29" }] }, { id: "f2", name: "Oliver", tasks: [] }] });
        expect(capability.founders[0].tasks?.map(task => task.name)).toEqual(["Book the stand"]);
        expect(capability.founders[1].tasks).toBeUndefined();
    });

    it("lays each task on the Calendar on its Due day, whose and done said, its link the row in the Taskbook", () => {
        const capability = asBusinessCapabilityValue({ founders: [{ id: "f1", name: "Maya", tasks: [
            { id: "t1", name: "Book the stand", due: "2027-01-29" },
            { id: "t2", name: "File the statement", due: "2026-03-02", done: true },
            { id: "t3", name: "Someday", due: "" }
        ] }] });
        expect(capabilityCardDates(capability).filter(entry => entry.kind === "task").map(entry => [entry.date, entry.label, entry.name, entry.taskbook]))
            .toEqual([
                ["2027-01-29", "Task", "Maya: Book the stand", { tab: "tasks", row: "t1" }],
                ["2026-03-02", "Task done", "Maya: File the statement", { tab: "tasks", row: "t2" }]
            ]);
    });
});
