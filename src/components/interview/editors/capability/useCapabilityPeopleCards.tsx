/**
 * THE FOUNDER AND PARTNER CARDS, and the choosers and category cells they hold.
 * One part of the Infrastructure & Capability editor (see BusinessCapabilityEditor.tsx): what it needs of the parts before it comes in as `scope`; what the parts after it need goes out.
 */
import { costIsShared } from "../../../../framework/engine/answers/AnswerUtils.ts";
import ListStatic from "../../fields/ListStatic.tsx";
import FieldLabel from "../../../controls/FieldLabel.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import { connectedOfferings } from "../../../../framework/engine/cards/GeneratedCards.ts";
import { ReactNode } from "react";
import { legalFormOptions } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { asLegalEntityValue } from "../../../../framework/engine/answers/AnswerLegal.ts";
import ResponsibilityFilter, { RESPONSIBILITY_FILTER_OPTIONS } from "../../fields/ResponsibilityFilter.tsx";
import { activityGroupsOf, activityCategoryLabel, soleGroupOf, givesWorkingHours, LEAD_TIME_GROUPS, BUSINESS_PARTNER_GROUPS, partnerGroupInfo, usesSupplier, PEOPLE_EXTRA_KEYS, partnerExtraFieldKeys, supplierConnections, billingOf, costWithOption, noteHint, partnerHasQuantity, businessQuantityText, businessUnitIsMeasured, BUSINESS_WORKSPACE_KINDS, BusinessActivityValue, BusinessCategoryValue, PARTNER_CATEGORIES, partnerCategoryLabel, BusinessCapabilityValue, BusinessFounderValue, BusinessPartnerValue, BusinessResourceSlotValue, businessAutoResponsibleId, businessPartnerResponsibleId, responsibleIsOff, businessFounderResponsibilities, businessResponsibilitiesTally, createBusinessResourceSlot, workspacesOf } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { BusinessCard, ResponsibleField, BusinessEmpty, BusinessFieldTick, BusinessRemove, uniqueChoices } from "../../cards/BusinessCardFields.tsx";
import { WEEKS_PER_MONTH, founderDeliveryHours, founderMonthlySalary, founderWorkingHours, timeOffShare } from "../../../../framework/engine/DemandCapacity.ts";
import { activityHoursByPerson, activityHoursOf, steadyActivityHours } from "../../../../framework/engine/capability/activityHours.ts";
import { timeBudget } from "../../../../framework/engine/capability/timeBudget.ts";
import SumSteps from "../../cards/SumSteps.tsx";
import { planMonthLabel } from "../../../../framework/engine/financial/period.ts";
import { asFinancialFoundationValue, hasLoan, moneyFormatter, survivalDay, survivalResult } from "../../../../framework/engine/financial/FinancialModel.ts";
import { labelWithCurrency, nameWithCurrency } from "../../../../framework/engine/financial/Currencies.ts";
import { summaryText } from "../../cards/cardSummary.ts";
import { TileAdd, OPEN_EVENT, type OpenRequest } from "../../tiles/SectionTiles.tsx";
import InfoNote, { InfoPoint, InfoText } from "../../fields/InfoNote.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import FoldArrow from "../../fields/FoldArrow.tsx";
import { toggledIn } from "../../fields/toggledIn.ts";
import TextLink from "../../fields/TextLink.tsx";
import { SECTIONS, DELIVERY_HELP, FOUNDER_FREQUENCIES, HOURS_PER_MONTH_HELP, deliveryHoursLine, weeksOffInfo, fullMonthLabel, hoursText, Scope, costInGroup, blankSlot } from "../BusinessCapabilityModel.ts";
import type { useCapabilityState } from "./useCapabilityState.tsx";
import CardBody from "../../cards/CardBody.tsx";
import OneLabelColumn from "../../cards/OneLabelColumn.tsx";
import SourceNote from "../../fields/SourceNote.tsx";
import DatesAway from "../../cards/DatesAway.tsx";
import { monthlyOffShares } from "../../../../framework/engine/capability/yearOff.ts";
import { publicHolidaysInsideLeave } from "../../../../framework/engine/capability/datesAway.ts";
import { monthOrdinal } from "../../../../framework/engine/financial/period.ts";
import type { useCapabilityCardFields } from "./useCapabilityCardFields.tsx";

type Earlier = ReturnType<typeof useCapabilityState> & ReturnType<typeof useCapabilityCardFields>;

