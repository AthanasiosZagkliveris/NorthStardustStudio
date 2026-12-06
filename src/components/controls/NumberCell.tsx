import { ChangeEvent, FocusEvent, InputHTMLAttributes, forwardRef, useState } from "react";

/**
 * THE NUMBER CELL: every cell that takes a number (a price, a quantity, hours, a percent, a share, a size) is this one component -- the app's text cell with the numeric keyboard and its number
 * aligned to the right. `kind` is the keyboard: "int" (digits) or "decimal" (digits and a point). The class a place passes says only its width and where it stands.
 */
// (FIGURES GROUPED ONCE TYPING ENDS (AI 9 s4, round 16, "Figures: grouped (13,000)"; owner, 2026-12-04 05:15 UTC+2: "choose what is the best for the user"): at
// rest a figure of four digits or more shows its thousands grouped, 5,000; while the box has the focus it shows what was typed, so the caret never jumps. The value
// kept is the plain number. A comma typed into the box is taken out (the HMRC currency input pattern accepts amounts typed with or without commas).)
export function groupedFigure(text: string | number | readonly string[] | undefined): string | number | readonly string[] | undefined {
    if (typeof text !== "string") {
        return text;
    }
    const parts = /^(\d{4,})(\.\d*)?$/.exec(text);
    return parts ? Number(parts[1]).toLocaleString("en-GB") + (parts[2] ?? "") : text;
}

const NumberCell = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode"> & { kind?: "int" | "decimal"; /** Where the place computes it (from the number's limits): it replaces `kind`. */ inputMode?: "numeric" | "decimal" }>(function NumberCell({ kind = "decimal", inputMode, className, value, onChange, onFocus, onBlur, ...rest }, ref) {
    const [typing, setTyping] = useState(false);
    return (
        <input
            ref={ref}
            type="text"
            data-part="cell figure"
            inputMode={inputMode ?? (kind === "int" ? "numeric" : "decimal")}
            {...rest}
            value={typing ? value : groupedFigure(value)}
            onChange={onChange && ((event: ChangeEvent<HTMLInputElement>) => {
                if (event.target.value.includes(",")) {
                    event.target.value = event.target.value.replace(/,/g, "");
                }
                onChange(event);
            })}
            onFocus={(event: FocusEvent<HTMLInputElement>) => { setTyping(true); onFocus?.(event); }}
            onBlur={(event: FocusEvent<HTMLInputElement>) => { setTyping(false); onBlur?.(event); }}
            className={"interview-input number-cell" + (className ? " " + className : "")}
        />
    );
});

export default NumberCell;
