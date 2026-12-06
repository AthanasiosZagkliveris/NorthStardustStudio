import { Fragment, ReactNode } from "react";

import FieldRow from "../fields/FieldRow.tsx";
import type { InfoPoint } from "../fields/InfoNote.tsx";
import Line from "../tiles/Line.tsx";
import { OptionalNote } from "./BusinessCardFields.tsx";

/** A field: its label and its control, drawn by `FieldRow`. */
export interface CardField {
    field: string;
    control: ReactNode;
    info?: InfoPoint[];
    /** The "i" lists all its points (an optional field's). */
    fullList?: boolean;
    keyLabel?: string;
    /** What stands after the label's words (a link symbol). */
    labelExtra?: ReactNode;
    /** The label beside its control, on one row. */
    side?: boolean;
    /** The field as wide as the card. */
    wide?: boolean;
    /** The × at the label's line end of an optional field the user opened. */
    remove?: ReactNode;
}

/** The card's Notes, drawn by `OptionalNote`: the next band of the run. */
export interface CardNote {
    note: string;
    ariaLabel: string;
    value: string;
    onChange: (next: string) => void;
    disabled?: boolean;
    fieldId?: string;
}

/** A line between two groups of fields, drawn by `Line`. */
export interface CardLine {
    line: true;
    double?: boolean;
}

/** A part a shared component draws whole (a Responsible field, a source note): put in its place in the order. */
export interface CardShared {
    shared: ReactNode;
}

export type CardPart = CardField | CardNote | CardLine | CardShared | null | false | undefined;

/**
 * THE CARD'S BODY, DESCRIBED AS DATA (Research 20, the Figma way, step 5; owner, 2026-12-05): a card says what it holds, in order -- fields, its Notes, lines and the
 * shared parts -- and this one body draws each by its one part (`FieldRow`, `OptionalNote`, `Line`), in the card's grid (`className`). The bands' tints are set on
 * screen by their order (`orderBands`), their gaps by the rhythm table (tokens.ts `rhythm`), so a card written this way follows every rule without a rule of its own.
 * `data-part="card-body"`: the layout check `card-body-owner` fails a card body drawn by hand.
 */
export default function CardBody({ className, parts }: { className: string; parts: readonly CardPart[] }) {
    return (
        <div className={className} data-part="card-body">
            {parts.map((part, at) => {
                if (!part) {
                    return null;
                }
                if ("field" in part) {
                    return (
                        <FieldRow key={"field-" + part.field} label={part.field} info={part.info} fullList={part.fullList ?? part.remove !== undefined} keyLabel={part.keyLabel} labelExtra={part.labelExtra} wide={part.wide} side={part.side} remove={part.remove}>
                            {part.control}
                        </FieldRow>
                    );
                }
                if ("note" in part) {
                    return (
                        <div key={"note-" + part.note} className="legal-entity-field-wide">
                            <OptionalNote label={part.note} fieldId={part.fieldId} className="interview-input business-foundation-note" ariaLabel={part.ariaLabel} disabled={part.disabled} value={part.value} onChange={part.onChange} />
                        </div>
                    );
                }
                if ("line" in part) {
                    return <Line key={"line-" + at} double={part.double} />;
                }
                return <Fragment key={"shared-" + at}>{part.shared}</Fragment>;
            })}
        </div>
    );
}
