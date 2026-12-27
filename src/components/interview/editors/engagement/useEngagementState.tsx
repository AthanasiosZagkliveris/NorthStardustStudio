/**
 * THE EDITOR'S STATE: the folds, the reads of the other pages and what is worked out from them.
 * One part of BusinessEngagementEditor (see BusinessEngagementEditor.tsx): what it needs of the parts before it comes in as `earlier`; what the parts after it need goes out.
 */
import { channelTileId, openChannelCard } from "../../tiles/openChannel.ts";
import { useEffect, useMemo, useState } from "react";
import { asGlobalSettings } from "../../../../framework/engine/GlobalSettings.ts";
import { withChannelActivities } from "../../../../framework/engine/channels/channelActivities.ts";
import { offeringWorkOf, withOfferingActivities } from "../../../../framework/engine/capability/offeringActivities.ts";
import CellRemoveButton from "../../../controls/CellRemoveButton.tsx";
import { BusinessChannelValue, BusinessOfferingRelationshipsValue, BusinessRelationshipInteractionValue, BusinessRelationshipTypeValue, BusinessSegmentEngagementValue, asBusinessEngagementValue, businessFoundationSegments, createBusinessOfferingRelationships, createBusinessRelationshipInteraction, createBusinessRelationshipType, createBusinessSegmentEngagement } from "../../../../framework/engine/answers/AnswerUtils.ts";
import NumberedListInput from "../../fields/NumberedListInput.tsx";
import { jumpTo } from "../../tiles/jumpTo.ts";
import { rowActions, withChosenAction, withRowLines } from "../../../../framework/engine/channels/ChannelActions.ts";
import { useChannelColumns } from "../useChannelColumns.ts";
import { noPhysicalOffering, offeringStartsById } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { capabilityCards } from "../../../../framework/engine/channels/ChannelResources.ts";
import { asBusinessCapabilityValue } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { useItemFolds } from "../../fields/useItemFolds.ts";
import { toggledIn } from "../../fields/toggledIn.ts";
import { BusinessEngagementEditorProps } from "./shared.tsx";
import { dismissedAfter, relationshipTypesOf, withAnswerChannels, withAnswerSources , withAnswerActions } from "../../../../framework/engine/JourneySuggestions.ts";
import { businessRelationshipInteractions } from "../../../../framework/engine/businessFoundation/engagementPage.ts";

