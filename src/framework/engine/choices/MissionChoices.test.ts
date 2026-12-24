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

describe("the Mission's paragraph from the Organisation and the Positioning (owner, 2026-12-24: \"read and flow naturally, without brackets\")", () => {

    const lumen = { name: "Lumen & Loom Studio Ltd", form: "Private limited company", country: "United Kingdom", work: ["Manufacture of soft furnishings", "Cultural education"], customers: ["b2c"], audience: ["adult"], buying: ["direct"], purposes: ["creation"] };

    it("says what the business is and does, then whom it sells to and what it helps them do, in two plain sentences", () => {
        expect(missionContext(lumen)).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom, working in the manufacture of soft furnishings, as well as cultural education. It sells to adults, helping them express their creativity.");
        expect(missionContext({ name: "Quillfield Automation", form: "Sole Proprietorship", country: "United States of America", work: ["Computer Systems Design Services"], customers: ["b2b"], audience: ["smb"], buying: ["direct"], purposes: ["productivity"] }))
            .toBe("Quillfield Automation is a sole proprietorship in the United States of America, working in computer systems design services. It sells to small businesses, helping them work more efficiently.");
    });

    it("has no brackets, colons or slashes, and says only a buyer who buys for someone else", () => {
        const said = missionContext({ ...lumen, work: ["Retail sale of games and toys in specialised stores", "Other personal service activities n.e.c."], audience: ["young"], buying: ["proxy"], purposes: ["gifting", "entertainment"] });
        expect(said).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom, working in the retail sale of games and toys in specialised stores, as well as personal service activities. It sells to young adults who buy for someone else, helping them find the right gift and enjoy themselves.");
        expect(said).not.toMatch(/[()/:]/);
    });

    it("reads naturally for every list's titles and every mix of answers", () => {
        const base = { name: "", form: "", country: "", work: [] as string[], customers: [] as string[], audience: [] as string[], buying: [] as string[], purposes: [] as string[] };
        expect(missionContext({ ...base, name: "Maple Toy Box", form: "Sole Proprietorship", country: "Canada", work: ["Toy and hobby goods merchant wholesalers", "Hobby, toy and game retailers"], customers: ["b2c"], audience: ["adult"], buying: ["proxy"], purposes: ["gifting", "entertainment"] }))
            .toBe("Maple Toy Box is a sole proprietorship in Canada, working in toy and hobby goods wholesale, as well as hobby, toy and game retail. It sells to adults who buy for someone else, helping them find the right gift and enjoy themselves.");
        expect(missionContext({ ...base, name: "Harbour Physio", form: "Partnership", country: "New Zealand", work: ["Physiotherapy service", "Massage therapy service", "Fitness centre operation"], customers: ["b2c"], audience: ["adult", "senior"], buying: ["direct"], purposes: ["health"] }))
            .toBe("Harbour Physio is a partnership in New Zealand, working in physiotherapy services, as well as massage therapy services and other activities. It sells to adults and older people, helping them look after their health.");
        expect(missionContext({ ...base, name: "Bright Path Tutoring", form: "Sole Trader", country: "Australia", work: ["Other Education n.e.c."], customers: ["b2c"], audience: ["young"], buying: ["dual"], purposes: ["learning"] }))
            .toBe("Bright Path Tutoring is a sole trader in Australia, working in education. It sells to young adults who buy for themselves and for others, helping them learn new skills.");
        expect(missionContext({ ...base, name: "Oven Door Bakery", form: "Private limited company", country: "Ireland", work: ["Manufacture of bread; manufacture of fresh pastry goods and cakes"], customers: ["b2c", "b2b"], audience: ["adult", "smb"], buying: ["direct"], purposes: ["everyday"] }))
            .toBe("Oven Door Bakery is a private limited company in Ireland, working in the manufacture of bread and manufacture of fresh pastry goods and cakes. It sells to adults and small businesses, helping them meet their everyday needs.");
        expect(missionContext({ ...base, country: "Other", work: ["Web design"], customers: ["b2c"], purposes: ["social"] })).toBe("The business works in web design. It sells to people, helping them connect with others.");
        expect(missionContext({ ...base, name: "Fern & Field", country: "United Kingdom" })).toBe("Fern & Field is based in the United Kingdom.");
    });

    it("drops what is not given, and says nothing with nothing given", () => {
        expect(missionContext({ ...lumen, work: [], audience: [], buying: [], purposes: [] })).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom. It sells to people.");
        expect(missionContext({ name: "", form: "", country: "", work: [], customers: [], audience: [], buying: [], purposes: [] })).toBe("");
        expect(missionContext({ ...lumen, form: "LLC", country: "Ireland" }).startsWith("Lumen & Loom Studio Ltd is an LLC in Ireland, working in")).toBe(true);
    });

});
