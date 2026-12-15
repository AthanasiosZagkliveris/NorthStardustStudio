import { CSSProperties, ReactNode, useLayoutEffect } from "react";
import CardShell from "../cards/CardShell.tsx";
import { BUSINESS_JOURNEY_STAGES, relationshipTypeLabel, segmentHue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { DEMAND_SOURCES, demandResult } from "../../../framework/engine/DemandCapacity.ts";
import SectionTiles, { DialogHeading, stackedFace, type ItemMark, type SectionTile } from "../tiles/SectionTiles.tsx";
import { useSegmentPage } from "../tiles/segmentPage.ts";
import type { TileAdd } from "../tiles/SectionTileTypes.ts";
import { DEMAND_BLOCK_HELP } from "./engagement/shared.tsx";
import CardBoxes from "../cards/CardBoxes.tsx";
import { BusinessEmpty } from "../cards/BusinessCardFields.tsx";
import FoldAllToggle from "../fields/FoldAllToggle.tsx";
import { ActionPicker } from "./ChannelResources.tsx";
import { IsolationNote } from "./ActionMarkers.tsx";
import FoldArrow from "../fields/FoldArrow.tsx";
import { SECTIONS, segmentQuestions } from "./BusinessEngagementModel.ts";
import { BusinessEngagementEditorProps } from "./engagement/shared.tsx";

import { useEngagementState } from "./engagement/useEngagementState.tsx";
import { useEngagementChannelBoxes } from "./engagement/useEngagementChannelBoxes.tsx";
import { useEngagementRelationships } from "./engagement/useEngagementRelationships.tsx";
import { useEngagementDemand } from "./engagement/useEngagementDemand.tsx";
import { railId } from "../rails/railItems.ts";
import { BUSINESS_ENGAGEMENT_SECTIONS } from "../../../framework/engine/answers/AnswerUtils.ts";

export default function BusinessEngagementEditor(props: BusinessEngagementEditorProps) {

    // (On Foundation & Engagement this editor draws no frame: it hands each Segment's three tiles to the Segment's one chapter, and stays drawn, so its on-open
    // saves run for every Segment as before; segmentPage.ts. The chapter is told once this editor has drawn.)
    const segmentPage = useSegmentPage();
    useLayoutEffect(() => {
        segmentPage?.companionTiles.changed();
    });
    const part1 = useEngagementState(props);
    const part2 = { ...part1, ...useEngagementChannelBoxes({ ...part1 }) };
    const part3 = { ...part1, ...part2, ...useEngagementRelationships({ ...part1, ...part2 }) };
    const part4 = { ...part1, ...part2, ...part3, ...useEngagementDemand({ ...part1, ...part2, ...part3 }) };
    const { channelTileId, removedSources, typeOf, profilesOf, asTiles, channelCategoryFoldKeys, channelResourceTable, channelTiles, channelViewChoice, channelsFor, clearIsolation, collapsed, columnsDivider, demandFor, engagement, engagedOfferingIds, foldingSection, folds, heads, isolated, isolationNames, offeringRelationshipsOf, referenceColumn, relationshipsFor, segmentOf, segments, toggle } = part4;

    /*
        THE PAGE AS TILES (Questions 17, section 3, step one): one chapter per Segment, in the Segment's colour, as Page 1's, holding three Master Tiles -- Channels &
        Journey, Customer's Relationship, Sales Forecast (the channel expenses are the Inventory's: owner, 2026-11-12 19:54). Each opens its section in a dialog;
        the section's help is the "i" beside the dialog's heading. Every channel comes from the Foundation's answers (owner, 2026-11-16 16:31). No saved key changes.
    */
    if (asTiles && segments.length > 0) {

        /* A face's line of two columns: a name and its figure, the figure in bold (as the Financial Foundation's). */
        // (Its unit kept whole -- "40 a month" breaks, where it must, only after the number: owner, 2026-11-13 13:56, "Fix the structure of the master Tiles, use
        // divide lines"; the lines are the pairs list's own.)
        const pair = (name: string, figure: string) => name + "\u0001" + (figure ? "**" + figure.replace(/^(\S+) (.+)$/, (_all, number: string, unit: string) => number + " " + unit.replace(/ /g, "\u00a0")) + "**" : "");
        // (A name with a longer answer under it -- an Offering and its relationship types --, a line between one and the next: the tile list's own divider.)
        const stacked = stackedFace;
        const offeringName = (segment: (typeof segments)[number], offeringId: string) =>
            segment.offerings.find(offering => offering.id === offeringId)?.name.trim() || "Offering";

        const tilesOf = (segment: (typeof segments)[number]): SectionTile[] => {
            const answers = segmentOf(segment.id);
            const offeringIds = engagedOfferingIds(segment);
            const hue = segmentHue(segment);
            // (`head`: a view's choice on the title band, after the title -- the place a stage's Table or Tiles has; owner, 2026-12-10: "Place the channels and Journey
            // Stages in the top coloured band like the Tiles and Table".)
            const dialog = (title: string, info: readonly string[] | undefined, body: ReactNode, extra?: ReactNode, head?: ReactNode) => (
                <div className="column-tile-content" style={{ "--strategy-theme-hue": hue } as CSSProperties}>
                    <DialogHeading title={title} info={info ? [...info] : undefined} band>{head}</DialogHeading>
                    {/* (Its choices under the heading, in a row: the Inventory's bar, its radios.) */}
                    {extra && <div className="capability-overview-bar">{extra}</div>}
                    {body}
                </div>
            );
            /* ONE CARD TILE PER OFFERING (owner, 2026-11-12 17:33: "autogenerated tiles per offering"): made from Page 1's Offerings, in their order; pressing one opens
               that Offering's own block as a floating card. The ids are kept apart per tile (`rel:`, `dem:`), so a card asked for by id opens in its own tile. */
            const relTypes = (offeringId: string) => offeringRelationshipsOf(segment.id, offeringId).types
                .map(type => relationshipTypeLabel(type) ?? "").filter(label => label !== "");
            const expected = (offeringId: string) => {
                const result = demandResult(engagement.demand[offeringId], engagement.demand);
                return result.expected === null ? "" : result.recurring ? result.expected + " active" : result.expected + " a month";
            };
            // (Under the Offering's name on its relationship tile, the Profiles it serves, then its relationship types: owner, 2026-11-12 19:54.)
            // (The Offering's types: those its answers create and those the founder added -- relationshipTypesOf; no suggestion is left to show; owner, 2026-11-13 00:31.)
            const relLines = (offeringId: string) => [...profilesOf(segment, offeringId).map((profile, at) => profile.name.trim() || "Profile " + (at + 1)), ...relTypes(offeringId)];
            const relMarks = (offeringId: string): ItemMark[] => [...profilesOf(segment, offeringId).map(() => ({ plain: true })), ...relTypes(offeringId).map(() => ({ bullet: true }))];
            /*
                AN OFFERING'S DEMAND AS A DIALOG OF CARDS (owner, 2026-11-13 16:12: "Make the offering tiles, as a dialogue card, with each Source as an individual Nested
                Tile"): each Offering is a tile -- its expected sales, then its sources --, opening a dialog of card tiles: Expected Sales (how its customers buy, the
                result, the Channels That Bring Them), then a tile per Customer Source, each opening that source's card; with All, the sources the Foundation suggests
                stand faded after them (pressing one adds it, with its channel, and opens its card) and the Add Card tile adds a blank one.
            */
            const demCardId = (offeringId: string, part: string) => "dems:" + offeringId + "|" + part;
            const sourceLabel = (type: string) => DEMAND_SOURCES.find(entry => entry.id === type)?.label ?? "";
            // (An Other source made from an Other channel is called by that channel's name: owner, 2026-11-16 19:18.)
            // (A source made by the answers is one per kind, "Sales funnel", its channels listed under it: owner, 2026-11-16 20:22.)
            const sourceName = (source: { type: string; name?: string; group?: string }) => (source.type === "other" && source.name) || source.group || sourceLabel(source.type);
            // (A source's channels, one line each on its tile: owner, 2026-11-18 12:41, "This information should be on the source Tiles".)
            const sourceChannels = (source: { channelId: string; channelIds?: readonly string[] }) => ((source.channelIds ?? []).length > 0 ? source.channelIds! : [source.channelId]).map(channelLabel).filter(Boolean);
            const channelLabel = (channelId: string) => segmentOf(segment.id).channels.find(channel => channel.id === channelId)?.name.trim() ?? "";
            const sourceLine = (offeringId: string, sourceId: string) => {
                const part = demandResult(engagement.demand[offeringId], engagement.demand).sources.find(entry => entry.id === sourceId);
                return part && part.expected !== null ? "About " + part.expected + (engagement.demand[offeringId]?.recurring ? " new a month" : " a month") : "";
            };
            const demTiles = (): SectionTile[] => offeringIds.map((offeringId, at) => {
                const name = offeringName(segment, offeringId);
                const sources = engagement.demand[offeringId]?.sources ?? [];
                // (No add: every source comes from the answers, as the channels do; owner, 2026-11-16 19:18.)
                const add: TileAdd | undefined = undefined;
                const names = sources.map((source, index) => sourceName(source) || "Source " + (index + 1));
                return {
                    id: segment.id + ":dem:" + offeringId,
                    title: (at + 1) + ". " + name,
                    view: true,
                    bareCards: true,
                    // (Its expected sales, then each source by its kind.)
                    items: [...(expected(offeringId) ? [expected(offeringId)] : []), ...names],
                    itemMarks: [...(expected(offeringId) ? [{ bullet: true }] : []), ...names.map(() => ({ bullet: true }))],
                    links: [...(expected(offeringId) ? [undefined] : []), ...sources.map(source => ({ card: demCardId(offeringId, source.id) }))],
                    holds: sources.map(source => demCardId(offeringId, source.id)),
                    add,
                    cardFor: (id: string) => {
                        const part = id.startsWith("dems:" + offeringId + "|") ? id.slice(("dems:" + offeringId + "|").length) : "";
                        return part ? floatingOf(demandFor(segment, offeringId, name, true, part)) : null;
                    },
                    // (Expected Sales a section of the dialog itself -- how its customers buy, the result --, the sources its tiles under it: owner, 2026-11-13 16:35. The
                    // Channels That Bring Them are each source's, on its tile and in its card: owner, 2026-11-18 12:41.)
                    content: () => dialog(name, [SECTIONS.relationships.instructions[3], ...DEMAND_BLOCK_HELP.map(point => typeof point === "string" ? point : "")].filter(Boolean) as string[], (
                        <>
                        {demandFor(segment, offeringId, name, true, "expected")}
                        <CardBoxes
                            label={"Sales Forecast of " + name}
                            what="Customer Source"
                            autoStart={false}
                            add={add}
                            items={[
                                ...sources.map((source, index) => ({
                                    id: demCardId(offeringId, source.id),
                                    number: index + 1,
                                    name: sourceName(source),
                                    unnamed: "Source " + (index + 1),
                                    // (Its channels, then what it gives.)
                                    lines: [...sourceChannels(source), sourceLine(offeringId, source.id)].filter(Boolean),
                                    own: true,
                                    content: () => null
                                }))
                            ]}
                        />
                        {removedSources(segment, offeringId)}
                        </>
                    ))
                };
            });
            /*
                A TILE THAT HOLDS SEVERAL CARDS OPENS A DIALOG OF THEM (owner, 2026-11-13 04:58: "Tiles that could contain more than one floated card, should also open to
                dialogue cards"): each Offering is a tile -- its Profiles under its name, then its relationship types --, opening a dialog of a card tile per type (and,
                with All, the Add Card tile); each type's tile opens that type's card. As a channel's tile opens its subchannels.
            */
            const typeCardId = (offeringId: string, typeId: string) => "relt:" + offeringId + "|" + typeId;
            const typeLabel = (typeId: string) => relationshipTypeLabel(typeId) || "Relationship Type";
            const relTiles = (): SectionTile[] => offeringIds.map((offeringId, at) => {
                const types = offeringRelationshipsOf(segment.id, offeringId).types;
                const profiles = profilesOf(segment, offeringId);
                const name = offeringName(segment, offeringId);
                // (No "+": every type comes from the answers -- O7, written-in help included --, as the channels do; owner, 2026-11-16 19:18.)
                const add: TileAdd | undefined = undefined;
                return {
                    id: segment.id + ":rel:" + offeringId,
                    // (Numbered as the Offering's tile in Sales Forecast.)
                    title: (at + 1) + ". " + name,
                    view: true,
                    // (A type's card, opened from the Offering's dialog, carries no box name: the dialog's heading says it.)
                    bareCards: true,
                    items: relLines(offeringId),
                    itemMarks: relMarks(offeringId),
                    links: [...profiles.map(() => undefined), ...types.map(typeId => ({ card: typeCardId(offeringId, typeId) }))],
                    holds: types.map(typeId => typeCardId(offeringId, typeId)),
                    // (Its dialog shows its types alone while none is removed: one type then opens at once; with one removed, the dialog and its Removed list.)
                    // (No Removed list on a relationship dialog (owner, 2026-11-18 10:38): its types alone, so one type opens at once.)
                    lone: true,
                    add,
                    cardFor: (id: string) => {
                        const typeId = id.startsWith("relt:" + offeringId + "|") ? id.slice(("relt:" + offeringId + "|").length) : "";
                        return types.includes(typeId) ? floatingOf(relationshipsFor(segment, offeringId, true, typeId)) : null;
                    },
                    content: () => dialog(name, SECTIONS.relationships.instructions.slice(0, 3), (
                        <>
                        <CardBoxes
                            label={"Relationship types of " + name}
                            what="Relationship Type"
                            autoStart={false}
                            add={add}
                            items={types.map((typeId, at) => ({
                                id: typeCardId(offeringId, typeId),
                                number: at + 1,
                                name: typeLabel(typeId),
                                unnamed: "Relationship Type",
                                // (Its Purpose, the line that says what it is for.)
                                lines: typeOf(segment.id, offeringId, typeId).purpose.trim() ? [typeOf(segment.id, offeringId, typeId).purpose.trim()] : [],
                                own: true,
                                content: () => null
                            }))}
                        />
                        </>
                    ))
                };
            });
            // (The card is its own shell, BusinessCard, straight in the content: the floating card styles of the Foundation's cards reach it.)
            const floatingOf = (body: ReactNode) => <div className="column-tile-content" style={{ "--strategy-theme-hue": hue } as CSSProperties}>{body}</div>;

            return [
                {
                    id: segment.id + ":channels",
                    // (Its title on two lines, as a Master Tile's long title is: layout rules 9, "A title with a forced break"; owner, 18:41.)
                    title: "Channels &\nJourney",
                    // (The chapter's three Master Tiles keep the size of a 2 x 2 chapter's, two to a row, as Page 1's: layout rules 9, "Large tiles".)
                    large: true,
                    anchor: "engagement-section-" + segment.id + "-channels",
                    // (The Customer Channel section a link names: the first Segment's tile; Design 2 s10.)
                    also: [railId(BUSINESS_ENGAGEMENT_SECTIONS[0])],
                    // The five stages, each with the number of channels used at it.
                    items: (BUSINESS_JOURNEY_STAGES.map(stage => pair(stage.label, String(answers.channels.filter(channel => channel.stages.includes(stage.id)).length)))),
                    // (Each item a link to what it names, as the other Master Tiles' items: a stage opens its tile in the dialog; owner, 2026-11-14 11:15.)
                    links: BUSINESS_JOURNEY_STAGES.map(stage => ({ box: channelTileId(segment.id, "stage-" + stage.id) })),
                    content: () => dialog("Channels & Journey", [...SECTIONS.channels.instructions, "Faded channels and subchannels stand ready to add: those your Foundation answers suggest list what they suggest, and pressing any of them adds it.", "Place the tiles by Channels, or by Journey to see the subchannels used at each stage."], channelTiles(segment), (
                        // (The isolation note while one stands; the choice of how the tiles are placed stands on the title band.)
                        isolated && isolated.segmentId === segment.id ? <IsolationNote kind={isolated.kind === "action" ? "shared" : "linked"} names={isolationNames()} onClear={clearIsolation} /> : null
                    ), channelViewChoice(segment))
                },
                {
                    id: segment.id + ":relationships",
                    title: "Customer's\nRelationship",
                    large: true,
                    anchor: "engagement-section-" + segment.id + "-relationships",
                    also: [railId(BUSINESS_ENGAGEMENT_SECTIONS[1])],
                    // Each Offering with its relationship types.
                    items: stacked(offeringIds.map(offeringId => ({ name: offeringName(segment, offeringId), under: offeringRelationshipsOf(segment.id, offeringId).types
                        .map(type => relationshipTypeLabel(type) ?? "").filter(label => label !== "").join(", ") }))),
                    // (Each Offering a link to its tile in the dialog; the lines between them none.)
                    links: offeringIds.flatMap((offeringId, at) => [...(at > 0 ? [undefined] : []), { box: segment.id + ":rel:" + offeringId }]),
                    group: "Customer's Relationship",
                    content: () => dialog("Customer's Relationship", SECTIONS.relationships.instructions.slice(0, 3), offeringIds.length > 0
                        ? <SectionTiles label={"Customer's Relationship of " + (segment.name.trim() || "this Segment")} hue={segmentHue(segment)} tiles={relTiles()} />
                        : relationshipsFor(segment))
                },
                {
                    id: segment.id + ":demand",
                    // (Sales Forecast, formerly Demand & Conversion: owner, 2026-11-20 23:49 UTC+2; on one line, as Channel Costs.)
                    title: "Sales Forecast",
                    large: true,
                    anchor: "engagement-section-" + segment.id + "-demand",
                    // Each Offering with its expected sales a month (active clients for a recurring one), laid out as Customer's Relationship's: the Offering, its
                    // figure in bold under it, a line between one and the next (owner, 2026-11-14 20:08: "consistent ... like the Customer's Relationship Master Tile").
                    items: stacked(offeringIds.map(offeringId => {
                        const result = demandResult(engagement.demand[offeringId], engagement.demand);
                        return { name: offeringName(segment, offeringId), under: result.expected === null ? "" : result.recurring ? result.expected + " active" : result.expected + " a month" };
                    })),
                    // (Each Offering a link to its tile in the dialog; the lines between them none.)
                    links: offeringIds.flatMap((offeringId, at) => [...(at > 0 ? [undefined] : []), { box: segment.id + ":dem:" + offeringId }]),
                    group: "Sales Forecast",
                    content: () => dialog("Sales Forecast", [SECTIONS.relationships.instructions[3], ...DEMAND_BLOCK_HELP.map(point => typeof point === "string" ? point : "")].filter(Boolean) as string[], offeringIds.length > 0
                        ? <SectionTiles label={"Sales Forecast of " + (segment.name.trim() || "this Segment")} hue={segmentHue(segment)} tiles={demTiles()} />
                        : null)
                }
            // (Channel Costs is no tile of its own: the channel expenses are the Inventory's, its Channel Costs set-up; owner, 2026-11-12 19:54.)
            ];
        };

        if (segmentPage) {
            for (const segment of segments) {
                segmentPage.companionTiles.set(segment.id, tilesOf(segment));
            }
            // (A resource waiting for one of its channel's actions: the table's action lines take a click.)
            return <ActionPicker />;
        }

        return (
            <div className="answer-columns business-foundation business-engagement business-capability column-tiles-page" style={{ "--answer-column-count": 1 } as CSSProperties}>
                {/* A resource waiting for one of its channel's actions: the table's action lines take a click. */}
                <ActionPicker />
                <div className="business-foundation-segment-frames">
                    {segments.map((segment, index) => {
                        const name = (segments.length > 1 ? (index + 1) + ". " : "") + (segment.name.trim() || "Segment");
                        return (
                            <CardShell
                                key={segment.id}
                                data-anchor={"engagement-segment-" + segment.id}
                                style={{ "--strategy-theme-hue": segmentHue(segment) } as CSSProperties}
                            >
                                <div className="card-scroll">
                                    <div className="business-capability-section business-capability-tiles-section">
                                        {/* The Segment's chapter, named as on Page 1 (its name is edited there). */}
                                        <div className="business-engagement-section-head tiles-frame-head"><span className="field-group-title business-foundation-subhead">{name}</span></div>
                                        <SectionTiles label={name + ": Channels & Journey, Customer's Relationship, Sales Forecast"} hue={segmentHue(segment)} tiles={tilesOf(segment)} />
                                    </div>
                                </div>
                            </CardShell>
                        );
                    })}
                </div>
            </div>
        );

    }

    return (

        <div
            className="answer-columns business-foundation business-engagement"
            style={{ "--answer-column-count": 2 } as CSSProperties}
        >

            {/* A resource waiting for one of its channel's actions: the table's action lines take a click. */}
            <ActionPicker />

            {/* Row 1: the two section titles. */}
            {/* (As tiles, each section carries its own title inside the Segment's frame: the same two titles are not said again above it.) */}
            {!asTiles && heads.map(head => (
                <h3 className="answer-column-label" key={"title-" + head.number}>
                    <span className="answer-column-label-number">
                        {head.number + "."}
                    </span>
                    <span className="answer-column-label-text">{head.title}</span>
                </h3>
            ))}

            {/* Row 3: the process line, the boundary between what
                the page says and what it asks. */}
            {columnsDivider && (
                <div className="answer-columns-divider">
                    {columnsDivider}
                </div>
            )}

            {/* Row 4: ONE INPUT CARD PER SEGMENT, in the Segment's
                own colour -- Page 1's card, continued.

                Both sections are answered about a Segment, so a
                Segment is what a card holds: the Foundation it
                refers to, the channels that reach it, and the
                relationships kept with its Profiles. */}
            {segments.length === 0 ? (
                <div className="business-engagement-page-empty">
                    <BusinessEmpty>
                        Define a Customer Segment on Foundation & Engagement first.
                        Everything on this page is answered about one.
                    </BusinessEmpty>
                </div>
            ) : segments.map((segment, segmentIndex) => {

                const key = "engagement-" + segment.id;

                const open = !collapsed.has(key);

                const segmentArrow = (
                    <FoldArrow
                        open={open}
                        label={"Segment " + (segmentIndex + 1)}
                        onToggle={() => toggle(key)}
                    />
                );

                return (
                    <CardShell
                        
                        key={segment.id}
                        data-anchor={"engagement-segment-" + segment.id}
                        role="group"
                        aria-label={"Segment " + (segmentIndex + 1) + ": " +
                            (segment.name.trim().length > 0 ? segment.name.trim() : "Not named yet")}
                        /* The Segment's OWN colour, chosen on Page 1
                           and carried here: the same Segment is the
                           same colour on both pages, which is most
                           of what makes this read as the next page
                           rather than a different feature. */
                        style={{ "--strategy-theme-hue": segmentHue(segment) } as CSSProperties}
                    >

                        {/* NO HEAD ROW OF ITS OWN: the card's fold arrow
                            stands next to "1. SEGMENT", the first
                            column's heading, in the card's arrow
                            column. Folded, that heading stands alone
                            with the Segment's name, as a folded card
                            shows its name. */}
                        {open ? (
                            <div className="business-engagement-references">

                                <div className="business-engagement-reference-columns">

                                    {referenceColumn(
                                        "Segment",
                                        "Segment",
                                        segmentQuestions,
                                        [{
                                            key: segment.id,
                                            name: segment.name,
                                            description: segment.description
                                        }],
                                        true,
                                        segmentIndex + 1,
                                        segmentArrow
                                    )}

                                    {referenceColumn(
                                        "Profiles",
                                        "Profile",
                                        () => SECTIONS.channels.profileInformation,
                                        segment.profiles.map(profile => ({
                                            key: profile.id,
                                            name: profile.name,
                                            description: profile.description
                                        })),
                                        true
                                    )}

                                    {referenceColumn(
                                        "Offerings",
                                        "Offering",
                                        () => SECTIONS.channels.offeringInformation,
                                        segment.offerings.map(offering => ({
                                            key: offering.id,
                                            name: offering.name,
                                            description: offering.description
                                        })),
                                        true
                                    )}

                                </div>

                            </div>
                        ) : (
                            <div className="business-engagement-references business-engagement-segment-folded">
                                <span className="business-foundation-label-info">
                                    <span className="field-group-title business-foundation-subhead">
                                        {segmentArrow}
                                        <span className="business-engagement-reference-number">
                                            {(segmentIndex + 1) + "."}
                                        </span>
                                        Segment
                                    </span>
                                </span>
                                <span className="strategy-name-static">
                                    {segment.name.trim().length > 0
                                        ? segment.name
                                        : "Not named yet"}
                                </span>
                            </div>
                        )}

                        {open && (
                        <>

                                {/* Each section folds away. Both of
                                    them run to a table, and a founder
                                    working on one has no use for the
                                    other underfoot. */}
                                {foldingSection(
                                    segment.id + "-channels",
                                    "1. Customer Channel",
                                    () => (
                                        <>
                                            {asTiles ? channelTiles(segment) : channelsFor(segment)}
                                            {channelResourceTable(segment)}
                                        </>
                                    ),
                                    0,
                                    <>
                                        {isolated && isolated.segmentId === segment.id && (
                                            <IsolationNote
                                                kind={isolated.kind === "action" ? "shared" : "linked"}
                                                names={isolationNames()}
                                                onClear={clearIsolation}
                                            />
                                        )}
                                        <FoldAllToggle
                                            ids={channelCategoryFoldKeys(segment.id)}
                                            folds={folds}
                                            label="channel categories"
                                        />
                                    </>
                                )}

                                <>
                                {foldingSection(
                                    segment.id + "-relationships",
                                    "2. Customer Relationship",
                                    () => relationshipsFor(segment),
                                    1,
                                    <FoldAllToggle
                                        ids={engagedOfferingIds(segment).map(
                                            offeringId => "relationship-offering-" + offeringId
                                        )}
                                        /* Cascades into each Offering's
                                           Sales Forecast block. */
                                        nested={engagedOfferingIds(segment).map(
                                            offeringId => "demand-" + offeringId
                                        )}
                                        folds={folds}
                                        label="offerings"
                                    />
                                )}

                                {/* SALES FORECAST, a section of its own after the table: for each Offering, how its customers come, and so how many sales to expect. */}
                                {foldingSection(
                                    segment.id + "-demand",
                                    "3. Sales Forecast",
                                    () => (
                                        <div className="business-demand-section">
                                            {engagedOfferingIds(segment).map(offeringId => (
                                                <div className="business-demand-cell" key={offeringId} data-anchor={"demand-section-" + offeringId}>
                                                    {demandFor(segment, offeringId, segment.offerings.find(offering => offering.id === offeringId)?.name.trim() || "Offering")}
                                                </div>
                                            ))}
                                        </div>
                                    ),
                                    1
                                )}
                                </>
                        </>
                        )}

                    </CardShell>
                );

            })}

        </div>

    );

}
