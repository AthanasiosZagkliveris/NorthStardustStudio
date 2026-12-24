/**
 * THE STORAGE MIGRATIONS: how a saved interview of an earlier version of the app is brought to the current shape when it is loaded
 * (pages moved between Systems, sections inserted or retired, old answer shapes). Split out of StorageService.ts (2026-11-11, the
 * folder report's item 6); StorageService.loadInterview calls them.
 */
import { InterviewSession } from "../framework/interview";
import type { SectionResponse } from "../framework/interview";
import { OrganizationService } from "./OrganizationService";
import {
    OperationalLogRowValue,
    ProcessRecordValue,
    ProcessSopValue,
    ProcessStepValue,
    RolesResponsibilitiesAnswerValue,
    createBlankProcess,
    createBlankProcessSop,
    createOperationalLogRowKey,
    createProcessKey,
    createProcessSopKey,
    createProcessStepKey,
    seedProcessSnapshots,
    sortOperationalLogRows
} from "../framework/engine/answers/AnswerUtils.ts";
import { type SegmentAnswers, withoutCopiedStarts } from "../framework/engine/choices/SegmentQuestions.ts";
import { bothPeopleAndBusinesses } from "../framework/engine/businessFoundation/foundationPage.ts";
import { asLegalEntityValue } from "../framework/engine/answers/AnswerLegal.ts";
import { GOAL_PHRASES } from "../framework/engine/choices/ProfileQuestions.ts";

/**
 * The Identity System's System number (see data/systems.ts) --
 * the second System whose Section structure changed shape, when
 * its ten single-answer Sections were rebuilt into three
 * column-layout pages (Definition / Expression / Ethics), each
 * holding four Free Text columns.
 *
 * It has since changed again: the Expression (Ambassador) page
 * moved to the Brand System, leaving Definition and Ethics. See
 * handOverAmbassadorPageToBrandSystem, which picks up where the
 * first migration leaves off.
 */
export const IDENTITY_SYSTEM_NUMBER = 1;

/**
 * The Brand System's System number (see data/systems.ts) -- the
 * third System whose Section structure changed shape, when its
 * eight Sections were rebuilt into three pages (Brand Foundation
 * / Style / Inventory).
 */
export const BRAND_SYSTEM_NUMBER = 2;

/**
 * The Strategy System's System number (see data/systems.ts) --
 * the fourth System whose Section structure changed shape, when
 * its nine flat Sections were rebuilt into three pages
 * (Foundation / The Strategic Period / The Strategic Roadmap).
 *
 * 4 since the Business System moved ahead of it in the
 * Framework's order; see swapBusinessAndStrategySequence.
 */
export const STRATEGY_SYSTEM_NUMBER = 4;

/**
 * The Business System's System number (see data/systems.ts).
 *
 * The Business System is answered BEFORE the Strategy System:
 * strategy is a set of choices about a business the founder has
 * already described, so the description comes first.
 */
export const BUSINESS_SYSTEM_NUMBER = 3;

/**
 * The column ids of the Ambassador page, as
 * AnswerParser.slug derives them from the four column titles
 * in the Answer Definition ("Aesthetics", "Body
 * Language", "Communication & Voice", "Imprint").
 *
 * Used to RECOGNISE that page's saved value, which is what
 * tells an Identity session saved before the move apart from
 * one saved after it.
 */
const AMBASSADOR_COLUMN_IDS = [
        "aesthetics",
        "attitude-body-language",
        "communication-voice",
        "imprint"
    ];

/**
 * The Ethics page's own column ids, by the same derivation.
 *
 * Needed for the same reason: Section 3 is no longer evidence of
 * anything on its own. It held Ethics before the move and holds
 * the Legal Entity page after it, so only the SHAPE of what is
 * stored there can tell a session that needs moving from one
 * that has already moved.
 */
export const ETHICS_COLUMN_IDS = [
        "philosophy",
        "values",
        "principles",
        "manifesto"
    ];

/** Whether a stored response carries any of these column ids. */
function responseHasColumns(
        response: SectionResponse | undefined,
        columnIds: string[]
    ): boolean {

        return !!response &&
            response.value !== null &&
            typeof response.value === "object" &&
            Object.keys(response.value as object).some(key => columnIds.includes(key));

    }

/**
 * Moves the Ambassador page's saved answers from the Identity
 * System to the Brand System.
 *
 * The page used to live in the Identity System as its Section 2,
 * with the Brand System showing the same answers through a Shared
 * Answer. It is now the Brand System's OWN Section 1, and the
 * Identity System has two pages rather than three -- Ethics
 * moving up from Section 3 to Section 2.
 *
 * That renumbering is why doing nothing is not an option. A
 * session saved before the change holds the Ambassador answers at
 * Section 2, which is now where Ethics renders: left alone, the
 * Ethics page would open showing what the user wrote about their
 * Ambassador, under the Philosophy/Values/Principles/Manifesto
 * headings. Losing the answers would be bad; showing them as
 * something else is worse.
 *
 * Both Systems are rewritten together, and the write is eager
 * rather than left to the caller, because the two halves cannot
 * be staged. The Identity session is the only place the
 * Ambassador answers exist; the moment it is saved in its new
 * two-page shape they are gone, and the Brand System would have
 * nothing left to inherit. So whichever of the two Systems is
 * opened first does the whole hand-off at once.
 *
 * Detection is structural: a response for Section 3, or a
 * Section-2 response carrying the Ambassador page's own column
 * ids. Once moved the data matches neither test, so a later call
 * is a safe no-op (idempotent), and a session saved after the
 * change is left untouched.
 */
/**
 * The Business System became System 3 and the Strategy System
 * System 4, so that a founder describes the business before
 * choosing a strategy for it.
 *
 * Saved answers are keyed by System number inside the
 * Organization document (see OrganizationService.saveSystemState),
 * so the two Systems' stored state has to trade places along
 * with the numbering. Left alone, a Strategy System filled in
 * before the change would open as the Business System, and the
 * Business System's answers as Strategy -- the same "showing the
 * answers as something else" failure the hand-off above exists
 * to prevent.
 *
 * Detection is a stored flag rather than the structural match
 * used above, because there is nothing structural to match on:
 * both Systems store an ordinary list of Section responses, and
 * a Business answer at Section 1 looks exactly like a Strategy
 * answer at Section 1. The flag makes the swap run once and be a
 * no-op ever after, which matters twice over here -- running it
 * a second time would put everything back.
 */
export function swapBusinessAndStrategySequence(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.businessStrategySequenceSwapped) {
            return;
        }

        const business = String(BUSINESS_SYSTEM_NUMBER);
        const strategy = String(STRATEGY_SYSTEM_NUMBER);

        const storedAtBusiness = document.systems[business];
        const storedAtStrategy = document.systems[strategy];

        // The state carries its own systemNumber (see
        // InterviewSession.toJSON), which has to move with it --
        // otherwise the session would be rebuilt against the
        // Framework it just came from.
        const renumber = (state: unknown, systemNumber: number): unknown => {

            if (!state || typeof state !== "object" || Array.isArray(state)) {
                return state;
            }

            return { ...state as Record<string, unknown>, systemNumber };

        };

        if (storedAtBusiness === undefined) {
            delete document.systems[strategy];
        } else {
            document.systems[strategy] = renumber(
                storedAtBusiness,
                STRATEGY_SYSTEM_NUMBER
            );
        }

        if (storedAtStrategy === undefined) {
            delete document.systems[business];
        } else {
            document.systems[business] = renumber(
                storedAtStrategy,
                BUSINESS_SYSTEM_NUMBER
            );
        }

        document.businessStrategySequenceSwapped = true;

        OrganizationService.saveDocument(document);

    }

/**
 * Foundation became the Business System's Section 1, and its
 * nine original Sections moved to 2-10 to make room (see
 * 03_BusinessSystemAnswer.md). Those nine are temporary: they
 * are replaced as the five-page structure is built, and the
 * System ends at Foundation / Customers Engagement /
 * Infrastructure & Capability / Financial Foundation /
 * Financial Sustainability.
 *
 * Saved answers are keyed by Section number, so they shift with
 * the pages: an answer written under Section 1 (Business Plan)
 * belongs to Section 2 now that Section 1 is Foundation. Left
 * alone, every one of the nine pages would open showing the
 * previous page's answers.
 *
 * `currentSectionIndex` moves too -- it is a position in the
 * Sections array, and the array grew at the front, so a user
 * last seen on the first page should still be on that same
 * page rather than on Foundation.
 *
 * A flag, and it matters more here than anywhere else: shifting
 * twice would move every answer two pages from its own.
 */
