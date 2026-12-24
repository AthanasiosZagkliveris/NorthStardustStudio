import { describe, expect, it } from "vitest";

import { asValueKinds, manifestoDraft, missionContext, missionDraft, principlesDraft, valuesDraft, visionDraft } from "./MissionChoices.ts";

/* PB13 to PB18 (Questions 9, sections 8 and 9; the owner's ask of 2026-12-23, free-text Mission & Vision questions). */

describe("the Mission's and the Vision's drafts", () => {

    it("write the Mission as \"We [what] for [who], so that [why].\", a part left empty dropping out", () => {
        expect(missionDraft({})).toBe("");
        expect(missionDraft({ missionWho: "busy dog owners in Cork", missionWhat: "walk and mind their dogs", missionWhy: "their dogs stay happy while they work." }))
            .toBe("We walk and mind their dogs for busy dog owners in Cork, so that their dogs stay happy while they work.");
        expect(missionDraft({ missionWhat: "walk and mind their dogs" })).toBe("We walk and mind their dogs.");
        expect(missionDraft({ missionWho: "busy dog owners in Cork" })).toBe("We serve busy dog owners in Cork.");
    });

    it("write the Vision as \"In five to ten years, [customers]. We will be [business].\"", () => {
        expect(visionDraft({})).toBe("");
        expect(visionDraft({ visionCustomers: "every dog owner in Cork has a walker they trust", visionBusiness: "a team of six walkers with our own van" }))
            .toBe("In five to ten years, every dog owner in Cork has a walker they trust. We will be a team of six walkers with our own van.");
        expect(visionDraft({ visionBusiness: "a team of six walkers" })).toBe("We will be a team of six walkers.");
    });
});

describe("the Values' kinds and the drafts that follow them", () => {

    it("keep known kinds only, two at most, and start a line for each", () => {
        expect(asValueKinds(["create", "unknown", "collaborate", "control"])).toEqual(["create", "collaborate"]);
        expect(valuesDraft(["create", "collaborate"])).toBe("Care: \nCraft: ");
    });

    it("start a Principle under each Value, and the Manifesto from the Values and the Philosophy's first sentence", () => {
        expect(principlesDraft(["Craft: every piece finished by hand", "Care: we listen"])).toBe("Craft: We always \nCare: We always ");
        expect(manifestoDraft(["Craft: by hand", "Care: we listen"], "We believe slow things last. So we make fewer.")).toBe("We are for craft and care. We believe slow things last.");
        expect(manifestoDraft([], "")).toBe("");
    });
});

describe("the Mission's paragraph from the Organisation and the Positioning (owner, 2026-12-24)", () => {

    const lumen = { name: "Lumen & Loom Studio Ltd", form: "Private limited company", country: "United Kingdom", work: ["Manufacture of soft furnishings", "Cultural education"], customers: ["consumers"], audience: ["Workers / Professionals"], buying: ["direct"], purposes: ["Creation & Expression"] };

    it("says what the business is, does and whom it sells to", () => {
        expect(missionContext(lumen)).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom. Its work: manufacture of soft furnishings and cultural education. It sells to consumers (Workers / Professionals) who buy for themselves. What it offers is for creation & expression.");
    });

    it("drops what is not given, and says nothing with nothing given", () => {
        expect(missionContext({ ...lumen, work: [], audience: [], buying: [], purposes: [] })).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom. It sells to consumers.");
        expect(missionContext({ name: "", form: "", country: "", work: [], customers: [], audience: [], buying: [], purposes: [] })).toBe("");
        expect(missionContext({ ...lumen, form: "LLC", country: "Ireland" }).startsWith("Lumen & Loom Studio Ltd is an LLC in Ireland.")).toBe(true);
    });

});
