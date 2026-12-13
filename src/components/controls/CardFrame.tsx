import { HTMLAttributes, forwardRef } from "react";

/**
 * THE CARD FRAME (owner, 2026-12-07 09:45 UTC+2: "Should not all the cards, automatically (as part of the design/modular system) have specific (12px, etc)
 * margins?"; Design 2 s3, "The card frame"; library contract "Card frame", src/library/assets/cardFrame.ts): the one box every card stands in. It owns the card's
 * room (12px, --card-padding, inside its edge on every side), the band its title row stands on (from side to side, from the frame's top edge) and the place
 * of its x (top right, on the title's line, 12px in), all in card-frame.css; the title row is a CardHead or a CardTitleRow (`data-part="card-title"`), the
 * card's first child. A place adds only its own class, its anchors and its hue. CardShell is this frame with the Business pages' box classes.
 */
const CardFrame = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { framed?: boolean }>(function CardFrame({ framed = true, className, children, ...rest }, ref) {
    // (`framed` false: the same element drawn as a row, not a card -- a closed Calendar entry --, so opening it keeps its focus.)
    // (The frame is its attribute, not a class: the box keeps its kind's classes alone, so the screen comparison still knows every element by its name.)
    return <div ref={ref} data-card-frame={framed ? "" : undefined} className={className} {...rest}>{children}</div>;
});

export default CardFrame;
