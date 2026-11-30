import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { stageIsUsual } from "../../components/interview/editors/BusinessEngagementModel.ts";

/*
    THE EXAMPLES FOLLOW THE APP'S OPTIONS (owner, 2026-11-30 22:12 UTC+2, round 16: "Check and update the examples to reflect the app options!!!"): an example
    shows what the app offers, so no example channel records a journey stage its category does not usually take (the app marks one "Not usual for this
    category").
*/
const folder = "src/data/examples/";
const examples = readdirSync(folder, { recursive: true }).map(String).filter(name => name.endsWith(".json") && !/[\/]/.test(name));

function channelsOf(value: unknown, found: { category: string; stages: string[]; name: string }[] = []): typeof found {
    if (Array.isArray(value)) {
        value.forEach(entry => channelsOf(entry, found));
    } else if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        if (typeof record.category === "string" && Array.isArray(record.stages)) {
            found.push({ category: record.category, stages: record.stages as string[], name: String(record.name ?? record.subchannel ?? "") });
        }
        Object.values(record).forEach(entry => channelsOf(entry, found));
    }
    return found;
}

describe("the examples follow the app's options", () => {
    it.each(examples)("%s records only the journey stages a channel's category usually takes", name => {
        const data = JSON.parse(readFileSync(folder + name, "utf8"));
        const unusual = channelsOf(data).flatMap(channel => channel.stages.filter(stage => stage && !stageIsUsual(channel.category, stage)).map(stage => channel.category + " / " + channel.name + ": " + stage));
        expect(unusual).toEqual([]);
    });
});
