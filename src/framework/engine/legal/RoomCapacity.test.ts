import { describe, expect, it } from "vitest";
import { mostParticipantsHelp } from "./RoomCapacity.ts";

/* Owner, 2026-12-18 16:08 UTC+2: "only place an i next to the max, as information to check". */
describe("the i beside Most participants", () => {
    it("says, by country, who sets the most people a space may hold and the code's space a person", () => {
        expect(mostParticipantsHelp("GB")[0]).toBe("No law sets a maximum. The fire risk assessment of the space sets it: floor area ÷ the space a person needs, and what the exits allow, whichever is lower.");
        expect(mostParticipantsHelp("GB")[1]).toContain("Approved Document B");
        expect(mostParticipantsHelp("US")[0]).toContain("posted occupant load is the legal limit");
        expect(mostParticipantsHelp("US")[1]).toContain("sq ft");
        expect(mostParticipantsHelp("FR")[0]).toContain("Your local fire safety rules");
        for (const country of ["GB", "IE", "US", "CA", "AU", "NZ", "FR"]) {
            const help = mostParticipantsHelp(country);
            expect(help[help.length - 1]).toBe("A hired venue, a licence or the lease may set its own number.");
        }
    });
});
