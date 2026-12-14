import { type ReactNode } from "react";
import CardBody from "../cards/CardBody.tsx";
import CardBoxes, { type CardBox } from "../cards/CardBoxes.tsx";
import { BusinessCard, BusinessRemove } from "../cards/BusinessCardFields.tsx";
import AddButton from "../../controls/AddButton.tsx";
import NumberCell from "../../controls/NumberCell.tsx";
import OptionPicker from "../fields/OptionPicker.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../fields/numberInput.ts";
import DialogSectionBand from "../tiles/DialogSectionBand.tsx";
import { FigureTiles } from "./FinancialParts.tsx";
import { labelWithCurrency } from "../../../framework/engine/financial/Currencies.ts";
import {
    DEPENDANT_KINDS, createSurvivalBudget, dependantRows, everydayLeast, leastName, parseAmount, survivalResult,
    type DependantKind, type Lives, type SurvivalBudgetValue, type SurvivalDebt, type SurvivalRow
} from "../../../framework/engine/financial/FinancialModel.ts";

/*
    THE SURVIVAL BUDGET TILE (Questions 20 s18; owner, 2026-12-14, the preview rounds 09:13 to 13:39 UTC+2, "Anyway, start creating it"): each owner's card, as
    a Resource card's parts in bands. Lives; Dependants, Income and Debts each with a tick beside the label, the rows under it once ticked; Living Costs with its
    fixed rows; Notes; Minimum Pay last, one result. The figures are the engine's (survivalBudget.ts); this file only draws them.
*/

const LIVES_LABELS: Record<Lives, string> = {
    alone: "Alone",
    partner: "With a partner",
    family: "With parents or family",
    shared: "In a shared home"
};

const DEPENDANT_LABELS: Record<DependantKind, string> = {
    child: "Child under 16",
    young: "Young person 16 to 19 in education",
    disabledChild: "Disabled child",
    cared: "Adult I care for, 35 hours a week or more",
    adult: "Other adult who relies on me"
};

/** Living Costs' row for a kind of dependant, named by how many. */
const DEPENDANT_ROW: Record<DependantKind, (count: number) => string> = {
    child: (n) => n === 1 ? "1 child under 16" : n + " children under 16",
    young: (n) => n === 1 ? "1 young person in education" : n + " young people in education",
    disabledChild: (n) => n === 1 ? "1 disabled child" : n + " disabled children",
    cared: (n) => n === 1 ? "1 adult I care for" : n + " adults I care for",
    adult: (n) => n === 1 ? "1 other adult who relies on me" : n + " other adults who rely on me"
};

const INCOME_TYPES: readonly { id: string; label: string }[] = [
    { id: "earnings", label: "Earnings from a job" },
    { id: "benefits", label: "Benefits" },
    { id: "pension", label: "Pension" },
    { id: "maintenance", label: "Child maintenance received" },
    { id: "other", label: "Other income" }
];

/* (The debts as Citizens Advice and Business Debtline list them: priority debts first, then the others.) */
const DEBT_TYPES: readonly { id: string; label: string }[] = [
    { id: "rent", label: "Rent arrears" }, { id: "mortgage", label: "Mortgage or secured loan arrears" }, { id: "council", label: "Council tax arrears" },
    { id: "energy", label: "Gas or electricity bills" }, { id: "phone", label: "Phone or internet bills" }, { id: "tv", label: "TV licence" }, { id: "fines", label: "Court fines" },
    { id: "hp", label: "Hire purchase or conditional sale" }, { id: "tax", label: "Income tax, National Insurance or VAT" }, { id: "maintenance", label: "Child maintenance" },
    { id: "credits", label: "Overpaid tax credits" },
    { id: "card", label: "Credit or store card" }, { id: "catalogue", label: "Catalogue" }, { id: "loan", label: "Personal or payday loan" }, { id: "overdraft", label: "Overdraft" },
    { id: "water", label: "Water bills" }, { id: "benefits", label: "Benefit overpayments" }, { id: "parking", label: "Parking tickets" }, { id: "family", label: "Family or friends" },
    { id: "other", label: "Other" }
];
const DEBT_HEADINGS = { [DEBT_TYPES[0].label]: "Priority debts", [DEBT_TYPES[11].label]: "Other debts" };

/* (A list's rows stand under its label in a floated card too, as a Funding Source's schedule does: the floated card's label column is for single fields.) */
const WIDE = "financial-funding-wide";

const DEPENDANT_TYPES = DEPENDANT_KINDS.map(kind => ({ id: kind, label: DEPENDANT_LABELS[kind] }));

export interface SurvivalOwner { id: string; name: string }

interface SurvivalProps {
    budgets: Readonly<Record<string, SurvivalBudgetValue>>;
    onBudget: (id: string, next: SurvivalBudgetValue) => void;
    /** The date the figures are read on. */
    date: string;
    /** The Organisation's country: its least to live on. */
    country: string;
    currency: string;
    format: (amount: number) => string;
    disabled: boolean;
}

