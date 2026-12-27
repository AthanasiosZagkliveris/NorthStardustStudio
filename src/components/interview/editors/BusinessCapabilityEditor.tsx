import { BAND_QUERY, MONITOR_QUERY } from "../../../hooks/useVerticalLayout.ts";
import { toneHue } from "../tiles/CardTile.tsx";
import { asBusinessEngagementValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { offeringChannelRevenue, offeringMonthlyRevenue, offeringPayingRevenue, referralOnly } from "../../../framework/engine/DemandCapacity.ts";
import { isPercentRow } from "../tiles/capabilityFloor.ts";
import { asFinancialSustainabilityValue } from "../../../framework/engine/financial/revenueStored.ts";
import CardShell from "../cards/CardShell.tsx";
import AddButton from "../../controls/AddButton.tsx";
import { StackUnderContext } from "../tiles/DialogLevels.tsx";
import LegalEntityEditor from "./LegalEntityEditor.tsx";
import { withoutCards } from "../../../framework/engine/cards/GeneratedCards.ts";
import { CSSProperties, useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { freshCards } from "../cards/freshCards.ts";
import { BUSINESS_CAPABILITY_SECTIONS, BusinessActivityValue, stableCardHue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { MissingMapContext } from "../cards/BusinessCardFields.tsx";
import { asFinancialFoundationValue, moneyFormatter } from "../../../framework/engine/financial/FinancialModel.ts";
import { inventoryClassification } from "../../../framework/engine/InventoryClassification.ts";
import { railId } from "../rails/railItems.ts";
import CardBoxes, { CardBox } from "../cards/CardBoxes.tsx";
import SectionTiles, { SQUEEZED_ROW_MIN, CHANNEL_TILE_HUE, otherColumn, FloatingCards, SectionTile } from "../tiles/SectionTiles.tsx";
import { OFFERING_MADE_TILE_HUE } from "../tiles/SectionTileGeometry.tsx";
import CardTitleHelp from "../cards/CardTitleHelp.tsx";
import CapabilityOverview from "../tiles/CapabilityOverview.tsx";
import { chargedFeeFor } from "../../../framework/engine/financial/CalculatedLines.ts";
import { createGlobalSettings } from "../../../framework/engine/GlobalSettings.ts";
import { asLegalEntityValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { SECTIONS } from "./BusinessCapabilityModel.ts";
import type { BusinessCapabilityEditorProps } from "./capability/types.ts";
import { useCapabilityState } from "./capability/useCapabilityState.tsx";
import { useCapabilityCardFields } from "./capability/useCapabilityCardFields.tsx";
import { useCapabilityPeopleCards } from "./capability/useCapabilityPeopleCards.tsx";
import { useCapabilityActivityAndDelivery } from "./capability/useCapabilityActivityAndDelivery.tsx";
import { useCapabilitySections } from "./capability/useCapabilitySections.tsx";
import { workPlaceOf } from "../../../framework/engine/legal/PlaceOfWork.ts";

/**
 * The Business System's Infrastructure & Capability section (see
 * AnswerType.BusinessCapability).
 *
 * Two sections holding the same three subsections: what the
 * ORGANIZATION needs to exist and operate, and what each OFFERING
 * needs on top of that.
 *
 * The three subsections are not three lists. A resource that is
 * "Provided" needs a provider under the third; one that needs
 * making or looking into creates an activity under the second; an
 * activity's responsible founder collects its name under their own
 * Responsibilities in the first. The page is wired to itself, and
 * that wiring is most of what it is for.
 */
export default function BusinessCapabilityEditor(props: BusinessCapabilityEditorProps) {

    const part1 = useCapabilityState(props);
    const part2 = { ...part1, ...useCapabilityCardFields({ ...part1 }) };
    const part3 = { ...part1, ...part2, ...useCapabilityPeopleCards({ ...part1, ...part2 }) };
    const part4 = { ...part1, ...part2, ...part3, ...useCapabilityActivityAndDelivery({ ...part1, ...part2, ...part3 }) };
    const part5 = { ...part1, ...part2, ...part3, ...part4, ...useCapabilitySections({ ...part1, ...part2, ...part3, ...part4 }) };
    const { activityBox, activityCardFor, capability, foundationOfferings, openEngagementAction, cardLinks, cards, channelToneIds, childCard, columnsDivider, completedCaption, completedActivities, disabled, discard, financialFoundation, floor, foldingGroup, founderCard, founders, foundersProfile, globalSettings, legalEntity, legalEntityFounders, legalEntityPrefill, legalExpenses, legalUnder, missingById, namesOf, onChangeLegalEntity, openLegalExpense, openingDate, organisationCurrency, pair, parentCard, pending, setCategoryActivities, setLegalUnder, setPair, setPending, showInstructions, update, write } = part5;

    // THE INVENTORY AND COMPLETED ROW stands IN THE FOOTER'S BAND (level with the Back link), centred under the two cards, so the cards keep all the room above it; the row takes no room
    // of its own in the page. Where the cards are stacked (a narrow window) it follows them and is squeezed into the room the window leaves (never under SQUEEZED_ROW_MIN, never over 215px).
    useLayoutEffect(() => {
        const squeeze = () => {
            const row = document.querySelector<HTMLElement>(".section-tiles-completed");
            if (!row) {
                return;
            }
            const tiles = row.querySelector<HTMLElement>(".section-tiles");
            const footerBox = document.querySelector<HTMLElement>(".workspace-footer")?.getBoundingClientRect();
            const footer = footerBox?.height ?? 64;
            const cards = [...document.querySelectorAll<HTMLElement>(".answer-columns.business-capability > .business-foundation-card")];
            const stacked = cards.length > 1 && Math.abs(cards[0].getBoundingClientRect().left - cards[1].getBoundingClientRect().left) < 4;
            let side: number;
            // SQUARES UNDER THE TILES ABOVE, WHERE THERE IS ROOM (owner, 2026-11-10: "When there is space, make the inventory and completed tiles (bricks) squares
            // (like the regular tiles) and place them to align with their top tiles, letting 12 px gap from above"): the page tile's side, in the first two columns
            // of tiles of the cards above, 12px under the cards; only while that square ends above the footer. Otherwise the row is the footer's band, as before.
            const pageTiles = cards.flatMap(card => [...card.querySelectorAll<HTMLElement>(".section-tile-slot > .section-tile")]).filter(tile => tile.offsetWidth > 0);
            const pageSide = pageTiles[0]?.offsetWidth ?? 0;
            const cardsBottom = Math.max(0, ...cards.map(card => card.getBoundingClientRect().bottom));
            // (In the centre, under the two middle columns of the page's tiles: owner, 2026-11-10, 20:50, "Place the inventory and the completed tiles in the centre".)
            const allColumns = [...new Set(pageTiles.map(tile => Math.round(tile.getBoundingClientRect().left)))].sort((a, b) => a - b);
            const middle = Math.max(0, Math.floor(allColumns.length / 2) - 1);
            const columnsLeft = allColumns.slice(middle, middle + 2);
            // (As large as the page's tiles where the room allows, smaller where it does not, down to 150px, under which they stay the footer's bricks.)
            const room = footerBox ? Math.floor(footerBox.top - 12 - (cardsBottom + 12)) : 0;
            const squareSide = Math.min(pageSide, room);
            // (ALWAYS THE FOOTER'S BUTTONS NOW (owner, 2026-11-23 20:58 and 21:57 UTC+2: "The footing should have minimum space for a button (Inventory, add chapter,
            // completed)"; "the inventory and completed tiles are off place"): the page follows its tiles, so the room under the cards is no longer kept for squares;
            // on a wide screen the row is the band's two buttons, level with Back, whatever the window's height.)
            // (MASTER TILES ON A MONITOR (owner, 2026-12-12 07:44 UTC+2, his 2040 x 1110 screen: "When there is space (monitor) the inventory and Completed tiles should
            // get the size and style (coloured bands) of the other tiles in the page"; Design 2 s12, "Master tiles on a monitor"): in the monitor screen group (Design 2 s4),
            // where a whole master tile fits between the cards and the footer's band, 12px clear of each, they are master tiles: the page tile's side, square, their
            // title on its band. Short of that room, and on every other screen, they stay the band's rectangles.)
            const monitor = typeof window.matchMedia === "function" && window.matchMedia(MONITOR_QUERY).matches;
            const squares = monitor && !stacked && !!footerBox && !!tiles && pageSide > 0 && columnsLeft.length >= 2 && squareSide >= pageSide;
            // (Marked while they are master tiles: their title band is the master tiles' two lines, the Completed's band its grey -- 01-tiles-and-dialog.css,
            // 02-open-cards-and-boxes.css.)
            row.toggleAttribute("data-master", squares);
            row.style.removeProperty("--completed-width");
            if (tiles) {
                tiles.style.gridTemplateColumns = "";
                tiles.style.columnGap = "";
            }
            if (squares && tiles) {
                side = squareSide;
                row.style.height = "0";
                row.style.overflow = "visible";
                row.style.setProperty("--completed-width", side + "px");
                tiles.style.gridTemplateColumns = "repeat(2, " + side + "px)";
                // (12px apart where they are smaller than the page's tiles; at the page's size, in the two middle columns exactly. Either way centred on the page.)
                const gap = side < pageSide ? 12 : columnsLeft[1] - columnsLeft[0] - side;
                tiles.style.columnGap = gap + "px";
                tiles.style.transform = "";
                tiles.style.position = "relative";
                tiles.style.zIndex = "40";
                const first = tiles.querySelector<HTMLElement>(".section-tile-slot")?.getBoundingClientRect();
                const top = row.getBoundingClientRect().top;
                tiles.style.transform = "translate(" + Math.round((columnsLeft[0] + columnsLeft[1] + pageSide) / 2 - (2 * side + gap) / 2 - (first?.left ?? columnsLeft[0])) + "px, " + Math.round(cardsBottom + 12 - top) + "px)";
            } else if (!stacked && footerBox && footerBox.height > 0 && tiles) {
                // (Only where the band is drawn: a phone turned sideways has none (Records 2, section 5.14), and the row follows the chapters there.)
                // (In the footer's band they are rectangles of the band's buttons, "+ Add Segment"'s size: --add-button-height high, --band-button-width wide (owner,
                // 2026-11-22 18:58 UTC+2; global.css).)
                const buttonHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--add-button-height")) || 44;
                side = Math.min(SQUEEZED_ROW_MIN, buttonHeight, Math.round(footer - 8));
                row.style.height = "0";
                row.style.overflow = "visible";
                tiles.style.transform = "";
                const top = row.getBoundingClientRect().top;
                tiles.style.position = "relative";
                tiles.style.zIndex = "40";
                // (Centred under the two cards (owner, 2026-11-10 20:50 UTC+2, "Place the inventory and the completed tiles in the centre"), measured from the cards:
                // the row spans the page's grid, which reaches past the cards where they hug their tiles -- owner, 2026-11-23 22:18 UTC+2, "Is the inventory and completed
                // tiles at their proper position?".)
                const cardsLeft = Math.min(...cards.map(card => card.getBoundingClientRect().left));
                const cardsRight = Math.max(...cards.map(card => card.getBoundingClientRect().right));
                const slots = [...tiles.querySelectorAll<HTMLElement>(".section-tile-slot")].map(slot => slot.getBoundingClientRect()).filter(box => box.width > 0);
                const shift = slots.length > 0 && cards.length > 0 ? Math.round((cardsLeft + cardsRight) / 2 - (Math.min(...slots.map(box => box.left)) + Math.max(...slots.map(box => box.right))) / 2) : 0;
                // (ABOVE THE BAND ON A TOUCH SCREEN (owner, 2026-11-24 00:21 UTC+2: "place the rail at the footing, and any other buttons (inventory, completed, etc.)
                // above it"): the band holds the rails there, so the row stands on it, 6px above.)
                const above = typeof window.matchMedia === "function" && window.matchMedia(BAND_QUERY).matches;
                const rowTop = above ? footerBox.top - 6 - side : footerBox.top + (footer - side) / 2;
                tiles.style.transform = "translate(" + shift + "px, " + Math.round(rowTop - top) + "px)";
            } else {
                row.style.height = "";
                row.style.overflow = "";
                if (tiles) {
                    tiles.style.transform = "";
                    tiles.style.position = "";
                    tiles.style.zIndex = "";
                }
                const room = window.innerHeight - row.getBoundingClientRect().top - footer - 12;
                // (Square, 215px, while the window has the room; the height alone gives way when it has not, so the tiles become rectangles.)
                side = Math.round(Math.max(SQUEEZED_ROW_MIN, Math.min(215, room)));
            }
            // (ONE MASTER TILE WIDE (owner, 2026-11-25: "the Inventory and Completed tile's width should be related to the master tiles
            // width, and be aligned underneath them"): each as wide as a master tile, under the two middle columns of tiles above;
            // the row keeps its height and its place in the band or under the cards.)
            const firstTile = pageTiles[0]?.getBoundingClientRect();
            const secondTile = firstTile ? pageTiles.map(tile => tile.getBoundingClientRect()).find(box => Math.abs(box.top - firstTile.top) < 2 && box.left > firstTile.right) : undefined;
            if (tiles && firstTile && secondTile) {
                const width = Math.round(firstTile.width);
                row.style.setProperty("--completed-width", width + "px");
                tiles.style.gridTemplateColumns = "repeat(2, " + width + "px)";
                // (UNDER THE TWO MIDDLE COLUMNS OF TILES (owner, 2026-11-27 13:46 UTC+2, his screenshot of Infrastructure & Capability: "move the inventory and Completed a bit at
                // the sides to align with th master tiles above them"): the pair's gap is the gap between those two columns -- across the two chapters where they stand side
                // by side, 12px inside one chapter -- so Inventory's edges are the tiles' above it and Completed's too. It was the 12px of one chapter's tiles, so
                // the pair stood inward of the columns above it.)
                tiles.style.columnGap = Math.round(columnsLeft.length >= 2 ? columnsLeft[1] - columnsLeft[0] - firstTile.width : secondTile.left - firstTile.right) + "px";
                const lift = /translate\([^,]+,\s*(-?[\d.]+)px\)/.exec(tiles.style.transform)?.[1] ?? "0";
                tiles.style.transform = "translate(0px, " + lift + "px)";
                // (CENTRED UNDER THE CHAPTERS (owner, 2026-11-26: "Correct idea, but place them in the centre"): the pair's middle on the middle of the cards above.)
                const pairSlots = [...tiles.querySelectorAll<HTMLElement>(".section-tile-slot")].map(slot => slot.getBoundingClientRect()).filter(box => box.width > 0);
                if (pairSlots.length > 0 && cards.length > 0) {
                    const cardsMiddle = (Math.min(...cards.map(card => card.getBoundingClientRect().left)) + Math.max(...cards.map(card => card.getBoundingClientRect().right))) / 2;
                    const pairMiddle = (Math.min(...pairSlots.map(box => box.left)) + Math.max(...pairSlots.map(box => box.right))) / 2;
                    tiles.style.transform = "translate(" + Math.round(cardsMiddle - pairMiddle) + "px, " + lift + "px)";
                }
            }
            row.style.setProperty("--section-tile-size", side + "px");
            // (Squeezed under what a list needs, the tiles keep their titles.)
            if (side < 150) {
                row.setAttribute("data-squeezed", "");
            } else {
                row.removeAttribute("data-squeezed");
            }
        };
        squeeze();
        const later = window.setTimeout(squeeze, 300);
        window.addEventListener("resize", squeeze);
        // (The cards above give the row its room: measured again when they have their size.)
        window.addEventListener("tiles-fit", squeeze);
        return () => {
            window.clearTimeout(later);
            window.removeEventListener("resize", squeeze);
            window.removeEventListener("tiles-fit", squeeze);
        };
    });
    /**
     * WHAT A CARD TILE SAYS (CardTile.tsx -- the same lines as in Inventory): where the card belongs, its status and its cost, its links as circles, the
     * colour of its section. Read from the floor's rows, so the grids of cards and the overlay can never differ.
     */
    // (A card just made and still open is not flagged: the floor reads freshCards, and this renders again when that changes.)
    useSyncExternalStore(freshCards.subscribe, freshCards.snapshot);
    function completedBoxes(group: { id: string; list: BusinessActivityValue[]; done: BusinessActivityValue[] }, first = 1) {
        return group.done.map((activity, position) => activityBox(
            "infrastructure",
            activity,
            first + position,
            (patch) => setCategoryActivities(group.id, group.list.map(entry => entry.id === activity.id ? { ...entry, ...patch } : entry)),
            () => setCategoryActivities(group.id, group.list.filter(entry => entry.id !== activity.id))
        ));
    }
    /**
     * THE "ALL TILES" TILE, beside Completed (outside both sections, under Offering's Capability's card): its dialog lists every Resource, Activity,
     * Partner, Provider, the Workspace, the Founders and the Legal Entity's expenses as tiles (or a table), with filters (CapabilityOverview). A tile of
     * it opens its card floating, as every card does.
     */
    function overviewTile(): SectionTile {
        const rows = floor;
        // (A card that lacks a required answer is counted nowhere.)
        // (The cards themselves: a Workspace's extra or deposit is a line of its card.)
        const said = (count: number, one: string, many: string) => count + " " + (count === 1 ? one : many);
        const counts = (kinds: string[]) => rows.filter(row => kinds.includes(row.kind) && !row.missing && !row.partOf).length;
        return {
            id: "overview",
            title: "Inventory",
            anchor: "section-overview",
            // (The Founders counted as Include names them, apart from the resources: owner, 2026-11-13 16:50.)
            items: [
                said(counts(["founder"]), "founder", "founders"),
                said(counts(["resource", "workspace"]), "resource", "resources"),
                said(counts(["activity"]), "activity", "activities"),
                said(counts(["partner", "provider"]), "partner or supplier", "partners & suppliers")
            ],
            // (A line is red, and the tile glows, while a card of its kind lacks an answer.)
            itemAlerts: [["founder"], ["resource", "workspace"], ["activity"], ["partner", "provider"]]
                .map(kinds => floor.filter(row => kinds.includes(row.kind) && row.missing).flatMap(row => row.missing!))
                .map(lacking => lacking.length > 0 ? lacking : undefined),
            isChannelCard: (cardId: string) => channelToneIds.has(cardId),
            // (A card floats in the hue of its tile: Infrastructure's, Offering's, a channel's, an Offering-made activity's blue.)
            hueFor: (cardId: string) => {
                const row = rows.find(entry => entry.id === cardId);
                return row && row.tone !== "legal" ? row.hue ?? toneHue(row.tone) : undefined;
            },
            kindFor: () => "card",
            captionFor: completedCaption,
            cardFor: (cardId: string) => {
                const index = founders.findIndex(founder => founder.id === cardId);
                if (index >= 0) {
                    return founderCard(founders[index], index, true);
                }
                return parentCard(cardId)?.node ?? childCard(cardId)?.node ?? null;
            },
            content: () => {
                const classes = inventoryClassification(
                    capability, legalEntityFounders, legalExpenses, asFinancialFoundationValue(financialFoundation), organisationCurrency, openingDate, globalSettings, asLegalEntityValue(legalEntity).organisation.country
                );
                return <CapabilityOverview rows={rows.map(row => {
                    // (The Financial Foundation's nature and behaviour; where it gives no behaviour, the row keeps its own -- a channel expense's, as the channels' table reads it.)
                    const found = classes.get(row.id) ?? classes.get("salary-" + row.id) ?? classes.get("legal-" + row.id);
                    return { ...row, ...found, behaviour: found?.behaviour || row.behaviour };
                })} format={moneyFormatter(organisationCurrency)} currency={organisationCurrency} offerings={foundationOfferings}
                    // (Each Offering's revenue a month: what a cost that is a share of revenue is split by, and comes to.)
                    offeringRevenue={offeringMonthlyRevenue(asBusinessEngagementValue(props.engagement).demand, asFinancialSustainabilityValue(props.financialSustainability).streams)}
                    // (And through each subchannel: what a share of a channel's revenue is split by.)
                    offeringChannelRevenue={offeringChannelRevenue(asBusinessEngagementValue(props.engagement).demand, asFinancialSustainabilityValue(props.financialSustainability).streams, asBusinessEngagementValue(props.engagement).segments.flatMap(segment => segment.channels))}
                    // (And where the customers pay: what a fee is split by -- a subchannel holding a fee of its own is paid there, the rest through the payment services.)
                    offeringPayingRevenue={offeringPayingRevenue(asBusinessEngagementValue(props.engagement).demand, asFinancialSustainabilityValue(props.financialSustainability).streams, asBusinessEngagementValue(props.engagement).segments,
                        new Set(asBusinessEngagementValue(props.engagement).channelResources
                            .filter(link => rows.some(row => row.id === link.resourceId && isPercentRow(row) && !referralOnly((row.channel?.places ?? []).map(place => place.channel))))
                            .map(link => link.channelId)))}
                    // (A share of revenue's whole fee, as the forecast charges it, and one order's value for its fixed fee per order: owner, 2026-11-16.)
                    feeOf={(row) => chargedFeeFor(row.name, globalSettings ?? createGlobalSettings(), asLegalEntityValue(legalEntity).organisation.country, organisationCurrency, asLegalEntityValue(legalEntity).tax.consumptionTaxStatus !== "yes", workPlaceOf(asLegalEntityValue(legalEntity).organisation))}
                    orderValue={Object.fromEntries(asFinancialSustainabilityValue(props.financialSustainability).streams.map(stream => [stream.offeringId, (Number.parseFloat(stream.price) || 0) * (Number.parseFloat(stream.itemsPerOrder) || 1)]))}
                    onOpenAction={openEngagementAction} onOpenLegal={legalEntity !== undefined && onChangeLegalEntity ? (id: string) => openLegalExpense(id) : undefined} />;
            }
        };
    }
    /**
     * THE ONE COMPLETED TILE, outside both sections, under Offering's Capability's card: every activity ticked Completed, Infrastructure's (by category) then
     * Offering's. Ticking Completed files an activity here, un-ticking returns it to its own tile. A card of it floats frozen. It exists only while an
     * activity is completed.
     */
    function completedTile(): SectionTile | null {
        const groups = completedActivities();
        const offeringDone = capability.offering.activities.filter(activity => activity.completed);
        const all = [...groups.flatMap(group => group.done), ...offeringDone];
        if (all.length === 0) {
            return null;
        }
        const setOffering = (next: BusinessActivityValue[]) => update({ offering: { ...capability.offering, activities: next } });
        let first = 1;
        const boxes: CardBox[] = [];
        for (const group of groups) {
            const made = completedBoxes(group, first);
            first += made.length;
            boxes.push(...made);
        }
        offeringDone.forEach((activity, position) => boxes.push(activityBox(
            "offering",
            activity,
            first + position,
            (patch) => setOffering(capability.offering.activities.map(entry => entry.id === activity.id ? { ...entry, ...patch } : entry)),
            () => setOffering(capability.offering.activities.filter(entry => entry.id !== activity.id))
        )));
        return {
            id: "completed",
            title: "Completed",
            completed: true,
            anchor: "section-completed",
            holds: all.map(activity => activity.id),
            items: namesOf(all, "Unnamed Activity"),
            itemAlerts: all.map(activity => missingById.get(activity.id)),
            links: cardLinks(all),
            // (The hue of the section the activity belongs to.)
            hueFor: (cardId: string) => stableCardHue(groups.some(entry => entry.list.some(activity => activity.id === cardId)) ? "infrastructure" : "offering-capability"),
            // (A card stays open when its Completed tick is taken off: it goes back to its own tile.)
            cardFor: (cardId: string) => {
                const group = groups.find(entry => entry.list.some(activity => activity.id === cardId));
                return group
                    ? activityCardFor("infrastructure", group.list, (next) => setCategoryActivities(group.id, next), cardId)
                    : activityCardFor("offering", capability.offering.activities, setOffering, cardId);
            },
            content: () => foldingGroup(
                "fold-completed",
                "Completed",
                "Completed",
                undefined,
                "business-capability-column",
                () => <CardBoxes label="Completed activities" what="Activity" className="card-boxes-completed" items={boxes} />,
                false
            )
        };
    }
    /* ---------- The page ---------- */

    const heads = [
        {
            number: 1,
            title: "Infrastructure",
            instructions: SECTIONS.infrastructure.instructions,
            note: SECTIONS.infrastructure.note
        },
        {
            number: 2,
            title: "Offering's Capability",
            instructions: SECTIONS.offering.instructions,
            note: SECTIONS.offering.note
        }
    ];
    const completed = completedTile();
    const overview = overviewTile();
    /** Each card of a pair keeps its own colour: the Offering's, Infrastructure's or a channel's teal. */
    const offeringOwns = (id: string) => capability.offering.activities.some(entry => entry.id === id) || capability.offering.professionals.some(entry => entry.id === id) ||
        capability.offering.providers.some(entry => entry.id === id) || capability.offering.resources.some(entry => entry.id === id);
    const madeHue = (id: string) => [...capability.offering.activities, ...capability.activities.flatMap(category => category.activities)].some(entry => entry.id === id && entry.offeringActivity) ? OFFERING_MADE_TILE_HUE : undefined;
    const pairHue = (id: string) => channelToneIds.has(id) ? CHANNEL_TILE_HUE : madeHue(id) ?? stableCardHue(offeringOwns(id) ? "offering-capability" : "infrastructure");
    const pairParent = pair ? parentCard(pair.parentId) : null;
    // (The card below may be any card: an activity or a partner, and also a founder or a resource -- what a Team, a Responsible or a Resource row of an activity leads to.)
    const pairChild = pair ? childCard(pair.childId) ?? parentCard(pair.childId) : null;
    const legalParent = legalUnder ? parentCard(legalUnder) : null;
    const stackUnder = legalUnder && legalParent ? { item: { key: legalUnder, caption: legalParent.caption, kind: legalParent.kind, node: legalParent.node, hue: pairHue(legalUnder) }, clear: () => setLegalUnder(null) } : null;
    useEffect(() => {
        if (pair && (!pairParent || !pairChild)) {
            setPair(null);
        }
    }, [pair, pairParent, pairChild]);
    return (

        <MissingMapContext.Provider value={missingById}>
        {legalEntity !== undefined && onChangeLegalEntity && (
            <StackUnderContext.Provider value={stackUnder}>
                <LegalEntityEditor value={legalEntity} onChange={onChangeLegalEntity} prefill={legalEntityPrefill} foundersProfile={foundersProfile} openingDate={openingDate} asTiles cardsOnly disabled={disabled} />
            </StackUnderContext.Provider>
        )}
        {pending && (
            <div className="confirmation-overlay" onClick={() => setPending(null)}>
                <div className="confirmation-dialog" role="alertdialog" aria-modal="true" aria-label="Remove the card made for this one?" onClick={(event) => event.stopPropagation()}>
                    <h2 className="confirmation-title">This change leaves {pending.orphans.length === 1 ? "a card" : "cards"} with no use.</h2>
                    <p className="confirmation-question">
                        {pending.orphans.map(card => "“" + card.name + "”").join(", ")} {pending.orphans.length === 1 ? "was" : "were"} made for this card and no other card is linked to {pending.orphans.length === 1 ? "it" : "them"}. If you continue, {pending.orphans.length === 1 ? "it is" : "they are"} removed.
                    </p>
                    <div className="confirmation-actions">
                        <AddButton look="confirmation-button secondary"
                            autoFocus
                            onClick={() => setPending(null)}>Cancel</AddButton>
                        <AddButton look="confirmation-button danger"
                            onClick={() => { const { next, orphans, after } = pending; setPending(null); write(withoutCards(next, orphans.map(card => card.id))); after?.(); }}>Continue</AddButton>
                    </div>
                </div>
            </div>
        )}
        <div
            className="answer-columns business-foundation business-engagement business-capability"
            style={{ "--answer-column-count": 2 } as CSSProperties}
        >

            {columnsDivider && (
                <div className="answer-columns-divider">
                    {columnsDivider}
                </div>
            )}

            {/* One card per section, each in its own colour -- the same card Pages
                1 and 2 use. The column title is the card's one label, its first row
                (no fold arrow, no second label), with the arrow that drops its
                guidance down over the card; nothing in the card folds: the tiles
                are the grouping. */}
            {cards.map((card, cardIndex) => {

                const head = heads[cardIndex];

                return (
                    <CardShell
                        
                        key={card.id}
                        data-anchor={"capability-" + card.id}
                        data-rail={railId(BUSINESS_CAPABILITY_SECTIONS[cardIndex])}
                        style={{
                            "--strategy-theme-hue": stableCardHue(card.id)
                        } as CSSProperties}
                    >

                        <CardTitleHelp
                            number={head.number}
                            title={head.title}
                            lines={head.instructions}
                            enabled={showInstructions}
                        />

                        {/* The title row stays; this body scrolls on its own (conversation.css,
                            "Page 3 scrolls in its cards"). */}
                        <div className="card-scroll">
                            {card.body()}
                        </div>

                    </CardShell>
                );

            })}

            {/* THE ONE COMPLETED TILE: outside both sections, under Offering's Capability's card (its floating cards stand over that card). */}
            <div className="section-tiles-completed" data-anchor="section-completed-tile">
                <SectionTiles
                    incomplete={missingById}
                    blank={discard}
                    label="Inventory"
                    hue={stableCardHue("offering-capability")}
                    tiles={completed ? [overview, completed] : [overview]}
                />
            </div>

            {pair && pairParent && pairChild && (
                <FloatingCards
                    pair
                    anchor={otherColumn(document.querySelector<HTMLElement>('[data-anchor="capability-' + (pairParent.scope === "offering" ? "offering-capability" : "infrastructure") + '"]'))}
                    // (A pair that holds a card in the channel's colour -- one a channel made, or the Partner / Provider / activity it generated -- is teal throughout.)
                    hue={channelToneIds.has(pair.parentId) || channelToneIds.has(pair.childId) ? CHANNEL_TILE_HUE : madeHue(pair.parentId) ?? madeHue(pair.childId) ?? stableCardHue(pairParent.scope === "offering" ? "offering-capability" : "infrastructure")}
                    label={pair.alone ? pairChild.caption : pairParent.caption + " and " + pairChild.caption}
                    attrs={{ "data-pair": pair.parentId }}
                    cards={[
                        ...(pair.alone ? [] : [{ key: pair.parentId, caption: pairParent.caption, kind: pairParent.kind, node: pairParent.node, hue: pairHue(pair.parentId) }]),
                        { key: pair.childId, caption: pairChild.caption, kind: pairChild.kind ?? "card", node: pairChild.node, hue: pairHue(pair.childId) }
                    ]}
                    onClose={() => setPair(null)}
                />
            )}

        </div>
        </MissingMapContext.Provider>

    );

}
