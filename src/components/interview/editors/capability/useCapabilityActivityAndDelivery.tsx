/**
 * THE ACTIVITY DETAILS and the Delivery section.
 * One part of the Infrastructure & Capability editor (see BusinessCapabilityEditor.tsx): what it needs of the parts before it comes in as `scope`; what the parts after it need goes out.
 */
import { givesWorkingHours } from "../../../../framework/engine/capability/partnerGroups.ts";
import AddButton from "../../../controls/AddButton.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import HoursCell from "../../../controls/HoursCell.tsx";
import { HOURS_LIMITS, TEAM_HOURS_MOST, hoursLimitOfPeriod, hoursMinutesText } from "../../../controls/hoursInput.ts";
import { Fragment, ReactNode, useEffect } from "react";
import TickField from "../../../controls/TickField.tsx";
import TextLink from "../../fields/TextLink.tsx";
import NumberedListInput from "../../fields/NumberedListInput.tsx";
import NotesField from "../../fields/NotesField.tsx";
import { writtenInNames, writtenInRows } from "../../../../framework/engine/choices/SegmentQuestions.ts";
import { SKILLS, SKILLS_HELP, skillCover, skillGroups, skillsOf, teamNames } from "../../../../framework/engine/capability/skills.ts";
import { OPEN_EVENT, type OpenRequest } from "../../tiles/SectionTiles.tsx";
import { DELIVERY_TEAM_GROUP_ID, BUSINESS_ACTIVITY_CATEGORIES, businessFoundationSegments, equalOfferingShares, soleGroupOf, BUSINESS_PARTNER_GROUPS, resourcesStartingTooLate, cappedUnits, cappedMeasure, businessUnitIsMeasured, unitsCap, BusinessActivityValue, partnerNoun, BusinessPartnerValue, BusinessResourceSlotValue, createBusinessActivity, createBusinessPartner, createBusinessResourceSlot, resourceUnitCount } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { BusinessCard, LinkSymbol, BusinessEmpty, OptionalField, BusinessRemove, uniqueChoices } from "../../cards/BusinessCardFields.tsx";
import { activityHoursByOffering, activityHoursPeriod, datedSessions, monthByWork, peopleASession, plannedOfferings, plannedShares, plansDelivery, steadyActivityHours } from "../../../../framework/engine/capability/activityHours.ts";
import { MACHINE_GROUPS, PRODUCTION_INPUT_GROUPS, PRODUCTION_UNIT_GROUPS, emptyProduction, productionLimit, productionMakes, productionMakesText, productionRate, rateTimeWords, productionRateText, unitCount, unitHasHours, countWords, productionUses } from "../../../../framework/engine/capability/production.ts";
import { DeliveryValue, createDelivery, deliveryAllocation, WEEKS_PER_MONTH, demandResult, staffWithHours } from "../../../../framework/engine/DemandCapacity.ts";
import { asFinancialFoundationValue, moneyFormatter, monthFirstDay, oneSaleUses, saleUseText } from "../../../../framework/engine/financial/FinancialModel.ts";
import { asLegalEntityValue, isCostingStatus, isPurchaseGroup, partnerHasQuantity, supplierConnections } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { chargedFeeFor } from "../../../../framework/engine/financial/CalculatedLines.ts";
import { createGlobalSettings } from "../../../../framework/engine/GlobalSettings.ts";
import { parseAmount, parseDecimal } from "../../../../framework/engine/financial/Amounts.ts";
import CardBoxes, { CardBox } from "../../cards/CardBoxes.tsx";
import DialogSectionBand from "../../tiles/DialogSectionBand.tsx";
import CardBody from "../../cards/CardBody.tsx";
import { CrumbNote, DialogHeading, TileAdd } from "../../tiles/SectionTiles.tsx";
import InfoNote, { InfoPoint, InfoText } from "../../fields/InfoNote.tsx";
import SumSteps from "../../cards/SumSteps.tsx";
import { mostSales, timeContext, timeThereIs } from "../../../../framework/engine/capability/timeThereIs.ts";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import FoldArrow from "../../fields/FoldArrow.tsx";
import { toggledIn } from "../../fields/toggledIn.ts";
import { ACTIVITY_HOURS_HELP, ACTIVITY_RESOURCES_HELP, PRODUCTION_HELP, PRODUCTION_INPUTS_HELP, PRODUCTION_RATE_HELP, PRODUCTION_UNIT_HELP, DELIVERY_HELP, NEW_TEAM_CARD, TEAM_HELP, type TeamKind, formatHours, hoursText, readHours, deliveryIsEmpty, FIXED_ACTIVITY_IDS, ACTIVITY_CATEGORY_ORDER, Scope, blankSlot, blankActivity, blankPartner } from "../BusinessCapabilityModel.ts";
import { offeringStartsById } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import type { useCapabilityState } from "./useCapabilityState.tsx";
import type { useCapabilityCardFields } from "./useCapabilityCardFields.tsx";
import type { useCapabilityPeopleCards } from "./useCapabilityPeopleCards.tsx";
import { HOLD_UPS, calendarDaysOf, calendarWeeksOf, needQuantity, sessionFactsLine, setupPerUnit } from "../../../../framework/engine/DemandCapacity.ts";
import { PLANNING_CEILING, offeringLimits } from "../../../../framework/engine/DemandCapacity.ts";
import { leadDaysOf, leadWeeksOf } from "../../../../framework/engine/capability/types.ts";
import { effectiveProfileAnswers } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { offeringAnswersById } from "../../../../framework/engine/answers/EffectiveAnswers.ts";
import { LEAD_TIME_WEEKS, SENDING_WEEKS } from "../../../../framework/engine/choices/OfferingQuestions.ts";
import OneLabelColumn from "../../cards/OneLabelColumn.tsx";
import { OfferingInfo } from "../OfferingInfo.tsx";
import { workPlaceOf } from "../../../../framework/engine/legal/PlaceOfWork.ts";
import { installationHelp } from "../../../../framework/engine/legal/MachineInstallation.ts";
import { inGroup } from "../../fields/infoGroups.ts";
import { stockMonthWords, stockWarning, stockYear, wholeUnits } from "../../../../framework/engine/financial/stockLine.ts";
import { eventRuns } from "../../../../framework/engine/financial/eventSales.ts";

type Earlier = ReturnType<typeof useCapabilityState> & ReturnType<typeof useCapabilityCardFields> & ReturnType<typeof useCapabilityPeopleCards>;

/** The groups of an Activity's Inputs list, in its order, each with its heading, its place under Resources and its "+ New … card" line (owner, 2026-12-28). */
const INPUT_GROUPS: readonly { heading: string; group: string; category: string; line: string }[] = [
    { heading: "Materials & Stock", group: "materials-stock", category: "materials", line: "+ New materials card" },
    { heading: "Platforms & APIs", group: "platforms-apis", category: "digital", line: "+ New platform card" },
    { heading: "Licences", group: "licences", category: "documents", line: "+ New licence card" }
];
const NEW_INPUT_SUPPLIER = "+ New supplier card";
const NEW_INPUT_LINES: readonly string[] = [...INPUT_GROUPS.map(entry => entry.line), NEW_INPUT_SUPPLIER];
/** The supplier groups that do part of the making, priced per unit (a maker, a dye works); a new one not yet filed ("") is kept until its group is chosen. */
const MAKING_SUPPLIER_GROUPS: readonly string[] = ["producers-wholesalers", "contractors-advisers", ""];