export function makeRoomForBusinessFoundationPage(organizationId: string): void {
        insertBusinessSection(
            organizationId, "businessFoundationPageInserted", 1
        );
    }

/**
 * Makes room in the Business System for a new Section at
 * `insertedAt`, moving every Section at or past it along by one.
 *
 * One method for all of them because every insertion is the
 * same insertion: the five-page structure arrives a page at a
 * time, each page takes a number the temporary Sections were
 * using, and those Sections move up. Written three times it
 * would be three chances for one of them to drift.
 *
 * `flag` is the Organization's own record that this particular
 * insertion has been applied, and it is what makes the whole
 * thing safe: shifting twice would move every answer two pages
 * from its own. It is written even when the Organization has no
 * Business System answers yet, so the shift cannot be applied
 * later to answers already written against the new numbering.
 *
 * `currentSectionIndex` moves with anything at or past the
 * insertion point, so a reader last seen on a page is still on
 * that page. It is an INDEX, so it is one less than the Section
 * number the same page carries.
 */
export function insertBusinessSection(
        organizationId: string,
        flag: "businessFoundationPageInserted"
            | "customerEngagementPageInserted"
            | "capabilityPageInserted"
            | "financialFoundationPageInserted"
            | "financialSustainabilityPageInserted",
        insertedAt: number
    ): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document[flag]) {
            return;
        }

        const stored = document.systems[String(BUSINESS_SYSTEM_NUMBER)];

        if (stored && typeof stored === "object" && !Array.isArray(stored)) {

            const state = stored as Record<string, unknown>;

            if (Array.isArray(state.responses)) {
                state.responses = state.responses.map(entry => {

                    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                        return entry;
                    }

                    const response = entry as Record<string, unknown>;

                    return typeof response.sectionNumber === "number" &&
                        response.sectionNumber >= insertedAt
                        ? { ...response, sectionNumber: response.sectionNumber + 1 }
                        : response;

                });
            }

            if (
                typeof state.currentSectionIndex === "number" &&
                state.currentSectionIndex >= insertedAt - 1
            ) {
                state.currentSectionIndex = state.currentSectionIndex + 1;
            }

        }

        document[flag] = true;

        OrganizationService.saveDocument(document);

    }

/**
 * Customer Engagement became the Business System's Section 2,
 * and the nine temporary Sections that followed Foundation moved
 * from 2-10 to 3-11 to make room (see
 * 03_BusinessSystemAnswer.md).
 *
 * The same shift the Foundation insertion above performs, and
 * for the same reason -- saved answers are keyed by Section
 * number, so an answer written under Section 2 (Business Plan)
 * belongs to Section 3 now that Section 2 is Customer
 * Engagement. Left alone, all nine pages would open showing the
 * previous page's answers.
 *
 * The ONE difference: this shift starts at 2 rather than at 1.
 * Foundation is Section 1 and stays there, so an answer already
 * written on it must not move -- the insertion is in the middle
 * of the sequence this time, not at the front of it.
 *
 * `currentSectionIndex` moves with anything at or past the
 * insertion point, so a user last seen on a page is still on
 * that same page. A user left on Foundation (index 0) stays on
 * Foundation.
 */
export function makeRoomForCustomerEngagementPage(organizationId: string): void {
        insertBusinessSection(
            organizationId, "customerEngagementPageInserted", 2
        );
    }

/**
 * Infrastructure & Capability became Section 3, moving the nine
 * temporary Sections from 3-11 to 4-12.
 */
export function makeRoomForCapabilityPage(organizationId: string): void {
        insertBusinessSection(organizationId, "capabilityPageInserted", 3);
    }

/**
 * Financial Foundation became Section 4, moving the nine
 * temporary Sections from 4-12 to 5-13.
 */
export function makeRoomForFinancialFoundationPage(organizationId: string): void {
        insertBusinessSection(organizationId, "financialFoundationPageInserted", 4);
    }

/**
 * Financial Sustainability became Section 5, moving them again,
 * from 5-13 to 6-14. Runs after the Financial Foundation shift,
 * reading the numbers that one has just given them.
 */
export function makeRoomForFinancialSustainabilityPage(organizationId: string): void {
        insertBusinessSection(organizationId, "financialSustainabilityPageInserted", 5);
    }

/** The first Section of the nine retired pages, after both shifts above. */
const FIRST_RETIRED_BUSINESS_SECTION = 6;

/**
 * The Business System's nine original pages were retired once
 * its five-page structure was complete (see
 * 03_BusinessSystemAnswer.md), leaving Sections 1-5.
 *
 * Their answers are keyed by Section number, and left where they
 * were they would reappear on any page later given the number 6
 * or above -- the "showing the answers as something else" failure
 * every migration here exists to prevent. So they are moved OUT of
 * the Business System's responses into the Organization's own
 * `retiredBusinessResponses`: set aside, not deleted.
 *
 * A reader last seen on one of those pages is put on the last
 * page that remains, since a position past the end cannot be
 * opened at all.
 *
 * A flag, like the insertions: run twice, it would set aside
 * whatever a future Section 6 had been given.
 */
export function retireLegacyBusinessPages(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.legacyBusinessPagesRetired) {
            return;
        }

        const stored = document.systems[String(BUSINESS_SYSTEM_NUMBER)];

        if (stored && typeof stored === "object" && !Array.isArray(stored)) {

            const state = stored as Record<string, unknown>;

            if (Array.isArray(state.responses)) {

                const isRetired = (entry: unknown) =>
                    !!entry && typeof entry === "object" && !Array.isArray(entry) &&
                    typeof (entry as Record<string, unknown>).sectionNumber === "number" &&
                    ((entry as Record<string, unknown>).sectionNumber as number) >=
                        FIRST_RETIRED_BUSINESS_SECTION;

                const retired = state.responses.filter(isRetired);

                state.responses = state.responses.filter(entry => !isRetired(entry));

                if (retired.length > 0) {
                    document.retiredBusinessResponses = retired;
                }

            }

            const lastIndex = FIRST_RETIRED_BUSINESS_SECTION - 2;

            if (typeof state.currentSectionIndex === "number" && state.currentSectionIndex > lastIndex) {
                state.currentSectionIndex = lastIndex;
            }

        }

        document.legacyBusinessPagesRetired = true;

        OrganizationService.saveDocument(document);

    }

/**
 * THE SEGMENT'S STARTS FOLLOW THEIR SOURCE AGAIN (B4; owner, 2026-11-17 08:38): before 2026-11-17 a choice wrote its starts -- Who decides to buy, How they
 * pay, the work situation -- into the saved answers, where they stopped following it. Each saved answer equal to the start its source gives now is taken out
 * of every Segment of the Business System's Foundation (Section 1), so it is a start again; an answer the founder changed is kept (withoutCopiedStarts). A flag: it runs once.
 */
export function followSegmentStarts(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.segmentStartsFollow) {
            return;
        }

        const stored = document.systems[String(BUSINESS_SYSTEM_NUMBER)];
        const state = stored && typeof stored === "object" && !Array.isArray(stored) ? stored as Record<string, unknown> : null;

        if (state && Array.isArray(state.responses)) {
            state.responses = state.responses.map(entry => {
                const response = entry && typeof entry === "object" && !Array.isArray(entry) ? entry as Record<string, unknown> : null;
                const value = response && response.sectionNumber === 1 && response.value && typeof response.value === "object" ? response.value as Record<string, unknown> : null;
                if (!value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return {
                    ...response,
                    value: {
                        ...value,
                        segments: value.segments.map(segment => {
                            const item = segment && typeof segment === "object" ? segment as Record<string, unknown> : null;
                            return item && item.questions && typeof item.questions === "object" && !Array.isArray(item.questions)
                                ? { ...item, questions: withoutCopiedStarts(item.questions as SegmentAnswers) }
                                : segment;
                        })
                    }
                };
            });
        }

        document.segmentStartsFollow = true;

        OrganizationService.saveDocument(document);

    }

type Loose = Record<string, unknown>;
const looseOf = (value: unknown): Loose | null => value && typeof value === "object" && !Array.isArray(value) ? value as Loose : null;
const idsOf = (value: unknown): string[] => Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];

/** How fast you reply, fastest first: the Segment keeps the fastest promise its Offerings made. */
const REPLY_ORDER = ["sameday", "oneday", "fewdays", "none"];
/** An Offering's help after the sale (O7) → where its customers reach you for help: a guide is a help centre, every other help an email at the least. */
const HELP_OF_O7: Readonly<Record<string, string>> = { guides: "faq", auto: "email", personal: "email", dedicated: "email" };
/** O7's help → the relationship type it made (kept on the Offering's relationship, so nothing the founder saw goes). */
const TYPE_OF_O7: Readonly<Record<string, string>> = { guides: "self-service", auto: "automated-service", personal: "personal-assistance", dedicated: "dedicated-support" };

