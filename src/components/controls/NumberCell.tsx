import { ChangeEvent, FocusEvent, InputHTMLAttributes, forwardRef, useState } from "react";
import { FILL_OFF } from "./fillOff.ts";
import { numberInputMode, numberStep, roundedNumberText, shownNumberText, type NumberLimit } from "./numberInput.ts";

/**
 * THE NUMBER CELL: every cell that takes a number (a price, a quantity, hours, a percent, a share, a size) is this one component -- the app's text cell with the numeric keyboard and its number
 * aligned to the right. `kind` is the keyboard: "int" (digits) or "decimal" (digits and a point). The class a place passes says only where it stands.
 *
 * ITS WIDTH AND ITS DECIMALS COME FROM ITS FIELD (owner, 2026-12-08; Design 7, VAR019 width step and VAR015 digit limit): given the
 * field's `limits`, the cell takes its width step (data-size: square, xs, code or s, number-cell.css) and its keyboard from them, and when it
 * is left it rounds what was typed to the field's decimals (39.258 turns into 39.26). At rest a decimal always shows 2 digits (5.50).
 */
// (FIGURES GROUPED ONCE TYPING ENDS (Design 2 s4, round 16, "Figures: grouped (13,000)"; owner, 2026-12-04 05:15 UTC+2: "choose what is the best for the user"): at
// rest a figure of four digits or more shows its thousands grouped, 5,000; while the box has the focus it shows what was typed, so the caret never jumps. The value
// kept is the plain number. A comma typed into the box is taken out (the HMRC currency input pattern accepts amounts typed with or without commas).)
export function groupedFigure(text: string | number | readonly string[] | undefined): string | number | readonly string[] | undefined {
    if (typeof text !== "string") {
        return text;
    }
    const parts = /^(\d{4,})(\.\d*)?$/.exec(text);
    return parts ? Number(parts[1]).toLocaleString("en-GB") + (parts[2] ?? "") : text;
}

const NumberCell = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode"> & {
    kind?: "int" | "decimal";
    /** Where the place computes it (from the number's limits): it replaces `kind`. */
    inputMode?: "numeric" | "decimal";
    /** The field's limits (numberInput.ts): they give the cell its width step, its keyboard and its rounding. */
    limits?: NumberLimit;
    /** ONE STEP WITH ITS PAIR (owner, 2026-12-11: "Make the cells equal size"): a cell the owner pairs with a picker takes the pair's step, a step that holds both
     *  (Design 7, VAR019; Design 2 s4, "Cells paired in one step"); `stepShared` names the pair for the walk row "paired-cells-one-width". */
    cellStep?: "code" | "date";
    stepShared?: string;
}>(function NumberCell({ kind = "decimal", inputMode, limits, cellStep, stepShared, className, value, onChange, onFocus, onBlur, ...rest }, ref) {
    const [typing, setTyping] = useState(false);
    const step = cellStep ?? (limits ? numberStep(limits) : undefined);
    return (
        <input
            ref={ref}
            type="text"
            {...FILL_OFF}
            data-part="cell figure"
            data-size={step}
            data-step-shared={stepShared}
            inputMode={inputMode ?? (limits ? numberInputMode(limits) : kind === "int" ? "numeric" : "decimal")}
            {...rest}
            value={typing ? value : groupedFigure(typeof value === "string" ? shownNumberText(value) : value)}
            onChange={onChange && ((event: ChangeEvent<HTMLInputElement>) => {
                if (event.target.value.includes(",")) {
                    event.target.value = event.target.value.replace(/,/g, "");
                }
                onChange(event);
            })}
            onFocus={(event: FocusEvent<HTMLInputElement>) => { setTyping(true); onFocus?.(event); }}
            onBlur={(event: FocusEvent<HTMLInputElement>) => {
                setTyping(false);
                if (limits && onChange && typeof value === "string") {
                    const rounded = roundedNumberText(value, limits);
                    if (rounded !== value) {
                        event.target.value = rounded;
                        onChange(event as unknown as ChangeEvent<HTMLInputElement>);
                    }
                }
                onBlur?.(event);
            }}
            className={"interview-input number-cell" + (className ? " " + className : "")}
        />
    );
});

export default NumberCell;