export function useCapabilityActivityAndDelivery(earlier: Earlier) {

    const { stock, rampPlan, channelActivityInfo, offeringActivityInfo, formatMoney, globalSettings, legalEntity, capability, collapsed, onOpenFoundation, disabled, engagementValue, financialFoundation, foundation, founderChoices, founders, foundersProfile, live, offeringChoices, onChange, openPair, organisationCurrency, partnersOf, setCollapsed, setPartners, staffOf, update } = earlier;
    /** The path that opens an Offering's card on Foundation & Engagement: the Offering, then its Segment. */
    function offeringPath(offeringId: string): string[] {
        const segment = businessFoundationSegments(foundation).find(entry => entry.offerings.some(offering => offering.id === offeringId));
        return segment ? [offeringId, segment.id] : [offeringId];
    }

    /* LC1, THE SKILLS THE BUSINESS STILL NEEDS (owner, 2026-11-16 20:39), as every reader sees them; the Legal Entity's Gaps and Cover are read into the answer
       once, the first time the page can write (skillsOf: Gaps as Other rows, one a sentence; Cover as the Notes). */
    const legacyGaps = foundersProfile as { teamGaps?: string; teamCover?: string } | undefined;
    const skills = skillsOf(capability, legacyGaps);
    useEffect(() => {
        // (Only where there is old text to read in: a page opened fresh is left as it is.)
        const hasLegacy = !!(legacyGaps?.teamGaps?.trim() || legacyGaps?.teamCover?.trim());
        if (!disabled && hasLegacy && live.current.skillsNeeded === undefined) {
            onChange({ ...live.current, skillsNeeded: skills.ticked, skillsOther: skills.other, skillsNotes: skills.notes });
        }
    // (Once, when the answer has no skills yet and the Legal Entity's Gaps or Cover hold text.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [capability.skillsNeeded === undefined, disabled]);
    const saveSkills = (patch: Partial<{ skillsNeeded: string[]; skillsOther: string[]; skillsNotes: string }>) => {
        const now = skillsOf(live.current, legacyGaps);
        onChange({ ...live.current, skillsNeeded: now.ticked, skillsOther: now.other, skillsNotes: now.notes, ...patch });
    };
    /** Who covers a skill, each a link to its card; with none, "Not covered yet", a link to the Activities its cover comes from. */
    const coverLine = (skillId: string) => {
        const names = teamNames(capability, Object.fromEntries(founderChoices.map(choice => [choice.id, choice.label])));
        const cover = skillCover(capability, skillId, names);
        const offeringSide = skillGroups(skillId).some(group => ["production", "marketing", "sales"].includes(group));
        return (
            <p className="delivery-muted delivery-skill-cover">
                {cover.length > 0
                    ? <>Covered by: {cover.map((entry, at) => <Fragment key={entry.id}>{at > 0 ? ", " : ""}<TextLink onClick={() => openPair(entry.id, entry.id, true)}>{entry.name}</TextLink></Fragment>)}</>
                    : <TextLink onClick={() => document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail: { anchor: offeringSide ? "section-offering-activities" : "section-infrastructure-activities" } }))}>Not covered yet</TextLink>}
            </p>
        );
    };
    /** THE SKILLS BAND of Capacity & Delivery: LC1's ticks, each ticked one's cover beside it; Other as a numbered list; one shared Notes. */
    const skillsBand = () => [
        <div className="delivery-capacity delivery-skills" key="skills">
            <CardBody parts={[{ field: "Which skills does the business still need?", info: SKILLS_HELP, by: "business", control: <>
                <div className="radio-choice legal-entity-radio-stack" role="group" aria-label="Which skills does the business still need?">
                    {SKILLS.map(skill => {
                        const on = skills.ticked.includes(skill.id);
                        return (
                            // (A ticked skill and who covers it, one group: the cover line under the skill's words, closer to its skill than to the next tick.)
                            <div className="delivery-skill" key={skill.id}>
                                <TickField className="business-foundation-tick" disabled={disabled} checked={on} onChange={(event) => saveSkills({ skillsNeeded: event.currentTarget.checked ? [...skills.ticked, skill.id] : skills.ticked.filter(id => id !== skill.id), ...(skill.id === "other" && !event.currentTarget.checked ? { skillsOther: [] } : {}) })}>
                                    {skill.label}
                                </TickField>
                                {on && skill.id !== "other" && coverLine(skill.id)}
                            </div>
                        );
                    })}
                </div>
                {skills.ticked.includes("other") && (
                    <>
                        <NumberedListInput
                            label="Which skills does the business still need? Other"
                            items={writtenInRows(skills.other)}
                            autoFocusFirst={writtenInNames(skills.other).length === 0}
                            disabled={disabled}
                            onChange={(items) => saveSkills({ skillsOther: items })}
                        />
                        {writtenInNames(skills.other).length > 0 && coverLine("other")}
                    </>
                )}
            </> }]} />
        </div>,
        // (The Notes a band of their own, the next tint in the run.)
        <CardBody key="notes" parts={[{ field: "Notes", by: "business", control: <>
            <NotesField ariaLabel="Skills notes" disabled={disabled} value={skills.notes} onChange={(next) => saveSkills({ skillsNotes: next })} />
        </> }]} />
    ];

    /**
     * A NEW CARD FROM AN ACTIVITY'S TEAM (owner, 2026-11-16 20:22: "+ New Card"): a blank Staff (the place's Human Resources group), Partner or Supplier card,
     * linked to the activity's Offerings, put in the Team row at once -- one write, the card and the row together -- and opened beside the activity; a card left
     * blank is taken away by its list as any new card is, and the row then names nobody.
     */
    function newTeamCard(scope: Scope, activityId: string, offeringIds: readonly string[], kind: TeamKind, rows: string[], position: number) {
        const base = live.current;
        const linked = scope === "offering" ? { offeringIds: [...offeringIds], offeringShares: equalOfferingShares([...offeringIds]) } : {};
        let id = "";
        let next: typeof base;
        if (kind === "staff") {
            const slot = { ...createBusinessResourceSlot(), ...(scope === "offering" ? { category: "hr", group: "delivery-team" } : {}), ...linked };
            id = slot.id;
            if (scope === "offering") {
                next = { ...base, offering: { ...base.offering, resources: [...base.offering.resources, slot] } };
            } else {
                const entries = base.resources.hr ?? [];
                const known = entries.some(entry => entry.id === "admin-team");
                next = { ...base, resources: { ...base.resources, hr: known ? entries.map(entry => entry.id === "admin-team" ? { ...entry, slots: [...entry.slots, slot] } : entry) : [...entries, { id: "admin-team", name: "", slots: [slot] }] } };
            }
        } else {
            const category = kind === "partner" ? "partners" : "suppliers";
            const list = kind === "partner" ? "professionals" : "providers";
            const partner = { ...createBusinessPartner("", category), group: soleGroupOf(BUSINESS_PARTNER_GROUPS[scope][category]), ...linked };
            id = partner.id;
            next = scope === "offering"
                ? { ...base, offering: { ...base.offering, [list]: [...base.offering[list], partner] } }
                : { ...base, [list]: [...base[list], partner] };
        }
        const team = rows.map((entry, at) => at === position ? id : entry);
        const patch = (activity: BusinessActivityValue) => activity.id === activityId ? { ...activity, performerIds: team } : activity;
        onChange({ ...next, activities: next.activities.map(category => ({ ...category, activities: category.activities.map(patch) })), offering: { ...next.offering, activities: next.offering.activities.map(patch) } });
        window.setTimeout(() => openPair(activityId, id), 0);
    }

    /** The first day of the plan, the month the forecast works out (rampPlan); "" until it is known. */
    const planStartDay = monthFirstDay(rampPlan.planStart);
    /**
     * Who performs an activity: one picker per person, since an
     * activity can take several. A person already chosen is not
     * offered again, and a picker is added only once every one
     * shown has somebody in it.
     */
    /** The people a card holds, for the number box of a performer that stands for several. */
    const unitsCapOf = unitsCap;
    function performerFields(
        what: string,
        who: readonly { id: string; label: string; group?: string; fee?: boolean }[],
        performerIds: string[],
        onNext: (next: string[]) => void,
        /** How many people each performer is ("" is one), by performer id. */
        people: Record<string, string> = {},
        onPeople?: (next: Record<string, string>) => void,
        /** How many people a performer's card holds (its Qty); a number box shows only for a card that holds several. */
        holds: Record<string, string> = {},
        /** A partner or supplier performer's card, by its id: the link symbol beside it opens that card (a founder has none). */
        links: Record<string, { noun: string; open: () => void }> = {},
        /** "+ New … card" at the end of the Staff, Partners and Suppliers groups: the card made, put in this row, and opened (newTeamCard). */
        onNew?: (kind: TeamKind, rows: string[], position: number) => void,
        /** The hours each person gives it, in a box beside their dropdown (owner, 2026-12-16 07:36 UTC+2: "place the team and their hours next to each
            other"): a routine's each time its Frequency comes round ("a week"), a one-off's "in all" (the time budget, T1; Questions 19 s4.7). */
        hours?: { values: Record<string, string>; period: string; onChange: (next: Record<string, string>) => void; worked?: boolean },
        /** What a channel-made activity's Team "i" says first (channelActivityInfo): the partners and suppliers its channels need. */
        teamInfo: readonly InfoPoint[] = []
    ) {

        // Always one picker, even before anybody is chosen.
        const rows = performerIds.length > 0 ? performerIds : [""];

        const canAdd = rows.every(id => id.length > 0) && rows.length < who.filter(choice => !choice.fee || rows.includes(choice.id)).length;
        // (The groups in their order, each headed; a "+ New … card" ends Staff, Partners and Suppliers: owner, 2026-11-16 20:42. A group with no card shows its heading
        // and its "+ New" line all the same.)
        const groups: readonly { name: string; kind?: TeamKind }[] = [{ name: "Founders" }, { name: "Staff", kind: "staff" }, { name: "Partners", kind: "partner" }, { name: "Suppliers", kind: "supplier" }];
        const teamOptions = (id: string) => {
            const options: string[] = [];
            const headings: Record<string, string> = {};
            for (const group of groups) {
                // (A fee-only supplier is not offered; one already chosen stays, so it can be seen and changed.)
                const members = who.filter(choice => (choice.group ?? "Founders") === group.name && (choice.id === id || (!rows.includes(choice.id) && !choice.fee))).map(choice => choice.label);
                const lines = [...members, ...(group.kind && onNew ? [NEW_TEAM_CARD[group.kind]] : [])];
                if (lines.length > 0) {
                    headings[lines[0]] = group.name;
                    options.push(...lines);
                }
            }
            return { options, headings };
        };

        /* THE LABEL, THEN THE PICKER, on one line; the picker runs to the right edge of the name cell above (it is not limited to its
           longest option here), and at the x's own place, the x's size, stands the "+" that adds a performer (first row) or the x that takes
           this one away (every row after the first). A further performer's row repeats the picker and that place. */
        return (
            <>
            <CardBody parts={[{ field: "Team", info: [...teamInfo, ...TEAM_HELP, ...(hours ? ACTIVITY_HOURS_HELP : [])], inline: true, className: "business-capability-performer-field", by: "business", control: <>
                {who.length === 0 && !onNew
                    ? (
                        <BusinessEmpty>
                            Add a founder, staff, or a partner or supplier under Partners & Suppliers.
                        </BusinessEmpty>
                    )
                    : (
                        <div className="business-capability-performers">

                            {rows.map((id, position) => (
                                <div
                                    className="business-capability-performer"
                                    key={position}
                                >

                                    <OptionPicker
                                        label={what + " team " + (position + 1)}
                                        placeholder="Select"
                                        fill="fit"
                                        options={teamOptions(id).options}
                                        headings={teamOptions(id).headings}
                                        disabled={disabled}
                                        value={who.find(choice => choice.id === id)?.label ?? ""}
                                        onChange={(next) => {
                                            const made = (Object.keys(NEW_TEAM_CARD) as TeamKind[]).find(kind => NEW_TEAM_CARD[kind] === next);
                                            if (made && onNew) {
                                                onNew(made, rows, position);
                                                return;
                                            }
                                            onNext(rows.map(
                                                (entry, at) => at === position
                                                    ? who.find(choice => choice.label === next)?.id ?? ""
                                                    : entry
                                            ));
                                        }}
                                    />

                                    {/* A performer that stands for several people (a team): how many. */}
                                    {onPeople && id !== "" && (unitsCapOf(holds[id] ?? "") ?? 1) > 1 && (
                                        <NumberCell
                                            limits={NUMBER_LIMITS.rowCount}
                                            className="business-capability-people"
                                            aria-label={what + " team " + (position + 1) + " people"}
                                            placeholder="1"
                                            title="People"
                                            disabled={disabled}
                                            value={people[id] ?? ""}
                                            onChange={(event) => {
                                                const count = limitedNumberText(cappedUnits(event.target.value, holds[id] ?? ""), people[id] ?? "", NUMBER_LIMITS.rowCount);
                                                onPeople(count === "" ? Object.fromEntries(Object.entries(people).filter(([key]) => key !== id)) : { ...people, [id]: count });
                                            }}
                                        />
                                    )}

                                    {/* (The person's hours, beside their dropdown at the row's end; a row with nobody chosen keeps the place, so the dropdowns end at one x. Up to
                        999:59 on every card, the XS step (TEAM_HOURS_MOST); an answer saved above it keeps its hours and its period's wider cell.) */}
                                    {hours && (id !== ""
                                        ? (() => {
                                            const label = who.find(choice => choice.id === id)?.label ?? "Unnamed";
                                            const value = hours.values[id] ?? "";
                                            return (
                                                <HoursCell
                                                    maxHours={Number.parseFloat(value) > TEAM_HOURS_MOST ? hoursLimitOfPeriod(hours.period) : Math.min(hoursLimitOfPeriod(hours.period), TEAM_HOURS_MOST)}
                                                    className="business-capability-performer-hours"
                                                    aria-label={what + " hours of " + label}
                                                    title={hours.worked ? "Worked out: the weekday opening hours less the other work and the break" : "Hours " + hours.period}
                                                    disabled={disabled || hours.worked}
                                                    value={value}
                                                    onChange={(next) => hours.onChange({ ...hours.values, [id]: next })}
                                                />
                                            );
                                        })()
                                        : <span className="business-capability-row-spacer business-capability-row-spacer-hours" aria-hidden="true" />)}

                                    {/* (A partner or supplier: the link symbol; every row keeps its place, so the dropdowns end at one x.) */}
                                    {rows.some(entry => links[entry]) && (links[id]
                                        ? <LinkSymbol noun={links[id].noun} name={who.find(choice => choice.id === id)?.label ?? ""} onOpen={links[id].open} />
                                        : <span className="business-capability-row-spacer" aria-hidden="true" />)}

                                    {position > 0
                                        ? (
                                            <BusinessRemove
                                                cell
                                                what={what + " team " + (position + 1)}
                                                disabled={disabled}
                                                onRemove={() => onNext(rows.filter(
                                                    (_, at) => at !== position
                                                ))}
                                            />
                                        )
                                        : canAdd
                                            ? (
                                                <AddButton shape="box" small
                                                    aria-label={"Add to Team of " + what}
                                                    title="Add to Team"
                                                    disabled={disabled}
                                                    onClick={() => onNext([...rows, ""])}
                                                />
                                            )
                                            : <span className="business-capability-performer-slot" aria-hidden="true" />}

                                </div>
                            ))}

                        </div>
                    )}
            </> }]} />
            </>
        );

    }
    /** What a partner or supplier card costs (its price times its units); null while it has no price. */
    function partnerAmount(partner: { quantity: string; cost: BusinessPartnerValue["cost"] }): { amount: number; currency: string } | null {
        const price = parseAmount(partner.cost.price);
        if (price === null) {
            return null;
        }
        const factor = resourceUnitCount(partner.quantity, partner.cost.frequency) ?? 1;
        return { amount: Math.round(price * factor * 100) / 100, currency: organisationCurrency };
    }
    /** The costs of the Staff, partners and suppliers on an activity's Team, one line each, after the last of it (a Staff card's as a partner's: owner, 2026-11-16 20:22). */
    function performerCosts(scope: Scope, activity: BusinessActivityValue) {
        const all: { id: string; name: string; quantity: string; cost: BusinessPartnerValue["cost"] }[] = [...staffOf(scope), ...partnersOf(scope, "professionals"), ...partnersOf(scope, "providers")];
        const named = activity.performerIds.map(id => all.find(partner => partner.id === id)).filter((partner): partner is (typeof all)[number] => partner !== undefined);
        if (named.length === 0) {
            return null;
        }
        return (
            <div className="business-capability-resource-costs">
                {named.map(partner => {
                    const own = partnerAmount(partner);
                    return (
                        <p className="business-capability-total business-capability-cost-line" key={partner.id}>
                            <span className="business-capability-cost-name" title={partner.name.trim() || "Unnamed card"}>{partner.name.trim() || "Unnamed card"}</span>
                            <span className="business-capability-cost-amount">{own ? moneyFormatter(own.currency)(own.amount) : "no price yet"}</span>
                        </p>
                    );
                })}
            </div>
        );
    }
    /**
     * THE RESOURCES an activity uses: a tick after the Team opens the resources of its place, each with the units of it the activity takes when it has
     * units (a Per unit price: 3 hours, 40 km). A linked card that begins after the activity ends is said so. After the last, the cost they come to: Cost,
     * or Total when more than two linked cards carry a value.
     */
    function activityResources(
        scope: Scope,
        activity: BusinessActivityValue,
        number: number,
        onActivity: (patch: Partial<BusinessActivityValue>) => void
    ) {
        const candidates = scope === "offering"
            ? capability.offering.resources
            : Object.values(capability.resources).flat().flatMap(subsection => subsection.slots);
        const what = "Activity " + number;
        const nameOf = (slot: BusinessResourceSlotValue) => slot.name.trim() || "Unnamed Resource";
        const rows = activity.resources.length > 0 ? activity.resources : [{ id: "", units: "" }];
        const linked = activity.resources.filter(entry => candidates.some(slot => slot.id === entry.id));
        const late = resourcesStartingTooLate(activity, Object.fromEntries(candidates.map(slot => [slot.id, slot.startDate])), linked);
        const canAdd = rows.every(entry => entry.id !== "") && rows.length < candidates.length;
        const anyUnits = rows.some(entry => candidates.find(candidate => candidate.id === entry.id)?.cost.frequency === "per-unit");
        const setRows = (next: { id: string; units: string }[]) => onActivity({ resources: next });

        // What each linked card comes to for this activity: its price times the units taken (a Per unit price) or its quantity.
        const amountOf = (entry: { id: string; units: string }): { amount: number; currency: string } | null => {
            const slot = candidates.find(candidate => candidate.id === entry.id);
            const price = slot ? parseAmount(slot.cost.price) : null;
            if (!slot || price === null) {
                return null;
            }
            const factor = slot.cost.frequency === "per-unit"
                ? parseDecimal(entry.units) ?? 1
                : resourceUnitCount(slot.quantity, slot.cost.frequency) ?? 1;
            return { amount: Math.round(price * factor * 100) / 100, currency: organisationCurrency };
        };
        // A resource that a partner or supplier provides brings that partner's cost, under its own line.
        const providerOf = (entry: { id: string }) => {
            const slot = candidates.find(candidate => candidate.id === entry.id);
            return slot && slot.status === "partners-suppliers" && slot.providerId
                ? [...partnersOf(scope, "professionals"), ...partnersOf(scope, "providers")].find(partner => partner.id === slot.providerId)
                : undefined;
        };
        const providerValues = linked.flatMap(entry => { const partner = providerOf(entry); return partner ? partnerAmount(partner) ?? [] : []; });
        const values = [...linked.flatMap(entry => amountOf(entry) ?? []), ...providerValues];
        const sameCurrency = values.length > 0 && values.every(value => value.currency === values[0].currency);
        const sum = Math.round(values.reduce((total, value) => total + value.amount, 0) * 100) / 100;

        return (
            <>
            <OptionalField
                label="Resources"
                info={[...(channelActivityInfo(activity)?.resources ?? offeringActivityInfo(activity)?.resources ?? []), ...ACTIVITY_RESOURCES_HELP]}
                inline
                filled={activity.resources.some(entry => entry.id !== "")}
                onClear={() => onActivity({ resources: [] })}
                disabled={disabled}
            >
                {candidates.length === 0
                    ? <BusinessEmpty>Add resources under Resources first.</BusinessEmpty>
                    : (
                        <div className="business-capability-performers business-capability-resource-rows">
                            {rows.map((entry, position) => {
                                const slot = candidates.find(candidate => candidate.id === entry.id);
                                const hasUnits = slot !== undefined && slot.cost.frequency === "per-unit";
                                return (
                                    <div className="business-capability-performer business-capability-resource-row" key={position}>
                                        <OptionPicker
                                            label={what + " resource " + (position + 1)}
                                            // (An optional link: none is an answer too, so one resource stays a choice; owner, 2026-11-14 14:26.)
                                            keepChoice
                                            placeholder="Select"
                                            fill="fit"
                                            options={candidates
                                                .filter(candidate => candidate.id === entry.id || !rows.some(row => row.id === candidate.id))
                                                .map(nameOf)}
                                            disabled={disabled}
                                            value={slot ? nameOf(slot) : ""}
                                            onChange={(next) => setRows(rows.map((row, at) => at === position
                                                ? { id: candidates.find(candidate => nameOf(candidate) === next)?.id ?? "", units: "" }
                                                : row))}
                                        />
                                        {/* The units of it the activity takes, shown beside a resource that has units, never more than it has. */}
                                        {/* (Every row keeps the places of the units and of the link, so the dropdowns end at one x.) */}
                                        {anyUnits && !hasUnits && <span className="business-capability-row-spacer business-capability-row-spacer-units" aria-hidden="true" />}
                                        {slot && hasUnits && (
                                            <NumberCell
                                                limits={businessUnitIsMeasured(slot.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.rowCount}
                                                className="business-capability-people"
                                                aria-label={what + " units of " + nameOf(slot)}
                                                placeholder="1"
                                                title={slot.cost.unit || "unit"}
                                                disabled={disabled}
                                                value={entry.units}
                                                onChange={(event) => setRows(rows.map((row, at) => at === position ? { ...row, units: businessUnitIsMeasured(slot.cost.unit)
                                                    ? limitedNumberText(cappedMeasure(event.target.value, slot.quantity), row.units, NUMBER_LIMITS.measured)
                                                    : limitedNumberText(cappedUnits(event.target.value, slot.quantity), row.units, NUMBER_LIMITS.rowCount) } : row))}
                                            />
                                        )}
                                        {slot
                                            ? <LinkSymbol noun="Resource" name={nameOf(slot)} onOpen={() => openPair(activity.id, slot.id)} />
                                            : <span className="business-capability-row-spacer" aria-hidden="true" />}
                                        {position > 0
                                            ? (
                                                <BusinessRemove
                                                    cell
                                                    what={what + " resource " + (position + 1)}
                                                    disabled={disabled}
                                                    onRemove={() => setRows(rows.filter((_, at) => at !== position))}
                                                />
                                            )
                                            : canAdd
                                                ? (
                                                    <AddButton shape="box" small
                                                        aria-label={"Add Resource to " + what}
                                                        title="Add Resource"
                                                        disabled={disabled}
                                                        onClick={() => setRows([...rows, { id: "", units: "" }])}
                                                    />
                                                )
                                                : <span className="business-capability-performer-slot" aria-hidden="true" />}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                {late.map(id => (
                    <p className="business-capability-total business-capability-alarm" key={id}>
                        {nameOf(candidates.find(slot => slot.id === id) as BusinessResourceSlotValue) + " begins after this activity ends."}
                    </p>
                ))}
            </OptionalField>
            {/* The cost of each linked resource and their total: from the left edge of the card's name cell to its right edge (the card's whole content width). */}
            {linked.length > 0 && (
                <div className="business-capability-resource-costs">
                {/* The estimated cost of EVERY linked card, one line each (a card with no price yet says so); with two or more costs, then the sum. */}
                {linked.map(entry => {
                    const own = amountOf(entry);
                    const slot = candidates.find(candidate => candidate.id === entry.id);
                    const partner = providerOf(entry);
                    const partnerCost = partner ? partnerAmount(partner) : null;
                    return slot
                        ? (
                            <Fragment key={entry.id}>
                                <p className="business-capability-total business-capability-cost-line"><span className="business-capability-cost-name" title={nameOf(slot)}>{nameOf(slot)}</span><span className="business-capability-cost-amount">{own ? moneyFormatter(own.currency)(own.amount) : "no price yet"}</span></p>
                                {partner && <p className="business-capability-total business-capability-cost-line business-capability-cost-sub"><span className="business-capability-cost-name" title={partner.name.trim()}>{partner.name.trim() || "Unnamed partner"}</span><span className="business-capability-cost-amount">{partnerCost ? moneyFormatter(partnerCost.currency)(partnerCost.amount) : "no price yet"}</span></p>}
                            </Fragment>
                        )
                        : null;
                })}
                {sameCurrency && values.length > 1 && (
                    <p className="business-capability-total business-capability-cost-line business-capability-cost-total">
                        <span className="business-capability-cost-name">Total</span>
                        <span className="business-capability-cost-amount">{moneyFormatter(values[0].currency)(sum)}</span>
                    </p>
                )}
                </div>
            )}
            </>
        );
    }
    /**
     * THE PRODUCTION SECTION of a Production activity (owner, 2026-12-20 03:00-03:58 UTC+2; "Resources that run by themselves" s7): its tick, the Unit and
     * its Hrs for the card's period, the Rate (units in hours), the inputs (rows with + and x, as the Resources'), and what it makes. A material's amount a
     * unit is the linked Offering's Delivery card `needs` (DV17), the one figure its cost reads.
     */
    function productionSection(
        activity: BusinessActivityValue,
        number: number,
        onActivity: (patch: Partial<BusinessActivityValue>) => void
    ) {
        const what = "Activity " + number;
        const production = activity.production ?? emptyProduction();
        const offeringId = activity.offeringIds.length === 1 ? activity.offeringIds[0] : "";
        // (A Supplier with no name yet reads as it does on its own box, "Unnamed Provider".)
        const nameOf = (slot: Pick<BusinessResourceSlotValue, "name"> & { heading?: string }) => slot.name.trim() || (slot.heading === "Suppliers" ? "Unnamed Provider" : "Unnamed Resource");
        const ofOffering = (slot: BusinessResourceSlotValue) => slot.offeringIds.includes(offeringId);
        const units = capability.offering.resources.filter(slot => PRODUCTION_UNIT_GROUPS.includes(slot.group) && ofOffering(slot));
        // (The inputs: what each unit uses up, and work bought in for each unit -- a Supplier priced per unit that does part of the making (a maker, a dye works),
        // the plan's task 12. A courier or any other supplier charged per unit does no making and is not one (owner, 2026-12-28 12:12 UTC+2). A material
        // connected to its supplier is listed once, as the material: "if materials are connected to a supplier do not repeat them".)
        const materials = capability.offering.resources.filter(slot => PRODUCTION_INPUT_GROUPS.includes(slot.group) && ofOffering(slot));
        const makers = capability.offering.providers.filter(partner => partner.cost.frequency === "per-unit" && partner.offeringIds.includes(offeringId)
            && MAKING_SUPPLIER_GROUPS.includes(partner.group) && !capability.offering.resources.some(slot => slot.group === "materials-stock" && slot.providerId === partner.id));
        const inputs: (Pick<BusinessResourceSlotValue, "id" | "name" | "group" | "cost"> & { heading: string })[] = [
            ...INPUT_GROUPS.flatMap(entry => materials.filter(slot => slot.group === entry.group).map(slot => ({ ...slot, heading: entry.heading }))),
            ...makers.map(partner => ({ ...partner, heading: "Suppliers" }))
        ];
        const unit = units.find(slot => slot.id === production.unitId);
        const set = (patch: Partial<typeof production>) => onActivity({ production: { ...production, ...patch } });
        const period = activityHoursPeriod(activity);
        const rows = production.inputs.length > 0 ? production.inputs : [""];
        // (A row more once every row names one: a new card can always be made from the list, as the Team's.)
        const canAdd = rows.every(id => id !== "");
        /** The list of an Inputs row, built as the Team's: a heading over each group, its cards, then its "+ New … card" (owner, 2026-12-28 12:12 UTC+2: "add the
            option to add new card", "Like the team"). */
        const inputOptions = (id: string) => {
            const options: string[] = [];
            const headings: Record<string, string> = {};
            for (const entry of [...INPUT_GROUPS, { heading: "Suppliers", group: "", line: NEW_INPUT_SUPPLIER }]) {
                const lines = [...inputs.filter(candidate => candidate.heading === entry.heading && (candidate.id === id || !rows.includes(candidate.id))).map(nameOf), entry.line];
                headings[lines[0]] = entry.heading;
                options.push(...lines);
            }
            return { options, headings };
        };
        /** A new card from an Inputs row: a blank Materials & Stock, Platforms & APIs or Licences card, or a Supplier priced per unit, with this Offering ticked,
            put in the row at once (one write, the card and the row together) and opened beside the activity, as a new card from the Team is (newTeamCard). */
        const newInput = (line: string, position: number) => {
            const base = live.current;
            const linked = { offeringIds: [offeringId], offeringShares: equalOfferingShares([offeringId]) };
            const kind = INPUT_GROUPS.find(entry => entry.line === line);
            let id = "";
            let next: typeof base;
            if (kind) {
                const slot = { ...createBusinessResourceSlot(), category: kind.category, group: kind.group, ...linked };
                id = slot.id;
                next = { ...base, offering: { ...base.offering, resources: [...base.offering.resources, slot] } };
            } else {
                const partner = { ...createBusinessPartner("", "suppliers"), ...linked };
                const priced = { ...partner, cost: { ...partner.cost, frequency: "per-unit" } };
                id = partner.id;
                next = { ...base, offering: { ...base.offering, providers: [...base.offering.providers, priced] } };
            }
            const inputsNext = rows.map((entry, at) => at === position ? id : entry);
            const patch = (entry: BusinessActivityValue) => entry.id === activity.id ? { ...entry, production: { ...production, inputs: inputsNext } } : entry;
            onChange({ ...next, offering: { ...next.offering, activities: next.offering.activities.map(patch) } });
            window.setTimeout(() => openPair(activity.id, id), 0);
        };
        const delivery = offeringId ? capability.delivery[offeringId] : undefined;
        const offeringName = offeringChoices.find(choice => choice.id === offeringId)?.label ?? "units";
        const makes = productionMakesText(activity, unit, offeringName, capability.openingHours);
        // (A helper: a machine or device whose Production rate is clear -- it makes nothing itself; rule 6.)
        const isHelper = (slot: BusinessResourceSlotValue) => MACHINE_GROUPS.includes(slot.group) && slot.machine !== undefined && !slot.machine.rated;
        const unitRows = [{ id: production.unitId, hours: production.hours, linked: false }, ...(production.more ?? []).map(row => ({ id: row.id, hours: row.hours, linked: row.linked === true }))];
        const setMore = (next: NonNullable<typeof production.more>) => set({ more: next });
        const anyHours = unitRows.some(row => unitHasHours(units.find(candidate => candidate.id === row.id)) && row.id !== "");
        // (More of the Unit is its Qty cell, after it where its card holds more than one; the further rows are only helpers. Owner, 2026-12-22.)
        const askQty = unit !== undefined && MACHINE_GROUPS.includes(unit.group) && unitCount(unit) > 1;
        const moreOffered = unit !== undefined && units.some(candidate => isHelper(candidate) && candidate.id !== production.unitId && !unitRows.some(row => row.id === candidate.id));
        const canAddUnit = unit !== undefined && unitRows.every(row => row.id !== "") && moreOffered;
        // (The one line under the rows: the Unit's rate, "Gas kiln: 80 in 12 Hrs, about 6.67 an hour", or who makes it on a hand machine; productionRateText.)
        const rate = unit ? productionRate(activity, unit) : null;
        const rateLine = unit && MACHINE_GROUPS.includes(unit.group)
            ? rate
                ? productionRateText(nameOf(unit), unit, rate, rateTimeWords(unit, offeringId))
                : nameOf(unit) + ": its card has no Production rate for " + offeringName + "."
            : "";
        // (THE UNIT'S "i" BY THE ACTIVITY AND THE COUNTRY (owner, 2026-12-27 12:13 UTC+2): what the Organisation's activity codes' machines usually connect to, who
        // installs each and the check before first use in its country, each with its official page (legal/MachineInstallation.ts; Questions 19 s4.24).)
        const organisation = asLegalEntityValue(legalEntity).organisation;
        const install = installationHelp(organisation.country, organisation.activities.map(entry => entry.code));
        const unitInfo: InfoPoint[] = [
            ...PRODUCTION_UNIT_HELP,
            ...(install.lead ? [inGroup("before", install.lead)] : []),
            ...install.points.map(point => ({ ...point, group: "before" as const })),
            ...install.sources
        ];
        const amountLimits = (slot: Pick<BusinessResourceSlotValue, "cost">) => businessUnitIsMeasured(slot.cost.unit) || ["kg", "metre", "litre", "m³"].includes(slot.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.rowCount;
        return (
            <OptionalField
                label="Production"
                info={PRODUCTION_HELP}
                filled={activity.production !== undefined}
                onClear={() => onActivity({ production: undefined })}
                disabled={disabled}
            >
                {offeringId === ""
                    ? <BusinessEmpty>Link one Offering below first.</BusinessEmpty>
                    : (
                        <div className="business-capability-stack">
                        {/* (Two stacks, one field gap apart in a plain stack, as the Team's and the Responsible's are: the side rows (Unit, Hrs, Rate) in one with no x, so they end at the name
                            cell's edge, and the Inputs' rows in one of their own, beside their label with the link symbol in the label's column and the + or x
                            in the x column. In one stack the side rows took the Inputs' label above them and their link symbols out of the card; nightly
                            layout check 2026-12-20, issues 664 and 666.) */}
                        <div className="business-capability-stack business-capability-activity-fields">
                            {/* (THE UNIT ROWS (the plan's rule 6): the Unit, its Qty after it where its card holds more than one (owner, 2026-12-22; 2026-12-27, as an Input's amount), and its Hrs beside it, then
                                helpers -- a machine whose Production rate is clear -- whose Hrs follow the Unit's (the link symbol pressed) or are their own. A
                                Unit that takes no Hrs (a hand machine, one that needs nothing to work, a space) shows none.) */}
                            <CardBody parts={[{ field: "Unit", info: unitInfo, fullList: true, inline: true, className: "business-capability-performer-field", by: "business", control: <>
                                {units.length === 0
                                    ? <BusinessEmpty>Add a machine, device, site or space under Resources and link it to this Offering.</BusinessEmpty>
                                    : (
                                        <div className="business-capability-performers business-capability-resource-rows">
                                            {unitRows.map((row, position) => {
                                                const slot = units.find(candidate => candidate.id === row.id);
                                                const first = position === 0;
                                                const helper = !first && slot !== undefined && slot.id !== production.unitId;
                                                const offered = first
                                                    ? units
                                                    : units.filter(candidate => candidate.id === row.id
                                                        || (isHelper(candidate) && candidate.id !== production.unitId && !unitRows.some(other => other.id === candidate.id)));
                                                const hours = slot !== undefined && unitHasHours(slot);
                                                const linked = helper && row.linked;
                                                const setRow = (patch: Partial<{ id: string; hours: string; linked: boolean }>) => setMore((production.more ?? []).map((entry, at) => at === position - 1 ? { ...entry, ...patch } : entry));
                                                return (
                                                    <div className="business-capability-performer business-capability-resource-row" key={position}>
                                                        {/* (The Qty first, the machine, then its working time (owner, 2026-12-28 12:07 UTC+2: "place Qty in front of the drop down machine cell, and its working time at the back").) */}
                                                        {askQty && first && unit && (
                                                            <NumberCell
                                                                limits={NUMBER_LIMITS.rowCount}
                                                                className="business-capability-people business-capability-production-qty"
                                                                aria-label={what + " " + nameOf(unit) + " Qty, up to " + unitCount(unit)}
                                                                title={"Qty, up to " + unitCount(unit)}
                                                                placeholder="1"
                                                                disabled={disabled}
                                                                value={production.qty ?? ""}
                                                                onChange={(event) => {
                                                                    const next = limitedNumberText(event.target.value, production.qty ?? "", NUMBER_LIMITS.rowCount);
                                                                    const most = unitCount(unit);
                                                                    set({ qty: next !== "" && Number(next) > most ? String(most) : next });
                                                                }}
                                                            />
                                                        )}
                                                        {askQty && !first && <span className="business-capability-row-spacer business-capability-row-spacer-units business-capability-row-spacer-qty" aria-hidden="true" />}
                                                        <OptionPicker
                                                            label={what + " production unit" + (first ? "" : " " + (position + 1))}
                                                            keepChoice
                                                            placeholder="Select"
                                                            fill="fit"
                                                            options={offered.map(nameOf)}
                                                            disabled={disabled}
                                                            value={slot ? nameOf(slot) : ""}
                                                            onChange={(next) => {
                                                                const id = offered.find(candidate => nameOf(candidate) === next)?.id ?? "";
                                                                if (first) {
                                                                    // (Another Unit: the rows of the old one and its helpers go, one kind of Unit a card, rule 6.)
                                                                    set({ unitId: id, more: [], qty: undefined });
                                                                } else {
                                                                    const chosen = units.find(candidate => candidate.id === id);
                                                                    setRow({ id, linked: chosen !== undefined && isHelper(chosen) && id !== production.unitId });
                                                                }
                                                            }}
                                                        />
                                                        {anyHours && !hours && <span className="business-capability-row-spacer business-capability-row-spacer-hours" aria-hidden="true" />}
                                                        {hours && (
                                                            <HoursCell
                                                                maxHours={hoursLimitOfPeriod(period)}
                                                                className="business-capability-people"
                                                                aria-label={what + " " + nameOf(slot) + " hours " + (period ?? "a month") + (linked ? ", as the " + nameOf(unit ?? slot) + "'s" : "")}
                                                                title={"Hrs " + (period ?? "a month")}
                                                                disabled={disabled}
                                                                readOnly={linked}
                                                                value={linked ? production.hours : row.hours}
                                                                onChange={(next) => first ? set({ hours: next }) : setRow({ hours: next })}
                                                            />
                                                        )}
                                                        {helper && hours
                                                            ? <LinkSymbol noun="Resource" name={nameOf(slot)} pressed={linked}
                                                                label={linked ? "The " + nameOf(slot) + " runs in the " + nameOf(unit ?? slot) + "'s hours" : "The " + nameOf(slot) + " runs its own hours"}
                                                                onOpen={() => setRow({ linked: !linked, hours: linked ? production.hours : row.hours })} />
                                                            : slot
                                                                ? <LinkSymbol noun="Resource" name={nameOf(slot)} onOpen={() => openPair(activity.id, slot.id)} />
                                                                : <span className="business-capability-row-spacer" aria-hidden="true" />}
                                                        {!first
                                                            ? <BusinessRemove cell what={what + " production unit " + (position + 1)} disabled={disabled} onRemove={() => setMore((production.more ?? []).filter((_, at) => at !== position - 1))} />
                                                            : canAddUnit
                                                                ? <AddButton shape="box" small aria-label={"Add a unit to " + what} title="Add unit" disabled={disabled} onClick={() => setMore([...(production.more ?? []), { id: "", hours: "" }])} />
                                                                : <span className="business-capability-performer-slot" aria-hidden="true" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                            </> }]} />
                            {/* (A space's run length, typed here: it has no machine card to hold a rate.) */}
                            {unit && !MACHINE_GROUPS.includes(unit.group) && (
                                <CardBody parts={[{ field: "Production rate", info: PRODUCTION_RATE_HELP, side: true, by: "business", control: (
                                    <span className="business-capability-rate">
                                        <NumberCell
                                            limits={NUMBER_LIMITS.atOnce}
                                            className="business-capability-people"
                                            aria-label={what + " rate, units a run"}
                                            placeholder="1"
                                            disabled={disabled}
                                            value={production.rateUnits}
                                            onChange={(event) => set({ rateUnits: limitedNumberText(event.target.value, production.rateUnits, NUMBER_LIMITS.atOnce) })}
                                        />
                                        <span>in</span>
                                        <HoursCell
                                            maxHours={HOURS_LIMITS.year}
                                            className="business-capability-people"
                                            aria-label={what + " rate, hours a run"}
                                            disabled={disabled}
                                            value={production.rateHours}
                                            onChange={(next) => set({ rateHours: next })}
                                        />
                                        <span>Hrs</span>
                                    </span>
                                ) }]} />
                            )}
                        </div>
                        {rateLine && <p className="business-capability-total">{rateLine}</p>}
                        <div className="business-capability-stack business-capability-activity-fields">
                            <CardBody parts={[{ field: "Inputs", info: PRODUCTION_INPUTS_HELP, inline: true, className: "business-capability-performer-field", by: "business", control: <>
                                {(
                                        <div className="business-capability-performers business-capability-resource-rows">
                                            {rows.map((id, position) => {
                                                const slot = inputs.find(candidate => candidate.id === id);
                                                const material = slot !== undefined && slot.group === "materials-stock";
                                                const anyAmount = rows.some(row => inputs.find(candidate => candidate.id === row)?.group === "materials-stock");
                                                const setRows = (next: string[]) => set({ inputs: next });
                                                return (
                                                    <div className="business-capability-performer business-capability-resource-row" key={position}>
                                                        {/* A material's amount a unit, in its card's unit (the Delivery card's DV17 figure), before its name as the Unit's Qty (owner, 2026-12-28); a utility takes none. */}
                                                        {anyAmount && !material && <span className="business-capability-row-spacer business-capability-row-spacer-units" aria-hidden="true" />}
                                                        {slot && material && (
                                                            <NumberCell
                                                                limits={amountLimits(slot)}
                                                                className="business-capability-people"
                                                                aria-label={what + " " + nameOf(slot) + " a unit, in " + (slot.cost.unit || "units")}
                                                                placeholder="1"
                                                                title={(slot.cost.unit || "unit") + " a unit"}
                                                                disabled={disabled}
                                                                value={delivery?.needs[slot.id] ?? ""}
                                                                onChange={(event) => {
                                                                    const shown = delivery?.needs ?? {};
                                                                    const text = limitedNumberText(event.target.value, shown[slot.id] ?? "", amountLimits(slot));
                                                                    const needs = { ...shown };
                                                                    if (text.trim()) {
                                                                        needs[slot.id] = text;
                                                                    } else {
                                                                        delete needs[slot.id];
                                                                    }
                                                                    changeDelivery(offeringId, { needs });
                                                                }}
                                                            />
                                                        )}
                                                        <OptionPicker
                                                            label={what + " production input " + (position + 1)}
                                                            keepChoice
                                                            placeholder="Select"
                                                            fill="fit"
                                                            options={inputOptions(id).options}
                                                            headings={inputOptions(id).headings}
                                                            disabled={disabled}
                                                            value={slot ? nameOf(slot) : ""}
                                                            onChange={(next) => {
                                                                if (NEW_INPUT_LINES.includes(next)) {
                                                                    newInput(next, position);
                                                                    return;
                                                                }
                                                                setRows(rows.map((row, at) => at === position ? inputs.find(candidate => nameOf(candidate) === next)?.id ?? "" : row));
                                                            }}
                                                        />
                                                        {slot
                                                            ? <LinkSymbol noun={capability.offering.providers.some(partner => partner.id === slot.id) ? "Supplier" : "Resource"} name={nameOf(slot)} onOpen={() => openPair(activity.id, slot.id)} />
                                                            : <span className="business-capability-row-spacer" aria-hidden="true" />}
                                                        {position > 0
                                                            ? <BusinessRemove cell what={what + " production input " + (position + 1)} disabled={disabled} onRemove={() => setRows(rows.filter((_, at) => at !== position))} />
                                                            : canAdd
                                                                ? <AddButton shape="box" small aria-label={"Add an input to " + what} title="Add input" disabled={disabled} onClick={() => setRows([...rows, ""])} />
                                                                : <span className="business-capability-performer-slot" aria-hidden="true" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                            </> }]} />
                        </div>
                        {/* (WHAT THE UNITS USE, a read line a utility (rule 11): every Unit row's Hrs times what its machine uses an hour, added up; the
                            utility's own card adds up every card and prices it.) */}
                        {Object.entries(productionUses(activity, capability.offering.resources)).map(([id, use]) => {
                            const utility = capability.offering.resources.find(slot => slot.id === id);
                            const measure = utility?.cost.unit ?? "";
                            return utility ? (
                                <p className="business-capability-total" key={"use-" + id}>
                                    {nameOf(utility) + ": " + countWords(use.hourly) + (measure ? " " + measure : "") + " an hour, " + countWords(use.amount) + (measure ? " " + measure : "") + " " + (period ?? "a month") + "."}
                                </p>
                            ) : null;
                        })}
                        {makes && (
                            <p className="business-capability-total">
                                {makes}
                            </p>
                        )}
                        {/* (MAKING FOLLOWS SALES (the stock line's S5): what the expected sales take a month in the first year, and the hours a week that makes, where
                            the card makes a different number; the founder keeps or changes the hours.) */}
                        {(() => {
                            const line = activity.timing === "routine" && offeringId ? stock[offeringId] : undefined;
                            const perUnit = rate && rate.units > 0 ? rate.hours / rate.units : null;
                            const madeAMonth = productionMakes(activity, unit, capability.openingHours)?.perMonth ?? null;
                            if (!line || perUnit === null || madeAMonth === null) {
                                return null;
                            }
                            const year = stockYear(line);
                            const sells = wholeUnits(year.sold / Math.max(1, year.months));
                            if (Math.abs(wholeUnits(madeAMonth) - sells) < 1) {
                                return null;
                            }
                            return (
                                <p className="business-capability-total">
                                    {"The expected sales take about " + countWords(sells) + " a month in the first year: about " + countWords(Math.round(sells * perUnit / WEEKS_PER_MONTH)) + " hours a week."}
                                </p>
                            );
                        })()}
                        </div>
                    )}
            </OptionalField>
        );
    }
    /** One activity category's activities, as stored (none until written). */
    function categoryActivityList(categoryId: string): BusinessActivityValue[] {
        return capability.activities.find(
            entry => entry.id === categoryId
        )?.activities ?? [];
    }
    /**
     * The categories the founder added earlier (not the four fixed ones), titled through uniqueChoices so two
     * unnamed ones read "Untitled Category" and "Untitled category (2)"; a tile while it holds activities.
     */
    function ownCategoryChoices() {
        return uniqueChoices(
            capability.activities.filter(
                category => !FIXED_ACTIVITY_IDS.has(category.id) &&
                    category.activities.length > 0
            ),
            "Untitled Category"
        );
    }
    /** An activity category's title: the fixed name, or the one the founder gave it. */
    function categoryTitle(categoryId: string): string {
        return BUSINESS_ACTIVITY_CATEGORIES.find(entry => entry.id === categoryId)?.label ??
            ownCategoryChoices().find(entry => entry.id === categoryId)?.label ??
            (capability.activities.find(entry => entry.id === categoryId)?.name.trim() || "Untitled Category");
    }
    /**
     * INFRASTRUCTURE'S COMPLETED ACTIVITIES (the grey tile): every finished activity of every category, each still
     * stored in the category it belongs to (ticking Completed on a card only flags it; un-ticking returns it to that
     * category's active list). Up to 8 are card boxes in one flat grid; more than 8 first show BOXES named after the
     * categories that hold finished ones, each opening that category's.
     */
    function completedActivities() {
        const order = [...ACTIVITY_CATEGORY_ORDER, ...capability.activities.map(entry => entry.id).filter(id => !ACTIVITY_CATEGORY_ORDER.includes(id))];
        return order.flatMap(categoryId => {
            const list = categoryActivityList(categoryId);
            const done = list.filter(activity => activity.completed);
            return done.length > 0 ? [{ id: categoryId, title: categoryTitle(categoryId), list, done }] : [];
        });
    }
    function toggle(key: string) {
        setCollapsed(current => toggledIn(current, key));
    }
    /* ---------- Small shared controls ---------- */

    /**
     * A level of the page that folds: its arrow, its title, and what
     * it holds.
     *
     * Page 2's foldingSection, the same markup and the same arrow,
     * with room for the "i" several of these titles carry -- so a
     * group and its sections fold the way a card does, with the
     * control already learned.
     *
     * `path` is what the arrow announces: the title with everything
     * above it, since "Minimise 1. Founders" alone does not say it
     * sits under Organisational Resources, and the arrows on this
     * page should not have to be told apart by position.
     *
     * The body is a function, so a folded level costs nothing to
     * draw.
     *
     * `foldable` false draws the same title with no arrow and the
     * body always open -- for the columns inside a group (1. Founders,
     * 3. Marketing), which fold with their group rather than alone.
     */
    function foldingGroup(
        key: string,
        title: string,
        path: string,
        info: InfoPoint[] | undefined,
        className: string,
        body: () => ReactNode,
        foldable = true,
        /** What a link calls it (see jumpTo.ts). */
        anchor?: string,
        /**
         * Drawn at the far end of the title's own row: the group's
         * "Expand all" (see .fold-group-head).
         */
        titleExtra?: ReactNode
    ) {

        const open = !foldable || !collapsed.has(key);

        return (
            <div className={className} key={key} data-anchor={anchor}>

                {/* (In a dialog the views opened inside it follow the title on this line, after a slash.) */}
                <DialogHeading
                    title={title}
                    info={info}
                    band
                    fold={Boolean(titleExtra)}
                    lead={foldable ? <FoldArrow open={open} label={path} onToggle={() => toggle(key)} /> : undefined}
                >
                    {titleExtra}
                </DialogHeading>

                {open && body()}

            </div>
        );

    }
    /**
     * A section as the content of a tile's dialog: its title row (its "i",
     * its "Expand all") with no arrow, and what it holds.
     */
    function tileSection(
        scope: Scope,
        title: string,
        info: InfoPoint[] | undefined,
        body: () => ReactNode,
        titleExtra?: ReactNode
    ) {
        return foldingGroup(
            "fold-section-" + scope + "-" + title,
            title,
            (scope === "infrastructure" ? "Infrastructure" : "Offering's Capability") +
                " → " + title,
            info,
            "business-capability-section",
            body,
            false,
            undefined,
            titleExtra
        );
    }
    /** Every card a resource group holds, in its subcategories (fixed, then added), each with its number in its own subcategory. */
    function groupSlots(groupId: string): { slot: BusinessResourceSlotValue; number: number }[] {
        return (capability.resources[groupId] ?? []).flatMap(subsection => subsection.slots.map((slot, at) => ({ slot, number: at + 1 })));
    }
    /** What a category's "i" says: the help texts of its groups (the help-texts document), under the category's name in the dialog's header. */
    function categoryInfo(label: string, lines: CrumbNote["points"]): CrumbNote | undefined {
        return lines.length > 0 ? { label, points: [...lines] } : undefined;
    }
    /** A blank Offering resource in this category and group ("" for none yet), opened floating; left completely blank it is taken away again. */
    function offeringAdd(categoryId: string, groupId: string): TileAdd {
        const storedNow = () => live.current.offering.resources;
        const set = (next: BusinessResourceSlotValue[]) => onChange({ ...live.current, offering: { ...live.current.offering, resources: next } });
        return {
            label: "Resource",
            disabled,
            onAdd: () => {
                // (A DELIVERY TEAM CARD ALWAYS HAS AN OFFERING TICKED (owner, 2026-12-27 05:25 UTC+2: "If a staff is in delivery team (offering) it should have ticked
                // an offering"; Questions 19 s4.27): a new one starts with the first Offering; left with nothing else written it is still empty and taken away.)
                const first = groupId === DELIVERY_TEAM_GROUP_ID ? offeringChoices.slice(0, 1).map(choice => choice.id) : [];
                const slot = { ...createBusinessResourceSlot(), category: categoryId, group: groupId, offeringIds: first, offeringShares: equalOfferingShares(first) };
                set([...storedNow(), slot]);
                return slot.id;
            },
            isBlank: (id) => blankSlot(storedNow().find(entry => entry.id === id)),
            onRemove: (ids) => set(storedNow().filter(entry => !ids.includes(entry.id)))
        };
    }
    /** A blank Partner / Provider of this category, opened floating (kept in the list of its kind: Providers, or Partners for every other). */
    function partnerAddIn(scope: Scope, categoryId: string): TileAdd {
        const kind = categoryId === "suppliers" ? "providers" : "professionals";
        return {
            label: partnerNoun(categoryId),
            disabled,
            onAdd: () => {
                const partner = {
                    ...createBusinessPartner("", categoryId),
                    group: categoryId === "partners" || categoryId === "suppliers" ? soleGroupOf(BUSINESS_PARTNER_GROUPS[scope][categoryId]) : ""
                };
                setPartners(scope, kind, [...partnersOf(scope, kind), partner]);
                return partner.id;
            },
            isBlank: (id) => blankPartner([...partnersOf(scope, "professionals"), ...partnersOf(scope, "providers")].find(entry => entry.id === id)),
            onRemove: (ids) => {
                const without = (list: BusinessPartnerValue[]) => list.filter(entry => !ids.includes(entry.id));
                update(scope === "offering"
                    ? { offering: { ...capability.offering, professionals: without(capability.offering.professionals), providers: without(capability.offering.providers) } }
                    : { professionals: without(capability.professionals), providers: without(capability.providers) });
            }
        };
    }
    /** A list of activities' "+" box: a blank activity appended to it. */
    function activityAdd(
        activities: readonly BusinessActivityValue[],
        setActivities: (next: BusinessActivityValue[]) => void,
        category = ""
    ): TileAdd {
        return {
            label: "Activity",
            disabled,
            onAdd: () => {
                const activity = createBusinessActivity(category);
                setActivities([...activities, activity]);
                return activity.id;
            },
            isBlank: (id) => blankActivity(activities.find(entry => entry.id === id)),
            onRemove: (ids) => setActivities(activities.filter(entry => !ids.includes(entry.id)))
        };
    }
    /** The founders on the Founders tile: their names. */
    function founderItems(): string[] {
        // (The names alone: the rate of each founder's responsibilities is in the founder's card.)
        return founders.map((founder, position) => founder.name.trim() || "Founder " + (position + 1));
    }
    /* ---------- 4. Delivery ---------- */

    /**
     * ONE CARD PER OFFERING, WITHOUT ASKING. Every Offering on the
     * Foundation page has its card; its Delivery is stored the first
     * time something is written in it, and dropped again when it is
     * emptied (or back to its starts), so an untouched card leaves nothing behind.
     * Not stored yet, it starts from the Offering's answers on Page 1
     * (offeringStarts: Delivered from O3, Calendar Time from O15),
     * saved with the first thing written.
     */
    /**
     * DV1, DELIVERED, AS A RECORD (owner, 2026-11-17; 1.2, the second batch of the review, 2026-11-18 00:46): O3's where it says how customers are charged, else
     * Sales Forecast's Customers Buy where it is answered (every month, until they cancel: Every month); undefined while neither says, so the card asks.
     */
    function deliveryModeOf(offeringId: string, segments: ReturnType<typeof businessFoundationSegments>): "unit" | "monthly" | undefined {
        const fromTerms = offeringStartsById(segments, offeringId).deliveryMode;
        if (fromTerms) {
            return fromTerms;
        }
        const bought = engagementValue.demand[offeringId];
        return bought ? (bought.recurring ? "monthly" : "unit") : undefined;
    }
    function startedDelivery(offeringId: string): DeliveryValue {
        const starts = offeringStartsById(businessFoundationSegments(foundation), offeringId);
        return {
            ...createDelivery(),
            ...(starts.deliveryMode ? { mode: starts.deliveryMode } : {}),
            ...(starts.calendarDays ? { calendarDays: starts.calendarDays } : {}),
            ...holdUpStarts(offeringId),
            ...perSessionStart(offeringId)
        };
    }
    /**
     * DV12'S STARTS FROM THE OFFERING'S CARDS (2.10, the second batch of the review; owner, 2026-11-18 00:46): Equipment or a workspace where a Resource of that kind
     * serves it (and the one, where there is one); Materials from a supplier where a Supplier with a lead time serves it (and the one). Starts of a card not yet saved.
     */
    /** The Team of an Offering's Production activities, in their order, each person once (P3). */
    function productionTeam(offeringId: string): string[] {
        return [...new Set(capability.offering.activities.filter(activity => activity.category === "production" && activity.offeringIds.includes(offeringId)).flatMap(activity => activity.performerIds).filter(id => id !== ""))];
    }
    /**
     * DV6'S START (P4; owner, 2026-11-18 03:01, "All, P1 to P9"): the Quantity of the one equipment or workspace Resource that serves this Offering alone, where it holds more than one -- eight
     * frame looms, eight places --; blank otherwise. A start of a card not yet saved.
     */
    function perSessionStart(offeringId: string): Partial<DeliveryValue> {
        const places = capability.offering.resources.filter(card => card.offeringIds.length === 1 && card.offeringIds[0] === offeringId && (card.category === "equipment" || card.category === "workspace") && Number.parseFloat(card.quantity) > 1);
        return places.length === 1 && offeringStartsById(businessFoundationSegments(foundation), offeringId).sessions ? { perSession: String(Number.parseFloat(places[0].quantity)) } : {};
    }
    function holdUpStarts(offeringId: string): Partial<DeliveryValue> {
        const suppliers = capability.offering.providers.filter(card => card.offeringIds.includes(offeringId) && card.leadDays.trim() !== "");
        return suppliers.length === 0 ? {} : {
            holdUps: ["materials"],
            ...(suppliers.length === 1 ? { supplierId: suppliers[0].id } : {})
        };
    }
    /*
        ONCE, WHERE IT HOLDS TEXT (owner, 2026-11-17; Questions 19, DV12): a Delivery card's saved Constraints (DV5, retired) move into "What can hold up delivery?" as Other,
        one row a sentence. And DV1 is a record (deliveryModeOf): a saved card whose Delivered differs from what O3, or else Customers Buy, says takes theirs.
    */
    useEffect(() => {
        if (disabled) {
            return;
        }
        const segments = businessFoundationSegments(foundation);
        let changed = false;
        const delivery = { ...live.current.delivery };
        for (const [offeringId, entry] of Object.entries(delivery)) {
            let next = entry;
            if (entry.constraints.trim() !== "" && entry.holdUps.length === 0 && entry.holdUpsOther.length === 0) {
                const rows = entry.constraints.split(/(?<=[.!?])\s+|\n+/).map(text => text.trim()).filter(Boolean);
                next = { ...next, constraints: "", holdUps: ["other"], holdUpsOther: rows };
            }
            const mode = deliveryModeOf(offeringId, segments);
            if (mode && next.mode !== mode && !(mode === "unit" && next.mode === "")) {
                next = { ...next, mode, ...(mode === "monthly" ? { calendarDays: "" } : {}) };
            }
            if (next !== entry) {
                delivery[offeringId] = next;
                changed = true;
            }
        }
        if (changed) {
            onChange({ ...live.current, delivery });
        }
    // (When the saved cards or the Offerings' answers change.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(capability.delivery), JSON.stringify(businessFoundationSegments(foundation).flatMap(segment => segment.offerings.map(offering => offering.id + ":" + JSON.stringify(offering.questions ?? {})))), JSON.stringify(Object.entries(engagementValue.demand).map(([id, entry]) => id + ":" + entry.recurring)), disabled]);
    function changeDelivery(offeringId: string, patch: Partial<DeliveryValue>) {
        const started = startedDelivery(offeringId);
        const shown = capability.delivery[offeringId] ?? started;
        const next = { ...shown, ...patch };
        const delivery = { ...capability.delivery };
        // (DV12's starts unticked to none: kept as the founder's answer, so they do not come back; a start unticked is the founder's answer: owner, 2026-11-18.)
        const holdUpsCleared = started.holdUps.length > 0 && next.holdUps.length === 0;
        if ((deliveryIsEmpty(next) && !holdUpsCleared) || JSON.stringify(next) === JSON.stringify(started)) {
            delete delivery[offeringId];
        } else {
            delivery[offeringId] = next;
        }
        update({ delivery });
    }
    const demandByOffering = engagementValue.demand;
    function expectedFor(offeringId: string): { volume: number; source: string } | null {
        const fromDemand = demandResult(demandByOffering[offeringId], demandByOffering, [], eventRuns(capability).perYear).expected;
        return fromDemand !== null && fromDemand > 0
            ? { volume: fromDemand, source: "Sales Forecast" }
            : null;
    }
    /* Hours in the unit the founders think in: a week if any founder
       gives their salary a week, with the month beside it. */
    const weeklyView = founders.some(founder => founder.period === "week");
    function inFounderUnit(monthly: number): string {
        // (Hours and minutes, as the Delivery card and the Taskbook write them, 303:30 not 303.50 (owner, 2026-12-28, "Check Sales Forecast and Capacity &
        // Delivery": one way to write a length of time); the unit a word, "hours", never "h" (Design 2 s16, "Reading for everyone", item 4).)
        const exact = (hours: number) => hoursMinutesText(hours * 60);
        return weeklyView
            ? exact(monthly / WEEKS_PER_MONTH) + " hours a week, " + exact(monthly) + " a month"
            : exact(monthly) + " hours a month";
    }
    /**
     * What one Offering's hours mean for the people who give them:
     * - the PACE while one unit runs: working hours spread over its
     *   calendar time, a week, beside the founders' own weekly hours;
     * - the LOAD a month at the expected sales, founders' and external
     *   apart, and how many units run at once.
     */
    // (THE HOURS EACH OFFERING CARRIES (the time budget, T8; Questions 19 s4.11): the founders' and the staff's ongoing activities, each Offering's own and its
    // share of the shared ones by the delivery hours each uses at the expected sales -- the same hours its full cost reads (offeringEconomicsOf).)
    const steadyHours = steadyActivityHours(capability);
    const teamStaff = staffWithHours(capability);
    const teamIds = new Set([...founders.map(founder => founder.id), ...teamStaff.map(person => person.id)]);
    const teamDeliveryOf = (offeringId: string) => Object.entries(sessionAllocation(offeringId))
        .filter(([personId]) => personId === "" || teamIds.has(personId)).reduce((sum, [, hours]) => sum + hours, 0);
    const offeringActivity = activityHoursByOffering(capability, teamIds, offeringChoices.map(choice => choice.id),
        Object.fromEntries(offeringChoices.map(choice => [choice.id, teamDeliveryOf(choice.id) * (expectedFor(choice.id)?.volume ?? 0)])));
    const personName = (personId: string) => founderChoices.find(choice => choice.id === personId)?.label
        ?? (staffOf("offering").find(card => card.id === personId)?.name.trim() || "Staff");

    /** One sale's hours by person, a session's shared by the people the plan counts in it (`peopleASession`). */
    function sessionAllocation(offeringId: string): Record<string, number> {
        return deliveryAllocation(capability.delivery[offeringId], peopleASession(capability, offeringId, expectedFor(offeringId)?.volume ?? 0));
    }
    /** The most an Offering can sell a month in the time there is (timeThereIs.ts), the others at their expected sales; null where it cannot be told. */
    function mostSalesOf(offeringId: string): number | null {
        const { context, from } = timeContext(capability, asLegalEntityValue(legalEntity).organisation, asFinancialFoundationValue(financialFoundation).planStart, teamStaff.length > 0);
        const expected = Object.fromEntries(offeringChoices.map(choice => [choice.id, expectedFor(choice.id)?.volume ?? 0]));
        return mostSales(capability, offeringId, expected, people => timeThereIs(people, context, from));
    }
    function deliveryPace(
        offeringId: string,
        rows: { id: string; label: string; external: boolean; staff: boolean }[],
        hours: Record<string, string>,
        recurring: boolean
    ) {

        const perPerson = rows
            .map(row => ({ ...row, hours: readHours(hours[row.id]) ?? 0 }))
            .filter(row => row.hours > 0);
        if (perPerson.length === 0) {
            return null;
        }

        const delivery = capability.delivery[offeringId];
        const expected = expectedFor(offeringId);
        // (A supplier who can hold up delivery adds their lead time to the calendar time: DV13.)
        // (A sole card is the answer, as a one-option picker's record is.)
        const soleOr = <T extends { id: string; offeringIds: string[] }>(cards: T[], id: string) => cards.find(card => card.id === id) ?? (() => { const linked = cards.filter(card => card.offeringIds.includes(offeringId)); return linked.length === 1 ? linked[0] : undefined; })();
        const supplier = delivery && delivery.holdUps.includes("materials") ? soleOr(capability.offering.providers, delivery.supplierId) : undefined;
        // (Typed in days, counted here in weeks as the pace and the months are: owner, 2027-01-02 19:50 UTC+2.)
        const leadDays = leadDaysOf(supplier);
        const days = calendarDaysOf(delivery) + leadDays;
        const weeks = days / 7;
        // (The people a session: the places sold over the sessions the Taskbook dates, else the average; Questions 19 s4.33.)
        const dated = datedSessions(capability, offeringId);
        const perSession = peopleASession(capability, offeringId, expected?.volume ?? 0);

        // Hours a month for one unit or client, as the capacity counts them (deliveryAllocation: a session's hours shared, a batch's set-up spread).
        const allocation = deliveryAllocation(delivery ? { ...delivery, hours } : undefined, perSession);
        const founders = perPerson.filter(row => !row.external).reduce((sum, row) => sum + (allocation[row.id] ?? 0), 0);
        const external = perPerson.filter(row => row.external).reduce((sum, row) => sum + (allocation[row.id] ?? 0), 0);
        const needed = expected ? (founders + external) * expected.volume : 0;
        // (THE MOST THE TIME THERE IS ALLOWS (Questions 19 s4.33): information beside the expected sales, never a cut to them.)
        const most = expected ? mostSalesOf(offeringId) : null;
        const planned = Object.values(plannedShares(capability, offeringId)).reduce((sum, value) => sum + value, 0);
        // (Units running at once, Little's Law: what starts a month x the weeks each takes; a session serves several customers.)
        const running = expected ? Math.max(0.1, Math.round(expected.volume / perSession * weeks / WEEKS_PER_MONTH * 10) / 10) : 0;
        // (What its Production activity cards make a month: their Units limit the sales (Questions 19 s4.24).)
        const machine = productionLimit(capability, offeringId);

        // (WHAT ONE SALE USES AND WHAT LIMITS THE SALES (owner, 2026-12-14 07:40 UTC+2, "a connection between resources per product"): each resource one sale
        // draws on, and the one that allows the fewest sales a month; Questions 19 s4.4. No new question: read from the hours, the people's hours a month and
        // DV7/DV8.)
        const uses = [
            ...(founders > 0 ? ["Founders " + hoursText(Math.round(founders * 100) / 100)] : []),
            ...perPerson.filter(row => row.external).map(row => row.label + " " + hoursText(Math.round((allocation[row.id] ?? 0) * 100) / 100)),
        ];
        const pays = oneSaleUses([
            ...capability.offering.resources.filter(card => card.offeringIds.includes(offeringId) && isCostingStatus(card.status))
                .map(card => {
                    // (DV17: what each customer uses of a material priced per unit, the cost engine's way -- costs.ts, needOf.)
                    const need = card.group === "materials-stock" && card.cost.frequency === "per-unit" && card.offeringIds.length === 1 ? needQuantity(delivery, card.id) : null;
                    return { name: card.name, price: card.cost.price, frequency: card.cost.frequency, unit: card.cost.unit, purchase: isPurchaseGroup(card.group), dated: (card.startDate ?? "") !== "" || card.paymentPlan?.on === true,
                        ...(need !== null ? { quantity: String(need), multiply: true } : {}) };
                }),
            ...[...capability.offering.professionals, ...capability.offering.providers].filter(card => card.offeringIds.includes(offeringId))
                .map(card => ({ name: card.name, price: card.cost.price, frequency: card.cost.frequency, unit: card.cost.unit, quantity: card.quantity, multiply: partnerHasQuantity(supplierConnections(capability, card.id), card.cost), dated: (card.startDate ?? "") !== "" || card.paymentPlan?.on === true,
                    // (A fee as the forecast charges it: the Channel Fee Table's rate and fixed fee an order, where its name takes a row.)
                    charged: card.cost.frequency === "percent-revenue" ? chargedFeeFor(card.name, globalSettings ?? createGlobalSettings(), asLegalEntityValue(legalEntity).organisation.country, organisationCurrency, asLegalEntityValue(legalEntity).tax.consumptionTaxStatus !== "yes", workPlaceOf(asLegalEntityValue(legalEntity).organisation)) ?? undefined : undefined }))
        ]).map(use => saleUseText(use, formatMoney));
        const people = [...staffOf("offering"), ...capability.offering.professionals, ...capability.offering.providers];
        const limits = offeringLimits(
            delivery ? { ...delivery, hours } : undefined,
            perPerson.filter(row => row.external).map(row => {
                // (Less their ongoing activities: T5, Questions 19 s4.12. Staff have no Weeks Off: s4.21.)
                const card = people.find(entry => entry.id === row.id);
                const given = readHours(card?.hoursAvailable);
                return { id: row.id, name: row.label, hoursAvailable: given === null ? null : Math.max(0, given - (steadyHours[row.id] ?? 0)) };
            }),
            machine
        );
        const limit = limits[0];
        const unit = recurring ? " clients" : " a month";
        const short = limit && expected && expected.volume > limit.sales;

        /* THE RESULTS IN THE ORDER A FOUNDER READS THEM (owner, 2026-12-15, "review the content optimise, organise, and restructure it"; Questions 19 s4.4):
           first ONE SALE -- what it uses, its pace while it runs, what it pays for --, then THE MONTH at the expected sales (and the hours the Offering carries),
           then what LIMITS the sales, then the advice. Each label a line of its own with its list under it, one figure a line (Design 2 s16, "Reading for
           everyone", item 3: never joined by "·"), each fact once: the advice no longer repeats the figures listed above it. */
        return (
            <div className="delivery-pace">

                {uses.length > 0 && (
                    <>
                        <p><span className="delivery-pace-label">One sale uses:</span></p>
                        <ul className="financial-list">{uses.map(line => <li key={line}>{line}</li>)}</ul>
                    </>
                )}

                {!recurring && weeks > 0 && (
                    <>
                        <p><span className="delivery-pace-label">{"While one runs, for " + formatHours(days) + (days === 1 ? " day:" : " days:")}</span></p>
                        <ul className="financial-list">{perPerson.map(row => <li key={row.id}>{row.label + " " + hoursText(row.hours / weeks) + " a week"}</li>)}</ul>
                    </>
                )}

                {pays.length > 0 && (
                    <>
                        <p><span className="delivery-pace-label">Each sale pays for:</span></p>
                        <ul className="financial-list">{pays.map(line => <li key={line}>{line}</li>)}</ul>
                    </>
                )}

                {expected
                    ? (
                        <>
                            <p>
                                <span className="delivery-pace-label">
                                    <InfoText text={"At the expected " + formatHours(expected.volume) + (recurring ? " clients:" : " a month:")}>
                                        <InfoNote label="Expected sales" points={DELIVERY_HELP.expected} fullList />
                                    </InfoText>
                                </span>
                            </p>
                            {/* (NEEDED AND PLANNED, COMPARED, NEVER ADDED (owner, 2026-12-27 20:13 UTC+2, his go on the doc "Capacity & Delivery: what the hours
                                should say"; Questions 19 s4.33): the hours the expected sales need, from the total above, and the hours the cards that plan it put in
                                the month.) */}
                            <ul className="financial-list">
                                {[
                                    needed > 0 ? "The sales need " + hoursText(Math.round(needed * 100) / 100) + " a month" : "No working hours given",
                                    ...(planned > 0 ? ["Its cards plan " + hoursText(Math.round(planned * 100) / 100) + " a month"] : []),
                                    // (The sessions the Taskbook dates, the places sold shared over them; with no dates, the sessions the places fill at the average.)
                                    ...(!recurring && perSession > 1 ? ["About " + formatHours(dated > 0 ? Math.round(dated) : Math.ceil(expected.volume / perSession)) + " sessions a month, " + (Number.isInteger(perSession) ? "" : "about ") + formatHours(Math.round(perSession)) + " in each"] : []),
                                    ...(!recurring && weeks > 0 ? ["About " + formatHours(running) + " running at once"] : []),
                                    ...(most !== null ? ["The time there is allows " + formatHours(most) + (recurring ? " clients" : " a month")] : [])
                                ].map(line => <li key={line}>{line}</li>)}
                            </ul>
                            {most !== null && expected.volume > most + 0.005 && (
                                <p className="delivery-muted" role="note">
                                    {"The expected sales pass the " + formatHours(most) + " the time there is allows. The plan keeps your figure: add someone's hours, or plan fewer sales."}
                                </p>
                            )}
                            {planned > 0 && needed > 0 && Math.abs(planned - needed) >= 1 && (
                                <p className="delivery-muted" role="note">
                                    {planned < needed
                                        ? "Its cards plan " + hoursText(Math.round((needed - planned) * 100) / 100) + " fewer than the sales need. Add hours to its cards, or plan fewer sales."
                                        : "Its cards plan " + hoursText(Math.round((planned - needed) * 100) / 100) + " more than the sales need: room for more sales, or for stock."}
                                </p>
                            )}
                        </>
                    )
                    : (
                        <p className="delivery-muted">
                            Add this Offering's expected sales under Sales Forecast on Foundation & Engagement to see the hours it takes a month.
                        </p>
                    )}

                {/* (HOURS FOR THIS OFFERING (T8; Questions 19 s4.11): a month at the expected sales, as a sum in words -- delivering it, its own activities,
                    its share of the shared ones -- each step's "i" by person; one sentence: the hours one sale carries.) */}
                {expected && expected.volume > 0 && (() => {
                    const activity = offeringActivity[offeringId] ?? { own: {}, shared: {} };
                    const sum = (hours: Record<string, number>) => Object.values(hours).reduce((total, value) => total + value, 0);
                    const byPerson = (hours: Record<string, number>) => Object.entries(hours).filter(([, value]) => value > 0).map(([personId, value]) => personName(personId) + ": " + hoursText(Math.round(value * 100) / 100));
                    const own = sum(activity.own);
                    const shared = sum(activity.shared);
                    if (own + shared <= 0) {
                        return null;
                    }
                    const deliverPerSale = teamDeliveryOf(offeringId);
                    const deliveryMonth = deliverPerSale * expected.volume;
                    const deliveryPeople = Object.fromEntries(Object.entries(allocation).filter(([personId]) => teamIds.has(personId)).map(([personId, perUnit]) => [personId, perUnit * expected.volume]));
                    const total = deliveryMonth + own + shared;
                    const shown = (hours: number) => hoursText(Math.round(hours * 100) / 100);
                    return (
                        <SumSteps
                            caption="Hours for this Offering, a month at the expected sales"
                            start={{ words: "Delivering it", value: shown(deliveryMonth), info: byPerson(deliveryPeople) }}
                            steps={[
                                ...(own > 0 ? [{ words: "Its own activities add", value: shown(own), info: byPerson(activity.own) }] : []),
                                ...(shared > 0 ? [{ words: "Its share of the shared activities adds", value: shown(shared), info: byPerson(activity.shared) }] : [])
                            ]}
                            result={{ words: "In all", value: shown(total) }}
                            note={"One sale carries about " + shown(total / expected.volume) + ": " + shown(deliverPerSale) + " delivering it and " + shown((own + shared) / expected.volume) + " for its activities. Its full cost counts them all."}
                        />
                    );
                })()}

                {limit && (
                    <p>
                        <span className="delivery-pace-label">
                            <InfoText text="Limited by:">
                                <InfoNote label="Limited by" points={[...limits.map(entry => entry.name + ": about " + formatHours(entry.sales) + unit + "."), ...DELIVERY_HELP.limit]} fullList />
                            </InfoText>
                        </span>{" "}
                        {limit.name + ", about " + formatHours(limit.sales) + unit}
                    </p>
                )}

                {short && (
                    <p className="delivery-muted" role="note">
                        {"The expected sales pass what " + limit.name + " allows. Give the time of " + limit.name + " to the Offerings that earn most an hour first, then add to it in step with confirmed sales."}
                    </p>
                )}


                {/* (DV13: the supplier's lead time, added to the calendar time.) */}
                {supplier && leadDays > 0 && (
                    <p className="delivery-muted">
                        {(supplier.name.trim() || "The supplier's order") + " takes " + formatHours(leadDays) + (leadDays === 1 ? " day" : " days") + " to arrive: order " + formatHours(leadDays) + (leadDays === 1 ? " day" : " days") + " ahead of the busy months."}
                    </p>
                )}

            </div>
        );

    }
    function deliveryCard(offering: { id: string; label: string }, index: number) {

        const delivery = capability.delivery[offering.id] ?? startedDelivery(offering.id);

        const cardKey = "delivery-" + offering.id;

        /* WHO WORKS ON IT (owner, 2026-11-16 20:22: the Team's list): every founder, and the Offering's Staff, Partners and Suppliers linked to this Offering.
           Their hours are shown, and kept out of the founders' capacity (as a partner's always were) until capacity asks them. */
        // (Only the people who give working hours: a courier's or a payment service's card is a cost, not a person -- givesWorkingHours; owner, 2026-11-18 02:31.)
        const staffIds = new Set(staffOf("offering").map(card => card.id));
        const linkedTeam = uniqueChoices(
            [...staffOf("offering"), ...[...capability.offering.professionals, ...capability.offering.providers].filter(card => givesWorkingHours(card, Number.parseFloat(delivery.hours[card.id] ?? "") > 0))].filter(
                card => card.offeringIds.includes(offering.id)
            ),
            "Unnamed card"
        );

        // (P3; owner, 2026-11-18 03:01, "All, P1 to P9": the people who make it first -- the Team of the Offering's Production activities, in their order --, then the others; the hours blank.)
        const makers = productionTeam(offering.id);
        const rank = (id: string) => makers.includes(id) ? makers.indexOf(id) : makers.length;
        // (ANOTHER BUSINESS DOES THE WORK (Who does the work?, the plan "Offering cards", section 12): no hours of your own team; only the partners and suppliers
        // linked to it, whose card holds its price and limit.)
        const doneByOther = !!offeringStartsById(businessFoundationSegments(foundation), offering.id).doneByOther;
        const rows = [
            ...(doneByOther ? [] : founderChoices.map(choice => ({ ...choice, external: false, staff: false }))),
            ...linkedTeam.map(choice => ({ ...choice, external: true, staff: staffIds.has(choice.id) })).filter(row => !doneByOther || !row.staff)
        ].map((row, at) => ({ row, at })).sort((a, b) => rank(a.row.id) - rank(b.row.id) || a.at - b.at).map(entry => entry.row);

        /* ONE TOTAL (owner, 2026-12-27 17:15 UTC+2: "I prefer the total time instead of each person"; his go 20:13 UTC+2; Questions 19 s4.33): the hours one
           unit, session or client needs, whoever does them. The people come from the Team of the cards that plan it (plansDelivery); a card saved by person
           shows their sum until the total is typed. */
        const savedTotal = Object.values(delivery.hours).reduce((sum, text) => sum + (readHours(text) ?? 0), 0);
        const totalText = delivery.effort.trim() !== "" ? delivery.effort : savedTotal > 0 ? String(Math.round(savedTotal * 100) / 100) : "";
        const total = readHours(totalText) ?? 0;
        const planningCards = capability.offering.activities.filter(activity => plansDelivery(activity) && activity.offeringIds.includes(offering.id));
        const shareOf = Object.entries(delivery.hours).map(([personId, text]) => ({ personId, hours: readHours(text) ?? 0 })).filter(entry => entry.hours > 0);
        const nameOfPerson = (personId: string) => rows.find(row => row.id === personId)?.label ?? (personId === "" ? "The founders" : "Unnamed card");
        // (The results read each person's share; the founders' together ("") shared equally among them.)
        const founderRows = rows.filter(row => !row.external);
        const shownHours: Record<string, string> = Object.fromEntries(Object.entries(delivery.hours).flatMap(([personId, text]) => personId === "" && founderRows.length > 0
            ? founderRows.map(row => [row.id, String((readHours(text) ?? 0) / founderRows.length)])
            : [[personId, text]]));
        // (Another business does the work: the total is its partners' and suppliers' linked here, shared equally.)
        const setTotal = (text: string) => changeDelivery(offering.id, { effort: text, ...(doneByOther ? { deliverers: rows.map(row => row.id) } : {}) });

        /* THE FOUNDER CHOOSES how it is delivered: once per unit, over
           some weeks; or every month, for each active client (a
           retainer, a subscription), with no duration. */
        // (DV1 IS O3'S RECORD where O3 is answered: how customers are charged says how it is delivered; owner, 2026-11-17. And Sales Forecast's Customers Buy's
        // where O3 leaves it open -- unanswered or Free --: one fact, one owner (1.2, the second batch of the review; owner, 2026-11-18 00:46).)
        const starts = offeringStartsById(businessFoundationSegments(foundation), offering.id);
        const recorded = deliveryModeOf(offering.id, businessFoundationSegments(foundation));
        const recurring = recorded ? recorded === "monthly" : delivery.mode === "monthly";
        const sessions = !recurring && !!starts.sessions;
        const batches = !recurring && !!starts.batches;
        const perSession = sessions ? peopleASession(capability, offering.id, expectedFor(offering.id)?.volume ?? 0) : 1;
        const setup = batches ? setupPerUnit(delivery) : 0;

        const weekly = recurring && delivery.period === "week";
        // (A session Offering says "per session": DV14's own word (Class, Workshop, Event, Course) was removed, 2026-12-18 21:51 UTC+2.)
        const perUnit = recurring ? (weekly ? " per client a week" : " per client a month") : sessions ? " per session" : " per unit";
        // (DV17: the Materials & Stock cards priced per unit that this Offering uses, each customer's quantity typed here.)
        const materials = sessions ? capability.offering.resources.filter(card => card.offeringIds.includes(offering.id) && card.group === "materials-stock" && card.cost.frequency === "per-unit" && isCostingStatus(card.status)) : [];

        return (
            <BusinessCard
                key={cardKey}
                anchor={cardKey}
                className="business-capability-slot delivery-card"
                kind="Offering"
                number={index + 1}
                name={offering.label}
                nameInfo={<OfferingInfo name={offering.label} offering={businessFoundationSegments(foundation).flatMap(segment => segment.offerings).find(entry => entry.id === offering.id)} />}
                ariaPrefix="Delivery"
                open
                disabled={disabled}
            >

                {/* (THE BANDS OF A FLOATING CARD, as Customer Engagement's (owner, 2026-11-18 10:38: "fix the style of the dialogue and the floated cards to fit the
                    other and follow the related rules (colour bands, text styles, lines, etc)"): a title band for each step a founder thinks in -- what is delivered, who
                    does it and how long, how many at once, what can hold it up, the results --, its questions in bands of their own, the tints alternating. Shared
                    components only: SingleColumn, EngagementBoxes, EngagementBox.) */}
                {/* (THE ORDER A FOUNDER THINKS IN (owner, 2026-11-18 10:38): what is delivered, who does it and how long, how many at once, what can hold it up,
                    then the results -- while one runs and at the expected sales -- once every answer they read is given.) */}
                {/* (One label column, the card's widest side label and "i", its people's names included: Design 2 s5, "A measured label column"; owner, 2026-12-13,
                    Delivery: "Fix the columns".) */}
                <OneLabelColumn labels=".business-field-side > :first-child, .delivery-person > :first-child" variable="--phone-label-col" />
                <CardBody parts={[{ column: true, boxes: [
                        { key: "what", title: "What Is Delivered", bands: [
                            <Fragment key="delivered">
                {/* A side-label row: the label beside its control, on one
                    centre line, the picker as wide as its longest option. */}
                <CardBody parts={[{ field: "Delivered", info: DELIVERY_HELP.mode, side: true, by: "business", control: <>
                    <OptionPicker
                        label={offering.label + " delivered per unit or every month"}
                        placeholder="Per unit"
                        hug
                        options={recorded ? [recurring ? "Every month" : "Per unit"] : ["Per unit", "Every month"]}
                        disabled={disabled}
                        value={recurring ? "Every month" : "Per unit"}
                        onChange={(next) => changeDelivery(offering.id, next === "Every month"
                            ? { mode: "monthly", calendarDays: "" }
                            : { mode: "unit" })}
                    />
                </> }]} />
</Fragment>,
                            recurring && (
                    <CardBody parts={[{ field: "Hours Given", info: DELIVERY_HELP.recurring, side: true, by: "business", control: <>
                        <OptionPicker
                            label={offering.label + " hours given per week or per month"}
                            placeholder="Per month"
                            hug
                            options={["Per month", "Per week"]}
                            disabled={disabled}
                            value={weekly ? "Per week" : "Per month"}
                            onChange={(next) => changeDelivery(offering.id, { period: next === "Per week" ? "week" : "month" })}
                        />
                    </> }]} />
                )
                        ]},
                        { key: "who", title: "Who Does It & How Long", bands: [
                            <Fragment key="hours">
                <CardBody parts={[{ field: recurring ? "Working Hours per Client (" + (weekly ? "a week" : "a month") + ")" : sessions ? "Working Hours per Session" : "Working Hours per Unit", info: DELIVERY_HELP.effort, side: true, by: "business", control: <>
                    {rows.length === 0
                        ? (
                            <BusinessEmpty>
                                {doneByOther
                                    ? "Another business does the work: link its card under Partners & Suppliers to this Offering, with its price, then add its hours here."
                                    : "Nobody yet. Add founders under 1. Identity System → Definition & Purpose → Founders & Ownership, or a partner or supplier under Partners & Suppliers."}
                            </BusinessEmpty>
                        )
                        : (
                            <HoursCell
                                maxHours={HOURS_LIMITS.month}
                                className="delivery-number"
                                aria-label={offering.label + " working hours" + perUnit}
                                disabled={disabled}
                                value={totalText}
                                onChange={setTotal}
                            />
                        )}
                </> }]} />
                {rows.length > 0 && total > 0 && (
                    // (A block, not a paragraph: it holds a list, and a list in a paragraph is invalid HTML that React warns of, the console walk's finding of 2026-12-17.)
                    <div className="delivery-total">
                        <span>
                            {/* (Who does it, from the cards that plan it: their Team's hours share the total. One line; the hours are the total's, never typed per person.) */}
                            <InfoText text={planningCards.length > 0
                                ? "Done by " + shareOf.map(entry => nameOfPerson(entry.personId)).join(" and ") + ", as their Team hours on " + planningCards.map(card => card.name.trim() || "an unnamed card").join(" and ") + "."
                                : shareOf.length > 0 ? "Done by " + shareOf.map(entry => nameOfPerson(entry.personId)).join(" and ") + "." : "Done by the founders together."}>
                                <InfoNote label={offering.label + " unit"} points={DELIVERY_HELP.unit} fullList />
                            </InfoText>
                        </span>
                        {(weekly || perSession > 1 || setup > 0) && (
                            <ul className="delivery-capacity-breakdown">
                                {weekly && <li>{"About " + hoursText(total * WEEKS_PER_MONTH) + " a month"}</li>}
                                {perSession > 1 && <li>{"About " + hoursText(Math.round(total / perSession * 100) / 100) + " a participant, at " + (Number.isInteger(perSession) ? "" : "about ") + formatHours(Math.round(perSession)) + " a session"}</li>}
                                {setup > 0 && <li>{"Set-up adds " + hoursText(Math.round(setup * 100) / 100) + " a unit"}</li>}
                            </ul>
                        )}
                    </div>
                )}
</Fragment>,
                            !recurring && (
                    <CardBody parts={[{ field: "Calendar Time (days)", info: DELIVERY_HELP.duration, side: true, by: "business", control: <>
                        <NumberCell
                            limits={NUMBER_LIMITS.days}
                            className="delivery-number"
                            aria-label={offering.label + " calendar time, days"}
                            placeholder="e.g. 14"
                            disabled={disabled}
                            value={delivery.calendarDays}
                            onChange={(event) => changeDelivery(offering.id, {
                                calendarDays: limitedNumberText(event.target.value, delivery.calendarDays, NUMBER_LIMITS.days)
                            })}
                        />
                    </> }]} />
                ),
                            /* (WHEN MAKING AND SENDING TAKE LONGER THAN CUSTOMERS EXPECT (owner, 2026-11-17): the Calendar Time, a supplier's lead time and the sending (O20) against O15.) */
!recurring && (() => {
                    const answers = offeringAnswersById(businessFoundationSegments(foundation), offering.id);
                    const band = LEAD_TIME_WEEKS[answers.o15?.[0] ?? ""];
                    const supplier = delivery.holdUps.includes("materials") ? capability.offering.providers.find(card => card.id === delivery.supplierId) : undefined;
                    const sending = Math.max(0, ...(answers.o20 ?? []).map(way => SENDING_WEEKS[way] ?? 0));
                    const takes = calendarWeeksOf(delivery) + leadWeeksOf(supplier) + sending;
                    // (Said once the card is the founder's own -- saved -- never on its starts alone: B1, owner, 2026-11-17 08:38.)
                    if (!band || takes <= band.weeks || takes <= 0 || !capability.delivery[offering.id]) {
                        return null;
                    }
                    return (
                        <p className="delivery-muted delivery-mismatch" role="note">
                            {"Customers expect it " + band.expect + ", and making and sending it takes about " + formatHours(Math.round(takes)) + (Math.round(takes) === 1 ? " week" : " weeks") + ". Keep some ready-made stock, or tell customers " + band.tell + "."}
                        </p>
                    );
                })()
                        ]},
                        (sessions || batches) && { key: "at-once", title: "How Many at Once", bands: [
                            /* DV6, customers in one session: a class, a workshop, an event (Questions 19; owner, 2026-11-17). */
                            /* (A side-label row as the card's other numbers: the label in the label column, wrapping with its "i", the cell at its step
                                beside it; owner, 2026-12-09, "Make the field's layout horizontal"; Design 2 s4, "One grid in a floated card".) */
                            sessions && sessionFactsLine(delivery) !== "" && (
                    /* (DV14, DV15, DV16, DV6 and the duration are the Offering card's since 2026-12-18 (Classes & events): one line here, linked to it.) */
                    <p key="participants" className="delivery-muted" role="note">
                        {sessionFactsLine(delivery) + ". "}
                        {onOpenFoundation
                            ? <TextLink onClick={() => onOpenFoundation(offeringPath(offering.id))}>Change it on the Offering card</TextLink>
                            : "Change it on the Offering card."}
                    </p>
                ),
                            /* DV9 and DV10, a batch's set-up and its units: a Product or Hybrid, not made to order. */
batches && (
                    <>
                        <CardBody parts={[{ field: "Set-up for a batch (hours)", info: DELIVERY_HELP.batch, side: true, by: "business", control: <>
                            <HoursCell
                                maxHours={HOURS_LIMITS.month}
                                className="delivery-number"
                                aria-label={offering.label + " set-up hours for a batch"}
                                disabled={disabled}
                                value={delivery.batchSetup}
                                onChange={(next) => changeDelivery(offering.id, { batchSetup: next })}
                            />
                        </> }]} />
                        <CardBody parts={[{ field: "Units in a batch", side: true, by: "business", control: <>
                            <NumberCell
                                limits={NUMBER_LIMITS.atOnce}
                                className="delivery-number"
                                aria-label={offering.label + " units in a batch"}
                                placeholder="1"
                                disabled={disabled}
                                value={delivery.batchUnits}
                                onChange={(event) => changeDelivery(offering.id, { batchUnits: limitedNumberText(event.target.value, delivery.batchUnits, NUMBER_LIMITS.atOnce) })}
                            />
                        </> }]} />
                    </>
                )
                        ]},
                        sessions && { key: "needs", title: "What Each Participant Needs", bands: [
                            /* DV17, what each customer needs (owner, 2026-12-18 07:49 UTC+2: "Each participant needs a loom frame, a hot beverage (coffee or tea)
                               and a piece of cake, and 100 g of yarn"): each Materials & Stock card of this Offering, its quantity a customer in its own unit. */
                            <CardBody key="needs" parts={[{ field: "Each participant uses", info: DELIVERY_HELP.needs, by: "business", control: <>
                                {materials.length === 0
                                    ? <BusinessEmpty>Nothing yet. Add a card under Resources › Materials &amp; Stock and link it to this Offering.</BusinessEmpty>
                                    : (
                                        <div className="delivery-people">
                                            {materials.map(card => (
                                                <div className="delivery-person" key={card.id}>
                                                    <span className="delivery-person-name">{(card.name.trim() || "Material") + (card.cost.unit.trim() ? " (" + card.cost.unit.trim() + ")" : "")}</span>
                                                    <NumberCell
                                                        limits={NUMBER_LIMITS.perParticipant}
                                                        className="delivery-number delivery-person-hours"
                                                        aria-label={(card.name.trim() || "Material") + " each participant uses, in " + (card.cost.unit.trim() || "units")}
                                                        placeholder="1"
                                                        disabled={disabled}
                                                        value={delivery.needs[card.id] ?? ""}
                                                        onChange={(event) => {
                                                            const text = limitedNumberText(event.target.value, delivery.needs[card.id] ?? "", NUMBER_LIMITS.perParticipant);
                                                            const needs = { ...delivery.needs };
                                                            if (text.trim()) {
                                                                needs[card.id] = text;
                                                            } else {
                                                                delete needs[card.id];
                                                            }
                                                            changeDelivery(offering.id, { needs });
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                            </> }]} />
                        ]},
                        { key: "hold-ups", title: "What Can Hold It Up", bands: [
                            <Fragment key="hold-ups">
                {/* DV12, WHAT CAN HOLD UP DELIVERY (replaces DV5, Constraints; owner, 2026-11-17): equipment or a workspace (DV7, DV8), materials from a supplier
                    (DV13), Other. Partners' time, seasons, skills, licences and money are read elsewhere: the bars, Busy times, Skills, Registrations, Financial Position. */}
                <CardBody parts={[{ field: "What can hold up delivery?", info: DELIVERY_HELP.holdUps, by: "business", control: <>
                    <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={offering.label + " what can hold up delivery"}>
                        {HOLD_UPS.map(option => (
                            <TickField key={option.id} className="business-foundation-tick" disabled={disabled} checked={delivery.holdUps.includes(option.id)}
                                onChange={(event) => changeDelivery(offering.id, {
                                    holdUps: event.currentTarget.checked ? [...delivery.holdUps, option.id] : delivery.holdUps.filter(id => id !== option.id),
                                    ...(event.currentTarget.checked ? {} : option.id === "materials" ? { supplierId: "" } : { holdUpsOther: [] })
                                })}>
                                {option.label}
                            </TickField>
                        ))}
                    </div>
                    {/* (THE OTHER HOLD-UPS UNDER THEIR TICK (owner, 2026-12-09: "Then the list should not be separated from the Other"): what none of the ticks
                        covers, a numbered list straight under Other, in the same part.) */}
                    {delivery.holdUps.includes("other") && (
                        <NumberedListInput
                            label={offering.label + " what can hold up delivery, other"}
                            items={writtenInRows(delivery.holdUpsOther)}
                            autoFocusFirst={writtenInNames(delivery.holdUpsOther).length === 0}
                            disabled={disabled}
                            onChange={(items) => changeDelivery(offering.id, { holdUpsOther: items })}
                        />
                    )}
                </> }]} />
</Fragment>,
                            delivery.holdUps.includes("materials") && (() => {
                    const suppliers = uniqueChoices(capability.offering.providers.filter(card => card.offeringIds.includes(offering.id)), "Unnamed supplier");
                    return (
                        <CardBody parts={[{ field: "Which supplier?", side: true, by: "business", control: <>
                            {suppliers.length === 0
                                ? <span className="delivery-muted">Add this Offering's supplier under Partners &amp; Suppliers.</span>
                                : (
                                    <OptionPicker
                                        label={offering.label + " supplier that holds up delivery"}
                                        placeholder="Select"
                                        hug
                                        keepWidth
                                        options={suppliers.map(choice => choice.label)}
                                        disabled={disabled}
                                        value={suppliers.find(choice => choice.id === delivery.supplierId)?.label ?? ""}
                                        onChange={(next) => changeDelivery(offering.id, { supplierId: suppliers.find(choice => choice.label === next)?.id ?? "" })}
                                    />
                                )}
                        </> }]} />
                    );
                })(),
                        ]},
                        rows.length > 0 && { key: "results", title: "Results", bands: [deliveryPace(offering.id, rows, shownHours, recurring)] }
                ]}]} />

            </BusinessCard>
        );

    }
    /** One founder's month: what each Offering takes at the expected sales. */
    function founderBudget(founderId: string) {
        // (An Offering whose card plans this founder's hours is in their activities already: never again from its sales (Questions 19 s4.33).)
        const planned = plannedOfferings(capability);
        const items = offeringChoices.flatMap(choice => {
            const delivery = capability.delivery[choice.id];
            const perUnit = sessionAllocation(choice.id)[founderId];
            const expected = expectedFor(choice.id);
            if (!perUnit || !expected || planned.get(choice.id)?.has(founderId)) {
                return [];
            }
            const monthly = delivery?.mode === "monthly";
            return [{
                id: choice.id,
                // (The Offering by its name; how many it serves a month in its "i", never in brackets: owner, 2026-11-20 18:35 UTC+2.)
                label: choice.label,
                volume: formatHours(expected.volume) + (monthly ? " clients" : " a month"),
                hours: perUnit * expected.volume,
                monthly
            }];
        });
        // Ongoing work first: it is served every month.
        items.sort((a, b) => Number(b.monthly) - Number(a.monthly));
        return items;
    }
    /** A person's month as a bar: the hours used of the hours they have, with the planning ceiling marked at 85% (Questions 19, 4.1). */
    function budgetBar(label: string, used: number, available: number) {
        return (
            <div
                className="delivery-budget-bar"
                role="img"
                aria-label={label + ": " + formatHours(used) + " of " + formatHours(available) + " delivery hours a month used"}
            >
                <span
                    className={"delivery-budget-fill" + (used > available ? " delivery-budget-fill-short" : "")}
                    style={{ width: Math.min(100, Math.round(used / Math.max(1, available) * 100)) + "%" }}
                />
                <span className="delivery-budget-ceiling" aria-hidden="true" style={{ left: PLANNING_CEILING * 100 + "%" }} />
            </div>
        );
    }
    /** "Your customers buy in the evenings and at weekends: plan the delivery hours for those times." -- from the Profiles' D3, for an Offering delivered live. */
    function busyLine() {
        const segments = businessFoundationSegments(foundation);
        const times = new Set<string>();
        for (const segment of segments) {
            const live = segment.offerings.some(entry => offeringStartsById(segments, entry.id).sessions);
            if (!live) {
                continue;
            }
            for (const profile of segment.profiles) {
                (effectiveProfileAnswers(profile, segment, undefined).d3 ?? []).forEach(id => { if (id === "evenings" || id === "weekends") { times.add(id); } });
            }
        }
        if (times.size === 0) {
            return null;
        }
        const words = times.size === 2 ? "in the evenings and at weekends" : times.has("evenings") ? "in the evenings" : "at weekends";
        return <p className="delivery-muted">{"Your customers buy " + words + ": plan the delivery hours for those times."}</p>;
    }
    /** A Delivery tile's face (owner, 2026-11-18 10:38): how it is delivered, and the hours it takes, by everyone together. */
    function deliveryTileLines(offeringId: string): string[] {
        const delivery = capability.delivery[offeringId] ?? startedDelivery(offeringId);
        const recorded = deliveryModeOf(offeringId, businessFoundationSegments(foundation));
        const recurring = recorded ? recorded === "monthly" : delivery.mode === "monthly";
        const total = Object.values(delivery.hours).reduce((sum, hours) => sum + (readHours(hours) ?? 0), 0);
        const unit = recurring ? (delivery.period === "week" ? " a client a week" : " a client a month") : offeringStartsById(businessFoundationSegments(foundation), offeringId).sessions ? " a session" : " a unit";
        return [recurring ? "Every month" : "Per unit", ...(total > 0 ? [hoursText(total) + unit] : [])];
    }
    /**
     * THE HOURS THE WORK TAKES, ALL TOGETHER (owner, 2026-12-27 14:45 UTC+2: "For the capacity and delivery I am more interested about the total hrs that are
     * required than individual"; 16:55 UTC+2: "Which sales? Why do you mix them?"; his go 20:13 UTC+2; Questions 19 s4.33): the founders' and the staff's
     * month at the expected sales, each Offering on its own -- the hours its cards plan, or its sales need where no card plans them, and its own other work, its
     * "i" saying the expected sales and the hours they need --, then the work for several Offerings, then the business itself, the total last.
     */
    function totalHoursSum(): ReactNode {
        const needed = Object.fromEntries(offeringChoices.map(choice => {
            const expected = expectedFor(choice.id);
            return [choice.id, Object.fromEntries(Object.entries(sessionAllocation(choice.id)).map(([personId, perUnit]) => [personId, perUnit * (expected?.volume ?? 0)]))];
        }));
        const month = monthByWork(capability, teamIds, needed);
        const offerings = offeringChoices.map(choice => {
            const entry = month.offerings[choice.id] ?? { needed: 0, planned: 0, own: 0 };
            const expected = expectedFor(choice.id);
            const hours = entry.planned + entry.own;
            return {
                words: choice.label, value: inFounderUnit(hours), hours,
                info: [
                    ...(expected ? ["Expected: " + formatHours(expected.volume) + (capability.delivery[choice.id]?.mode === "monthly" ? " clients." : " a month.")] : []),
                    ...(entry.needed > 0.005 ? ["The sales need " + inFounderUnit(entry.needed) + "."] : []),
                    ...(entry.planned > 0.005 ? ["Its cards plan " + inFounderUnit(entry.planned) + "."] : []),
                    ...(entry.own > 0.005 ? ["Its other activities take " + inFounderUnit(entry.own) + "."] : [])
                ]
            };
        }).filter(entry => entry.hours > 0.005);
        const parts = [
            ...offerings,
            ...(month.shared > 0.005 ? [{ words: "Work for several Offerings", value: inFounderUnit(month.shared), hours: month.shared }] : []),
            ...(month.business > 0.005 ? [{ words: "The business itself", value: inFounderUnit(month.business), hours: month.business }] : [])
        ];
        if (parts.length === 0) {
            return null;
        }
        const total = parts.reduce((sum, part) => sum + part.hours, 0);
        return (
            <div className="delivery-budget">
                <SumSteps
                    caption="Hours the work takes a month"
                    start={parts[0]}
                    steps={parts.slice(1)}
                    result={{ words: "Hours a month", value: inFounderUnit(total) }}
                />
            </div>
        );
    }
    /**
     * EACH PHYSICAL PRODUCT'S STOCK, THE FIRST YEAR (the stock line's S3; owner's go 2026-12-28 13:47 UTC+2, "start the stock line", and "be concise ... think
     * what is important to present, why (i) and how to best present it"): a sum in words (Interface 9 s5) -- ready at the opening, made, sold and given away
     * in the twelve months from it, the stock at their end --, whole units, and one plain sentence where the stock runs out or keeps growing (S4).
     */
    function stockSums(): ReactNode[] {
        return offeringChoices.flatMap(choice => {
            const line = stock[choice.id];
            if (!line) {
                return [];
            }
            const year = stockYear(line);
            const end = wholeUnits(year.end);
            const made = wholeUnits(year.made);
            const given = wholeUnits(year.given);
            // (The sold figure closes the sum, so the whole units add up.)
            const sold = Math.max(0, year.opening + made - given - end);
            const maker = capability.offering.activities.find(activity => activity.production?.unitId && activity.offeringIds.length === 1 && activity.offeringIds[0] === choice.id);
            const steps = [
                { words: "Made", value: countWords(made), info: ["What " + (maker?.name.trim() || "the Production cards") + " makes in the twelve months from the opening."] },
                { words: "Sold", value: countWords(sold), info: ["The expected sales, never more than the stock holds. An event's sales come in its month."] },
                ...(given > 0 ? [{ words: "Given away", value: countWords(given), info: ["The free samples, out of the stock with no sale."] }] : [])
            ];
            const warning = stockWarning(year, rampPlan.planStart);
            return [(
                <div className="delivery-budget" key={"stock-" + choice.id}>
                    <SumSteps
                        caption={choice.label + ", the first year at the expected sales"}
                        start={{ words: "Ready at the opening", value: countWords(year.opening), info: ["What the Production cards have ready by the Opening Date."] }}
                        steps={steps}
                        result={{ words: "In stock at the end of " + stockMonthWords(rampPlan.planStart, year.endIndex), value: countWords(end) }}
                        short={year.firstShort !== null}
                        {...(warning ? { note: warning } : {})}
                    />
                </div>
            )];
        });
    }
    function deliverySection() {

        // (THE DIALOG IN THE ORDER A FOUNDER THINKS IN (owner, 2026-11-18 10:38): what is delivered -- a tile for each Offering, its card floating from it --, then
        // the capacity it leaves, then the skills, each under its own band.)
        return (
            <>

                {offeringChoices.length === 0
                    ? (
                        <BusinessEmpty>
                            No Offerings yet. Define them on Foundation & Engagement, and each
                            one gets its Delivery card here.
                        </BusinessEmpty>
                    )
                    : (
                        /* Each Offering's Delivery is a card, and each card a tile: pressed, it floats over the page. */
                        <CardBoxes
                            items={offeringChoices.map((choice, at): CardBox => ({ id: "delivery-" + choice.id, number: at + 1, name: choice.label, unnamed: "Unnamed offering", own: true, lines: deliveryTileLines(choice.id), content: () => null }))}
                            label="Delivery"
                            what="Delivery"
                            autoStart={false}
                        />
                    )}

                {/* (EACH PART ITS OWN BAND (owner, 2026-12-02, his phone's Capacity & Delivery: one untinted block under CAPACITY; layout rules, section 8, "One band
                    pattern": tints alternate field by field): the capacity and its breakdown, each founder's month, each person's hours, the busy times. */}
                <DialogSectionBand title="Capacity" fields>
                    {totalHoursSum()}
                    {/* EACH FOUNDER'S MONTH AT THE EXPECTED SALES, as a sum in words (Interface 9 s5; Design 2 s16): their ongoing activities and what each Offering
                        uses, adding up to their month. No limit and no bar: a founder works the hours their work takes (owner's pick 2026-12-16 14:10 UTC+2,
                        "From their Activities and sales"; Questions 19 s4.19). */}
                    {founders.map((founder, position) => {
                        const items = founderBudget(founder.id);
                        const busy = steadyHours[founder.id] ?? 0;
                        if (items.length === 0) {
                            return null;
                        }
                        const label = founderChoices[position]?.label ?? founder.name;
                        const parts = [
                            ...(busy > 0.005 ? [{ words: "Activities take", value: inFounderUnit(busy) }] : []),
                            ...items.map(item => ({ words: item.label + " uses", value: inFounderUnit(item.hours), info: ["Expected: " + item.volume + "."] }))
                        ];
                        const total = busy + items.reduce((sum, item) => sum + item.hours, 0);
                        return (
                            <div className="delivery-budget" key={founder.id}>
                                <SumSteps
                                    caption={label + "'s month at the expected sales"}
                                    start={parts[0]}
                                    steps={parts.slice(1)}
                                    result={{ words: "Hours a month", value: inFounderUnit(total) }}
                                />
                            </div>
                        );
                    })}

                    {/* PEOPLE WHO SAY THEIR HOURS (Questions 19, 14): Staff (their Working Hours, s4.13), Partners and Suppliers (the hours a month they can give) on a
                        Delivery card, each a row and bar of their own. */}
                    {[...staffOf("offering"), ...capability.offering.professionals, ...capability.offering.providers].map(card => {
                        // (THEIR ACTIVITIES TOO (the time budget, T5; Questions 19 s4.12): a Staff card's Working Hours, or the hours a month a partner can give, less
                        // their ongoing activities' hours, are what the deliveries draw on. No Weeks Off: s4.21.)
                        const given = (readHours(card.hoursAvailable) ?? 0);
                        const busy = steadyHours[card.id] ?? 0;
                        const uses = offeringChoices.map(choice => {
                            const expected = expectedFor(choice.id);
                            return { label: choice.label, hours: expected ? (sessionAllocation(choice.id)[card.id] ?? 0) * expected.volume : 0 };
                        }).filter(use => use.hours > 0);
                        const needed = uses.reduce((sum, use) => sum + use.hours, 0);
                        if (given <= 0 || needed <= 0) {
                            return null;
                        }
                        const name = card.name.trim() || "Unnamed card";
                        const forDelivery = Math.max(0, given - busy);
                        const spare = forDelivery - needed;
                        const month = (hours: number) => hoursText(Math.round(hours * 100) / 100) + " a month";
                        // (Read as the founders' month is: a named sum, in words, one step a line (Design 2 s16, "Reading for everyone"; Interface 9 s5).)
                        return (
                            <div className="delivery-budget" key={card.id}>
                                <SumSteps
                                    caption={name + "'s month at the expected sales"}
                                    start={{ words: "category" in card && card.category === "hr" ? "Working hours" : "Hours available", value: month(given) }}
                                    steps={[
                                        ...(busy > 0 ? [{ words: "Activities take", value: month(busy) }] : []),
                                        ...uses.map(use => ({ words: use.label + " uses", value: month(use.hours) }))
                                    ]}
                                    result={{ words: spare < 0 ? "Short by" : "Left", value: month(Math.abs(spare)) }}
                                    short={spare < 0}
                                />
                                {budgetBar(name, needed, forDelivery)}
                            </div>
                        );
                    })}


                    {/* BUSY TIMES (Questions 19, 4.4): customers who buy in the evenings or at weekends, of an Offering delivered live. */}
                    {busyLine()}

                    {/* An Offering whose hours are recorded but whose
                        sales are not yet expected is not in the budgets:
                        say so, so "Left" is not read as free time. */}
                    {(() => {
                        const missing = offeringChoices.filter(choice =>
                            founders.some(founder => (sessionAllocation(choice.id)[founder.id] ?? 0) > 0) &&
                            expectedFor(choice.id) === null
                        );
                        return missing.length > 0 && (
                            <p className="delivery-muted">
                                Not in the budgets yet, with no expected sales: {missing.map(choice => choice.label).join(", ")}.
                                Add them under Sales Forecast on Foundation & Engagement.
                            </p>
                        );
                    })()}

                </DialogSectionBand>

                {/* THE STOCK (S3): each Physical product its Production cards make, the first year from the opening. */}
                {(() => {
                    const sums = stockSums();
                    return sums.length > 0 && <DialogSectionBand title="Stock" fields>{sums}</DialogSectionBand>;
                })()}

                <DialogSectionBand title="Skills" fields>{skillsBand()}</DialogSectionBand>


            </>
        );

    }

    return { newTeamCard, activityAdd, activityResources, productionSection, categoryActivityList, categoryInfo, completedActivities, deliveryCard, deliverySection, foldingGroup, founderItems, groupSlots, offeringAdd, partnerAddIn, performerCosts, performerFields, planStartDay, tileSection };

}