/**
 * ONE SEGMENT'S SUPPORT MOVED FROM ITS OFFERINGS (owner, 2026-12-17: "the support channels reflect the whole segment and not only the offering"): the Offerings'
 * How fast do you reply? (O16) becomes the Segment's `reply`, the fastest; How do you keep in touch after the sale? (O23) its `keep`, every tick (Only when they get in
 * touch only where nothing else is ticked); the help after they buy (O7) its `help` (a guide a help centre, other help an email). O7, O16 and O23 leave the Offerings,
 * and each Offering's Support & Communication Notes join the end of its Purchase & Delivery Notes. A Segment that already answers one keeps its own answer.
 * Returns the Segment, and each Offering's O7 as the relationship types it made, for its relationship (supportMovedToSegments).
 */
export function supportMovedToSegment(segment: Loose): { segment: Loose; types: Record<string, string[]> } {
    const offerings = Array.isArray(segment.offerings) ? segment.offerings.map(looseOf).filter((entry): entry is Loose => entry !== null) : [];
    const questions: Loose = { ...(looseOf(segment.questions) ?? {}) };
    const answersOf = (offering: Loose) => looseOf(offering.questions) ?? {};
    const replies = offerings.flatMap(offering => idsOf(answersOf(offering).o16)).filter(id => REPLY_ORDER.includes(id));
    if (!("reply" in questions) && replies.length > 0) {
        questions.reply = [REPLY_ORDER.find(id => replies.includes(id))!];
    }
    const kept = [...new Set(offerings.flatMap(offering => idsOf(answersOf(offering).o23)))];
    if (!("keep" in questions) && kept.length > 0) {
        const ticks = kept.some(id => id !== "none") ? kept.filter(id => id !== "none") : ["none"];
        questions.keep = ticks;
        const written = offerings.flatMap(offering => idsOf(answersOf(offering)["o23-other"]));
        if (ticks.includes("other") && written.length > 0) {
            questions["keep-other"] = [...new Set(written)];
        }
    }
    const helped = offerings.flatMap(offering => idsOf(answersOf(offering).o7));
    const help = [...new Set(helped.map(id => id === "other" ? "other" : HELP_OF_O7[id]).filter((id): id is string => !!id))];
    if (!("help" in questions) && help.length > 0) {
        questions.help = help;
        const written = offerings.flatMap(offering => idsOf(answersOf(offering)["o7-other"]));
        if (help.includes("other") && written.length > 0) {
            questions["help-other"] = [...new Set(written)];
        }
    }
    const types: Record<string, string[]> = {};
    const moved = offerings.map(offering => {
        const answers = answersOf(offering);
        const id = typeof offering.id === "string" ? offering.id : "";
        const made = [...idsOf(answers.o7).map(entry => TYPE_OF_O7[entry]).filter((type): type is string => !!type), ...(idsOf(answers.o7).includes("other") ? idsOf(answers["o7-other"]).flatMap(text => text.split(/[,;\n]/)).map(name => name.trim()).filter(Boolean).map(name => "other:" + name) : [])];
        if (id && made.length > 0) {
            types[id] = made;
        }
        const rest = Object.fromEntries(Object.entries(answers).filter(([key]) => !["o7", "o7-other", "o16", "o23", "o23-other"].includes(key)));
        const description = looseOf(offering.description);
        const notes = description && typeof description.support === "string" ? description.support.trim() : "";
        const delivery = description && typeof description.delivery === "string" ? description.delivery.trim() : "";
        const described = description ? Object.fromEntries(Object.entries({ ...description, ...(notes ? { delivery: delivery ? delivery + "\n" + notes : notes } : {}) }).filter(([key]) => key !== "support")) : offering.description;
        return { ...offering, questions: rest, ...(description ? { description: described } : {}) };
    });
    return { segment: { ...segment, questions, offerings: moved }, types };
}

/** O17's ticks, by their labels as the card showed them before it retired (2026-12-17). */
const COMES_WITH: Readonly<Record<string, string>> = { guarantee: "Guarantee / warranty", repairs: "Repairs / maintenance", updates: "Updates", training: "Training", replacements: "Replacements / refills" };

/**
 * WHAT COMES WITH IT (O17) RETIRED (owner, 2026-12-17: "remove it"; Questions 4, section 16): each Offering's ticks, None left out, join the end of its Purchase &
 * Delivery Notes as one line, "Comes with: Guarantee / warranty; Training.", so nothing the founder chose is lost, and O17 leaves the Offering.
 */
export function comesWithMovedToNotes(segment: Loose): Loose {
    if (!Array.isArray(segment.offerings)) {
        return segment;
    }
    return {
        ...segment,
        offerings: segment.offerings.map(item => {
            const offering = looseOf(item);
            const answers = offering ? looseOf(offering.questions) : null;
            if (!offering || !answers || !("o17" in answers)) {
                return item;
            }
            const ticked = idsOf(answers.o17).map(id => COMES_WITH[id]).filter((label): label is string => !!label);
            const rest = Object.fromEntries(Object.entries(answers).filter(([key]) => key !== "o17"));
            const description = looseOf(offering.description) ?? {};
            const delivery = typeof description.delivery === "string" ? description.delivery.trim() : "";
            const line = ticked.length > 0 ? "Comes with: " + ticked.join("; ") + "." : "";
            return { ...offering, questions: rest, ...(line ? { description: { ...description, delivery: delivery ? delivery + "\n" + line : line } } : {}) };
        })
    };
}

/** Once per Organisation: every Segment's Offerings lose O17, its ticks kept in their Notes (comesWithMovedToNotes). */
export function moveComesWithToNotes(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.comesWithMovedToNotes) {
            return;
        }

        const stored = looseOf(document.systems[String(BUSINESS_SYSTEM_NUMBER)]);

        if (stored && Array.isArray(stored.responses)) {
            stored.responses = stored.responses.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 1 ? looseOf(response.value) : null;
                if (!response || !value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return { ...response, value: { ...value, segments: value.segments.map(item => {
                    const segment = looseOf(item);
                    return segment ? comesWithMovedToNotes(segment) : item;
                }) } };
            });
        }

        document.comesWithMovedToNotes = true;

        OrganizationService.saveDocument(document);

    }

/**
 * HOW YOU TAKE PAYMENTS MOVED TO THE OFFERING (owner's pick 2026-12-23 23:22 UTC+2, "Move it to the Offering"; Questions 16, O38): the Segment's ticks, the
 * retired Invoice read as Invoice or purchase order and Bank transfer, start each of its Offerings' O38 where the Offering has none, and leave the Segment.
 */
export function paymentsMovedToOfferings(segment: Loose): Loose {
    const answers = looseOf(segment.questions);
    if (!answers || !("pay" in answers)) {
        return segment;
    }
    const pay = [...new Set(idsOf(answers.pay).flatMap(id => id === "invoice" ? ["invoicepo", "transfer"] : [id]))];
    const rest = Object.fromEntries(Object.entries(answers).filter(([key]) => key !== "pay"));
    const offerings = Array.isArray(segment.offerings) ? segment.offerings.map(item => {
        const offering = looseOf(item);
        const questions = offering ? looseOf(offering.questions) ?? {} : null;
        return !offering || !questions || "o38" in questions || pay.length === 0 ? item : { ...offering, questions: { ...questions, o38: pay } };
    }) : segment.offerings;
    return { ...segment, questions: rest, ...(Array.isArray(segment.offerings) ? { offerings } : {}) };
}

/** Once per Organisation: every Segment's How do you take payments? moves to its Offerings (paymentsMovedToOfferings). */
export function movePaymentsToOfferings(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.paymentsMovedToOfferings) {
            return;
        }

        const stored = looseOf(document.systems[String(BUSINESS_SYSTEM_NUMBER)]);

        if (stored && Array.isArray(stored.responses)) {
            stored.responses = stored.responses.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 1 ? looseOf(response.value) : null;
                if (!response || !value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return { ...response, value: { ...value, segments: value.segments.map(item => {
                    const segment = looseOf(item);
                    return segment ? paymentsMovedToOfferings(segment) : item;
                }) } };
            });
        }

        document.paymentsMovedToOfferings = true;

        OrganizationService.saveDocument(document);

    }

