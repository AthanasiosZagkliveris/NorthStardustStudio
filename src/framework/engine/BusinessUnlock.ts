/*
    WHAT THE BUSINESS SYSTEM WAITS FOR (the plan "Segment card & Business System unlock", U1; owner's rules 2026-12-23 15:51 UTC+2: "segment is part of the
    positioning", "business system requires the minimum, information / data from the identity system to be unlocked"; his pick 15:58 UTC+2: "A- for foundation
    and Engagement / B - for the rest").

    List A opens page 1, Foundation & Engagement (sections 1 and 2): the Organisation's Country and first Activity, and the Positioning answers the Segment is
    tailored from. List B opens pages 2 and 3, Infrastructure & Capability and Financials (sections 3 to 5): list A, then the Legal Form and a named founder.
    Each missing answer is said in Identity's words, in Identity's order, with the place that opens it (the tile, as the Review's items do: OpenItems.ts).
    Nothing saved is touched: the pages wait, and show again as they were once the answer is given (U4).
*/

import { type LegalEntityValue } from "./answers/AnswerLegal.ts";
import { fieldKey } from "./fields/FieldKeys.ts";
import { withOnlyUserStage } from "./RelationshipFit.ts";
import { RELATION_IDS_B2B, RELATION_IDS_B2C } from "./PositioningIds.ts";

/** The Identity System and its Definition, where the Organisation, Positioning and Founders & Ownership tiles stand. */
const IDENTITY = 1;
const DEFINITION = 1;

/** The Business System's sections that list A opens (page 1, Foundation & Engagement); the others wait for list B. */
const BUSINESS_PAGE_ONE_SECTIONS: readonly number[] = [1, 2];

export interface BusinessNeed {
    /** The Identity answer, in its own words: "Country", "Buyer's category". */
    label: string;
    /** Where it is answered: the tile's key, or the tile's anchor (Founders & Ownership). */
    place: { systemNumber: number; sectionNumber: number; key?: string; anchors?: string[] };
}

const SCALES = ["solo", "smb", "mid", "enterprise"];
const STAGES = ["young", "adult", "senior"];

function blank(value: unknown): boolean {
    return typeof value !== "string" || value.trim().length === 0;
}

const atOrganisation = { systemNumber: IDENTITY, sectionNumber: DEFINITION, key: fieldKey({ systemNumber: IDENTITY, sectionNumber: DEFINITION, path: ["description"] }) };
const atPositioning = { systemNumber: IDENTITY, sectionNumber: DEFINITION, key: fieldKey({ systemNumber: IDENTITY, sectionNumber: DEFINITION, path: ["positioning"] }) };
const atFounders = { systemNumber: IDENTITY, sectionNumber: DEFINITION, anchors: ["legal-section-1"] };

/** List A: what page 1 waits for, in Identity's order. */
export function pageOneNeeds(entity: LegalEntityValue | undefined): BusinessNeed[] {

    const organisation = entity?.organisation;
    const needs: BusinessNeed[] = [];
    const need = (label: string, place: BusinessNeed["place"]) => needs.push({ label, place });

    if (!organisation || blank(organisation.country)) {
        need("Country", atOrganisation);
    }
    const first = organisation?.activities?.[0];
    if (!first || (blank(first.code) && blank(first.name))) {
        need("Activities", atOrganisation);
    }

    const models = organisation?.customerType ?? [];
    if (models.length === 0) {
        need("Seller & Buyer Relationship", atPositioning);
        return needs;
    }

    const audience = organisation?.audience ?? [];
    if (models.includes("b2c") && !audience.some(id => STAGES.includes(id))) {
        need("Buyer's Life-Stage", atPositioning);
    }
    if (models.includes("b2b") && !audience.some(id => SCALES.includes(id))) {
        need("Audience Specialisation & Scale", atPositioning);
    }

    const categories = organisation?.buyerCategory ?? [];
    if (models.some(model => !categories.some(id => id.startsWith(model + ":")))) {
        need("Buyer's category", atPositioning);
    }

    // (A Proxy or Dual-Intent buyer: who the end user is to them, and, for a consumer buyer, the end user's life stage, set for the founder where only one fits.)
    const ends = models.filter(model => categories.includes(model + ":proxy") || categories.includes(model + ":dual"));
    const endUser = withOnlyUserStage({ customerType: [...models], audience: [...audience], endUser: [...(organisation?.endUser ?? [])], buyerCategory: [...categories] }).endUser;
    const relations = (model: string) => (model === "b2c" ? RELATION_IDS_B2C : RELATION_IDS_B2B) as readonly string[];
    if (ends.some(model => !endUser.some(id => relations(model).includes(id)))) {
        need("Buyer & End User relationship", atPositioning);
    }
    if (ends.includes("b2c") && !endUser.some(id => id.startsWith("age:"))) {
        need("End User's Life-Stage", atPositioning);
    }

    return needs;

}

/** List B: what pages 2 and 3 wait for (list A, then the Legal Form and a named founder). */
export function laterPageNeeds(entity: LegalEntityValue | undefined): BusinessNeed[] {
    const needs = pageOneNeeds(entity);
    const organisation = entity?.organisation;
    if (!organisation || (blank(organisation.legalForm) && blank(organisation.legalFormOther))) {
        needs.push({ label: "Legal Form", place: atOrganisation });
    }
    if (!(entity?.founders ?? []).some(founder => !blank(founder.name))) {
        needs.push({ label: "Founders & Ownership", place: atFounders });
    }
    return needs;
}

/** What one Business System section waits for: list A on page 1, list B on the others. */
export function businessSectionNeeds(entity: LegalEntityValue | undefined, sectionNumber: number): BusinessNeed[] {
    return BUSINESS_PAGE_ONE_SECTIONS.includes(sectionNumber) ? pageOneNeeds(entity) : laterPageNeeds(entity);
}

/** The words of the waiting line: "Answer Country and Buyer's category in Identity first." */
export function businessNeedsLine(needs: readonly BusinessNeed[]): string {
    const labels = needs.map(need => need.label);
    const said = labels.length <= 1 ? labels.join("") : labels.slice(0, -1).join(", ") + " and " + labels[labels.length - 1];
    return "Answer " + said + " in Identity first.";
}
