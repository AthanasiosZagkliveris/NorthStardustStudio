import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placedHours, slotsOf } from "../../framework/engine/capability/taskbookPlan.ts";
import type { PlacingContext } from "../../framework/engine/capability/activityPlacement.ts";
import type { BusinessActivityValue } from "../../framework/engine/capability/types.ts";

/*
    EVERY RUNNING CARD HAS ITS HOURS PLACED (owner, 2026-12-27: "Let's make sure that all the activity cards are in the taskbook"): a Weekly, Monthly,
    Quarterly or Annual card with no day placed is listed in the Taskbook but takes no time in its plan (taskbookPlan.ts, slotsOf). So in each example every
    routine card still running places all of each founder's or staff member's Hrs. Partners and suppliers are left out (owner, 2026-12-21), and the card that
    delivers a session is laid as the session itself.
*/
const folder = "src/data/examples/";
const examples = readdirSync(folder).filter(name => name.endsWith(".json"));
const today = new Date().toISOString().slice(0, 10);

function activitiesOf(value: unknown, found: BusinessActivityValue[] = []): BusinessActivityValue[] {
    if (Array.isArray(value)) {
        value.forEach(entry => activitiesOf(entry, found));
    } else if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        if (Array.isArray(record.performerIds) && record.hours && typeof record.timing === "string") {
            found.push(record as unknown as BusinessActivityValue);
        }
        Object.values(record).forEach(entry => activitiesOf(entry, found));
    }
    return found;
}

describe("the examples place every running card", () => {
    it.each(examples)("%s places all the Hrs of each running routine card", name => {
        const unplaced = activitiesOf(JSON.parse(readFileSync(folder + name, "utf8")))
            .filter(activity => activity.timing === "routine" && !activity.completed && (!activity.endDate || activity.endDate >= today))
            .filter(activity => !String((activity as { offeringActivity?: string }).offeringActivity ?? "").startsWith("deliver:"))
            .flatMap(activity => Object.entries(activity.hours ?? {})
                .filter(([personId, hours]) => /^(founder|staff)-/.test(personId) && Number(hours) > 0)
                .filter(([personId, hours]) => placedHours(slotsOf(activity, personId, {} as PlacingContext)) + 0.001 < Number(hours))
                .map(([personId, hours]) => activity.name + " / " + personId + ": " + placedHours(slotsOf(activity, personId, {} as PlacingContext)) + " of " + hours));
        expect(unplaced).toEqual([]);
    });
});