/**
 * WHOSE SHOP SELLS EACH OFFERING (owner's go 2026-12-24 14:53 UTC+2, "Ok, build it"; Questions 16, O40): the Segment's Your own shop or studio and Other shops or
 * sellers become In a shop; its own shop and its Which shops or sellers do they buy from? (Box 4, 7b) ticks start each of its Offerings' O40 where the Offering has
 * none (the card shows only those its answers allow), and 7b leaves the Segment.
 */
export function shopsMovedToOfferings(segment: Loose): Loose {
    const answers = looseOf(segment.questions);
    const setting = answers ? idsOf(answers.setting) : [];
    if (!answers || !(setting.includes("own") || setting.includes("shops") || "shops" in answers)) {
        return segment;
    }
    const shops = [...(setting.includes("own") ? ["own"] : []), ...(setting.includes("shops") ? idsOf(answers.shops).filter(id => id !== "own") : [])];
    const rest: Loose = Object.fromEntries(Object.entries(answers).filter(([key]) => key !== "shops"));
    if ("setting" in answers) {
        rest.setting = [...new Set(setting.map(id => id === "own" || id === "shops" ? "shop" : id))];
    }
    const offerings = Array.isArray(segment.offerings) ? segment.offerings.map(item => {
        const offering = looseOf(item);
        const questions = offering ? looseOf(offering.questions) ?? {} : null;
        return !offering || !questions || "o40" in questions || shops.length === 0 ? item : { ...offering, questions: { ...questions, o40: shops.slice(0, 3) } };
    }) : segment.offerings;
    return { ...segment, questions: rest, ...(Array.isArray(segment.offerings) ? { offerings } : {}) };
}

/** Once per Organisation: every Segment's shops move to its Offerings (shopsMovedToOfferings). */
export function moveShopsToOfferings(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.shopsMovedToOfferings) {
            return;
        }

        const stored = looseOf(document.systems[String(BUSINESS_SYSTEM_NUMBER)]);

        if (stored && Array.isArray(stored.responses)) {
            stored.responses = stored.responses.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 1 ? looseOf(response.value) : null;
                if (!response || !value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return { ...response, value: { ...value, segments: value.segments.map(item => {
                    const segment = looseOf(item);
                    return segment ? shopsMovedToOfferings(segment) : item;
                }) } };
            });
        }

        document.shopsMovedToOfferings = true;

        OrganizationService.saveDocument(document);

    }

/** One Segment's relationships with the types its Offerings' O7 made added, where not there already nor removed by the founder. */
function withMovedTypes(entry: Loose, types: Record<string, string[]>): Loose {
    if (!Array.isArray(entry.offerings)) {
        return entry;
    }
    return {
        ...entry,
        offerings: entry.offerings.map(item => {
            const offering = looseOf(item);
            const made = offering && typeof offering.offeringId === "string" ? types[offering.offeringId] ?? [] : [];
            if (!offering || made.length === 0) {
                return item;
            }
            const have = idsOf(offering.types);
            const dismissed = idsOf(offering.dismissed);
            return { ...offering, types: [...have, ...made.filter(type => !have.includes(type) && !dismissed.includes(type))] };
        })
    };
}

/**
 * THE SUPPORT IS THE SEGMENT'S (owner, 2026-12-17): every Segment of the Business System's Foundation (Section 1) takes its Offerings' help, reply time and keeping
 * in touch (supportMovedToSegment), and each Offering's relationship on Customer Engagement (Section 2) keeps the types its help made. A flag: it runs once.
 */
export function moveSupportToSegments(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.supportMovedToSegments) {
            return;
        }

        const stored = looseOf(document.systems[String(BUSINESS_SYSTEM_NUMBER)]);

        if (stored && Array.isArray(stored.responses)) {
            const types: Record<string, Record<string, string[]>> = {};
            const foundationMoved = stored.responses.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 1 ? looseOf(response.value) : null;
                if (!response || !value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return {
                    ...response,
                    value: {
                        ...value,
                        segments: value.segments.map(item => {
                            const segment = looseOf(item);
                            if (!segment) {
                                return item;
                            }
                            const moved = supportMovedToSegment(segment);
                            if (typeof segment.id === "string") {
                                types[segment.id] = moved.types;
                            }
                            return moved.segment;
                        })
                    }
                };
            });
            stored.responses = foundationMoved.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 2 ? looseOf(response.value) : null;
                if (!response || !value || !Array.isArray(value.segments)) {
                    return entry;
                }
                return { ...response, value: { ...value, segments: value.segments.map(item => {
                    const segment = looseOf(item);
                    return segment && typeof segment.segmentId === "string" && types[segment.segmentId] ? withMovedTypes(segment, types[segment.segmentId]) : item;
                }) } };
            });
        }

        document.supportMovedToSegments = true;

        OrganizationService.saveDocument(document);

    }

/** The Identity System's Legal Entity, by its id in the saved answer: its Organisation holds Positioning's Seller and Buyer Relationship. */
const LEGAL_ENTITY_SECTION = 3;

/**
 * THE SEGMENTS THE APP MADE ARE MARKED (owner, 2026-11-19: "standard auto created segments, generated by the options of the Identity system ... should not have
 * a delete button"; 01-ai-collaboration-rules.md, "Read the app's structure by what a thing is"): a Segment saved before 2026-11-19 carries no maker, so the ones the
 * app made are found once, by the rule that made them -- the Foundation's first Segment, and its second where Positioning chose both people and businesses
 * (`bothPeopleAndBusinesses`) -- and given `madeBy: "identity"`. From then on the x reads `madeBy`, by the Segment's id, never its place. Nothing else changes;
 * a Segment already marked is left as it is. A flag: it runs once.
 */
export function markIdentitySegments(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.identitySegmentsMarked) {
            return;
        }

        const responsesOf = (systemNumber: number) => {
            const stored = document.systems[String(systemNumber)];
            const state = stored && typeof stored === "object" && !Array.isArray(stored) ? stored as Record<string, unknown> : null;
            return state && Array.isArray(state.responses) ? { state, responses: state.responses as unknown[] } : null;
        };
        const sectionValue = (entry: unknown, sectionNumber: number) => {
            const response = entry && typeof entry === "object" && !Array.isArray(entry) ? entry as Record<string, unknown> : null;
            return response && response.sectionNumber === sectionNumber ? response.value : undefined;
        };

        const identity = responsesOf(IDENTITY_SYSTEM_NUMBER);
        const legal = identity?.responses.map(entry => sectionValue(entry, LEGAL_ENTITY_SECTION)).find(value => value !== undefined);
        const both = bothPeopleAndBusinesses(asLegalEntityValue(legal).organisation.customerType);

        const business = responsesOf(BUSINESS_SYSTEM_NUMBER);
        if (business) {
            business.state.responses = business.responses.map(entry => {
                const value = sectionValue(entry, 1);
                const foundation = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
                if (!foundation || !Array.isArray(foundation.segments)) {
                    return entry;
                }
                const made = both ? 2 : 1;
                return {
                    ...(entry as Record<string, unknown>),
                    value: {
                        ...foundation,
                        segments: foundation.segments.map((segment, at) => segment && typeof segment === "object" && at < made && !(segment as Record<string, unknown>).madeBy
                            ? { ...(segment as Record<string, unknown>), madeBy: "identity" }
                            : segment)
                    }
                };
            });
        }

        document.identitySegmentsMarked = true;

        OrganizationService.saveDocument(document);

    }

/** The Business System's Section of Financial Foundation as makeRoomForFinancialFoundationPage put it, before swapFinancialPages (which runs after this). */
const FINANCIAL_FOUNDATION_SECTION = 4;

/**
 * THE TWO FINANCIAL PAGES CHANGE PLACES (Questions 20, section 11; owner, 2026-11-17 07:36): Revenue & Pricing (the Financial Sustainability answer) becomes
 * Section 4 and Costs, Funding & Position (the Financial Foundation answer) Section 5, so each page reads only the pages before it. Each answer moves whole
 * to the other's Section -- not a field changes --, a page answered alone moves alone, and a reader left on one of them stays on the same page. A flag: run
 * twice, it would swap them back. A new Organization runs it before anything is saved, on its first load, and so starts in the new order.
 */
