import type { HTMLAttributes, ReactNode } from "react";

/**
 * THE FIELD BAND: one question, or one group of fields, a band from side to side of its card or dialog (Design 2 s8, the tint hierarchy's field band; s3, "Card
 * body", the rhythm table's band inset). The one part that draws a field row: its 12px in, its light line to the band above, its tint at the field step
 * (`--tint-step-field`), alternating band by band -- `orderBands` (cardEndGround.ts) sets the run on screen, `tint` is only where it starts. `note` is the
 * Notes band, the next step of the run. The layout check `field-band-owner` fails a band in a layer that this component did not draw (owner, 2026-12-05:
 * "define the parts from the existing tiles, dialogs and floating cards, each kind owned by one component").
 */
export default function FieldBand({ tint = false, note = false, bare = false, className, children, ...rest }: {
    tint?: boolean;
    note?: boolean;
    /** A band that keeps the look of its own grid cell (a founder's field, a Brand asset slot): its classes only, without the row band's. */
    bare?: boolean;
    className?: string;
    children?: ReactNode;
} & HTMLAttributes<HTMLDivElement>) {
    return (
        <div {...rest} className={(bare ? [className] : ["legal-entity-org-section", note && "business-note-band", tint && "legal-entity-org-band", className]).filter(Boolean).join(" ")} data-part="field-band">
            {children}
        </div>
    );
}
