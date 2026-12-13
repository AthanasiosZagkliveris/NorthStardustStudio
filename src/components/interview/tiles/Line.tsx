/**
 * THE LINE: the single divider between two field groups, or the double line before a Section band (Design 2 s8, "Divider lines"; s3, "Card body": 12px either side,
 * the rhythm table's divider and double-line). The one part that draws a line between parts of a card or dialog (owner, 2026-12-05: "each kind owned by one
 * component"); a band's own edge is its band's. The layout check `line-owner` fails a line in a layer that this component did not draw.
 */
export default function Line({ double = false, className }: { double?: boolean; className?: string }) {
    return <div className={["business-capability-card-rule", className, double && "business-capability-card-rule-double"].filter(Boolean).join(" ")} role="separator" data-part={double ? "double-line" : "line"} />;
}
