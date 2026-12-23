import { useNavigate } from "react-router-dom";
import TextLink from "../interview/fields/TextLink.tsx";
import { goToReviewPlace } from "../workbook/OrganizationReview";
import { type BusinessNeed, businessNeedsLine } from "../../framework/engine/BusinessUnlock.ts";

/**
 * A BUSINESS SYSTEM PAGE THAT WAITS FOR IDENTITY (the plan "Segment card & Business System unlock", U3): in place of its cards, what to answer first, each answer
 * a row of the Review's list (Workbook, OrganizationReview.tsx) with its "Go there" link to its Identity tile. Every way onto the page lands here -- the tile's page
 * lines, the Pages rail, the page arrows and keys, Search, the Calendar, the Workbook, internal links, Continue -- so none needs a rule of its own. The frozen
 * field's pattern at page size (FieldDependencies.ts): what the page holds is kept and shows again once the answers are given (U4).
 */
export default function BusinessWaiting({ organizationId, needs }: { organizationId: string; needs: readonly BusinessNeed[] }) {
    const navigate = useNavigate();
    return (
        <section className="business-waiting" aria-label="What this page waits for">
            <p className="business-waiting-line">{businessNeedsLine(needs)}</p>
            <ul className="review-list">
                {needs.map(need => (
                    <li className="review-item" key={need.label}>
                        <span className="review-item-text">{need.label}</span>
                        <TextLink className="review-go" onClick={() => goToReviewPlace(navigate, organizationId, need.place)}>
                            Go there
                        </TextLink>
                    </li>
                ))}
            </ul>
        </section>
    );
}
