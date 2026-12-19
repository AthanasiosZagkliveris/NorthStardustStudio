import TextLink from "../fields/TextLink.tsx";
import { BusinessRemove } from "./BusinessCardFields.tsx";

/**
 * ONE LINE OF A CARD'S LINKS: the kind of card it opens as its first letter (R. Resource, A. Activity, P. Partner, S. Supplier, C. Channel), then the card's name
 * as the link. The one part for every card's Links: a cost card's, an activity's, a channel's (the channels plan, C2: "A. Customer communication").
 */
export default function CardLinkLine({ noun, name, onOpen, title, onRemove }: { noun: string; name: string; onOpen: () => void; title?: string; onRemove?: () => void }) {
    return (
        <p
            className="business-capability-activity-line business-capability-card-link"
            data-removable={onRemove ? "" : undefined}
            title={title ?? "Open " + noun + " “" + name + "”"}
        >
            <span className="business-capability-card-link-kind" aria-hidden="true">{noun.charAt(0).toUpperCase() + "."}</span>
            <TextLink type="button" className="business-capability-link" aria-label={"Open " + noun + " “" + name + "”"} onClick={onOpen}>
                {name}
            </TextLink>
            {/* (A link the founder made, such as "+ Link a channel", has its × at the end of the line: pressing it takes the link away.) */}
            {onRemove && <BusinessRemove cell what={"link to " + noun + " “" + name + "”"} onRemove={onRemove} />}
        </p>
    );
}
