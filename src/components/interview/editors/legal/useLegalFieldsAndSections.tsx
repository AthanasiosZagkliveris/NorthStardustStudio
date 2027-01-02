import CardBody, { type CardPart } from "../../cards/CardBody.tsx";
/**
 * THE FIELDS and the first two sections (Organization, Founders & Ownership).
 * One part of LegalEntityEditor (see LegalEntityEditor.tsx): what it needs of the parts before it comes in as `earlier`; what the parts after it need goes out.
 */
import { lawsYearEnd, yearEndApplies, yearEndOf } from "../../../../framework/engine/legal/yearEnd.ts";
import { currentBrowserCountryHint } from "../../../../framework/engine/BrowserRegion.ts";
import { holidayPlaceOfOrganisation } from "../../../../framework/engine/legal/PublicHolidays.ts";
import { professionFromCode } from "../../../../framework/engine/legal/LegalFacts.ts";
import { registrationDateApplies } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { ReactNode, useState } from "react";
import TickField from "../../../controls/TickField.tsx";
import AddButton from "../../../controls/AddButton.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import RemoveButton from "../../../controls/RemoveButton.tsx";
import { type OpenRequest } from "../../tiles/SectionTiles.tsx";
import { BusinessTicks, LinkSymbol } from "../../cards/BusinessCardFields.tsx";
import { LEGAL_ENTITY_SECTIONS, LegalEntityNumberValue, createLegalEntityFounder } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { COUNTRIES, FIRST_VERSION_COUNTRIES, countrySearchAliases, subdivisionSearchAliases } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import InfoNote, { InfoText, type InfoPoint } from "../../fields/InfoNote.tsx";
import CardNameInput from "../../cards/CardNameInput.tsx";
import { FrozenUntil } from "../../fields/fieldMarks.tsx";
import { waitingHint } from "../../../../framework/engine/fields/FieldDependencies.ts";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import StrategyTextArea from "../../fields/StrategyTextArea.tsx";
import RadioChoice from "../../../controls/RadioChoice.tsx";
import ActivitiesField from "./ActivitiesField.tsx";
import { orderedByRelevance, purposeRelevance } from "../../../../framework/engine/PurposeRelevance.ts";
import { purposesFitCodes, purposesFromCodes } from "../../../../framework/engine/legal/OfferingActivities.ts";
import { categoryOfModel, relationshipFits, relationshipFitsBuyerStage, relationshipFitsUserStages, userStageFits } from "../../../../framework/engine/RelationshipFit.ts";
import DateCellInput from "../../fields/DateCellInput.tsx";
import { todayIsoDate } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { AUDIENCE_SCALES, BUYER_CATEGORIES, BUYER_USER_RELATIONS, FIRST_VERSION_CUSTOMER_TYPES, INFO, LIFE_STAGES, PURPOSES, RELATIONS_NOT_OFFERED, USER_LIFE_STAGES, choiceLimit, stageLimitLine, withStageLine, LEGAL_FORM_OTHER, activitiesInfo, formationIssues, MAX_OTHER_NUMBER_LENGTH, OTHER_OPTION, TOTAL_OWNERSHIP_HELP, legalFormShort, legalFormBeside, savedOther, shownOther } from "./shared.tsx";
import type { useLegalState } from "./useLegalState.tsx";

type Earlier = ReturnType<typeof useLegalState>;

