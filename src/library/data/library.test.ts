import { describe, expect, it } from "vitest";
import { checkLibrary } from "../model/check.ts";
import { library } from "./library.ts";
import { placements } from "./placements.ts";
import { tintSteps } from "../../styles/tokens/tokens.ts";

describe("the assets library", () => {
    it("holds a card's parts with their colour tints, each the step of the tokens it names (owner, 2026-12-08: \"This bands' colour tint, should be part of the design system\")", () => {
        const frame = library.assets.find(a => a.code === "FRM.001");
        const tint = (name: string) => frame?.variants.find(v => v.name === name)?.look?.tint;
        expect(tint("Section band")).toBe(tintSteps.section);
        expect(tint("Title band")).toBe(tintSteps.title);
        expect(tint("Part band")).toBe(tintSteps.part);
        expect(tint("Field band")).toBe(tintSteps.field);
        expect(tint("Meaning band")).toBe(tintSteps.meaning);
        expect(tint("Card ground")).toBe(0);
        expect(tint("Question group line")).toBe(0);
    });

    it("is sound: unique coded assets, described variables, variants that edit their own asset, requirements and placements that exist", () => {
        expect(checkLibrary(library, placements)).toEqual([]);
    });

    it("holds the owner's split of the buttons: the x and the plus are one asset, the i is another", () => {
        const box = library.assets.find(a => a.name === "box button");
        const info = library.assets.find(a => a.name === "info button");
        expect(box?.code).toBe("BTN.001");
        expect(box?.variants.map(v => v.code)).toEqual(["BTN.ADD.001.001", "BTN.SHR.001.002", "BTN.XCL.001.003"]);
        expect(info?.code).toBe("BTN.002");
        expect(info?.variants).toEqual([]);
    });

    it("has the families of the owner, every component in a group, and the frame with its variants", () => {
        expect(library.families?.map(f => f.code)).toEqual(["HOLD", "READ", "CTRL", "MARK", "FRAME"]);
        const groups = new Set(library.families?.flatMap(f => f.groups.map(g => g.code)));
        for (const asset of library.assets.filter(a => a.category === "component")) expect(groups.has(asset.group ?? ""), asset.code + " has a group").toBe(true);
        const frame = library.assets.find(a => a.code === "FRM.001");
        expect(frame?.variants.map(v => v.name)).toEqual(["Chapter", "Master tile", "Nested tile", "Floating card", "Nested card", "Tag", "Tile", "Card", "Section band", "Title band", "Part band", "Field band", "Meaning band", "Card ground", "Question group line"]);
    });

    it("says what kind every component is, and where each variant belongs", () => {
        for (const asset of library.assets.filter(a => a.category === "component")) {
            expect(asset.kind, asset.code + " has a kind").toBeTruthy();
            for (const v of asset.variants) expect(v.belongs ?? v.kind ?? asset.belongs ?? asset.kind, v.code + " says where it belongs").toBeTruthy();
        }
        const holder = library.assets.find(a => a.code === "TXT.001");
        expect(holder?.variants.map(v => v.name)).toEqual(["Free text", "Name cell", "Whole number", "Decimal", "Square number"]);
        expect(library.assets.find(a => a.code === "DRP.001")?.variants.map(v => v.name)).toEqual(["Searchable"]);
        expect(library.assets.some(a => ["FRM.002", "FRM.003", "CAL.001", "LBL.001", "TTL.001", "LNK.001", "HLP.001", "MSG.001"].includes(a.code))).toBe(false);
        expect(library.assets.find(a => a.code === "TXS.001")?.variants.length).toBe(18);
        expect(holder?.name).toBe("text box");
        expect(library.assets.find(a => a.code === "IMG.001")?.variants.map(v => v.name)).toEqual(["Logo", "Icon"]);
        expect(library.assets.find(a => a.code === "BTN.003")?.variants.map(v => v.name)).toEqual(["Section back"]);
    });

    it("has every category, and no asset twice", () => {
        const categories = new Set(library.assets.map(a => a.category));
        expect([...categories].sort()).toEqual(["card", "component", "field", "frame", "tile"]);
        const names = library.assets.map(a => a.category + "|" + a.name.toLowerCase());
        expect(new Set(names).size).toBe(names.length);
    });

    it("builds fields from components and cards from fields", () => {
        const field = library.assets.find(a => a.category === "field");
        expect(field?.requires.some(r => r.asset.startsWith("TXS"))).toBe(true);
        const card = library.assets.find(a => a.category === "card" && a.name !== "floating card");
        expect(card?.requires.some(r => r.asset.startsWith("CRD"))).toBe(true);
        expect(card?.requires.some(r => r.asset.startsWith("FLD"))).toBe(true);
    });
});
