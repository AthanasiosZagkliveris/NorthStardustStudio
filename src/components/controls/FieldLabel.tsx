import { HTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";

/**
 * A LABEL'S WORDS WITH ITS "i" ON THEIR LAST LINE (owner, 2026-11-28 23:14 UTC+2, phone round 8, point 3: the Reserve labels wrapped and left their "i" alone on the
 * next line): the last word and the "i" (and anything that follows it) never part; the label wraps before that word.
 */
export function LabelWords({ text, children }: { text: string; children?: ReactNode }) {
    const cut = text.lastIndexOf(" ");
    return (
        <>
            {cut > 0 ? text.slice(0, cut + 1) : ""}
            <span className="label-tail">{cut > 0 ? text.slice(cut + 1) : text}{children}</span>
        </>
    );
}

/**
 * THE FIELD LABEL: the words that name a cell (regular, the card's label colour, the body size: `.field-label`). Every label of a field, a group of ticks or a list is this one
 * component; the class a place passes says only where it stands (its card's spacing), never what it looks like. `as="label"` where it is the <label> of a control.
 */
export default function FieldLabel({ as = "span", className, ...rest }: (HTMLAttributes<HTMLSpanElement> & LabelHTMLAttributes<HTMLLabelElement>) & { as?: "span" | "label" }) {
    const classes = "field-label" + (className ? " " + className : "");
    return as === "label" ? <label {...rest} className={classes} data-part="label" /> : <span {...rest} className={classes} data-part="label" />;
}
