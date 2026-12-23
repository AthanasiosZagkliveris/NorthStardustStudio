/*
    THE SEGMENT DESCRIPTION'S TWO COLUMNS (O1, the plan "Segment card & Business System unlock", owner's go 2026-12-23 16:44 UTC+2; Questions 12, the layout of the
    card): the boxes are cut into two runs IN THEIR ORDER, where the cut leaves the two columns nearest in height, the first run in the left column. Any other
    share of the boxes stacks the left column over the right one where the card stands in one column, so Market Size came before Purchasing.
*/

export interface ColumnPart {
    id: string;
    /** The box's length, in questions (1 when not known). */
    weight?: number;
    /** A box that stays in the first run with the first box (the Segment's End user part). */
    withFirst?: boolean;
}

/** The ids of the boxes in the left column: always a first run of the boxes, never a pick from among them. */
export function leftColumnIds(parts: readonly ColumnPart[]): Set<string> {
    const half = Math.ceil(parts.length / 2);
    const weights = parts.map(part => part.weight ?? 1);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    let left = new Set(parts.slice(0, Math.min(half, parts.length)).map(part => part.id));
    let best = Infinity;
    for (let cut = 1; cut < parts.length; cut++) {
        if (parts.slice(cut).some(part => part.withFirst)) {
            continue;
        }
        const height = weights.slice(0, cut).reduce((sum, weight) => sum + weight, 0);
        const gap = Math.abs(total - 2 * height);
        if (gap < best) {
            best = gap;
            left = new Set(parts.slice(0, cut).map(part => part.id));
        }
    }
    return left;
}