export function useCapabilityPeopleCards(earlier: Earlier) {

    const { capability, hoursCapability, weeksOff, legalOrganisation, capacityRamp, cardDates, financialFoundation, rampPlan, categoryRow, partnerGroupHidden, channelCardIds, channelMade, channelTitle, completedOpen, costFields, costOptionRows, defaultRateOf, disabled, extrasFields, folds, founders, latestPaymentOf, legalEntity, legalExpenses, linksSection, live, offeringsField, onChange, onChangeLegalEntity, onOpenLegalEntity, openPair, organisationCurrency, partnersOf, patchPartner, paymentPlanFields, planTotalOf, rateOverrideField, responsibilityFolds, responsibilityOff, setCompletedOpen, setLegalUnder, setPair, setResponsibilityFolds, setResponsibilityOff, withDefaultRate, withPartners } = earlier;

    /**
     * A resource group's subcategories, as the links of its tile's list. A subcategory that holds exactly ONE card opens that card, floating,
     * under the tile's name; one that holds several opens the section's dialog on that subcategory; an empty one opens the dialog on it,
     * where a blank card is made and waits (the first-open rule of the card boxes).
     */

    /**
     * A subcategory box's "+" box (Electricity, Water, Computing ... and a founder's own "Other"): a blank resource in THAT subcategory, opened
     * floating under the subcategory's name; left completely blank it is taken away again. (The subcategory itself stays.)
     */
    function subAdd(groupId: string, subId: string): TileAdd {
        const storedNow = () => live.current.resources[groupId] ?? [];
        return {
            label: "Resource",
            disabled,
            onAdd: () => {
                const slot = createBusinessResourceSlot();
                const entries = storedNow();
                const known = entries.some(entry => entry.id === subId);
                onChange({
                    ...live.current,
                    resources: {
                        ...live.current.resources,
                        [groupId]: known
                            ? entries.map(entry => entry.id === subId ? { ...entry, slots: [...entry.slots, slot] } : entry)
                            : [...entries, { id: subId, name: "", slots: [slot] }]
                    }
                });
                return slot.id;
            },
            isBlank: (id) => blankSlot(storedNow().flatMap(entry => entry.slots).find(slot => slot.id === id)),
            onRemove: (ids) => onChange({
                ...live.current,
                resources: {
                    ...live.current.resources,
                    [groupId]: storedNow().map(entry => ({ ...entry, slots: entry.slots.filter(slot => !ids.includes(slot.id)) }))
                }
            })
        };
    }
    function update(patch: Partial<BusinessCapabilityValue>) {
        onChange({ ...capability, ...patch });
    }
    /** A legal expense belongs to the Identity System: its page opens, and the card with it. */
    function openLegalExpense(id: string, under?: string) {
        // (From a founder's card, below it, the two stacked as a pair is; from the Inventory, the card alone.)
        const detail: OpenRequest = { tile: "legal-entity-registrations", card: id, alone: under === undefined, under: under !== undefined };
        setLegalUnder(under ?? null);
        // (A pair already standing -- an activity a responsibility led to -- gives its place to this one.)
        setPair(null);
        // (Where this page can save the Legal Entity's answer, the card floats here: over the page, as every card.)
        if (legalEntity !== undefined && onChangeLegalEntity) {
            document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail }));
            return;
        }
        onOpenLegalEntity?.();
        window.setTimeout(() => document.dispatchEvent(new CustomEvent<OpenRequest>(OPEN_EVENT, { detail })), 700);
    }
    /**
 * A line of a founder's Responsibilities: a link that opens the linked card, with a tile list item's reaction. From the founder's card in the Founders' dialog the linked card
 * opens ALONE (the dialog already shows the founder's card); from the founder's FLOATING card it opens BELOW it, the two stacked.
 */
    function responsibilityLink(founderId: string, entry: { id: string; name: string; kind?: "activity" | "partner" | "supplier" | "legal"; responsible?: boolean }, done: boolean) {
        const letter = entry.kind === "partner" ? "P." : entry.kind === "supplier" ? "S." : entry.kind === "legal" ? "L." : "A.";
        return (
            <span className={"business-capability-responsibility-line" + (done ? " business-capability-responsibility-line-done" : "")}>
                {/* The kind as its first letter, as on the other cards' links (A. Activity). */}
                <span className="business-capability-card-link-kind" aria-hidden="true">{letter}</span>
                <TextLink
                    type="button"
                    className="business-capability-responsibility-link"
                    title={"Open “" + entry.name + "”"}
                    onClick={(event) => {
                        const floating = event.currentTarget.closest(".floating-card-body") !== null;
                        if (entry.kind === "legal") {
                            openLegalExpense(entry.id, floating ? founderId : undefined);
                        } else {
                            openPair(founderId, entry.id, !floating);
                        }
                    }}
                >
                    {entry.name}
                </TextLink>
                {/* (No mark after the name: the Links filter's "Responsible" shows what the founder answers for; owner, 2026-11-20 18:35 UTC+2.) */}
                {/* (ITS HOURS (the time budget, T4; Questions 19 s4.12): an activity's hours for this person, at the line's end -- a month, or in all for one with
                    an End date.) */}
                {(() => {
                    if (entry.kind !== "activity" && entry.kind !== undefined) {
                        return null;
                    }
                    const activity = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities].find(card => card.id === entry.id);
                    const hours = Number.parseFloat(activity?.hours?.[founderId] ?? "");
                    return activity && Number.isFinite(hours) && hours > 0
                        ? <span className="business-capability-responsibility-hours">{hoursText(hours) + (activity.endDate ? " in all" : " a month")}</span>
                        : null;
                })()}
            </span>
        );
    }
    /** A founder's Links filter: the places and kinds, then whether the founder is a Team member or the Responsible (owner, 2026-11-19 21:44 UTC+2). */
    const FOUNDER_LINK_FILTER_OPTIONS = [...RESPONSIBILITY_FILTER_OPTIONS, "Team member", "Responsible"];
    /* ---------- 1. Founders ---------- */

    // A legal form with ONE owner in law (a sole proprietorship, a sole trader ...): the Founders' dialog is the founder's card itself, as on the Legal Entity section -- no frame of its own inside the dialog's.
    const organisation = asLegalEntityValue(legalEntity).organisation;
    const oneOwner = legalEntity !== undefined
        && legalFormOptions(organisation.country, organisation.subdivision).find(form => form.label === organisation.legalForm)?.soleFounder === true;
    function founderCard(founder: BusinessFounderValue, index: number, always = false) {

        const change = (patch: Partial<BusinessFounderValue>) => update({
            founders: capability.founders.map(
                entry => entry.id === founder.id ? { ...entry, ...patch } : entry
            )
        });

        // (THE ONE LIST: every activity the founder works on or is Responsible for, the latter marked; owner, 2026-11-19 00:04 UTC+2, "A: One list, Responsible marked".)
        const responsibilities = businessFounderResponsibilities(
            capability, founder.id, legalExpenses, true
        );

        const tally = businessResponsibilitiesTally(responsibilities);

        /* The funnel: where a responsibility stands (Infrastructure, Offerings) and what it is (Activities; Resources and Legal have none yet). */
        const filterOff = responsibilityOff.get(founder.id) ?? new Set<string>();
        const KIND_OPTION = { activity: "Activities", partner: "Partners & Suppliers", supplier: "Partners & Suppliers", legal: "Legal" } as const;
        // (TEAM MEMBER AND RESPONSIBLE, two options of the funnel (owner, 2026-11-19 21:44 UTC+2: "Place 2 new options in the filter: 1. Team member, 2. Responsible"): a line
        // the founder is Responsible for, and one the founder works on as a member of its Team.)
        const shownResponsibilities = responsibilities.filter(entry => !filterOff.has(KIND_OPTION[entry.kind]) && (entry.scope === "legal" || !filterOff.has(entry.scope === "offering" ? "Offerings" : "Infrastructure"))
            && !filterOff.has(entry.responsible ? "Responsible" : "Team member"));

        /* COLLAPSED until the founder's Responsibilities are opened; the fold is kept
           while the page is open. */
        const responsibilitiesOpen = responsibilityFolds.get(founder.id) ?? false;

        const responsibilitiesId = "responsibilities-" + founder.id;

        const founderLabel = founder.name.trim() || "Founder " + (index + 1);

        // (THE TIME BUDGET (T3; Questions 19 s4.10): the founder's month by month -- working, less Time Off, less that month's activities, leaves the hours for
        // delivery, which the expected sales use; the card shows the busiest month as a sum in words, and when the sales pass 85% and 100% of those hours.)
        const load = capacityRamp?.founders.find(entry => entry.id === founder.id);
        const planMonths = capacityRamp?.needed.length ?? 0;
        const everyActivity = [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities, ...hoursCapability.channelActivities];
        const budgetWorking = founderWorkingHours(founder);
        const hoursBudget = load && budgetWorking !== null && budgetWorking > 0 ? timeBudget({
            working: budgetWorking,
            // (The Weeks Off month by month: each month's public holidays, dated Holidays and a twelfth of the rest; holidays 5, Questions 19 s4.18.)
            timeOffShares: monthlyOffShares(founder, legalOrganisation, (monthOrdinal(rampPlan.planStart) ?? 0), planMonths),
            timeOffShare: timeOffShare(weeksOff(founder.timeOff)),
            activities: activityHoursByPerson(everyActivity, rampPlan.planStart, planMonths)[founder.id] ?? [],
            used: load.recurring.map((hours, month) => hours + (load.other[month] ?? 0)),
            length: planMonths
        }) : null;
        // (THE DELIVERY HOURS, WORKED OUT (the time budget, T7; Questions 19 s4.9): working, less Time Off, less the ongoing activities' hours; never typed.)
        const activityHours = steadyActivityHours(hoursCapability)[founder.id] ?? 0;
        const founderDelivery = founderDeliveryHours({ ...founder, timeOff: weeksOff(founder.timeOff), activityHours });

        const workingHours = founderWorkingHours(founder);

        /* The salary and the working hours are for the founder's one
           Frequency, a week, a month or a year; the capacity and the
           pay are always counted a month. */
        const period = founder.period || "month";
        const weekly = period === "week";
        const per = weekly ? "a week" : period === "year" ? "a year" : "a month";
        // THE OWNER'S PAY HELD TO THEIR MINIMUM PAY (owner, 2026-12-14 17:33 UTC+2: "owner's salary turns to the minimum pay, if it is lower than it"; Questions 20
        // s18, "The owner's pay against it"): where the owner's Survival Budget says they need more a month than the salary typed, leaving the cell raises it to
        // that Minimum Pay, given for the card's Frequency. A rule, as the staff's lowest legal wage is: the Salary's plain "i" says so, no warning.
        // (Only with a loan: the budget is asked, and holds, only then; owner, 17:34 UTC+2, "It requires to have active a funding".)
        const financials = asFinancialFoundationValue(financialFoundation);
        const budget = hasLoan(financials) ? financials.survival[founder.id] : undefined;
        const minimumPay = budget ? survivalResult(budget, survivalDay(rampPlan.planStart), organisation.country).minimumPay : 0;
        const budgetName = (organisation.country === "GB" ? "Survival" : "Personal") + " Budget";
        const payFloor = minimumPay > 0 ? {
            info: [founderLabel + "'s Minimum Pay is " + moneyFormatter(organisationCurrency)(minimumPay) + " a month, from the " + budgetName + " on Financials. A salary typed below it is raised to it."]
        } : null;
        /** The salary raised to the Minimum Pay for the card's Frequency, where it was typed under it; null where it stands. */
        const raisedSalary = (): string | null => {
            const monthly = founderMonthlySalary(founder);
            if (monthly === null || minimumPay <= 0 || monthly >= minimumPay - 0.005) {
                return null;
            }
            const inPeriod = period === "week" ? minimumPay / WEEKS_PER_MONTH : period === "year" ? minimumPay * 12 : minimumPay;
            return (Math.ceil(inPeriod * 100) / 100).toFixed(2);
        };

        /* Hours in the period chosen; delivery hours never more
           than the working hours typed beside them. */
        const hoursLimit = weekly ? NUMBER_LIMITS.hoursWeek : period === "year" ? NUMBER_LIMITS.hoursYear : NUMBER_LIMITS.hoursMonth;
        /* Named, added and removed on the Legal Entity section -- so
           the name is shown rather than asked, and there is no ×. */
        return (
            <BusinessCard
                key={founder.id}
                anchor={"founder-" + founder.id}
                kind="Founder"
                className={always ? "business-founder-open" + (capability.founders.length === 1 ? " business-founder-solo" : "") + (oneOwner && capability.founders.length === 1 ? " business-founder-unframed" : "") : undefined}
                number={index + 1}
                name={founder.name}
                open={always || folds.isOpen(founder.id)}
                onToggle={always ? undefined : () => folds.toggle(founder.id)}
                disabled={disabled}
                summary={summaryText(founder.roles[0])}
            >

                <CardBody parts={[{ bands: [

                { section: "dates", parts: [{ shared: <>
                {cardDates(founderLabel, founder.startDate, "", change, true)}
                </> }] },

                /* Answered on the Founders Profile page, on the founder's own card --
                    shown here, not asked. No label: the roles are a BULLET list of their own
                    (named "Roles" for assistive technology), at the card's content edge. */
                { section: "team", parts: [{ shared: <>
                <div className="business-capability-stack business-founder-roles">

                    {founder.roles.length === 0
                        ? (
                            <BusinessEmpty>
                                No roles yet. Add them under 1. Identity System
                                → Definition & Purpose → Founders & Ownership.
                            </BusinessEmpty>
                        )
                        : (
                            <ListStatic marker="bullet"
                                label="Roles"
                                lines={founder.roles.map((role, position) => ({
                                    key: role + position,
                                    text: role
                                }))}
                            />
                        )}

                </div>

                </> }] },
                /* Pay and time, in the card's two columns (labels
                    above, tops level): Salary | Frequency, then
                    Working Hours | Delivery Hours. The one Frequency is the
                    period of all three -- a salary and hours a week, a
                    month or a year -- and every calculation turns them
                    into a month. The delivery hours are what 4.
                    Capacity & Delivery under Offering's Capability adds up as the
                    capacity. A salary is paid in the organization's own
                    currency, so it is named in the label, not asked. */
                { section: "costs", parts: [{ shared: <>
                <div className="business-founder-fields">
                {/* (The founder's label column is its widest label and "i", the ticks' words included, so on an upright phone each label stands on one line
                    where the cells still fit: Design 2 s5, "A measured label column"; owner, 2026-12-13, "Review the cells size", "Also the columns layout".) */}
                <OneLabelColumn labels=".business-founder-grid > .business-foundation-field > :first-child, .optional-field > :first-child" variable="--phone-label-col" />
                <div className="business-founder-grid">

                    <CardBody parts={[{ field: labelWithCurrency("Salary", organisationCurrency), keyLabel: "salary", by: "business", ...(payFloor ?? {}), control: <>
                        {/* (A founder's salary is a person's pay, as an Allowance or a Bonus: up to 9,999,999.99, the Code step (Design 2 s4; owner, 2026-12-09, a
                            founder's cells on a phone: "So many different cell sizes!!!").) */}
                        <NumberCell
                            limits={NUMBER_LIMITS.moneyExtra}
                            stepShared="salary-frequency"
                            aria-label={nameWithCurrency(founderLabel + " salary " + per, organisationCurrency)}
                            placeholder={"Salary " + per}
                            disabled={disabled}
                            value={founder.salary}
                            onChange={(event) => change({
                                salary: limitedNumberText(event.target.value, founder.salary, NUMBER_LIMITS.moneyExtra)
                            })}
                            onBlur={() => {
                                const raised = raisedSalary();
                                if (raised !== null) {
                                    change({ salary: raised });
                                }
                            }}
                        />
                    </> }]} />

                    <CardBody parts={[{ field: "Frequency", info: DELIVERY_HELP.period, keyLabel: "frequency", by: "business", control: <>
                        <OptionPicker
                            label={founderLabel + " frequency of salary and hours"}
                            /* The Salary's Code step, which holds "Annually" (owner, 2026-12-11: "Make the cells equal size"; Design 2 s4, "Cells paired in one step"). */
                            cellStep="code"
                            stepShared="salary-frequency"
                            placeholder="Monthly"
                            options={FOUNDER_FREQUENCIES.map(frequency => frequency.label)}
                            disabled={disabled}
                            value={FOUNDER_FREQUENCIES.find(frequency => frequency.id === (founder.period || "month"))?.label ?? "Monthly"}
                            onChange={(next) => change({
                                period: FOUNDER_FREQUENCIES.find(frequency => frequency.label === next)?.id ?? "month"
                            })}
                        />
                    </> }]} />

                    <CardBody parts={[{ field: "Working Hours", info: DELIVERY_HELP.hours, keyLabel: "working-hours", by: "business", control: <>
                        <NumberCell
                            className="delivery-number"
                            limits={hoursLimit}
                            aria-label={founderLabel + " working hours " + per}
                            placeholder={period === "week" ? "40" : period === "year" ? "2080" : "173"}
                            disabled={disabled}
                            value={founder.hours}
                            onChange={(event) => change({
                                hours: limitedNumberText(event.target.value, founder.hours, hoursLimit)
                            })}
                        />
                    </> }]} />

                    <CardBody parts={[{ field: "Weeks Off", info: [...weeksOffInfo(organisation.country, "you"), ...DELIVERY_HELP.timeOff], keyLabel: "time-off", by: "business", control: <>
                        <NumberCell
                            className="delivery-number"
                            limits={NUMBER_LIMITS.weeksYear}
                            kind="decimal"
                            aria-label={founderLabel + " time off, weeks a year"}
                            placeholder="weeks"
                            disabled={disabled}
                            value={founder.timeOff ?? ""}
                            onChange={(event) => change({
                                timeOff: limitedNumberText(event.target.value, founder.timeOff ?? "", NUMBER_LIMITS.weeksYear)
                            })}
                        />
                    </> }]} />

                </div>
                </div>

                {/* DATES AWAY (holidays 4; Questions 19 s4.17): the days away, each with its kind, under the Weeks Off. */}
                <DatesAway
                    what={founderLabel}
                    rows={founder.datesAway}
                    weeksOff={founder.timeOff}
                    organisation={organisation}
                    disabled={disabled}
                    ownEdge
                    onChange={(datesAway) => change({ datesAway })}
                />

                {/* One short muted line, the delivery hours a month worked out (the time budget, T7; Questions 19 s4.9): the working hours, less the Time
                    Off's share, less the ongoing activities' hours. A weekly Frequency adds how a week becomes a month. Nothing without working hours. */}
                {founderDelivery !== null && workingHours !== null && workingHours > 0 && (
                    <SourceNote className="business-founder-share">
                        <InfoText text={deliveryHoursLine(workingHours, weeksOff(founder.timeOff), activityHours, founderDelivery, weeksOff(founder.timeOff) !== founder.timeOff && !publicHolidaysInsideLeave(organisation.country))}>
                            {weekly && <InfoNote label="Hours a month" points={HOURS_PER_MONTH_HELP} />}
                        </InfoText>
                    </SourceNote>
                )}
                {hoursBudget?.busiest && hoursBudget.busiest.used > 0 && (() => {
                    const month = hoursBudget.busiest;
                    const monthName = (index: number) => fullMonthLabel(planMonthLabel(rampPlan.planStart, index + 1));
                    const shown = (hours: number) => hoursText(Math.round(hours * 100) / 100);
                    const percent = month.share === null ? null : Math.round(month.share * 100);
                    const onMonth = everyActivity.flatMap(activity => {
                        const hours = activityHoursOf(activity, rampPlan.planStart, planMonths)[founder.id]?.[month.index] ?? 0;
                        return hours > 0 ? [(activity.name.trim() || "An activity") + ": " + shown(hours)] : [];
                    });
                    const note = percent === null
                        ? "No hours are left for delivery that month."
                        : hoursBudget.firstShort !== null
                            ? "The expected sales need " + percent + "% of the hours left for delivery: short from " + monthName(hoursBudget.firstShort) + "."
                            : hoursBudget.firstAboveCeiling !== null
                                ? "The expected sales use " + percent + "% of the hours left for delivery, above the 85% that keeps work on time, from " + monthName(hoursBudget.firstAboveCeiling) + "."
                                : "The expected sales use " + percent + "% of the hours left for delivery.";
                    return (
                        <SumSteps
                            caption={founderLabel + "'s busiest month, " + monthName(month.index)}
                            start={{ words: "Working hours", value: shown(month.working) }}
                            steps={[
                                ...(month.timeOff > 0 ? [{ words: "Weeks off take", value: shown(month.timeOff) }] : []),
                                ...(month.activities > 0 ? [{ words: "Activities take", value: shown(month.activities), info: onMonth }] : []),
                                { words: "The expected sales use", value: shown(month.used) }
                            ]}
                            result={{ words: month.free < 0 ? "Short by" : "Free", value: shown(Math.abs(month.free)) }}
                            short={month.free < 0}
                            note={note}
                        />
                    );
                })()}

                </> }] },

                /* THE OPTIONS, ONE SECTION (owner, 2026-11-19 16:52 UTC+2, 3.1 and 3.3: "place the Allowance, Commission, and Bonus in a common section", "Any information
                    that exists between the Price and the Responsibility as optional choices should be in a common section"): every optional choice after the price,
                    one band of its own (BandSection "options", EngagementBands), on every card that has them. */
                { section: "options", parts: [{ shared: <>
                {/* The founder's optional Allowance, Commission and Bonus. */}
                {extrasFields(founderLabel, PEOPLE_EXTRA_KEYS, founder.extras, organisationCurrency, (next) => change({ extras: next }))}
                </> }] },

                { section: "team", parts: [{ shared: <>
                {/* Written by the activities that name this founder
                    as responsible, never typed here -- one fact, one
                    place. It folds, with the cards' own arrow, and
                    says how much of it is done ("3/15"), so
                    a long list can be put away. */}
                <div className="business-foundation-field">

                    <span className="business-foundation-label-info business-capability-responsibilities-head">

                        <FieldLabel className="business-foundation-label">
                            {responsibilities.length > 0 && (
                                <FoldArrow variant="label"
                                    open={responsibilitiesOpen}
                                    name={(responsibilitiesOpen ? "Minimise " : "Maximise ") + "Links of " + founderLabel}
                                    onToggle={() => setResponsibilityFolds(current =>
                                        new Map(current).set(founder.id, !responsibilitiesOpen)
                                    )}
                                />
                            )}
                            {/* (LINKS, the list's name (owner, 2026-11-19 21:44 UTC+2: "Rename the Responsibilities to Links"): every card the founder works on or answers for.) */}
                            <InfoText text="Links">
                                <InfoNote
                                    label="Links"
                                    points={SECTIONS.infrastructure.responsibilities}
                                    fullList
                                />
                            </InfoText>
                        </FieldLabel>

                        {responsibilities.length > 0 && (
                            <FieldLabel className="field-label-muted business-capability-responsibilities-count">
                                {tally.completed + "/" + tally.total}
                            </FieldLabel>
                        )}

                        {responsibilities.length > 0 && (
                            <ResponsibilityFilter
                                label={"Filter the Links of " + founderLabel}
                                options={FOUNDER_LINK_FILTER_OPTIONS}
                                sets={[RESPONSIBILITY_FILTER_OPTIONS, ["Team member", "Responsible"]]}
                                off={filterOff}
                                onToggle={(option) => setResponsibilityOff(current => {
                                    const next = new Set(current.get(founder.id) ?? []);
                                    if (next.has(option)) { next.delete(option); } else { next.add(option); }
                                    return new Map(current).set(founder.id, next);
                                })}
                            />
                        )}

                    </span>

                    {responsibilities.length === 0
                        ? (
                            <BusinessEmpty>
                                Nothing yet. Add this founder to an activity's Team, or make
                                them its Responsible, and it appears here.
                            </BusinessEmpty>
                        )
                        : responsibilitiesOpen && (() => {
                            /* What is still to do, numbered; what is
                               done, in its own Completed fold under it
                               -- folded at first, in the grey of the
                               Completed group under 2. Activities --
                               its numbers carrying on from the list's.
                               The order is the Activities'. */
                            const active = shownResponsibilities.filter(entry => !entry.completed);
                            const done = shownResponsibilities.filter(entry => entry.completed);
                            const doneKey = "responsibilities-done-" + founder.id;
                            const doneOpen = completedOpen.has(doneKey);
                            return (
                                <div id={responsibilitiesId}>
                                    {active.length > 0 && (
                                        <ListStatic
                                            flush
                                            lines={active.map((entry, position) => ({
                                                key: entry.id + position,
                                                text: responsibilityLink(founder.id, entry, false)
                                            }))}
                                        />
                                    )}
                                    {done.length > 0 && (
                                        <div className="business-capability-completed">
                                            {/* The same row as Responsibilities': the label arrow, inside the label. */}
                                            <span className="business-foundation-label-info business-capability-responsibilities-head business-capability-completed-head">
                                                <FieldLabel className="business-foundation-label">
                                                    <FoldArrow variant="label"
                                                        open={doneOpen}
                                                        name={(doneOpen ? "Minimise " : "Maximise ") + "completed links of " + founderLabel}
                                                        onToggle={() => setCompletedOpen(current => toggledIn(current, doneKey))}
                                                    />
                                                    {"Completed " + done.length}
                                                </FieldLabel>
                                            </span>
                                            {doneOpen && (
                                                <div id={doneKey}>
                                                    <ListStatic
                                                        flush
                                                        lines={done.map((entry, position) => ({
                                                            key: entry.id + position,
                                                            text: responsibilityLink(founder.id, entry, true),
                                                            className: "business-capability-responsibility-done"
                                                        }))}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                </div>

                </> }] },
                /* (No Links section: the activities the founder works on are in the one Responsibilities list above; owner, 2026-11-19 00:04 UTC+2.) */

                ] }]} />
            </BusinessCard>
        );

    }
    /**
     * The channel-made cards that sit in the Channel tile: the blank ones from "+ Add expenses". A card made from a template ("Typical costs for this channel")
     * is filed in its own Category and Group and lives there, in the channel's colour.
     */
    const channelTileIds: ReadonlySet<string> = new Set([
        ...capability.offering.resources.filter(slot => channelCardIds.has(slot.id) && slot.category === "").map(slot => slot.id),
        ...[...capability.offering.professionals, ...capability.offering.providers].filter(partner => channelCardIds.has(partner.id) && partner.group === "").map(partner => partner.id)
    ]);
    /** The cards of the Offering a customer channel did not make, in one category and group. */
    function offeringSlotsIn(categoryId: string, groupId?: string): BusinessResourceSlotValue[] {
        return capability.offering.resources.filter(slot => !channelTileIds.has(slot.id) && slot.category === categoryId && (groupId === undefined || slot.group === groupId));
    }
    /** A card's number in the list its tile draws it in (the box and the card it opens carry the same number). */
    function offeringNumberOf(slot: BusinessResourceSlotValue): number {
        const list = channelTileIds.has(slot.id)
            ? capability.offering.resources.filter(entry => channelTileIds.has(entry.id))
            : offeringSlotsIn(slot.category, slot.category === "" ? undefined : slot.group);
        return Math.max(0, list.findIndex(entry => entry.id === slot.id)) + 1;
    }
    /**
     * 1. Partners and 2. Providers: two kinds of
     * somebody the organisation engages, so two SUBCATEGORY BOXES in the
     * dialog (SubcategoryBoxes); a box shows that kind's column. A tile of
     * channel partners shows the kinds that have some; one kind alone is
     * drawn directly.
     */

    /* ---------- The two sections ---------- */

    /**
     * One of a card's three numbered sections, folding on its own
     * arrow like every level inside it.
     *
     * Its arrow names the CARD too: both cards hold a 1. Resources,
     * a 2. Activities and a 3. Partners & Suppliers, and six
     * arrows announcing three names would be the thing the path is
     * there to prevent.
     */

    /**
     * One activity category's list, and the write that replaces it.
     * The category is stored only once something is written into it.
     */

    /** Replaces one category's activities (the category is stored from the first one written into it). */
    function setCategoryActivities(categoryId: string, next: BusinessActivityValue[]) {

        const stored = capability.activities.find(
            entry => entry.id === categoryId
        );

        update({
            activities: stored
                ? capability.activities.map(entry =>
                    entry.id === categoryId
                        ? { ...entry, activities: next }
                        : entry)
                : [
                    ...capability.activities,
                    { id: categoryId, name: "", activities: next }
                ]
        });

    }
    function setPartners(
        scope: Scope,
        kind: "professionals" | "providers",
        next: BusinessPartnerValue[]
    ) {
        onChange(withPartners(capability, scope, kind, next));
    }
    /**
     * THE CATEGORY OF A PARTNER OR PROVIDER, under its name: Partners, Providers, the categories the user made and "Other…", which makes a new one (named in
     * the box that appears). The categories are the organization's, shared by every card (Infrastructure's and Offering's). The same cell stands on the
     * Partner / Provider card and, below the Partner / Provider field, on a resource whose status is Partners & Suppliers.
     */
    function partnerCategoryCell(partner: BusinessPartnerValue, owner: string) {
        const options = [
            ...PARTNER_CATEGORIES.map(entry => ({ id: entry.id as string, label: entry.label as string })),
            ...capability.partnerCategories.filter(entry => entry.name.trim()).map(entry => ({ id: entry.id, label: entry.name.trim() }))
        ];
        const setCategory = (category: string, made?: BusinessCategoryValue) => {
            const place = capability.offering.professionals.some(entry => entry.id === partner.id) || capability.offering.providers.some(entry => entry.id === partner.id) ? "offering" : "infrastructure";
            const groups = category === "partners" || category === "suppliers" ? BUSINESS_PARTNER_GROUPS[place][category] : [];
            const moved = patchPartner(capability, partner.id, { category, group: soleGroupOf(groups), cost: costInGroup(partner.cost, place, soleGroupOf(groups)) });
            const used = new Set([...moved.professionals, ...moved.providers, ...moved.offering.professionals, ...moved.offering.providers].map(entry => entry.category));
            // (A category the user made and never named, and no card uses, is dropped again.)
            onChange({
                ...moved,
                partnerCategories: [...capability.partnerCategories, ...(made ? [made] : [])].filter(entry => entry.name.trim() || used.has(entry.id))
            });
        };
        return categoryRow({
            owner,
            allowNew: false,
            key: partner.id + ":category",
            options,
            value: partnerCategoryLabel(capability.partnerCategories, partner.category),
            custom: capability.partnerCategories.find(entry => entry.id === partner.category),
            onPick: (id) => setCategory(id || partner.category),
            onNew: (made) => setCategory(made.id, made),
            onRename: (name) => onChange({
                ...capability,
                partnerCategories: capability.partnerCategories.map(entry => entry.id === partner.category ? { ...entry, name } : entry)
            })
        });
    }
    /** A partner or supplier's Group, under its Category: the type's fixed list in this place (a list of one is text). Nothing before the Category is a type. */
    function partnerGroupCell(scope: Scope, partner: BusinessPartnerValue, owner: string) {
        // (A category the user made in an earlier answer keeps its own Category cell.)
        if (capability.partnerCategories.some(entry => entry.id === partner.category)) {
            return null;
        }
        // Every group of the place, Partners' then Suppliers': the group picked says whether the card is a Partner or a Supplier.
        // (Logistics & Fulfilment is left out while no Offering has a physical item and no card is in it: partnerGroupHidden.)
        const options = (["partners", "suppliers"] as const).flatMap(type => BUSINESS_PARTNER_GROUPS[scope][type].filter(entry => !partnerGroupHidden(entry.id) || entry.id === partner.group).map(entry => ({ id: entry.id, label: entry.label, type })));
        const current = options.find(entry => entry.type === partner.category && entry.id === partner.group);
        // A card a Customer Channel made files itself: its Group is text where it is known.
        if (channelMade(scope, partner.id) && current) {
            return (
                <CardBody parts={[{ field: "Group", side: true, info: partnerGroupInfo(scope, partner.category, partner.group, organisation.country), by: "business", control: <>
                    <span className="business-capability-static-value" title={current.label}>{current.label}</span>
                </> }]} />
            );
        }
        return categoryRow({
            owner,
            label: "Group",
            allowNew: false,
            info: partnerGroupInfo(scope, partner.category, partner.group, organisation.country),
            key: partner.id + ":partner-group",
            options,
            value: current?.label ?? "",
            custom: undefined,
            onPick: (id) => {
                const picked = options.find(entry => entry.id === id);
                if (picked && picked !== current) {
                    onChange(patchPartner(capability, partner.id, { category: picked.type, group: picked.id, cost: costInGroup(partner.cost, scope, picked.id) }));
                }
            },
            onNew: () => undefined,
            onRename: () => undefined
        });
    }
    const founderIds = founders.map(founder => founder.id);
    /* ---------- Who can be named ---------- */

    const founderChoices = uniqueChoices(founders, "Unnamed founder");
    /**
     * A picker that stores an id and shows a name.
     *
     * Everything this page points at -- a founder, a provider, an
     * Offering -- is held by id and named somewhere else, so this
     * is the shape of nearly every choice on it.
     */
    function chooser(
        label: string,
        choices: readonly { id: string; label: string }[],
        current: string,
        onNext: (next: string) => void,
        placeholder: string,
        empty: ReactNode,
        info?: InfoPoint[],
        /** When several pickers share a label: which one this is. */
        ariaLabel?: string,
        inline = false,
        /** The label in the short side-label column, beside a picker as wide as its longest name. */
        side = false,
        /** The label its field key is made from, where the label shown is not the one the key was made from. */
        keyLabel?: string,
        /** A tick next to the label: unticked, the picker is not drawn (see responsibilityField). */
        tick?: BusinessFieldTick,
        /** The picker runs to the right edge of its column (the name cell's, in an opened card) instead of hugging its longest option. */
        fill = false
    ) {
        return (
            <CardBody parts={[{ field: label, info: info, inline: inline, side: side, keyLabel: keyLabel, tick: tick, by: "business", control: <>
                {choices.length === 0
                    ? <BusinessEmpty>{empty}</BusinessEmpty>
                    : (
                        <OptionPicker
                            label={ariaLabel ?? label}
                            placeholder={placeholder}
                            hug={!fill}
                            fill={fill ? "fit" : false}
                            options={choices.map(choice => choice.label)}
                            disabled={disabled}
                            value={choices.find(
                                choice => choice.id === current
                            )?.label ?? ""}
                            onChange={(next) => onNext(
                                choices.find(choice => choice.label === next)?.id ?? ""
                            )}
                        />
                    )}
            </> }]} />
        );
    }
    /**
     * Who is responsible. Chosen -- unless a rule already says who
     * (see businessAutoResponsibleId), in which case it is shown,
     * not asked, and the choice is kept for when the rule stops
     * applying.
     */
    function responsibilityField(
        automatic: string,
        current: string,
        onNext: (next: string) => void,
        info?: InfoPoint[],
        /** Which activity or partner this is, for assistive technology. */
        what?: string,
        /**
         * A partner's card: "Responsible", its label beside its picker in the short side-label
         * column (so it starts where a Resource card's Frequency picker does). Its field key stays
         * the one "Responsibility" made.
         */
        side = false,
        /**
         * The card's Responsible tick: `off` is its stored responsibleOff (absent = ticked);
         * unticking removes the field for the card -- the picker goes, the tick and label stay --
         * and the caller clears the stored choice.
         */
        responsible?: { off: boolean; onChange: (off: boolean) => void }
    ) {

        // A one-founder organisation has no Responsible field: he is responsible
        // (businessAutoResponsibleId, businessPartnerResponsibleId), nothing to show or choose.
        if (founderIds.length === 1) {
            return null;
        }

        // "Responsible" on an activity's card as on a partner's; the field key is
        // still the one "Responsibility" made, so nothing stored or linked changes.
        const label = "Responsible";
        const keyLabel = "Responsibility";

        const tick: BusinessFieldTick | undefined = responsible && {
            on: !responsible.off,
            onChange: (on) => responsible.onChange(!on),
            disabled,
            ariaLabel: what ? what + " has a responsible" : undefined
        };

        // The shared field (BusinessCardFields.tsx) where a card has the Responsible tick and nothing decides who is responsible by rule.
        if (responsible && automatic.length === 0 && founderChoices.length > 0) {
            return (
                <ResponsibleField
                    what={what ?? "Card"}
                    founders={founderChoices}
                    value={current}
                    off={responsible.off}
                    disabled={disabled}
                    info={info}
                    layout={side ? "side" : "inline"}
                    onChange={onNext}
                    onOff={responsible.onChange}
                />
            );
        }

        if (tick && !tick.on) {
            return (
                <CardBody parts={[{ field: label, info: info, inline: !side, side: side, keyLabel: keyLabel, tick: tick, by: "business", control: null }]} />
            );
        }

        if (automatic.length > 0) {
            return (
                // (The Responsible row's mark, as ResponsibleField's: ONE ROW on a phone too, the founder's name beside the tick (Design 2 s8; owner, 2026-12-15,
                // the phone audit: a Completed Activity's name stood under its tick). Walk row responsible-one-row.)
                <CardBody parts={[{ field: label, info: info, inline: !side, side: side, keyLabel: keyLabel, tick: tick, by: "business", className: "business-responsible", control: <>
                    <span className="business-capability-automatic">
                        {founderChoices.find(choice => choice.id === automatic)?.label ?? ""}
                    </span>
                </> }]} />
            );
        }

        return chooser(
            label,
            founderChoices,
            current,
            onNext,
            "Select",
            "Add a founder under 1. Identity System → Definition & Purpose → Founders & Ownership.",
            info,
            what ? what + " responsible" : undefined,
            !side,
            side,
            keyLabel,
            tick,
            true
        );

    }
    /* ---------- 3. Partners & Suppliers ---------- */

    function partnerCard(
        scope: Scope,
        kind: "professionals" | "providers",
        partner: BusinessPartnerValue,
        number: number
    ) {

        const list = partnersOf(scope, kind);

        const change = (patch: Partial<BusinessPartnerValue>) => setPartners(
            scope, kind,
            list.map(entry => entry.id === partner.id ? { ...entry, ...patch } : entry)
        );

        // The resources (and the Workspace) that use this partner or provider: one link each, opening that card with this one.
        const users: { id: string; name: string; noun: string }[] = [
            ...Object.values(capability.resources).flat().flatMap(entry => entry.slots),
            ...capability.offering.resources
        ]
            // (Named by its own status, or by a further status row: a resource can have a supplier for each.)
            .filter(slot => (slot.providerId === partner.id && usesSupplier(slot.status)) || (slot.extraStatuses ?? []).some(row => row.status === "partners-suppliers" && row.providerId === partner.id))
            .map(slot => ({ id: slot.id, name: slot.name.trim() || "Unnamed Resource", noun: "Resource" }));
        workspacesOf(capability).filter(workspace => workspace.providerId === partner.id && workspace.status === "rent").forEach(workspace => {
            // (A Workspace is a Resource like the others: listed once, as the Resource it is.)
            if (users.some(user => user.id === workspace.id)) {
                return;
            }
            users.push({ id: workspace.id, name: BUSINESS_WORKSPACE_KINDS.find(entry => entry.id === workspace.kind)?.label ?? "Workspace", noun: "Workspace" });
        });

        // ... and the activities it works on (the Team rows of an activity's card name it): one link each.
        [...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
            .filter(activity => activity.performerIds.includes(partner.id))
            .forEach(activity => users.push({ id: activity.id, name: activity.name.trim() || "Unnamed Activity", noun: "Activity" }));

        return (
            <BusinessCard
                key={partner.id}
                anchor={partner.id}
                className="business-capability-slot"
                kind={kind === "professionals" ? "Professional" : "Provider"}
                number={number}
                name={partner.name}
                /* (A card a Customer Channel made: no name cell and no x -- see resourceCard.) */
                onName={channelMade(scope, partner.id) ? undefined : (next) => change({ name: next })}
                nameLink={channelMade(scope, partner.id) ? channelTitle(partner.id) : undefined}
                open
                disabled={disabled}
                actions={channelMade(scope, partner.id) ? undefined : (
                    <BusinessRemove
                        what={partner.name.trim() || "entry " + number}
                        disabled={disabled}
                        onRemove={() => setPartners(
                            scope, kind,
                            list.filter(entry => entry.id !== partner.id)
                        )}
                    />
                )}
            >

                <CardBody parts={[{ bands: [

                { section: "dates", parts: [{ shared: <>
                {cardDates(partner.name.trim() || "Entry " + number, partner.startDate, partner.endDate, change, false, latestPaymentOf(partner.cost.frequency, partner.paymentPlan), partner.cost.frequency === "per-project" && partner.paymentPlan.on)}
                </> }] },

                /* (No Category row: the tile says whether it is a Partner or a Supplier. A card with no type yet, from an earlier answer, keeps the row so it can be given one.) */
                { section: "type", parts: [{ shared: <>
                {capability.partnerCategories.some(entry => entry.id === partner.category) && partnerCategoryCell(partner, partner.name.trim() || "Entry " + number)}

                {partnerGroupCell(scope, partner, partner.name.trim() || "Entry " + number)}
                </> }] },

                { section: "costs", parts: [{ shared: <>
                {/* Price | Frequency first (the Frequency's label above it, as it was), then
                    Responsible on a row of its own: its label beside its picker, in the
                    short side-label column. */}
                {costOptionRows(partner.name.trim() || "Entry " + number, scope, partner.group, partner.costOption, (option) => change({ costOption: option, cost: withDefaultRate(costWithOption(partner.cost, scope, partner.group, option), scope, partner.group, option) }), channelMade(scope, partner.id))}

                {costFields(
                    partner.name.trim() || "Entry " + number,
                    partner.cost,
                    (next) => change({ cost: next }),
                    partnerHasQuantity(supplierConnections(capability, partner.id), partner.cost) ? partner.quantity : "",
                    // A lessor of vehicles, or any card priced Per unit (per hour, per kg ...): how many the price is for, before the price.
                    partnerHasQuantity(supplierConnections(capability, partner.id), partner.cost)
                        ? {
                            field: (
                                <CardBody parts={[{ field: "Qty", by: "business", control: <>
                                    <NumberCell
                                        limits={businessUnitIsMeasured(partner.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.quantity}
                                        aria-label={(partner.name.trim() || "Entry " + number) + " quantity"}
                                        placeholder="1"
                                        disabled={disabled}
                                        value={partner.quantity}
                                        onChange={(event) => change({ quantity: limitedNumberText(businessQuantityText(event.target.value, partner.cost.unit), partner.quantity, businessUnitIsMeasured(partner.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.quantity) })}
                                    />
                                </> }]} />
                            )
                        }
                        : undefined,
                    undefined,
                    // (A Per unit price of a partner or supplier is multiplied by its Qty.)
                    partner.cost.frequency === "per-unit",
                    { scope, groupId: partner.group, costOption: partner.costOption }
                )}

                {partner.cost.frequency === "per-project" && paymentPlanFields(partner.name.trim() || "Entry " + number, partner.startDate, partner.endDate, partner.paymentPlan, (next, dates) => change({ paymentPlan: next, ...dates }), planTotalOf(partner.cost.price, partnerHasQuantity(supplierConnections(capability, partner.id), partner.cost) ? partner.quantity : ""))}

                </> }] },

                /* THE OPTIONS, ONE SECTION (owner, 2026-11-19 16:52 UTC+2, 3.1 and 3.3: "place the Allowance, Commission, and Bonus in a common section", "Any information
                    that exists between the Price and the Responsibility as optional choices should be in a common section"): every optional choice after the price,
                    one band of its own (BandSection "options", EngagementBands), on every card that has them. */
                { section: "options", parts: [{ shared: <>
                {/* The extras by what is connected: a landlord's deposit, service charge and property tax, a lessor's road tax; a producer's duties. */}
                {extrasFields(
                    partner.name.trim() || "Entry " + number,
                    partnerExtraFieldKeys(partner.group, supplierConnections(capability, partner.id)),
                    partner.extras, organisationCurrency, (next) => change({ extras: next })
                )}

                {billingOf(scope, partner.group, partner.costOption) === "percentage" && rateOverrideField(
                    partner.name.trim() || "Entry " + number, partner.rateOverride, (next) => change({ rateOverride: next }), defaultRateOf(partner.costOption)
                )}
                </> }] },

                { section: "team", parts: [{ shared: <>
                {/* Responsible after the payment plan, the extras and the rate override, before the Description (the card structure's order). */}
                {responsibilityField(
                    // One founder: he is responsible (businessPartnerResponsibleId), nothing to choose.
                    businessAutoResponsibleId(founderIds),
                    businessPartnerResponsibleId(partner, founderIds),
                    (next) => change({ responsibleId: next }),
                    // (No "i": Responsible explains itself, its few words in the app guide; owner, 2026-12-09 18:32 UTC+2.)
                    undefined,
                    partner.name.trim() || "Entry " + number,
                    true,
                    {
                        off: responsibleIsOff(partner),
                        onChange: (off) => change(off
                            ? { responsibleOff: true, responsibleId: "" }
                            : { responsibleOff: undefined })
                    }
                )}

                {/* (THE HOURS THEY CAN GIVE, and a Supplier's time to deliver: read by Capacity & Delivery -- their own row and bar, and the Calendar Time of an Offering
                    they can hold up; Questions 19, 14 and 16; owner, 2026-11-17. In the Team section, before the Notes (the card's order), and only where they mean
                    something (owner, 2026-11-19 16:52 UTC+2, 3.5: "Check if these fields are necessary, whether their wording and layout could be improved"): the
                    hours on a card whose people do part of the job (givesWorkingHours), the weeks on a producer's, a wholesaler's or a contractor's card; a card that
                    holds an answer keeps showing it.) */}
                {scope === "offering" && (givesWorkingHours(partner) || partner.hoursAvailable.trim() !== "") && (
                    <CardBody parts={[{ field: "Hours a month they can give", keyLabel: "Hours a month they can give", side: true, by: "business", control: <>
                        <NumberCell
 limits={NUMBER_LIMITS.hoursMonth} kind="decimal"
                            aria-label={(partner.name.trim() || "Entry " + number) + " hours a month they can give"}
                            placeholder="hours"
                            disabled={disabled}
                            value={partner.hoursAvailable}
                            onChange={(event) => change({ hoursAvailable: limitedNumberText(event.target.value, partner.hoursAvailable, NUMBER_LIMITS.hoursMonth) })}
                        />
                    </> }]} />
                )}
                {scope === "offering" && partner.category === "suppliers" && (LEAD_TIME_GROUPS.includes(partner.group) || partner.leadWeeks.trim() !== "") && (
                    <CardBody parts={[{ field: "Weeks to deliver", keyLabel: "Lead time (weeks)", info: ["From your order to its arrival. Capacity & Delivery adds it to the Calendar Time of the Offerings it serves, and says when to order ahead."], side: true, by: "business", control: <>
                        <NumberCell
 limits={NUMBER_LIMITS.weeks} kind="decimal"
                            aria-label={(partner.name.trim() || "Entry " + number) + " weeks to deliver"}
                            placeholder="e.g. 3"
                            disabled={disabled}
                            value={partner.leadWeeks}
                            onChange={(event) => change({ leadWeeks: limitedNumberText(event.target.value, partner.leadWeeks, NUMBER_LIMITS.weeks) })}
                        />
                    </> }]} />
                )}
                </> }] },
                { section: "notes", parts: [{ shared: <>
                <CardBody parts={[{ note: "Notes", fieldId: "Description / Relevant Information", ariaLabel: "Entry " + number + " description", placeholder: noteHint(partner.group), disabled: disabled, value: partner.description, onChange: (next) => change({ description: next }), bare: true }]} />
                </> }] },

                /* The links last, under the Description. */
                scope === "offering" && offeringsField(
                    partner.offeringIds,
                    (next) => change(next),
                    (partner.name.trim() || "Entry " + number) + " linked Offerings",
                    "Define an Offering on Foundation & Engagement first.",
                    partner.offeringShares,
                    channelMade(scope, partner.id),
                    partner.madeBy !== "" ? connectedOfferings(capability, partner).ids : [],
                    !costIsShared(partner.cost.frequency)
                ),

                // THE CARDS THAT USE IT (the resources that name it, the activities it performs): at the end of the card, a link each (above this one when opened).
                linksSection(partner.id, users.map(user => ({ key: user.id, noun: user.noun, name: user.name, onOpen: () => openPair(user.id, partner.id) })))
                ] }]} />
            </BusinessCard>
        );

    }
    /** One partner's or provider's card (by id), numbered in its kind's list. */
    function partnerCardFor(scope: Scope, id: string, show: "own" | "channel" = "own"): ReactNode {
        // Numbered in the view it is listed in: its category's tiles (the Channel view for a card a channel made), restarting at 1 in each.
        const every = [
            ...partnersOf(scope, "professionals").map(partner => ({ partner, kind: "professionals" as const })),
            ...partnersOf(scope, "providers").map(partner => ({ partner, kind: "providers" as const }))
        ];
        const found = every.find(entry => entry.partner.id === id);
        if (!found || (scope === "offering" && channelTileIds.has(id)) !== (show === "channel")) {
            return null;
        }
        const view = show === "channel"
            ? every.filter(entry => channelTileIds.has(entry.partner.id))
            : every.filter(entry => !(scope === "offering" && channelTileIds.has(entry.partner.id)) && entry.partner.category === found.partner.category);
        return partnerCard(scope, found.kind, found.partner, view.findIndex(entry => entry.partner.id === id) + 1);
    }
    /**
     * Who can perform an activity: a founder, or somebody engaged
     * under this section's own Partners & Suppliers. Both, and
     * in that order, because an early-stage organisation does most
     * things itself and buys the rest.
     */
    /** The Staff of a place: its Human Resources cards (Admin Team on Infrastructure, Delivery Team on Offering's Capability). */
    function staffOf(scope: Scope): BusinessResourceSlotValue[] {
        return scope === "offering"
            ? capability.offering.resources.filter(slot => slot.category === "hr")
            : (capability.resources.hr ?? []).flatMap(entry => entry.slots);
    }
    /**
     * WHO CAN BE ON AN ACTIVITY'S TEAM (owner, 2026-11-16 20:22: "Team", from the existing cards): the founders, the place's Staff, its Partners and its
     * Suppliers, each with its group (the picker's headings).
     */
    function performerChoices(scope: Scope): { id: string; label: string; group: "Founders" | "Staff" | "Partners" | "Suppliers" }[] {
        const staff = staffOf(scope);
        const partners = partnersOf(scope, "professionals");
        const named = uniqueChoices([...staff, ...partners, ...partnersOf(scope, "providers")], "Unnamed card");
        const groupOf = (id: string) => staff.some(slot => slot.id === id) ? "Staff" as const : partners.some(partner => partner.id === id) ? "Partners" as const : "Suppliers" as const;
        return [
            ...founderChoices.map(choice => ({ ...choice, group: "Founders" as const })),
            ...named.map(choice => ({ ...choice, group: groupOf(choice.id) }))
        ];
    }
    /**
     * THE CATEGORY OF AN ACTIVITY, under its name: the one it is filed in. Changing it files it in another (an Infrastructure activity moves to that category's
     * list, an Offering's carries the field). The same cell stands on the Activity card and, below the Status, on a resource that needs an activity or an
     * investigation (the category of the activity its status made).
     */
    function activityCategoryCell(scope: Scope, activity: BusinessActivityValue, owner: string) {
        const options = [
            ...activityGroupsOf(scope).map(entry => ({ id: entry.id as string, label: entry.label as string })),
            ...capability.activityCategories.filter(entry => entry.name.trim()).map(entry => ({ id: entry.id, label: entry.name.trim() }))
        ];
        const setCategory = (category: string, made?: BusinessCategoryValue) => {
            const moved = { ...activity, category };
            let next: BusinessCapabilityValue;
            if (scope === "offering") {
                next = { ...capability, offering: { ...capability.offering, activities: capability.offering.activities.map(entry => entry.id === activity.id ? moved : entry) } };
            } else {
                const emptied = capability.activities.map(container => ({ ...container, activities: container.activities.filter(entry => entry.id !== activity.id) }));
                const known = emptied.some(container => container.id === category);
                const named = (made ? made.name : capability.activityCategories.find(entry => entry.id === category)?.name) ?? "";
                next = {
                    ...capability,
                    activities: known
                        ? emptied.map(container => container.id === category ? { ...container, activities: [...container.activities, moved] } : container)
                        : [...emptied, { id: category, name: named, activities: [moved] }]
                };
            }
            const used = new Set([...next.activities.flatMap(container => container.activities), ...next.offering.activities].map(entry => entry.category));
            // (A category the user made and never named, and no activity is in, is dropped again.)
            onChange({
                ...next,
                activityCategories: [...capability.activityCategories, ...(made ? [made] : [])].filter(entry => entry.name.trim() || used.has(entry.id))
            });
        };
        return categoryRow({
            owner,
            label: "Group",
            allowNew: false,
            key: activity.id + ":category",
            options,
            value: activityCategoryLabel(capability.activityCategories, activity.category),
            custom: capability.activityCategories.find(entry => entry.id === activity.category),
            onPick: (id) => setCategory(id || activity.category),
            onNew: (made) => setCategory(made.id, made),
            onRename: (name) => onChange({
                ...capability,
                activityCategories: capability.activityCategories.map(entry => entry.id === activity.category ? { ...entry, name } : entry),
                activities: capability.activities.map(container => container.id === activity.category ? { ...container, name } : container)
            })
        });
    }

    return { activityCategoryCell, channelTileIds, founderCard, founderChoices, founderIds, offeringNumberOf, offeringSlotsIn, openLegalExpense, partnerCard, partnerCardFor, performerChoices, staffOf, responsibilityField, setCategoryActivities, setPartners, subAdd, update };

}
