import { contractLoading, contractName, type ContractKind } from "../../../../framework/engine/legal/Contracts.ts";
import { staffContract as staffContractOf } from "../../../../framework/engine/financial/taskbookCosts.ts";
import { holidayPlaceOfOrganisation, publicHolidaysBetween } from "../../../../framework/engine/legal/PublicHolidays.ts";
import { accUnitOf, cardEmployerCosts, employerPlaceOf } from "../../../../framework/engine/financial/EmployerCosts.ts";
import { employerPlaceNotes } from "../../../../framework/engine/legal/EmployerPlaceNotes.ts";
import { monthOfWeek, weekOfMonth, workingHoursMost, workingHoursWeekly, workingWeekInfo } from "../../../../framework/engine/legal/workingWeek.ts";
import { labelWithCurrency, nameWithCurrency } from "../../../../framework/engine/financial/Currencies.ts";
/**
 * THE FIELDS OF A CARD: cost, payment plan, deposit, warranty, rate, links and the resource card.
 * One part of the Infrastructure & Capability editor (see BusinessCapabilityEditor.tsx): what it needs of the parts before it comes in as `scope`; what the parts after it need goes out.
 */
import { costIsShared } from "../../../../framework/engine/answers/AnswerUtils.ts";
import RadioChoice from "../../../controls/RadioChoice.tsx";
import { COMPANY_FORM } from "../../../../framework/engine/legal/LegalFacts.ts";
import { hourlyPayOf, legalFigure, overtimeOf, overtimeRuleOf, minimumWageRange, payAgainstMinimum, payBandOf, payAMonth, payInPeriod, payNotes, staffPayPeriods, startingRateEnds } from "../../../../framework/engine/legal/LegalFigures.ts";
import { figuresInForce } from "../../../../framework/engine/legal/FiguresInForce.ts";
import { subdivisionOption } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import InfoNote, { type InfoPoint } from "../../fields/InfoNote.tsx";
import { FLOOR_GROUPS, MACHINE_GROUPS, MACHINE_WORKS, RATE_TIMES, bookedHours, countWords, emptyMachine, floorFit, unitHasHours } from "../../../../framework/engine/capability/production.ts";
import type { BusinessMachineValue } from "../../../../framework/engine/capability/types.ts";
import { MACHINE_FLOOR_HELP, MACHINE_POWER_HELP, MACHINE_RATE_HELP, MACHINE_WORKS_HELP, SPACE_FLOOR_HELP } from "./machineHelp.ts";
import { BUSINESS_PEOPLE_GROUP_IDS, DELIVERY_TEAM_GROUP_ID, asLegalEntityValue, resourceHasSupplierGroups } from "../../../../framework/engine/answers/AnswerUtils.ts";
/** LF3's "i": the close relatives HSE40 and gov.uk name (Questions 10, stage 4). */
const FAMILY_INFO = ["A close relative: husband, wife, civil partner, father, mother, grandfather, grandmother, stepfather, stepmother, son, daughter, grandson, granddaughter, stepson, stepdaughter, brother, sister, half-brother or half-sister.", "A business whose employees are all close relatives needs no employers' liability insurance.", "Based on: the Employers' Liability (Compulsory Insurance) Act 1969 {employersLiability}."];
import AddButton from "../../../controls/AddButton.tsx";
import FoldList from "../../fields/FoldList.tsx";
import NumberCell from "../../../controls/NumberCell.tsx";
import HoursCell from "../../../controls/HoursCell.tsx";
import { HOURS_LIMITS } from "../../../controls/hoursInput.ts";
import { Fragment, ReactNode, useState } from "react";
import { BUSINESS_COST_FREQUENCIES, BUSINESS_EXTRA_STATUS_IDS, PREMISES_GROUP_ID, BUSINESS_RESOURCE_STATUSES, resourceStatusIds, isSpaceOnlyGroup, buyCostOf, BUSINESS_PAYMENT_PLANS, type BusinessPaymentPlan, type BusinessPaymentLine, instalmentLines, paymentPlanLines, paymentPlanTotal, BUSINESS_EXTRAS, extraLabelOf, type BusinessExtraKey, type BusinessExtrasValue, servicesOfAsset, billingOf, costWithOption, costOptionOf, optionFrequenciesOf, noteHint, slotExtraKeys, frequencyIdsOf, costFrequencyLabel, unitsOf, quantityUnitWord, normalCostOf, isPurchaseGroup, isCostingStatus, businessQuantityText, businessUnitIsMeasured, isPartnered, BusinessCapabilityValue, BusinessStatusRow, BusinessCostValue, BusinessResourceSlotValue, businessFoundationSegments, todayIsoDate, resourceUnitCount, createBusinessResourceSlot, equalOfferingShares } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { BusinessCard, BusinessEmpty, OptionalField, BusinessRemove, BusinessText, uniqueChoices } from "../../cards/BusinessCardFields.tsx";
import { moneyFormatter } from "../../../../framework/engine/financial/FinancialModel.ts";
import { parseAmount, parseDecimal } from "../../../../framework/engine/financial/Amounts.ts";
import { randomId } from "../../../../framework/engine/answers/Readers.ts";
import DateCellInput from "../../fields/DateCellInput.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import OptionPicker from "../../fields/OptionPicker.tsx";
import { toggledIn } from "../../fields/toggledIn.ts";
import TextLink from "../../fields/TextLink.tsx";
import CardLinkLine from "../../cards/CardLinkLine.tsx";
import { Scope, WARRANTY_GROUPS, hoursText, paidLeaveInfo } from "../BusinessCapabilityModel.ts";
import { PreferencesService } from "../../../../services/PreferencesService.ts";
import { isoToDisplay } from "../../fields/DateCellInput.tsx";
import CardBody, { type CardPart } from "../../cards/CardBody.tsx";
import OfferingsField from "../../cards/OfferingsField.tsx";
import MilestoneRows from "../../cards/MilestoneRows.tsx";
import { PlanCount, PlanPercentCell, PlanTotalRow } from "../../cards/PlanParts.tsx";
import type { useCapabilityState } from "./useCapabilityState.tsx";
import { chargedFeeFor } from "../../../../framework/engine/financial/CalculatedLines.ts";
import { createGlobalSettings } from "../../../../framework/engine/GlobalSettings.ts";
import { workPlaceOf } from "../../../../framework/engine/legal/PlaceOfWork.ts";

type Earlier = ReturnType<typeof useCapabilityState>;

/** Each page value's Staff card contracts, read from the Taskbook (Questions 19 s4.28). */
const CONTRACTS = new WeakMap<object, Map<string, { contract: ContractKind | null; termMonths: number | null }>>();

