/**
 * PRODUCT SAFETY FROM EACH OFFERING'S KIND (Questions 10, section 9; the plan "Physical product: Function questions", owner's go 2026-12-22 12:25 UTC, its review R4):
 * once every Physical product names its Which?, the Offerings' kinds and roles lead and the activity codes' stand aside; until then the codes' kinds stand, with the
 * Offerings' added. The Review's lines (LegalSuggestions.ts) and the key dates (KeyDates.ts) read this one answer.
 */
import type { Foundation } from "../businessDocuments/reading.ts";
import { effectiveOfferingAnswers } from "../answers/EffectiveAnswers.ts";
import { segmentIdentityOf } from "../SegmentContext.ts";
import { physicalSafetyKinds } from "../choices/OfferingQuestions.ts";
import { SAFETY_KINDS, namedSafetyKinds, type SafetyKind, type SafetyLine } from "./ProductSafety.ts";

interface OrganisationSafety {
    /** The kinds whose rules apply, in the order of the ten kinds where the Offerings lead. */
    kinds: SafetyKind[];
    /** Whether the organisation makes (the maker's duties) and trades (the seller's and importer's). */
    making: boolean;
    trade: boolean;
    /** A code leaves it open and no Offering has named its kind yet. */
    open: boolean;
    /** Jewellery of silver, gold or platinum: the hallmark line. */
    precious: boolean;
    /** A kind where a fault can hurt someone: the product liability line. */
    liability: boolean;
    /** Clothing or shoes made for children, and printed books: the zero rate line. */
    childrensClothing: boolean;
    books: boolean;
    /** The lines of the groups the Offerings' What is it? names (blind cords, bicycles, cribs...), once each. */
    lines: SafetyLine[];
}

/** What the organisation's codes and Physical products say about product safety. */
export function organisationSafety(f: Foundation): OrganisationSafety {
    const country = f.legalEntity.organisation.country;
    const codes = namedSafetyKinds(country, f.legalEntity.organisation.activities.map(activity => activity.code));
    const identity = segmentIdentityOf(f.legalEntity.organisation, f.stage);
    const products = f.segments.flatMap(segment => segment.offerings.filter(offering => offering.category === "Physical product")
        .map(offering => effectiveOfferingAnswers(offering, segment, identity)));
    const read = products.map(answers => ({ answers, ...physicalSafetyKinds(country, answers) }));
    const lead = read.length > 0 && read.every(entry => entry.named);
    const offered = SAFETY_KINDS.filter(kind => read.some(entry => entry.kinds.includes(kind)));
    const role = (id: string) => read.some(entry => (entry.answers.o26?.[0] ?? "") === id);
    const which = (key: string) => read.some(entry => (entry.answers.o31?.[0] ?? "") + ":" + (entry.answers.o32?.[0] ?? "") === key);
    return {
        kinds: lead ? offered : [...new Set([...codes.kinds, ...offered])],
        making: lead && offered.length > 0 ? role("make") || !role("resell") : codes.making,
        trade: lead && offered.length > 0 ? role("resell") : codes.trade,
        open: !lead && codes.open,
        precious: read.some(entry => entry.precious),
        liability: read.some(entry => entry.liability),
        childrensClothing: read.some(entry => (entry.answers.o31?.[0] ?? "") === "clothing" && ["clothes", "shoes", "hats"].includes(entry.answers.o32?.[0] ?? "") && entry.answers.o36?.[0] === "yes"),
        books: which("art:books"),
        lines: [...new Set(read.flatMap(entry => entry.lines))]
    };
}
