import {
    INCOME_TAX_BASES,
    PLAN_YEAR_CHOICES,
    effectiveVatBasis,
    planMonthLabel,
    planYears,
    vatBases,
    type FinancialFoundationValue
} from "../../../framework/engine/financial/FinancialModel.ts";
import NumberCell from "../../controls/NumberCell.tsx";
import FieldLabel, { LabelWords } from "../../controls/FieldLabel.tsx";
import type { LegalEntityValue, StrategyMonthValue } from "../../../framework/engine/answers/AnswerUtils.ts";
import { jurisdictionProfile } from "../../../framework/engine/legal/LegalEntityJurisdictions.ts";

import { settingAnchor } from "../../menu/settingsIndex.ts";
import InfoNote, { type InfoPoint } from "../fields/InfoNote.tsx";
import { watchOut } from "../fields/infoGroups.ts";
import { SOURCES } from "../../../framework/engine/Sources.ts";
import { incomeTaxOfPlace, lawReference } from "../../../framework/engine/legal/LawSources.ts";
import { workPlaceOf } from "../../../framework/engine/legal/PlaceOfWork.ts";
import { NUMBER_LIMITS, limitedNumberText } from "../fields/numberInput.ts";
import OptionPicker from "../fields/OptionPicker.tsx";

/**
 * THE FINANCIAL PLAN'S OWN SETTINGS (they were the box above the Costs on 4. Financial Foundation, and are kept in the same answer): where the plan starts
 * and how long it runs, the day the business opens, whether amounts include the country's consumption tax, and how income tax is treated. Shown on the
 * Global Settings screen in its own rows (settings-field: the label, the control, what it means).
 */
export default function FinancialPlanSettings({
    value,
    legalEntity,
    planStart,
    onChange
}: {
    value: FinancialFoundationValue;
    legalEntity: LegalEntityValue;
    /** The plan's first month, worked out from the Opening Date and the costs (derivedPlanStart): shown, never typed. */
    planStart: StrategyMonthValue;
    onChange: (next: FinancialFoundationValue) => void;
}) {

    const update = (patch: Partial<FinancialFoundationValue>) => onChange({ ...value, ...patch });

    // The country's own consumption tax: VAT, GST, Sales Tax.
    const taxName = jurisdictionProfile(legalEntity.organisation.country).consumptionTax.split(" (")[0];
    const taxBases = vatBases(taxName);
    const years = planYears(value);
    const registered = legalEntity.tax.consumptionTaxStatus === "yes";

    // (The field bands' run, every second row at the field step, as every Global Settings section draws it: GlobalSettings.tsx, "THE FIELD BANDS' RUN".)
    let bandAt = 0;
    const row = (label: string, hint: InfoPoint[], control: React.ReactNode, alarm = "") => (
        <div className="settings-field" data-band={bandAt++ % 2 === 1 ? "on" : undefined} data-anchor={settingAnchor(label)}>
            <FieldLabel className="settings-label">
                <LabelWords text={label}><InfoNote label={label} points={hint} /></LabelWords>
            </FieldLabel>
            <span className="settings-control">{control}</span>
            <span className={"settings-hint" + (alarm ? " settings-alarm" : "")} role={alarm ? "alert" : undefined}>{alarm}</span>
        </div>
    );

    return (
        <>

            {row(
                "Plan Start",
                [
                    "Month 1 of the financial plan. Every timeline on Financials runs from it.",
                    "Worked out: the earlier of the Opening Date's month (set on the Organisation tile) and the month of your earliest cost, a costed card or a legal expense, whichever was recorded first."
                ],
                <span>{planMonthLabel(planStart, 1)}</span>
            )}

            {/* (THE PICKERS AS WIDE AS THEIR WORDS, also alone in their row (owner, 2026-12-09, Settings: "Why are the cells so long?"; Design 2 s4, "the hug
                exception": Plan Length, Amounts and Income Tax hug): `keepWidth`, so the row no longer stretches them.) */}
            {row(
                "Plan Length",
                ["How far ahead the plan looks. Lenders usually ask for the first year month by month and a profit and loss forecast for three years."],
                <OptionPicker
                    hug
                    keepWidth
                    label="Plan length"
                    placeholder="Select"
                    options={PLAN_YEAR_CHOICES.map(count => count + (count === 1 ? " year" : " years"))}
                    value={years + (years === 1 ? " year" : " years")}
                    onChange={(next) => update({ planYears: String(parseInt(next, 10) || "") })}
                />
            )}

            {row(
                "Amounts",
                [
                    ...taxBases.map(entry => entry.label + ": " + entry.explanation),
                    "Use the same basis for every amount on Financials.",
                    "Whether the company is registered is answered once, on the Legal Entity (Tax & business registration).",
                    watchOut("Tax counted as income", "the " + taxName + " charged on a sale is collected for the government and is not revenue."),
                    { title: "Based on", source: SOURCES.ifrs15Revenue }
                ],
                registered
                    ? (
                        <OptionPicker
                            hug
                            keepWidth
                            label={"Amounts include or exclude " + taxName}
                            placeholder="Select"
                            options={taxBases.filter(entry => entry.id !== "not-registered").map(entry => entry.label)}
                            value={taxBases.find(entry => entry.id === effectiveVatBasis(value, legalEntity))?.label ?? ""}
                            onChange={(next) => update({ vatBasis: taxBases.find(entry => entry.label === next)?.id ?? "" })}
                        />
                    )
                    : <span>Not registered: there is no {taxName} to add or reclaim.</span>,
                registered ? "" : "Set under Tax & business registration on the Legal Entity."
            )}

            {row(
                "Income Tax",
                ["Income tax on profit. Pass-through businesses (e.g. most sole traders and single-member LLCs) pay it personally, on the owner's own tax return. For a company, enter the corporate rate; ask your accountant.",
                    ...lawReference("income-tax", legalEntity.organisation.country), ...incomeTaxOfPlace(legalEntity.organisation.country, workPlaceOf(legalEntity.organisation))],
                <OptionPicker
                    hug
                    keepWidth
                    label="Income tax"
                    placeholder="Select"
                    options={INCOME_TAX_BASES.map(entry => entry.label)}
                    value={INCOME_TAX_BASES.find(entry => entry.id === value.incomeTax)?.label ?? ""}
                    onChange={(next) => update({ incomeTax: INCOME_TAX_BASES.find(entry => entry.label === next)?.id ?? "" })}
                />
            )}

            {/* (THE RATE A ROW OF ITS OWN, ITS UNIT IN ITS LABEL, its figure on the page's figure column, as every other figure of the page (owner, 2026-11-30 20:49
                UTC+2, round 15: "check the settings page thoroughly; make sure it is consistent").) */}
            {value.incomeTax === "rate" && row(
                "Tax rate (%)",
                ["The share of the profit paid as income tax each year: for a company, the corporate rate of its country."],
                <NumberCell
                    className="settings-number"
                    limits={NUMBER_LIMITS.percent}
                    aria-label="Tax rate (%)"
                    placeholder="25"
                    value={value.incomeTaxRate}
                    onChange={(event) => update({ incomeTaxRate: limitedNumberText(event.target.value, value.incomeTaxRate, NUMBER_LIMITS.percent) })}
                />
            )}

        </>
    );

}