const budgetOf = (budgets: SurvivalProps["budgets"], id: string) => budgets[id] ?? createSurvivalBudget();
const amount = (text: string) => parseAmount(text) ?? 0;
let rowSeq = 0;
const newId = (key: string) => key + "-" + Date.now() + "-" + (rowSeq++);

/** One owner's minimum pay a month (0 where the income covers it). */
export function minimumPayOf(budgets: SurvivalProps["budgets"], id: string, date: string, country: string): number {
    return survivalResult(budgetOf(budgets, id), date, country).minimumPay;
}

/* ONE GRID FOR EVERY LIST, TOTAL AND SUM (owner, 2026-12-14 11:57 UTC+2, "Align the cells"): the type | the amount | the + or x. */
function SumLine({ name, value }: { name: ReactNode; value: string }) {
    return (
        <div className="business-capability-plan-row business-capability-plan-stage survival-row survival-sum">
            <strong className="financial-total">{name}</strong>
            <span className="financial-total survival-sum-amount">{value}</span>
            <span />
        </div>
    );
}

function AmountHead({ text }: { text: string }) {
    return (
        <div className="business-capability-plan-row business-capability-plan-stage survival-row survival-head">
            <span />
            <span className="financial-muted survival-head-text">{text}</span>
            <span />
        </div>
    );
}

