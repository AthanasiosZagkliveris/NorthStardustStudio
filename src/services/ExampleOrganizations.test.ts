import { describe, expect, it } from "vitest";

import lumen from "../data/examples/lumen-and-loom-studio.json";
import quillfield from "../data/examples/quillfield-automation-llc.json";
import { EXAMPLE_ORGANIZATIONS, isExampleOrganization } from "./ExampleOrganizations";

/** The examples' ids and names, kept in ExampleOrganizations.ts, are the example files' own (Interface 12, section 7). */
describe("the example Organisations", () => {

    it("names each example file by its own id and name", () => {
        expect(EXAMPLE_ORGANIZATIONS).toEqual([
            { id: (lumen as { id: string }).id, name: (lumen as { name: string }).name },
            { id: (quillfield as { id: string }).id, name: (quillfield as { name: string }).name }
        ]);
    });

    it("knows an example by its id, or a copy by its name, and the founder's own Organisation as none", () => {
        expect(isExampleOrganization("org-quillfield-0001")).toBe(true);
        expect(isExampleOrganization("org-new-copy", " Lumen & Loom Studio ")).toBe(true);
        expect(isExampleOrganization("org-harbour", "Harbour Bakery")).toBe(false);
        expect(isExampleOrganization()).toBe(false);
    });

});
