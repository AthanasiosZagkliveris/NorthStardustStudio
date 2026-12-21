import type { AssetContract } from "../contract.ts";

/**
 * The card frame (CardFrame.tsx, card-frame.css; Design 2 s3, "The card frame"; owner, 2026-12-07 09:45 UTC+2: "Should not all the cards, automatically (as part
 * of the design/modular system) have specific (12px, etc) margins?"): the one box every card stands in. Data only; the layout walk's rows card-frame-owner,
 * card-frame-room, card-frame-x and card-frame-band measure every card of every layer against it; corner-leak-page, corner-leak-layer and corner-leak-places
 * read its round corners (owner, 2026-12-21: "Check for colour leaking").
 */
export const cardFrame: AssetContract = {
    name: "Card frame",
    kind: "card",
    summary: "The box every card stands in. It owns the card's room, 12px inside its edge on every side, where nothing the card shows stands; the band its title row lies on, from the frame's top edge and from side to side; and its x, last on the title line, 12px from the frame's top right corner. A band that meets its edge, at its top or its foot, is rounded as the frame is, inside its 1px edge, so no colour shows past its round corners. CardShell is this frame with the Business pages' box classes; an open Calendar entry is one too.",
    component: "src/components/controls/CardFrame.tsx",
    stylesheet: "src/styles/cards/card-frame.css",
    alsoStylesheets: ["src/styles/cards/title-band.css", "src/styles/cards/card-title-row.css"],
    parts: [
        "frame (its edge and ground, the kind's)",
        "title row on its band (CardHead, or CardTitleRow for a card with no fold, number or name cell), the frame's first child",
        "body (CardBody: fields, bands, lines, Notes)"
    ],
    states: ["rest", "open", "closed"],
    variants: [
        { id: "card-shell", context: ".business-foundation-card", note: "the Business, Brand, Strategy, Identity and Financial cards and section panels (CardShell)" },
        { id: "legal", context: ".legal-entity-card", note: "the Legal Entity's requirement, expense and founder cards (CardShell legal)" },
        { id: "activity", context: ".business-capability-activity", note: "an Activity's card on Infrastructure & Capability" },
        { id: "calendar-entry", context: ".org-calendar-task.org-calendar-task-open", note: "an open Calendar entry: its CardTitleRow on the frame's band in its colour" }
    ],
    tokens: ["--card-padding", "--card-frame-band", "--radius-lg", "--capability-color", "--line-primary", "--tint-step-title"],
    geometry: {
        /** The room inside the frame's edge on every side (--card-padding). */
        room: 12,
        /** The x's right edge from the frame's right edge, and its top from the frame's top. */
        xInset: 12,
        titleBandPercent: 24,
        tolerancePx: 1
    },
    accessibility: {
        contrast: [
            { ink: "the title's words against its band", ground: "card", min: 4.5 }
        ],
        focusRing: true,
        accessibleName: "the card's name (its title row); the x: Remove <what>"
    },
    anatomy: [
        { part: "title band", note: "from the frame's top edge, from side to side, holding the title row 12px inside it" },
        { part: "body", note: "the card's parts, 12px under the band", gapAbove: { px: 12, token: "--space-field" } },
        { part: "foot", note: "the frame's room under the last part", gapAbove: { px: 12, token: "--card-padding" } }
    ],
    uses: ["every card of every page (CardShell, the Activity card)", "an open Calendar entry"]
};
