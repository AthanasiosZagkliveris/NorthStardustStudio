import { OrganizationDocument, OrganizationService } from "./OrganizationService";

/**
 * THE EXAMPLE ORGANIZATIONS the project ships (src/data/examples): each has a fixed id. The Landing page's Reload refreshes every example that is already
 * among the saved Organizations -- its saved document is replaced by the current example file (so a change to an example reaches the app) -- and leaves every
 * other Organization alone. An example is found by its id OR, for a copy that was imported (an import always makes a new id), by its name; the saved
 * copy keeps its own id, name and creation time. An example that was removed, or never added, is not brought back.
 */
async function examples(): Promise<{ id: string; name: string; document: unknown }[]> {
    const files = await Promise.all([import("../data/examples/lumen-and-loom-studio.json"), import("../data/examples/quillfield-automation-llc.json")]);
    return files.map(file => {
        const document = file.default as { id: string; name: string };
        return { id: document.id, name: document.name, document };
    });
}

/** The examples' own ids and names (src/data/examples; checked against the files by ExampleOrganizations.test.ts). */
export const EXAMPLE_ORGANIZATIONS: readonly { id: string; name: string }[] = [
    { id: "org-muighrqr-dai8lf", name: "Lumen & Loom Studio" },
    { id: "org-quillfield-0001", name: "Quillfield Automation" }
];

/**
 * Whether an Organisation is one of the examples (Interface 12, section 7): by its id, or a copy by its name. An example is kept inside the app: it has no x, no
 * Export and no downloads, and it is back to its original the next time TILES opens.
 */
export function isExampleOrganization(id?: string, name?: string): boolean {
    return EXAMPLE_ORGANIZATIONS.some(example => example.id === id || (name !== undefined && example.name === name.trim()));
}

/**
 * THE EXAMPLES, ALWAYS THERE AND FRESH AT EACH START (Interface 12, section 7; owner, 2026-12-02 17:53 UTC+2: "The examples are part of the app, the user could
 * edit them while he is using the app, but he cannot download them or save the changes"): each example missing from this device is added, after the founder's
 * own Organisations, and each one there is put back to its original. Returns whether the list changed.
 */
export function keepExampleOrganizations(): Promise<boolean> {
    // (Once for each start of the app: a second call -- the screen shown again, or drawn twice -- shares the first one's work, so no example is added twice.)
    kept ??= keepOnce();
    return kept;
}

let kept: Promise<boolean> | null = null;

/** Forgets that the examples were kept (tests). */
export function resetKeptExamples(): void {
    kept = null;
}

async function keepOnce(): Promise<boolean> {
    const files = await examples();
    const saved = OrganizationService.list();
    let added = false;
    for (const example of files) {
        if (!saved.some(entry => entry.id === example.id || entry.name.trim() === example.name.trim())) {
            OrganizationService.importDocument(JSON.parse(JSON.stringify(example.document)));
            added = true;
        }
    }
    const refreshed = await refreshExampleOrganizations();
    return added || refreshed.length > 0;
}

/** Replaces the saved copy of each example that exists; returns the ids it refreshed. */
export async function refreshExampleOrganizations(): Promise<string[]> {

    const saved = OrganizationService.list();
    const refreshed: string[] = [];

    for (const example of await examples()) {
        // (The copy with the example's own id first; otherwise every copy carrying the example's name -- an imported one.)
        const copies = saved.some(entry => entry.id === example.id)
            ? saved.filter(entry => entry.id === example.id)
            : saved.filter(entry => entry.name.trim() === example.name.trim());
        for (const summary of copies) {
            const fresh = JSON.parse(JSON.stringify(example.document)) as OrganizationDocument;
            OrganizationService.saveDocument({ ...fresh, id: summary.id, name: summary.name, createdAt: summary.createdAt });
            refreshed.push(summary.id);
        }
    }

    OrganizationService.flushPendingWrites();

    return refreshed;

}
