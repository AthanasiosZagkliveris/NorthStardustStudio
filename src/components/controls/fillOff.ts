/**
 * NO PASSWORD-MANAGER FILL ON ANSWER CELLS (owner, 2026-12-12: "Why do I get a password for Bitwarden on these kind of cells?"; Design 2 s4, "Cells are not login fields").
 * Every cell the founder types an answer into (a number, a text, a date, a time, the search box, a growing text) spreads these onto its <input> or <textarea>, so a
 * password manager never takes it for a login field: autocomplete off for the browser, and each manager's own opt-out (Bitwarden data-bwignore, 1Password data-1p-ignore,
 * LastPass data-lpignore, Dashlane data-form-type="other"; stefanjudis.com/snippets/turn-off-password-managers). The cells keep their accessible name (aria-label) as before.
 * Checked by `npm run lint:fill` (tools/scripts/lint/fill-off.mjs): every typed <input>/<textarea> in src carries FILL_OFF.
 */
export const FILL_OFF = {
    autoComplete: "off",
    "data-bwignore": "true",
    "data-1p-ignore": "true",
    "data-lpignore": "true",
    "data-form-type": "other"
} as const;