export function useEngagementState(props: BusinessEngagementEditorProps) {

    const {

    value,

    onChange,

    disabled = false,

    columnsDivider,

    foundation,

    onOpenFoundation,

    capability,

    onChangeCapability,

    onOpenCapability,

    onOpenFinancialFoundation,

    currency = "",

    globalSettings,

    asTiles = false,

    identity,

    planStartDay = ""

} = props;

    const engagement = asBusinessEngagementValue(value);
    // (THE FROM YOUR ANSWERS / ALL CHOICE IS GONE (owner, 2026-11-16 16:31): every channel and subchannel comes from the Foundation's answers. Every remove shows,
    // and the relationship types' and the Customer Sources' adds; the channels have no add of their own.)
    /* THE RESOURCE CARDS of 3. Infrastructure & Capability a channel's
       resources are, read by id (ChannelResources.ts). */
    const capabilityValue = useMemo(() => asBusinessCapabilityValue(capability), [capability]);
    const cards = useMemo(() => capabilityCards(capabilityValue), [capabilityValue]);
    // The Journey Stage and Channel columns of the Customer Channel table fit their dropdowns.
    useChannelColumns();
    /** The id of the tile of one channel (the group of subchannels of a category), for opening it. */
    /** Goes to an action's first line in the table, and puts the caret in it. */
    function openAction(segmentId: string, actionId: string) {
        const answers = engagement.segments.find(entry => entry.segmentId === segmentId);
        const channel = answers?.channels.find(candidate => Object.values(candidate.actionIds).some(ids => ids.includes(actionId)));
        if (!answers || !channel) {
            return;
        }
        const first = answers.channels.find(candidate => candidate.category === channel.category);
        if (asTiles) {
            // (The action is on its channel's card: the card opened as every link to a channel opens it (openChannelCard), then the action focused.)
            openChannelCard(segmentId, channel.id, first?.id ?? channel.id);
            window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('textarea[data-field-id="' + actionId + '"]')?.focus(), 900);
            return;
        }
        jumpTo(["channel-" + channel.id, "channel-category-" + (first?.id ?? channel.id), "engagement-segment-" + segmentId]);
        window.setTimeout(() => document.querySelector<HTMLTextAreaElement>('textarea[data-field-id="' + actionId + '"]')?.focus(), 400);
    }
    /** Page 1's Segments, read for reference only. */
    const segments = businessFoundationSegments(foundation);
    /* THE SUBCHANNELS THE ANSWERS MAKE are kept as the Segment's own (withAnswerChannels): made when the page opens or an answer changes, so every document
       reads them too. */
    useEffect(() => {
        if (disabled || segments.length === 0) {
            return;
        }
        let changed = false;
        const next = segments.map(segment => {
            const entry = engagement.segments.find(candidate => candidate.segmentId === segment.id);
            const channels = withAnswerChannels(entry?.channels ?? [], entry?.dismissedChannels ?? [], segment, identity);
            const withChannels = channels !== (entry?.channels ?? []) && (entry || channels.length > 0)
                ? { ...(entry ?? { ...createBusinessSegmentEngagement(segment.id), channels: [] }), channels }
                : entry;
            // (The actions the answers make, on the channels just kept: withAnswerActions.)
            const withActions = withChannels ? withAnswerActions(withChannels, segment, identity) : withChannels;
            if (withActions !== entry) {
                changed = true;
            }
            return withActions;
        }).filter((entry): entry is BusinessSegmentEngagementValue => entry !== undefined);
        // (How an Offering's customers buy, kept as its terms say -- O3, offeringStarts --, so every document reads it as the page shows it.)
        const demand = { ...engagement.demand };
        segments.forEach(segment => segment.offerings.forEach(offering => {
            const recurring = offeringStartsById(segments, offering.id, identity).recurring;
            const saved = demand[offering.id];
            if (saved && recurring !== undefined && saved.recurring !== recurring) {
                demand[offering.id] = { ...saved, recurring };
                changed = true;
            }
        }));
        // (THE CUSTOMER SOURCES THE ANSWERS MAKE, as the channels are (owner, 2026-11-16 19:18): for each Offering with a Demand tile -- one a channel of the Segment
        // serves --, each row the Foundation proposes, blank, unless the founder removed it: withAnswerSources.)
        segments.forEach(segment => {
            const channels = next.find(entry => entry.segmentId === segment.id)?.channels ?? [];
            const served = new Set(businessRelationshipInteractions(channels, segment.offerings, segment.offerings).map(interaction => interaction.offeringId));
            segment.offerings.filter(offering => served.has(offering.id)).forEach(offering => {
                const recurring = offeringStartsById(segments, offering.id, identity).recurring ?? demand[offering.id]?.recurring ?? false;
                const made = withAnswerSources(demand[offering.id], segment, offering.id, channels, recurring, identity);
                if (made && made !== demand[offering.id]) {
                    demand[offering.id] = made;
                    changed = true;
                }
            });
        });
        const others = engagement.segments.filter(entry => !segments.some(segment => segment.id === entry.segmentId));
        let nextEngagement: typeof engagement = changed ? { ...engagement, segments: [...next, ...others], demand } : engagement;
        // (THE ACTIVITY CARDS THE CHANNELS MAKE (the channels plan, Part B; owner, 2026-12-19 00:27 UTC+2): the ten cards follow the subchannels -- made,
        // kept in step, removed while untouched (withChannelActivities). Written only where the page can write Infrastructure & Capability too.)
        if (onChangeCapability) {
            const dates = { planStart: planStartDay, opening: asGlobalSettings(globalSettings).openingDate };
            // (And the cards the Offerings' answers make, beside them: withOfferingActivities.)
            const made = withOfferingActivities(withChannelActivities(nextEngagement, capabilityValue, segments, dates), offeringWorkOf(segments, identity), dates);
            if (made !== capabilityValue) {
                onChangeCapability(made);
            }
        }
        if (changed) {
            onChange(nextEngagement);
        }
    // (Read again whenever the answer or the Foundation changes.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, foundation, identity, disabled]);
    /** NO PHYSICAL ITEM (Questions 2, 11.7): while no Offering on Page 1 has one, the Physical Delivery and Retail & Wholesale channels are hidden where a Segment has none (channelCategoryHidden), as Page 3 hides its physical categories. */
    const noPhysical = noPhysicalOffering(segments);
    /** The cards folded away, by key. Not stored with the answer:
     *  which cards a reader has closed is how they are looking at
     *  the page, not part of what they have said. */
    const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
    /**
     * Which reference headers, Offering reference entries, Channel
     * Categories, per-Offering relationship blocks, Demand &
     * Conversion blocks and Engagement Strategy Journey Stage bands are
     * open. These start OPEN (`useItemFolds(true)`: what they hold is the page's work), as the
     * structural sections and per-type folds around them do, which are on `collapsed`.
     */
    const folds = useItemFolds(true);
    /* A CATEGORY FOLDS ITS CHANNELS AWAY. Keyed by the group's first
       channel, for the same reason the group itself is (see
       channelsFor): a key made from the category would change with
       every keystroke typed into it, and the group would fold and
       unfold as it was named. */
    const channelCategoryFoldKey = (segmentId: string, groupKey: string) =>
        "channel-category-" + segmentId + "-" + groupKey;
    /* ---------- Reading and writing one Segment's answer ---------- */

    /**
     * What has been answered for a Segment, or an empty answer for
     * one that has not been touched. Never stored until something
     * is written into it, so opening the page records nothing.
     */
    function segmentOf(segmentId: string): BusinessSegmentEngagementValue {
        return engagement.segments.find(entry => entry.segmentId === segmentId)
            ?? createBusinessSegmentEngagement(segmentId);
    }
    /** One Segment's named Channel Categories' fold keys, grouped
     *  exactly as channelsFor groups them -- for "Expand all". */
    function channelCategoryFoldKeys(segmentId: string): string[] {

        const seen = new Set<string>();

        const keys: string[] = [];

        for (const channel of segmentOf(segmentId).channels) {

            if (seen.has(channel.category)) {
                continue;
            }

            seen.add(channel.category);

            if (channel.category.trim().length > 0) {
                keys.push(channelCategoryFoldKey(segmentId, channel.id));
            }

        }

        return keys;

    }
    function toggle(key: string) {
        setCollapsed(current => toggledIn(current, key));
    }
    function updateSegment(
        segmentId: string,
        patch: Partial<BusinessSegmentEngagementValue>
    ) {

        const known = engagement.segments.some(
            entry => entry.segmentId === segmentId
        );
        // (A subchannel the answers made and the founder removed stays removed; added again, it is back: dismissedAfter.)
        const withDismissed = (entry: BusinessSegmentEngagementValue): Partial<BusinessSegmentEngagementValue> => patch.channels
            ? { ...patch, dismissedChannels: dismissedAfter(entry.channels, patch.channels, entry.dismissedChannels ?? []) }
            : patch;

        onChange({
            ...engagement,
            segments: known
                ? engagement.segments.map(entry => entry.segmentId === segmentId
                    ? { ...entry, ...withDismissed(entry) }
                    : entry)
                : [
                    ...engagement.segments,
                    { ...createBusinessSegmentEngagement(segmentId), ...patch }
                ]
        });

    }
    /**
     * A row's actions (a channel at one stage): the Segment's shared
     * actions it holds, one per line (ChannelActions.ts). Typing edits
     * the action in every row; choosing one of the Segment's others as
     * it is offered puts the same action on the line; the line's ×
     * takes it out of this row only. An action another row holds too
     * says where, quietly.
     */
    function channelActions(
        segmentId: string,
        answers: BusinessSegmentEngagementValue,
        channelId: string,
        stageId: string,
        label: string
    ) {
        const row = rowActions(answers, channelId, stageId);
        const items = row.texts.length > 0 ? row.texts : [""];
        const others = answers.actions.filter(action => !row.ids.includes(action.id) && action.text.trim().length > 0);
        const write = (next: BusinessSegmentEngagementValue) =>
            updateSegment(segmentId, { channels: next.channels, actions: next.actions });
        return (
            <NumberedListInput
                label={label}
                items={items}
                lineIds={row.ids}
                disabled={disabled}
                /* Another action of the Segment's, chosen as it is typed, is shared here: that very action. (No "#12" tags or references any more: the
                   actions are numbered once, 1, 2, 3 within their stage; the channels plan, C4.) */
                suggestions={[...new Set(others.map(action => action.text))]}
                dropEmptyOnBlur
                onAccept={(line, text) => {
                    const chosenId = others.find(action => action.text === text)?.id;
                    if (chosenId) {
                        write(withChosenAction(answers, channelId, stageId, line, chosenId));
                    }
                }}
                onChange={(next, origins) => write(withRowLines(answers, channelId, stageId, next, origins))}
                rowProps={(line) => {
                    const id = row.ids[line];
                    const classes: string[] = ["is-action-line"];
                    return {
                        className: classes.join(" "),
                        ...(id ? { "data-action-id": id } : {})
                    };
                }}
                lineEnd={(line) => {
                    const id = row.ids[line];
                    if (!id) {
                        return null;
                    }
                    // (No shared mark and no connection line: an action is one line of words and its x; owner, 2026-12-19 11:47 UTC+2.)
                    return (
                        <>
                            {/* (The in-cell x, frameless, inside the line at its right end: owner, 2026-11-14 12:38.) */}
                            <CellRemoveButton
                                aria-label={"Remove action " + (line + 1) + " from " + label}
                                disabled={disabled}
                                onClick={() => write(withRowLines(
                                    answers, channelId, stageId,
                                    items.filter((_text, index) => index !== line),
                                    items.map((_text, index) => index).filter(index => index !== line)
                                ))} />
                        </>
                    );
                }}
            />
        );
    }
    function updateChannel(
        segmentId: string,
        channelId: string,
        patch: Partial<BusinessChannelValue>
    ) {
        updateSegment(segmentId, {
            channels: segmentOf(segmentId).channels.map(
                channel => channel.id === channelId
                    ? { ...channel, ...patch }
                    : channel
            )
        });
    }
    /*
        The two levels below an Offering are each stored as a chosen
        LIST plus a DETAIL MAP keyed by the same ids -- types and
        typeDetail.

        Two shapes rather than one because unticking must not
        destroy. Unticking is how a founder tries a relationship
        type on for size; it is not a request to throw away the
        Purpose, Approach or Goals written under it. The detail
        outlives the tick, so ticking again brings the work straight
        back -- the same thing Page 1 does with what is written
        under a competitor question its type later hides.
    */

    /** What is kept ABOUT ONE OFFERING, whoever it is sold to. */
    function offeringRelationshipsOf(
        segmentId: string,
        offeringId: string
    ): BusinessOfferingRelationshipsValue {
        const stored = segmentOf(segmentId).offerings.find(
            entry => entry.offeringId === offeringId
        ) ?? { ...createBusinessOfferingRelationships(), offeringId };
        // (The types its answers create, less those removed, then those added; never none -- relationshipTypesOf.)
        return { ...stored, types: relationshipTypesOf(stored.types, stored.dismissed ?? [], segments.find(segment => segment.id === segmentId), offeringId, identity) };
    }
    /** An Offering's relationships as saved: the types the founder added (`types`) and those removed (`dismissed`), before the answers' types are laid in. */
    function storedOfferingRelationshipsOf(segmentId: string, offeringId: string): BusinessOfferingRelationshipsValue {
        return segmentOf(segmentId).offerings.find(entry => entry.offeringId === offeringId) ?? createBusinessOfferingRelationships();
    }
    function updateOfferingRelationships(
        segmentId: string,
        offeringId: string,
        patch: Partial<BusinessOfferingRelationshipsValue>
    ) {

        const segment = segmentOf(segmentId);

        const known = segment.offerings.some(
            entry => entry.offeringId === offeringId
        );

        updateSegment(segmentId, {
            offerings: known
                ? segment.offerings.map(entry => entry.offeringId === offeringId
                    ? { ...entry, ...patch }
                    : entry)
                : [
                    ...segment.offerings,
                    {
                        offeringId,
                        ...createBusinessOfferingRelationships(),
                        ...patch
                    }
                ]
        });

    }
    function typeOf(
        segmentId: string,
        offeringId: string,
        typeId: string
    ): BusinessRelationshipTypeValue {
        return offeringRelationshipsOf(segmentId, offeringId)
            .typeDetail[typeId] ?? createBusinessRelationshipType();
    }
    function updateType(
        segmentId: string,
        offeringId: string,
        typeId: string,
        patch: Partial<BusinessRelationshipTypeValue>
    ) {

        const offering = offeringRelationshipsOf(segmentId, offeringId);

        updateOfferingRelationships(segmentId, offeringId, {
            typeDetail: {
                ...offering.typeDetail,
                [typeId]: {
                    ...typeOf(segmentId, offeringId, typeId),
                    ...patch
                }
            }
        });

    }
    /**
     * One interaction's answers, and how to change them.
     *
     * The Offering, the stage and the channel are not stored -- the
     * Channels table says which interactions exist, and this is
     * only what a person writes about each of them. `key` is what
     * businessInteractionKey makes of those three.
     */
    /**
     * One interaction's answers.
     *
     * `fallbacks` are the keys the same interaction's answers were
     * filed under before a row was one KIND of channel rather than
     * one channel. A row that has nothing of its own takes the
     * first of those that does, so an Approach written when
     * Instagram had a row of its own still shows now that Instagram
     * shares a row with TikTok. Only read, never written -- the
     * first edit files the answer under the current key.
     */
    function interactionOf(
        segmentId: string,
        offeringId: string,
        typeId: string,
        key: string,
        fallbacks: readonly string[] = [],
        /** The Goals a row not answered yet starts with (startGoals). */
        start: readonly string[] = []
    ): BusinessRelationshipInteractionValue {

        const kept = typeOf(segmentId, offeringId, typeId).interactions;

        if (kept[key]) {
            return kept[key];
        }

        for (const fallback of fallbacks) {

            const older = kept[fallback];

            if (older && (older.approach.trim().length > 0 || older.goals.length > 0)) {
                return older;
            }

        }

        return { ...createBusinessRelationshipInteraction(), goals: [...start] };

    }
    function updateInteraction(
        segmentId: string,
        offeringId: string,
        typeId: string,
        key: string,
        /* The same fallbacks the row is READ with. The first edit
           has to start from what the row is showing, or writing an
           Approach would silently drop the Goals shown beside it --
           they came from an older key, and a write that began from
           an empty answer would not carry them over. */
        fallbacks: readonly string[],
        patch: Partial<BusinessRelationshipInteractionValue>,
        start: readonly string[] = []
    ) {

        const type = typeOf(segmentId, offeringId, typeId);

        updateType(segmentId, offeringId, typeId, {
            interactions: {
                ...type.interactions,
                [key]: {
                    ...interactionOf(
                        segmentId, offeringId, typeId, key, fallbacks, start
                    ),
                    ...patch
                }
            }
        });

    }

    // (The Opening Date (Global Settings): Ready From starts at its month; 2.5, the second batch of the review.)
    const openingDate = asGlobalSettings(globalSettings).openingDate;
    // (No Fees fold on a subchannel's card: the fee is the fee card's on Infrastructure & Capability, read from the Channel Fee Table; owner, 2026-12-19 11:46 UTC+2.)

    return { identity, openingDate, capabilityValue, storedOfferingRelationshipsOf, asTiles, cards, channelActions, noPhysical, channelCategoryFoldKey, channelCategoryFoldKeys, channelTileId, collapsed, columnsDivider, currency, disabled, engagement, folds, interactionOf, offeringRelationshipsOf, onChange, onOpenCapability, onOpenFinancialFoundation, onOpenFoundation, openAction, segmentOf, segments, toggle, typeOf, updateChannel, updateInteraction, updateOfferingRelationships, updateSegment, updateType, value };

}