export function useCapabilityCardFields(earlier: Earlier) {

    const { globalSettings, channelLinks, linkChannelAdd, shareWeights, activityRows, capability, cardDates, legalEntity, costOptionRows, dateNotice, defaultRateOf, disabled, foundation, latestPaymentOf, linksOpen, offeringCategoryCells, onChange, onOpenFoundation, openPair, organisationCurrency, rentRow, resourceCategoryCells, setDateNotice, setLinksOpen, supplierRows, withDefaultRate } = earlier;

    /**
     * A price, the currency it is in, and how often it is paid.
     *
     * THE CURRENCY BESIDE THE AMOUNT, in the one field: "30" is not
     * a price until it says 30 of what. It starts as the currency
     * of the country the organisation is registered in -- answered
     * once, on the Legal Entity section -- and can be changed for this
     * price alone, for the software subscription billed in dollars.
     *
     * Choosing the registration's own currency back stores "", so
     * the price follows the registration again rather than holding
     * a copy of it.
     */
    function costFields(
        what: string,
        cost: BusinessCostValue,
        onNext: (next: BusinessCostValue) => void,
        /** A resource's Quantity: any count but 1 makes this the price of one. */
        quantity = "",
        /** A resource's Qty field (and the note under the row), set on the Price's row: Qty | Price | Frequency. */
        quantityField?: { field: ReactNode; note?: ReactNode },
        /**
         * A partner's card: the two columns fill the card, and what is
         * given here (its Responsibility) goes under the Price, one
         * column wide -- as wide as the Frequency beside the Price.
         */
        wide?: { after: ReactNode },
        /** The card is a purchase of an asset (an asset group's): a Per unit price is then multiplied by the Qty. */
        purchase = false,
        /** Where the card is filed: its group offers its own frequencies and units. A Staff card adds the hours a month they give and the day its pay starts. */
        where?: { scope: Scope; groupId: string; costOption?: string; name?: string; hoursAMonth?: string; payFrom?: string; contract?: ContractKind | null; termMonths?: number | null }
    ) {
        const place = where?.scope ?? "infrastructure";
        const groupId = where?.groupId ?? "";

        // THE MINIMUM WAGE ON A STAFF CARD'S PAY (owner, 2026-12-14: "1. Cannot go lower that the minimum. 2. If the wadges are above the legal (above 21) no need
        // to ask anything. 3. If goes between minimum (total) and the minimum (above 21), just appear a warning message ... a red exclamation mark"; Questions 10,
        // "The minimum wage"): its pay an hour (a Per hour price, or a Monthly one over the hours they give) is raised to the lowest rate the law allows anyone
        // when the cell is left; under the adult rate the Price's label carries the red "!" saying so. Read from the figures register, never held here.
        const organisation = asLegalEntityValue(legalEntity).organisation;
        const staff = (BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(groupId);
        const payDay = where?.payFrom && /^\d{4}-\d{2}-\d{2}$/.test(where.payFrom) ? where.payFrom : todayIsoDate();
        const bareRange = staff ? minimumWageRange(organisation.country, payDay, subdivisionOption(organisation.country, organisation.subdivision)?.code) : null;
        // (A casual's least pay carries Australia's 25% loading: the contract read from the Taskbook, Questions 19 s4.28.)
        const loading = contractLoading(where?.contract ?? null, organisation.country);
        const wageRange = bareRange && loading > 0 ? { lowest: Math.round(bareRange.lowest * (1 + loading) * 100) / 100, adult: Math.round(bareRange.adult * (1 + loading) * 100) / 100 } : bareRange;
        const payCheck = (next: BusinessCostValue) => payAgainstMinimum(hourlyPayOf(next, where?.hoursAMonth ?? ""), wageRange);
        // (THE PAY "i" BY COUNTRY, Questions 19 s4.27: the country's minimum wage by band, what its law adds, each with its source; under the adult rate it opens
        // with the warning and its "!".)
        const region = subdivisionOption(organisation.country, organisation.subdivision)?.code;
        const younger: Readonly<Record<string, string>> = { GB: ", or an apprentice", NZ: ", or on the starting-out or training rate", US: ", or on the youth wage in their first 90 days" };
        const payWarningText = (): string => {
            // (The age read from the pay, Questions 19 s4.27: the band its rate meets, so no age is asked.)
            const hourly = hourlyPayOf(cost, where?.hoursAMonth ?? "") ?? 0;
            const band = payBandOf(organisation.country, payDay, hourly, region);
            return moneyFormatter(organisationCurrency)(hourly) + " an hour is under the adult minimum wage, " + moneyFormatter(organisationCurrency)(wageRange!.adult) + " an hour. "
                + (band ? "It meets the rate for " + band + ", so it is legal only for someone of that age or younger" + (younger[organisation.country] ?? "") + "."
                    : "It is legal only for someone younger" + (younger[organisation.country] ?? "") + ": check this person's age.");
        };
        const payInfo: { infoTone?: "warning"; info: InfoPoint[] } | null = wageRange ? {
            ...(payCheck(cost) === "under-adult" ? { infoTone: "warning" as const } : {}),
            info: [
                ...(payCheck(cost) === "under-adult" ? [payWarningText()] : []),
                ...figuresInForce(organisation.country, organisation.subdivision, payDay)
                    .filter(row => (row.key === organisation.country || row.key === organisation.country + "-" + region) && legalFigure("minimum-wage", row.key) && /minimum wage/i.test(row.text))
                    .flatMap(row => [{ title: row.table.title, figure: row.table }, { title: "Source", source: legalFigure("minimum-wage", row.key)!.source }]),
                ...payNotes(organisation.country, payDay).map(note => note.source ? { title: "Source", source: note.source } : note.text!),
                // (What the place where the business works adds: the law by place proposal, EmployerPlaceNotes.ts.)
                ...employerPlaceNotes(organisation.country, employerPlaceOf(organisation).place, organisation.legalForm, employerPlaceOf(organisation).activity)
            ].filter(point => point !== "")
        } : null;
        /** The pay raised to the lowest legal rate, where it was typed under it: a Per hour price to the rate, a Monthly one to the rate for the hours. */
        const raisedPay = (next: BusinessCostValue): string | null => {
            if (!wageRange || payCheck(next) !== "below") {
                return null;
            }
            const hours = Number.parseFloat((where?.hoursAMonth ?? "").replace(/,/g, ""));
            // (A week's, a month's or a year's pay raised to the lowest rate for its hours: Questions 19 s4.27.)
            const months = next.frequency === "weekly" ? 12 / 52 : next.frequency === "monthly" ? 1 : next.frequency === "annually" ? 12 : 0;
            return (months > 0 ? Math.ceil(wageRange.lowest * hours * months * 100) / 100 : wageRange.lowest).toFixed(2);
        };

        // THE FREQUENCIES THE GROUP OFFERS (all seven where it is not known; the one already chosen stays offered). One frequency is nothing to choose: it is
        // text, and a One-time one is implied, so it is not shown at all.
        // (A chosen cost option locks the driver to the ones its billing type allows.)
        const grouped = where
            ? optionFrequenciesOf(place, groupId, where.costOption ?? "") ?? frequencyIdsOf(place, groupId)
            : BUSINESS_COST_FREQUENCIES.map(entry => entry.id).filter(id => id !== "biennially" && id !== "weekly");
        // (A STAFF CARD'S PAY IN ITS COUNTRY'S PERIODS (Questions 19 s4.27): only those its country pays by; a saved one stays, never moved.)
        const listed = staff ? grouped.filter(id => staffPayPeriods(organisation.country).includes(id) || id === cost.frequency) : grouped;
        // (A card that already holds Every two years keeps it, whatever its group offers: a saved answer is never moved; owner, 2026-11-20 13:31 UTC+2.)
        const offered = cost.frequency === "biennially" && !listed.includes("biennially") ? [...listed, "biennially"] : listed;
        // (Only what the group offers: a frequency set before its group, or kept from another group, that this group does not offer is not listed -- it moves to the group's own, or to its only one.)
        const frequencyOptions = BUSINESS_COST_FREQUENCIES.filter(entry => offered.includes(entry.id));
        if (where && cost.frequency !== "" && !offered.includes(cost.frequency) && offered.length > 0) {
            const fallback = offered[0];
            queueMicrotask(() => onNext({ ...cost, frequency: fallback, unit: fallback === "per-unit" ? (unitsOf(place, groupId)[0] ?? "unit") : "" }));
        }

        // THE UNIT of a Per unit price, a dropdown of the group's units beside the Frequency, with no label (the currency's way); one unit besides "unit" is text.
        const units = unitsOf(place, groupId);
        const unitIds = cost.unit !== "" && !units.includes(cost.unit) ? [...units.filter(unit => unit !== "unit"), cost.unit, "unit"] : units;
        // (AN OPTION THAT SETS ITS UNIT (change 5: Per parcel, Per pallet, Fulfilment per order, Pallet storage, Per post) charges in that unit alone, so Charged is text.)
        const optionUnit = where ? costOptionOf(place, groupId, where.costOption ?? "")?.unit : undefined;
        const specificUnits = optionUnit ? [optionUnit] : unitIds.filter(unit => unit !== "unit");
        // PER UNIT IS ONE OPTION PER UNIT of the group ("Per hour", "Per kg", "Per unit"): choosing one sets the frequency AND the unit, so no list of units
        // follows the Frequency and every list says what it holds.
        const perUnitLabel = (unit: string) => "Per " + (unit || "unit");
        // (A label that is too long for the cell says "rev." for revenue and "proj." for project; where it has the room -- the cell is 160px wide -- the whole words are written.)
        const shortFrequency = (label: string) => label.length >= 14 ? label.replace(/revenue/i, "rev.").replace(/project/i, "proj.").replace(/hour/i, "hr") : label;
        const frequencyChoices: { label: string; frequency: string; unit: string }[] = frequencyOptions.flatMap(entry => entry.id === "per-unit"
            ? (specificUnits.length > 0 ? specificUnits : ["unit"]).map(unit => ({ label: shortFrequency(perUnitLabel(unit)), frequency: "per-unit", unit }))
            : [{ label: shortFrequency(entry.label), frequency: entry.id, unit: "" }]);
        const soleChoice = frequencyChoices.length === 1 ? frequencyChoices[0] : undefined;
        const soleFrequency = soleChoice ? { id: soleChoice.frequency, label: soleChoice.label } : undefined;
        const chosenFrequencyLabel = shortFrequency(cost.frequency === "per-unit"
            ? perUnitLabel(cost.unit)
            : BUSINESS_COST_FREQUENCIES.find(entry => entry.id === cost.frequency)?.label ?? "");
        const unitControl = null;
        // (The row's label says what it holds: "Frequency" for a time, "Charged" for per unit, per project or a rate; costOptions.ts.)
        const frequencyLabel = costFrequencyLabel(soleChoice ? soleChoice.frequency : cost.frequency, offered);

        // (THE RATE SHOWN GREY: the Channel Fee Table's, where the card's name finds its row (change 10: a rate typed replaces it), else its option's Settings default.)
        const tableFee = where?.name ? chargedFeeFor(where.name, globalSettings ?? createGlobalSettings(), organisation.country, organisationCurrency, asLegalEntityValue(legalEntity).tax.consumptionTaxStatus !== "yes", workPlaceOf(organisation)) : null;
        const rateShown = tableFee ? String(tableFee.percent) : defaultRateOf(where?.costOption ?? "");
        // (A RATE IS A PERCENT, NEVER MONEY: a Percentage billing type or the % of Rev driver makes the Price a rate, "Rate (%)", its unit in its label as every
        // figure's (layout rules, "A figure's unit in its label"; owner, 2027-01-01: "In some fields the information (%, £, etc.) is before the input cell ...").)
        const isRate = billingOf(place, groupId, where?.costOption ?? "") === "percentage" || cost.frequency === "percent-revenue";
        const count = resourceUnitCount(quantity, cost.frequency, purchase);
        const unitPrice = parseAmount(cost.price) ?? NaN;
        const total = count !== null && Number.isFinite(unitPrice)
            ? Math.round(unitPrice * count * 100) / 100
            : null;
        return (
            /* ONE ROW (business-capability-cost-row): [Qty] [Price .......] [Frequency], labels above Qty, Price (£) and
               Frequency. The Frequency's left edge is the side-label pickers' (Status's, Responsible's) and its right edge the
               name cell's; the Price takes what is left, 12px from the Qty and 12px from the Frequency. Under 358px of content the
               Frequency goes under the row (business-capability-costs). */
            <div className="business-capability-costs">
            <div className={"business-capability-cost-grid" +
                (quantityField ? " business-capability-cost-grid-quantity" : "") +
                (wide ? " business-capability-cost-grid-wide" : "")}>

                <div className="business-capability-cost-row">

                    {quantityField?.field}

                    <CardBody parts={[{ field: isRate ? "Rate (%)" : labelWithCurrency("Price", organisationCurrency), by: "business", ...(payInfo ?? {}), control: <>
                        {/* A number and nothing else: the currency (or the %) is in the label, and "per month" is Frequency. */}
                        <NumberCell
                            limits={isRate ? NUMBER_LIMITS.percent : NUMBER_LIMITS.money}
                            // (An empty rate is charged at its option's default of the Global Settings: that figure shows in the cell, grey, as the Settings' own.)
                            {...(isRate && rateShown !== "" ? { placeholder: rateShown } : {})}
                            aria-label={isRate ? what + " rate in percent" : nameWithCurrency(what + " price", organisationCurrency)}
                            disabled={disabled}
                            value={cost.price}
                            onChange={(event) => onNext({
                                ...cost, price: limitedNumberText(event.target.value, cost.price, isRate ? NUMBER_LIMITS.percent : NUMBER_LIMITS.money)
                            })}
                            onBlur={() => {
                                const raised = raisedPay(cost);
                                if (raised !== null) {
                                    onNext({ ...cost, price: raised });
                                }
                            }}
                        />
                    </> }]} />

                    {!(soleFrequency && soleFrequency.id === "one-time") && (
                        <CardBody parts={[{ field: frequencyLabel, className: "business-capability-cost-frequency", by: "business", control: <>
                            {(() => {
                                const picker = soleFrequency
                                    ? <span className="business-capability-static-value" title={soleFrequency.label}>{soleFrequency.label}</span>
                                    : (
                                        <OptionPicker
                                            label={what + (frequencyLabel === "Charged" ? " charged" : " payment frequency")}
                                            placeholder="Select"
                                            options={frequencyChoices.map(choice => choice.label)}
                                            disabled={disabled}
                                            value={chosenFrequencyLabel}
                                            onChange={(next) => {
                                                const choice = frequencyChoices.find(entry => entry.label === next);
                                                onNext(normalCostOf({
                                                    ...cost,
                                                    frequency: choice?.frequency ?? "",
                                                    unit: choice?.unit ?? "",
                                                    frequencyOther: ""
                                                }, place, groupId));
                                            }}
                                        />
                                    );
                                return unitControl
                                    ? <div className="business-capability-frequency-unit">{picker}{unitControl}</div>
                                    : picker;
                            })()}
                        </> }]} />
                    )}

                </div>

                {total !== null && (
                    <p className="business-capability-total">
                        Total: {count} × {moneyFormatter(organisationCurrency)(unitPrice)} = {moneyFormatter(organisationCurrency)(total)}
                    </p>
                )}

                {quantityField?.note}

                {cost.frequency === "other" && (
                    <BusinessText
                        label="Which?"
                        ariaLabel={what + " frequency, named"}
                        value={cost.frequencyOther}
                        disabled={disabled}
                        onChange={(next) => onNext({ ...cost, frequencyOther: next })}
                    />
                )}

                {wide?.after && <div className="business-capability-cost-after">{wide.after}</div>}

                {/* (THE EMPLOYER'S OWN COSTS ON THIS PAY, Questions 19 s4.28: each the country's law sets, a month, before Great Britain's Employment Allowance.) */}
                {staff && (() => {
                    const month = payAMonth(cost, where?.hoursAMonth ?? "");
                    const people = Number.parseFloat(quantity.replace(/,/g, "")) || 1;
                    const lines = month === null ? [] : cardEmployerCosts(month, people, organisation, payDay, where?.contract ?? null, where?.termMonths ?? null);
                    const money = moneyFormatter(organisationCurrency);
                    // (New Zealand: the ACC work levy follows the main activity's classification unit, named so the founder can match ACC's invoice.)
                    const unit = organisation.country === "NZ" ? accUnitOf(organisation.activities[0]?.code ?? "") : null;
                    const acc = organisation.country !== "NZ" || month === null ? "" : unit
                        ? " The ACC work levy is for classification unit " + unit.code + " " + unit.title + ": $" + unit.rate.toFixed(2) + " for every $100 of pay, and WorkSafe's $0.08."
                        : " The ACC work levy follows the main activity on the Organisation card, once it is chosen.";
                    return (lines.length > 0 || acc !== "") && (
                        <p className="business-capability-total">
                            {((lines.length > 0 ? "Employer costs a month: " + lines.map(line => line.label + " " + money(line.amount)).join(", ") + (organisation.country === "GB" ? ", before the Employment Allowance." : ".") : "") + acc).trim()}
                        </p>
                    );
                })()}

                {/* (THE LEAST PAY IN THE PERIOD TYPED, Questions 19 s4.27: the lowest rate the law allows anyone and the adult rate, a line under the Pay.) */}
                {wageRange && cost.frequency !== "" && (() => {
                    const shown = (hourly: number) => payInPeriod(hourly, cost.frequency, where?.hoursAMonth ?? "");
                    const lowest = shown(wageRange.lowest);
                    const adult = shown(wageRange.adult);
                    const money = moneyFormatter(organisationCurrency);
                    // (A starting rate ends on its day from the Start date: New Zealand's starting-out after 6 months, the US youth wage after 90 days.)
                    const startingRate = () => {
                        const ends = startingRateEnds(organisation.country, where?.payFrom ?? "");
                        const rate = ends ? legalFigure("minimum-wage", organisation.country)?.values.map(entry => (entry.value as Record<string, number>)[ends.band]).find(value => value === wageRange.lowest) : undefined;
                        return ends && rate !== undefined ? " (" + ends.band + " rate, until " + isoToDisplay(ends.day, PreferencesService.getDateFormat()) + ")" : "";
                    };
                    return (
                        <p className="business-capability-total">
                            {(lowest.amount === adult.amount ? "Least: " + money(adult.amount) + " " + adult.per : "Least: " + money(lowest.amount) + " " + lowest.per + startingRate() + ", adult " + money(adult.amount))
                                + (adult.per !== "an hour" ? ", for " + hoursText(Number.parseFloat((where?.hoursAMonth ?? "").replace(/,/g, ""))) + " a month." : ".")}
                        </p>
                    );
                })()}

            </div>
            </div>
        );
    }
    const [amountDraft, setAmountDraft] = useState<{ id: string; text: string } | null>(null);
    /**
     * THE PAYMENT PLAN of a Per project price: a tick (after the cost row), then its type -- Deposit & Balance, Instalments or Milestones -- and its
     * payments, each an amount, a percent and a date on one row (the amount and the percent are one figure: typing either sets the other). The percents
     * must total 100% or the card is incomplete. Not ticked, the price is paid in full on the Start date.
     * Deposit & Balance is two rows: the deposit on the Start date, the balance (what the deposit leaves) on its own date, else the End date. Instalments
     * have a one-digit number beside the type: it makes that many equal, numbered rows, dated evenly from the Start date to the End date (a new number
     * makes them again). Milestones are two rows each: the stage with a "+" (an x on any after the first), then its amount, percent and date.
     */
    function paymentPlanFields(
        what: string,
        startDate: string,
        endDate: string,
        plan: BusinessPaymentPlan,
        onNext: (next: BusinessPaymentPlan, dates?: { startDate?: string; endDate?: string }) => void,
        /** What the card costs altogether (the price times its Qty); null while the price is not typed: the amount cells then wait for it. */
        total: number | null
    ) {
        // While a plan is ticked the card's Start and End date are the earliest and the latest payment (they are not asked).
        const set = (patch: Partial<BusinessPaymentPlan>, dates?: { startDate?: string; endDate?: string }) => {
            const next = { ...plan, ...patch };
            const days = next.on ? paymentPlanLines(next, startDate, endDate).map(line => line.date).filter(Boolean).sort() : [];
            onNext(next, days.length > 0 ? { startDate: days[0], endDate: days[days.length - 1], ...dates } : dates);
        };
        const setLine = (id: string, patch: Partial<BusinessPaymentPlan["lines"][number]>) => set({ lines: plan.lines.map(line => line.id === id ? { ...line, ...patch } : line) });
        const sum = paymentPlanTotal(plan);
        const blank = () => ({ id: randomId("payment"), title: "", percent: "", date: "" });
        const choose = (type: string) => {
            if (type === "deposit-balance") {
                set({ type, count: "", lines: [{ ...blank(), percent: "50" }, { ...blank(), percent: "50" }] });
            } else if (type === "instalments") {
                set({ type, count: "", lines: [] });
            } else if (type === "milestones") {
                // (Milestones start as two, as Deposit & Balance does: a plan of one milestone is not a plan.)
                set({ type, count: "", lines: [blank(), blank()] });
            } else {
                set({ type, count: "", lines: [blank()] });
            }
        };
        // The number of Instalments: its rows are made again whenever it changes (what was typed in them is lost).
        const setCount = (count: string) => {
            const n = Number(count);
            if (count !== plan.count) {
                {
                const first = plan.lines[0]?.date || startDate || todayIsoDate();
                const last = plan.lines[plan.lines.length - 1]?.date || endDate || first;
                set(n >= 1 ? { count, lines: instalmentLines(n, first, last) } : { count: "", lines: [] });
            }
            }
        };
        const amountOf = (percent: string) => total === null || parseAmount(percent) === null ? "" : String(Math.round(total * (parseAmount(percent) ?? 0)) / 100);
        // The percent and the amount of a payment are one figure written two ways: typing either sets the other. (The amount being typed is kept as typed.)
        const valueRow = (line: BusinessPaymentLine, label: string, order: string, mode: "free" | "balance" | "deposit" | "instalment", edge = true, spacer = false) => {
            const draft = amountDraft?.id === line.id ? amountDraft.text : null;
            const setPercent = (next: string) => {
                if (mode === "deposit") {
                    const rest = Math.round((100 - (Number(next) || 0)) * 100) / 100;
                    set({ lines: plan.lines.map((entry, position) => position === 0 ? { ...entry, percent: next } : { ...entry, percent: String(rest) }) });
                } else {
                    setLine(line.id, { percent: next });
                }
            };
            return (
                <div className={"business-capability-plan-row" + (order || spacer ? " business-capability-plan-row-numbered" : "")} key={line.id + ":values"}>
                    {order && <span className="business-capability-plan-order">{order}</span>}
                    {!order && spacer && <span aria-hidden="true" />}
                    <NumberCell
                        limits={NUMBER_LIMITS.money}
                        className="business-capability-plan-amount"
                        aria-label={label + " amount"}
                        placeholder={total === null ? "Price?" : "0"}
                        disabled={disabled || total === null}
                        readOnly={mode === "balance"}
                        value={draft ?? amountOf(line.percent)}
                        onChange={(event) => {
                            const text = limitedNumberText(event.target.value, draft ?? amountOf(line.percent), NUMBER_LIMITS.money);
                            setAmountDraft({ id: line.id, text });
                            const amount = parseAmount(text);
                            setPercent(amount === null || total === null || total === 0 ? "" : String(Math.min(100, Math.round(amount / total * 10000) / 100)));
                        }}
                        onBlur={() => setAmountDraft(null)}
                    />
                    {/* The percent and its sign: the cell stands under the currency's and the instalments' box, the sign after it. */}
                    <PlanPercentCell label={label} value={line.percent} disabled={disabled} readOnly={mode === "balance"} onPercent={setPercent} />
                    <DateCellInput
                        ariaLabel={label + " date"}
                        // (No Start or End date bounds the payments: the payments are the card's dates. Instalments: the first and the last are written, the ones between follow them.)
                        disabled={disabled || (mode === "instalment" && !edge)}
                        value={paymentPlanLines(plan, startDate, endDate).find(entry => entry.id === line.id)?.date ?? ""}
                        onChange={(next) => {
                            setDateNotice(null);
                            setLine(line.id, { date: next });
                        }}
                    />
                </div>
            );
        };

        return (
            <>

                <CardBody parts={[{ field: "Payment Plan", inline: true, tick: {
                        on: plan.on,
                        // (A plan has dates to fall between: the card is given a Start and an End date -- today -- where it has none.)
                        onChange: (on) => {
                            const today = todayIsoDate();
                            const start = startDate || today;
                            set({ on }, on ? { ...(startDate === "" ? { startDate: start } : {}), ...(endDate === "" ? { endDate: start > today ? start : today } : {}) } : undefined);
                        },
                        disabled,
                        ariaLabel: what + " payment plan"
                    }, by: "business", control: <>
                    {plan.on && (
                        <div className="business-capability-plan-type">
                            {/* INSTALMENTS: how many (two digits, 1 to 99) stands beside the type; a number makes that many rows, and a new number makes them again. */}
                            {plan.type === "instalments" && <PlanCount what={what} value={plan.count} disabled={disabled} onCount={setCount} />}
                            <OptionPicker
                                label={what + " payment plan type"}
                                placeholder="Select"
                                hug
                                options={BUSINESS_PAYMENT_PLANS.map(entry => entry.label)}
                                disabled={disabled}
                                value={BUSINESS_PAYMENT_PLANS.find(entry => entry.id === plan.type)?.label ?? ""}
                                onChange={(next) => choose(BUSINESS_PAYMENT_PLANS.find(entry => entry.label === next)?.id ?? "")}
                            />
                        </div>
                    )}
                </> }]} />

                {/* DEPOSIT & BALANCE: two rows, each an amount, a percent and a date; the balance is what the deposit leaves. */}
                {plan.on && plan.type === "deposit-balance" && plan.lines.slice(0, 2).map((line, at) => valueRow(line, what + " " + (at === 0 ? "deposit" : "balance"), "", at === 0 ? "deposit" : "balance"))}

                {/* INSTALMENTS: a row each, numbered. */}
                {plan.on && plan.type === "instalments" && plan.lines.map((line, at) => valueRow(line, what + " instalment " + (at + 1), (at + 1) + ".", "instalment", at === 0 || at === plan.lines.length - 1))}

                {/* MILESTONES: two rows each -- its order number and the stage, with the "+" (the first) or the x (any other) -- then its amount, percent and date, in the Instalments' columns. */}
                {plan.on && plan.type === "milestones" && (
                    <MilestoneRows
                        what={what}
                        rows={plan.lines}
                        placeholder="A milestone, e.g. Prototype ready"
                        disabled={disabled}
                        onTitle={(id, title) => setLine(id, { title })}
                        onAdd={() => set({ lines: [...plan.lines, blank()] })}
                        onRemove={(id) => set({ lines: plan.lines.filter(entry => entry.id !== id) })}
                        values={(line, label) => valueRow(line, label, "", "free", true, true)}
                    />
                )}

                {/* THE TOTAL ON THE PLAN'S COLUMNS (owner, 2026-12-09 18:35 UTC+2: "at the total the number 100 should be under the % column"): a row of the plan's
                    grid -- "Total" in the amount's column, its figure in the % column where a percent's figure stands, its sign where theirs is --, and, while the
                    payments do not make 100%, the line saying so under it. Walk row "plan-total-under-percent". */}
                {plan.on && plan.type !== "" && plan.lines.length > 0 && <PlanTotalRow sum={sum} numbered={plan.type !== "deposit-balance"} />}

                {plan.on && dateNotice !== null && dateNotice.owner === what && (
                    <p className="business-capability-total business-capability-alarm">{dateNotice.text}</p>
                )}

            </>
        );
    }
    function planTotalOf(price: string, quantity: string): number | null {
        const unit = parseAmount(price);
        return unit === null ? null : Math.round(unit * Math.max(1, Number(quantity) || 1) * 100) / 100;
    }
    /**
     * The Status field, and everything the chosen status obliges.
     *
     * "Provided" asks which provider, and offers to create one when
     * there are none -- the specification's "A Provider must be
     * defined under 3. Partners & Suppliers". "Costs" asks the
     * price. The two that make work say where that work went, which
     * is the only way a founder can tell the page did anything.
     */
    function statusFields(
        what: string,
        scope: Scope,
        slot: BusinessResourceSlotValue,
        allowed: readonly string[],
        /*
            Patches this slot INSIDE A GIVEN VALUE rather than
            inside the current one, and hands the result back.

            It has to, because one control here changes two things
            at once: the Status sets this slot AND records the
            activity that status obliges under 2. Activities.
            Written as two calls, both would start from the value
            this render was drawn with, and the second would be
            saved over the first.
        */
        applySlot: (
            base: BusinessCapabilityValue,
            patch: Partial<BusinessResourceSlotValue>
        ) => BusinessCapabilityValue,
        /** A resource's Qty field, shown at Costs and Buy only (a space has none). */
        quantityField?: { field: ReactNode; note?: ReactNode },
        /** The card is a purchase of an asset (see costFields). */
        purchase = false,
        /** The group the card is filed in: a Buy asks for the price its group buys with (a space One-time, a vehicle Per unit). */
        groupId = ""
    ) {

        const onSlot = (patch: Partial<BusinessResourceSlotValue>) =>
            onChange(applySlot(capability, patch));

        // (Partners & Suppliers only where a group connects to the resource (RESOURCE_SUPPLIER_GROUPS); a status chosen before is kept.)
        const suppliers = resourceHasSupplierGroups(scope, groupId);
        const options = BUSINESS_RESOURCE_STATUSES.filter(
            status => allowed.includes(status.id) && (status.id !== "partners-suppliers" || suppliers || slot.status === status.id)
        );

        // The statuses added with the "+" (a further supplier: the installer, the insurer ...), each a row of its own.
        const extraRows = slot.extraStatuses ?? [];

        const statusPicker = (
            <OptionPicker
                label={what + " status"}
                placeholder="Select"
                fill="fit"
                options={options.map(status => status.label)}
                disabled={disabled}
                value={options.find(
                    status => status.id === slot.status
                )?.label ?? ""}
                onChange={(next) => {

                    const status = options.find(
                        candidate => candidate.label === next
                    )?.id ?? "";

                    // The status and whatever it asks of the price, in ONE write.
                    onChange(applySlot(capability, { status, ...(status === "buy" ? { cost: buyCostOf(groupId, slot.cost) } : {}) }));

                }}
            />
        );

        return [

                { section: "type", parts: [{ shared: <>
                <CardBody parts={[{ field: "Status", info: options.map(status => ({ title: status.label, text: status.explanation })), inline: false, side: true, by: "business", control: <>
                    {/* The picker, and beside it the "+" that adds another status row (the Team's place for its "+"). */}
                    <div className="business-capability-performers">
                        <div className="business-capability-performer">
                            {statusPicker}
                            <AddButton shape="box" small
                                aria-label={"Add Status to " + what}
                                title="Add Status"
                                disabled={disabled}
                                onClick={() => onSlot({ extraStatuses: [...extraRows, { id: randomId("status"), status: "", providerId: "", activityId: "" }] })}
                            />
                        </div>
                    </div>
                </> }]} />
                </> }] },

                /* WHAT A STATUS BRINGS, A SECTION OF ITS OWN (owner, 2026-11-19 16:52 UTC+2, 3.2: "whenever the Status is Activity or Partner & Supplier, the next
                    auto-generated fields should have a different colour-tinted section"): the rows a Status opens -- a Rent's landlord, a Partner's or Supplier's
                    Category, Group and Name, an Activity and its category, and the further Status rows the "+" adds -- stand in one band of their own, under the
                    Status, its tint the next one (BandSection "status", EngagementBands). A Status that opens nothing draws no band. */
                { section: "status", parts: [{ shared: <>
                {/* A space's or vehicle's Rent: the supplier of the one group (the place's landlords and lessors), whose card holds the rent or lease and its extras;
                    the link symbol beside the name opens it. */}
                {slot.status === "rent" && rentRow(
                    what, scope, slot.id, slot.id, slot.providerId, slot.offeringIds,
                    (base, providerId) => applySlot(base, { providerId })
                )}

                {/* The order under a Partners & Suppliers Status: its Category, its Group, then the Name -- the link symbol beside it opens that card. */}
                {isPartnered(slot.status) && supplierRows(
                    what, scope, slot.id, slot.id, slot.providerId, slot.offeringIds,
                    (base, providerId) => applySlot(base, { providerId }),
                    groupId
                )}

                {/* The Activity status: the activities of this place that have not ended at the card's Start date, with their category; "Other…" makes a new one.
                    The link symbol beside the name opens the activity. */}
                {slot.status === "activity" && activityRows(
                    what, scope, slot.id, slot.id, slot.startDate, slot.activityId, slot.offeringIds,
                    (base, activityId) => applySlot(base, { activityId })
                )}

                {/* The status rows added with the "+": the status (Partners & Suppliers or Activity), the × that takes the row away, then the same rows as the first. */}
                {extraRows.map((row, position) => {
                    const rowLabel = what + " status " + (position + 2);
                    const rowStatuses = BUSINESS_RESOURCE_STATUSES.filter(status => (BUSINESS_EXTRA_STATUS_IDS as readonly string[]).includes(status.id)
                        && (status.id !== "partners-suppliers" || suppliers || row.status === status.id));
                    const patchRow = (base: BusinessCapabilityValue, patch: Partial<BusinessStatusRow>) => applySlot(base, {
                        extraStatuses: extraRows.map(entry => entry.id === row.id ? { ...entry, ...patch } : entry)
                    });
                    return (
                        <Fragment key={row.id}>
                            <CardBody parts={[{ field: "Status", side: true, by: "business", control: <>
                                <div className="business-capability-performers">
                                    <div className="business-capability-performer">
                                        <OptionPicker
                                            label={rowLabel}
                                            placeholder="Select"
                                            fill="fit"
                                            options={rowStatuses.map(status => status.label)}
                                            disabled={disabled}
                                            value={rowStatuses.find(status => status.id === row.status)?.label ?? ""}
                                            onChange={(next) => onChange(patchRow(capability, { status: rowStatuses.find(status => status.label === next)?.id ?? "" }))}
                                        />
                                        <BusinessRemove
                                            cell
                                            what={rowLabel}
                                            disabled={disabled}
                                            onRemove={() => onSlot({ extraStatuses: extraRows.filter(entry => entry.id !== row.id) })}
                                        />
                                    </div>
                                </div>
                            </> }]} />
                            {row.status === "partners-suppliers" && supplierRows(
                                rowLabel, scope, row.id, slot.id, row.providerId, slot.offeringIds,
                                (base, providerId) => patchRow(base, { providerId }),
                                groupId
                            )}
                            {row.status === "activity" && activityRows(
                                rowLabel, scope, row.id, slot.id, slot.startDate, row.activityId, slot.offeringIds,
                                (base, activityId) => patchRow(base, { activityId })
                            )}
                        </Fragment>
                    );
                })}

                </> }] },
                { section: "costs", parts: [{ shared: <>
                {isCostingStatus(slot.status) && costOptionRows(what, scope, groupId, slot.costOption, (option) => onSlot({ costOption: option, cost: withDefaultRate(costWithOption(slot.cost, scope, groupId, option), scope, groupId, option) }))}

                {isCostingStatus(slot.status) && costFields(
                    what,
                    slot.cost,
                    (next) => onSlot({ cost: next }),
                    slot.quantity,
                    quantityField,
                    undefined,
                    purchase,
                    { scope, groupId, costOption: slot.costOption, hoursAMonth: slot.hoursAvailable, payFrom: slot.startDate, ...cardContract(slot) }
                )}

                {isCostingStatus(slot.status) && slot.cost.frequency === "per-project" && paymentPlanFields(what, slot.startDate, slot.endDate, slot.paymentPlan, (next, dates) => onSlot({ paymentPlan: next, ...dates }), planTotalOf(slot.cost.price, slot.quantity))}
                </> }] },

        ] as CardPart[];

    }
    /* ---------- 2. Deposit ---------- */

    /**
     * An optional Deposit on a bought Premises card, as it was on the Workspace form: its tick, then the amount box, the card's currency in its label, "Deposit (£)"
     * (taken from the Price). One-time; an asset, never a cost (the Financial Foundation gathers it as an Establishment Deposit line). The landlord's own
     * extras come with the extras of the cards.
     */
    function depositField(slot: BusinessResourceSlotValue, onSlot: (patch: Partial<BusinessResourceSlotValue>) => void) {
        return (
            <OptionalField
                label={labelWithCurrency("Deposit", organisationCurrency)}
                filled={slot.deposit.trim() !== ""}
                onClear={() => onSlot({ deposit: "" })}
                disabled={disabled}
            >
                <div className="business-capability-deposit-row">
                    <NumberCell
                        limits={NUMBER_LIMITS.money}
                        
                        aria-label={nameWithCurrency("Workspace deposit", organisationCurrency)}
                        disabled={disabled}
                        value={slot.deposit}
                        onChange={(event) => onSlot({
                            deposit: limitedNumberText(event.target.value, slot.deposit, NUMBER_LIMITS.money)
                        })}
                    />
                </div>
            </OptionalField>
        );
    }
    /** A warranty (information only, it locks nothing): its tick, and when it ticked, the day it lasts until in a Calendar beside it, drawn like the End date (a side field: the tick and label in the label column, the date in the cell column). Optional. */
    function warrantyField(what: string, on: boolean, until: string, onNext: (patch: Partial<BusinessResourceSlotValue>) => void, from = "") {
        return (
            <CardBody parts={[{ field: "Warranty", side: true, tick: { on, onChange: (next) => onNext(next ? { warranty: true } : { warranty: false, warrantyUntil: "" }), disabled, ariaLabel: what + " warranty" }, by: "business", control: <>
                {on && (
                    <DateCellInput
                        ariaLabel={what + " warranty until"}
                        min={from || undefined}
                        disabled={disabled}
                        value={until}
                        onChange={(next) => onNext({ warrantyUntil: next })}
                    />
                )}
            </> }]} />
        );
    }
    function amortisationField(what: string, value: string, onNext: (next: string) => void) {
        return (
            <CardBody parts={[{ field: "Amortisation period", side: true, by: "business", control: <>
                <NumberCell
                    limits={NUMBER_LIMITS.years}
                    className="business-capability-years"
                    aria-label={what + " amortisation period in years"}
                    placeholder="Years"
                    disabled={disabled}
                    value={value}
                    onChange={(event) => onNext(event.target.value.replace(/\D/g, "").slice(0, 3))}
                />
            </> }]} />
        );
    }
    /* ---------- 2. Extras ---------- */

    /**
     * THE EXTRAS of a card, one row each, all optional: the tick, then the figure and, as plain text beside it, how often or of what it is counted. The figure's
     * unit is in its label, as every figure's: money "Service charge (£)", a percent "Customs duty (%)", a quantity in the price's own unit "Minimum order (kg)"
     * (layout rules, "A figure's unit in its label"; owner, 2027-01-01). Unticking clears the figure. Only a figure typed is kept.
     */
    function extrasFields(
        what: string,
        keys: readonly BusinessExtraKey[],
        extras: BusinessExtrasValue,
        currency: string,
        onNext: (next: BusinessExtrasValue) => void,
        /** The unit of the card's Per unit price ("kg", "piece"): a quantity (a Minimum order) is counted in it; "" or "unit" is units. */
        priceUnit = ""
    ) {
        const counted: Record<string, string> = {
            "monthly": "a month", "annually": "a year", "one-time": "", "per-unit": "each", "per-project": "a shipment",
            "percent-revenue": "of revenue", "percent-cost": "of cost"
        };
        return keys.map(key => {
            const definition = BUSINESS_EXTRAS[key];
            // (An extra by its country's name: the property tax is Business rates in GB, Council rates in AU and NZ (change 3, extraLabelOf).)
            const named = extraLabelOf(key, asLegalEntityValue(legalEntity).organisation.country);
            const value = extras[key] ?? "";
            const suffix = definition.kind === "money"
                ? (key === "handling-pallet" ? "a pallet" : key === "delivery-charge" ? "an order" : counted[definition.frequency])
                : definition.kind === "percent" ? counted[definition.frequency] : "";
            return (
                // (A FIELD ON ONE ROW, ITS CELL AT ITS STEP: the tick and its words, the cell, the unit; layout rules section 8; owner, 2026-11-19 13:34 UTC+2.)
                <OptionalField
                    key={key}
                    label={definition.kind === "money" ? labelWithCurrency(named, currency)
                        : definition.kind === "percent" ? named + " (%)"
                        : named + " (" + quantityUnitWord(priceUnit) + ")"}
                    inline
                    filled={value !== ""}
                    onClear={() => onNext(Object.fromEntries(Object.entries(extras).filter(([name]) => name !== key)) as BusinessExtrasValue)}
                    disabled={disabled}
                >
                    <div className="business-capability-deposit-row">
                        <NumberCell
                            limits={(definition.kind === "percent" ? NUMBER_LIMITS.percent : NUMBER_LIMITS.moneyExtra)}
                            inputMode={definition.kind === "quantity" ? "numeric" : "decimal"}
                            aria-label={definition.kind === "money" ? nameWithCurrency(what + " " + named.toLowerCase(), currency) : what + " " + named.toLowerCase()}
                            disabled={disabled}
                            value={value}
                            onChange={(event) => {
                                const next = definition.kind === "quantity"
                                    ? event.target.value.replace(/\D/g, "").slice(0, 7)
                                    : limitedNumberText(event.target.value, value, definition.kind === "percent" ? NUMBER_LIMITS.percent : NUMBER_LIMITS.moneyExtra);
                                onNext({ ...extras, [key]: next });
                            }}
                        />
                        <span className="business-capability-deposit-currency">{suffix}</span>
                    </div>
                </OptionalField>
            );
        });
    }
    /* ---------- Page 1's Offerings, referenced ---------- */

    /**
     * Every Offering the organisation sells, across every Segment.
     *
     * Flat rather than grouped by Segment: this page is about what
     * an Offering COSTS to make, which has nothing to do with who
     * it is sold to. An Offering sold to two Segments is one
     * Offering with one set of resources.
     */
    const offerings = businessFoundationSegments(foundation)
        .flatMap(segment => segment.offerings);
    const offeringChoices = uniqueChoices(offerings, "Unnamed offering");
    /**
     * The Offerings something on Offering's Capability serves: one or
     * several, ticked. The same yarn can go into two collections, and
     * one tutor can teach two courses.
     */
    /** The Offerings something on Offering's Capability serves, and how its cost is shared: the shared field every card that carries it draws (OfferingsField). */
    function offeringsField(
        current: string[],
        onNext: (next: { offeringIds: string[]; offeringShares: Record<string, string> }) => void,
        name: string,
        empty: ReactNode,
        shares: Record<string, string>,
        locked = false,
        kept: readonly string[] = [],
        whole = false
    ) {
        // (OFFERINGS, A SECTION WITH ITS TITLE (owner, 2026-11-19 00:16 and 01:08 UTC+2, the Profile's DESCRIPTION band; again 16:52, 3.4: "I said to make the Offerings a
        // section Title"): the section stands straight in the card's body, where the bands read it; inside the field it was never seen, so no title band showed.)
        return { section: "offerings", title: "Offerings", parts: [{ shared: <OfferingsField current={current} onNext={onNext} name={name} empty={empty} shares={shares} choices={offeringChoices} shareWeights={shareWeights} disabled={disabled} locked={locked} kept={kept} whole={whole} /> }] } as CardPart;
    }
    /** A dividing line across the card: above its Completed row and above the links at its foot. */
    function cardRule() {
        return <CardBody parts={[{ line: true }]} />;
    }
    /**
     * THE ONE LINE THAT LEADS TO A RELATED CARD, the same on every card (a resource's to its provider, a provider's to the resources and activities that use
     * it, an activity's to the partners who perform it): "Open Provider “Name”", the name a real link, one line cut by an ellipsis, the whole text its tooltip;
     * a click opens that card with this one (openPair: this card above, that one below).
     */
    function cardLink(key: string, noun: string, name: string, onOpen: () => void, title?: string, onRemove?: () => void) {
        return <CardLinkLine key={key} noun={noun} name={name} onOpen={onOpen} title={title} onRemove={onRemove} />;
    }
    /** The "Open ..." lines of a card, last in it: one is the line itself; several are a folded section named Links (collapsed, its count beside it). */
    function linksSection(id: string, links: readonly { key: string; noun: string; name: string; onOpen: () => void; onRemove?: () => void }[], add?: ReactNode) {
        if (links.length === 0 && !add) {
            return null;
        }
        if (links.length <= 1) {
            return { section: "links", parts: [{ shared: <>{cardRule()}{links[0] && cardLink(links[0].key, links[0].noun, links[0].name, links[0].onOpen, undefined, links[0].onRemove)}{add}</> }] } as CardPart;
        }
        const open = linksOpen.has(id);
        // (THE LINKS ARE A BAND OF THEIR OWN COLOUR on a card in bands (owner, 2026-11-18 23:56 UTC+2: "Links should be have a different coloured band"): BandSection
        // "links", drawn in the links' blue; on a card kept as it is, its line and the lines as before.)
        return { section: "links", parts: [{ shared: <>
            {cardRule()}
            {/* The same row as a founder's Responsibilities: the fold arrow, the label, how many (the shared FoldList). */}
            <FoldList label="Links" name="Links of this card" count={links.length} open={open} onToggle={() => setLinksOpen(current => toggledIn(current, id))}>
                {links.map(link => cardLink(link.key, link.noun, link.name, link.onOpen, undefined, link.onRemove))}
            </FoldList>
            {add}
            </> }] } as CardPart;
    }
    /** The cards a resource's card links to, apart from its supplier and its activity (those have their symbol beside their picker): the resource a generated Insurances card insures, and the activities that list it. */
    function resourceLinks(slot: BusinessResourceSlotValue): { key: string; noun: string; name: string; onOpen: () => void }[] {
        const insured = slot.insuresId !== ""
            ? [...Object.values(capability.resources).flat().flatMap(entry => entry.slots), ...capability.offering.resources].find(entry => entry.id === slot.insuresId)
            : undefined;
        return [
            ...(insured ? [{ key: slot.id + ":insures", noun: "Resource", name: insured.name.trim() || "Unnamed Resource", onOpen: () => openPair(slot.id, insured.id) }] : []),
            ...[...capability.activities.flatMap(category => category.activities), ...capability.offering.activities]
                // (Used as a Resource, or on its Team -- a Staff card: owner, 2026-11-16 20:22.)
                .filter(activity => activity.resources.some(entry => entry.id === slot.id) || activity.performerIds.includes(slot.id))
                .map(activity => ({ key: activity.id, noun: "Activity", name: activity.name.trim() || "Unnamed Activity", onOpen: () => openPair(activity.id, slot.id) }))
        ];
    }
    /* ---------- 1. Resources ---------- */
    /** One recorded resource, wherever it is filed. */
    /**
     * HOW THE MACHINE WORKS (owner's go 2026-12-22 03:29 UTC+2, "Production activity cards: improvement plan" rules 1 to 5): on a Production Machinery or
     * Devices & Tools card of an Offering, each field its own line between dividing lines, what explains it in its "i":
     * - "Needs electricity, gas or fuel to work": ticked, rows that select a Process Utility or make a new one, with what an hour of running uses;
     * - "Who works it?": four answers, the ones not chosen faint, the chosen one opening its cell beside it (a crew's number, "Up to", "Mixed runs?");
     * - "Production rate": ticked, a row for each Offering the card is linked to; clear for a helper that makes nothing itself (a kiln vent);
     * - "Floor space (m²)".
     */
    function machineParts(
        slot: BusinessResourceSlotValue,
        number: number,
        applySlot: (base: BusinessCapabilityValue, patch: Partial<BusinessResourceSlotValue>) => BusinessCapabilityValue
    ): CardPart[] {
        const what = "Resource " + number;
        const machine = slot.machine ?? emptyMachine();
        const setMachine = (patch: Partial<BusinessMachineValue>) => onChange(applySlot(capability, { machine: { ...machine, ...patch } }));
        const utilities = capability.offering.resources.filter(other => other.group === "process-utilities");
        const nameOf = (other: BusinessResourceSlotValue) => other.name.trim() || "Unnamed Resource";
        const NEW_UTILITY = "+ New Process Utility";
        const rows = machine.uses.length > 0 ? machine.uses : [{ id: "", amount: "" }];
        const setRows = (next: BusinessMachineValue["uses"]) => setMachine({ uses: next, powered: true });
        // (A new Process Utility: a blank card linked to the machine's Offerings, put in the row at once -- one write, the card and the row together.)
        const newUtility = (position: number) => {
            const fresh = { ...createBusinessResourceSlot(), category: "utilities", group: "process-utilities", offeringIds: [...slot.offeringIds], offeringShares: equalOfferingShares([...slot.offeringIds]) };
            const uses = rows.map((row, at) => at === position ? { ...row, id: fresh.id } : row);
            onChange(applySlot({ ...capability, offering: { ...capability.offering, resources: [...capability.offering.resources, fresh] } }, { machine: { ...machine, uses, powered: true } }));
        };
        const offerings = offeringChoices.filter(choice => slot.offeringIds.includes(choice.id));
        const cell = (label: string, value: string, onNext: (next: string) => void, limits = NUMBER_LIMITS.rowCount, placeholder = "1") => (
            <NumberCell limits={limits} className="business-capability-people" aria-label={what + " " + label} placeholder={placeholder} disabled={disabled} value={value}
                onChange={(event) => onNext(limitedNumberText(event.target.value, value, limits))} />
        );
        const works = MACHINE_WORKS.map(entry => ({
            id: entry.id,
            label: entry.label,
            beside: entry.id === "crew" ? (machine.works === "crew" ? cell("people in the crew", machine.crew, next => setMachine({ crew: next })) : undefined)
                : entry.id === "shared" ? <>
                    <InfoNote label={entry.label} points={["Several people work at it at the same time, each making their own pieces: glassblowers at the benches of one furnace."]} />
                    {machine.works === "shared" && <><span>Up to</span>{cell("most people at once", machine.upTo, next => setMachine({ upTo: next }))}</>}
                </>
                : entry.id === "self" && machine.works === "self" && offerings.length > 1 ? <>
                    <span>Mixed runs?</span>
                    <InfoNote label="Mixed runs" points={["Yes when one run can hold several Offerings, as a kiln firing mugs and plates together: they share its hours.", "No when it takes one Offering a run."]} />
                    <RadioChoice label={what + " mixed runs"} group={"mixed-" + slot.id} disabled={disabled} value={machine.mixed}
                        onChange={(next) => setMachine({ mixed: next })} options={[{ id: "yes" as const, label: "Yes" }, { id: "no" as const, label: "No" }]} />
                </>
                : undefined
        }));
        return [
            { shared: (
                <OptionalField label="Needs electricity, gas or fuel to work" info={MACHINE_POWER_HELP} filled={machine.powered}
                    onClear={() => setMachine({ powered: false, uses: [] })} disabled={disabled}>
                    <CardBody parts={[{ field: "", inline: true, className: "business-capability-performer-field", by: "business", control: (
                        <div className="business-capability-performers business-capability-resource-rows">
                            {rows.map((row, position) => {
                                const chosen = utilities.find(other => other.id === row.id);
                                const offered = utilities.filter(other => other.id === row.id || !rows.some(taken => taken.id === other.id));
                                return (
                                    <div className="business-capability-performer business-capability-resource-row" key={position}>
                                        <OptionPicker label={what + " utility " + (position + 1)} keepChoice placeholder="Select" fill="fit"
                                            options={[...offered.map(nameOf), NEW_UTILITY]} disabled={disabled} value={chosen ? nameOf(chosen) : ""}
                                            onChange={(next) => next === NEW_UTILITY
                                                ? newUtility(position)
                                                : setRows(rows.map((entry, at) => at === position ? { ...entry, id: offered.find(other => nameOf(other) === next)?.id ?? "" } : entry))} />
                                        <NumberCell limits={NUMBER_LIMITS.measured} className="business-capability-people" aria-label={what + " " + (chosen ? nameOf(chosen) : "utility") + " an hour"}
                                            placeholder="0" disabled={disabled} value={row.amount}
                                            onChange={(event) => setRows(rows.map((entry, at) => at === position ? { ...entry, amount: limitedNumberText(event.target.value, entry.amount, NUMBER_LIMITS.measured) } : entry))} />
                                        <span className="business-capability-row-unit">{chosen?.cost.unit ?? ""}</span>
                                        {position > 0
                                            ? <BusinessRemove cell what={what + " utility " + (position + 1)} disabled={disabled} onRemove={() => setRows(rows.filter((_, at) => at !== position))} />
                                            : <AddButton shape="box" small aria-label={"Add a utility to " + what} title="Add utility" disabled={disabled || rows.some(entry => entry.id === "")}
                                                onClick={() => setRows([...rows, { id: "", amount: "" }])} />}
                                    </div>
                                );
                            })}
                        </div>
                    ) }]} />
                </OptionalField>
            ) },
            { shared: (
                <CardBody parts={[{ field: "Who works it?", info: MACHINE_WORKS_HELP, by: "business", control: (
                    <RadioChoice label={what + " who works it"} group={"works-" + slot.id} className="legal-entity-radio-stack" dim disabled={disabled}
                        value={machine.works} onChange={(next) => setMachine({ works: next })} options={works} />
                ) }]} />
            ) },
            { shared: (
                <OptionalField label="Production rate" info={MACHINE_RATE_HELP} filled={machine.rated}
                    onClear={() => setMachine({ rated: false, rates: {} })} disabled={disabled}>
                    {offerings.length === 0
                        ? <BusinessEmpty>Link an Offering below first.</BusinessEmpty>
                        : <CardBody parts={offerings.map(offering => {
                            const rate = machine.rates[offering.id] ?? { units: "", time: "", per: "hrs" as const };
                            const setRate = (patch: Partial<typeof rate>) => setMachine({ rated: true, rates: { ...machine.rates, [offering.id]: { ...rate, ...patch } } });
                            return { field: offering.label, by: "business" as const, control: (
                                <span className="business-capability-rate">
                                    {cell(offering.label + " units a run", rate.units, next => setRate({ units: next }), NUMBER_LIMITS.atOnce)}
                                    <span>in</span>
                                    {cell(offering.label + " time a run", rate.time, next => setRate({ time: next }), NUMBER_LIMITS.measured)}
                                    <OptionPicker label={what + " " + offering.label + " time"} keepChoice tight options={RATE_TIMES.map(time => time.label)} disabled={disabled}
                                        value={RATE_TIMES.find(time => time.id === rate.per)?.label ?? "Hrs"}
                                        onChange={(next) => setRate({ per: RATE_TIMES.find(time => time.label === next)?.id ?? "hrs" })} />
                                </span>
                            ) };
                        })} />}
                </OptionalField>
            ) },
            // (What its Production cards book of it: "Booked 104 of 1,460 Hrs a month."; task 8.)
            ...(() => {
                const booked = unitHasHours(slot) ? bookedHours(capability, slot.id) : null;
                return booked ? [{ shared: <p className="business-capability-total">{"Booked " + countWords(booked.booked) + " of " + countWords(booked.of) + " Hrs a month."}</p> }] : [];
            })(),
            { shared: (
                <CardBody parts={[{ field: "Floor space (m²)", side: true, info: MACHINE_FLOOR_HELP, by: "business", control: (
                    <NumberCell limits={NUMBER_LIMITS.measured} aria-label={what + " floor space"} placeholder="0" disabled={disabled} value={machine.floor}
                        onChange={(event) => setMachine({ floor: limitedNumberText(event.target.value, machine.floor, NUMBER_LIMITS.measured) })} />
                ) }]} />
            ) }
        ];
    }

    /** A Staff card's contract from its End date and the 13 weeks the Taskbook plans from its start (Questions 19 s4.28); null for other cards. */
    function cardContract(slot: BusinessResourceSlotValue): { contract: ContractKind | null; termMonths: number | null } {
        if (!(BUSINESS_PEOPLE_GROUP_IDS as readonly string[]).includes(slot.group)) {
            return { contract: null, termMonths: null };
        }
        const organisation = asLegalEntityValue(legalEntity).organisation;
        const from = /^\d{4}-\d{2}-\d{2}$/.test(slot.startDate) ? slot.startDate : todayIsoDate();
        const to = new Date(Date.parse(from + "T00:00:00Z") + 13 * 7 * 86400000 - 86400000).toISOString().slice(0, 10);
        // (Read once a page value: the plan is walked once a card, however often the card draws.)
        const known = CONTRACTS.get(capability) ?? new Map<string, { contract: ContractKind | null; termMonths: number | null }>();
        CONTRACTS.set(capability, known);
        const key = slot.id + "|" + slot.endDate + "|" + from + "|" + organisation.country + "|" + organisation.subdivision;
        if (!known.has(key)) {
            const place = holidayPlaceOfOrganisation(organisation);
            const holidays = new Set(place ? publicHolidaysBetween(place.lists, from, to).map(holiday => holiday.date) : []);
            known.set(key, staffContractOf(capability, slot.id, organisation.country, holidays, todayIsoDate(), organisation.subdivision));
        }
        return known.get(key) ?? { contract: null, termMonths: null };
    }

    function resourceCard(
        scope: Scope,
        slot: BusinessResourceSlotValue,
        number: number,
        /** See statusFields: patches this slot inside a given value. */
        applySlot: (
            base: BusinessCapabilityValue,
            patch: Partial<BusinessResourceSlotValue>
        ) => BusinessCapabilityValue,
        onRemove: () => void
    ) {

        const onSlot = (patch: Partial<BusinessResourceSlotValue>) =>
            onChange(applySlot(capability, patch));

        // The group the card is filed in: an Infrastructure card's subsection, an Offering card's own.
        const groupId = scope === "offering"
            ? slot.group
            : Object.values(capability.resources).flat().find(subsection => subsection.slots.some(entry => entry.id === slot.id))?.id ?? "";

        return (
            <BusinessCard
                key={slot.id}
                anchor={slot.id}
                className="business-capability-slot"
                kind="Resource"
                number={number}
                name={slot.name}
                onName={(next) => onSlot({ name: next })}
                open
                disabled={disabled}
                actions={(
                    <BusinessRemove
                        what={"Resource " + number}
                        disabled={disabled}
                        onRemove={onRemove}
                    />
                )}
            >

                {/* (EVERY RESOURCE CARD IN BANDS, the Workspace's too (owner, 2026-11-22 18:58 UTC+2, his screenshots of three Workspace cards: "The floating cards for
                    Workspace"): one layout for every Workspace card -- its dates, its type, its Status, its Offerings under their title, its Notes --, as every other
                    resource card has; until then a Workspace card was kept unbanded, "never change its interface again".) */}
                <CardBody parts={[{ bands: [

                { section: "dates", parts: [{ shared: cardDates("Resource " + number, slot.startDate, slot.endDate, onSlot, false, latestPaymentOf(slot.cost.frequency, slot.paymentPlan), slot.cost.frequency === "per-project" && slot.paymentPlan.on) }] },

                // Its category and group (Infrastructure's resources): the group it is filed in and its subsection.
                { section: "type", parts: [
                    scope === "infrastructure" && { shared: resourceCategoryCells(slot) },
                    scope === "offering" && { shared: offeringCategoryCells(slot, onSlot) }
                ] },

                // Status first; the Quantity only at Costs, where it is what the cost is counted by (see statusFields). A Quantity kept from another status is kept, hidden.
                ...statusFields(
                    "Resource " + number, scope, slot,
                    resourceStatusIds(groupId),
                    applySlot,
                    // (A space is bought as one thing: it has no Qty.)
                    isSpaceOnlyGroup(groupId) ? undefined : {
                        /* How many, as a number: empty is one. What a
                           count cannot say ("3 tables, 6 shelving
                           units") belongs in the Description. 0 is kept
                           as typed, so the box does not change under
                           the caret, but counts as 1 and says so. */
                        field: (
                            <CardBody parts={[{ field: "Qty", by: "business", control: <>
                                <NumberCell
                                    limits={businessUnitIsMeasured(slot.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.quantity}
                                    
                                    aria-label={"Resource " + number + " quantity"}
                                    placeholder="1"
                                    disabled={disabled}
                                    value={slot.quantity}
                                    onChange={(event) => onSlot({
                                        quantity: limitedNumberText(businessQuantityText(event.target.value, slot.cost.unit), slot.quantity, businessUnitIsMeasured(slot.cost.unit) ? NUMBER_LIMITS.measured : NUMBER_LIMITS.quantity)
                                    })}
                                />
                            </> }]} />
                        ),
                        note: parseDecimal(slot.quantity) === 0 ? (
                            <p className="business-capability-total">
                                A quantity must be more than 0. It is counted as 1.
                            </p>
                        ) : null
                    },
                    isPurchaseGroup(groupId),
                    groupId
                ),

                // Technical Support services that install this asset are part of its value (rule C2).
                { section: "costs", parts: [{ shared: (() => {
                    const services = servicesOfAsset(capability, slot.id)
                        .filter(partner => parseAmount(partner.cost.price) !== null);
                    const own = parseAmount(slot.cost.price);
                    if (services.length === 0 || own === null) {
                        return null;
                    }
                    const value = own * (resourceUnitCount(slot.quantity, slot.cost.frequency, true) ?? 1)
                        + services.reduce((sum, partner) => sum + (parseAmount(partner.cost.price) ?? 0), 0);
                    return (
                        <p className="business-capability-total">
                            {"Value with its services: " + moneyFormatter(organisationCurrency)(Math.round(value * 100) / 100)}
                        </p>
                    );
                })() }] },

                // (How the machine works: an Offering's machine or device only -- the production plan's rules 1 to 5.)
                ...(scope === "offering" && MACHINE_GROUPS.includes(groupId) ? [{ section: "team" as const, parts: machineParts(slot, number, applySlot) }] : []),
                // (A space's floor and whether the machines fit it: a Workspace or a Workshop & Storage card; the plan's task 11.)
                ...(FLOOR_GROUPS.includes(groupId) ? [{ section: "team" as const, parts: [{ shared: (() => {
                    const fit = floorFit(capability);
                    return <>
                        <CardBody parts={[{ field: "Floor area (m²)", side: true, info: SPACE_FLOOR_HELP, by: "business", control: (
                            <NumberCell limits={NUMBER_LIMITS.measured} aria-label={"Resource " + number + " floor area"} placeholder="0" disabled={disabled} value={slot.floorArea ?? ""}
                                onChange={(event) => onSlot({ floorArea: limitedNumberText(event.target.value, slot.floorArea ?? "", NUMBER_LIMITS.measured) })} />
                        ) }]} />
                        {fit && <p className={"business-capability-total" + (fit.machines > fit.area ? " business-capability-alarm" : "")}>{"Machines take " + countWords(fit.machines) + " of " + countWords(fit.area) + " m²."}</p>}
                    </>;
                })() }] }] : []),

                /* THE OPTIONS, ONE SECTION (owner, 2026-11-19 16:52 UTC+2, 3.1 and 3.3: "place the Allowance, Commission, and Bonus in a common section", "Any information
                   that exists between the Price and the Responsibility as optional choices should be in a common section"): every optional choice after the price,
                   one band of its own (section "options", EngagementBands), on every card that has them. */
                { section: "options", parts: [
                    // A Deposit is the landlord's extra now; one an earlier answer left on a Premises card with no supplier stays here, to be moved or cleared.
                    groupId === PREMISES_GROUP_ID && slot.deposit.trim() !== "" && { shared: depositField(slot, onSlot) },
                    // The lower rows of the groups that need them: how long an asset stays useful (an asset bought), a warranty (equipment), a contract's own rate.
                    // (A card's useful life is not asked here: it is the group's, on Global Settings > Useful Life, where each asset's own years are set under its group.)
                    WARRANTY_GROUPS.includes(groupId) && { shared: warrantyField("Resource " + number, slot.warranty, slot.warrantyUntil, (patch) => onSlot(patch), slot.startDate) },
                    isCostingStatus(slot.status) && groupId === "royalties" && billingOf(scope, groupId, slot.costOption) === "lump-sum" && { shared: amortisationField("Resource " + number, slot.amortisationYears, (next) => onSlot({ amortisationYears: next })) },
                    // The extras this card offers: a bought space's tax and charge, a bought vehicle's road tax, a person's Allowance, Commission and Bonus.
                    { shared: extrasFields("Resource " + number, slotExtraKeys(groupId, slot.status), slot.extras, organisationCurrency, (next) => onSlot({ extras: next })) }
                ] },

                /* (A Staff card's Working Hours: their own row and bar in Capacity & Delivery; Questions 19, 14 and s4.13; owner, 2026-11-17. In the Team section,
                   before the Notes: owner, 2026-11-19 16:52, 3.5.) */
                { section: "team", parts: [
                    /* (LF3, A CLOSE RELATIVE (Questions 10, stage 4; owner, 2026-11-19 20:59 UTC+2: only what no earlier answer says): on a paid Staff card of a business that is not
                       a company -- HSE40: the close relatives' exemption from employers' liability insurance "does not apply to family businesses which are incorporated as
                       limited companies"; never on a Partner's or Supplier's card, a contractor not being employed.) */
                    BUSINESS_PEOPLE_GROUP_IDS.includes(groupId as never) && isCostingStatus(slot.status) && (parseAmount(slot.cost.price) ?? 0) > 0 && !COMPANY_FORM.test(asLegalEntityValue(legalEntity).organisation.legalForm) && {
                        field: "Is this person part of your family?", by: "business", info: FAMILY_INFO, side: true,
                        control: (
                            <RadioChoice
                                label={"Resource " + number + " part of your family"}
                                group={"family-" + slot.id}
                                disabled={disabled}
                                value={slot.family ?? ""}
                                onChange={(next) => onSlot({ family: next as "yes" | "no" })}
                                options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }]}
                            />
                        )
                    },
                    /* (WORKING HOURS (the merged time plan, D2 and D3; owner, 2026-12-16 11:00 UTC+2, "Do what is the best"; Questions 19 s4.13): every Staff card,
                       the Delivery Team's and the Admin Team's, says the hours a month the person is paid to work. Their ongoing activities come
                       out of them first; what is left delivers their part of each sale. Stored as `hoursAvailable`, so a saved "Hours a month they can give" reads
                       as Working Hours and no figure moves. A Partner's or Supplier's card keeps "Hours a month they can give": their time is bought by the job.) */
                    // (A WEEK OR A MONTH, AND THE LAW'S WEEK (Questions 19 s4.32): a week where the pay is weekly or the country pays by the week, the kept answer
                    // still the hours a month; a hard limit holds the box, Ireland's 48 and the Northwest Territories' and Nunavut's 60.)
                    BUSINESS_PEOPLE_GROUP_IDS.includes(groupId as never) && (() => {
                        const organisation = asLegalEntityValue(legalEntity).organisation;
                        const weekly = workingHoursWeekly(organisation.country, slot.cost.frequency);
                        const place = employerPlaceOf(organisation).place;
                        const most = workingHoursMost(organisation.country, place, slot.startDate || todayIsoDate(), weekly);
                        return {
                        field: "Working Hours", by: "business", keyLabel: "Working Hours", side: true,
                        info: [
                            "The hours " + (weekly ? "a week" : "a month") + " they are paid to work, as the Offerings' delivery needs them. Their activities come out first. The rest delivers their part of each sale, from their start date.",
                            ...workingWeekInfo(organisation.country, place, slot.startDate || todayIsoDate(), moneyFormatter(organisationCurrency)),
                            ...paidLeaveInfo(organisation.country, place),
                            // (England's apprenticeship rule, so only in Great Britain's "i": Questions 19 s4.27, every "i" by country.)
                            ...(asLegalEntityValue(legalEntity).organisation.country === "GB" ? [
                                "Add an apprentice's off-the-job training as an activity: paid working time, at least 187 hours over an apprenticeship, that delivers no sales.",
                                "Based on: the apprenticeship off-the-job training guidance {ukApprenticeOffTheJob}."
                            ] : [])
                        ],
                        control: (
                            <HoursCell
                                maxHours={most ?? (weekly ? HOURS_LIMITS.week : HOURS_LIMITS.month)}
                                aria-label={"Resource " + number + " working hours " + (weekly ? "a week" : "a month")}
                                disabled={disabled}
                                value={weekly ? weekOfMonth(slot.hoursAvailable) : slot.hoursAvailable}
                                onChange={(next) => onSlot({ hoursAvailable: weekly ? monthOfWeek(next) : next })}
                            />
                        )
                        };
                    })(),
                    // (THE CONTRACT, READ FROM THE TASKBOOK, Questions 19 s4.28: no field; a line under the Working Hours, in the country's words.)
                    BUSINESS_PEOPLE_GROUP_IDS.includes(groupId as never) && (() => {
                        const kind = cardContract(slot).contract;
                        if (!kind) {
                            return false;
                        }
                        const country = asLegalEntityValue(legalEntity).organisation.country;
                        const why = kind === "fixed-term" ? "it has an End date" : kind === "permanent" ? "the Taskbook plans the same hours each week" : "the Taskbook plans different hours from week to week";
                        return { shared: (
                            <p className="business-capability-total">
                                {"Contract: " + contractName(kind, country) + ", as " + why + "." + (contractLoading(kind, country) > 0 ? " Its least pay carries the 25% casual loading." : "")}
                            </p>
                        ) };
                    })(),
                    // (OVERTIME (holidays 9; Questions 19 s4.20): Working Hours past the country's overtime week, each such hour paid at the law's rate; the extra is a
                    // cost line of the card's own a month. No field: a line under the Working Hours where there is overtime.)
                    BUSINESS_PEOPLE_GROUP_IDS.includes(groupId as never) && isCostingStatus(slot.status) && (() => {
                        const over = overtimeOf(slot.cost, slot.hoursAvailable, asLegalEntityValue(legalEntity).organisation.country, slot.startDate || todayIsoDate(), employerPlaceOf(asLegalEntityValue(legalEntity).organisation).place);
                        if (!over || over.extra <= 0) {
                            return false;
                        }
                        const two = (hours: number) => (Math.round(hours * 100) / 100).toLocaleString("en-GB", { minimumFractionDigits: Number.isInteger(Math.round(hours * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });
                        return { shared: (
                            <p className="business-capability-total">
                                {"About " + two(over.weekly) + " hours a week: " + two(over.weekly - over.limit) + " over the " + over.limit + "-hour week, each paid at " + over.times + " times" + (overtimeRuleOf(asLegalEntityValue(legalEntity).organisation.country, employerPlaceOf(asLegalEntityValue(legalEntity).organisation).place, slot.startDate || todayIsoDate())?.ofMinimum ? " the minimum wage" : "") + ", so "
                                    + moneyFormatter(organisationCurrency)(over.extra) + " a month more."}
                            </p>
                        ) };
                    })(),
                    // (A Staff card's Leave and tasks are kept in the Workbook's Taskbook, not on the card: Questions 19 s4.17, owner 2026-12-17.)
                ] },
                { section: "notes", parts: [{ shared: (
                    <CardBody parts={[{ note: "Notes", fieldId: "Description / Relevant Information", ariaLabel: "Resource " + number + " description", placeholder: noteHint(groupId), disabled: disabled, value: slot.description, onChange: (next) => onSlot({ description: next }), bare: true }]} />
                ) }] },

                // The links last, under the Description (the one card order).
                scope === "offering" && offeringsField(
                    slot.offeringIds,
                    // (A Delivery Team card keeps its last Offering ticked: Questions 19 s4.27.)
                    (next) => slot.group === DELIVERY_TEAM_GROUP_ID && next.offeringIds.length === 0 && slot.offeringIds.length > 0 ? undefined : onSlot(next),
                    "Resource " + number + " linked Offerings",
                    <>
                        Define an Offering on Foundation & Engagement first
                        {onOpenFoundation && (
                            <>
                                {": "}
                                <TextLink
                                    type="button"
                                    className="business-engagement-link"
                                    onClick={() => onOpenFoundation()}
                                >
                                    open it
                                </TextLink>
                            </>
                        )}
                        .
                    </>,
                    slot.offeringShares,
                    false,
                    [],
                    !costIsShared(slot.cost.frequency, isPurchaseGroup(slot.group))
                ),

                // THE CARDS THIS ONE LEADS TO OR IS USED BY (the resource it insures, the activities that list it): at the end of the card.
                linksSection(slot.id, [...resourceLinks(slot), ...channelLinks(slot.id)], linkChannelAdd(slot.id, slot.cost.frequency))

                ] }]} />
            </BusinessCard>
        );
    }

    return { cardRule, costFields, extrasFields, linksSection, offeringChoices, offeringsField, paymentPlanFields, planTotalOf, resourceCard };

}