/** The card's parts for one owner, in bands. */
function budgetParts(id: string, what: string, props: SurvivalProps) {
    const { budgets, onBudget, date, country, currency, format, disabled } = props;
    const b = budgetOf(budgets, id);
    const set = (patch: Partial<SurvivalBudgetValue>) => onBudget(id, { ...b, ...patch });

    const moneyCell = (aria: string, value: string, onNext: (next: string) => void, onBlur?: () => void) => (
        <NumberCell limits={NUMBER_LIMITS.money} cellStep="code" aria-label={aria} placeholder="0" disabled={disabled} value={value}
            onChange={(event) => onNext(limitedNumberText(event.target.value, value, NUMBER_LIMITS.money))} onBlur={onBlur} />
    );
    const countCell = (aria: string, value: string, onNext: (next: string) => void) => (
        <NumberCell limits={NUMBER_LIMITS.perItem} className="survival-count" aria-label={aria} placeholder="0" disabled={disabled} value={value}
            onChange={(event) => onNext(limitedNumberText(event.target.value, value, NUMBER_LIMITS.perItem))} />
    );

    /* ONE ROW LIST (owner, 2026-12-14 11:15 UTC+2): ticked, the rows stand under the label, the first one ready to fill; each row its dropdown, its cell beside it,
       then + (first row) or x. `once`: a kind may be picked in one row only. `below`: a second line under the dropdown (a debt's three cells). */
    function rowList<Row extends { id: string; type: string }>(key: string, noun: string, rows: Row[], blank: () => Row, save: (next: Row[]) => void,
        types: readonly { id: string; label: string }[], opts: { once?: boolean; headings?: Record<string, string>; cell?: (row: Row, put: (patch: Partial<Row>) => void, label: string) => ReactNode; below?: (row: Row, put: (patch: Partial<Row>) => void, label: string) => ReactNode }) {
        const shown = rows.length > 0 ? rows : [{ ...blank(), id: key + "-first" }];
        const free = opts.once ? types.filter(type => shown.every(row => row.type !== type.id)) : types;
        return shown.map((row, at) => {
            const label = what + " " + noun.toLowerCase() + " " + (at + 1);
            const put = (patch: Partial<Row>) => save(shown.map(r => r.id === row.id ? { ...r, ...patch } : r));
            const own = types.find(type => type.id === row.type);
            const options = (own && opts.once ? [own, ...free] : free).map(type => type.label);
            return (
                <div className={"business-capability-plan-row business-capability-plan-stage survival-row" + (opts.cell ? "" : " survival-row-plain")} key={row.id}>
                    <OptionPicker label={label} placeholder="Select" headings={opts.headings} options={options} disabled={disabled} value={own?.label ?? ""}
                        onChange={(next) => put({ type: types.find(type => type.label === next)?.id ?? "" } as Partial<Row>)} />
                    {opts.cell?.(row, put, label)}
                    {at === 0
                        ? <AddButton shape="box" small aria-label={"Add " + noun.toLowerCase() + " to " + what} title={"Add " + noun.toLowerCase()}
                            disabled={disabled || row.type === "" || (opts.once === true && free.length === 0)} onClick={() => save([...shown, { ...blank(), id: newId(key) }])} />
                        : <BusinessRemove cell what={label} disabled={disabled} onRemove={() => save(shown.filter(r => r.id !== row.id))} />}
                    {opts.below && <span className="survival-below-cells">{opts.below(row, put, label)}</span>}
                </div>
            );
        });
    }

    const labelled = (name: string, cell: ReactNode) => <span className="survival-labelled"><span className="financial-muted survival-head-text">{name}</span>{cell}</span>;
    const totalOf = (rows: { amount?: string; month?: string }[], field: "amount" | "month") => rows.reduce((sum, row) => sum + amount(row[field] ?? ""), 0);
    const whole = (node: ReactNode) => <div className="survival-whole">{node}</div>;

    const blankRow = (): SurvivalRow => ({ id: "", type: "", amount: "" });
    const blankDebt = (): SurvivalDebt => ({ id: "", type: "", owed: "", months: "", month: "" });
    const monthHead = labelWithCurrency("A Month", currency);

    // (Living Costs: fixed rows only (13:35 UTC+2), each shown at its least until raised; a figure typed under its least goes back up to it when the cell is left.)
    const leastRow = (key: string, name: string, typed: string, least: number, onNext: (next: string) => void) => (
        <div className="business-capability-plan-row business-capability-plan-stage survival-row" key={key}>
            <span>{name}</span>
            {moneyCell(what + " " + name.toLowerCase() + " a month", typed !== "" ? typed : least > 0 ? least.toFixed(2) : "", onNext,
                () => { if (least > 0 && amount(typed) < least) { onNext(""); } })}
            <span />
        </div>
    );
    const everyday = everydayLeast(b, date, country);
    const dependants = dependantRows(b, date, country);
    const result = survivalResult(b, date, country);
    const least = leastName(country);

    return [
        { field: "Lives", by: "business" as const, side: true, info: ["Who you live with. With a partner, the household's costs are shared and your half counts. With parents, family or in a shared home, type only your own share."], control:
            <OptionPicker label={what + " lives"} placeholder="Select" options={Object.values(LIVES_LABELS)} disabled={disabled} value={b.lives ? LIVES_LABELS[b.lives] : ""}
                onChange={(next) => set({ lives: (Object.keys(LIVES_LABELS) as Lives[]).find(id => LIVES_LABELS[id] === next) ?? "" })} /> },
        { field: "Dependants", by: "business" as const, className: WIDE, info: ["Children and anyone who relies on you, and how many of each. Living Costs adds a row for each, at least what the government counts for them."],
            tick: { on: b.dependantsOn, onChange: (on: boolean) => set({ dependantsOn: on }), disabled, ariaLabel: what + " dependants" },
            control: b.dependantsOn ? whole(<div className="financial-schedule">
                <AmountHead text="How Many" />
                {rowList("dependants", "Dependant", b.dependants, blankRow, (next) => set({ dependants: next }), DEPENDANT_TYPES, { once: true,
                    cell: (row, put, label) => countCell(label + " how many", row.amount, (next) => put({ amount: next })) })}
            </div>) : null },
        { field: "Income", by: "business" as const, className: WIDE, info: ["Your own money coming in a month after tax: from other work, benefits, pensions or maintenance. A partner's earnings are not counted: with a partner, your half of the living costs is."],
            tick: { on: b.incomeOn, onChange: (on: boolean) => set({ incomeOn: on }), disabled, ariaLabel: what + " income" },
            control: b.incomeOn ? whole(<div className="financial-schedule">
                <AmountHead text={monthHead} />
                {rowList("income", "Income", b.income, blankRow, (next) => set({ income: next }), INCOME_TYPES, {
                    cell: (row, put, label) => moneyCell(label + " a month", row.amount, (next) => put({ amount: next })) })}
                {b.income.length > 2 && <SumLine name="Total a month" value={format(totalOf(b.income, "amount"))} />}
            </div>) : null },
        { field: "Living Costs", by: "business" as const, className: WIDE, info: [
            least
                ? "What the household pays a month. Living expenses start at the least the government counts to live on (" + least + "): "
                    + (b.lives === "partner" ? format(everyday) + " a month for a couple" : b.lives === "alone" ? format(everyday) + " a month for one person" : "none with family or in a shared home")
                    + ". Each child adds a row at least the government's amount for them. Raise any to what you spend; none goes lower."
                : "What the household pays a month. Type what you spend: there is no one national figure for the least to live on here.",
            "Rent or mortgage takes in the home's bills that come with it, such as local taxes and insurance."
        ], control: whole(<div className="financial-schedule">
            <AmountHead text={monthHead} />
            {leastRow("rent", "Rent or mortgage", b.rent, 0, (next) => set({ rent: next }))}
            {leastRow("everyday", "Living expenses", b.everyday, everyday, (next) => set({ everyday: next }))}
            {dependants.map(row => leastRow("dep-" + row.kind, DEPENDANT_ROW[row.kind](row.count), b.dependantCosts[row.kind] ?? "", row.least,
                (next) => set({ dependantCosts: { ...b.dependantCosts, [row.kind]: next } })))}
            <SumLine name="Total a month" value={format(result.living)} />
        </div>) },
        { field: "Debts", by: "business" as const, className: WIDE, info: ["Each debt: what is still owed today, the months of payments left, and the repayment a month. The interest is inside the repayment. Priority debts come first."],
            tick: { on: b.debtsOn, onChange: (on: boolean) => set({ debtsOn: on }), disabled, ariaLabel: what + " debts" },
            control: b.debtsOn ? whole(<div className="financial-schedule">
                {rowList("debts", "Debt", b.debts, blankDebt, (next) => set({ debts: next }), DEBT_TYPES, { headings: DEBT_HEADINGS,
                    below: (row, put, label) => <>
                        {labelled(labelWithCurrency("Remaining", currency), moneyCell(label + " remaining", row.owed, (next) => put({ owed: next })))}
                        {labelled("Months", countCell(label + " months left", row.months, (next) => put({ months: next })))}
                        {labelled(labelWithCurrency("Monthly", currency), moneyCell(label + " a month", row.month, (next) => put({ month: next })))}
                    </> })}
                {b.debts.length > 2 && <SumLine name="Total a month" value={format(totalOf(b.debts, "month"))} />}
            </div>) : null },
        { band: [{ note: "Notes", fieldId: "Notes", ariaLabel: what + " notes", disabled, value: b.notes, onChange: (next: string) => set({ notes: next }), bare: true }], key: "notes", note: true },
        /* MINIMUM PAY, the card's result, last (owner, 2026-12-14 13:38 UTC+2, "Keep only the result line"): one result in bold, and where the income covers it, what is
           left over as a plain sentence (Interface 9 s5 item 8, a sum reads in words). */
        { field: "Minimum Pay", by: "business" as const, className: WIDE, info: ["What you need from the business a month to live on: the living costs (with a partner, your half), and the debt repayments, less your income. Never below £0."], control:
            whole(<>
                <SumLine name="Minimum pay a month" value={format(result.minimumPay)} />
                {result.spare > 0 && <p className="survival-spare">{"The income covers it, with " + format(result.spare) + " to spare."}</p>}
            </>) }
    ];
}