export function swapFinancialPages(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.financialPagesSwapped) {
            return;
        }

        const stored = document.systems[String(BUSINESS_SYSTEM_NUMBER)];

        if (stored && typeof stored === "object" && !Array.isArray(stored)) {

            const state = stored as Record<string, unknown>;

            if (Array.isArray(state.responses)) {
                state.responses = state.responses.map(entry => {
                    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                        return entry;
                    }
                    const response = entry as Record<string, unknown>;
                    return response.sectionNumber === 4 ? { ...response, sectionNumber: 5 }
                        : response.sectionNumber === 5 ? { ...response, sectionNumber: 4 }
                            : response;
                });
            }

            // (The page index is the Section's number less one: 3 is page 4, 4 is page 5.)
            if (state.currentSectionIndex === 3) {
                state.currentSectionIndex = 4;
            } else if (state.currentSectionIndex === 4) {
                state.currentSectionIndex = 3;
            }

        }

        document.financialPagesSwapped = true;

        OrganizationService.saveDocument(document);

    }

/**
 * THE INCOME TAX RATE HAS ONE OWNER, Page 4's Plan Settings (Records 2, section 5.5.6): a rate saved in the Global Settings before is moved there once -- as the
 * plan's rate where the plan has no basis yet -- and taken out of the Global Settings. A plan with a basis of its own keeps it. A flag: it runs once.
 */
export function moveGlobalIncomeTax(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.globalIncomeTaxMoved) {
            return;
        }

        const settings = document.globalSettings;
        const saved = settings && typeof settings === "object" && !Array.isArray(settings) ? (settings as Record<string, unknown>).incomeTaxRate : undefined;
        const rate = typeof saved === "number" ? String(saved) : typeof saved === "string" ? saved.trim() : "";

        if (rate !== "") {
            const stored = document.systems[String(BUSINESS_SYSTEM_NUMBER)];
            const state = stored && typeof stored === "object" && !Array.isArray(stored) ? stored as Record<string, unknown> : null;
            if (state && Array.isArray(state.responses)) {
                const at = state.responses.findIndex(entry => !!entry && typeof entry === "object" && (entry as Record<string, unknown>).sectionNumber === FINANCIAL_FOUNDATION_SECTION);
                const entry = at >= 0 ? state.responses[at] as Record<string, unknown> : null;
                const value = entry && entry.value && typeof entry.value === "object" && !Array.isArray(entry.value) ? entry.value as Record<string, unknown> : null;
                if (value && !value.incomeTax) {
                    state.responses[at] = { ...entry, value: { ...value, incomeTax: "rate", incomeTaxRate: rate } };
                } else if (!entry) {
                    state.responses.push({ sectionNumber: FINANCIAL_FOUNDATION_SECTION, value: { incomeTax: "rate", incomeTaxRate: rate } });
                }
            }
        }

        if (settings && typeof settings === "object" && !Array.isArray(settings)) {
            delete (settings as Record<string, unknown>).incomeTaxRate;
        }
        document.globalIncomeTaxMoved = true;

        OrganizationService.saveDocument(document);

    }

/**
 * The Brand System's third page, Inventory (the Icon & Logo and the Brand Images), is part of the second, Style: what was saved
 * as the third page's answer moves into the second's `inventory`, and the third page goes. A no-op once moved.
 */
export function mergeBrandInventoryIntoStyle(organizationId: string): void {

        const brandState = OrganizationService.loadSystemState(
            organizationId,
            BRAND_SYSTEM_NUMBER
        ) as Parameters<typeof InterviewSession.fromJSON>[0] | null;

        const responses: SectionResponse[] = brandState?.responses ?? [];

        const inventory = responses.find(response => response.sectionNumber === 3);

        if (!brandState || !inventory) {
            return;
        }

        const style = responses.find(response => response.sectionNumber === 2);
        const styleValue = style?.value && typeof style.value === "object" && !Array.isArray(style.value)
            ? style.value as Record<string, unknown>
            : {};

        const moved = [
            ...responses.filter(response => response.sectionNumber !== 2 && response.sectionNumber !== 3),
            { ...(style ?? { sectionNumber: 2 }), sectionNumber: 2, value: { ...styleValue, inventory: inventory.value } } as SectionResponse
        ];

        OrganizationService.saveSystemState(
            organizationId,
            BRAND_SYSTEM_NUMBER,
            { ...brandState, responses: moved }
        );

    }

export function handOverAmbassadorPageToBrandSystem(organizationId: string): void {

        const storedIdentityState = OrganizationService.loadSystemState(
            organizationId,
            IDENTITY_SYSTEM_NUMBER
        ) as Parameters<typeof InterviewSession.fromJSON>[0] | null;

        if (!storedIdentityState) {
            return;
        }

        // Through the EARLIER rebuild first, so this only ever has
        // to reason about one shape. A session still holding the
        // original ten Free Text Sections has a bare string at
        // Section 3 -- which the Ethics test below would otherwise
        // read as an Ethics page and renumber, wrecking the input
        // that migration needs. Run against its output instead,
        // where Section 3 really is the Ethics page. It returns a
        // current-shape session untouched, so this costs nothing in
        // the ordinary case.
        const identityState = migrateLegacyIdentityData(storedIdentityState);

        const identityResponses: SectionResponse[] = identityState.responses ?? [];

        // Both tests are on the SHAPE of what is stored, never on
        // the Section number alone. Section 2 now holds Ethics and
        // Section 3 the Legal Entity page, so a number on its own
        // would match a session that has already moved -- and
        // renumber the Legal Entity page over the top of Ethics.
        const ambassadorResponse = identityResponses.find(response =>
            response.sectionNumber === 2 &&
            responseHasColumns(response, AMBASSADOR_COLUMN_IDS)
        );

        const ethicsResponse = identityResponses.find(response =>
            response.sectionNumber === 3 &&
            responseHasColumns(response, ETHICS_COLUMN_IDS)
        );

        if (!ambassadorResponse && !ethicsResponse) {
            return;
        }

        // The Brand System first, so nothing is dropped from the
        // Identity System until it has somewhere to land.
        if (ambassadorResponse) {

            const brandState = OrganizationService.loadSystemState(
                organizationId,
                BRAND_SYSTEM_NUMBER
            ) as Parameters<typeof InterviewSession.fromJSON>[0] | null;

            if (brandState) {

                const brandResponses: SectionResponse[] = brandState.responses ?? [];

                // A Shared Answer stored nothing of its own, so
                // Section 1 should be empty here -- but if this
                // Organization has somehow already written to the
                // page since the change, what is there now wins.
                const brandHoldsPage = brandResponses.some(response =>
                    response.sectionNumber === 1 &&
                    response.value !== null &&
                    typeof response.value === "object" &&
                    Object.keys(response.value as object).length > 0
                );

                if (!brandHoldsPage) {

                    OrganizationService.saveSystemState(
                        organizationId,
                        BRAND_SYSTEM_NUMBER,
                        {
                            ...brandState,
                            responses: [
                                ...brandResponses.filter(
                                    response => response.sectionNumber !== 1
                                ),
                                { ...ambassadorResponse, sectionNumber: 1 }
                            ]
                        }
                    );

                }

            }

        }

        // Then the Identity System: the Ambassador page goes, and
        // Ethics takes the Section number it vacated. Both are
        // matched by the exact responses found above rather than by
        // number, so nothing else sitting at 2 or 3 is touched.
        const movedIdentityResponses = identityResponses
            .filter(response => response !== ambassadorResponse)
            .map(response => response === ethicsResponse
                ? { ...response, sectionNumber: 2 }
                : response
            );

        OrganizationService.saveSystemState(
            organizationId,
            IDENTITY_SYSTEM_NUMBER,
            { ...identityState, responses: movedIdentityResponses }
        );

        console.info(
            "Moved the Ambassador page's answers from the Identity " +
            "System to the Brand System, and renumbered Ethics from " +
            "Section 3 to Section 2."
        );

    }

/**
 * Migrates a legacy Operations System session -- one saved
 * before the Process Library rebuild -- into the current
 * Section structure, preserving the user's previously-entered
 * content instead of discarding it.
 *
 * The OLD Operations System had 5 Sections: 1 Handbook
 * (unchanged), 2 Processes (Table: process-name / purpose /
 * related-sop / status), 3 SOP Library (Table: sop-name /
 * related-process / instructions), 4 Operational Log, 5
 * Roles & Responsibilities.
 *
 * The NEW Operations System has 4 Sections: 1 Handbook
 * (unchanged), 2 Process Library (Process -> SOPs -> Steps),
 * 3 Operational Log (renumbered from 4, same columns), 4
 * Roles & Responsibilities (renumbered from 5, same columns).
 *
 * Detection is purely structural: a Section-2 response whose
 * rows carry the old `process-name` column key (rather than
 * the new `sops` array) is treated as legacy. Once migrated,
 * the data no longer matches that shape, so re-running this
 * on a later load is a safe no-op (idempotent) -- and a
 * session that was always in the new shape is returned
 * untouched.
 */
