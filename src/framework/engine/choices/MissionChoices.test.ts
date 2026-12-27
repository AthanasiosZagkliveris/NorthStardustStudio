import { describe, expect, it } from "vitest";

import { asValueKinds, manifestoDraft, missionContext, missionDraft, principlesDraft, valuesDraft, visionDraft, visionQuestions, visionYear } from "./MissionChoices.ts";

/* PB13 to PB18 (Questions 9, sections 8 and 9; the owner's ask of 2026-12-23, free-text Mission & Vision questions). */

describe("the Mission's and the Vision's drafts", () => {

    it("write the Mission as \"For [who], we [what], so that [why].\", the customers first, a part left empty dropping out", () => {
        expect(missionDraft({})).toBe("");
        expect(missionDraft({ missionWho: "busy dog owners in Cork", missionWhat: "walk and mind their dogs", missionWhy: "their dogs stay happy while they work." }))
            .toBe("For busy dog owners in Cork, we walk and mind their dogs, so that their dogs stay happy while they work.");
        expect(missionDraft({ missionWhat: "walk and mind their dogs" })).toBe("We walk and mind their dogs.");
        expect(missionDraft({ missionWho: "busy dog owners in Cork" })).toBe("We serve busy dog owners in Cork.");
    });

    it("keep \"they\" after the people it means where the answer to PB15 ends in its own phrase (the fault of the old order, \"... how they work for small firms\")", () => {
        expect(missionDraft({ missionWho: "small professional firms", missionWhat: "build automations that fit how they work", missionWhy: "they get back their hours" }))
            .toBe("For small professional firms, we build automations that fit how they work, so that they get back their hours.");
    });

    it("add PB19 as its own sentence, \"We also help [PB19].\", only when it is answered", () => {
        expect(missionDraft({ missionWho: "busy dog owners in Cork", missionWhat: "walk and mind their dogs", missionAlso: "the local shelter, by walking its dogs for free" }))
            .toBe("For busy dog owners in Cork, we walk and mind their dogs. We also help the local shelter, by walking its dogs for free.");
        expect(missionDraft({ missionAlso: "the farms we buy from" })).toBe("We also help the farms we buy from.");
    });

    it("write the Vision as \"By [year], [customers]. We will be [business].\", \"In five to ten years\" with no year", () => {
        expect(visionDraft({})).toBe("");
        expect(visionDraft({ visionCustomers: "every dog owner in Cork will have a walker they trust", visionBusiness: "a team of six walkers with our own van" }, 2032))
            .toBe("By 2032, every dog owner in Cork will have a walker they trust. We will be a team of six walkers with our own van.");
        expect(visionDraft({ visionCustomers: "every dog owner in Cork will have a walker they trust" }))
            .toBe("In five to ten years, every dog owner in Cork will have a walker they trust.");
        expect(visionDraft({ visionBusiness: "a team of six walkers" }, 2032)).toBe("We will be a team of six walkers.");
    });

    it("take the Vision's year from the end of the Growing window, at least three years from today, none with no Opening Date", () => {
        const today = new Date(2026, 11, 26);
        expect(visionYear("2025-04-01", undefined, today)).toBe(2030);
        expect(visionYear("2027-02-01", undefined, today)).toBe(2032);
        // (Opened in 2023: its Growing window ends in June 2028, under three years away; the Vision looks three years ahead.)
        expect(visionYear("2023-06-01", undefined, today)).toBe(2029);
        // (Longer stages in Settings move the year with them: a Growing stage of 5 years.)
        expect(visionYear("2027-02-01", { launching: 12, managing: 12, growing: 5 }, today)).toBe(2034);
        expect(visionYear("", undefined, today)).toBeNull();
    });

    it("ask PB17 by the year, or in five to ten years without one, its example in the future tense", () => {
        expect(visionQuestions(2030)[0].label).toBe("What will be different for your customers by 2030?");
        expect(visionQuestions(null)[0].label).toBe("What will be different for your customers in five to ten years?");
        expect(visionQuestions(null)[0].info.join(" ")).toContain("will have a walker");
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
        expect(missionContext(lumen)).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom that makes soft furnishings and provides cultural education. It sells to adults, helping them express their creativity.");
        expect(missionContext({ name: "Quillfield Automation", form: "Sole Proprietorship", country: "United States of America", work: ["Computer Systems Design Services"], customers: ["b2b"], audience: ["smb"], buying: ["direct"], purposes: ["productivity"] }))
            .toBe("Quillfield Automation is a sole proprietorship in the United States of America that provides computer systems design services. It sells to small businesses, helping them work more efficiently.");
    });

    it("has no brackets, colons or slashes, and says only a buyer who buys for someone else", () => {
        const said = missionContext({ ...lumen, work: ["Retail sale of games and toys in specialised stores", "Other personal service activities n.e.c."], audience: ["young"], buying: ["proxy"], purposes: ["gifting", "entertainment"] });
        expect(said).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom that sells games and toys and provides personal services. It serves young adults who buy for someone else, helping them find the right gift and enjoy themselves.");
        expect(said).not.toMatch(/[()/:]/);
    });

    it("reads naturally for every list's titles and every mix of answers", () => {
        const base = { name: "", form: "", country: "", work: [] as string[], customers: [] as string[], audience: [] as string[], buying: [] as string[], purposes: [] as string[] };
        expect(missionContext({ ...base, name: "Maple Toy Box", form: "Sole Proprietorship", country: "Canada", work: ["Toy and hobby goods merchant wholesalers", "Hobby, toy and game retailers"], customers: ["b2c"], audience: ["adult"], buying: ["proxy"], purposes: ["gifting", "entertainment"] }))
            .toBe("Maple Toy Box is a sole proprietorship in Canada that sells hobbies, toys and games, and toy and hobby goods wholesale. It serves adults who buy for someone else, helping them find the right gift and enjoy themselves.");
        expect(missionContext({ ...base, name: "Harbour Physio", form: "Partnership", country: "New Zealand", work: ["Physiotherapy service", "Massage therapy service", "Fitness centre operation"], customers: ["b2c"], audience: ["adult", "senior"], buying: ["direct"], purposes: ["health"] }))
            .toBe("Harbour Physio is a partnership in New Zealand that provides physiotherapy and massage therapy services. It sells to adults and older people, helping them look after their health.");
        expect(missionContext({ ...base, name: "Bright Path Tutoring", form: "Sole Trader", country: "Australia", work: ["Other Education n.e.c."], customers: ["b2c"], audience: ["young"], buying: ["dual"], purposes: ["learning"] }))
            .toBe("Bright Path Tutoring is a sole trader in Australia that provides education. It sells to young adults who buy for themselves and for others, helping them learn new skills.");
        expect(missionContext({ ...base, name: "Oven Door Bakery", form: "Private limited company", country: "Ireland", work: ["Manufacture of bread; manufacture of fresh pastry goods and cakes"], customers: ["b2c", "b2b"], audience: ["adult", "smb"], buying: ["direct"], purposes: ["everyday"] }))
            .toBe("Oven Door Bakery is a private limited company in Ireland that makes bread, fresh pastry goods and cakes. It sells to adults and small businesses, helping them meet their everyday needs.");
        expect(missionContext({ ...base, country: "Other", work: ["Web design"], customers: ["b2c"], purposes: ["social"] })).toBe("The business provides web design. It sells to people, helping them connect with others.");
        expect(missionContext({ ...base, name: "Fern & Field", country: "United Kingdom" })).toBe("Fern & Field is based in the United Kingdom.");
    });

    it("drops what is not given, and says nothing with nothing given", () => {
        expect(missionContext({ ...lumen, work: [], audience: [], buying: [], purposes: [] })).toBe("Lumen & Loom Studio Ltd is a private limited company in the United Kingdom. It sells to people.");
        expect(missionContext({ name: "", form: "", country: "", work: [], customers: [], audience: [], buying: [], purposes: [] })).toBe("");
        expect(missionContext({ ...lumen, form: "LLC", country: "Ireland" }).startsWith("Lumen & Loom Studio Ltd is an LLC in Ireland that makes soft furnishings")).toBe(true);
    });


    it("says each kind of work by a plain verb, in all six lists, and a long list by its first two things", () => {
        const doing = (work: string[]) => missionContext({ name: "X", form: "", country: "", work, customers: [], audience: [], buying: [], purposes: [] });
        expect(doing(["Retail sale of flowers, plants, seeds, fertilisers, pet animals and pet food in specialised stores"])).toBe("X sells flowers and plants.");
        expect(doing(["Heavy Duty Truck Manufacturing"])).toBe("X makes heavy duty trucks.");
        expect(doing(["Ready-mix concrete manufacturing"])).toBe("X makes ready-mix concrete.");
        expect(doing(["Plastic bag and pouch manufacturing"])).toBe("X makes plastic bags and pouches.");
        expect(doing(["Cotton Growing"])).toBe("X grows cotton.");
        expect(doing(["House Construction"])).toBe("X builds houses.");
        expect(doing(["Art pottery mfg"])).toBe("X makes art pottery.");
        expect(doing(["Boat building or repair (all vessels under 50 tonnes displacement)"])).toBe("X builds boats.");
        expect(doing(["Operation of sports facilities"])).toBe("X runs sports facilities.");
        expect(doing(["Advertising agencies"])).toBe("X works in advertising.");
        expect(doing(["Road Freight Transport"])).toBe("X works in road freight transport.");
        expect(doing(["Writer"])).toBe("X works as a writer.");
        expect(doing(["Manufacture of other food products n.e.c."])).toBe("X makes food products.");
        expect(doing(["Wholesale of metals and metal ores"])).toBe("X sells metals and metal ores wholesale.");
        expect(doing(["Fruit juice or fruit juice drink mfg - less than single strength"])).toBe("X makes fruit juice or fruit juice drinks.");
    });
});
