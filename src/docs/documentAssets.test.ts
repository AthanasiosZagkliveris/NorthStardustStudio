import { describe, expect, it } from "vitest";
import { assets } from "../library";
import { renderAssets } from "../../tools/scripts/docs/assets.ts";

/* The rulebook's section on the assets is written from the contracts in src/library; npm run docs:assets:check (in verify and CI) fails
   when the block differs: run `npm run docs:assets` and commit the result. Here: what the block holds. */

describe("the rulebook's section on the assets", () => {

    it("has a part for every asset, with its numbers and its findings", () => {
        const text = renderAssets(assets);
        for (const asset of assets) {
            expect(text).toContain("### " + asset.name);
            for (const key of Object.keys(asset.knownFindings ?? {})) expect(text).toContain("`" + key + "`");
        }
        expect(text).toContain("| openShiftEm | 0.1945 |");
    });

});
