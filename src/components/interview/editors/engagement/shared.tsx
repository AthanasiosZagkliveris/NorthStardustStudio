import { ReactNode } from "react";
import { BusinessEngagementValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { InfoPoint } from "../../fields/InfoNote.tsx";
import type { OpenPage } from "../../tiles/jumpTo.ts";
import type { SegmentIdentity } from "../../../../framework/engine/SegmentContext.ts";

export interface BusinessEngagementEditorProps {

    /** The Customer Channel section as a tile for each channel (each opening its table in a dialog), as the other pages are drawn. */
    asTiles?: boolean;

    /** What Identity says of who the Segments sell to (segmentIdentityOf): read where the answers create relationship types (autoRelationshipTypes). */
    identity?: SegmentIdentity;

    value: unknown;

    onChange: (value: BusinessEngagementValue) => void;

    disabled?: boolean;

    /** See AnswerRendererProps.showInstructions. */
    showInstructions?: boolean;

    /** See AnswerRendererProps.columnsDivider. */
    columnsDivider?: ReactNode;

    /**
     * Page 1's answer: the Segments, Profiles and Offerings this
     * whole page is answered against.
     *
     * Everything drawn from it is a REFERENCE. Nothing here is
     * copied into this page's own value, which holds ids only -- so
     * renaming a Profile on Page 1 renames it here, and the two
     * pages cannot disagree about what exists.
     */
    foundation?: unknown;

    /**
     * Opens Page 1, for the reference links: "The user must be able
     * to access the relevant source information through links."
     */
    onOpenFoundation?: OpenPage;

    /**
     * 3. Infrastructure & Capability's answer: the Resource cards a
     * channel's resources are (ChannelResources.ts), read by id.
     */
    capability?: unknown;

    /** Writes 3. Infrastructure & Capability (a channel's resource made, renamed or taken away). */
    onChangeCapability?: (value: unknown) => void;

    /** Opens 3. Infrastructure & Capability, at a resource's card. */
    onOpenCapability?: OpenPage;

    /** Opens Financials, at the Funding dialog: what it would take, read from a Sales Forecast's Assumptions (Questions 18, section 3, C11). */
    onOpenFinancialFoundation?: OpenPage;

    /** The organisation's currency, for what a channel's resources cost. */
    currency?: string;

    /** The Global Settings: the Opening Date the activity cards the channels make start on (withChannelActivities). */
    globalSettings?: unknown;

    /** The first day of the plan (an ISO date, "" until given): what the marketing activity cards the channels make start with (withChannelActivities). */
    planStartDay?: string;

}

/**
 * The Business System's Customer Engagement section (see
 * AnswerType.BusinessEngagement).
 *
 * Two sections, in the order the specifications set: how the
 * organization reaches and serves its customers, and what kind of
 * relationship it keeps with each of them. The second picks the
 * channels the first defines, which is why they are one page and
 * one editor rather than two.
 *
 * THE CUSTOMER SEGMENT OWNS BOTH, exactly as it owns all four of
 * Page 1's subsections. A channel card's reference header shows
 * "the selected Customer Segment", its Profiles and its Offerings;
 * a relationship is held with a Profile, whose Offerings and
 * Channels are that Segment's. So this page is one card per
 * Segment, drawn in that Segment's own colour -- the same card, on
 * the next page, continuing the same work.
 */
/** What the Sales Forecast block is for, and where its result goes: its title's "i". */
export const DEMAND_BLOCK_HELP: InfoPoint[] = [
    "Where this Offering\u2019s customers come from, and so how many sales to expect. One source with a figure is enough. Add more, or calculate them, as the business develops.",
    "The Expected Sales are used for Capacity & Delivery on Infrastructure & Capability and for this Offering\u2019s revenue on Financials.",
    // (Owner, 2026-11-16 20:22: "What if there is overlap?")
    "Count each new customer once, under the source that brought the sale. Repeat and recommended customers are worked out from the others, so they are never counted twice.",
    // (Questions 18 s3, U1: shown in whole units, rounded up; the money counts the exact figure.)
    "Expected Sales show in whole units, rounded up. The revenue, the yearly totals and the funding need count the exact figure."
];
