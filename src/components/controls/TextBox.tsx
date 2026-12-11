import { ChangeEvent, InputHTMLAttributes, forwardRef } from "react";

import { useLettersFirst } from "./useLettersFirst";
import { QuietInput } from "./useQuietInput";

type Shown = InputHTMLAttributes<HTMLInputElement>["value"];

/**
 * THE TEXT BOX: every one-line text cell (a name, a code, a label, a filter) is this one component -- a plain text input. What a place adds is its class (the look: \`interview-input\` for a cell of a card or table; its own for a bare field), its width and its wording. A number is a \`NumberCell\`, a date a \`DateCellInput\`, a choice an \`OptionPicker\`, a longer text a \`TextField\`.
 *
 * The letters show at once, the page follows (`useLettersFirst`, as in `TextField`; Research 12, s4); the box is written into the page only when what it shows
 * changes (`QuietInput`).
 */
const TextBox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(function TextBox({ value, onChange, ...rest }, ref) {
    const { shown, send } = useLettersFirst<Shown>(value);
    const controlled = value !== undefined && onChange !== undefined;
    const change = (event: ChangeEvent<HTMLInputElement>) => {
        if (!controlled) {
            onChange?.(event);
            return;
        }
        send(event.target.value, () => onChange(event));
    };
    return <QuietInput ref={ref} type="text" data-part="cell line" {...rest} value={controlled ? shown : value} onChange={onChange ? change : undefined} />;
});

export default TextBox;
