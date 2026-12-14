import { describe, expect, it } from "vitest";
import { stylesheet } from "../test/stylesheet";
import { assets } from "./index.ts";

/* The contracts are measured by tools/scripts/library/run.mjs (it needs the
   dev server and a browser); these tests keep the records themselves
   honest and tied to the stylesheets they describe. */
describe("the asset contracts", () => {

    it("names every asset once and gives it a variant, a state and a contrast need", () => {
        const names = assets.map(asset => asset.name);
        expect(new Set(names).size).toBe(names.length);
        for (const asset of assets) {
            expect(asset.variants.length, asset.name).toBeGreaterThan(0);
            expect(asset.states.length, asset.name).toBeGreaterThan(0);
            expect(asset.accessibility.contrast.length, asset.name).toBeGreaterThan(0);
        }
    });

    it("lists only custom properties its stylesheet reads", () => {
        for (const asset of assets) {
            const css = [asset.stylesheet, ...(asset.alsoStylesheets ?? [])].map(path => stylesheet(path.replace("src/styles/", ""))).join(" ");
            for (const token of asset.tokens) expect(css, asset.name + " " + token).toContain(token);
        }
    });

    it("gives the label arrow the shape its stylesheet draws", () => {
        const arrow = assets.find(asset => asset.name === "Label arrow")!;
        const css = stylesheet("label-arrow.css");
        expect(css).toContain("width: " + arrow.geometry.glyphWidthEm + "em;");
        expect(css).toContain("height: " + arrow.geometry.glyphHeightEm + "em;");
        expect(css).toContain("translateX(" + arrow.geometry.openShiftEm + "em)");
        expect(css).toContain("stroke-width: " + arrow.geometry.lineWidthPx + "px;");
        // (Its least target is the press area: minTargetPx, 24px, with a mouse (--size-mark); 44px on a touch screen -- global.css, owner 2026-11-26.)
        expect(css).toContain("max(var(--press-area), 1em)");
        expect(arrow.geometry.minTargetPx).toBe(24);
    });


    it("gives the plus box the sizes and the swap its stylesheet draws", () => {
        const box = assets.find(asset => asset.name === "Plus box")!;
        const css = stylesheet("section-tiles.css");
        const g = box.geometry;
        expect(css).toContain("--plus-size: var(--size-box-button);");
        expect(stylesheet("components.generated.css")).toContain("--size-box-button: " + g.sizeTile + "px;");
        expect(css).toContain("--plus-bar: " + g.barTile + "px;");
        expect(g.sizeSmall).toBe(g.sizeTile);
        expect(css).toContain("--plus-bar: " + g.barSmall + "px;");
        expect(css).toContain("border: " + g.strokeWidth + "px solid var(--plus-fill);");
        expect(css).toContain("border-radius: var(--radius-lg);");
        expect(css).toContain("background-color .15s ease");
        expect(css).toContain("outline: " + g.outlineWidth + "px solid var(--focus-ring-ink);");
        expect(css).toContain("outline-offset: " + g.outlineOffset + "px;");
    });


    it("gives the info note its 16px disc, the 24px hit area, the gap and the page-3 stroke its stylesheets draw", () => {
        const note = assets.find(asset => asset.name === "Info note")!;
        const g = note.geometry;
        const conversation = stylesheet("conversation.css");
        expect(conversation).toContain(".info-note-button{ width:var(--info-disc); height:var(--info-disc);");
        expect(stylesheet("global.css")).toContain("--info-disc: " + g.disc + "px;");
        expect(stylesheet("global.css")).toContain("--info-letter: " + g.fontSizeVar + "px;");
        expect(conversation).toContain("width:max(var(--size-mark), var(--press-area)); height:max(var(--size-mark), var(--press-area));");
        expect(stylesheet("components.generated.css")).toContain("--size-mark: " + g.hitArea + "px;");
        expect(conversation).toContain("margin-left:var(--info-gap, " + g.gap + "px);");
        expect(stylesheet("global.css")).toContain("--info-gap: " + g.gap + "px;");
        expect(stylesheet("capability-edges.css")).toContain("border: " + g.strokePage3 + "px solid var(--info-ink);");
        // (One ring weight for every "i": owner, 2026-12-14, "1.5px everywhere".)
        expect(g.strokePlain).toBe(g.strokePage3);
        expect(conversation).toContain("border:" + g.strokePlain + "px solid var(--line-primary);");
        expect(Object.keys(note.knownFindings ?? {})).toEqual(["tinted-rule-overridden"]);
    });


    it("gives the remove x the size, the stroke, the bars and the swap its stylesheet draws", () => {
        const x = assets.find(asset => asset.name === "Remove x")!;
        const g = x.geometry;
        const css = stylesheet("remove-button.css");
        expect(css).toContain(".strategy-box-remove{ width:var(--size-box-button); height:var(--size-box-button);");
        expect(stylesheet("components.generated.css")).toContain("--size-box-button: " + g.size + "px;");
        expect(css).toContain("border-radius:var(--radius-md);");
        expect(css).toContain("width:" + g.barLength + "px; height:" + g.barThickness + "px;");
        expect(css).toContain("transform:rotate(45deg);");
        expect(css).toContain("transform:rotate(-45deg);");
        expect(css).toContain("border:" + g.strokeWidth + "px solid var(--x-red);");
        expect(css).toContain("outline:" + g.outlineWidth + "px solid var(--focus-ring-ink, var(--line-primary)); outline-offset:" + g.outlineOffset + "px;");
    });


    it("gives the in-cell x its 24px target, no frame, the X in red, the growth of a quarter with a soft glow (owner, 2026-11-23 17:28 UTC+2), the ring and the reduced motion (owner, 2026-11-14 12:29)", () => {
        const x = assets.find(asset => asset.name === "Cell remove x")!;
        const g = x.geometry;
        const css = stylesheet("remove-button.css");
        expect(stylesheet("components.generated.css")).toContain("--size-cell-x: " + g.size + "px;");
        expect(g.size).toBeGreaterThanOrEqual(24);
        expect(css).toContain(".cell-remove{ position:relative; width:var(--size-cell-x); height:var(--size-cell-x);");
        expect(css).toContain("color:var(--x-red); border:0; border-radius:var(--radius-sm); background:none;");
        expect(css).toContain("width:" + g.barLength + "px; height:" + g.barThickness + "px;");
        expect(css).toContain(".cell-remove:is(:hover, :focus-visible):not(:disabled){ transform:scale(var(--cell-x-lift)); filter:drop-shadow(");
        expect(stylesheet("global.css")).toContain("--cell-x-lift: " + g.growth + ";");
        expect(css).toContain(".cell-remove:focus-visible:not(:disabled){ outline:" + g.outlineWidth + "px solid var(--focus-ring-ink, var(--line-primary)); outline-offset:" + g.outlineOffset + "px;");
        expect(css).toContain("@media (prefers-reduced-motion: reduce){ .cell-remove:is(:hover, :focus-visible):not(:disabled){ transform:none; }");
        expect(stylesheet("chip.css")).toContain("min-height: var(--chip-height);");
        expect(stylesheet("global.css")).toContain("--chip-height: 32px;");
    });


    it("gives the rails the gaps, the growth, the rings and the wide breakpoint their stylesheet draws", () => {
        const rails = assets.find(asset => asset.name === "Rails")!;
        const g = rails.geometry;
        const css = stylesheet("bullet-rail.css");
        expect(css).toContain("gap: " + g.listGap + "px;");
        expect(css).toContain("padding: " + g.itemPaddingY + "px 0;");
        expect(css).toContain("transform: scale(" + g.activeScale + ");");
        expect(css).toContain("transform: scale(" + g.hoverScale + ");");
        expect(css).toContain("box-shadow: 0 0 0 " + g.activeRing + "px var(--rail-bloom);");
        expect(css).toContain("box-shadow: 0 0 0 " + g.hoverRing + "px var(--rail-hover-ring);");
        expect(css).toContain("outline: " + g.outlineWidth + "px solid var(--line-primary); outline-offset: " + g.outlineOffset + "px;");
        expect(css).toContain("@media (min-width: " + g.wideFrom + "px)");
        expect(stylesheet("status-shape.css")).toContain("width: " + g.bullet + "px;");
        expect(rails.knownFindings).toBeUndefined();
    });


    it("gives the back button the arrow, the gaps and the rail form its stylesheets draw", () => {
        const back = assets.find(asset => asset.name === "Back button")!;
        const g = back.geometry;
        const css = stylesheet("section-tiles.css");
        expect(css).toContain(".section-tile-back { display: inline-flex; align-items: center; gap: var(--gap-" + g.footGap + "); padding: " + g.footPaddingY + "px 0;");
        expect(css).toContain("outline: " + g.outlineWidth + "px solid var(--focus-ring-ink); outline-offset: " + g.outlineOffset + "px;");
        expect(css).toContain(".carousel-rail .carousel-rail-back > .back-arrow { flex: none; margin: 0 calc((" + g.railArrowBox + "px - 0.8em * 22 / 28) / 2);");
        expect(css).toContain("transform: scale(" + g.railArrowGrow + ");");
        expect(css).toContain("text-transform: uppercase;");
        expect(stylesheet("label-arrow.css")).toContain("width: calc(" + g.arrowHeightEm + "em * 22 / 28);");
    });


    it("gives the fold arrow the size, the stroke, the triangle and the focus its stylesheets draw", () => {
        const fold = assets.find(asset => asset.name === "Fold arrow")!;
        const g = fold.geometry;
        const css = stylesheet("fold-arrow.css");
        expect(css).toContain(".strategy-box-toggle{ position:relative; width:var(--fold-arrow-size); height:var(--fold-arrow-size);");
        expect(stylesheet("components.generated.css")).toContain("--fold-arrow-size: " + g.size + "px;");
        expect(css).toContain("border:" + g.strokeWidth + "px solid transparent; border-radius:var(--radius-md);");
        expect(css).toContain("width: " + g.triangleShort + "px; height: " + g.triangleLong + "px;");
        expect(css).toContain("width: " + g.triangleLong + "px; height: " + g.triangleShort + "px;");
        expect(css).toContain(".strategy-box-toggle.strategy-box-toggle.strategy-box-toggle:hover { border-color: transparent; background: transparent;");
        expect(css).toContain(".strategy-box-toggle:focus-visible{ outline:none; border-color:var(--line-primary);");
    });


    it("gives the dropdown the steps, the list and the options its stylesheets draw", () => {
        const dropdown = assets.find(asset => asset.name === "Dropdown")!;
        const g = dropdown.geometry;
        const picker = stylesheet("option-picker.css");
        const global = stylesheet("global.css");
        expect(global).toContain("--control-s: " + g.stepS + "px;");
        expect(global).toContain("--control-m: " + g.stepM + "px;");
        expect(global).toContain("--control-l: " + g.stepL + "px;");
        expect(stylesheet("components.generated.css")).toContain("--control-square: " + g.height + "px;");
        expect(picker).toContain("background-size:" + g.chevronWidth + "px " + g.chevronHeight + "px;");
        expect(picker).toContain("margin-top:" + g.listGap + "px; padding:" + g.listPadding + "px;");
        expect(picker).toContain("border-radius:var(--radius-lg);");
        expect(picker).toContain(".option-picker-option{ padding:" + g.optionPaddingY + "px " + g.optionPaddingX + "px;");
        expect(picker).toContain("font-weight:" + g.chosenWeight + ";");
    });

});
