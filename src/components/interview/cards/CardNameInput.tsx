import TextField from "../../controls/TextField.tsx";
import { FILL_OFF } from "../../controls/fillOff.ts";

/**
 * A card's name, asked in its head: an Activity, a resource, a
 * Profile, a Competitor, an Offering, a cost, a Segment, a Goal...
 *
 * A name is one line of data, but it can be a long one ("Investigate
 * Password and credential vault for client logins"), and a text
 * input cut it off at the box's edge. So it is a textarea that grows
 * to fit (useAutoGrow): a long name WRAPS onto a second line in the
 * head instead of being clipped, and the head's arrow, number and ×
 * stay on its first line (.fold-card-head).
 *
 * A name takes TWO rows at most: past them the box keeps its height and
 * scrolls (the one rule of every name cell).
 *
 * Still one line of data: Enter does not add a line, and a pasted
 * line break becomes a space. It opens one line high, the height of
 * the text input it replaces, and keeps that input's classes -- the
 * same box, the same focus ring.
 *
 * `oneLine`: a code (a registration or tax number) keeps ONE line, never wraps,
 * and slides inside its box where it is longer than the box: a text input (owner, 2026-12-12,
 * a registration number wrapped onto two lines on a phone: "keep it in a single
 * line"; Design 2 s4, "A phone's colours, dialogs and cards (round 6)": a one-line
 * cell keeps its one line).
 */
export default function CardNameInput({ ariaLabel, placeholder, disabled = false, value, onChange, oneLine = false }: {
    ariaLabel: string;
    placeholder: string;
    disabled?: boolean;
    value: string;
    onChange: (value: string) => void;
    oneLine?: boolean;
}) {
    if (oneLine) {
        // (A text input, not the growing textarea: an input keeps its words inside its padding, so a code that slides
        // under the box's link symbol (the 44px room at its right) stays clear of it -- a one-line textarea drew its words under the symbol.)
        return (
            <input
                type="text"
                {...FILL_OFF}
                className="interview-input strategy-name-input card-name-input card-name-one-line"
                data-part="cell text"
                aria-label={ariaLabel}
                placeholder={placeholder}
                disabled={disabled}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
        );
    }
    return (
        <TextField
            className="interview-input strategy-name-input card-name-input"
            ariaLabel={ariaLabel}
            placeholder={placeholder}
            disabled={disabled}
            value={value}
            list={false}
            maxLines={2}
            onChange={(next) => onChange(next.replace(/\r?\n/g, " "))}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                }
            }}
        />
    );
}
