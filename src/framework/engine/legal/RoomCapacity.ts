/**
 * MOST PARTICIPANTS, WHAT TO CHECK (owner, 2026-12-18 16:08 UTC+2: "do not set any message; only place an i next to the max, as information to check ...
 * So ONLY the i"). The "i" beside a class or event's Most participants, by the Organisation's country: who sets the most people a space may hold for fire
 * safety, and the building code's space a person for a class, a workshop and a standing event (Questions 16, "Classes & events"; the sources are in the
 * Claude Doc "Workspace size and storage: proposal", Research: Approved Document B Table D1, IBC Table 1004.5, NBC 3.1.17.1, NCC Table D2D18).
 */

const LOCAL_NUMBER = "A hired venue, a licence or the lease may set its own number.";

const MOST_HELP: Readonly<Record<string, readonly string[]>> = {
    GB: [
        "No law sets a maximum. The fire risk assessment of the space sets it: floor area ÷ the space a person needs, and what the exits allow, whichever is lower.",
        "Guidance (Approved Document B): 1 m² a person seated in a class or meeting, 5 m² in a workshop, 0.5 m² standing at an event.",
        LOCAL_NUMBER
    ],
    IE: [
        "No law sets a maximum. The person in control of the space must keep it fire-safe (Fire Services Act 1981): floor area ÷ the space a person needs, and what the exits allow, whichever is lower.",
        "Guidance: about 1 m² a person seated in a class or meeting, 5 m² in a workshop, 0.5 m² standing at an event.",
        LOCAL_NUMBER
    ],
    US: [
        "The room's posted occupant load is the legal limit: the adopted fire code has every assembly room post it near the main exit.",
        "The code's table (IBC 1004.5): 20 sq ft a person in a classroom, 50 sq ft in a workshop, 5 sq ft standing at an event.",
        LOCAL_NUMBER
    ],
    CA: [
        "The building code's table sets the number a room is designed for; a room designed for another number posts a permanent sign with it.",
        "The National Building Code (3.1.17.1): 1.85 m² a person in a classroom, 9.30 m² in a shop or workshop, 0.40 m² standing at an event.",
        LOCAL_NUMBER
    ],
    AU: [
        "The National Construction Code sizes the exits from the number of people; your state's rules may set a number for the space.",
        "The Code's table (D2D18): 2 m² a person in a classroom, 10 m² in a workshop with equipment, 0.5 m² standing at an event.",
        LOCAL_NUMBER
    ],
    NZ: [
        "No law sets a maximum. Floor area ÷ the space a person needs, and what the exits allow, whichever is lower; a building where 100 or more people gather needs an approved evacuation scheme.",
        "Guidance: about 1 m² a person seated in a class or meeting, 5 m² in a workshop, 0.5 m² standing at an event.",
        LOCAL_NUMBER
    ]
};

const MOST_HELP_ELSEWHERE: readonly string[] = [
    "Your local fire safety rules set it: floor area ÷ the space a person needs, and what the exits allow, whichever is lower.",
    "Guidance in many countries: about 1 m² a person seated in a class or meeting, 5 m² in a workshop, 0.5 m² standing at an event.",
    LOCAL_NUMBER
];

/** The "i" beside Most participants for the Organisation's country (an ISO code; any other country, the general words). */
export function mostParticipantsHelp(country: string): readonly string[] {
    return MOST_HELP[country.toUpperCase()] ?? MOST_HELP_ELSEWHERE;
}
