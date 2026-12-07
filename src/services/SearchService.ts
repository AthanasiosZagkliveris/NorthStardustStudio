// (The edition's lists, data/edition.ts: Search finds what this build shows.)
import { editionCapabilities as capabilities } from "../data/capabilities";
import { editionSystems as systems } from "../data/systems";
import { answerTexts, entry, type SearchEntry } from "../framework/engine/Search";
import { pageRailItems } from "../components/interview/rails/railItems";
import { allPlaces } from "../components/notepad/notepadPlaces";
import { OrganizationService } from "./OrganizationService";
import { StorageService } from "./StorageService";
import { GlossaryService } from "./GlossaryService";
import { SETTINGS_INDEX } from "../components/menu/settingsIndex";

/** The Foundation Systems first, then the rest in the app's order (by Capability, then number). */
const ORDER = [...systems].sort((one, other) =>
    Number(one.capability !== "foundation") - Number(other.capability !== "foundation") ||
    capabilities.findIndex(capability => capability.id === one.capability) -
    capabilities.findIndex(capability => capability.id === other.capability) ||
    one.number - other.number);

function systemTitle(systemNumber: number): string {
    const system = systems.find(candidate => candidate.number === systemNumber);
    return system ? system.number + ". " + system.title : "";
}

/**
 * THE SEARCH INDEX of an Organization (Search.ts), built as the search
 * opens: for the Foundation Systems and every other System it has
 * worked on -- their titles and their pages' (Pages); their pages'
 * sections and every field and label seen on a page (Fields, through
 * the field registry, FieldKeys.ts); the Glossary's terms, the app's
 * own and the names it gave (GlossaryService); and what it has written
 * in them (Your answers).
 */
export function organizationSearchIndex(organizationId: string): SearchEntry[] {

    OrganizationService.flushPendingWrites();

    const worked = new Set(OrganizationService.listSystemNumbers(organizationId));
    const included = ORDER.filter(system => system.capability === "foundation" || worked.has(system.number));
    const rankOf = new Map(included.map((system, index) => [system.number, index]));

    const index: SearchEntry[] = [];
    let counter = 0;
    const rank = (systemNumber: number) => (rankOf.get(systemNumber) ?? included.length) * 1_000_000 + counter++;

    // Pages and fields: the places a note can link to, of these Systems.
    for (const place of allPlaces(organizationId)) {
        if (!rankOf.has(place.systemNumber)) {
            continue;
        }
        if (place.kind === "system") {
            index.push(entry("page", systemTitle(place.systemNumber), "System", { systemNumber: place.systemNumber }, rank(place.systemNumber)));
        } else if (place.kind === "page") {
            index.push(entry("page", place.label, place.place, { systemNumber: place.systemNumber, sectionNumber: place.sectionNumber }, rank(place.systemNumber)));
        } else if (place.key) {
            index.push(entry("field", place.label, place.place, {
                systemNumber: place.systemNumber,
                sectionNumber: place.sectionNumber,
                key: place.key,
                ...(place.anchors ? { anchors: place.anchors } : {})
            }, rank(place.systemNumber)));
        }
    }

    // The Glossary: the app's terms (found by their other words too), then the names this Organization gave.
    for (const term of GlossaryService.appTerms()) {
        index.push(entry("term", term.term, "App term", { systemNumber: 0, term: { key: term.id, kind: "app" } }, counter++, term.also ?? []));
    }
    for (const term of GlossaryService.userTerms(organizationId)) {
        index.push(entry("term", term.name, "Your term · " + term.kind, { systemNumber: term.systemNumber, term: { key: term.cardId || "organisation", kind: "yours" } }, counter++));
    }

    // Settings: each setting's label, with its section (Research 22, S6), after the Systems' own fields.
    for (const setting of SETTINGS_INDEX) {
        index.push(entry("field", setting.label, "Settings → " + setting.section, { systemNumber: 0, setting: setting.anchor }, (included.length + 1) * 1_000_000 + counter++));
    }

    // What the Organization has written, page by page.
    for (const system of included) {
        let session: ReturnType<typeof StorageService.loadInterview> = null;
        try {
            session = StorageService.loadInterview(organizationId, system.number);
        } catch {
            session = null;
        }
        if (!session) {
            continue;
        }
        const sections = session.getSections();
        for (const response of session.getResponses()) {
            const section = sections.find(candidate => candidate.number === response.sectionNumber);
            if (!section) {
                continue;
            }
            const place = systemTitle(system.number) + " → " + pageRailItems([section])[0].label;
            for (const { text, ids } of answerTexts(response.value)) {
                index.push(entry("answer", text, place, { systemNumber: system.number, sectionNumber: section.number, text, ids }, rank(system.number)));
            }
        }
    }

    return index;

}
