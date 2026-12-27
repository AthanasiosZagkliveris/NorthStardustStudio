import { describe, expect, it } from "vitest";
import { parseColour, resolveMode } from "../../../tools/scripts/tokens/build.ts";
import { MODES, seeds } from "./tokens.ts";

/* The generated colour files and their contrast are checked by npm run tokens:check (in verify and CI): it fails when a file differs from
   tokens.ts or a pair misses its ratio. Here: the seeds' colours themselves. */

describe("the generated colour files", () => {

    it("reads every seed of every mode as a plain colour", () => {
        for (const mode of MODES) {
            for (const name of Object.values(seeds[mode])) expect(parseColour(resolveMode(mode).get(name)!), mode + " " + name).not.toBeNull();
        }
    });

});
