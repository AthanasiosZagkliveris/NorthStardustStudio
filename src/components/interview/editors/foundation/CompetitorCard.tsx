/**
 * ONE COMPETITOR CARD (Questions 14): its Type, its Description boxes with K1 to K7, the SWOT with K8 and K9, and the Insights with K10.
 * One part of useFoundationSubsections (moved out whole on 2026-11-09, no change of behaviour): what it reads of the Segment and of the page comes in as `scope`.
 */
import TickField from "../../../controls/TickField.tsx";
import AddButton from "../../../controls/AddButton.tsx";
import { Fragment, ReactNode } from "react";
import { BUSINESS_COMPETITOR_TYPES, BusinessCompetitorValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import CardBody, { type CardField, type CardNote } from "../../cards/CardBody.tsx";
import { BusinessEmpty, BusinessStep, BusinessTicks } from "../../cards/BusinessCardFields.tsx";
import { businessProfileNeedItems, businessSegmentFunctionalItems } from "../../../../framework/engine/answers/AnswerBusinessFoundation.ts";
import RadioChoice from "../../../controls/RadioChoice.tsx";
import RatingScale, { type Rating } from "../../../controls/RatingScale.tsx";
import { withRatingMeaning } from "../../../controls/RatingScaleEnds.tsx";
import RatingScaleGroup from "../../../controls/RatingScaleGroup.tsx";
import { type OtherQuestion, competitorOtherList, competitorOtherSettleAll, competitorOtherTick, competitorOthers, COMPETITOR_CHANNEL_OPTIONS, COMPETITOR_EXPERIENCE_HOW, COMPETITOR_INFO, COMPETITOR_OFFER_OPTIONS, COMPETITOR_RATINGS, COMPETITOR_REACH_OPTIONS, COMPETITOR_SIZE_OPTIONS, COMPETITOR_STAGES, type CompetitorAnswers, type CompetitorQuestionId, REVIEW_PLATFORM_EXAMPLES, competitorAsks, competitorOpenings, competitorRate, competitorRatings, competitorSettle, competitorWording, competitorValueRows, shownOpenings, COMPETITOR_SUBCHANNELS, COMPETITOR_BAND_LINE, bandTone, COMPETITOR_CHANGES, valueProfiles, hardToBeat, reviewPlatformOrder, competitorK10Info, competitorReviewStarts, type CompetitorOffering, competitorWithOffering, competitorOfferTaken, competitorOwnKind, competitorOfferText, COMPETITOR_OFFER_TAKEN_INFO } from "../../../../framework/engine/choices/CompetitorQuestions.ts";
import FittingRadioChoice from "./FittingRadioChoice.tsx";
import { type SegmentQuestion, segmentRowChoice, writtenInRows } from "../../../../framework/engine/choices/SegmentQuestions.ts";
import NumberedListInput from "../../fields/NumberedListInput.tsx";
import { summaryText } from "../../cards/cardSummary.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import { COMPETITOR_TYPE_QUESTIONS, SUBSECTIONS, competitorParts } from "./shared.tsx";
import type { FoundationCardScope } from "./useFoundationSubsections.tsx";
import { competitorKindAsked, competitorKindOptions, competitorKindWording, competitorWhichOptions, competitorOffer, competitorMarketplaces, competitorReviewRows, competitorSubchannelOrder, competitorPriceUnits, competitorChannelOptions, segmentChannelCategoryIds, competitorTypeLines, businessCountSource, competitorPriceRange, competitorPriceSaved, COMPETITOR_PRICE_OFTEN, COMPETITOR_RECURRING_UNITS } from "../../../../framework/engine/choices/CompetitorQuestions.ts";
import { competitorBusinessOf, competitorKindOrder, competitorOfferOrder, competitorReachOrder, effectiveSegmentAnswers, segmentMarketplaceOptions } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { segmentIsBusiness } from "../../../../framework/engine/SegmentContext.ts";
import { loadClassification, loadedClassification, pathOf, schemeKeyOf, shownTitle } from "../../../../framework/engine/ActivityClassification.ts";
import type { InfoPoint } from "../../fields/InfoNote.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import TextBox from "../../../controls/TextBox.tsx";
import OneLabelColumn from "../../cards/OneLabelColumn.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import { labelWithCurrency } from "../../../../framework/engine/financial/Currencies.ts";
import { countryCurrency } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";

/** The card's side labels that stand as wide as their words: its Type's, under the name, and its price's From (demand.css, "A range, From and To"). */
const COMPETITOR_SIDE_LABELS = ".business-card-first-band .business-field-run-compact > .business-field-inline > .business-foundation-label-info > .field-label, .business-demand-range > .business-field-inline:first-child > .field-label, .business-demand-per > .business-field-inline > .field-label";

import { journeySuggestions } from "../../../../framework/engine/JourneySuggestions.ts";

/** Which of the card's questions each box of its Description asks (Questions 14): K1 in Offerings, K2 to K4 in Market, K5 in Customer Acquisition, K6 and K7 in Customer Experience. */
const PART_QUESTIONS: Record<string, CompetitorQuestionId[]> = { offerings: ["k19", "k1", "k17", "k18", "k15", "k16"], market: ["k2", "k3", "k4"], acquisition: ["k5"], experience: ["k6", "k7"] };

export function competitorCard(scope: FoundationCardScope, competitor: BusinessCompetitorValue, index: number): ReactNode {

    const { card, description, disabled, group, groupFold, identity, labelled, remove, segment, segmentEndsUser, segmentIndex, segmentPath, updateSegment } = scope;

    const change = (
    patch: Partial<BusinessCompetitorValue>
    ) => updateSegment(segmentIndex, {
    competitors: segment.competitors.map(
        (candidate, position) => position === index
            ? { ...candidate, ...patch }
            : candidate
    )
    });

    const chosen = BUSINESS_COMPETITOR_TYPES.find(
    type => type.id === competitor.type
    );

    // What this type changes about the questions,
    // if anything.
    const asked = COMPETITOR_TYPE_QUESTIONS[competitor.type] ?? {};

    /* ---- The card's questions (Questions 14): K1 to K10, each in its box or band ---- */
    const whose = segmentPath + ", Competitor " + (index + 1);
    // (The Segment's Offerings, named, as K19 offers them; a direct competitor's offer is taken from the one chosen: competitorWithOffering, P1 and P2.)
    const offerings = segment.offerings.filter(offering => (offering.name ?? "").trim() !== "").map(offering => ({ ...offering, name: offering.name ?? "" })) as (CompetitorOffering & { name: string })[];
    const answers: CompetitorAnswers = competitorWithOffering(competitor.questions ?? {}, competitor.type, offerings);
    const taken = competitorOfferTaken(answers, competitor.type, offerings);
    const ownKind = competitorOwnKind(answers, competitor.type, offerings);
    // (P3: the Offering's own kind is left out for an indirect competitor or a substitute; a saved answer stays shown.)
    const withoutOwn = <T extends { id: string }>(id: "k17" | "k18", list: readonly T[]) => list.filter(option => option.id !== ownKind[id] || (answers[id] ?? []).includes(option.id));
    // A change of answers is settled against the type: a question it does not ask, an option or a row not offered, loses its answer.
    const write = (next: CompetitorAnswers) => change({ questions: competitorSettle(next, competitor.type, offerings) });
    // (K8 reads the buyer's B1: "your buyers" where the Segment has an end user, 2026-11-09.)
    const words = (id: CompetitorQuestionId) => id === "k8" && segmentEndsUser ? competitorWording(competitor.type, id).replace("your customers", "your buyers")
        : id === "k17" ? competitorKindWording(competitor.type, answers) : competitorWording(competitor.type, id);
    // A radio of short options stands in one row, as on the Segment and the Profile.
    const radio = (id: CompetitorQuestionId, options: readonly { id: string; label: string }[]) => segmentRowChoice({ id, label: words(id), box: "demographics", many: false, options } as unknown as SegmentQuestion, options.map(option => ({ ...option })))
    ? <FittingRadioChoice label={words(id)} group={competitor.id + "-" + id} disabled={disabled} value={answers[id]?.[0] ?? ""} onChange={(next) => write({ ...answers, [id]: [next] })} options={options.map(option => ({ ...option }))} />
    : <RadioChoice label={words(id)} group={competitor.id + "-" + id} className="legal-entity-radio-stack" disabled={disabled} value={answers[id]?.[0] ?? ""} onChange={(next) => write({ ...answers, [id]: [next] })} options={options} />;
    const rated = (id: "k6" | "k7" | "k8" | "k9", rows: readonly { id: string; label: ReactNode; name?: string; below?: ReactNode; fixed?: boolean }[], extra: Partial<Parameters<typeof RatingScaleGroup>[0]> = {}) => (
    <RatingScaleGroup
        label={words(id)}
        name={competitor.id + "-" + id}
        rows={rows}
        values={competitorRatings(answers, id)}
        onChange={(row, next) => write(competitorRate(answers, id, row, next))}
        lowLabel={COMPETITOR_RATINGS[id].low}
        highLabel={COMPETITOR_RATINGS[id].high}
        disabled={disabled}
        {...extra}
    />
    );
    // Other (K6; owner 2026-11-16 17:21): ticked, the Foundation's Other -- a numbered list, one name a row, Enter opens the next -- in the group's words
    // column, each named row's rounds beside it in the rounds' column, rated as the listed ones; a name that means a listed platform becomes it.
    const otherFoot = (id: OtherQuestion) => {
        const names = competitorOthers(answers, id);
        const rows = writtenInRows(names);
        const values = competitorRatings(answers, id);
        return (
            <>
                <TickField className="rating-scale-group-label" disabled={disabled} checked={names.length > 0} onChange={(event) => write(competitorOtherTick(answers, id, event.currentTarget.checked))}>
                    Other
                </TickField>
                {names.length > 0 && (
                    <div
                        className="rating-scale-group-list"
                        style={{ gridTemplateRows: "repeat(" + rows.length + ", auto)" }}
                        onBlur={(event) => {
                            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                                const done = competitorOtherSettleAll(answers, id);
                                if (done !== answers) {
                                    write(done);
                                }
                            }
                        }}
                    >
                        <NumberedListInput
                            label={words(id) + " Other"}
                            items={rows}
                            autoFocusFirst={rows.every(row => !row.trim())}
                            disabled={disabled}
                            onChange={(items, origins) => write(competitorOtherList(answers, id, items, origins))}
                        />
                        {rows.map((row, at) => row.trim()
                            ? (
                                <div key={"other-" + at} className="rating-scale-group-list-point" style={{ gridRow: at + 1 }}>
                                    <RatingScale
                                        label={row.trim()}
                                        name={competitor.id + "-" + id + "-other-" + at}
                                        value={values["other-" + at]}
                                        onChange={(next) => write(competitorRate(answers, id, "other-" + at, next))}
                                        disabled={disabled}
                                    />
                                </div>
                            )
                            : <span key={"other-" + at} className="rating-scale-group-list-point" style={{ gridRow: at + 1 }} aria-hidden="true" />)}
                    </div>
                )}
            </>
        );
    };
    // K6: the platforms in the order of the App User's industry and country (L18); a platform ticked before stays shown.
    const platforms = reviewPlatformOrder(identity?.country ?? "", identity?.activityCode ?? "");
    // (K6 starts from K5: competitorReviewStarts.)
    const reviewed = competitorReviewStarts(answers);
    // (Marketplace first where the Segment buys on one; the platforms K1 rules out not offered: competitorReviewRows, the Competitor card plan.)
    const platformRows = competitorReviewRows(platforms, answers, segment.questions.setting ?? []);
    // (The Profiles' needs, for the needs this competitor leaves: the competitor cards proposal, C6.)
    const context = { profiles: segment.profiles.map(profile => profile.questions ?? {}), others: segment.competitors.filter(other => other.id !== competitor.id).map(other => other.questions ?? {}), reach: segment.questions.reach?.[0], needs: businessProfileNeedItems(segment) };
    // K8 (Questions 14; owner, 2026-11-04): every value, the Profiles' highest rated first, each chosen value with a band of one colour, darker the more
    // Profiles chose it (bandTone: the count only).
    const valueRows = competitorValueRows(context).map(value => ({ ...value, tone: bandTone(valueProfiles(value.id, context)) }));
    const valuesBanded = valueRows.some(row => row.tone > 0);
    // K9: the Segment's changes, those it ticks first (no band: no Segment or Profile answer chooses a change directly; owner, 2026-11-04).
    const ticked = segment.questions.trends ?? [];
    const changeRows = [...COMPETITOR_CHANGES.filter(entry => ticked.includes(entry.id)), ...COMPETITOR_CHANGES.filter(entry => !ticked.includes(entry.id))];
    // K10: the openings, from the answers above; a tick no longer offered goes.
    const openings = competitorOpenings(answers, competitor.type, context);
    const openingTicks = (answers.k10 ?? []).filter(id => openings.some(opening => opening.id === id));
    // THE TYPE'S "i" FOR THIS BUSINESS (the competitor cards proposal, C1 and C4): each definition, then its line in the founder's terms, and where the country
    // counts its direct competitors. The activity's title once its register has loaded (it loads with the Legal Entity, else here for the next draw).
    const schemeKey = schemeKeyOf(identity?.country ?? "");
    const scheme = loadedClassification(schemeKey);
    if (!scheme && identity?.activityCode) {
        void loadClassification(schemeKey).catch(() => undefined);
    }
    const activityItem = scheme && identity?.activityCode ? pathOf(scheme, identity.activityCode).slice(-1)[0] : undefined;
    const typeLines = competitorTypeLines(competitorBusinessOf(segment, identity, activityItem ? shownTitle(activityItem.title) : undefined));
    const countSource = businessCountSource(identity?.country ?? "");
    const typeInfo: InfoPoint[] = [
        ...SUBSECTIONS.competitors.type.flatMap((point, at) => {
            const line = typeLines[BUSINESS_COMPETITOR_TYPES[at].id as keyof typeof typeLines];
            return line ? [point, line] : [point];
        }),
        ...(countSource ? [{ title: "Count direct competitors", source: countSource }] : [])
    ];
    const controls: Record<CompetitorQuestionId, () => ReactNode> = {
    // K17 and K18 (the plan "Competitor card: what they offer, described as your Offerings are"): the Offering's own lists, every option offered, the kinds your
    // Offerings of that Type chose first, then for a direct competitor the kinds your activity code names (competitorKindOrder). K1: your Offerings' Types first
    // for a direct competitor (competitorOfferOrder).
    k17: () => radio("k17", competitorKindOrder(withoutOwn("k17", competitorKindOptions(answers)), competitor.type, answers, segment, identity, "o31")),
    k18: () => radio("k18", competitorKindOrder(withoutOwn("k18", competitorWhichOptions(answers)), competitor.type, answers, segment, identity, "o32")),
    // K19 (P1): the Segment's Offerings by name; one Offering is a record (OptionPicker, Design 2: one option is a record).
    k19: () => <OptionPicker label={words("k19")} hug disabled={disabled} options={offerings.map(offering => offering.name)}
        value={offerings.find(offering => offering.id === answers.k19?.[0])?.name ?? ""}
        onChange={(next) => { const picked = offerings.find(offering => offering.name === next); if (picked) { write({ ...answers, k19: [picked.id] }); } }} />,
    // K1 of a direct competitor with its Offering (P2): the Type, kind and which in one record.
    k1: () => taken ? <OptionPicker label={words("k1")} hug disabled={disabled} options={[competitorOfferText(answers)]} value={competitorOfferText(answers)} onChange={() => undefined} /> : <FittingRadioChoice label={words("k1")} group={competitor.id + "-k1"} disabled={disabled} value={answers.k1?.[0] ?? ""} onChange={(next) => write({ ...answers, k1: [next] })} options={competitorOfferOrder(COMPETITOR_OFFER_OPTIONS, competitor.type, segment)} />,
    // K15 (owner, 2026-11-18 03:08: "Build K15 and P7 now"; Questions 20, 12.2): From and To in the organisation's currency (no "Not known yet" box: owner, 2026-12-09,
    // round 3), and Per (owner, 2026-12-15, superseding round 3's "no per line": a range per order beside a price per piece misled).
    // The competitor's own facts: never compared with the founder's price.
    k15: () => {
        const range = competitorPriceRange(answers);
        const currency = countryCurrency(identity?.country ?? "");
        const amount = (key: "from" | "to", label: string) => (
            <CardBody key={key} parts={[{ field: labelWithCurrency(label, currency), inline: true, by: "business", control: <>
                <NumberCell
                    className="business-demand-number"
                    limits={NUMBER_LIMITS.competitorPrice}
                    aria-label={label + ", " + words("k15") + ", " + whose}
                    placeholder="e.g. 40"
                    disabled={disabled}
                    value={range[key]}
                    onChange={(event) => {
                        const next = limitedNumberText(event.target.value, range[key], NUMBER_LIMITS.competitorPrice);
                        write({ ...answers, k15: competitorPriceSaved({ ...range, [key]: next }) });
                    }}
                />
            </> }]} />
        );
        return (
            <>
                {/* (From and To on one row, each its label beside its cell (owner, 2026-11-18 12:41 and 18:01: "From - To: place the fields horizontally, next to
                    each other").) */}
                <div className="business-demand-fields business-demand-range">
                    {amount("from", "From")}
                    {amount("to", "To")}
                </div>
                {/* (WHAT THE PRICE IS PER (owner, 2026-12-15 08:33 UTC+2): the units an Offering's price is per, so a range is only set beside a price per the same
                    unit; under the range, as the stream card's Per stands under its Price.) */}
                <div className="business-demand-fields business-demand-per">
                <CardBody parts={[{ field: "Per", inline: true, by: "business", control: (
                    <OptionPicker
                        label={"Per, " + words("k15") + ", " + whose}
                        hug
                        options={((units) => range.per && !units.includes(range.per) ? [...units, range.per] : units)(competitorPriceUnits(answers.k1?.[0] ?? "", identity?.country ?? "", [answers.k17?.[0], answers.k18?.[0]].filter(Boolean).join(":")))}
                        disabled={disabled}
                        value={range.per}
                        placeholder="Unit"
                        onChange={(next) => write({ ...answers, k15: competitorPriceSaved({ ...range, per: next, often: COMPETITOR_RECURRING_UNITS.includes(next) ? range.often || "month" : "", perOther: next === "Other" ? range.perOther : "" }) })}
                    />
                ) }]} />
                {/* (A UNIT OF ITS OWN, NAMED (the price proposal's P2; owner's pick 2026-12-15 09:32 UTC+2): as the stream card's Unit Name, so "square foot" meets
                    "square foot".) */}
                {range.per === "Other" && (
                    <CardBody parts={[{ field: "Unit Name", inline: true, by: "business", control: (
                        <TextBox
                            className="interview-input"
                            aria-label={"Unit name, " + words("k15") + ", " + whose}
                            placeholder="e.g. square foot"
                            disabled={disabled}
                            value={range.perOther}
                            onChange={(event) => write({ ...answers, k15: competitorPriceSaved({ ...range, perOther: event.target.value }) })}
                        />
                    ) }]} />
                )}
                {/* (HOW OFTEN (P1): only for a unit paid again and again, as a seat or a subscription is: once, a month or a year.) */}
                {COMPETITOR_RECURRING_UNITS.includes(range.per) && (
                    <CardBody parts={[{ field: "How Often", inline: true, by: "business", control: (
                        <OptionPicker
                            label={"How often, " + words("k15") + ", " + whose}
                            hug
                            options={COMPETITOR_PRICE_OFTEN.map(entry => entry.label)}
                            disabled={disabled}
                            value={COMPETITOR_PRICE_OFTEN.find(entry => entry.id === range.often)?.label ?? ""}
                            placeholder="Select"
                            onChange={(next) => write({ ...answers, k15: competitorPriceSaved({ ...range, often: COMPETITOR_PRICE_OFTEN.find(entry => entry.label === next)?.id ?? "" }) })}
                        />
                    ) }]} />
                )}
                </div>
                {/* (From's cell starts where the Type's does: the card's side labels share one column, the widest of their words (owner, 2026-12-09: "Their
                    cells need alignment"; Design 2 s11, "A card's cells start at one left edge").) */}
                <OneLabelColumn labels={COMPETITOR_SIDE_LABELS} />
            </>
        );
    },
    // K16 (owner, 2026-11-20 23:44 UTC+2: "they should be compared according the profile's needs and answers"; Questions 14, K16; Questions 20, 15.3): ticks of the needs the
    // Segment's Profiles name, the same items an Offering ticks under Functional Needs Addressed, saved by their ids (the same words on two Profiles are one item).
    k16: () => {
        const needs = businessSegmentFunctionalItems(segment);
        if (needs.length === 0) {
            return <BusinessEmpty>Add Functional Needs to a Customer Profile first, then choose them here.</BusinessEmpty>;
        }
        const met = answers.k16 ?? [];
        return (
            <BusinessTicks
                name={words("k16") + ", " + whose}
                disabled={disabled}
                options={needs.map(item => ({ id: item.ids[0], label: item.text }))}
                chosen={needs.filter(item => item.ids.some(id => met.includes(id))).map(item => item.ids[0])}
                onChange={(next) => {
                    const itemIds = new Set(needs.flatMap(item => item.ids));
                    const kept = met.filter(entry => !itemIds.has(entry));
                    const ticked = needs.filter(item => next.includes(item.ids[0])).flatMap(item => item.ids);
                    write({ ...answers, k16: [...kept, ...ticked] });
                }}
            />
        );
    },
    // K2: the Segment's own reach first, as every type serves the same customers (Questions 2, 3.1; competitorReachOrder).
    k2: () => radio("k2", competitorReachOrder(COMPETITOR_REACH_OPTIONS, segment)),
    k3: () => radio("k3", COMPETITOR_SIZE_OPTIONS),
    k4: () => (
        <RatingScale
            label={words("k4")}
            name={competitor.id + "-k4"}
            disabled={disabled}
            value={answers.k4?.[0] ? Number(answers.k4[0]) as Rating : undefined}
            onChange={(next) => write(next ? { ...answers, k4: [String(next)] } : Object.fromEntries(Object.entries(answers).filter(([key]) => key !== "k4")))}
            lowLabel={COMPETITOR_RATINGS.k4.low}
            highLabel={COMPETITOR_RATINGS.k4.high}
        />
    ),
    // K5 (owner, 2026-11-04): each channel a tick in the left half; once ticked, a dropdown of its sub-channels in the right half (the Rating
    // Scale's horizontal rule), the "+" in the card's x column adding one more row under it, each added row with its x. The lists are the
    // Profile's own (C2 to C4), so they compare with the customers; a sub-channel chosen in one row is not offered in another.
    k5: () => {
        const channels = answers.k5 ?? [];
        // (The Segment's channel groups first, then the others: competitorChannelOptions; owner, 2026-11-17. Only those of the channels its answers make:
        // segmentChannelCategoryIds, owner, 2026-12-24.)
        const segmentCategories = segmentChannelCategoryIds(journeySuggestions(segment, identity));
        // (Where they sell (K2) leads inside each group: the competitor cards proposal, C5.)
        const channelOptions = competitorChannelOptions(segmentCategories, answers.k2?.[0] ?? "");
        const subsOf = (channel: string) => (answers["k5-sub"] ?? []).filter(entry => entry.startsWith(channel + ":")).map(entry => entry.slice(channel.length + 1));
        const setSubs = (channel: string, list: readonly string[]) => write({ ...answers, "k5-sub": [...(answers["k5-sub"] ?? []).filter(entry => !entry.startsWith(channel + ":")), ...list.filter(Boolean).map(id => channel + ":" + id)] });
        return (
            <div className="business-competitor-channels" role="group" aria-label={words("k5")}>
                {channelOptions.map(channel => {
                    const on = channels.includes(channel.id);
                    // (Marketplace: the Segment's own list with its filters, a saved one kept: segmentMarketplaceOptions.)
                    // (No app store for a physical product; the Profiles' own ticks first: competitorMarketplaces, competitorSubchannelOrder, the Competitor card plan.)
                    // (The other lists by their main offer, the Segment's kind and its customers' own answers; an indirect competitor's marketplaces follow only the
                    // customers: the Competitor drop-downs plan, owner's go 2026-12-24 17:18 UTC+2.)
                    const list = !on ? undefined : channel.id === "marketplace"
                        ? competitorMarketplaces(segmentMarketplaceOptions(segment, identity, subsOf(channel.id), { offer: competitorOffer(answers), indirect: competitor.type === "indirect", kind: [answers.k17?.[0], answers.k18?.[0]].filter(Boolean).join(":") }), answers, subsOf(channel.id))
                        : competitorSubchannelOrder(channel.id, COMPETITOR_SUBCHANNELS[channel.id] ?? [], segment.profiles.map(profile => profile.questions ?? {}),
                            { offer: competitorOffer(answers), business: segmentIsBusiness(segment), segment: effectiveSegmentAnswers(segment, identity) });
                    const chosen = subsOf(channel.id);
                    // One dropdown to start with; each chosen sub-channel keeps its row.
                    const rows = chosen.length > 0 ? chosen : [""];
                    const picker = (id: string, at: number) => list && (
                        <OptionPicker
                            label={channel.label + ", which one" + (rows.length > 1 ? " " + (at + 1) : "")}
                            options={list.filter(option => option.id === id || !chosen.includes(option.id)).map(option => option.label)}
                            disabled={disabled}
                            value={list.find(option => option.id === id)?.label ?? ""}
                            onChange={(next) => {
                                const picked = list.find(option => option.label === next)?.id;
                                if (picked) {
                                    setSubs(channel.id, rows.map((entry, position) => position === at ? picked : entry));
                                }
                            }}
                        />
                    );
                    return (
                        <Fragment key={channel.id}>
                            {channel.heading && <span className="field-group-title business-tick-heading" role="presentation">{channel.heading}</span>}
                            <TickField
                                className="business-foundation-tick business-competitor-channel"
                                aria-label={words("k5") + ": " + channel.label}
                                disabled={disabled}
                                checked={on}
                                onChange={(event) => write({ ...answers, k5: event.currentTarget.checked ? COMPETITOR_CHANNEL_OPTIONS.map(option => option.id).filter(id => id === channel.id || channels.includes(id)) : channels.filter(id => id !== channel.id) })}
                            >
                                <span className="business-foundation-tick-label">{channel.label}</span>
                            </TickField>
                            {list && (
                                <>
                                    <div className="business-competitor-subchannel">{picker(rows[0], 0)}</div>
                                    <div className="business-competitor-subchannel-step">
                                        {chosen.length > 0 && chosen.length < list.length && (
                                            <AddButton shape="box" small aria-label={"Add another " + channel.label + " choice"} disabled={disabled} onClick={() => {
                                                const free = list.find(option => !chosen.includes(option.id));
                                                if (free) {
                                                    setSubs(channel.id, [...chosen, free.id]);
                                                }
                                            }} />
                                        )}
                                    </div>
                                    {rows.slice(1).map((id, index) => (
                                        <Fragment key={channel.id + "-" + id}>
                                            <div className="business-competitor-subchannel">{picker(id, index + 1)}</div>
                                            <div className="business-competitor-subchannel-step">
                                                <BusinessStep kind="remove" what={channel.label + " choice"} disabled={disabled} onClick={() => setSubs(channel.id, chosen.filter((_entry, position) => position !== index + 1))} />
                                            </div>
                                        </Fragment>
                                    ))}
                                </>
                            )}
                        </Fragment>
                    );
                })}
            </div>
        );
    },
    k6: () => (
        <>
            {rated("k6", platformRows, {
                selectable: true,
                selected: reviewed,
                onSelect: (row, on) => write({ ...answers, k6: on ? [...reviewed, row] : reviewed.filter(entry => entry !== row) }),
                foot: otherFoot("k6")
            })}
        </>
    ),
    k7: () => rated("k7", COMPETITOR_STAGES),
    k8: () => rated("k8", valueRows),
    k9: () => rated("k9", changeRows),
    k10: () => (
        <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={words("k10")}>
            <BusinessTicks name={words("k10")} disabled={disabled} options={shownOpenings(openings, openingTicks)} chosen={openingTicks} max={3} onChange={(next) => write({ ...answers, k10: next })} />
        </div>
    )
    };
    const INFO: Partial<Record<CompetitorQuestionId, readonly string[]>> = {
    ...(taken ? { k1: COMPETITOR_OFFER_TAKEN_INFO } : {}),
    k6: [...COMPETITOR_INFO.k6, ...REVIEW_PLATFORM_EXAMPLES],
    k8: valuesBanded ? [...COMPETITOR_INFO.k8, COMPETITOR_BAND_LINE] : COMPETITOR_INFO.k8,
    // (A crowded market, How crowded is your market? 4 or 5: its line; competitorK10Info.)
    k10: [...competitorK10Info(segment.questions.competition?.[0]), ...hardToBeat(competitor.name, answers, context)]
    };
    /** One question: its words (by type) with its "i" (and its limit) over its control. */
    const question = (id: CompetitorQuestionId): CardField => ({
        field: words(id),
        pair: true,
        fullList: true,
        info: id in COMPETITOR_RATINGS ? withRatingMeaning(INFO[id] ?? COMPETITOR_INFO[id], COMPETITOR_RATINGS[id as keyof typeof COMPETITOR_RATINGS]) : [...(INFO[id] ?? COMPETITOR_INFO[id])],
        infoLead: id in COMPETITOR_RATINGS,
        labelNote: id === "k10" ? <span className="business-foundation-tick-note">3 max</span> : undefined,
        control: controls[id]()
    });
    /**
     * A question standing alone in a group (K8 to K10): its bands straight under the group's title band, as the Profile's Needs are (one band pattern on every card: the first
     * band untinted, the next tinted, the Notes the next tint). Not in a box: a box's first band is its own title band.
     */
    const band = (content: CardField | null, note: CardNote) => (
        <CardBody parts={[{ single: [
            content && { band: [content], key: "question" },
            { band: [note], key: "notes", note: true, tint: !!content }
        ] }]} />
    );

    return card(
    {
        kind: "Competitor",
        ariaPrefix: segmentPath,
        number: index + 1,
        name: competitor.name,
        onName: (next) => change({ name: next }),
        key: competitor.id,
        summary: summaryText(
            chosen?.label
        ),
        // The five Types, each shown with the explanation the specification gives it. Under the name, from its box's edge.
        headRow: labelled(
            "Type",
            <OptionPicker
                label={segmentPath + ", Competitor " + (index + 1) + " type"}
                hug
                options={BUSINESS_COMPETITOR_TYPES.map(
                    type => type.label
                )}
                disabled={disabled}
                value={chosen ? chosen.label : ""}
                onChange={(next) => change({
                    type: BUSINESS_COMPETITOR_TYPES.find(
                        type => type.label === next
                    )?.id ?? ""
                })}
            />,
            typeInfo
        ),
        actions: segment.competitors.length > 1 &&
            remove(
                "Competitor " + (index + 1),
                () => updateSegment(segmentIndex, {
                    competitors: segment.competitors.filter(
                        (_candidate, position) =>
                            position !== index
                    )
                })
            )
    },
    <>

        {/* What this TYPE of competitor is asked (Questions 14, K1 to K7, COMPETITOR_TYPE_QUESTIONS for the boxes): each box asks its questions as bands and keeps its built text as the note. */}
        {description(
            whose,
            competitorParts(competitor.type).map(part => {
                const questions = (PART_QUESTIONS[part.id] ?? []).filter(id => competitorAsks(competitor.type, id, { stage: identity?.stage }) && (id !== "k19" || offerings.length > 0) && (id !== "k17" && id !== "k18" || (!taken && competitorKindAsked(competitor.type, id, answers)))).map(id => <CardBody key={id} parts={[question(id)]} />);
                return {
                    ...part,
                    extra: part.id === "experience" ? [COMPETITOR_EXPERIENCE_HOW] : part.extra,
                    questions,
                    note: true,
                    level: 4,
                    weight: 2 + questions.length * 4
                };
            }),
            competitor.description,
            (next) => change({ description: next }),
            true,
            undefined,
            groupFold(competitor.id, "Description", whose),
            true
        )}


        {group("SWOT Analysis", <>

        {/* K8, one band over Strengths and Weaknesses; K9, one over Opportunities and Threats (Questions 14): the built boxes stay as the notes. */}
        {/* One Notes under each rating (owner, 2026-11-05): what no rating says, kept under `strengths` and `opportunities`. */}
        {band(question("k8"), {
            note: "Notes",
            bare: true,
            fieldId: "strengths and weaknesses notes",
            ariaLabel: whose + " strengths and weaknesses notes",
            disabled,
            value: competitor.strengths,
            onChange: (next: string) => change({ strengths: next })
        })}

        {band(question("k9"), {
            note: "Notes",
            bare: true,
            fieldId: "opportunities and threats notes",
            ariaLabel: whose + " opportunities and threats notes",
            disabled,
            value: competitor.opportunities,
            onChange: (next: string) => change({ opportunities: next })
        })}

        </>, undefined, groupFold(competitor.id, "SWOT Analysis", whose))}

        {/* What the SWOT above it was for, so
            it is titled like the SWOT rather
            than labelled like one more field
            inside it. K10 above the text: openings drawn from the answers above (Questions 14). */}
        {/* "Insights" (2026-11-09): the Differentiation is the Segment's, once, under its Competitors (K14); the Business Plan's table says Insights too. */}

        {group(
            "Insights",
            // K10 untinted under the title band, then the Insights in a Notes field, the note band, the next tint (owner, 2026-11-10: "replace the free text
            // to a Note field. It does not need Add to text option").
            band(openings.length > 0 ? question("k10") : null, {
                note: "Notes",
                bare: true,
                fieldId: "insights notes",
                ariaLabel: whose + " insights",
                disabled,
                value: competitor.insights,
                onChange: (next: string) => change({ insights: next })
            }),
            asked.insights === undefined
                ? SUBSECTIONS.competitors.insights
                : [asked.insights],
            // A section band as the Description's and the SWOT's (owner, 2026-11-04), with their fold.
            groupFold(competitor.id, "Insights", whose)
        )}

    </>
    );

}
