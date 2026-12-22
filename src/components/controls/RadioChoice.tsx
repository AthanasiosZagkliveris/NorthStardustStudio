import type { ReactNode } from "react";
import { QuietInput } from "./useQuietInput";

/**
 * THE RADIO CHOICE: every choice of one among a few that is drawn as a round with a bullet and its word beside it (Units / %, Tiles / Table) is this one component.
 * Each option is a native radio (arrows move between them, Space chooses), named by `name` where its word is not enough. The place's class says only where it stands.
 * `dim`: the options not chosen are drawn in the off look (owner, 2026-12-21 23:20 UTC+2: "radio choice should deactivate the other options"), once one is.
 */
export default function RadioChoice<T extends string>({ label, group, options, value, onChange, disabled, className, dim = false }: {
    /** What the group chooses, for a screen reader. */
    label: string;
    /** The radios' shared name (one per group on the page). */
    group: string;
    options: readonly { id: T; label: ReactNode; /** The accessible name where the words are not enough. */ name?: string; /** Not open yet: drawn grey and cannot be chosen (no reason beside it). */ locked?: boolean; /** The heading of the group this option opens, drawn above it in the field group title's style (owner, 2026-11-17). */ heading?: string; /** What the option opens, beside it on its line, shown while it is chosen (a crew's number, "Mixed runs?"); an "i" beside it always. */ beside?: ReactNode }[];
    value: T;
    onChange: (next: T) => void;
    disabled?: boolean;
    className?: string;
    dim?: boolean;
}) {
    return (
        <div className={"radio-choice" + (className ? " " + className : "") + (dim && value !== "" ? " radio-choice-dim" : "")} role="radiogroup" aria-label={label}>
            {options.map(option => {
                const round = (
                <label key={option.id} className={"radio-choice-option" + (option.locked ? " radio-choice-option-locked" : "")}>
                    <QuietInput
                        type="radio"
                        name={group}
                        aria-label={option.name}
                        disabled={disabled || option.locked}
                        checked={value === option.id}
                        onChange={() => onChange(option.id)}
                    />
                    <span>{option.label}</span>
                </label>
                );
                return [
                    ...(option.heading ? [<span className="field-group-title radio-choice-heading" key={"heading-" + option.id} role="presentation">{option.heading}</span>] : []),
                    // (AN OPTION WITH WHAT IT OPENS BESIDE IT (owner, 2026-12-21 23:20 UTC+2: "When a crew together is selected, a numbered cell should be appeared next
                    // to it"): the round and its words, then the cells, on one line that wraps under the words on a narrow card.)
                    option.beside !== undefined
                        ? <div key={option.id} className="radio-choice-line" data-chosen={value === option.id ? "" : undefined}>{round}{option.beside}</div>
                        : round
                ];
            })}
        </div>
    );
}
