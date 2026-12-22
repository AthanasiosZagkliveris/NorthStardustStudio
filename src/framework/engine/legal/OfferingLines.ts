/**
 * WHAT A DIGITAL PRODUCT'S AND A SERVICE'S ANSWERS SAY TO THE REVIEW (Questions 10, section 10; the plan "Physical product: Function questions", section "Digital product
 * and Service: the same check", owner's go 2026-12-22 12:25 UTC): children online, working with children, e-publications and the insurance each kind of work calls for.
 * The Review's lines (LegalSuggestions.ts) read this one answer.
 */
import type { Foundation } from "../businessDocuments/reading.ts";
import { effectiveOfferingAnswers, offeringContextOf } from "../answers/EffectiveAnswers.ts";
import { segmentIdentityOf } from "../SegmentContext.ts";

interface OrganisationOfferingFacts {
    /** A Digital product whose users are children, on an online service of your own: "child" where some are under 13, "minor" where all are 13 to 17. */
    childrenOnline: "child" | "minor" | null;
    /** A Service that teaches children a skill or gives them an experience. */
    childrenChecks: boolean;
    /** A Digital product to read: a book or guide, a newsletter or articles. */
    ePublications: boolean;
    /** A Service whose end is work made for them or advice: professional indemnity. */
    professional: boolean;
    /** A Service given at their home or site, or a skill or an experience: public liability. */
    publicLiability: boolean;
}

/** What the organisation's Digital products and Services call for. */
export function organisationOfferingFacts(f: Foundation): OrganisationOfferingFacts {
    const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
    const read = f.segments.flatMap(segment => segment.offerings.filter(offering => offering.category === "Digital product" || offering.category === "Service")
        .map(offering => ({ type: offering.category, answers: effectiveOfferingAnswers(offering, segment, identity), children: offeringContextOf(offering, segment, identity).children })));
    const digital = read.filter(entry => entry.type === "Digital product");
    const services = read.filter(entry => entry.type === "Service");
    const first = (answers: Record<string, readonly string[]>, id: string) => answers[id]?.[0] ?? "";
    // (Your own online service: software, used online, or downloaded from your own website; a marketplace's download runs on its service: the review's R5.)
    const ownService = (answers: Record<string, readonly string[]>) => first(answers, "o31") === "software" || (answers.o29 ?? []).includes("online")
        || (answers.o29s ?? []).includes("website");
    const online = digital.filter(entry => entry.children && ownService(entry.answers));
    const end = (answers: Record<string, readonly string[]>) => first(answers, "o34");
    return {
        childrenOnline: online.some(entry => entry.children !== "minor") ? "child" : online.length > 0 ? "minor" : null,
        childrenChecks: services.some(entry => entry.children && ["skill", "experience"].includes(end(entry.answers))),
        ePublications: digital.some(entry => first(entry.answers, "o31") === "read" && ["book", "newsletter"].includes(first(entry.answers, "o32"))),
        professional: services.some(entry => ["work", "advice"].includes(end(entry.answers))),
        publicLiability: services.some(entry => ["skill", "experience"].includes(end(entry.answers)) || (entry.answers.o29w ?? []).includes("theirs"))
    };
}
