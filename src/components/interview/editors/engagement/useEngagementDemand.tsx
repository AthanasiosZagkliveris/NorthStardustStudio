import { Fragment } from "react";
import { openChannelCard } from "../../tiles/openChannel.ts";
import SourceNote from "../../fields/SourceNote.tsx";
/**
 * THE DEMAND AND CONVERSION of each Offering.
 * One part of BusinessEngagementEditor (see BusinessEngagementEditor.tsx): what it needs of the parts before it comes in as `earlier`; what the parts after it need goes out.
 */
import { offeringLimitsOf } from "../../../../framework/engine/capability/activityHours.ts";
import CardBody from "../../cards/CardBody.tsx";
import CardBoxes, { type CardBox } from "../../cards/CardBoxes.tsx";
import { AutoDraft } from "../../fields/useAutoDraft.ts";
import NumberCell from "../../../controls/NumberCell.tsx";
import FieldLabel from "../../../controls/FieldLabel.tsx";
import { BUSINESS_CHANNEL_ALL_OFFERINGS, BusinessCustomerSegmentValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { DEMAND_SOURCES, DemandSource, DemandValue, createDemand, createDemandSource, demandChannelIds, demandResult, demandBasisDraft, limitWords } from "../../../../framework/engine/DemandCapacity.ts";
import { BusinessAddButton, BusinessEmpty, BusinessTickOption } from "../../cards/BusinessCardFields.tsx";
import InfoNote, { InfoPoint, InfoText } from "../../fields/InfoNote.tsx";
import CardLinkLine from "../../cards/CardLinkLine.tsx";
import FoldList from "../../fields/FoldList.tsx";
import { NUMBER_LIMITS, NumberLimit, limitedNumberText, numberStep } from "../../fields/numberInput.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import StrategyTextArea from "../../fields/StrategyTextArea.tsx";
import FoldArrow from "../../fields/FoldArrow.tsx";
import { DEMAND_COUNT_LIMITS, SECTIONS, DEMAND_BUY_ONCE, DEMAND_BUY_MONTHLY, DEMAND_BUYING_HELP, DEMAND_BY_FIGURE, DEMAND_BY_CALCULATION, DEMAND_BY_PLACE, DEMAND_CALCULATION_HELP, DEMAND_SOURCE_CHANNEL_HELP, DEMAND_ASSUMPTIONS_PLACEHOLDER, DEMAND_SOURCE_FORMULA_HELP, DEMAND_ACTIVE_CLIENTS_HELP, DEMAND_MONTHS_TO_NORMAL_HELP, capitalized, channelChoices } from "../BusinessEngagementModel.ts";
import { offeringStartsById } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { demandSourceOf, demandSuggestions, funnelIsTrial, monthsToClose } from "../../../../framework/engine/JourneySuggestions.ts";
import { BusinessStep } from "../../cards/BusinessCardFields.tsx";
import { DEMAND_BLOCK_HELP } from "./shared.tsx";
import { EngagementCard, EngagementSection, useSectionFolds } from "./EngagementCard.tsx";
import type { useEngagementState } from "./useEngagementState.tsx";
import type { useEngagementChannelBoxes } from "./useEngagementChannelBoxes.tsx";
import type { useEngagementRelationships } from "./useEngagementRelationships.tsx";
import { demandFieldShown, directCompetitors, marketShareLine, REPEAT_FREQUENCIES, placeKey, EVENT_FIGURE, GIFT_FIGURE, GROWTH_FIGURE, GROWTH_HELP, VISITORS_OF_SEGMENT } from "../../../../framework/engine/DemandCapacity.ts";
import { salesWays, salesWaysLine } from "../../../../framework/engine/financial/salesWays.ts";
import { monthsLine, offeringDemandPattern } from "../../../../framework/engine/financial/demandPattern.ts";
import { yearPeriods } from "../../../../framework/engine/legal/YearPeriods.ts";
import { closedMonths } from "../../../../framework/engine/capability/closedWeeks.ts";
import { effectiveOfferingAnswers, effectiveSegmentAnswers } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { segmentIsBusiness } from "../../../../framework/engine/SegmentContext.ts";
import { channelsMonthlyCost } from "../../../../framework/engine/channels/ChannelResources.ts";
import { moneyText } from "../../../../framework/engine/export/ExportRenderers.ts";
import { eventRuns, isEventChannel, isGiftChannel } from "../../../../framework/engine/financial/eventSales.ts";

type Earlier = ReturnType<typeof useEngagementState> & ReturnType<typeof useEngagementChannelBoxes> & ReturnType<typeof useEngagementRelationships>;

export function useEngagementDemand(earlier: Earlier) {

    const { cards, currency, capabilityValue, disabled, engagement, folds, identity, onChange, onOpenFinancialFoundation, openFoundationAt, segmentOf, segments } = earlier;
    // (The folds of the floating card's sections: open until folded.)
    const sectionFold = useSectionFolds();

    /* ---------- Sales Forecast ---------- */

    /**
     * What is recorded about how one Offering's customers come, or an
     * empty answer. Keyed by the Offering alone: an Offering belongs to
     * one Segment, so its id is enough. Not recorded yet, Customers Buy
     * starts from the Offering's O3 on Page 1 (offeringStarts), saved
     * with the first thing written here; what is recorded wins.
     */
    function demandOf(offeringId: string): DemandValue {
        // HOW ITS CUSTOMERS BUY IS THE OFFERING'S TERMS (O3; owner, 2026-11-13 16:50): a subscription, licence, pay as they go or monthly retainer is bought every
        // month until they cancel, any other term one sale at a time (offeringStarts); asked here only where the terms say neither.
        const recurring = offeringStartsById(segments, offeringId, identity).recurring;
        return { ...(engagement.demand[offeringId] ?? createDemand()), ...(recurring !== undefined ? { recurring } : {}) };
    }
    /* The whole engagement is spread, so the Segments' channels and
       relationships are carried through every demand edit. */
    function updateDemand(offeringId: string, patch: Partial<DemandValue>) {
        onChange({
            ...engagement,
            demand: {
                ...engagement.demand,
                [offeringId]: { ...demandOf(offeringId), ...patch }
            }
        });
    }
    /**
     * The Sales Forecast group under one Offering's relationship:
     * how the Offering is bought, the sources its customers come from
     * (each with a figure, or a calculation), the Expected Sales they
     * add up to, the channels that bring them and what it rests on.
     *
     * All of it is optional. With no source, Sustainability
     * asks for the Offering's volume directly.
     */
    function demandFor(
        segment: BusinessCustomerSegmentValue,
        offeringId: string,
        offeringLabel: string,
        /** As a floating card (opened from its tile in the Sales Forecast dialog): always open, its title with no fold arrow. */
        asCard = false,
        /**
         * THE OFFERING'S DIALOG OF CARDS (owner, 2026-11-13 16:12: "Make the offering tiles, as a dialogue card, with each Source as an individual Nested Tile"):
         * "expected", the Offering's own card -- how its customers buy, its Expected Sales --; a source's id, that source's card.
         */
        part?: string
    ) {

        const demand = demandOf(offeringId);

        const result = demandResult(demand, engagement.demand, [], eventRuns(capabilityValue).perYear);

        /* Folded with the same arrow as the page's sections; folded,
           its head still says what it gives. Unlike the structural
           sections, this starts OPEN (`useItemFolds(true)`). */
        const foldKey = "demand-" + offeringId;
        const open = asCard || folds.isOpen(foldKey);

        /* THE CHOICES NARROWED BY THE EARLIER ANSWERS (owner, 2026-11-13 13:56: "could the Customer Source, and channel options be auto generated by the previous
           answers? Or could be narrowed down from the total list?"): From your answers, a source's Channel lists the Segment's channels that serve this Offering, and
           its Customer Source the kind its channel's customers come by (demandSourceOf: a website or social media a sales funnel, a shop or market walk-in, a
           referral channel referrals). Always narrowed, the All choice gone (owner, 2026-11-16 16:38). What a source holds is always listed. */
        const servingChannels = segmentOf(segment.id).channels.filter(channel => channel.offerings.includes(BUSINESS_CHANNEL_ALL_OFFERINGS) || channel.offerings.includes(offeringId));
        // (Both ways: a source's kind narrows its channels to those whose customers come so -- a sales funnel the online channels, a walk-in the places, referrals the
        // referral channels; repeat customers, contracts and other kinds any channel --, as its channel narrows its kind; owner, 2026-11-14 11:15.)
        const NARROWED_KINDS = ["funnel", "marketplace", "referrals"];
        const channelOptionsFor = (held: string, kind = ""): BusinessTickOption[] => channelChoices(
            segmentOf(segment.id).channels.filter(channel => channel.id === held || (servingChannels.includes(channel)
                && (!NARROWED_KINDS.includes(kind) || demandSourceOf(channel.category, channel.name) === kind)))
        );

        /* A client on a subscription stays rather than buys again:
           repeat customers are offered only for one-off sales. */
        const available = DEMAND_SOURCES.filter(type =>
            !(demand.recurring && type.oneOffOnly)
        );
        // (Every channel of the Segment: a source card's Links read their names from it.)
        const channelOptions: BusinessTickOption[] = channelChoices(segmentOf(segment.id).channels);
        const channelOf = (channelId: string) => segmentOf(segment.id).channels.find(channel => channel.id === channelId);
        const availableFor = (source: DemandSource) => {
            const channel = channelOf(source.channelId);
            return !channel ? available : available.filter(type => type.id === source.type || type.id === demandSourceOf(channel.category, channel.name));
        };

        const perMonth = demand.recurring ? " new a month" : " a month";

        /* The folded figure's "i": the one the same figure carries
           open -- the steady level of active clients for a
           subscription, or the formula of the one CALCULATED source
           the sales come from. A sum of several sources, or an
           entered figure, has no single formula to show. */
        const countedSources = demand.sources.filter(source => {
            const type = DEMAND_SOURCES.find(entry => entry.id === source.type);
            const part = result.sources.find(entry => entry.id === source.id);
            return type !== undefined &&
                !(demand.recurring && type.oneOffOnly) &&
                part?.expected !== null && part?.expected !== undefined;
        });
        const onlySource = countedSources.length === 1 ? countedSources[0] : null;
        const onlyType = onlySource
            ? DEMAND_SOURCES.find(entry => entry.id === onlySource.type)
            : undefined;
        const foldedInfo: InfoPoint[] | undefined = result.recurring
            ? DEMAND_ACTIVE_CLIENTS_HELP
            : onlySource?.calculate && onlyType && onlyType.fields.length > 0
                ? DEMAND_SOURCE_FORMULA_HELP[onlyType.id]
                : undefined;

        function changeSource(sourceId: string, patch: Partial<DemandSource>) {
            updateDemand(offeringId, {
                sources: demand.sources.map(source =>
                    source.id === sourceId ? { ...source, ...patch } : source
                )
            });
        }

        function numberField(
            label: string,
            help: string | readonly string[],
            ariaLabel: string,
            placeholder: string,
            value: string,
            onValue: (next: string) => void,
            limits: NumberLimit,
            side = false,
            paired = false
        ) {
            // (A count of the Code step stands in one step with the Estimated picker above it, the Date step that holds "Enter a figure" (owner, 2026-12-11, the
            // Visitors card: "Make the cells equal size"; Design 2 s4, "Cells paired in one step").)
            const pairStep = paired && numberStep(limits) === "code";
            return (
                <CardBody key={label} parts={[{ field: label, info: typeof help === "string" ? (help === "" ? undefined : [help]) : [...help], side: side, by: "business", control: <>
                    <NumberCell
                        limits={limits}
                        cellStep={pairStep ? "date" : undefined}
                        stepShared={pairStep ? "estimated" : undefined}
                        className="business-demand-number"
                        aria-label={ariaLabel}
                        placeholder={placeholder}
                        disabled={disabled}
                        value={value}
                        onChange={(event) => onValue(limitedNumberText(event.target.value, value, limits))}
                    />
                </> }]} />
            );
        }

        function sourceCard(source: DemandSource, index: number, asBox = false, own = false) {

            const type = DEMAND_SOURCES.find(entry => entry.id === source.type);
            const what = "customer source " + (index + 1) + " for " + offeringLabel;
            const calculated = (source.calculate || type?.alwaysCalculated === true) && (type?.fields.length ?? 0) > 0;
            const part = result.sources.find(entry => entry.id === source.id);
            const excluded = demand.recurring && type?.oneOffOnly === true;

            const counted = !excluded && part?.expected !== null && part?.expected !== undefined;

            // (A SOURCE AT 0 says so, and keeps its x even where the answers made it: Questions 17, 7.5, approved 2026-12-15, C6.)
            const none = counted && part!.expected === 0;
            /* Why a source is not counted, when it needs saying. */
            const note = excluded
                ? "Not counted: a client who buys every month keeps buying as a staying client."
                : none
                    ? "Adds no sales."
                : !counted && type?.id === "repeat" && calculated
                    ? "Repeat purchases come from the customers the other sources bring: complete one of them first."
                : !counted && type?.id === "recommended"
                    ? "The recommended come from the customers the other sources bring: complete one of them first."
                    : "";

            /* THE SOURCE'S PIECES, laid out as the page's block lays them (a head, four columns, the basis) or, on the floating card, as a box of bands. */
            const figure = type && (
                <span className="business-demand-figure">
                    <span className={"business-demand-pill" + (counted ? "" : " business-demand-pill-pending")}>
                        {counted ? "About " + part!.expected + perMonth : "Not counted yet"}
                    </span>
                    {/* The formula behind a CALCULATED result, once it counts: an entered figure has none to show. */}
                    {counted && calculated && DEMAND_SOURCE_FORMULA_HELP[type.id] && (
                        <InfoNote
                            label={type.label + " result"}
                            points={DEMAND_SOURCE_FORMULA_HELP[type.id]}
                        />
                    )}
                </span>
            );
            // (On the source's own card, the result as a row: its words alone as the value, its formula's "i" beside its label like every row's; owner, 2026-12-06,
            // the "i" stood after the value.)
            // (Its label says "a Month" (C8, one term): the value is the figure alone.)
            // (An event place's sales come in the event's month (S7): the value adds what each event sells, so the figure typed shows its effect.)
            const resultValue = type && (
                <span className="business-demand-figure">
                    <span className={"business-demand-pill" + (counted ? "" : " business-demand-pill-pending")}>
                        {counted ? "About " + part!.expected + (part!.perEvent ? ", and about " + part!.perEvent + " at each event" : "") : "Not counted yet"}
                    </span>
                </span>
            );
            const resultHelp = type && counted && calculated ? DEMAND_SOURCE_FORMULA_HELP[type.id] : undefined;
            // (NO x ON A SOURCE (owner, 2026-12-16 14:02 UTC: "sources follow answers"): the answers make every source, so a source goes only when its answer
            // changes; one that brings no sales says so under its figure (C6). The Removed list and its Restore are gone with it.)
            const sourcePicker = (
                <CardBody key="source" parts={[{ side: own, field: "Customer Source", info: availableFor(source).map(entry => ({ title: entry.label, text: entry.explanation })), by: "business", control: <>
                    <OptionPicker
                        label={capitalized(what)}
                        placeholder="Select"
                        hug={!own}
                        options={availableFor(source).map(entry => entry.label)}
                        // (A label longer than the card's column shows its short words in the box, whole in the list: Design 2 s4, "Column".)
                        shortOption={(option) => DEMAND_SOURCES.find(entry => entry.label === option)?.short ?? option}
                        disabled={disabled}
                        value={type?.label ?? ""}
                        /* The inputs are kept when the source changes: several share keys ("buy"). */
                        onChange={(next) => changeSource(source.id, {
                            type: available.find(entry => entry.label === next)?.id ?? ""
                        })}
                    />
                </> }]} />
            );
            // ITS CHANNEL (owner, 2026-11-12: "Fill it from the sources"): the Segment's channel its customers come through; the Offering's Channels That Bring Them are
            // read from these.
            // (A group's source lists its channels, the category's Discover channels that serve the Offering: owner, 2026-11-16 20:11.)
            const groupChannels = (source.channelIds ?? []).map(id => channelOf(id)?.name.trim() ?? "").filter(Boolean);
            const channelPicker = source.group ? (
                <CardBody key="channel" parts={[{ field: "Channels", info: DEMAND_SOURCE_CHANNEL_HELP, by: "business", control: <>
                    <SourceNote>{groupChannels.join(", ")}</SourceNote>
                </> }]} />
            ) : (
                <CardBody key="channel" parts={[{ field: "Channel", info: DEMAND_SOURCE_CHANNEL_HELP, side: own, by: "business", control: <>
                    <OptionPicker
                        label={"Channel, " + what}
                        placeholder="Select"
                        hug={!own}
                        options={channelOptionsFor(source.channelId, source.type).map(option => option.label)}
                        disabled={disabled}
                        value={channelOptions.find(option => option.id === source.channelId)?.label ?? ""}
                        // (A source with no kind yet takes the one its channel's customers come by.)
                        onChange={(next) => {
                            const channelId = channelOptionsFor(source.channelId, source.type).find(option => option.label === next)?.id ?? "";
                            const kind = channelOf(channelId) ? demandSourceOf(channelOf(channelId)!.category, channelOf(channelId)!.name) : "";
                            changeSource(source.id, { channelId, ...(source.type === "" && available.some(entry => entry.id === kind) ? { type: kind } : {}) });
                        }}
                    />
                </> }]} />
            );
            // (THE PLACES PEOPLE BUY AT among its channels -- an online store, a shop, a stall, a marketplace, a stockist --, a line each when worked out by place
            // (Questions 18, section 3, C1/R8); a stockist serving a business Segment counts stockists, orders and units (R6).)
            const places = type?.id === "marketplace"
                ? (source.group ? source.channelIds ?? [] : [source.channelId]).map(id => channelOf(id))
                    .filter((channel): channel is NonNullable<typeof channel> => !!channel && (channel.stages.includes("purchase") || isGiftChannel(channel)) && demandSourceOf(channel.category, channel.name) === "marketplace")
                : [];
            const stockist = (channel: { category: string }) => channel.category === "Retail & Wholesale" && segmentIsBusiness(segment);
            const placesTyped = (): Record<string, string> => Object.fromEntries(Object.values(engagement.demand).flatMap(entry => entry?.sources ?? [])
                .filter(other => other.type === "marketplace" && other.byPlace === true)
                .flatMap(other => Object.entries(other.inputs))
                .filter(([key, text]) => text.trim() !== "" && places.some(place => key === placeKey("visitors", place.id) || key === placeKey(EVENT_FIGURE, place.id) || key === placeKey("stockists", place.id))));
            const estimatedPicker = type && type.fields.length > 0 && !type.alwaysCalculated && (
                <CardBody key="estimated" parts={[{ field: "Estimated", info: DEMAND_CALCULATION_HELP, side: own, by: "business", control: <>
                    <OptionPicker
                        label={"How the sales are estimated, " + what}
                        placeholder={DEMAND_BY_FIGURE}
                        /* The Date step, which holds its longest option, and the step of the counts under it (owner, 2026-12-11, the Visitors card: "Make the cells
                           equal size"; Design 2 s4, "Cells paired in one step"); it was as wide as its longest option (owner, 2026-12-09, "Cells too large"). */
                        cellStep="date"
                        stepShared="estimated"
                        options={[DEMAND_BY_FIGURE, DEMAND_BY_CALCULATION, ...(places.length > 0 ? [DEMAND_BY_PLACE] : [])]}
                        disabled={disabled}
                        value={source.calculate ? (source.byPlace && places.length > 0 ? DEMAND_BY_PLACE : DEMAND_BY_CALCULATION) : DEMAND_BY_FIGURE}
                        onChange={(next) => changeSource(source.id, {
                            calculate: next !== DEMAND_BY_FIGURE,
                            byPlace: next === DEMAND_BY_PLACE,
                            // (A place's visitors or stockists already typed for another Offering come with it: typed once for the Segment.)
                            ...(next === DEMAND_BY_PLACE ? { inputs: { ...placesTyped(), ...source.inputs } } : {})
                        })}
                    />
                </> }]} />
            );
            // (THE FUNNEL'S MIDDLE STEP, a trial where a Profile compares options by a demo, trial or sample (D1): "Tried it (%)"; Questions 18, section 2.5.)
            // (Or the source comes through a Samples & Trials channel: owner, 2026-11-16 19:18.)
            const trial = type?.id === "funnel" && funnelIsTrial(segment, identity, source.group ? { category: source.group } : segmentOf(segment.id).channels.find(channel => channel.id === source.channelId));
            // (The channels it comes through, for a rate's typical range: demandFieldShown; owner, 2026-11-17.)
            const sourceChannels = (source.group ? source.channelIds ?? [] : [source.channelId]).map(id => channelOf(id)).filter((channel): channel is NonNullable<typeof channel> => !!channel);
            // (NEW VISITORS where the Offering also has Repeat customers, so the regulars are counted once: Questions 18, section 3, R5.)
            const regulars = type?.id === "marketplace" && demand.sources.some(other => other.type === "repeat") && !demand.recurring;
            const shown = (field: (typeof DEMAND_SOURCES)[number]["fields"][number]) => trial && field.key === "qualified"
                ? { ...field, label: "Tried it (%)", help: "The share of the prospects that take the demo, trial or sample (your Profiles compare options that way)." }
                : regulars && field.key === "visitors"
                    ? { ...field, label: "New Visitors / Month", help: "People who visit for the first time in a month: your regulars are counted by Repeat customers." }
                    : field;
            // (AFTER ANOTHER OFFERING's first figure: the Offering bought before, any of the plan's other Offerings; Questions 17, 7.5, approved 2026-12-15.)
            const otherOfferings = segments.flatMap(entry => entry.offerings).filter(entry => entry.id !== offeringId);
            // (A figure chosen from a list: the Offering bought before, or how often a repeat customer comes back (R1); each stored by its id.)
            const choiceField = (field: (typeof DEMAND_SOURCES)[number]["fields"][number]) => {
                const choices = field.kind === "offering"
                    ? otherOfferings.map(entry => ({ id: entry.id, label: entry.name.trim() || "Unnamed Offering" }))
                    : REPEAT_FREQUENCIES.map(entry => ({ id: entry.id, label: entry.label }));
                return (
                    <CardBody key={field.key} parts={[{ field: field.label, info: [field.help], side: own, by: "business", control: <>
                        <OptionPicker
                            label={field.label + ", " + what}
                            placeholder="Select"
                            hug={!own}
                            options={choices.map(entry => entry.label)}
                            disabled={disabled}
                            value={choices.find(entry => entry.id === source.inputs[field.key])?.label ?? ""}
                            onChange={(next) => changeSource(source.id, {
                                inputs: { ...source.inputs, [field.key]: choices.find(entry => entry.label === next)?.id ?? "" }
                            })}
                        />
                    </> }]} />
                );
            };
            // (A CAPACITY's figure, where Capacity & Delivery gives one: what limits the Offering first -- a Staff or Partner's hours, or the equipment;
            // never a founder's (Questions 19 s4.19) (offeringLimitsOf, K7 of the merged time & cost plan) --, in its "i" and as its example; places, seats or tables the founder types, as
            // Capacity & Delivery does not count them. Questions 18, section 3, R7.)
            const ceiling = type?.id === "capacity" ? offeringLimitsOf(capabilityValue, offeringId)[0] ?? null : null;
            const withCeiling = (field: { key: string }, typical: { help: string | readonly string[]; placeholder: string }) => field.key === "capacity" && ceiling !== null
                ? { help: [...(typeof typical.help === "string" ? [typical.help] : typical.help), "Capacity & Delivery: " + limitWords(ceiling) + "."], placeholder: "e.g. " + ceiling.sales }
                : typical;
            // (A place's visitors are typed once for the Segment: written to every Offering's Visitors source by place that lists the place.)
            const changePlace = (figure: string, channelId: string, next: string) => {
                const key = placeKey(figure, channelId);
                const shared = figure === "visitors" || figure === EVENT_FIGURE || figure === "stockists" || figure === GROWTH_FIGURE;
                const written = (entry: DemandValue): DemandValue => ({
                    ...entry,
                    sources: entry.sources.map(other => other.id === source.id || (shared && other.type === "marketplace" && other.byPlace === true && (other.channelIds ?? [other.channelId]).includes(channelId))
                        ? { ...other, inputs: { ...other.inputs, [key]: next } }
                        : other)
                });
                const all = { ...engagement.demand, [offeringId]: demand };
                onChange({ ...engagement, demand: Object.fromEntries(Object.entries(all).map(([id, entry]) => [id, entry && (shared || id === offeringId) ? written(entry) : entry])) });
            };
            const placeFigures = (channel: NonNullable<ReturnType<typeof channelOf>>) => (stockist(channel)
                ? [["stockists", "Stockists", "The shops or trade accounts that stock it.", NUMBER_LIMITS.perItem], ["orders", "Orders / Month", "The orders each stockist places in a month.", NUMBER_LIMITS.perItem], ["units", "Units / Order", "The units in each order.", NUMBER_LIMITS.perItem]] as const
                // (A free sample counts what is given away a month, each Offering's own: the gifts leave the stock, S8.)
                : isGiftChannel(channel)
                ? [[GIFT_FIGURE, "Given Away / Month", "The units of this Offering given away a month to promote it, taken from its stock.", NUMBER_LIMITS.perItem], ["buy", "Buy (%)", "The share of those given a sample who go on to buy this Offering.", NUMBER_LIMITS.percent]] as const
                // (An event's place counts its visitors each time it runs: its sales come in the months its activity runs, S7.)
                : isEventChannel(channel)
                ? [[EVENT_FIGURE, "Visitors / Event", ["People who visit the stand or stall each time the event runs, typed once for every Offering sold there. The sales come in the months its activity runs.", VISITORS_OF_SEGMENT], NUMBER_LIMITS.perMonth], ["buy", "Buy (%)", "The share of the event's visitors who buy this Offering.", NUMBER_LIMITS.percent]] as const
                // (GROWTH / YEAR (%) (Questions 18 s3, G1): how much the place's sales grow in a year, typed once for the place.)
                : [["visitors", "Visitors / Month", ["People who visit this place in a month, typed once for every Offering sold there.", VISITORS_OF_SEGMENT], NUMBER_LIMITS.perMonth], ["buy", "Buy (%)", "The share of this place's visitors who buy this Offering.", NUMBER_LIMITS.percent], [GROWTH_FIGURE, "Growth / Year (%)", GROWTH_HELP, NUMBER_LIMITS.percent]] as const
            ).map(([figure, label, help, limits]) => numberField(
                label,
                help,
                label + ", " + (channel.name.trim() || channel.category) + ", " + what,
                "",
                source.inputs[placeKey(figure, channel.id)] ?? "",
                (next) => changePlace(figure, channel.id, next),
                limits,
                own,
                true
            ));
            const byPlace = calculated && source.byPlace === true && places.length > 0;
            const figures = type && !excluded && (
                byPlace
                    // (EACH PLACE A GROUP OF ITS OWN (owner, 2026-12-28: "Make sure the Sales forecast follow the app's design system"; Design 2 s11, "Sales Forecast"):
                    // its name and figures a field gap apart, one Line between two places, 12px either side.)
                    ? places.map((channel, at) => (
                        <Fragment key={channel.id}>
                            {at > 0 && <CardBody parts={[{ line: true }]} />}
                            <div className="business-demand-place">
                                <SourceNote>{channel.name.trim() || channel.category}</SourceNote>
                                {placeFigures(channel)}
                            </div>
                        </Fragment>
                    ))
                    : calculated
                    ? type.fields.map(shown).map(field => ({ field, typical: withCeiling(field, demandFieldShown(type.id, field, sourceChannels)) })).map(({ field, typical }) => field.kind === "offering" || field.kind === "frequency" ? choiceField(field) : numberField(
                        field.label,
                        typical.help,
                        field.label + ", " + what,
                        typical.placeholder,
                        source.inputs[field.key] ?? "",
                        (next) => changeSource(source.id, {
                            inputs: { ...source.inputs, [field.key]: next }
                        }),
                        field.kind === "percent" ? NUMBER_LIMITS.percent : DEMAND_COUNT_LIMITS[field.key] ?? NUMBER_LIMITS.volume,
                        own,
                        true
                    ))
                    : numberField(
                        type.id === "repeat"
                            ? "Repeat Sales / Month"
                            : demand.recurring ? "New Clients / Month" : "Sales / Month",
                        demand.recurring
                            ? "New clients expected to join from this source in a normal month."
                            : "Sales expected from this source in a normal month.",
                        "Expected" + perMonth + ", " + what,
                        "e.g. 1",
                        source.estimate,
                        (next) => changeSource(source.id, { estimate: next }),
                        NUMBER_LIMITS.volume,
                        own,
                        true
                    )
            );
            // (THE TIME TO BUY, read only, on the Sales funnel and Contracts sources: from "Who decides to buy?" and how they decide; Questions 18, section 2.5.)
            const close = type && !excluded && (type.id === "funnel" || type.id === "contracts") ? monthsToClose(segment, identity) : null;
            const closeText = close
                ? "Sales arrive about " + (close.low === close.high ? close.low + (close.low === 1 ? " month" : " months") : close.low + " to " + close.high + " months") + " after first contact, as your buyers decide (Who decides to buy?)."
                : "";
            // (AND IT MOVES THE FIRST SALES (Questions 18, section 3, P1): where the plan starts with the business, or the Offering is not ready yet; withDemand.)
            const shiftText = close ? "The forecast starts these sales " + close.low + (close.low === 1 ? " month" : " months") + " after your plan's first month (or after Ready From), where the plan starts with the business." : "";
            // (WHAT A CUSTOMER COSTS TO WIN (Questions 18, section 3, C9): its channels' running costs a month over the customers it brings a month.)
            const channelCost = counted && part!.expected! > 0 ? channelsMonthlyCost(engagement, segment.id, demandChannelIds({ ...demand, sources: [source] }), cards, currency) : null;
            const money = (amount: number) => moneyText(String(Math.round(amount * 100) / 100), currency);
            // (Two lines, one figure each: Design 2 s16, "Reading for everyone".)
            const costText = channelCost !== null && channelCost > 0 ? "Its channels cost about " + money(channelCost) + " a month." : "";
            const perCustomerText = costText ? "About " + money(channelCost! / part!.expected!) + " to win each customer." : "";
            const noteLine = (note || closeText || costText) && (
                <>
                    {note && <SourceNote>{note}</SourceNote>}
                    {closeText && <SourceNote className="business-demand-close">{closeText}</SourceNote>}
                    {shiftText && <SourceNote className="business-demand-close">{shiftText}</SourceNote>}
                    {costText && <SourceNote>{costText}</SourceNote>}
                    {perCustomerText && <SourceNote>{perCustomerText}</SourceNote>}
                </>
            );
            const basis = type && !excluded && (
                <CardBody parts={[{ field: "Basis", info: ["What this source's figure rests on: a test, an enquiry, a promise, past sales."], by: "business", control: <>
                    {/* (THE DRAFT, WRITTEN IN BY ITSELF (P1; owner, 2026-11-18 03:01 and 2026-11-20 18:35 UTC+2): the source's own working as a sentence while the Basis is
                        empty or still the app's; the details go in its Notes, under it.) */}
                    <AutoDraft text={source.basis} draft={demandBasisDraft(demand, source.id, engagement.demand)} write={(next) => changeSource(source.id, { basis: next })} disabled={disabled} />
                    <StrategyTextArea
                        className="interview-input business-demand-basis"
                        ariaLabel={"Basis, " + what}
                        placeholder="e.g. 3 of 20 test messages led to a call"
                        disabled={disabled}
                        value={source.basis}
                        onChange={(next) => changeSource(source.id, { basis: next })}
                    />
                </> }]} />
            );

            // ON THE FLOATING CARD: a box, "Source 1" its title band with its figure and its x at the end; a band for the source, how it is estimated, each figure, the basis.
            // (A SOURCE'S OWN CARD: the default card head -- its number, its kind, its figure under the name, its x -- then its bands.)
            if (own) {
                return (
                    <EngagementCard
                        key={source.id}
                        kind="Customer Source"
                        number={index + 1}
                        name={type?.label ?? ""}
                        emptyName={"Source " + (index + 1)}
                        anchor={"demand-source-" + source.id}
                        // (A source the answers made -- or one that took their channels, a kind never twice -- has no x: its room goes to the cells; one the founder added on its own keeps it.
                        // Owner, 2026-11-20 18:35 UTC+2.)
                        madeByApp={!none && (source.fromAnswers === true || source.channelId !== "" || (source.channelIds?.length ?? 0) > 0)}
                    >
                        <CardBody parts={[{ column: true, boxes: [
                            {
                                key: "source",
                                // (A SIDE-LABEL ROW EACH, as the Delivery card's (owner, 2026-11-18 02:31: "there are fields with gaps"): the label in the one label
                                // column, its control beside it, so no row is left half empty however many figures a source has. A group's channels are listed
                                // in the box below, so it asks for none.)
                                bands: [
                                    <div key="source" className="business-demand-side">{sourcePicker}{source.group ? null : channelPicker}</div>,
                                    // (ITS RESULT, a row of the figures' band like every other figure, not a second line in the title band: owner, 2026-12-06, a
                                    // Visitors card's "About 10 a month" under its title: "Text hierarchy". Only a CALCULATED source shows it: an entered figure is
                                    // its own result, so "Sales / Month 0" and "Expected Sales: About 0 a month" said one figure twice (Design 2 s16, "Reading for
                                    // everyone", item 2; owner, 2026-12-14).)
                                    (estimatedPicker || figures || figure) && <div key="figures" className="business-demand-side">{estimatedPicker}{figures}{resultValue && calculated && <CardBody key="result" parts={[{ side: true, field: demand.recurring ? "New Clients a Month" : "Sales a Month", by: "business", control: resultValue, info: resultHelp }]} />}</div>,
                                    noteLine,
                                    basis
                                ]
                            },
                            // (ITS LINKS, THE CHANNELS THAT BRING THEM (owner, 2026-12-19 21:57 UTC+2: "Channels That Bring Them, change it to Links, and make it to look like
                            // it"): the Links of every card -- the links' blue band, one line "C. <channel>" (CardLinkLine) that opens the channel; several fold under
                            // "Links" with their count (FoldList), folded until opened. None, no Links.)
                            sourceChannels.length > 0 && {
                                key: "links",
                                sections: ["links"],
                                bands: [sourceChannels.length === 1
                                    ? <CardLinkLine key="link" noun="Channel" name={sourceChannels[0].name.trim() || "Unnamed channel"} onOpen={() => openChannel(segment, sourceChannels[0].id)} />
                                    : (() => {
                                        const fold = sectionFold("source-channels-" + source.id, "Links of this card", true);
                                        return (
                                            <FoldList key="links" label="Links" name="Links of this card" count={sourceChannels.length} open={fold.open} onToggle={fold.onToggle}>
                                                {sourceChannels.map(channel => <CardLinkLine key={channel.id} noun="Channel" name={channel.name.trim() || "Unnamed channel"} onOpen={() => openChannel(segment, channel.id)} />)}
                                            </FoldList>
                                        );
                                    })()]
                            }
                        ] }]} />
                    </EngagementCard>
                );
            }
            if (asBox) {
                return (
                    <CardBody key={source.id} parts={[{ box: {
                        key: source.id,
                        anchor: "demand-source-" + source.id,
                        title: "Source " + (index + 1),
                        extra: figure,
                        // (Short fields side by side, each as narrow as its content -- the source and its channel; how it is estimated and its figures --, as the
                        // page's source rows; the Basis at the card's width: owner, 2026-11-13 00:27, "their cells are by far too wide".)
                        bands: [
                            <div key="source" className="business-demand-fields">{sourcePicker}{channelPicker}</div>,
                            // (How it is estimated and its figures on one row where they fit: owner, 2026-11-13 13:56, "check if more than one field could fit in the same row".)
                            (estimatedPicker || figures) && <div key="figures" className="business-demand-fields">{estimatedPicker}{figures}</div>,
                            noteLine,
                            basis
                        ]
                    } }]} />
                );
            }

            return (
                <div className="business-demand-source" key={source.id} data-anchor={"demand-source-" + source.id}>

                    {/* THE CARD'S HEAD: which source, and what it gives. The figure and its "i" as ONE unit at the far end, 12px before the × (see .business-demand-figure). */}
                    <div className="business-demand-source-head">
                        <span className="business-demand-source-title">
                            {"Source " + (index + 1)}
                        </span>
                        {figure}
                    </div>

                    {/* FOUR COLUMNS, labels above: the source and how it is estimated, then its figure or its calculation. */}
                    <div className="business-demand-fields">
                        {sourcePicker}
                        {channelPicker}
                        {estimatedPicker}
                        {figures}
                    </div>

                    {noteLine}

                    {basis}

                </div>
            );

        }

        /* THE PIECES UNDER THE SOURCES, laid out by the page's block or by the floating card. */
        // THE ROWS THE FOUNDATION PROPOSES (Questions 2, 7.5): one for each Discover channel that serves this Offering, and Contracts or tenders where the buyer decides by a
        // formal tender; each added by its own Add, never written by itself. A channel's row also records the channel.
        const suggestions = (() => {
                    // (With the Identity answers, as the channels are made: owner, 2026-11-17.)
                    const proposed = demandSuggestions(segment, offeringId, segmentOf(segment.id).channels, demand, identity);
                    return proposed.length > 0 && (
                        <>
                            <BusinessEmpty>Suggested from your Foundation: the Discover channels that serve it{proposed.some(row => row.type === "contracts") ? ", and contracts or tenders for a buyer who decides by tender" : ""}.</BusinessEmpty>
                            {proposed.map(row => {
                                const sourceLabel = DEMAND_SOURCES.find(type => type.id === row.type)?.label ?? "Other";
                                const label = row.channelId ? sourceLabel + ": " + row.label : sourceLabel;
                                return (
                                    <BusinessStep
                                        key={row.type + row.channelId}
                                        kind="add"
                                        what={label + " for " + offeringLabel}
                                        label={label}
                                        disabled={disabled}
                                        onClick={() => updateDemand(offeringId, {
                                            sources: [...demand.sources, createDemandSource(row.type, row.channelId)]
                                        })}
                                    />
                                );
                            })}
                        </>
                    );
                })();
        const addSource = (
                <BusinessAddButton
                    label="Customer Source"
                    disabled={disabled}
                    onAdd={() => updateDemand(offeringId, {
                        sources: [...demand.sources, createDemandSource()]
                    })}
                />
        );
        // HOW IT IS BOUGHT: Customers Buy -- the Offering's terms where they say it (read only, as the Foundation answered it), else asked -- and, for an Offering
        // kept until cancelled, the share cancelling a month.
        const fromTerms = offeringStartsById(segments, offeringId, identity).recurring !== undefined;
        const buyPicker = fromTerms ? (
            <span className="strategy-name-static">{demand.recurring ? DEMAND_BUY_MONTHLY : DEMAND_BUY_ONCE}</span>
        ) : (
            <OptionPicker
                label={"How customers buy " + offeringLabel}
                placeholder={DEMAND_BUY_ONCE}
                hug
                options={[DEMAND_BUY_ONCE, DEMAND_BUY_MONTHLY]}
                disabled={disabled}
                value={demand.recurring ? DEMAND_BUY_MONTHLY : DEMAND_BUY_ONCE}
                onChange={(next) => updateDemand(offeringId, {
                    recurring: next === DEMAND_BUY_MONTHLY
                })}
            />
        );
        const cancelField = demand.recurring && demand.sources.length > 0 && numberField(
            "Cancel / Month (%)",
            "The share of active clients who cancel each month. At 5%, a client stays about 20 months on average.",
            "Share of clients cancelling a month, " + offeringLabel,
            "e.g. 5",
            demand.cancel,
            (next) => updateDemand(offeringId, { cancel: next }),
            NUMBER_LIMITS.cancelPercent
        );
        // (No Ready From here: the app asks none (owner, 2026-12-27 05:51 UTC+2, "Regarding the Ready From, do not change the app, but update the docs and code"); a saved
        // one is read by the forecast alone, Questions 18 s2.)
        const buying = (
            <div className="business-demand-fields business-demand-buying">
                <CardBody parts={[{ field: "Customers Buy", info: DEMAND_BUYING_HELP, by: "business", control: buyPicker }]} />
                {cancelField}
            </div>
        );
        const resultBlock = demand.sources.length > 0 && (
                <div
                    className="business-demand-result"
                    role="status"
                    aria-label={"Expected sales for " + offeringLabel}
                >
                    {result.expected === null
                        ? (
                            <p className="business-demand-result-empty">
                                {result.joining !== null
                                    ? "About " + result.joining + " new clients a month. Enter the share cancelling a month to see the active clients."
                                    : "Complete a source above to see the expected sales."}
                            </p>
                        )
                        : (
                            <>
                                <p className="business-demand-result-main">
                                    {result.recurring
                                        ? (
                                            <>
                                                <InfoText text={"Expected Sales: about " + (result.whole ?? result.expected) + " active clients"}>
                                                    <InfoNote label="Active clients" points={DEMAND_ACTIVE_CLIENTS_HELP} />
                                                </InfoText>
                                                {result.monthsToNormal !== null && (
                                                    <InfoText
                                                        text={", reached in about " + result.monthsToNormal +
                                                            (result.monthsToNormal === 1 ? " month" : " months")}
                                                    >
                                                        <InfoNote label="Months to level" points={DEMAND_MONTHS_TO_NORMAL_HELP} />
                                                    </InfoText>
                                                )}
                                            </>
                                        )
                                        : "Expected Sales: about " + (result.whole ?? result.expected) + " a month"}
                                </p>
                                {/* (WHAT LIMITS IT (P2, K7): a ceiling to check against, read from Capacity & Delivery, never a start; founders have none, s4.19.) */}
                                {(() => {
                                    const ceiling = result.recurring ? null : offeringLimitsOf(capabilityValue, offeringId)[0] ?? null;
                                    return ceiling ? <SourceNote>{limitWords(ceiling) + " (Capacity & Delivery)."}</SourceNote> : null;
                                })()}
                                <ul className="business-demand-working">
                                    {result.sources.filter(part => part.expected !== null).map(part => (
                                        <li key={part.id}>{part.label}: {part.working}.</li>
                                    ))}
                                    {result.recurring && result.joining !== null && (
                                        <li>
                                            {result.sources.filter(part => part.expected !== null).length > 1 ? "Together about " : "About "}{result.joining} new clients a month. With {demand.cancel}% cancelling a month, they level off at about {result.whole ?? result.expected} active clients.
                                        </li>
                                    )}
                                </ul>
                                {/* (THE MARKET-SIZE CHECK, against How many potential customers are there? -- a check, never a cap: marketShareLine; owner, 2026-11-17.) */}
                                {(() => {
                                    // (B9: an equal share with the Segment's direct competitors, and a crowded rating of 4 or 5, as the check's next sentences.)
                                    const crowded = Number(segment.questions.competition?.[0] ?? 0);
                                    const line = marketShareLine(result, effectiveSegmentAnswers(segment, identity).tam?.[0], { direct: directCompetitors(segment.competitors), crowded });
                                    return line ? <SourceNote>{line}</SourceNote> : null;
                                })()}
                                {/* (THE MONTHS LINE (Questions 18 s3, B4): how the Offering's sales spread over the year, from its demand pattern; its "i" names the periods,
                                    the closed days and the last day to order for Christmas.) */}
                                {(() => {
                                    const offering = segment.offerings.find(entry => entry.id === offeringId);
                                    if (!offering) {
                                        return null;
                                    }
                                    const country = identity?.country ?? "";
                                    const pattern = offeringDemandPattern(offering, segment, identity, country, result.recurring);
                                    const answers = effectiveOfferingAnswers(offering, segment, identity);
                                    const sent = offering.category === "Physical product" && (answers.o29 ?? []).includes("delivered");
                                    const days = sent ? { week: 7, weeks: 28 }[answers.o15?.[0] ?? ""] : undefined;
                                    const year = new Date().getFullYear();
                                    // (CLOSED DAYS (B5): each month of this year with closed days, where walk-in sales are lost.)
                                    const closed = offering.category === "Service" ? [] : Object.keys(closedMonths(capabilityValue)).filter(month => month.startsWith(String(year))).sort();
                                    const { line, points } = monthsLine(pattern, yearPeriods(country, year, pattern.periods), { ...(days ? { days } : {}), closed });
                                    // (WAYS THAT FIT (B11): the three strongest of eight ways, from the channels that serve this Offering; a read-only line.)
                                    const ways = salesWaysLine(salesWays({ segment, offeringId, identity, demand, channels: servingChannels }));
                                    return (
                                        <>
                                            <SourceNote>
                                                <InfoText text={line}><InfoNote label="Busy & quiet months" points={points} lead fullList /></InfoText>
                                            </SourceNote>
                                            {ways && (
                                                <SourceNote>
                                                    <InfoText text={ways.line}><InfoNote label="Ways that fit" points={ways.points} lead fullList /></InfoText>
                                                </SourceNote>
                                            )}
                                        </>
                                    );
                                })()}
                            </>
                        )}
                </div>
            );
        const assumptions = (
            // (WHAT IF (Questions 18, section 3, C11): the Assumptions' "i" links to the Funding dialog, where what it would take -- prices, sales or costs, the
            // amount to ask -- is worked out from these sales once the cash falls short (cashLevers, FinancialFoundationEditor.tsx).)
            <CardBody parts={[{ note: "Assumptions", info: [
                "Anything else the figures rest on, beyond each source's basis.",
                ...(onOpenFinancialFoundation ? [{ title: "What it would take", text: "(Financials: Funding)", onOpen: () => onOpenFinancialFoundation(["financial-need"]) }] : [])
            ], ariaLabel: "Demand assumptions for " + offeringLabel, placeholder: DEMAND_ASSUMPTIONS_PLACEHOLDER, disabled: disabled, value: demand.assumptions, onChange: (next) => updateDemand(offeringId, {
                    assumptions: next
                }), bare: true }]} />
        );
        /*
            CHANNELS THAT BRING THEM, WORKED OUT FROM THE SOURCES (owner, 2026-11-12: "Fill it from the sources"): each source's channel, once, a link that opens it;
            read, never ticked (demandChannelIds). Where a source names no channel, a line says how it joins the list.
        */
        const broughtBy = demandChannelIds(demand).filter(id => channelOptions.some(option => option.id === id));
        const unchannelled = demand.sources.filter(source => source.type !== "" && !channelOptions.some(option => option.id === source.channelId) && (source.channelIds ?? []).length === 0).length;
        const channelsBringing = (
            <>
                {/* (THE CHANNELS AS TILES (owner, 2026-11-18 10:38: "instead of listing the channels as text, place them on tiles"): the dialog's card list, three
                    in a row, each its channel's name and group, pressed to open that channel.) */}
                {broughtBy.length > 0 && (
                    <CardBoxes
                        label={"Channels that bring the customers of " + offeringLabel}
                        what="Channel"
                        autoStart={false}
                        items={broughtBy.map((id, at): CardBox => {
                            const channel = segmentOf(segment.id).channels.find(entry => entry.id === id);
                            return { id: "demand-channel:" + offeringId + ":" + id, number: at + 1, name: channelOptions.find(option => option.id === id)?.label ?? "", unnamed: "Unnamed channel", own: true, lines: channel?.category.trim() ? [channel.category.trim()] : [], press: () => openChannel(segment, id), content: () => null };
                        })}
                    />
                )}
                {(broughtBy.length === 0 || unchannelled > 0) && (
                    <BusinessEmpty>
                        {broughtBy.length === 0 ? "Choose each Customer Source's channel to list the channels that bring these customers here." : "Choose the channel of each Customer Source to list it here too."}
                    </BusinessEmpty>
                )}
            </>
        );

        /*
            ONE OFFERING'S SALES FORECAST AS A FLOATING CARD, IN THE DEFAULT LAYOUT (owner, 2026-11-12 18:41: "does not follow the default floated card's lay out ...
            Compare it with a Profile, Competitor or offering floated card"): the Offering card's head (its number and name, the name a link to the Foundation), how its
            customers buy under the name, as the Offering's Type; then three sections: Customer Sources (a box per source; a source is added from the Offering's tile -- a suggested one from its faded line, any other by its "+" with All),
            Expected Sales (the result, the assumptions) and Channels That Bring Them. The same fields and saved answers as the page's block.
        */
        if (asCard && part && part !== "expected") {
            const at = demand.sources.findIndex(source => source.id === part);
            return at < 0 ? null : sourceCard(demand.sources[at], at, true, true);
        }
        // EXPECTED SALES AS A SECTION OF THE OFFERING'S DIALOG (owner, 2026-11-13 16:35): a box of the dialog's own bands, as a Foundation dialog's -- its title band,
        // then how its customers buy, the share cancelling a month, the result and the Assumptions --, and the Channels That Bring Them; the sources' tiles under it.
        if (asCard && part === "expected") {
            const bands = [<CardBody key="buy" parts={[{ field: "Customers Buy", info: DEMAND_BUYING_HELP, inline: true, by: "business", control: buyPicker }]} />, cancelField, resultBlock, assumptions].filter(Boolean);
            // (No Channels That Bring Them here: each source's are on its tile and in its card; owner, 2026-11-18 12:41.)
            return <CardBody parts={[{ column: true, boxes: [
                { key: "expected", title: "Expected Sales", anchor: "demand-" + offeringId, bands }
            ] }]} />;
        }
        if (asCard) {
            const number = segment.offerings.findIndex(offering => offering.id === offeringId) + 1;
            const whose = (segment.name.trim() || "Segment") + ", Offering " + number;
            return (
                <EngagementCard
                    kind="Offering"
                    number={number}
                    name={offeringLabel}
                    anchor={"demand-" + offeringId}
                    onOpenName={openFoundationAt ? () => openFoundationAt(offeringId) : undefined}
                    // (How its customers buy under the name, as the Offering card's Type: its label beside its dropdown.)
                    headRow={<div className="business-field-run business-field-run-compact"><CardBody parts={[{ field: "Customers Buy", info: DEMAND_BUYING_HELP, inline: true, by: "business", control: buyPicker }]} /></div>}
                >
                    <EngagementSection title="Customer Sources" info={DEMAND_BLOCK_HELP} fold={sectionFold(offeringId + " sources", whose + " → Customer Sources")}>
                        <CardBody parts={[{ boxes: demand.sources.map((source, index) => ({ shared: sourceCard(source, index, true) })) }]} />
                    </EngagementSection>
                    <EngagementSection title="Expected Sales" fold={sectionFold(offeringId + " expected", whose + " → Expected Sales")}>
                        {/* (Its bands, the tints alternating: the share cancelling a month where it applies, the result, then the Assumptions, the note band.) */}
                        {[cancelField, resultBlock].filter(Boolean).map((band, at) => <CardBody key={at} parts={[{ tint: at % 2 === 1, band: [{ shared: band }], key: String(at) }]} />)}
                        <CardBody parts={[{ note: true, tint: [cancelField, resultBlock].filter(Boolean).length % 2 === 1, band: [{ shared: assumptions }], key: "band" }]} />
                    </EngagementSection>
                    <EngagementSection title="Channels That Bring Them" fold={sectionFold(offeringId + " channels", whose + " → Channels That Bring Them")}>
                        <CardBody parts={[{ band: [{ shared: channelsBringing }], key: "band" }]} />
                    </EngagementSection>
                </EngagementCard>
            );
        }

        return (
            <div
                className="business-demand"
                data-anchor={"demand-" + offeringId}
            >

                <div className="business-demand-head">
                    <div className="business-demand-title-row">
                        {!asCard && (
                            <FoldArrow
                                open={open}
                                label={"Sales Forecast for " + offeringLabel}
                                onToggle={() => folds.toggle(foldKey)}
                            />
                        )}
                        {/* What the block is for, and where its result is
                            used: one "i" on the title rather than two
                            paragraphs around the fields. */}
                        <span className="field-group-title business-foundation-subhead business-demand-title">
                            <InfoText text={offeringLabel}>
                                <InfoNote label="Sales Forecast" points={DEMAND_BLOCK_HELP} fullList />
                            </InfoText>
                        </span>
                        {!open && result.expected !== null && (
                            <span className="business-demand-figure">
                                <span className="business-demand-pill">
                                    {result.recurring
                                        ? "Expected Sales: about " + (result.whole ?? result.expected) + " active clients"
                                        : "Expected Sales: about " + (result.whole ?? result.expected) + " a month"}
                                </span>
                                {foldedInfo && (
                                    <InfoNote label="Expected Sales" points={foldedInfo} />
                                )}
                            </span>
                        )}
                    </div>
                </div>

                {open && (<>

                <div className="business-demand-sources">
                    {demand.sources.map((source, index) => sourceCard(source, index))}
                    {/* THE ROWS THE FOUNDATION PROPOSES (Questions 2, 7.5): one for each Discover channel that serves this Offering, and Contracts or tenders where the
                        buyer decides by a formal tender; each added by its own Add, never written by itself. A channel's row also records the channel. */}
                    {suggestions}
                    {addSource}
                </div>

                {buying}

                {resultBlock}

                {assumptions}

                <div className="business-demand-channels">
                    <FieldLabel className="business-foundation-label">
                        Channels That Bring Them
                    </FieldLabel>
                    {channelsBringing}
                </div>

                </>)}

            </div>
        );

    }
    /* ---------- The page ---------- */

    /**
     * The two section headings and their guidance -- the same for
     * every Segment, which is why they sit above the process line
     * and outside the input cards.
     *
     * Numbered 1 and 2 on this page, as Page 1's four subsections
     * are numbered 1 to 4: these two are worked in order -- where
     * you reach the customer, then how you keep the relationship
     * going there.
     */
    const heads = [
        {
            number: 1,
            title: "Customer Channel",
            instructions: SECTIONS.channels.instructions
        },
        {
            number: 2,
            title: "Customer Relationship",
            instructions: SECTIONS.relationships.instructions
        }
    ];

    /** A channel named in a source card's Links, opened: its card, in its channel's dialog of Channels & Journey. */
    function openChannel(segment: BusinessCustomerSegmentValue, channelId: string) {
        const channels = segmentOf(segment.id).channels;
        const channel = channels.find(entry => entry.id === channelId);
        if (channel) {
            const first = channels.find(entry => entry.category === channel.category) ?? channel;
            // (Its channel's tile stands in the Channels & Journey dialog: that opens first, then the card; openChannelCard.)
            openChannelCard(segment.id, channel.id, first.id);
        }
    }
    /** The sources the Foundation suggests for an Offering, each with its words (the faded lines of its tile in Sales Forecast). */
    function suggestedSources(segment: BusinessCustomerSegmentValue, offeringId: string) {
        return demandSuggestions(segment, offeringId, segmentOf(segment.id).channels, demandOf(offeringId), identity).map(row => {
            const sourceLabel = DEMAND_SOURCES.find(type => type.id === row.type)?.label ?? "Other";
            // (Its words on a tile: the channel it comes through, or -- with none -- the kind of source, "Contracts or tenders".)
            return { ...row, words: row.channelId ? row.label : sourceLabel };
        });
    }
    /** A suggested source added from its faded line: the source, with its channel. */
    function addSuggestedSource(offeringId: string, row: { type: string; channelId: string }): string {
        const made = createDemandSource(row.type, row.channelId);
        updateDemand(offeringId, { sources: [...demandOf(offeringId).sources, made] });
        return made.id;
    }
    /** The "+" on an Offering's tile in Sales Forecast (with All): a new Customer Source, its card then opened. */
    function addCustomerSource(offeringId: string): string {
        const made = createDemandSource();
        updateDemand(offeringId, { sources: [...demandOf(offeringId).sources, made] });
        return made.id;
    }

    return { addCustomerSource, addSuggestedSource, demandFor, heads, suggestedSources };

}
