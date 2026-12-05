import { Children, ReactNode } from "react";
import FieldLabel from "../../controls/FieldLabel.tsx";
import InfoNote, { type InfoPoint } from "../fields/InfoNote.tsx";
import FieldBand from "./FieldBand.tsx";

/**
 * A TITLED SECTION OF A DIALOG, under what stands above it: split from it by the shared double rule, its title a band on the primary fill, what it holds in a
 * band under it (`tiles`: small tiles, with the field gap above them). One drawing for the Segment Description's Profiles, the Competitors' Differentiation and
 * the Founders & Ownership's founder Profiles (owner, 2026-11-09). Its "i", where it has one, stands beside its title (the Strategic Period's Themes; owner,
 * 2026-11-10: "move the i from the Add Card, next to the THEMES").
 */
export default function DialogSectionBand({ title, tiles = false, fields = false, info, infoSize, children }: { title: string; tiles?: boolean; fields?: boolean; info?: InfoPoint[]; infoSize?: "standard" | "wide" | "double"; children: ReactNode }) {
    // (TITLES ONLY OVER WHAT THEY TITLE (owner, 2026-11-19 22:48 UTC+2: "Titles - only when they have been defined, or already exist."): a section with nothing in it
    // draws no title and no band.)
    if (Children.toArray(children).length === 0) {
        return null;
    }
    return (
        <div className="legal-entity-grid legal-entity-grid-pairs legal-entity-grid-organization legal-entity-audience business-segment-grid business-segment-grid-full">
            <div className="legal-entity-field">
                <div className="business-capability-card-rule legal-entity-org-rule business-capability-card-rule-double" role="separator" />
                <div className="business-segment-box">
                    <div className="legal-entity-org-section section-band">
                        <span className="business-foundation-label-info legal-entity-label-info">
                            <FieldLabel className="business-foundation-label" role="heading" aria-level={3}>{title}</FieldLabel>
                            {info && info.length > 0 && <InfoNote label={title} points={info} fullList size={infoSize} />}
                        </span>
                    </div>
                    {/* (`fields`: each part its own band, the tints alternating band by band (orderBands) -- the layout rules' one band pattern, section 8.) */}
                    {fields
                        ? Children.toArray(children).map((child, at) => <FieldBand  key={at}>{child}</FieldBand>)
                        : (
                            <FieldBand className={tiles ? "business-profiles-band" : undefined}>
                                {children}
                            </FieldBand>
                        )}
                </div>
            </div>
        </div>
    );
}
