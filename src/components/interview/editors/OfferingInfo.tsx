import InfoNote from "../fields/InfoNote.tsx";
import { SECTIONS, relativeInformationFor } from "./BusinessEngagementModel.ts";
import type { BusinessOfferingValue } from "../../../framework/engine/businessFoundation/foundationPage.ts";

/**
 * WHAT AN OFFERING IS, behind the "i" beside its name (owner, 2026-12-15: "All the offering floated cards, in the delivery, cost and revenue, should have an i
 * next to their names to describe that product"): what Foundation & Engagement records of it -- Content & Scope, Purchase & Delivery, Support & Communication
 * --, each under its heading, as the Journey table's Offering carries it (relativeInformationFor). An Offering with nothing recorded has no "i".
 */
export function OfferingInfo({ offering, name }: { offering: Pick<BusinessOfferingValue, "description"> | undefined; name: string }) {

    const facts = relativeInformationFor(SECTIONS.channels.offeringInformation, offering?.description ?? {});

    if (facts.length === 0) {
        return null;
    }

    return (
        <InfoNote
            label={name}
            points={facts.map(section => ({ title: section.label, text: section.text }))}
            fullList
            asReference
        />
    );

}