/** One owner's card, floated from the tile when there are several owners. */
export function SurvivalCard({ owner, number, ...props }: SurvivalProps & { owner: SurvivalOwner; number: number }) {
    return (
        <div className="column-tile-content financial-page financial-funding-floating">
            <BusinessCard className="financial-funding-card" kind="Owner" anchor={"survival-" + owner.id} number={number} name={owner.name} open disabled={props.disabled}>
                <CardBody parts={[{ bands: budgetParts(owner.id, owner.name, props) }]} />
            </BusinessCard>
        </div>
    );
}

/** The tile's dialog: one owner's card straight in it (a sole owner, as the Founders card does), or each owner's box; then what the business must pay. */
export function SurvivalSection({ owners, loanRepayments, ...props }: SurvivalProps & { owners: readonly SurvivalOwner[]; loanRepayments: number }) {
    const total = owners.reduce((sum, owner) => sum + minimumPayOf(props.budgets, owner.id, props.date, props.country), 0);
    return (
        <div className="financial-section-body">
            <p className="financial-lead">{"The least each owner needs from the business a month to live on. " + (props.country === "GB"
                ? "A lender asks for it with a loan."
                : "A lender checks that the owners can live while the business repays.")}</p>
            {owners.length > 1 ? (
                <DialogSectionBand title="Owners" tiles info={["One budget for each owner."]}>
                    <CardBoxes label="Owners" what="Owner" autoStart={false} items={owners.map((owner, index): CardBox => ({
                        id: "survival-" + owner.id, number: index + 1, name: owner.name, unnamed: "Owner " + (index + 1), own: true,
                        lines: [props.format(minimumPayOf(props.budgets, owner.id, props.date, props.country)) + " a month"], content: () => null
                    }))} />
                </DialogSectionBand>
            ) : owners.length === 1 && (
                <DialogSectionBand title={owners[0].name} fields>
                    <div className="survival-sole">
                        <CardBody parts={[{ bands: budgetParts(owners[0].id, owners[0].name, props) }]} />
                    </div>
                </DialogSectionBand>
            )}
            <DialogSectionBand title="What the Business Must Pay" fields>
                <FigureTiles tiles={[
                    { label: "Owners' minimum pay", value: props.format(total), detail: "A month", info: ["Each owner's Minimum Pay, added up."] },
                    { label: "Loan repayments", value: props.format(loanRepayments), detail: "A month", info: ["The first repayment a month of the Funding tile's loans."] }
                ]} />
            </DialogSectionBand>
        </div>
    );
}
