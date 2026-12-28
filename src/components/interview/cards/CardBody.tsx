import { ComponentProps, Fragment, ReactNode } from "react";

import FieldRow, { FieldHead } from "../fields/FieldRow.tsx";
import type { InfoPoint } from "../fields/InfoNote.tsx";
import FieldBand from "../tiles/FieldBand.tsx";
import Line from "../tiles/Line.tsx";
import { BandSection, EngagementBands, EngagementBox, EngagementBoxes } from "../editors/engagement/EngagementCard.tsx";
import { SingleColumn } from "../editors/foundation/shared.tsx";
import { BusinessField, OptionalNote } from "./BusinessCardFields.tsx";

/**
 * A field: its label and its control. `by` names the field part that draws it: `row` (`FieldRow`, the Legal Entity's cards, the default), `business` (`BusinessField`,
 * the other cards) or `band` (a `FieldBand` of its own holding the label (`FieldHead`) and the control: a founder's fields, `className` its classes). One description
 * serves all three, so the field parts can become one in this file alone.
 */
export interface CardField {
    field: string;
    /** Its React key where one label repeats on a card (the Taskbook Log's records, one a day); the label otherwise. */
    id?: string;
    control: ReactNode;
    by?: "row" | "business" | "band";
    info?: InfoPoint[];
    /** The "i" drawn as the red warning mark ("!"), its points the warning; by "business" only. */
    infoTone?: "warning";
    /** The "i" lists all its points (an optional field's). */
    fullList?: boolean;
    /** The field's key where its label was renamed (FieldKeys.ts). */
    keyLabel?: string;
    /** What stands after the label's words (a link symbol). */
    labelExtra?: ReactNode;
    /** The label beside its control, on one row. */
    side?: boolean;
    /** The label beside its control, on its first line (`business`). */
    inline?: boolean;
    /** The field as wide as the card (`row`). */
    wide?: boolean;
    /** The label over its control as a pair in the band (`row`, FieldRow's `pair`). */
    pair?: boolean;
    /** The "i" opens with its first point as a lead (`row`, a rating's meaning). */
    infoLead?: boolean;
    /** A short note after the label, such as "3 max" (`row`). */
    labelNote?: ReactNode;
    /** A field inside another field's band (`row`, FieldRow's `nested`). */
    nested?: boolean;
    /** The × at the label's line end of an optional field the user opened (`row`). */
    remove?: ReactNode;
    /** The field's own class (`business`; `band`: the band's classes). */
    className?: string;
    /** A tick box next to the label that turns the field off for this card (`business`: a Responsible field, a Strategy Objective's). */
    tick?: ComponentProps<typeof BusinessField>["tick"];
}

/** The card's Notes, drawn by `OptionalNote`: the next band of the run. `bare` stands it straight in the card, with no cell of the card's grid round it. */
export interface CardNote {
    note: string;
    ariaLabel: string;
    value: string;
    onChange: (next: string) => void;
    disabled?: boolean;
    fieldId?: string;
    placeholder?: string;
    bare?: boolean;
    /** Its "i" (a Notes field has the shared one). */
    info?: InfoPoint[];
    /** The note box's own classes, where they differ from the shared Notes box. */
    className?: string;
    /** It loads ticked though empty (OptionalField's `ticked`). */
    ticked?: boolean;
}

/** A line between two groups of fields, drawn by `Line`. */
interface CardLine {
    line: true;
    double?: boolean;
    className?: string;
}

/** A field band of its own (`FieldBand`: `tint` the next tint, `note` a Notes band) holding its parts. `key` names it among its neighbours. */
interface CardBand {
    band: readonly CardPart[];
    key: string;
    tint?: boolean;
    note?: boolean;
    /** A band that keeps the look of its own grid cell (a Brand asset slot): its own classes only (FieldBand's `bare`). */
    bare?: boolean;
    className?: string;
}

/** A run of parts in one holder of the card's layout (`group`: its class), such as the Brand cards' rows of labels beside their controls. */
interface CardGroup {
    group: string;
    parts: readonly CardPart[];
    /** The holder's `data-` attributes (without the prefix), such as the relationship a Positioning group asks about. */
    data?: Record<string, string>;
    key?: string;
}

/** One box of `CardBoxes`: its key, then what `EngagementBox` takes. */
export type CardBox = ComponentProps<typeof EngagementBox> & { key: string };

/**
 * The card's boxes, drawn by `EngagementBoxes` and `EngagementBox` (a Customer Engagement card, a Funding Source's): each box its title band, then a band per
 * question, a line between two boxes (a box left out where its condition is false); `column` stands them in the one column of bands (`SingleColumn`).
 */
export interface CardBoxes {
    boxes: readonly (CardBox | CardShared | null | false | undefined)[];
    column?: boolean;
}

/**
 * A section of a card in bands (`BandSection`: dates, type, status, costs, options, team, notes, links, offerings): its parts stand in one band, under a section band
 * of its `title` where it has one (a Resource's, a person's or an Activity's card).
 */
interface CardSection {
    section: ComponentProps<typeof BandSection>["name"];
    title?: string;
    parts: readonly CardPart[];
}

/** A card's questions as bands (`EngagementBands`: each section or question a band, the tints alternating); `banded: false` stands them as they are (the Workspace form). */
interface CardBands {
    bands: readonly CardPart[];
    banded?: boolean;
}

