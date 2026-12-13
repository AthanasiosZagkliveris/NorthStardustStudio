import InfoNote, { InfoPoint } from "../fields/InfoNote.tsx";

/**
 * A card's title row (3. Infrastructure & Capability): the column title in its card, the one label the card has, and its "i", which opens the title's guidance
 * as every "i" opens its note (docs/08-design/02-layout-rules.md, "A title's help is an "i""; owner, 2026-12-03: "Next to titles folded arrows should exist only if they
 * provide a list like the segment. Existed arrows that provide information should change to i"). One "i": what the column is, then its guidance, one bullet each.
 */
export default function CardTitleHelp({

    number,

    title,

    lines,

    note,

    enabled

}: {

    number: number;
    title: string;
    /** The guidance, one bullet each. */
    lines: readonly string[];
    /** What the column is, ahead of the guidance. */
    note?: InfoPoint[];
    /** False hides the "i" (focus mode). */
    enabled: boolean;

}) {

    const points: InfoPoint[] = [...(note ?? []), ...lines];

    return (
        <div className="card-title-block">

            <div className="card-title-row">

                <h3 className="answer-column-label">
                    <span className="answer-column-label-number">
                        {number + "."}
                    </span>
                    <span className="answer-column-label-text">{title}</span>
                </h3>

                {enabled && points.length > 0 && <InfoNote label={title} points={points} fullList />}

            </div>

        </div>
    );

}
