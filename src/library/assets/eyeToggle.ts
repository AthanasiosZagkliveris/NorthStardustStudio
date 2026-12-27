import type { AssetContract } from "../contract.ts";
import { lookHeight } from "../componentTokens.ts";

/**
 * The eye (EyeButton.tsx; owner, 2026-12-27: "Let's create the eye symbol that is a common one"): the toggle that switches a card on or off for the whole plan,
 * an Offering's. A box of the "+" family, as the funnel is (FunnelButton): the 32px box in the card's tone, an outline at rest and filled under the pointer. Switched
 * off, the eye is struck through and the box stays filled, as a funnel that leaves something out. It stands at a tile's lower right, in the "+" box's place, and in
 * its card's head before the x. One toggle button: its name stays the same and `aria-pressed` says whether the card is counted (W3C ARIA Authoring Practices, Button).
 */
export const eyeToggle: AssetContract = {
    name: "Eye toggle",
    kind: "toggle button",
    summary: "A square toggle with a drawn eye that switches a card on or off for the whole plan. Open eye on an outline box while the card is counted; struck-through eye on a filled box while it is switched off.",
    component: "src/components/controls/EyeButton.tsx",
    stylesheet: "src/styles/controls/add-button.css",
    alsoStylesheets: ["src/styles/section-tiles/09-segment-frame-and-dialogs.css"],
    parts: ["button (the square, the \"+\" box's)", "svg: the eye's outline and its pupil", "switched off: a strike from top left to bottom right, with a gap in the box's fill on each side"],
    // (Switched off it is "closed": aria-pressed false, the box filled. Disabled while it is the last Offering counted.)
    states: ["rest", "hover", "focus", "open", "closed", "disabled"],
    variants: [
        { id: "tile", context: "tile", note: "32px, at the lower right of an Offering's card tile, 12px from the edges (.eye-box.section-tile-plus)" },
        { id: "card", context: "card head", note: "32px, at the right end of the name's column, before the x (.strategy-box-head > .eye-box)" }
    ],
    tokens: ["--plus-fill", "--plus-ground", "--size-box-button"],
    geometry: {
        size: lookHeight("BTN.001"),
        icon: 24,
        strokeWidth: 2,
        strikeGap: 6,
        insetTile: 12
    },
    accessibility: {
        contrast: [
            { ink: "the eye and the stroke (the darker tone) against the card or tile it stands on", ground: "card", min: 3 },
            { ink: "switched off: the struck eye (the ground colour) against the fill", ground: "fill", min: 3 }
        ],
        focusRing: true,
        accessibleName: "Include Offering <N>: <name> in the plan"
    },
    uses: [
        "an Offering's card tile in its Segment's Offerings dialog",
        "an Offering's card head, before its x"
    ]
};
