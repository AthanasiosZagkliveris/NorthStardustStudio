import { Fragment, type ReactNode } from "react";

import RatingScaleEnds from "./RatingScaleEnds";
import RatingScale, { type Rating } from "./RatingScale";
import TickField from "./TickField";

/**
 * THE RATING GROUP: several things rated on one scale, one RatingScale per row, each row's words on its left and its five rounds on its right, all rows' rounds
 * in one column. The end words are said ONCE, as the column's header over the first row, not repeated on every row (layout rules, "Noise"). A row left unrated
 * is unanswered.
 *
 * `selectable`: each row starts with a tick (the shared TickField), and its rounds show only once it is ticked (where they are reviewed, then how they are
 * rated); unticking a row clears its rating. `below`: what a row carries under it, across the group (the loyalty ticks under Support & Follow Up). `fixed`: a row
 * with no tick of its own, its rounds always shown, in a selectable group too (a row written under Other, whose words are a text cell). `tone`: a band across the
 * row, light (1) to dark (4): how many Profiles chose it (the Competitor's K8). `foot`: what closes the group, across both columns (the Competitor's K6 Other: its
 * tick, then its numbered list in the words' column, each named line's rounds beside it in the rounds' column).
 */
export default function RatingScaleGroup({ label, name, rows, values, onChange, lowLabel, highLabel, selectable = false, selected = [], onSelect, disabled, className, foot, note }: {
    /** What the group rates, for a screen reader. */
    label: string;
    /** The group's name: each row's rounds are named from it and the row's id. */
    name: string;
    /** The rows, in order: what is rated (its words, and its words for a screen reader where the shown words are not plain text), and what stands under it. */
    rows: readonly { id: string; label: ReactNode; name?: string; below?: ReactNode; fixed?: boolean; tone?: 0 | 1 | 2 | 3 | 4 }[];
    /** Each row's rating, by id; a row missing here is unrated. */
    values: Readonly<Partial<Record<string, Rating>>>;
    onChange: (id: string, next: Rating | undefined) => void;
    lowLabel: string;
    highLabel: string;
    /** Each row starts with a tick; its rating shows once ticked. */
    selectable?: boolean;
    /** The ticked rows' ids (with `selectable`). */
    selected?: readonly string[];
    /** A row ticked or unticked (with `selectable`). Unticking also clears the row's rating through `onChange`. */
    onSelect?: (id: string, on: boolean) => void;
    disabled?: boolean;
    /** Where it stands. */
    className?: string;
    /** What closes the group, under its rows, across its columns. */
    foot?: ReactNode;
    /** A note on the numbers' row, in the words' column: a limit ("3 max"; owner, 2026-12-09, item 25: "Place the max above the list, at the same row with
     *  the numbers of the rating bullets"). */
    note?: ReactNode;
}) {
    return (
        <div className={"rating-scale-group" + (className ? " " + className : "")} role="group" aria-label={label}>
            {note && <span className="rating-scale-group-note">{note}</span>}
            <RatingScaleEnds low={lowLabel} high={highLabel} />
            {rows.map(row => {
                const words = row.name ?? (typeof row.label === "string" ? row.label : row.id);
                const on = !selectable || row.fixed || selected.includes(row.id);
                return (
                    <Fragment key={row.id}>
                        {selectable && !row.fixed
                            ? (
                                <TickField
                                    className={"rating-scale-group-label" + (row.tone ? " rating-scale-group-tone-" + row.tone : "")}
                                    checked={on}
                                    disabled={disabled}
                                    onChange={event => {
                                        const ticked = event.currentTarget.checked;
                                        // The rating is cleared first, then the tick: a place that writes both from one snapshot keeps the untick, the last write.
                                        if (!ticked && values[row.id] !== undefined) {
                                            onChange(row.id, undefined);
                                        }
                                        onSelect?.(row.id, ticked);
                                    }}
                                >
                                    {row.label}
                                </TickField>
                            )
                            : <span className={"rating-scale-group-label" + (row.tone ? " rating-scale-group-tone-" + row.tone : "")}>{row.label}</span>}
                        {on
                            ? (
                                <RatingScale
                                    className={row.tone ? "rating-scale-group-tone-" + row.tone : undefined}
                                    label={words}
                                    name={name + "-" + row.id}
                                    value={values[row.id]}
                                    onChange={next => onChange(row.id, next)}
                                    disabled={disabled}
                                />
                            )
                            // An unticked row keeps its place in the column, with no rounds.
                            : <span className="rating-scale-group-unrated" aria-hidden="true" />}
                        {row.below && <div className="rating-scale-group-below">{row.below}</div>}
                    </Fragment>
                );
            })}
            {foot && <div className="rating-scale-group-foot">{foot}</div>}
        </div>
    );
}