/** Parts in the card's one column of bands (`SingleColumn`), such as a Profile's Motivations boxes. */
interface CardSingle {
    single: readonly CardPart[];
}

/** One box on its own, drawn by `EngagementBox`, where a list of boxes (`boxes`) holds it as a shared part (a Customer Source's box in its Offering's card). */
interface CardOneBox {
    box: CardBox;
}

/** A part a shared component draws whole (a Responsible field, an optional field, a source note): put in its place in the order. */
interface CardShared {
    shared: ReactNode;
}

export type CardPart = CardField | CardNote | CardLine | CardBand | CardGroup | CardBoxes | CardSection | CardBands | CardSingle | CardOneBox | CardShared | null | false | undefined;

function boxDrawn({ key, ...box }: CardBox): ReactNode {
    return <EngagementBox key={key} {...box} />;
}

function drawn(part: CardPart, at: number): ReactNode {
    if (!part) {
        return null;
    }
    if ("band" in part) {
        return <FieldBand key={"band-" + part.key} tint={part.tint} note={part.note} bare={part.bare} className={part.className}>{part.band.map(drawn)}</FieldBand>;
    }
    if ("field" in part) {
        if (part.by === "band") {
            return (
                <FieldBand key={"field-" + (part.id ?? part.field)} bare className={part.className}>
                    <FieldHead label={part.field} info={part.info} keyLabel={part.keyLabel} labelClass="legal-entity-label" infoClass="legal-entity-label-info" statusAfter />
                    {part.control}
                </FieldBand>
            );
        }
        if (part.by === "business") {
            return (
                <BusinessField key={"field-" + (part.id ?? part.field)} label={part.field} info={part.info} infoTone={part.infoTone} inline={part.inline} side={part.side} fieldId={part.keyLabel} tick={part.tick} className={part.className}>
                    {part.control}
                </BusinessField>
            );
        }
        return (
            <FieldRow key={"field-" + (part.id ?? part.field)} label={part.field} info={part.info} fullList={part.fullList ?? part.remove !== undefined} keyLabel={part.keyLabel} labelExtra={part.labelExtra} wide={part.wide} side={part.side} pair={part.pair} infoLead={part.infoLead} labelNote={part.labelNote} nested={part.nested} remove={part.remove}>
                {part.control}
            </FieldRow>
        );
    }
    if ("note" in part) {
        const note = <OptionalNote key={"note-" + part.note} label={part.note} fieldId={part.fieldId} className={part.className} info={part.info} ariaLabel={part.ariaLabel} placeholder={part.placeholder} disabled={part.disabled} value={part.value} onChange={part.onChange} ticked={part.ticked} />;
        return part.bare ? note : <div key={"note-" + part.note} className="legal-entity-field-wide">{note}</div>;
    }
    if ("line" in part) {
        return <Line key={"line-" + at} double={part.double} className={part.className} />;
    }
    if ("boxes" in part) {
        const boxes = <EngagementBoxes lead={at === 0}>{part.boxes.filter((box): box is CardBox | CardShared => !!box).map((box, place) => "shared" in box ? <Fragment key={"shared-" + place}>{box.shared}</Fragment> : boxDrawn(box))}</EngagementBoxes>;
        return part.column ? <SingleColumn key={"boxes-" + at}>{boxes}</SingleColumn> : <Fragment key={"boxes-" + at}>{boxes}</Fragment>;
    }
    if ("box" in part) {
        return boxDrawn(part.box);
    }
    if ("single" in part) {
        return <SingleColumn key={"single-" + at}>{part.single.map(drawn)}</SingleColumn>;
    }
    if ("section" in part) {
        return <BandSection key={"section-" + part.section + "-" + at} name={part.section} title={part.title}>{part.parts.map(drawn)}</BandSection>;
    }
    if ("bands" in part) {
        const bands = part.bands.map(drawn);
        return part.banded === false ? <Fragment key={"bands-" + at}>{bands}</Fragment> : <EngagementBands key={"bands-" + at}>{bands}</EngagementBands>;
    }
    if ("group" in part) {
        return <div key={part.key ?? "group-" + at} className={part.group} {...Object.fromEntries(Object.entries(part.data ?? {}).map(([name, value]) => ["data-" + name, value]))}>{part.parts.map(drawn)}</div>;
    }
    return <Fragment key={"shared-" + at}>{part.shared}</Fragment>;
}

/**
 * THE CARD'S BODY, DESCRIBED AS DATA (Research 20, the Figma way, step 5; owner, 2026-12-05): a card says what it holds, in order -- fields, its Notes, lines, groups,
 * boxes, sections in bands and the shared parts -- and this one body draws each by its one part (`FieldRow` or `BusinessField`, `OptionalNote`, `Line`), in the card's grid (`className`; none
 * where the parts stand straight in the card). The bands' tints are set on screen by their order (`orderBands`), their gaps by the rhythm table (tokens.ts `rhythm`), so
 * a card written this way follows every rule without a rule of its own. `data-part="card-body"` on the grid.
 */
export default function CardBody({ className, parts }: { className?: string; parts: readonly CardPart[] }) {
    if (className === undefined) {
        return <>{parts.map(drawn)}</>;
    }
    return (
        <div className={className} data-part="card-body">
            {parts.map(drawn)}
        </div>
    );
}