/**
 * Brings an Identity System session saved against the OLD ten
 * Sections (Mission, Vision, Values, Philosophy, Principles,
 * Manifesto, Brand Personality, Voice Guide, Positioning
 * Statement, Organization Description -- each a single Free Text
 * answer) into the CURRENT three column-layout pages.
 *
 * Seven of the ten map onto a column of the same name and are
 * carried across verbatim; each becomes one key of its new
 * page's composite Multi-Part value, keyed by that column's own
 * slug (see AnswerParser.slug):
 *
 *   old 1  Mission               -> new 1 "mission"
 *   old 2  Vision                -> new 1 "vision"
 *   old 9  Positioning Statement -> new 1 "positioning"
 *   old 3  Values                -> new 3 "values"
 *   old 4  Philosophy            -> new 3 "philosophy"
 *   old 5  Principles            -> new 3 "principles"
 *   old 6  Manifesto             -> new 3 "manifesto"
 *
 * The remaining three (Brand Personality, Voice Guide,
 * Organization Description) have no column in the new structure
 * and are dropped, as is anything previously entered for the new
 * "Description" column's Section, which has no old counterpart.
 * Page 2 (Expression) is entirely new, so nothing maps into it.
 *
 * Detection is purely structural: a legacy session is one that
 * still carries a response for a Section number above 3, or
 * whose Sections 1-3 still hold a bare string (the old Free Text
 * shape) rather than the composite object a column-layout page
 * stores. Once migrated the data matches neither test, so
 * re-running this on a later load is a safe no-op (idempotent),
 * and a session already in the new shape is returned untouched.
 */
/**
 * Drops a Brand System session saved against the OLD eight
 * Sections (Brand Kit, Logo Specification, Color System,
 * Typography System, Visual Language, Brand Applications, Brand
 * Rules, Asset Inventory) when the System was rebuilt into three
 * pages (Brand Foundation / Style / Inventory).
 *
 * Nothing is carried across, and that is deliberate rather than
 * lazy: the old Sections were Free Text, Fixed Variant Text and a
 * Table, while the new pages hold a structured palette, typeface
 * and image-asset shape. There is no field-level correspondence
 * to map -- the closest pair (old "Color System" table to the new
 * palette) doesn't share a single column definition.
 *
 * Strictly speaking this is belt-and-braces: the new editors'
 * own normalizers (asBrandStyleValue / asBrandInventoryValue)
 * already treat an unrecognised value as empty, so stale data
 * renders as blank rather than wrong. Clearing it stops the
 * orphaned bytes sitting in localStorage forever.
 *
 * Detection is structural: a response for a Section above 3, or
 * a bare string in Sections 1-3 (the old Free Text shape). Once
 * cleared the data matches neither test, so re-running this is a
 * safe no-op, and a session already in the new shape is returned
 * untouched.
 */
export function migrateLegacyBrandData(
        state: Parameters<typeof InterviewSession.fromJSON>[0]
    ): Parameters<typeof InterviewSession.fromJSON>[0] {

        const responses: SectionResponse[] = state.responses ?? [];

        const looksLegacy = responses.some(response =>
            response.sectionNumber > 3 || typeof response.value === "string"
        );

        // Never clear a session that already holds current-shape
        // data. Legacy detection alone is not enough of a guard: an
        // empty string sitting in one Section next to real answers in
        // another would otherwise take the whole System with it, and
        // for this System that means destroying uploaded images.
        // Bailing out here makes the migration strictly a one-way
        // "nothing worth keeping" cleanup.
        const holdsCurrentData = responses.some(response =>
            response.value !== null &&
            typeof response.value === "object" &&
            Object.keys(response.value as object).length > 0
        );

        if (!looksLegacy || holdsCurrentData) {
            return state;
        }

        console.info(
            "Clearing a legacy Brand System session (from before the " +
            "three-page rebuild). The previous Sections held a " +
            "different shape of answer entirely, with no field-level " +
            "equivalent in the current Brand Foundation / Style / " +
            "Inventory structure."
        );

        return { ...state, responses: [] };

    }

/**
 * Drops a Strategy System session saved against the OLD nine
 * Sections (Current Situation Analysis, SWOT Analysis, Strategic
 * Compass, Strategic Themes, Goals, Objectives, Key Initiatives,
 * Success Metrics, Strategic Roadmap) when the System was rebuilt
 * into three pages (Foundation / The Strategic Period / The
 * Strategic Roadmap).
 *
 * Nothing is carried across. The old Sections were Fixed Variant
 * Text, Free Text and flat Tables of loose rows; the new pages
 * hold one nested structure in which every Goal belongs to a
 * Theme, every Objective to a Goal, and every Initiative and
 * Metric to an Objective. Even where the titles match, the old
 * data records no such relationships -- an old "Key Initiatives"
 * row names an Objective in free text, which is not the same
 * thing as belonging to one -- so there is nothing that could be
 * mapped across without inventing the structure it is missing.
 *
 * Detection is structural, and the guard is the same one the
 * Brand migration uses: see migrateLegacyBrandData for why a
 * session already holding current-shape data is left alone.
 */
export function migrateLegacyStrategyData(
        state: Parameters<typeof InterviewSession.fromJSON>[0]
    ): Parameters<typeof InterviewSession.fromJSON>[0] {

        const responses: SectionResponse[] = state.responses ?? [];

        const looksLegacy = responses.some(response =>
            response.sectionNumber > 3 || typeof response.value === "string"
        );

        const holdsCurrentData = responses.some(response =>
            response.value !== null &&
            typeof response.value === "object" &&
            Object.keys(response.value as object).length > 0
        );

        if (!looksLegacy || holdsCurrentData) {
            return state;
        }

        console.info(
            "Clearing a legacy Strategy System session (from before the " +
            "three-page rebuild). The previous Sections held flat, " +
            "unrelated answers with no equivalent in the current " +
            "Theme / Goal / Objective structure."
        );

        return { ...state, responses: [] };

    }

export function migrateLegacyIdentityData(
        state: Parameters<typeof InterviewSession.fromJSON>[0]
    ): Parameters<typeof InterviewSession.fromJSON>[0] {

        const responses: SectionResponse[] = state.responses ?? [];

        // A bare string value IS the old Free Text shape, and the only
        // reliable signal that this session predates the rebuild. A
        // high Section number deliberately does NOT qualify on its own:
        // a session holding new-format page objects alongside one stale
        // Section-4+ response would then be treated as legacy and
        // rebuilt purely from string values -- of which it has none --
        // silently discarding every answer it actually had.
        const looksLegacy = responses.some(
            response => typeof response.value === "string"
        );

        if (!looksLegacy) {
            return state;
        }

        const findText = (sectionNumber: number): string => {

            const value = responses.find(
                response => response.sectionNumber === sectionNumber
            )?.value;

            return typeof value === "string" ? value : "";

        };

        // Only columns that actually carried text are written, so a
        // half-finished old session doesn't gain a page full of
        // empty-string keys (which `isAnswerEmpty` would otherwise
        // have to reason about).
        const buildPage = (
            columns: Array<{ id: string; sectionNumber: number }>
        ): Record<string, string> => {

            const page: Record<string, string> = {};

            for (const column of columns) {

                const text = findText(column.sectionNumber);

                if (text.trim().length > 0) {
                    page[column.id] = text;
                }

            }

            return page;

        };

        // Any page value ALREADY in the new composite shape is carried
        // across untouched, and wins over anything the rebuild derives
        // for the same column -- so a part-migrated session (new-format
        // pages sitting alongside a leftover legacy string) is never
        // rebuilt out from under the newer data.
        const existingPage = (sectionNumber: number): Record<string, unknown> => {

            const value = responses.find(
                response => response.sectionNumber === sectionNumber
            )?.value;

            return value && typeof value === "object" && !Array.isArray(value)
                ? value as Record<string, unknown>
                : {};

        };

        const definitionPage = {
            ...buildPage([
                { id: "mission", sectionNumber: 1 },
                { id: "positioning", sectionNumber: 9 },
                { id: "vision", sectionNumber: 2 }
            ]),
            ...existingPage(1)
        };

        const expressionPage = existingPage(2);

        const ethicsPage = {
            ...buildPage([
                { id: "philosophy", sectionNumber: 4 },
                { id: "values", sectionNumber: 3 },
                { id: "principles", sectionNumber: 5 },
                { id: "manifesto", sectionNumber: 6 }
            ]),
            ...existingPage(3)
        };

        console.info(
            "Migrating a legacy Identity System session (from before " +
            "the three-page rebuild) into the Definition / Expression " +
            "/ Ethics structure. Mission, Vision, Positioning, " +
            "Philosophy, Values, Principles and Manifesto are " +
            "preserved; Brand Personality, Voice Guide and " +
            "Organisation Description have no column in that " +
            "structure and are dropped. The Expression page has since " +
            "moved to the Brand System -- see " +
            "handOverAmbassadorPageToBrandSystem, which runs against " +
            "this output rather than repeating its work."
        );

        const migratedResponses: SectionResponse[] = [];

        if (Object.keys(definitionPage).length > 0) {
            migratedResponses.push({ sectionNumber: 1, value: definitionPage });
        }

        if (Object.keys(expressionPage).length > 0) {
            migratedResponses.push({ sectionNumber: 2, value: expressionPage });
        }

        if (Object.keys(ethicsPage).length > 0) {
            migratedResponses.push({ sectionNumber: 3, value: ethicsPage });
        }

        return {
            ...state,
            responses: migratedResponses
        };

    }

