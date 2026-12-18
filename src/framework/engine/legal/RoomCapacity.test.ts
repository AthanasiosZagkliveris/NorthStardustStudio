import { describe, expect, it } from "vitest";
import { mostParticipantsHelp } from "./RoomCapacity.ts";

/* Owner, 2026-12-18 16:08 UTC+2: "only place an i next to the max, as information to check"; 23:12 UTC+2: "just a few word on what he should have in mind". */
describe("the i beside Max", () => {
    it("says in a few words, by country, what sets the most people a space may hold", () => {
        expect(mostParticipantsHelp("GB")[0]).toBe("The most the space holds safely: its fire risk assessment, the room for each person and the exits.");
        expect(mostParticipantsHelp("US")[0]).toBe("Never above the room's posted occupant load.");
        expect(mostParticipantsHelp("FR")[0]).toContain("local fire rules");
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ", "FR"]) {
            const help = mostParticipantsHelp(country);
            expect(help).toHaveLength(2);
            expect(help[1]).toBe("A venue, licence or lease may set a lower number.");
        }
    });
});
