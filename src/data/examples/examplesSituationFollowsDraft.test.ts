import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { InterviewSession } from "../../framework/interview";
import { currentSituationDraft } from "../../framework/engine/BusinessDocuments.ts";
import { frameworkRegistry } from "../../framework/engine/FrameworkRegistry.ts";
import { asGlobalSettings } from "../../framework/engine/GlobalSettings.ts";

/*
    AN EXAMPLE'S CURRENT SITUATION THAT FOLLOWS ITS DRAFT HOLDS THE DRAFT'S WORDS (Strategy spec s2): the Workbook prints the saved text, so a saved
    example marked "auto" whose words are older than its answers prints old figures (Quillfield's $14,250 and $15,794, found 2026-12-29).
*/
const folder = "src/data/examples/";
const examples = readdirSync(folder).filter(name => name.endsWith(".json"));

describe("an example's Current Situation that follows its draft", () => {
    it.each(examples)("%s holds the draft's words, written from its answers and Global Settings", name => {
        const data = JSON.parse(readFileSync(folder + name, "utf8"));
        const load = (number: number, id: string) => InterviewSession.fromJSON(data.systems[String(number)], frameworkRegistry.getFramework(id));
        const foundation = (data.systems["4"].responses as { value?: { situation?: string; situationSource?: string } }[])
            .map(response => response.value).find(value => value && typeof value.situation === "string");
        if (foundation?.situationSource !== "auto") return;
        const draft = currentSituationDraft({
            identity: load(1, "identity"),
            business: load(3, "business"),
            organisationName: String(data.name ?? data.organisation?.name ?? ""),
            globalSettings: asGlobalSettings(data.globalSettings)
        });
        expect(foundation.situation).toBe(draft);
    });
});