export function migrateLegacyOperationsData(
        state: Parameters<typeof InterviewSession.fromJSON>[0]
    ): Parameters<typeof InterviewSession.fromJSON>[0] {

        const responses: SectionResponse[] = state.responses ?? [];

        const findResponse = (sectionNumber: number) =>
            responses.find(response => response.sectionNumber === sectionNumber);

        const asRowArray = (value: unknown): Array<Record<string, unknown>> =>
            Array.isArray(value)
                ? value.filter(
                    (row): row is Record<string, unknown> =>
                        !!row && typeof row === "object"
                )
                : [];

        const asText = (value: unknown): string =>
            typeof value === "string" ? value : "";

        const oldProcessesResponse = findResponse(2);
        const oldProcesses = asRowArray(oldProcessesResponse?.value);

        const looksLegacy = oldProcesses.some(row => "process-name" in row);

        if (!looksLegacy) {
            return state;
        }

        console.info(
            "Migrating a legacy Operations System session (from " +
            "before the Process Library rebuild) into the current " +
            "Process / SOP / Step structure. Previously-entered " +
            "Processes, SOPs, Operational Log, and Roles & " +
            "Responsibilities content is preserved."
        );

        const oldSops = asRowArray(findResponse(3)?.value);

        const migratedProcesses: ProcessRecordValue[] = oldProcesses.map(oldProcess => {

            const processName = asText(oldProcess["process-name"]);

            const matchedSops = oldSops.filter(oldSop =>
                asText(oldSop["related-process"]).trim().toLowerCase() ===
                processName.trim().toLowerCase() &&
                processName.trim().length > 0
            );

            const sops: ProcessSopValue[] = matchedSops.length > 0
                ? matchedSops.map(oldSop => ({
                    key: createProcessSopKey(),
                    name: asText(oldSop["sop-name"]),
                    purpose: "",
                    who: "",
                    howOften: "",
                    steps: [{
                        key: createProcessStepKey(),
                        action: asText(oldSop["instructions"]),
                        done: false
                    }]
                }))
                : [createBlankProcessSop()];

            return {
                key: createProcessKey(),
                name: processName,
                purpose: asText(oldProcess["purpose"]),
                who: "",
                howOften: "",
                status: asText(oldProcess["status"]),
                sops
            };

        });

        const migratedResponses: SectionResponse[] = responses.filter(
            response => ![2, 3, 4, 5].includes(response.sectionNumber)
        );

        migratedResponses.push({
            sectionNumber: 2,
            value: migratedProcesses.length > 0 ? migratedProcesses : [createBlankProcess()]
        });

        // Old Operational Log (Section 4) and Roles & Responsibilities
        // (Section 5) kept the exact same column shapes -- only the
        // Section NUMBER moved -- so these are pure data moves, no
        // content transform needed.
        const oldLogResponse = findResponse(4);
        if (oldLogResponse) {
            migratedResponses.push({ sectionNumber: 3, value: oldLogResponse.value });
        }

        const oldRolesResponse = findResponse(5);
        if (oldRolesResponse) {
            migratedResponses.push({ sectionNumber: 4, value: oldRolesResponse.value });
        }

        return {
            ...state,
            responses: migratedResponses
        };

    }

/**
 * Brings an Operations System session's Sections 2-4 into the
 * CURRENT schema, unconditionally, on every load -- unlike
 * migrateLegacyOperationsData above (which only ever fires once,
 * on a session from before the 5-Section-to-4-Section rebuild),
 * this always runs, because it's fixing up field-level shape
 * drift rather than a one-time structural rebuild:
 *
 * - Every Process (Section 2) gets a stable `key` backfilled if
 *   it's missing one (any session saved before that field
 *   existed), and likewise every SOP's and every Step's own
 *   `key` -- Operational Log now diffs a Process against its own
 *   `lastLoggedSnapshot` by matching SOPs/Steps BY these keys
 *   (see diffProcessAgainstSnapshot), so they all have to exist
 *   before a Process can be through that cycle even once. Once
 *   every key is in place, `seedProcessSnapshots` silently
 *   captures a baseline `lastLoggedSnapshot` for any Process that
 *   doesn't have one yet -- WITHOUT generating a Log entry (see
 *   its own doc comment) -- so a session's pre-existing Processes
 *   never all look "newly added" the moment the user next leaves
 *   Process Library.
 * - Every Operational Log entry (Section 3) is reshaped into the
 *   current OperationalLogRowValue fields: `key`/`date`/
 *   `processKey`/`ownerOfChange`/`description` are kept as-is
 *   (an entry generated under the OLD manual-entry shape keeps
 *   its own original Description text rather than having it
 *   retroactively regenerated -- there's nothing to diff against
 *   for an edit that already happened before this rebuild). The
 *   OLD `type` field is dropped outright (that categorization is
 *   now folded directly into auto-generated Description text
 *   going forward -- see formatProcessChangeDescription). The OLD
 *   `outcome` field becomes the new `notes` field (a straight
 *   rename, per the user's own request), with any OLD `reason`
 *   text prepended onto it (labeled, so it isn't silently merged
 *   in unmarked) rather than discarded outright, since Reason no
 *   longer has a column of its own but was still user-authored
 *   content. Then re-sorted chronologically, since that's still
 *   a standing invariant.
 * - Roles & Responsibilities (Section 4) is reset to an empty
 *   Notes map if it isn't already in that shape -- unlike the
 *   Log, its old content (free-text Activity / Responsible
 *   Person or Team rows) has no reliable mapping onto "Notes
 *   keyed by Process", so this always starts fresh rather than
 *   guessing wrong. (Owner/Responsibility themselves were never
 *   independently-authored data to begin with -- the whole
 *   point of this rebuild is that they're derived from Process
 *   Library.)
 *
 * Idempotent either way: a session already fully on the current
 * schema is unaffected (every Process/SOP/Step already has a
 * `key`, every Process already has a `lastLoggedSnapshot`, every
 * Log row is already in the current shape, and re-sorting/
 * re-shaping already-correct data is a no-op).
 */