export function useLegalFieldsAndSections(earlier: Earlier) {

    const { openingDate, onChangeOpeningDate, businessStage, updateFormation, description, onDescriptionChange, amountLabel, amountName, chooseCountry, chooseLegalForm, chooseSubdivision, countryChosen, disabled, entity, forms, founderLabel, labelled, openOnPage, ownershipComplete, ownershipOver, ownershipShort, percent, placeChosen, placeHint, postalLabel, profiled, removeFieldButton, removeFounder, soleFounderForm, soleFounderSettled, soleFounderSurplus, subdivisionSpec, subsection, subsectionNumber, textControl, totalCapital, totalOwnership, update, updateFounder, updateOrganisation } = earlier;

    // THE COUNTRY is one of the six of the first published version or "Other" (design Questions 4, section 3): "Other" opens a second list of every other country. The choice of "Other" before a country is picked is held here.
    const [otherChosen, setOtherChosen] = useState(false);
    const sixCountries = COUNTRIES.filter(country => FIRST_VERSION_COUNTRIES.includes(country.code));
    const otherCountries = COUNTRIES.filter(country => !FIRST_VERSION_COUNTRIES.includes(country.code));
    const inOther = otherChosen || (entity.organisation.country !== "" && !FIRST_VERSION_COUNTRIES.includes(entity.organisation.country));

    /** The first expense linked to a registration (its number's or requirement's id), as a link symbol that opens it; nothing where none is. */
    function expenseSymbol(targetId: string, hang = false) {
        const expense = entity.expenses.find(candidate => candidate.links.includes(targetId));
        if (!expense) {
            return null;
        }
        const symbol = <LinkSymbol noun="Expense" name={expense.name.trim() || "Unnamed expense"} onOpen={() => openOnPage({ tile: "legal-entity-registrations", card: expense.id })} />;
        // (Hung in the margin at the left of the number's row, so the columns of the list stay where they are.)
        return hang ? <span className="legal-entity-link-hang">{symbol}</span> : symbol;
    }
    /** Where a registration lives: its card (a requirement), or the section of Registrations that holds its number. */
    function registrationRequest(targetId: string): OpenRequest {
        if (entity.requirements.some(requirement => requirement.id === targetId)) {
            return { tile: "legal-entity-registrations", card: targetId };
        }
        return { tile: "legal-entity-registrations", box: "registration-numbers" };
    }
    /**
     * One labelled control, as a cell of the grid. `onRemove` puts a
     * × at the end of the label's line, for an optional field
     * the user opened and can close again.
     */
    function field(
        label: string,
        control: ReactNode,
        wide = false,
        onRemove?: () => void,
        info?: string[],
        /** The field's key where its label was renamed (FieldKeys.ts). */
        keyLabel?: string,
        /** The label beside the control, on one row (a card's Type, Date, Responsibility). */
        side = false,
        /** A link symbol after the label's words. */
        labelExtra?: ReactNode
    ) {
        return <CardBody parts={[{ field: label, info, fullList: !!onRemove, keyLabel, labelExtra, wide, side, remove: onRemove ? removeFieldButton(label, onRemove) : undefined, control }]} />;
    }
    /** The "+ Add …" lists of extra numbers, shared by subsections 3 and 4. */
    function numberList(
        entries: LegalEntityNumberValue[],
        labelPlaceholder: string,
        onNext: (next: LegalEntityNumberValue[]) => void,
        /** "Registration number" or "Tax registration": the two lists are otherwise alike. */
        noun: string
    ) {

        return entries.map((entry, index) => (

            <div className="legal-entity-number-row" key={entry.id}>

                {expenseSymbol(entry.id, true)}

                {/* A name keeps one line, as its number: the user shortens a long one (owner, 2026-12-13 07:31 UTC+2: "Single row cells, the user could
                    change /simplify the names"; Design 2 s7, "Name / Number list"). */}
                <CardNameInput
                    oneLine
                    ariaLabel={noun + " " + (index + 1) + " name"}
                    placeholder={labelPlaceholder}
                    disabled={disabled}
                    value={entry.label}
                    onChange={(next) => onNext(entries.map(
                        (candidate, position) => position === index
                            ? { ...candidate, label: next }
                            : candidate
                    ))}
                />

                {/* Free text, not a figure, kept on one line like every number (owner, 2026-12-12: "keep it in a single line"). */}
                <CardNameInput
                    oneLine
                    ariaLabel={noun + " " + (index + 1)}
                    placeholder="Number"
                    disabled={disabled}
                    value={entry.number}
                    onChange={(next) => onNext(entries.map(
                        (candidate, position) => position === index
                            ? { ...candidate, number: next.slice(0, MAX_OTHER_NUMBER_LENGTH) }
                            : candidate
                    ))}
                />

                <RemoveButton
                    aria-label={"Remove " + noun.toLowerCase() + " " + (index + 1)}
                    disabled={disabled}
                    onClick={() => onNext(entries.filter(
                        (_candidate, position) => position !== index
                    ))}
                />

            </div>

        ));

    }
    // THE QUESTIONS OF EARLY POSITIONING (design Questions 2, 8.2, and 33, sections 4 and 5), in the first published version: the structure of the market is single-sided (no question), the seller and
    // buyer relationship is B2C or B2B, and each relationship asks its audience (a scale for a business, a life stage for a consumer), the buyer's category (direct, proxy or dual-intent), the End User
    // (for a proxy or dual-intent buyer: the buyer and user relationship and, for a consumer, the user's life stage), then, once, the purpose. (The differentiation and the outcomes left for the
    // Business System on 2026-11-08, owner: the Differentiation after the Segment's Competitors, the buyer's outcome in the Offering's O4, the end user's in the Segment's End user part.) How many choices a
    // question takes follows the business stage (one while planning, up to two while managing, free while growing): a question of one choice is a radio, a question of several is a tick group that LOCKS its
    // other options once the limit is reached (no warning), with its limit beside the label ("2 max"). Saved with the organisation, as its other answers are.
    // (B2G, G2B and the multi-sided market are built and hidden: a future feature, Questions 4.)
    const stage = businessStage;
    // The country the browser suggests (a soft hint in the empty picker, never chosen), and whether the legal form is registered as a company: a sole trader or sole proprietorship is not, so no Registration Date is asked.
    const hintCode = currentBrowserCountryHint(FIRST_VERSION_COUNTRIES);
    const countryHintName = hintCode ? sixCountries.find(country => country.code === hintCode)?.name ?? "" : "";
    const registrationDateShown = registrationDateApplies(entity.organisation.country, entity.organisation.subdivision, entity.organisation.legalForm);
    /**
     * THE YEAR END (Questions 7, 8a; the bookkeeping proposal, change 3): a company's first year end, after its Registration Date, filled with the law's
     * default where the law sets one (yearEnd.ts); its "i" says which.
     */
    const yearEndShown = registrationDateShown && yearEndApplies(entity.organisation.legalForm);
    const lawsEnd = lawsYearEnd(entity.organisation.country, entity.formation.date);
    const yearEndInfo: InfoPoint[] = [
        "The last day of the company's first financial year. Its accounts and company tax return run to it.",
        ...(entity.organisation.country === "GB" ? ["Filled with the law's default: the last day of the month in which the anniversary of its registration falls."] : []),
        ...(entity.organisation.country === "NZ" ? ["Filled with the balance date an IRD number starts with: 31 March."] : []),
        ...(entity.organisation.country === "AU" ? ["Filled with the standard income year's end: 30 June. Another date needs the ATO's leave."] : []),
        ...(["IE", "US", "CA"].includes(entity.organisation.country) ? ["The company chooses it: type the day."] : []),
        ...(lawsEnd ? [{ title: "Source", source: lawsEnd.source }] : [])
    ];
    // An "i" says only what holds at the business stage the user is in: the points about the other stages, and the sentences about what is locked or ideal while planning and launching, go.
    const early = stage !== "manage" && stage !== "grow";
    const forStage = (points: InfoPoint[]): InfoPoint[] => points
        .filter(point => typeof point !== "string" || !(early ? /^Multi-sided while managing or growing|^In a multi-sided market, while managing or growing/ : /^Multi-sided while planning or launching/).test(point))
        .map(point => typeof point !== "string" || early ? point : point.replace(/ The ideal beachhead( while planning and launching)?\./, "").replace(/ Locked while planning and launching\./, ""));
    const models = entity.organisation.customerType;
    const modelChosen = models.length > 0;
    // Each relationship asks its own audience question (a scale for businesses, a life stage for consumers).
    const audienceSets = [
        { model: "b2b", label: "Audience Specialisation & Scale", group: "legal-entity-audience-scale", options: AUDIENCE_SCALES, info: INFO.audienceScale },
        { model: "b2c", label: "Buyer's Life-Stage", group: "legal-entity-audience-life", options: LIFE_STAGES, info: INFO.lifeStage }
    ] as const;
    const SIDE_NAMES: Record<string, string> = { b2c: "B2C", b2b: "B2B" };
    // (Before any model is chosen the commercial questions stand, the audience one frozen.)
    const audienceShown = (set: (typeof audienceSets)[number], chosen: readonly string[]) => chosen.includes(set.model) || (chosen.length === 0 && set.model === "b2b");
    const idsOf = (options: readonly { id: string }[]): string[] => options.map(option => option.id);
    const chosenOf = (all: string[], options: readonly { id: string }[]) => all.filter(id => idsOf(options).includes(id));
    /** What a set of models keeps of the saved audience: the answers of the questions still asked. */
    const kept = (all: string[], sets: readonly { options: readonly { id: string }[] }[], shown: (index: number) => boolean) => all.filter(id => sets.some((set, index) => shown(index) && idsOf(set.options).includes(id)));
    /** The buyer's category of a model, as its options hold it ("b2c:proxy"). */
    const categoryOptions = (model: string) => BUYER_CATEGORIES.map(option => ({ id: model + ":" + option.id, label: option.label }));
    const categoryOf = (model: string) => entity.organisation.buyerCategory.find(id => id.startsWith(model + ":")) ?? "";
    /** A Proxy or Dual-Intent buyer has an End User: the questions about the user follow. */
    const endsUser = (model: string, categories = entity.organisation.buyerCategory) => categories.includes(model + ":proxy") || categories.includes(model + ":dual");
    /** The End User ids of a model's questions. */
    const endUserIdsOf = (model: string) => model === "b2c" ? [...idsOf(BUYER_USER_RELATIONS.b2c), ...idsOf(USER_LIFE_STAGES)] : idsOf(BUYER_USER_RELATIONS.b2b);
    const suffix = (model: string) => models.length > 1 ? " (" + SIDE_NAMES[model] + ")" : "";
    /** The buyer and user relationships a model offers: only those that can be the buyer's category (fewer options help), never an "Other" (RELATIONS_NOT_OFFERED); one already chosen stays. */
    const relationOptions = (model: "b2c" | "b2b") => BUYER_USER_RELATIONS[model].filter(option => (!RELATIONS_NOT_OFFERED.includes(option.id) && relationshipFits(option.id, categoryOfModel(entity.organisation.buyerCategory, model)) && relationshipFitsBuyerStage(option.id, entity.organisation.audience) && relationshipFitsUserStages(option.id, entity.organisation.audience, entity.organisation.endUser)) || entity.organisation.endUser.includes(option.id));

    /** One question: a radio where one choice is allowed (and at most one is held), else ticks that lock at the limit. */
    function choice(
        label: string,
        group: string,
        options: readonly { id: string; label: string; locked?: boolean }[],
        selected: string[],
        limit: number | null,
        onNext: (next: string[]) => void,
        info: InfoPoint[],
        frozen?: { answered: boolean; hint: string },
        /** Options not open at this stage (grey, cannot be chosen; one already chosen stays). */
        locked: readonly string[] = []
    ) {
        const radio = limit === 1 && selected.length <= 1;
        // What the business stage allows in this question: how many choices, and which options are not open yet.
        const lockedWords = options.filter(option => locked.includes(option.id)).map(option => option.label);
        const allowed = stageLimitLine(stage, limit)
            + (lockedWords.length > 0 ? " Not open yet: " + lockedWords.join(", ") + ". " + (lockedWords.length > 1 ? "They open" : "It opens") + " when the business reaches Managing." : "");
        info = withStageLine(forStage(info), allowed);
        options = options.map(option => locked.includes(option.id) && !selected.includes(option.id) ? { ...option, locked: true } : option);
        // (A radio is one choice and says nothing; ticks say how many.)
        const note = limit === null || radio ? undefined : limit + " max";
        const control = radio
            ? (
                <RadioChoice
                    label={label}
                    group={group}
                    className="legal-entity-radio-stack"
                    disabled={disabled}
                    value={(selected[0] ?? "") as never}
                    onChange={(next) => onNext([next])}
                    options={options as never}
                />
            )
            : (
                <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={label}>
                    <BusinessTicks
                        name={label}
                        disabled={disabled}
                        options={options}
                        chosen={selected}
                        max={limit ?? undefined}
                        onChange={onNext}
                    />
                </div>
            );
        const row = <CardBody parts={[{ field: label, pair: true, fullList: true, info, labelNote: note ? <span className="business-foundation-tick-note">{note}</span> : undefined, control }]} />;
        return frozen ? <FrozenUntil answered={frozen.answered} hint={frozen.hint}>{row}</FrozenUntil> : row;
    }

    // THE PURPOSES in the order of their relevance (the owner's tables, Research 5, 10.7): the buyer and user relationship, else the buyer's category, else the seller and buyer relationship. The ones the
    // owner's table calls generally less directly relevant are not offered (fewer options help the user); one already chosen stays.
    const relevance = purposeRelevance({
        models,
        categories: entity.organisation.buyerCategory,
        relationships: entity.organisation.endUser.filter(id => id.startsWith("rel:")),
        buyerStages: models.includes("b2c") && endsUser("b2c") ? entity.organisation.audience.filter(id => ["young", "adult", "senior"].includes(id)) : [],
        userStages: models.includes("b2c") && endsUser("b2c") ? entity.organisation.endUser.filter(id => id.startsWith("age:")) : [],
        businessScales: models.includes("b2b") ? entity.organisation.audience.filter(id => ["solo", "smb", "mid", "enterprise"].includes(id)) : []
    });
    // THE QUESTIONS ARE BANDS, as the channel card's parts are: every other question of a column stands on a tint (the card's own label colour, 12%), the others on the card's ground, edge to edge, no gap between.
    const bandsAt = { left: 0, right: 0 };
    const band = (column: "left" | "right") => (bandsAt[column]++ % 2 === 1 ? " legal-entity-org-band" : "");
    // (The purposes the activity codes point to come first, ahead of the levels; they never bring back one the tables leave out: the proposal "What is it? after
    // Which?", 2026-12-22.)
    const codes = entity.organisation.activities.map(activity => activity.code);
    const byCode = purposesFromCodes(entity.organisation.country, codes);
    // (A purpose the activity codes do not fit is not offered; one already chosen stays: owner, 2026-12-22 18:54 UTC.)
    const fits = purposesFitCodes(entity.organisation.country, codes);
    const purposeOptions = orderedByRelevance(PURPOSES, relevance).filter(option => (relevance === null || relevance[option.id] > 0) && (fits === null || fits.includes(option.id)) || entity.organisation.purpose.includes(option.id))
        .map((option, at) => ({ option, at })).sort((a, b) => (byCode.includes(a.option.id) ? byCode.indexOf(a.option.id) : byCode.length) - (byCode.includes(b.option.id) ? byCode.indexOf(b.option.id) : byCode.length) || a.at - b.at)
        .map(entry => entry.option);
    // THE QUESTIONS GROUPED BY RELATIONSHIP (owner, 2026-11-09): the Seller & Buyer Relationship first; then each relationship's questions together, in the order they follow
    // from one another -- a consumer buyer (B2C): the buyer's life stage, the buyer's category, the buyer and end user relationship, the end user's life stage; a business
    // buyer (B2B): the scale, the buyer's category, the buyer and end user relationship. With both chosen the consumer's group stands on the left under the first question
    // and the business's on the right above the purpose, so the two columns hold about as much; with one, its group is on the left and the purpose alone on the right.
    // A double rule stands between one group and the next in a column. (Before any relationship is chosen the business's scale stands frozen under the first question.)
    type AudienceSet = (typeof audienceSets)[number];
    const audienceQuestion = (set: AudienceSet, column: "left" | "right") => ({ band: [{ shared: choice(
                set.label,
                set.group,
                set.options,
                chosenOf(entity.organisation.audience, set.options),
                choiceLimit(stage, "audience"),
                (next) => updateOrganisation({ audience: [...entity.organisation.audience.filter(id => !idsOf(set.options).includes(id)), ...next] }),
                set.info,
                { answered: modelChosen, hint: "Choose a seller and buyer relationship first." }
        ) }], key: set.group, className: "legal-entity-org-audience", tint: band(column) !== "" } as CardPart);
    const categoryQuestion = (set: AudienceSet, column: "left" | "right") => ({ band: [{ shared: choice(
                "Buyer's category" + suffix(set.model),
                "legal-entity-buyer-category-" + set.model,
                categoryOptions(set.model),
                categoryOf(set.model) ? [categoryOf(set.model)] : [],
                1,
                (next) => {
                    const categories = [...entity.organisation.buyerCategory.filter(id => !id.startsWith(set.model + ":")), ...next];
                    // (The End User is asked for Proxy and Dual-Intent Buyers only: its answers go with that choice.)
                    // (A relationship that cannot be the new category goes with it. The end user's outcome saved here before 2026-11-08 stays: it starts the Segment's own.)
                    const category = categoryOfModel(categories, set.model);
                    updateOrganisation({
                        buyerCategory: categories,
                        endUser: entity.organisation.endUser.filter(id => !endUserIdsOf(set.model).includes(id) || (category !== "" && relationshipFits(id, category)))
                    });
                },
                INFO.buyerCategory
        ) }], key: set.group + "-category", className: "legal-entity-org-audience", tint: band(column) !== "" } as CardPart);
    const relationQuestion = (set: AudienceSet, column: "left" | "right") => ({ band: [{ shared: choice(
                "Buyer & End User relationship" + suffix(set.model),
                "legal-entity-enduser-relation-" + set.model,
                relationOptions(set.model),
                chosenOf(entity.organisation.endUser, BUYER_USER_RELATIONS[set.model]),
                choiceLimit(stage, "audience"),
                (next) => {
                    // (A parent or legal guardian has a minor or a young adult as the user: an adult or a senior already chosen goes.)
                    const endUser = [...entity.organisation.endUser.filter(id => !idsOf(BUYER_USER_RELATIONS[set.model]).includes(id)), ...next];
                    updateOrganisation({ endUser: endUser.filter(id => userStageFits(endUser, id, entity.organisation.audience)) });
                },
                INFO.buyerUserRelation
        ) }], key: set.group + "-relation", className: "legal-entity-org-audience legal-entity-org-enduser", tint: band(column) !== "" } as CardPart);
    const userStages = USER_LIFE_STAGES.filter(option => userStageFits(entity.organisation.endUser, option.id, entity.organisation.audience));
    const userStageQuestion = (column: "left" | "right"): CardPart => ({ band: [{ shared: choice(
            "End User's Life-Stage",
            "legal-entity-enduser-life",
            userStages,
            chosenOf(entity.organisation.endUser, USER_LIFE_STAGES),
            choiceLimit(stage, "audience"),
            (next) => updateOrganisation({ endUser: [...entity.organisation.endUser.filter(id => !idsOf(USER_LIFE_STAGES).includes(id)), ...next] }),
            INFO.userLifeStage
        ) }], key: "legal-entity-enduser-life", className: "legal-entity-org-audience legal-entity-org-enduser", tint: band(column) !== "" });
    /** One relationship's questions, in their order: its audience, its buyer's category and, for a Proxy or Dual-Intent buyer, the buyer and user relationship and (consumer) the user's life stage. */
    const groupOf = (set: AudienceSet, column: "left" | "right"): CardPart => ({ group: "legal-entity-org-set", key: set.group, data: { relationship: set.model }, parts: [
        audienceQuestion(set, column),
        models.includes(set.model) && categoryQuestion(set, column),
        models.includes(set.model) && endsUser(set.model) && relationQuestion(set, column),
        // (Where only one life stage fits, it is set and the question is not drawn.)
        set.model === "b2c" && models.includes("b2c") && endsUser("b2c") && userStages.length !== 1 && userStageQuestion(column)
    ] });
    // (ONE LINE BETWEEN TWO GROUPS OF FIELDS (owner, 2026-12-03 02:48 UTC+2: "The double line is placed only above the section part"): the groups have no
    // Section band, so the line between them is the band divider, one line; the double rule stands only before a Section's band (DialogSectionBand).)
    const doubleRule = (_key: string): CardPart => ({ line: true, className: "legal-entity-org-rule legal-entity-group-rule" });
    const consumerSet = audienceSets.find(set => set.model === "b2c")!;
    const businessSet = audienceSets.find(set => set.model === "b2b")!;
    const both = models.includes("b2c") && models.includes("b2b");
    // (The left column's groups: the consumer's with both; else the one relationship's -- or, before any is chosen, the business's frozen scale.)
    const leftSets = both ? [consumerSet] : audienceSets.filter(set => audienceShown(set, models));
    const relationshipQuestion: CardPart = { band: [{ shared: choice(
            "Seller & Buyer Relationship",
            "legal-entity-customer-type",
            FIRST_VERSION_CUSTOMER_TYPES,
            models,
            choiceLimit(stage, "relationship"),
            // (Another set of models asks other questions: the answers of the questions no longer asked go.)
            (next) => updateOrganisation({
                customerType: next,
                audience: kept(entity.organisation.audience, audienceSets, index => audienceShown(audienceSets[index], next)),
                buyerCategory: entity.organisation.buyerCategory.filter(id => next.includes(id.split(":")[0])),
                endUser: entity.organisation.endUser.filter(id => ["b2c", "b2b"].every(model => next.includes(model) || !endUserIdsOf(model).includes(id)))
            }),
            INFO.customerType
        ) }], key: "relationshipQuestion", className: "legal-entity-org-customer", tint: band("left") !== "" };
    const leftColumn = leftSets.flatMap(set => [doubleRule("rule-" + set.model), groupOf(set, "left")]);
    const rightGroup = both ? [groupOf(businessSet, "right"), doubleRule("rule-purpose")] : [];
    const purposeQuestion: CardPart = { band: [{ shared: choice(
            "Purpose",
            "legal-entity-purpose",
            purposeOptions,
            entity.organisation.purpose,
            choiceLimit(stage, "outcome"),
            (next) => updateOrganisation({ purpose: next }),
            INFO.purpose
        ) }], key: "purposeQuestion", className: "legal-entity-org-outcome", tint: band("right") !== "" };
    const audience = (
        <CardBody className={"legal-entity-grid legal-entity-grid-pairs legal-entity-grid-organization legal-entity-audience" + (both ? " legal-entity-audience-both" : "")} parts={[
            { group: "legal-entity-field", parts: [relationshipQuestion, ...leftColumn] },
            // THE OFFERING: its purpose. (The Differentiation and the Outcomes are asked on the Business System since 2026-11-08: Questions 14 and 16 and 35.)
            { group: "legal-entity-field legal-entity-questions", parts: [...rightGroup, purposeQuestion] }
        ]} />
    );
    const section0 = (
    subsection(0, (
        <CardBody className="legal-entity-org-body" parts={[
        /* ONE STYLE FOR EVERY CARD OF THE FOUNDATION (owner, 2026-11-09): the fields stand in bands, as the Positioning's questions do (`legal-entity-audience`):
            the first band of each column untinted, then they alternate with the 6% tint (tile and card pattern, "One band pattern"). */
        { group: "legal-entity-grid legal-entity-grid-pairs legal-entity-grid-organization legal-entity-audience legal-entity-org-fields", parts: [

            /*
                Two columns on the card's two-column grid (design
                Questions 2, 8.5): the left one is where the organization
                is (its name, country, address); the right one is what it
                is and does (its legal form, its stage, its activities). The
                description stands below both, across the dialog.
            */

            // ---- Information ----
            { group: "legal-entity-field", parts: [

                { band: [{ shared: <>
                {labelled(
                    "Organisation Name",
                    textControl(
                        "Organisation Name",
                        entity.organisation.name,
                        (next) => updateOrganisation({ name: next }),
                        "The legal name of the organisation"
                    )
                )}
                </> }], key: "legal-entity-org-name", className: "legal-entity-org-name" },

                { band: [{ shared: <>
                {/* The country first: it decides the registry, the tax, the
                    legal forms and the classification of the activities. */}
                {labelled(
                    "Country",
                    <OptionPicker
                        label="Country"
                        placeholder={countryHintName ? "Select a country, for example " + countryHintName : "Select a country"}
                        options={[...sixCountries.map(country => country.name), OTHER_OPTION]}
                        disabled={disabled}
                        value={inOther ? OTHER_OPTION : sixCountries.find(country => country.code === entity.organisation.country)?.name ?? ""}
                        onChange={(next) => {
                            if (next === OTHER_OPTION) {
                                // (A change of country empties what depends on it: choosing Other leaves a country of the six.)
                                setOtherChosen(true);
                                if (FIRST_VERSION_COUNTRIES.includes(entity.organisation.country)) {
                                    chooseCountry("");
                                }
                            } else {
                                setOtherChosen(false);
                                chooseCountry(sixCountries.find(country => country.name === next)?.code ?? "");
                            }
                        }}
                    />,
                    false
                )}

                {/* Other: the country itself, from every country but the six (195 rows: quicker to type three letters, and "UK" or "USA" find their own). */}
                {inOther && labelled(
                    "Other country",
                    <OptionPicker
                        label="Other country"
                        placeholder="Select a country"
                        options={otherCountries.map(country => country.name)}
                        searchable
                        searchAliases={countrySearchAliases()}
                        disabled={disabled}
                        value={otherCountries.find(country => country.code === entity.organisation.country)?.name ?? ""}
                        onChange={(next) => chooseCountry(otherCountries.find(country => country.name === next)?.code ?? "")}
                    />,
                    true
                )}

                {/*
                    Shown only where it changes an answer:
                    which registry you deal with, whether
                    a consumption tax applies, and in the
                    UAE which forms exist. Never for the
                    190 countries where it changes
                    nothing.
                */}
                <FrozenUntil answered={countryChosen} hint={waitingHint("country")}>
                {subdivisionSpec && labelled(
                    subdivisionSpec.label,
                    <OptionPicker
                        label={subdivisionSpec.label}
                        placeholder={"Select a " + subdivisionSpec.label.toLowerCase()}
                        options={[
                            ...subdivisionSpec.options.map(option => option.name),
                            OTHER_OPTION
                        ]}
                        // Typed the same way a country is,
                        // by name or by code.
                        searchable
                        searchAliases={subdivisionSearchAliases(
                            entity.organisation.country
                        )}
                        disabled={disabled}
                        value={shownOther(entity.organisation.subdivision)}
                        onChange={(next) => chooseSubdivision(savedOther(next))}
                    />,
                    true
                )}
                </FrozenUntil>
                </> }], key: "legal-entity-org-country", className: "legal-entity-org-country", tint: true },

                { band: [{ shared: <>
                <FrozenUntil answered={placeChosen} hint={placeHint}>

                {/* THE WHOLE ADDRESS, ONE BOX: free text, as many lines as it
                    needs (Enter starts the next), at least two,
                    growing with them. Its placeholder shows the lines
                    expected, in the country's own words (its postal
                    code's name; none where addresses carry none). */}
                {labelled(
                    "Address",
                    <StrategyTextArea
                        className="interview-input business-foundation-note legal-entity-address"
                        ariaLabel="Address"
                        placeholder={["City", postalLabel ? "Street and " + postalLabel : "Street"].join("\n")}
                        disabled={disabled}
                        value={entity.organisation.addressLine1}
                        onChange={(next) => updateOrganisation({ addressLine1: next })}
                    />,
                    false
                )}

                {/* WHOSE PUBLIC HOLIDAYS (the merged time plan, holidays 2; Questions 19 s4.15): a record, never asked: GB's nation, Australia's state and New
                    Zealand's region read from the postcode in the address; the US state and the province already asked. Nothing for the other countries. */}
                {(() => {
                    const country = entity.organisation.country;
                    if (!["GB", "IE", "US", "CA", "AU", "NZ"].includes(country)) {
                        return null;
                    }
                    const place = holidayPlaceOfOrganisation(entity.organisation);
                    return <>
                        {labelled(
                            "Public Holidays",
                            <span className="strategy-name-static">{place ? place.label : "Read from the postcode once the address has one"}</span>,
                            false,
                            undefined,
                            INFO.publicHolidays
                        )}
                    </>;
                })()}
                </FrozenUntil>
                </> }], key: "legal-entity-org-address", className: "legal-entity-org-address" },
            ] },

            // ---- Questions ----
            { group: "legal-entity-field legal-entity-questions", parts: [

                { band: [{ shared: <>
                {/* What it is legally: the Legal Form (its note, and its
                    name when Other), frozen until a country is
                    chosen. The picker takes the column's width. */}
                <div className="legal-entity-legal-form">
                <FrozenUntil answered={countryChosen} hint={waitingHint("country")}>

                {forms.length > 0 ? labelled(
                    "Legal Form",
                    <OptionPicker
                        label="Legal Form"
                        placeholder="Select a legal form"
                        // (No "Other" in the list: the legal form is one of the country's own, or of the generic four for Other. A saved "Other" still shows, with its typed name.)
                        options={forms.map(form => form.label)}
                        disabled={disabled}
                        shortOption={legalFormShort}
                        besideShort={legalFormBeside}
                        value={shownOther(entity.organisation.legalForm)}
                        onChange={(next) => chooseLegalForm(savedOther(next))}
                    />,
                    false,
                    undefined,
                    INFO.legalForm
                ) : labelled(
                    "Legal Form",
                    textControl(
                        "Legal Form",
                        entity.organisation.legalFormOther,
                        (next) => updateOrganisation({ legalFormOther: next }),
                        "Enter the legal form"
                    ),
                    false
                )}

                {/* Named directly under the list that sent them here. */}
                {forms.length > 0 &&
                    entity.organisation.legalForm === LEGAL_FORM_OTHER &&
                    labelled(
                        "Name the legal form",
                        textControl(
                            "Name the legal form",
                            entity.organisation.legalFormOther,
                            (next) => updateOrganisation({ legalFormOther: next }),
                            "Enter the legal form"
                        ),
                        true
                    )}
                </FrozenUntil>
                </div>
                </> }], key: "legal-entity-org-form", className: "legal-entity-org-form" },

                /* The two dates of the opening, side by side: when the organization was registered (its own date, whether or not a registration number is given), and the day the business opens. */
                { group: "legal-entity-org-dates", parts: [
                registrationDateShown && (
                { band: [{ shared: <>
                    {labelled(
                        "Registration Date",
                        <DateCellInput
                            ariaLabel="Formation date"
                            // (A formation date is a day that has come: today or earlier.)
                            max={todayIsoDate()}
                            disabled={disabled}
                            value={entity.formation.date}
                            onChange={(next) => updateFormation({ date: next })}
                        />,
                        false,
                        undefined,
                        INFO.registrationDate
                    )}
                </> }], key: "legal-entity-org-registration", className: "legal-entity-org-registration", tint: true }
                ),
                yearEndShown && (
                { band: [{ shared: <>
                    {labelled(
                        "Year End",
                        <DateCellInput
                            ariaLabel="Year End"
                            // (The first year ends after the company is registered.)
                            min={entity.formation.date || undefined}
                            disabled={disabled}
                            value={yearEndOf(entity)}
                            onChange={(next) => updateFormation({ yearEnd: next })}
                        />,
                        false,
                        undefined,
                        yearEndInfo
                    )}
                </> }], key: "legal-entity-org-year-end", className: "legal-entity-org-year-end" }
                ),
                { band: [{ shared: <>
                {labelled(
                    "Opening Date",
                    <DateCellInput ariaLabel="Opening Date" value={openingDate} onChange={(iso) => onChangeOpeningDate?.(iso)} />,
                    false,
                    undefined,
                    INFO.openingDate
                )}
                </> }], key: "legal-entity-org-opening", className: "legal-entity-org-opening", tint: Boolean(yearEndShown) },
                ] },

                /* What cannot be: a registered company whose date has not come, and a company formed after the day the business opens. */
                { shared: <>{formationIssues(registrationDateShown ? entity.formation : { date: "" }, openingDate).map(issue => (
                    <p key={issue} className="legal-entity-note-line settings-alarm" role="alert">{issue}</p>
                ))}</> },

                /* Remounted when the country changes: a change of country empties every activity. */
                { band: [{ shared: <>
                {/* Frozen until a country is chosen: the classification the cascade follows is the country's. */}
                <FrozenUntil answered={countryChosen} hint={waitingHint("country")}>
                {labelled(
                    "Activities",
                    <ActivitiesField
                        key={entity.organisation.country}
                        country={entity.organisation.country}
                        activities={entity.organisation.activities}
                        disabled={disabled}
                        onChange={(next) => updateOrganisation({ activities: next })}
                    />,
                    false,
                    undefined,
                    [activitiesInfo(entity.organisation.country)]
                )}
                {/* (THE TWO FACTS THE ACTIVITY CODE MAY LEAVE OPEN (Questions 10, stage 4; owner, 2026-11-19 20:59 UTC+2: "Build only the necessary questions that their information
                    cannot be extracted by the existing answers"; LegalFacts.ts): LF2, a regulated profession, only where no activity code is given; LF4 withdrawn 2026-11-19 21:44 UTC+2: the ICO
                    suggestion names the exemption itself. Each beside the activities it follows from.) */}
                {professionFromCode(entity.organisation.country, entity.organisation.activities[0]?.code ?? "") === null && labelled(
                    "Is your work a regulated profession?",
                    <RadioChoice label="Is your work a regulated profession?" group="regulated-profession" className="legal-entity-radio-stack" disabled={disabled}
                        value={entity.organisation.regulatedProfession ?? ""}
                        onChange={(next) => updateOrganisation({ regulatedProfession: next as "yes" | "no" })}
                        options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }]} />,
                    true,
                    undefined,
                    ["Work that a professional body registers or licenses, such as an accountant, a solicitor, an architect, a financial adviser or a health professional.", "Your activity code answers it where you give one."]
                )}
                </FrozenUntil>
                </> }], key: "legal-entity-org-activities", className: "legal-entity-org-activities", tint: true },


            ] },

            { shared: <>{entity.organisation.country.trim().length > 0 && !profiled && (
                <p className="legal-entity-note-line legal-entity-field-wide">
                    This app holds no tax detail for the country you chose, and
                    offers its four general legal forms, so the questions below
                    stay general. Your jurisdiction may
                    require something different, so check with someone who knows
                    it.
                </p>
            )}</> },

        ] },

        /* Below both columns, across the dialog: a divider line, then the Description over the whole width. */
        { line: true, className: "legal-entity-org-rule" },

        { band: [{ shared: <>
        {/* The shared optional note: its tick box and the word, the box opening on ticking (as every card's Notes do). */}
        <CardBody parts={[{ note: "Notes", fieldId: "Description", ariaLabel: "Notes", info: INFO.mainActivity, disabled: disabled, value: description ?? entity.organisation.mainActivity, onChange: (next) => onDescriptionChange ? onDescriptionChange(next) : updateOrganisation({ mainActivity: next }), bare: true }]} />
        </> }], key: "legal-entity-org-description", className: "legal-entity-org-description" },

        ]} />
    ))
    );
    const section1 = (
    subsection(1, (
        <>

            {/*
                Said before the table rather than after
                it, because it changes what the table is
                asking for.
            */}
            {soleFounderSettled && (
                <p className="legal-entity-note-line">
                    {entity.organisation.legalForm} has one owner in law, so this
                    subsection asks for one founder, who owns the whole
                    organization.
                </p>
            )}

            {soleFounderSurplus && (
                <p className="legal-entity-note-line legal-entity-note-warn">
                    {entity.organisation.legalForm} has one owner in law, and more
                    than one founder is listed below. Remove the founders who are
                    not the owner, or choose a different legal form in
                    {" " + subsectionNumber(0) + " " + LEGAL_ENTITY_SECTIONS[0]}.
                </p>
            )}

            {/*
                The "i" sits OUTSIDE the label, not in
                it: anything inside a label toggles the
                tick it belongs to, so a button there
                would turn capital on every time someone
                asked what capital means.
            */}
            {/* ONE STYLE FOR EVERY CARD OF THE FOUNDATION (owner, 2026-11-09): the dialog's parts in bands, as the Organisation's fields: the capital's tick untinted, the owners' table tinted, the totals untinted. */}
            <CardBody className="legal-entity-audience legal-entity-bands" parts={[
            { band: [{ shared: <>
            <div className="legal-entity-switch-row">

                <TickField className="legal-entity-switch" disabled={disabled} checked={entity.capitalApplies} onChange={(event) => update({
                            capitalApplies: event.target.checked
                        })}>
                    <span className="legal-entity-switch-label">
                        {/* (Short, on one line beside its tick: owner, 2026-11-29, phone round 9, point 6.) */}
                        Founders invest capital
                    </span>
                </TickField>

                <InfoNote label="Founders invest capital" points={INFO.capital} />

            </div>

            </> }], key: "switch" },
            // (The owners' table and its "+ Add founder": the next band, tinted.)
            { band: [{ shared: <>
            <div
                className={
                    "legal-entity-founders" +
                    (entity.capitalApplies ? " legal-entity-founders-capital" : "") +
                    (soleFounderSettled ? " legal-entity-founders-no-ownership" : "")
                }
            >

                <span className="legal-entity-column-head">Name</span>

                {/*
                    The number columns are centred, head
                    and value together, so a column of
                    "5", "80" and "100" reads as one
                    column of figures rather than three
                    lines starting at the same margin and
                    ending wherever they happen to.

                    Ownership is not asked at all where
                    the legal form admits one owner: the
                    answer is 100% and nothing else, and a
                    field with one possible value is a
                    question that wastes the reader's
                    time. It is still STORED as 100 (see
                    soleFounderTable), so the answer this
                    page holds is complete either way.
                */}
                {!soleFounderSettled && (
                    <span className="legal-entity-column-head legal-entity-column-centre">
                        Ownership %
                    </span>
                )}
                {entity.capitalApplies && (
                    <span className="legal-entity-column-head legal-entity-column-centre">
                        {amountLabel("Capital")}
                    </span>
                )}
                {entity.founders.map((founder, index) => (

                    <div className="legal-entity-founder-row" key={founder.id}>

                        {/*
                            The column heads again, one
                            per field, for the narrow
                            window where the table stops
                            being a table and each
                            founder becomes a block (see
                            `.legal-entity-founder-label`).
                            Not generated at all above
                            that width, so the row keeps
                            its cells and its subgrid. Hidden from screen
                            readers either way: every
                            field already carries its own
                            name.
                        */}
                        {founderLabel("Name")}

                        {/* The rest of the row: a long name wraps and grows. */}
                        <CardNameInput
                            ariaLabel={"Founder " + (index + 1) + " name"}
                            placeholder="Name"
                            disabled={disabled}
                            value={founder.name}
                            onChange={(next) => updateFounder(index, { name: next })}
                        />

                        {/* Not asked where the form leaves
                            one owner: see the head above. */}
                        {!soleFounderSettled && (
                            <>
                                {founderLabel("Ownership %", "share")}

                                <NumberCell
                                    className="legal-entity-column-centre legal-entity-founder-share"
                                    aria-label={"Founder " + (index + 1) + " ownership percentage"}
                                    placeholder="%"
                                    limits={NUMBER_LIMITS.ownership}
                                    disabled={disabled}
                                    value={founder.ownership}
                                    onChange={(event) => updateFounder(index, {
                                        ownership: limitedNumberText(event.target.value, founder.ownership, NUMBER_LIMITS.ownership)
                                    })}
                                />
                            </>
                        )}

                        {entity.capitalApplies && (
                            <>
                                {founderLabel(amountLabel("Capital"), "capital")}

                                <NumberCell
                                    limits={NUMBER_LIMITS.money}
                                    className="legal-entity-column-centre legal-entity-founder-capital"
                                    aria-label={"Founder " + (index + 1) + " " + amountName("capital")}
                                    placeholder="Amount"
                                    disabled={disabled}
                                    value={founder.capital}
                                    onChange={(event) => updateFounder(index, {
                                        capital: limitedNumberText(event.target.value, founder.capital, NUMBER_LIMITS.money)
                                    })}
                                />
                            </>
                        )}

                        {/*
                            The row's delete, alone in the
                            last, flexible cell, at its
                            start, next to Capital. The cell is where Role
                            used to be (roles are asked on
                            4. Founders Profile now), and
                            keeping it is what keeps the
                            row reading [flexible]
                            [numbers] [flexible], with the
                            numbers on the page's middle
                            line -- the same axis as the
                            line between subsections 3
                            and 4.

                            Nothing to remove where the law
                            leaves exactly one row.
                        */}
                        {!soleFounderSettled && (
                            <div className="legal-entity-founder-end">
                                <RemoveButton className="card-remove"
                                    aria-label={"Remove founder " + (index + 1)}
                                    disabled={disabled}
                                    onClick={() => removeFounder(index)}
                />
                            </div>
                        )}

                    </div>

                ))}

            </div>

            {/*
                Withheld rather than shown and refused: a
                one-owner form has no second founder to
                add, and a button that cannot do anything
                is a question the user has to answer.
            */}
            {!soleFounderForm && (
                <AddButton className="legal-entity-list-add"
                    disabled={disabled}
                    onClick={() => update({
                        founders: [...entity.founders, createLegalEntityFounder()]
                    })}
                >
                    + Add founder
                </AddButton>
            )}

            </> }], key: "founders", className: "legal-entity-founders-band", tint: true },
            // (The totals: the next band, untinted.)
            { band: [{ shared: <>
            {/* Nothing to total where neither is asked. */}
            {(!soleFounderSettled || entity.capitalApplies) && (
                <div className="legal-entity-totals">

                    {/* The capital first, the ownership badge under it. */}
                    {entity.capitalApplies && (
                        <span className="legal-entity-total">
                            {amountLabel("Total Capital")}
                            : {totalCapital.toLocaleString("en-GB", { maximumFractionDigits: 2 })}
                        </span>
                    )}

                    {/*
                        Flagged, not enforced. Ownership
                        that does not reach 100% is usually
                        a half-finished table rather than a
                        mistake, and a form that refuses to
                        accept it stops the user
                        mid-thought.

                        Gone entirely where the form has
                        one owner: a total of one share
                        that could only ever be 100% adds
                        up to nothing worth reading.
                    */}
                    {!soleFounderSettled && (
                        /*
                            A running total announced as
                            it changes, so the error below
                            reaches a reader who is typing
                            in the column rather than
                            looking at the pill.
                        */
                        <span
                            role="status"
                            className={
                                "legal-entity-total" +
                                (ownershipShort ? " legal-entity-total-short" : "") +
                                (ownershipComplete ? " legal-entity-total-met" : "") +
                                (ownershipOver ? " legal-entity-total-over" : "")
                            }
                        >
                            {ownershipShort && (
                                <span
                                    className="legal-entity-total-open"
                                    aria-hidden="true"
                                />
                            )}
                            {ownershipOver && (
                                <span
                                    className="legal-entity-total-alert"
                                    aria-hidden="true"
                                />
                            )}
                            <InfoText text={"Total Ownership: " + percent(totalOwnership) + "%"}>
                                <InfoNote label="Total ownership" points={TOTAL_OWNERSHIP_HELP} />
                            </InfoText>
                            {/* (The tick at the pill's end, after the words and their "i" (owner, 2026-12-11: "Place the tick at the end (not in front)"; Design 2 s6,
                                "A status pill"; walk row "status-pill-tick-end").) */}
                            {ownershipComplete && (
                                <span
                                    className="legal-entity-total-tick"
                                    aria-hidden="true"
                                />
                            )}
                            {ownershipShort && (
                                <span className="legal-entity-total-said">
                                    {percent(100 - totalOwnership)}% still to allocate
                                </span>
                            )}
                            {/* (Fully allocated, the tick says it alone: owner, 2026-11-30 07:17 UTC+2, phone round 13, "Remove the Fully allocated words".) */}
                            {ownershipOver && (
                                <span className="legal-entity-total-said">
                                    Over by {percent(totalOwnership - 100)}%
                                </span>
                            )}
                        </span>
                    )}

                </div>
            )}
            </> }], key: "totals", className: "legal-entity-founders-totals-band" }
            ]} />

        </>
    ),
        // With no ownership to divide, the subsection is
        // about the founder and nothing else, and its
        // name says so.
        soleFounderSettled ? "Founders" : undefined
    )
    );

    return { audience, expenseSymbol, field, numberList, registrationRequest, section0, section1 };

}
