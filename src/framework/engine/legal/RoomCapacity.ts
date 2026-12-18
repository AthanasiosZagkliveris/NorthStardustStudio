/**
 * MAX PARTICIPANTS, WHAT TO KEEP IN MIND (owner, 2026-12-18 16:08 UTC+2: "only place an i next to the max, as information to check"; 23:12 UTC+2: "does not need
 * to have that many details, just a few word on what he should have in mind and pay attention"). The "i" beside a class or event's Max, by the Organisation's
 * country: who sets the most people a space may hold (Questions 16, "Classes & events"; the sources are in the Claude Doc "Workspace size and storage: proposal",
 * Research: fire risk assessment in the UK and Ireland, the posted occupant load in the US (IBC 1004), the room's design number in Canada (NBC 3.1.17), the
 * state's rules in Australia (NCC D2D18)).
 */

const FIRE_ASSESSMENT = "The most the space holds safely: its fire risk assessment, the room for each person and the exits.";
const LOCAL_LIMIT = "A venue, licence or lease may set a lower number.";

const MOST_HELP: Readonly<Record<string, readonly string[]>> = {
    GB: [FIRE_ASSESSMENT, LOCAL_LIMIT],
    IE: [FIRE_ASSESSMENT, LOCAL_LIMIT],
    NZ: [FIRE_ASSESSMENT, LOCAL_LIMIT],
    US: ["Never above the room's posted occupant load.", LOCAL_LIMIT],
    CA: ["Never above the number the room is designed for, posted on its sign where there is one.", LOCAL_LIMIT],
    AU: ["The most the space holds safely under your state's rules.", LOCAL_LIMIT]
};

const MOST_HELP_ELSEWHERE: readonly string[] = ["The most the space holds safely under your local fire rules.", LOCAL_LIMIT];

/** The "i" beside Max for the Organisation's country (an ISO code; any other country, the general words). */
export function mostParticipantsHelp(country: string): readonly string[] {
    return MOST_HELP[country.toUpperCase()] ?? MOST_HELP_ELSEWHERE;
}