export function normalizeOperationsSectionsForCurrentSchema(
        state: Parameters<typeof InterviewSession.fromJSON>[0]
    ): Parameters<typeof InterviewSession.fromJSON>[0] {

        const responses: SectionResponse[] = state.responses ?? [];

        const findResponse = (sectionNumber: number) =>
            responses.find(response => response.sectionNumber === sectionNumber);

        const asRowArray = (value: unknown): Array<Record<string, unknown>> =>
            Array.isArray(value)
                ? value.filter(
                    (row): row is Record<string, unknown> =>
                        !!row && typeof row === "object"
                )
                : [];

        const asText = (value: unknown): string =>
            typeof value === "string" ? value : "";

        // Section 2: backfill any missing Process/SOP/Step `key`,
        // then seed `lastLoggedSnapshot` for any Process still
        // missing one (silently -- no Log entries generated here).
        const rawProcesses = asRowArray(findResponse(2)?.value) as unknown as ProcessRecordValue[];

        const keyedProcesses: ProcessRecordValue[] = rawProcesses.map(process => {

            const sops = (Array.isArray(process.sops) ? process.sops : []).map(sop => {

                const steps = (Array.isArray(sop.steps) ? sop.steps : []).map(step => ({

                    ...step,

                    key: typeof step.key === "string" && step.key.trim().length > 0
                        ? step.key
                        : createProcessStepKey()

                } as ProcessStepValue));

                return {

                    ...sop,

                    key: typeof sop.key === "string" && sop.key.trim().length > 0
                        ? sop.key
                        : createProcessSopKey(),

                    // Backfilled the same way `key` is above -- any
                    // session saved before Owner/How Often existed on
                    // an SOP (see ProcessSopValue's own doc comment)
                    // simply won't have these fields at all yet.
                    who: typeof sop.who === "string" ? sop.who : "",
                    howOften: typeof sop.howOften === "string" ? sop.howOften : "",

                    steps

                } as ProcessSopValue;

            });

            return {

                ...process,

                key: typeof process.key === "string" && process.key.trim().length > 0
                    ? process.key
                    : createProcessKey(),

                sops

            } as ProcessRecordValue;

        });

        const normalizedProcesses: ProcessRecordValue[] = seedProcessSnapshots(keyedProcesses);

        // Section 3: reshape every entry into the current
        // OperationalLogRowValue fields, then re-sort. Rows left
        // over from the OLD manual-entry days (before the Log
        // became fully auto-generated) that were added via an
        // "Add row" click but never actually filled in -- no
        // date, no Process link, no description, no notes -- carry
        // zero information and are dropped outright here rather
        // than carried forward forever: they'd otherwise sort to
        // the very bottom (see sortOperationalLogRows) and render
        // as a permanent, unexplained blank row with nothing but
        // an empty Notes box, since nothing in the CURRENT app
        // ever creates or cleans up a manually-added row anymore.
        // A row with ANY real content (a date, a Process link, a
        // description, or user-written notes) is always kept.
        const rawLogRows = asRowArray(findResponse(3)?.value).filter(row => {

            const hasDate = asText(row.date).trim().length > 0;
            const hasProcessKey = asText(row.processKey).trim().length > 0;
            const hasDescription = asText(row.description).trim().length > 0;
            const hasNotes = asText(row.notes).trim().length > 0;
            const hasLegacyReason = asText(row.reason).trim().length > 0;
            const hasLegacyOutcome = asText(row.outcome).trim().length > 0;

            return hasDate || hasProcessKey || hasDescription || hasNotes || hasLegacyReason || hasLegacyOutcome;

        });

        const normalizedLogRows: OperationalLogRowValue[] = sortOperationalLogRows(
            rawLogRows.map(row => {

                // The OLD `outcome` field becomes `notes` outright
                // (a rename); OLD `reason` text, which no longer has
                // a column of its own, is prepended onto it labeled
                // rather than silently dropped.
                const legacyReason = asText(row.reason).trim();
                const legacyOutcome = asText(row.outcome).trim();

                const notes = typeof row.notes === "string"
                    ? row.notes
                    : [
                        legacyReason.length > 0 ? `Reason: ${legacyReason}` : "",
                        legacyOutcome
                    ].filter(part => part.length > 0).join("\n");

                return {

                    key: typeof row.key === "string" && row.key.trim().length > 0
                        ? row.key
                        : createOperationalLogRowKey(),

                    date: asText(row.date),

                    processKey: asText(row.processKey),

                    ownerOfChange: asText(row.ownerOfChange),

                    description: asText(row.description),

                    notes

                };

            })
        );

        // Section 4: reset to an empty Notes map unless it's
        // already a plain object (not an array) -- see this
        // method's own doc comment for why old free-text content
        // isn't carried forward.
        const rawRoles = findResponse(4)?.value;

        const normalizedRoles: RolesResponsibilitiesAnswerValue =
            rawRoles && typeof rawRoles === "object" && !Array.isArray(rawRoles)
                ? rawRoles as RolesResponsibilitiesAnswerValue
                : {};

        const normalizedResponses: SectionResponse[] = responses.filter(
            response => ![2, 3, 4].includes(response.sectionNumber)
        );

        normalizedResponses.push({
            sectionNumber: 2,
            value: normalizedProcesses.length > 0 ? normalizedProcesses : [createBlankProcess()]
        });

        normalizedResponses.push({ sectionNumber: 3, value: normalizedLogRows });

        normalizedResponses.push({ sectionNumber: 4, value: normalizedRoles });

        return {
            ...state,
            responses: normalizedResponses
        };

    }

/** PB7's phrases and PB8's, as the Business Plan printed them before the free-text questions (Questions 9, 3.8): read once, by purposeChoicesMoved. */
const OLD_VISION_AMBITIONS: Readonly<Record<string, string>> = {
    customers: "serving a large, growing customer base", loved: "recommended by loyal customers", range: "offering a strong, growing range",
    profitable: "profitable, paying its own way", trusted: "trusted in its field", smooth: "running smoothly with a strong team", partners: "working closely with strong partners"
};
const OLD_VISION_REACH: Readonly<Record<string, string>> = {
    city: "in our city / town", region: "across our state / region", country: "across our country", countries: "in several countries", worldwide: "worldwide"
};

/** Words joined as a sentence says them: "A", "A and B", "A, B and C". */
function sayJoined(words: readonly string[]): string {
    return words.length <= 1 ? words.join("") : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

/**
 * THE MISSION'S AND THE VISION'S CHOICES MOVED INTO THEIR TEXT QUESTIONS (Questions 9, section 9; owner, 2026-12-23): PB10 (the Segments served) into PB14 "Who do
 * you serve?" by name, PB11 (their Offerings) into PB15 "What do you do for them?" ("offer [names]"), PB12 (the goals) into PB16 "Why does it matter to them?" ("they
 * can [goals]"), PB7 and PB8 into PB18 "What will your business be by then?" (their old plan phrases); then the five choices go. A question already answered
 * keeps its words; the Mission and the Vision texts are never touched.
 */
export function purposeChoicesMoved(definition: Loose, segments: readonly unknown[]): Loose {
    const named = segments.map(looseOf).filter((segment): segment is Loose => !!segment);
    const segmentNames = idsOf(definition.missionServes).map(id => named.find(segment => segment.id === id)).map(segment => String(segment?.name ?? "").trim()).filter(Boolean);
    const offerings = named.flatMap(segment => Array.isArray(segment.offerings) ? segment.offerings.map(looseOf).filter((offering): offering is Loose => !!offering) : []);
    const offeringNames = [...new Set(idsOf(definition.missionOffers).map(id => offerings.find(offering => offering.id === id)).map(offering => String(offering?.name ?? "").trim()).filter(Boolean))];
    const goals = idsOf(definition.missionGains).map(id => GOAL_PHRASES[id] ?? "").filter(Boolean).map(phrase => phrase.charAt(0).toLowerCase() + phrase.slice(1));
    const ambitions = idsOf(definition.visionAmbitions).map(id => OLD_VISION_AMBITIONS[id] ?? "").filter(Boolean);
    const reach = OLD_VISION_REACH[String(definition.visionReach ?? "")] ?? "";
    const typed = (key: string) => typeof definition[key] === "string" && (definition[key] as string).trim() !== "";
    const moved: Loose = { ...definition };
    if (!typed("missionWho") && segmentNames.length > 0) moved.missionWho = sayJoined(segmentNames);
    if (!typed("missionWhat") && offeringNames.length > 0) moved.missionWhat = "offer " + sayJoined(offeringNames);
    if (!typed("missionWhy") && goals.length > 0) moved.missionWhy = "they can " + sayJoined(goals);
    if (!typed("visionBusiness") && ambitions.length > 0) moved.visionBusiness = sayJoined(ambitions) + (reach ? ", with customers " + reach : "");
    for (const key of ["missionServes", "missionOffers", "missionGains", "visionAmbitions", "visionReach"]) {
        delete moved[key];
    }
    return moved;
}

/** Brings a saved Identity System's Definition to the free-text questions once (purposeChoicesMoved), reading the Segments from the Business System's first page. */
export function movePurposeChoicesToTexts(organizationId: string): void {

        const document = OrganizationService.loadDocument(organizationId);

        if (!document || document.purposeChoicesMovedToTexts) {
            return;
        }

        const identity = looseOf(document.systems[String(IDENTITY_SYSTEM_NUMBER)]);
        const business = looseOf(document.systems[String(BUSINESS_SYSTEM_NUMBER)]);
        const foundation = business && Array.isArray(business.responses) ? looseOf(business.responses.map(looseOf).find(response => response?.sectionNumber === 1)?.value) : null;
        const segments = foundation && Array.isArray(foundation.segments) ? foundation.segments : [];

        if (identity && Array.isArray(identity.responses)) {
            identity.responses = identity.responses.map(entry => {
                const response = looseOf(entry);
                const value = response && response.sectionNumber === 1 ? looseOf(response.value) : null;
                return response && value ? { ...response, value: purposeChoicesMoved(value, segments) } : entry;
            });
        }

        document.purposeChoicesMovedToTexts = true;

        OrganizationService.saveDocument(document);

    }
