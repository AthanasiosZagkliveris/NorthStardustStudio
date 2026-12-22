/**
 * The "i" texts of the machine card's fields (owner's go 2026-12-22 03:29 UTC+2, "Production activity cards: improvement plan" rules 1 to 5): each says
 * what the field is for, in the app's affirmative voice.
 */
export const MACHINE_POWER_HELP: string[] = ["Tick it when the machine runs on electricity, gas or fuel. Each row names what it uses and how much one hour of running uses, so its cost follows the hours on its Production cards."];
export const MACHINE_WORKS_HELP: string[] = ["Who works it decides who carries the hours on its Production cards: the person or crew, or the machine itself when it runs by itself."];
export const MACHINE_RATE_HELP: string[] = ["Tick it when the machine makes the Offerings: how many good units one run makes and how long one run takes. Leave it clear for a helper that makes nothing itself, as a kiln vent or a compressor."];
export const MACHINE_FLOOR_HELP: string[] = ["The floor one machine takes, so the Workspace or Workshop & Storage card can show whether the machines fit."];
export const SPACE_FLOOR_HELP: string[] = [
    "The floor of the space, so the machines' Floor space can be measured against it, with a quarter more for walkways and working room.",
    "In Great Britain the HSE asks for at least 11 m³ of room for each person working there (Workplace Regulations 1992, regulation 10)."
];
