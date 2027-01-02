import { describe, expect, it, vi } from "vitest";

import { InterviewSession } from "../../interview";
import { readFoundation } from "../BusinessDocuments.ts";
import { frameworkRegistry } from "../FrameworkRegistry.ts";
import * as plan from "./taskbookPlan.ts";
import { openingPlaceOf } from "./openingStock.ts";
import lumenText from "../../../data/examples/lumen-and-loom-studio.json?raw";

/* EACH PERSON'S PLAN LAID ONCE A READ (app speed, 2027-01-01; Research 12, s4; owner: "it seems the app being slow ... interacting in the app generally"):
   the stock figures read each making card's hours from the Taskbook, and each card planned its people's days again -- Lumen & Loom's two founders 22 times a
   read for 6 different plans, nine tenths of the documents' read, at every tick, rating and key on the Business and Identity Systems. */

vi.mock("./taskbookPlan.ts", async importOriginal => {
    const actual = await importOriginal<typeof import("./taskbookPlan.ts")>();
    return { ...actual, planPerson: vi.fn(actual.planPerson) };
});

describe("the opening stock plans each person once a read", () => {
    it("lays each person's days for each stretch of the plan once", () => {
        const example = JSON.parse(lumenText) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
        const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
        const planned = vi.mocked(plan.planPerson);
        planned.mockClear();
        readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
        const asked = planned.mock.calls.map(([input, from, to]) => input.personId + " " + from + " " + to);
        expect(asked.length).toBeGreaterThan(0);
        expect(asked.length).toBe(new Set(asked).size);
    });

    it("lays no plan again when the plan's answers have not moved", () => {
        const example = JSON.parse(lumenText) as { name: string; globalSettings?: unknown; systems: Record<string, Parameters<typeof InterviewSession.fromJSON>[0]> };
        const load = (number: number, id: string) => InterviewSession.fromJSON(example.systems[String(number)], frameworkRegistry.getFramework(id));
        const read = () => readFoundation({ identity: load(1, "identity"), brand: load(2, "brand"), business: load(3, "business"), strategy: load(4, "strategy"), organisationName: example.name, globalSettings: example.globalSettings });
        const first = read();
        const planned = vi.mocked(plan.planPerson);
        planned.mockClear();
        // (A new read of the same answers, as a tick on the Identity page reads the documents again: the Business System's plan stands.)
        const again = read();
        expect(planned).not.toHaveBeenCalled();
        expect(JSON.stringify(again.stock)).toBe(JSON.stringify(first.stock));
    });

    it("answers the same place and Opening Date with the same holidays", () => {
        const organisation = { country: "GB", subdivision: "ENG", addressLine1: "" };
        expect(openingPlaceOf(organisation, "2025-09-01")).toBe(openingPlaceOf({ ...organisation }, "2025-09-01"));
        expect(openingPlaceOf(organisation, "2025-09-01")).not.toBe(openingPlaceOf(organisation, "2025-10-01"));
    });
});
