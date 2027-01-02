/*
    The financial forecast a lender asks for, drawn from the two
    Financial pages: a profit and loss forecast, a balance sheet and a
    cash-flow statement, month by month over the plan, and added up by
    quarter or plan year.

    The cash figures are the ones cashTimeline and sustainability
    calculate, so the spreadsheet agrees with the pages. The statements
    are laid out as an accountant expects them (IFRS for SMEs, Sections
    4, 5 and 7):
    - the profit and loss analyses its expenses by nature, down to an
      operating profit, then other income and finance costs, to a
      profit before tax; income tax is estimated only where the
      Financial Foundation page gives a rate on profit (see
      incomeTaxRate), and a pass-through business pays none;
    - the balance sheet is classified: current and non-current assets
      and liabilities, the part of a loan due within 12 months current;
    - the cash flow is grouped into operating, investing and financing
      activities (direct method): equipment and deposits are
      investing, capital, loans and the owners' drawings financing.
    The figures follow the usual conventions:
    - equipment (Page 3's Workstation and Equipment groups, or a
      one-time cost marked Equipment) is an asset, spread over
      DEPRECIATION_MONTHS rather than counted as a cost when paid; a
      deposit is an asset that is never a cost;
    - an annual or quarterly cost is a cost a month at a time; what is
      paid ahead is a prepaid cost;
    - revenue counts when earned; what is earned and not yet paid is
      money owed by customers;
    - a grant is income, whenever it arrives; loans are owed until
      repaid; capital put in is the owners' equity;
    - one-time costs paid before the plan are spent already: a loss
      before the plan starts;
    - where the owners take drawings rather than a salary (a sole
      trader, a partnership, an LLC), founders' pay is drawings, not a
      cost: never a line of the profit and loss, but set against its
      profit in a reconciliation below it (Profit Kept in the
      Business), which is Sustainability's result;
    - income tax at a rate is a flat rate on each plan year's profit
      before tax (none on a loss, no loss carried forward), accrued on
      the year-to-date profit and paid in the first month of the next plan
      year; the Financial pages' own results stay before tax;
    - VAT or sales tax is not calculated, and every cost is paid when
      due, except an Offering Producers & Wholesalers or Contractors &
      Advisers card's "Paid" terms (S1, 2026-12-28): N days after
      delivery moves its cash later (Payments due to suppliers), On
      order pays its Weeks to deliver ahead (Prepaid expenses). The stock
      line's orders are paid when delivered, or on their supplier's terms
      from then, and a supplier's Delivery charge (S2, 2026-12-29) is a cost
      of sales when its orders are delivered.

    The balance sheet balances by construction: every flow above lands
    on exactly one line of it.
*/

import type { LegalEntityValue } from "../answers/AnswerUtils.ts";
import type { CalculatedResult } from "./CalculatedLines.ts";
import { employerPlaceOf } from "./EmployerCosts.ts";
import { ownContributions } from "./ownContributions.ts";
import { lossPool, lossReliefCap } from "./taxLosses.ts";
import {
    monthlyEquivalent,
    scheduledAmount,
    spentBeforePlan,
    type CostLine,
    type FinancialFoundationValue,
    type FinancialSustainabilityValue,
    MODEL_MONTHS,
    allFunding,
    costSchedule,
    isPerUnitFrequency,
    isProjectPayment,
    projectExpenseSchedule,
    fundingFee,
    fundingStanding,
    incomeTaxRate,
    fundingType,
    isNonCash,
    loanSchedule,
    planLength,
    planMonthLabel,
    statusStanding,
    streamRevenue,
    streamVolumes,
    sustainability
} from "./FinancialModel.ts";

export type ForecastPeriod = "monthly" | "quarterly" | "annual";

/** "flow" adds up over a period; "opening"/"closing" take its first/last month. */
type RowKind = "flow" | "opening" | "closing";

interface ForecastRow {
    label: string;
    kind: RowKind;
    /** A subtotal or total, set apart in a table. */
    total?: boolean;
    /** A label over the rows below it ("Current assets"), with no figures. */
    heading?: boolean;
    /** Words in place of figures ("Not chosen yet"), in every column. */
    text?: string;
    values: number[];
    /** The balance sheet's figure at the plan's start, before its first month. */
    opening?: number;
}

export interface ForecastTable {
    title: string;
    /** A line under the title, saying what the table is. */
    note?: string;
    rows: ForecastRow[];
    /** Whether the table has an Opening column (the balance sheet). */
    opening?: boolean;
}

export interface Forecast {
    /** "Oct 2026", one per plan month. */
    months: string[];
    profitAndLoss: ForecastTable;
    /**
     * Where the owners take drawings: the profit for the period less
     * the drawings, which is Sustainability's result. Null
     * where founders are paid a salary (a cost already).
     */
    profitKept: ForecastTable | null;
    /**
     * Where the owners take drawings: what each pays personally on their share of the profit (ownContributions.ts, Questions 19 s4.30). Null where the
     * country holds none, or the founders are paid a salary.
     */
    ownContributions: ForecastTable | null;
    balanceSheet: ForecastTable;
    cashFlow: ForecastTable;
    /** Equipment bought and deposits paid: the capital-expenditure budget. */
    capitalExpenditure: ForecastTable;
    notes: string[];
}

/** The statements, in the order they are read: profit, what is kept of it, position, cash. */
function forecastTables(forecast: Forecast): ForecastTable[] {
    return [
        forecast.profitAndLoss,
        ...(forecast.profitKept ? [forecast.profitKept] : []),
        ...(forecast.ownContributions ? [forecast.ownContributions] : []),
        forecast.balanceSheet,
        forecast.cashFlow
    ];
}

/** Three years: a common life for computers, furniture and small equipment. */
const DEPRECIATION_MONTHS = 36;

/** Page 3's groups whose one-time purchases are things the business owns. */
const ASSET_GROUPS = ["resource-group-workstation", "resource-group-equipment"];

/** Founders' pay, as Page 3 records it. */
const FOUNDER_PAY = "resource-group-founders";

/**
 * Whether the owners take drawings rather than a salary: a sole trader
 * or sole proprietor, a partnership, or an LLC (taxed as its owners
 * unless it elects otherwise). A company pays its founders a salary.
 */
/**
 * The name of the business's tax on its profit, as each tax authority calls it (owner's go 2026-12-28, error 6): a company's in its country's word --
 * Corporation Tax (HMRC; Revenue), the Corporation Income Tax Return (IRS Form 1120; CRA T2), company tax (ATO), a company's income tax (IRD) --,
 * income tax where the owners take drawings.
 */
export function profitTaxName(legalEntity: LegalEntityValue): string {
    if (ownersTakeDrawings(legalEntity.organisation.legalForm) || legalEntity.organisation.legalForm.trim() === "") {
        return "Income tax";
    }
    switch (legalEntity.organisation.country.trim().toUpperCase()) {
        case "GB": case "IE": return "Corporation tax";
        case "US": case "CA": return "Corporation income tax";
        case "AU": return "Company tax";
        default: return "Income tax";
    }
}

export function ownersTakeDrawings(legalForm: string): boolean {
    return /sole|trader|proprietor|individu|einzel|enkeltmand|toiminimi|autónomo|ατομική|microempreendedor|partnership|partnerschaft|\bLLP\b|\bLLC\b|eenmanszaak|micro-entreprise/i
        .test(legalForm);
}

/** A cost bought once that the business keeps: equipment, or a deposit. */
function assetOf(line: CostLine): "equipment" | "deposit" | "" {
    if (line.frequency !== "one-time") {
        return "";
    }
    if (line.asset) {
        return line.asset;
    }
    // (A card that buys a physical asset -- a machine, a tool, a piece of furniture, of either place -- is equipment where no settings give the rules.)
    if (line.physicalAsset) {
        return "equipment";
    }
    return line.sourcePath.some(token => ASSET_GROUPS.includes(token)) ? "equipment" : "";
}

/**
 * THE EXPENSE LINES, by what the money buys (IFRS for SMEs 5.11, by nature), under the headings HMRC's self-employment form uses for allowable expenses
 * (SA103F, boxes 17 to 30; GOV.UK, Expenses if you're self-employed): owner, 2026-12-15 07:31 UTC+2, "Where did you get the groups?". The IRS Schedule C
 * lines group the same costs alike. Loan interest (box 25) and depreciation (box 29) are the forecast's own lines. In the form's order.
 */
const EXPENSE_NATURES = [
    "Goods and materials",
    "Staff and subcontractors",
    "Travel and vehicles",
    "Premises, power and insurance",
    "Repairs and maintenance",
    "Phone, office and software",
    "Advertising and marketing",
    "Bank and payment charges",
    "Professional fees",
    "Other business expenses"
] as const;

type ExpenseNature = typeof EXPENSE_NATURES[number];

/** Where a card is filed (its group on Page 3) → the heading, where the group says it. */
const NATURE_OF_GROUP: Readonly<Record<string, ExpenseNature>> = {
    "materials": "Goods and materials", "materials-stock": "Goods and materials", "producers-wholesalers": "Goods and materials",
    "admin-team": "Staff and subcontractors", "delivery-team": "Staff and subcontractors", "hr": "Staff and subcontractors", "contractors-advisers": "Staff and subcontractors",
    "vehicles": "Travel and vehicles", "company-vehicles": "Travel and vehicles", "vehicle-running-costs": "Travel and vehicles", "delivery-vehicles": "Travel and vehicles",
    "delivery-running-costs": "Travel and vehicles", "tickets-trips": "Travel and vehicles",
    "workspace": "Premises, power and insurance", "premises": "Premises, power and insurance", "premises-utilities": "Premises, power and insurance",
    "utilities": "Premises, power and insurance", "process-utilities": "Premises, power and insurance", "workshop-storage": "Premises, power and insurance",
    "property-vehicles-facilities": "Premises, power and insurance", "landlords-leasing-warehouses": "Premises, power and insurance", "insurances": "Premises, power and insurance",
    "technical-support": "Repairs and maintenance",
    "software-web": "Phone, office and software", "cloud-security": "Phone, office and software", "digital": "Phone, office and software",
    "sales-delivery-tools": "Phone, office and software", "platforms-apis": "Phone, office and software", "business-consumables": "Phone, office and software",
    "logistics-fulfilment": "Phone, office and software",
    "site-hire": "Advertising and marketing", "venues-organisers": "Advertising and marketing", "agencies-influencers": "Advertising and marketing",
    "revenue-partners": "Advertising and marketing",
    "platforms-payments": "Bank and payment charges",
    "business-services": "Professional fees", "creative-it-services": "Professional fees",
    "licences": "Other business expenses", "certificates": "Other business expenses", "royalties": "Other business expenses", "documents": "Other business expenses",
    "accreditation-bodies": "Other business expenses", "alliances-networks": "Other business expenses"
};

const EQUIPMENT_GROUPS: readonly string[] = ["furniture-fittings", "devices-tools", "equipment", "production-machinery", "workstation", "fixtures-displays", "goods-equipment"];

const MARKETPLACE_NAME = /marketplace|booking|\betsy\b|amazon|\bebay\b|folksy|not on the high street|deliveroo|uber ?eats|just eat|wolt|doordash|menulog|classbento|airbnb|eventbrite/i;

const MARKETING_NAME = /market(?!s? ?trading)|advertis|promot|\bstand\b|\bfair\b|\bstall\b|network|meetup|linkedin|copywrit|web design|signage|\bads?\b|newsletter|mailchimp|email marketing/i;

/**
 * A cost's heading: from where its card is filed (its group), then, for a cost the group cannot tell (a Legal Entity expense, a cost added on the Financial
 * Foundation page, a card whose name says more), from its name.
 */
export function expenseNature(line: CostLine): ExpenseNature {
    const path = (token: string) => line.sourcePath.some(entry => entry === token || entry.startsWith(token));
    const name = line.name;
    if (path(FOUNDER_PAY)) {
        return "Staff and subcontractors";
    }
    if (/insur/i.test(name)) {
        return "Premises, power and insurance";
    }
    if (/repair|maintenan|servicing/i.test(name)) {
        return "Repairs and maintenance";
    }
    if (/travel|mileage|fuel|\btrain\b|flight|taxi|parking/i.test(name)) {
        return "Travel and vehicles";
    }
    const group = line.groupId ?? "";
    // (A card's cost option says more than its group: a fee on each sale is a financial charge, or a selling cost where the card names a marketplace or a
    // booking site (change 7); a SaaS plan is software.)
    if (line.costOption === "fee-on-sale" && MARKETPLACE_NAME.test(name)) {
        return "Advertising and marketing";
    }
    if (line.costOption === "saas-platform") {
        return "Phone, office and software";
    }
    if (group === "premises-utilities" && /broadband|fibre|internet|phone|mobile/i.test(name)) {
        return "Phone, office and software";
    }
    if (group === "property-vehicles-facilities" && /\bvan\b|\bcar\b|vehicle|lease car/i.test(name)) {
        return "Travel and vehicles";
    }
    if ((group === "sales-delivery-tools" || group === "business-services" || group === "creative-it-services") && MARKETING_NAME.test(name)) {
        return "Advertising and marketing";
    }
    if (group === "business-services" && /\bbank\b/i.test(name)) {
        return "Bank and payment charges";
    }
    if (group === "business-services" && /host|domain|software/i.test(name)) {
        return "Phone, office and software";
    }
    // (Equipment bought outright is a capital cost the forecast depreciates (box 29); where it still stands as a cost, it is an other expense, a fit-out the premises'.)
    if (EQUIPMENT_GROUPS.includes(group)) {
        return /fit-?out/i.test(name) ? "Premises, power and insurance" : "Other business expenses";
    }
    if (NATURE_OF_GROUP[group]) {
        return NATURE_OF_GROUP[group];
    }
    if (path("partners-infrastructure-professionals") || path("partners-offering-professionals") ||
        /accountan|bookkeep|lawyer|solicitor|attorney|legal advice|consultan|tutor|freelanc/i.test(name)) {
        return "Professional fees";
    }
    if (path("resource-group-digital")) {
        return "Phone, office and software";
    }
    if (path("resource-group-utilities") || path("resource-group-workspace") || /cowork|\brent\b|premises|office|\bdesk\b|fit-?out|studio space/i.test(name)) {
        return "Premises, power and insurance";
    }
    if (path("resource-group-marketing") || path("resource-group-sales") || MARKETING_NAME.test(name)) {
        return "Advertising and marketing";
    }
    if (path("section-offering-resources") || path("resource-group-operational") || path("resource-group-production")) {
        return "Goods and materials";
    }
    if (path("partners-infrastructure-providers") || path("partners-offering-providers")) {
        return "Staff and subcontractors";
    }
    return "Other business expenses";
}

function zeros(): number[] {
    return new Array<number>(MODEL_MONTHS).fill(0);
}

function add(into: number[], from: number[]) {
    from.forEach((amount, index) => { into[index] += amount; });
}

/** The whole forecast, month by month over the plan. */
export function financialForecast(
    foundation: FinancialFoundationValue,
    revenuePage: FinancialSustainabilityValue,
    lines: CostLine[],
    legalEntity: LegalEntityValue,
    format: (amount: number) => string,
    /**
     * The calculated lines (CalculatedLines.ts), from the Global Settings and the Opening Date. Given, the statements use them: employer on-costs, fees,
     * royalties and commissions, depreciation from the useful life, amortisation, opening inventory released to COGS, the Startup and Pre-Operating
     * Expenses written off in the first operating month, and the income tax rate of the settings. Not given, the forecast is as it was.
     */
    calculated?: CalculatedResult
): Forecast {

    const start = foundation.planStart;
    const length = planLength(foundation);
    const cut = (values: number[]) => values.slice(0, length);
    const calc = calculated;
    // The cards the calculated lines stand for: assets (and the services bundled into them), opening stock, a key-person insurance priced per employee.
    const skipped = new Set<string>(calc ? [
        ...calc.assets.map(asset => asset.id),
        ...calc.inventoryLineIds,
        ...calc.replaced
    ] : []);
    const bundled = (line: CostLine) => calc !== undefined && line.capitalisedInto !== undefined;
    const opensAt = calc?.openingIndex ?? null;
    const writtenOffAt = opensAt !== null && opensAt > 0 && opensAt < length ? opensAt : null;
    const startupIds = new Set<string>(calc?.startupLineIds ?? []);

    /* Revenue, and the variable costs its sales bring. */
    const outlook = sustainability(revenuePage, foundation, lines, legalEntity, format);
    const earned = zeros();
    const received = zeros();
    const variable = zeros();
    outlook.streams.forEach(entry => {
        const revenue = streamRevenue(entry.stream, start);
        add(earned, revenue.earned);
        add(received, revenue.received);
        add(variable, streamVolumes(entry.stream, start).map(units => units * entry.variable));
    });
    // (C3: the materials of the units sold from the opening stock were bought before the opening, so their cost of sales is the stock released, not again
    // a variable cost.)
    if (calc) {
        calc.inventory.covered.forEach((amount, index) => { variable[index] -= amount; });
    }
    // THE MINIMUM ORDER (X6): each month the demand is first met from the stock carried over; if a purchase is still needed and it is below the minimum, the
    // month buys the minimum (its cost of sales and cash use it), and the excess is carried over as stock that reduces the next month's demand.
    // (A stock card ordered for what is made (S2, materialOrders) keeps its Min order there: its orders follow the making, not the sales.)
    const ordered = new Set<string>(calc?.inventory.orderedLineIds ?? []);
    lines.filter(line => line.counted && line.amount !== null && line.minimumOrder !== undefined && isPerUnitFrequency(line.frequency) && !ordered.has(line.id)).forEach(line => {
        // (A cost paid per unit is each linked Offering's in full, on all it sells: owner, 2026-11-16, as the forecast's own per-unit cost.)
        const only = line.offeringIds.length > 0 && !line.offeringIds.includes("*") ? line.offeringIds : null;
        const demand = zeros();
        outlook.streams.forEach(entry => {
            const share = only ? (only.includes(entry.stream.offeringId) ? 1 : 0) : 1;
            if (share > 0) {
                streamVolumes(entry.stream, start).forEach((units, index) => { demand[index] += units * share; });
            }
        });
        let stock = 0;
        demand.forEach((needed, index) => {
            const net = Math.max(0, needed - stock);
            const bought = net > 0 ? Math.max(net, line.minimumOrder ?? 0) : 0;
            // (What was bought less what was sold is the change in stock; the line's own variable cost is per unit sold, so only the difference is added.)
            variable[index] += (bought - needed) * (line.amount ?? 0);
            stock = stock + bought - needed;
        });
    });

    // MONEY FOLLOWS STOCK (S2): the units given away cost their materials when given; the materials of the units made after the opening are paid when
    // ordered ("Stock bought"), so the cash no longer pays them as each unit sells, and what is not yet sold is inventory.
    const stockBought = calc ? calc.inventory.bought : zeros();
    const stockOut = calc ? calc.inventory.used.map((amount, index) => amount + calc.inventory.given[index]) : zeros();
    if (calc) {
        calc.inventory.given.forEach((amount, index) => { variable[index] += amount; });
        // (A supplier's delivery charge (S2 of the supplier terms): a cost of sales in the month its orders are delivered.)
        calc.inventory.deliveries.forEach(delivery => {
            if (delivery.arrives < variable.length) {
                variable[delivery.arrives] += delivery.amount;
            }
        });
    }

    /* Funding: what is in hand at the start, what arrives, what is repaid.
       Kept apart by what it is, for the balance sheet: a loan is owed,
       a grant received during the plan is income, the rest is capital. */
    // One-time costs paid before the plan: out of the opening money,
    // and a loss before the plan starts.
    const spentBefore = spentBeforePlan(lines, start);
    let opening = -spentBefore;
    let openingLoans = 0;
    let openingCapital = 0;
    let openingRetained = -spentBefore;
    const fundingIn = zeros();
    const loansIn = zeros();
    const grantsIn = zeros();
    // REWARD CROWDFUNDING IS PRE-SALES (the funding doc, section 7; Questions 20 s24): backers pay for a reward, so the money is income, as a grant's is, not
    // the owners' capital.
    const presalesIn = zeros();
    const capitalIn = zeros();
    const loanPrincipal = zeros();
    const loanInterest = zeros();
    // What raising the money cost (fundingFee; Questions 20 s22): a finance cost, paid when the money arrives.
    const fundingFees = zeros();
    // The principal repaid a year past the model too, for the part
    // of a loan due within 12 months of its last month.
    const principalAhead = new Array<number>(MODEL_MONTHS + 12).fill(0);

    allFunding(foundation, legalEntity).forEach(source => {

        if (isNonCash(source)) {
            return;
        }

        const standing = fundingStanding(source, start);
        const nature = fundingType(source.type)?.nature ?? "other";
        opening += standing.received;
        // In hand before the plan: owed if a loan, income if a grant,
        // the owners' otherwise.
        if (nature === "debt") {
            openingLoans += standing.received;
        } else if (nature === "non-repayable" || source.type === "reward-crowdfunding") {
            openingRetained += standing.received;
        } else {
            openingCapital += standing.received;
        }

        // (Its fees: before the plan, out of the opening money and a loss before the plan starts; in the plan, a finance cost of their month.)
        const fee = fundingFee(source, start);
        if (fee && fee.month === 0) {
            opening -= fee.amount;
            openingRetained -= fee.amount;
        } else if (fee && fee.month <= MODEL_MONTHS) {
            fundingFees[fee.month - 1] += fee.amount;
        }

        if (standing.confirmedFuture > 0) {
            standing.future.forEach(arrival => {
                if (arrival.month <= MODEL_MONTHS) {
                    fundingIn[arrival.month - 1] += arrival.amount;
                    const into = nature === "debt" ? loansIn : nature === "non-repayable" ? grantsIn : source.type === "reward-crowdfunding" ? presalesIn : capitalIn;
                    into[arrival.month - 1] += arrival.amount;
                }
            });
        }

        if (fundingType(source.type)?.nature === "debt" &&
            statusStanding(source.status || "planned") === "confirmed") {
            loanSchedule(source, start)?.payments.forEach(payment => {
                if (payment.month >= 1 && payment.month <= MODEL_MONTHS + 12) {
                    principalAhead[payment.month - 1] += payment.principal;
                }
                if (payment.month <= MODEL_MONTHS) {
                    loanPrincipal[payment.month - 1] += payment.principal;
                    loanInterest[payment.month - 1] += payment.interest;
                }
            });
        }

    });

    /* Every cost paid, sorted by what it is: equipment and deposits
       (investing: assets, not costs), the owners' drawings (financing:
       taken from profit, not a cost), and every other cost by its
       nature -- paid in the cash flow, and in the profit and loss with
       an annual or quarterly cost spread a month at a time from its
       first payment (what is paid ahead is a prepaid cost). */
    const drawingsTaken = ownersTakeDrawings(legalEntity.organisation.legalForm);
    const drawings = zeros();
    const assetsBought = zeros();
    const intangiblesBought = zeros();
    const depositsPaid = zeros();
    const prepaidChange = zeros();
    // Startup and Pre-Operating Expenses paid before the opening: held, then written off in the first operating month (one row of the profit and loss).
    const prelaunchHeld = zeros();
    const accumulatedWrittenOff = zeros();
    // (C3, by days: what of the payments before the opening covers days from it on, out of the write-off and into the first trading month.)
    const prelaunchMoved = zeros();
    const paidByNature = Object.fromEntries(EXPENSE_NATURES.map(nature => [nature, zeros()])) as Record<ExpenseNature, number[]>;
    const expensedByNature = Object.fromEntries(EXPENSE_NATURES.map(nature => [nature, zeros()])) as Record<ExpenseNature, number[]>;
    calc?.assets.forEach(asset => {
        if (asset.paidIndex < MODEL_MONTHS) {
            (asset.kind === "intangible" ? intangiblesBought : assetsBought)[asset.paidIndex] += asset.cost;
        }
    });
    lines.forEach(line => {
        const paid = costSchedule(line, start);
        if (skipped.has(line.id) || bundled(line)) {
            return;
        }
        // (With the calculated lines, an asset is what the cost nature rules say; a deposit is still an asset by its mark.)
        const kind = calc ? (line.asset === "deposit" ? "deposit" : "") : assetOf(line);
        if (kind) {
            add(kind === "equipment" ? assetsBought : depositsPaid, paid);
            return;
        }
        if (drawingsTaken && line.sourcePath.includes(FOUNDER_PAY)) {
            add(drawings, paid);
            return;
        }
        const nature = expenseNature(line);
        add(paidByNature[nature], paid);
        if (writtenOffAt !== null && startupIds.has(line.id)) {
            // Cash in the month it falls; the expense is one row in the first operating month.
            paid.forEach((amount, index) => {
                if (index < writtenOffAt && amount !== 0) {
                    prelaunchHeld[index] += amount;
                    accumulatedWrittenOff[writtenOffAt] += amount;
                } else {
                    expensedByNature[nature][index] += amount;
                }
            });
            const prepaid = calc?.prepaidAtOpening[line.id] ?? 0;
            if (prepaid > 0) {
                accumulatedWrittenOff[writtenOffAt] -= prepaid;
                prelaunchMoved[writtenOffAt] += prepaid;
                expensedByNature[nature][writtenOffAt] += prepaid;
            }
            return;
        }
        // A Per project card: the whole price is a cost in the month of its Start date; the money leaves by its payment plan. The difference is held:
        // paid ahead is a prepaid cost, paid after is a payment due.
        if (isProjectPayment(line)) {
            const incurred = projectExpenseSchedule(line, start);
            incurred.forEach((amount, index) => {
                expensedByNature[nature][index] += amount;
                prepaidChange[index] += paid[index] - amount;
            });
            return;
        }
        const first = paid.findIndex(amount => amount > 0);
        if ((line.frequency === "annually" || line.frequency === "quarterly" || line.frequency === "biennially") && first >= 0) {
            const monthly = monthlyEquivalent(scheduledAmount(line), line.frequency);
            paid.forEach((amount, index) => {
                const spread = index >= first ? monthly : 0;
                expensedByNature[nature][index] += spread;
                prepaidChange[index] += amount - spread;
            });
        } else {
            add(expensedByNature[nature], paid);
        }
    });

    /* WHEN SUPPLIERS ARE PAID (S1, owner's go 2026-12-28 13:24 UTC+2, the delivery and supplier terms proposal): a producer's, wholesaler's, maker's or
       contractor's card paid On order or some days after delivery moves its cash from the month the cost falls, part into the next month where the days are
       not a whole month (a month counted as 30 days). The cost stays where it falls: paid ahead is a prepaid cost, paid after a payment due. */
    const variablePaid = variable.map((amount, index) => amount - stockOut[index]);
    // (A stock card ordered for the making (S2) is paid on its terms from the month each order is placed.)
    const stockPaid = [...stockBought];
    const moved = (values: number[], days: number) => {
        const out = zeros();
        const months = days / 30;
        const whole = Math.floor(months);
        const part = months - whole;
        values.forEach((amount, index) => {
            [[index + whole, amount * (1 - part)], [index + whole + 1, amount * part]].forEach(([at, share]) => {
                if (share !== 0 && at < out.length) {
                    out[Math.max(0, at)] += share;
                }
            });
        });
        return out;
    };
    // (THE STOCK LINE'S ORDERS (S1 with the stock line's S2): booked when placed, paid when delivered, or as their supplier's Paid terms say from the delivery;
    // On order pays the Weeks to deliver ahead, so when placed. The supplier's delivery charge falls when delivered and is paid on the same terms.)
    const supplierDays = new Map<string, number>(lines.filter(line => line.paidDays !== undefined).map(line => [line.id, line.paidDays ?? 0]));
    const shift = (into: number[], booked: number, from: number, amount: number, days: number) => {
        const falls = zeros();
        const at = zeros();
        if (booked < falls.length) {
            falls[booked] = amount;
        }
        if (from < at.length) {
            at[from] = amount;
        }
        moved(at, days).forEach((paid, index) => {
            const change = paid - falls[index];
            into[index] += change;
            prepaidChange[index] += change;
        });
    };
    (calc?.inventory.orders ?? []).forEach(order => {
        const days = order.supplierId !== null ? supplierDays.get(order.supplierId) ?? 0 : 0;
        if (days !== 0 || order.arrives !== order.month) {
            shift(stockPaid, order.month, order.arrives, order.amount, days);
        }
    });
    (calc?.inventory.deliveries ?? []).forEach(delivery => {
        const days = supplierDays.get(delivery.supplierId) ?? 0;
        if (days !== 0) {
            shift(variablePaid, delivery.arrives, delivery.arrives, delivery.amount, days);
        }
    });
    lines.filter(line => line.counted && line.paidDays !== undefined && line.paidDays !== 0 && line.amount !== null && !skipped.has(line.id) && !isProjectPayment(line) && !ordered.has(line.id)).forEach(line => {
        let falls: number[];
        let into: number[];
        if (isPerUnitFrequency(line.frequency)) {
            // (A cost per unit falls with the units sold of its Offerings, as the forecast's own per-unit cost.)
            const only = line.offeringIds.length > 0 && !line.offeringIds.includes("*") ? line.offeringIds : null;
            falls = zeros();
            outlook.streams.forEach(entry => {
                if (!only || only.includes(entry.stream.offeringId)) {
                    streamVolumes(entry.stream, start).forEach((units, index) => { falls[index] += units * (line.amount ?? 0); });
                }
            });
            into = variablePaid;
        } else {
            falls = costSchedule(line, start);
            into = paidByNature[expenseNature(line)];
        }
        const paidThen = moved(falls, line.paidDays ?? 0);
        paidThen.forEach((amount, index) => {
            const change = amount - falls[index];
            into[index] += change;
            prepaidChange[index] += change;
        });
    });

    const depreciation = zeros();
    if (calc) {
        calc.depreciation.opex.forEach((amount, index) => { depreciation[index] += amount; });
        calc.depreciation.cogs.forEach((amount, index) => { depreciation[index] += amount; });
    } else {
        assetsBought.forEach((amount, month) => {
            for (let index = month; index < Math.min(MODEL_MONTHS, month + DEPRECIATION_MONTHS); index++) {
                depreciation[index] += amount / DEPRECIATION_MONTHS;
            }
        });
    }
    const amortisation = zeros();
    calc?.amortisation.opex.forEach((amount, index) => { amortisation[index] += amount; });
    calc?.amortisation.cogs.forEach((amount, index) => { amortisation[index] += amount; });
    // What each calculated line costs in cash, month by month: paid when due, like every other cost here.
    const calculatedCosts = calc
        ? [
            // (Each employer cost the law sets, its own line, all cards together: Questions 19 s4.28.)
            ...[...new Set(calc.employerLines.map(line => line.name.slice(line.name.indexOf(": ") + 2)))].map(label => ({
                label,
                values: calc.employerLines.filter(line => line.name.endsWith(": " + label)).reduce((sum, line) => sum.map((amount, index) => amount + (line.values[index] ?? 0)), calc.onCosts.values.map(() => 0)),
                cogs: false
            })),
            { label: "Key-person & health insurance", values: calc.employeeInsurance.values, cogs: false }
        ].filter(entry => entry.values.some(amount => Math.abs(amount) > 0.005))
        : [];
    const feeKinds = [
        { kind: "channel-fee", label: "Channel fees" },
        { kind: "royalty", label: "Royalties" },
        { kind: "commission", label: "Partner commissions" }
    ] as const;
    const percentageRows = calc
        ? feeKinds.map(entry => {
            const values = zeros();
            calc.percentageLines.filter(line => line.kind === entry.kind).forEach(line => add(values, line.values));
            return { label: entry.label, values };
        }).filter(entry => entry.values.some(amount => Math.abs(amount) > 0.005))
        : [];
    const inventoryPurchased = calc ? calc.inventory.purchased : zeros();
    const inventoryReleased = calc ? calc.inventory.released : zeros();
    // (C3: the production overhead moved into the opening stock on the opening month is no longer written off then.)
    const inventoryAbsorbed = calc ? calc.inventory.absorbed : zeros();
    const writtenOffExpense = accumulatedWrittenOff.map((amount, index) => amount - inventoryAbsorbed[index]);

    const negative = (values: number[]) => cut(values).map(amount => -amount);
    const some = (values: number[]) => values.some(amount => Math.abs(amount) > 0.005);
    const sum = (rows: { values: number[] }[]) =>
        Array.from({ length }, (_, index) => rows.reduce((total, row) => total + row.values[index], 0));
    const heading = (label: string): ForecastRow => ({ label, kind: "closing", heading: true, values: [] });
    const flow = (label: string, values: number[]): ForecastRow => ({ label, kind: "flow", values });

    /* The profit and loss: revenue when earned, not when paid;
       expenses by nature, down to the operating profit; then other
       income and finance costs. */
    const revenue = cut(earned);
    const costOfSales = cut(variable);
    // The calculated cost of sales: fees, royalties and commissions, the opening inventory sold; depreciation and amortisation of what makes the offering.
    const calculatedSales = [
        ...percentageRows.map(entry => flow(entry.label, cut(entry.values))),
        ...(some(inventoryReleased) ? [flow("Cost of opening inventory sold", cut(inventoryReleased))] : []),
        ...(calc && some(cut(calc.depreciation.cogs)) ? [flow("Depreciation (cost of sales)", cut(calc.depreciation.cogs))] : []),
        ...(calc && some(cut(calc.amortisation.cogs)) ? [flow("Amortisation (cost of sales)", cut(calc.amortisation.cogs))] : [])
    ];
    const gross = revenue.map((amount, index) => amount - costOfSales[index] - calculatedSales.reduce((total, row) => total + row.values[index], 0));
    const opexOnly = (values: number[] | undefined, cogs: number[] | undefined) => cut(values ?? zeros()).map((amount, index) => amount - (cogs ? cogs[index] ?? 0 : 0));
    const expenseRows = [
        ...EXPENSE_NATURES.map(nature => flow(nature, cut(expensedByNature[nature]))),
        ...(some(cut(writtenOffExpense)) ? [flow("Accumulated Start-up & Pre-Operating Expenses", cut(writtenOffExpense))] : []),
        ...calculatedCosts.map(entry => flow(entry.label, cut(entry.values))),
        flow("Depreciation of equipment", calc ? opexOnly(calc.depreciation.opex, undefined) : cut(depreciation)),
        ...(calc && some(cut(calc.amortisation.opex)) ? [flow("Amortisation of intangible assets", cut(calc.amortisation.opex))] : [])
    ].filter(row => some(row.values));
    const expenses = sum(expenseRows);
    const operating = gross.map((amount, index) => amount - expenses[index]);
    const grants = cut(grantsIn);
    const presales = cut(presalesIn);
    const interest = cut(loanInterest);
    const fees = cut(fundingFees);
    const profit = operating.map((amount, index) => amount + grants[index] + presales[index] - interest[index] - fees[index]);

    /* The tax on profit, where a rate on profit is given: the rate on
       each plan year's profit before tax, after the losses of the
       earlier plan years carried forward (taxLosses.ts: all six
       countries carry a loss forward, the United States against 80%
       of a year's profit), and nothing on a loss. Accrued on the
       year-to-date profit: each month's tax is the rate on the profit
       so far this year, less the tax already accrued, so a month or
       quarter that is still at a loss for the year shows none, a
       later loss month reverses some, and each year's months add up
       to exactly its tax; owed until paid in the first month of the
       next plan year, and the last year's still owed at the plan's
       end. */
    const taxRate = calc ? calc.incomeTaxRate : incomeTaxRate(foundation);
    const passThrough = taxRate === null && foundation.incomeTax === "pass-through";
    const taxName = profitTaxName(legalEntity);
    const tax = profit.map(() => 0);
    const taxPaid = profit.map(() => 0);
    if (taxRate !== null) {
        const losses = lossPool(lossReliefCap(legalEntity.organisation.country));
        for (let from = 0; from < length; from += 12) {
            let toDate = 0;
            let accrued = 0;
            for (let index = from; index < Math.min(from + 12, length); index++) {
                toDate += profit[index];
                const due = losses.taxable(toDate) * taxRate;
                tax[index] = due - accrued;
                accrued = due;
            }
            losses.close(toDate);
            if (from + 12 < length) {
                taxPaid[from + 12] = accrued;
            }
        }
    }
    const netProfit = profit.map((amount, index) => amount - tax[index]);
    // "25%", "21.12%": the rate as it was typed.
    const ratePercent = taxRate === null ? "" : String(Math.round(taxRate * 10000) / 100) + "%";
    const taxRows: ForecastRow[] = taxRate !== null
        ? [flow(taxName, tax), { ...flow("Net profit", netProfit), total: true }]
        : [
            // Without a rate: said, never guessed.
            { label: taxName, kind: "flow", text: passThrough ? "None at business level" : "Not chosen yet", values: [] },
            ...(passThrough ? [{ ...flow("Net profit", profit), total: true }] : [])
        ];

    const profitAndLoss: ForecastTable = {
        title: "Profit & Loss Forecast",
        rows: [
            flow("Revenue", revenue),
            flow("Cost of sales (variable costs)", costOfSales),
            ...calculatedSales,
            { ...flow("Gross profit", gross), total: true },
            heading("Operating expenses"),
            ...expenseRows,
            { ...flow("Total operating expenses", expenses), total: true },
            { ...flow("Operating profit", operating), total: true },
            ...(some(grants) ? [flow("Other income (grants)", grants)] : []),
            ...(some(presales) ? [flow("Other income (crowdfunding pre-sales)", presales)] : []),
            ...(some(interest) ? [flow("Finance costs (loan interest)", interest)] : []),
            ...(some(fees) ? [flow("Finance costs (funding fees)", fees)] : []),
            { ...flow("Profit before tax", profit), total: true },
            ...taxRows
        ]
    };

    /* The owners' drawings, set against the profit: what the business
       keeps, which Sustainability shows as revenue less
       costs (its costs count the founder's pay). */
    const kept = netProfit.map((amount, index) => amount - drawings[index]);
    const profitKept: ForecastTable | null = drawingsTaken && some(drawings)
        ? {
            title: "Profit Kept in the Business",
            note: "Profit for the period less the owner's drawings: the result Sustainability shows as revenue less costs, where the founder's pay is a cost.",
            rows: [
                flow(taxRate !== null ? "Profit for the period (after tax)" : "Profit for the period (before tax)", netProfit),
                flow("Less: owner's drawings", negative(drawings)),
                { ...flow("Profit kept in the business", kept), total: true }
            ]
        }
        : null;

    /* THE OWNERS' OWN CONTRIBUTIONS (Questions 19 s4.30): paid by each owner on their share of the profit, so never a line of the statements above. */
    const own = drawingsTaken
        ? ownContributions(legalEntity.organisation.country, employerPlaceOf(legalEntity.organisation).place, legalEntity.founders, cut(profit), start)
        : null;
    const ownTable: ForecastTable | null = own && own.owners.some(owner => some(owner.values))
        ? {
            title: "Owners' Own Contributions",
            note: "What each owner pays personally on their share of the profit: " + own.label + ". It is not a cost of the business, so the drawings need to cover it.",
            rows: [
                ...own.owners.map(owner => flow(owner.name + ": " + own.label, owner.values)),
                ...(own.owners.length > 1 ? [{ ...flow("Total", own.owners.reduce((sum, owner) => sum.map((amount, index) => amount + owner.values[index]), cut(zeros()))), total: true }] : [])
            ]
        }
        : null;

    /* The cash flow, by activity (direct method). Money in is positive,
       money out negative; each activity nets to its own total. */
    const operatingRows = [
        flow("Receipts from customers", cut(received)),
        flow("Grants received", cut(grantsIn)),
        flow("Crowdfunding pre-sales received", cut(presalesIn)),
        ...EXPENSE_NATURES.map(nature => flow(nature, negative(paidByNature[nature]))),
        ...calculatedCosts.map(entry => flow(entry.label, negative(entry.values))),
        flow("Variable costs of sales", negative(variablePaid)),
        flow("Stock bought", negative(stockPaid)),
        ...percentageRows.map(entry => flow(entry.label, negative(entry.values))),
        flow("Opening inventory bought", negative(inventoryPurchased)),
        flow("Interest paid", negative(loanInterest)),
        flow("Funding fees paid", negative(fundingFees)),
        flow(taxName + " paid", negative(taxPaid))
    ].filter(row => some(row.values) || row.label === "Receipts from customers");
    const investingRows = [
        flow("Purchase of equipment", negative(assetsBought)),
        flow("Purchase of intangible assets", negative(intangiblesBought)),
        flow("Deposits paid", negative(depositsPaid))
    ].filter(row => some(row.values));
    const financingRows = [
        flow("Capital introduced", cut(capitalIn)),
        flow("Loans received", cut(loansIn)),
        flow("Loan repayments", negative(loanPrincipal)),
        flow("Owner's drawings", negative(drawings))
    ].filter(row => some(row.values));
    const activity = (title: string, rows: ForecastRow[], totalLabel: string): ForecastRow[] =>
        rows.length === 0 ? [] : [heading(title), ...rows, { ...flow(totalLabel, sum(rows)), total: true }];
    const net = sum([...operatingRows, ...investingRows, ...financingRows]);

    const openings: number[] = [];
    const closings: number[] = [];
    let balance = opening;
    net.forEach(amount => {
        openings.push(balance);
        balance += amount;
        closings.push(balance);
    });

    const cashFlow: ForecastTable = {
        title: "Cash-Flow Forecast",
        rows: [
            ...activity("Operating activities", operatingRows, "Net cash from operating activities"),
            ...activity("Investing activities", investingRows, "Net cash used in investing activities"),
            ...activity("Financing activities", financingRows, "Net cash from financing activities"),
            { ...flow("Net change in cash", net), total: true },
            { label: "Cash at start of period", kind: "opening", values: openings },
            { label: "Cash at end of period", kind: "closing", total: true, values: closings }
        ]
    };

    /* The capital-expenditure budget: what is bought to keep. */
    const capitalExpenditure: ForecastTable = {
        title: "Capital Expenditure",
        rows: [
            flow("Equipment", cut(assetsBought)),
            ...(some(cut(intangiblesBought)) ? [flow("Intangible assets", cut(intangiblesBought))] : []),
            flow("Deposits", cut(depositsPaid)),
            { ...flow("Total capital expenditure", cut(assetsBought).map((amount, index) => amount + intangiblesBought[index] + depositsPaid[index])), total: true }
        ]
    };

    /* The balance sheet, at the end of each month: current, then
       non-current, as IFRS for SMEs 4.4 classifies it. */
    const running = (values: number[], from = 0) => {
        let total = from;
        return values.map(amount => (total += amount));
    };
    // Cash below zero is money the plan has not found yet: owed, in
    // effect, rather than an asset of less than nothing.
    const cash = closings.map(amount => Math.max(0, amount));
    const shortfall = closings.map(amount => Math.max(0, -amount));
    const receivables = running(cut(earned).map((amount, index) => amount - received[index]));
    const equipment = running(cut(assetsBought).map((amount, index) => amount - (calc ? calc.depreciation.opex[index] + calc.depreciation.cogs[index] : depreciation[index])));
    const intangibles = running(cut(intangiblesBought).map((amount, index) => amount - amortisation[index]));
    const inventory = running(cut(inventoryPurchased).map((amount, index) => amount + inventoryAbsorbed[index] - inventoryReleased[index] + stockBought[index] - stockOut[index]));
    const prelaunch = running(cut(prelaunchHeld).map((amount, index) => amount - accumulatedWrittenOff[index] - prelaunchMoved[index]));
    const deposits = running(cut(depositsPaid));
    // Held cost: positive is paid ahead (an asset), negative is owed under a payment plan (a liability).
    const heldCost = running(cut(prepaidChange));
    const prepaid = heldCost.map(amount => Math.max(0, amount));
    const paymentsDue = heldCost.map(amount => Math.max(0, -amount));
    const loansOwed = running(cut(loansIn).map((amount, index) => amount - loanPrincipal[index]), openingLoans);
    // The part of a loan repaid within the next 12 months is current.
    const dueWithinYear = (index: number, owed: number) =>
        Math.min(owed, principalAhead.slice(index, index + 12).reduce((total, amount) => total + amount, 0));
    const loansCurrent = loansOwed.map((owed, index) => dueWithinYear(index + 1, owed));
    const loansLater = loansOwed.map((owed, index) => owed - loansCurrent[index]);
    const openingLoansCurrent = dueWithinYear(0, openingLoans);
    const capital = running(cut(capitalIn), openingCapital);
    const profitToDate = running(netProfit, openingRetained);
    const taxOwed = running(tax.map((amount, index) => amount - taxPaid[index]));
    const drawingsToDate = running(negative(drawings));

    /* At the plan's start: the money in hand (or short), what is owed
       on loans already taken, and the owners' part of the rest. */
    const openingShortfall = Math.max(0, -opening);

    type Line = { label: string; values: number[]; opening: number };
    const shows = (line: Line) => some(line.values) || Math.abs(line.opening) > 0.005;
    const lineRow = (line: Line): ForecastRow => ({ label: line.label, kind: "closing", values: line.values, opening: line.opening });
    const totalOf = (label: string, parts: Line[]): Line => ({
        label,
        values: Array.from({ length }, (_, index) => parts.reduce((total, part) => total + part.values[index], 0)),
        opening: parts.reduce((total, part) => total + part.opening, 0)
    });
    const totalRow = (line: Line): ForecastRow => ({ ...lineRow(line), total: true });
    // A group of lines under its heading, with its total; nothing when
    // every line in it is empty. Cash always shows.
    const group = (title: string, parts: Line[], totalLabel: string, keep: string[] = []) => {
        const shown = parts.filter(part => shows(part) || keep.includes(part.label));
        return {
            total: totalOf(totalLabel, parts),
            rows: shown.length === 0 ? [] : [heading(title), ...shown.map(lineRow), totalRow(totalOf(totalLabel, parts))]
        };
    };

    const currentAssets = group("Current assets", [
        { label: "Cash", values: cash, opening: Math.max(0, opening) },
        { label: "Trade receivables", values: receivables, opening: 0 },
        { label: "Prepaid expenses", values: prepaid, opening: 0 },
        { label: "Inventory", values: inventory, opening: 0 },
        { label: "Pre-launch costs to be written off", values: prelaunch, opening: 0 }
    ], "Total current assets", ["Cash"]);
    const nonCurrentAssets = group("Non-current assets", [
        { label: "Equipment (net of depreciation)", values: equipment, opening: 0 },
        { label: "Intangible assets (net of amortisation)", values: intangibles, opening: 0 },
        { label: "Deposits", values: deposits, opening: 0 }
    ], "Total non-current assets");
    const currentLiabilities = group("Current liabilities", [
        { label: "Cash shortfall (unfunded)", values: shortfall, opening: openingShortfall },
        { label: "Loans: due within 12 months", values: loansCurrent, opening: openingLoansCurrent },
        { label: taxName + " payable", values: taxOwed, opening: 0 },
        { label: "Payments due to suppliers", values: paymentsDue, opening: 0 }
    ], "Total current liabilities");
    const nonCurrentLiabilities = group("Non-current liabilities", [
        { label: "Loans: due after 12 months", values: loansLater, opening: openingLoans - openingLoansCurrent }
    ], "Total non-current liabilities");
    const equityGroup = group("Equity", [
        { label: drawingsTaken ? "Owner's capital" : "Share capital", values: capital, opening: openingCapital },
        { label: drawingsTaken ? "Accumulated profit" : "Retained earnings", values: profitToDate, opening: openingRetained },
        ...(drawingsTaken ? [{ label: "Less: owner's drawings", values: drawingsToDate, opening: 0 }] : [])
    ], "Total equity", [drawingsTaken ? "Owner's capital" : "Share capital", drawingsTaken ? "Accumulated profit" : "Retained earnings"]);

    const assets = totalOf("Total assets", [currentAssets.total, nonCurrentAssets.total]);
    const liabilities = totalOf("Total liabilities", [currentLiabilities.total, nonCurrentLiabilities.total]);

    const balanceSheet: ForecastTable = {
        title: "Balance Sheet",
        opening: true,
        rows: [
            ...currentAssets.rows,
            ...nonCurrentAssets.rows,
            totalRow(assets),
            ...currentLiabilities.rows,
            ...nonCurrentLiabilities.rows,
            totalRow(liabilities),
            ...equityGroup.rows,
            totalRow(totalOf("Total liabilities and equity", [liabilities, equityGroup.total]))
        ]
    };

    return {
        months: Array.from({ length }, (_, index) => planMonthLabel(start, index + 1)),
        profitAndLoss,
        profitKept,
        ownContributions: ownTable,
        balanceSheet,
        cashFlow,
        capitalExpenditure,
        notes: [
            "Figures are estimates from the Business System's Financials page.",
            "Cash at the start of the plan is funding already received, less one-time costs paid before the plan (a loss before it starts). Confirmed funding is counted when it arrives, and pending funding is not counted.",
            ...(calc
                ? [
                    "An asset is what the cost rules say: a physical asset at or above the capitalisation limit, the services bundled into it, or an upfront franchise or master licence fee. " +
                        "It is depreciated (amortised) evenly over its useful life (the amortisation period the user gave), from the Opening Date for one bought before it and from the month it is ready for one bought after it. A deposit is an asset and never a cost.",
                    "Startup and Pre-Operating Expenses dated before the opening are paid in the months they fall, and written off in one row, Accumulated Start-up & Pre-Operating Expenses, in the first operating month. " +
                        "Opening stock is inventory, and reaches the cost of sales as the units are sold.",
                    "Employer costs are each country's own tax on the pay. Channel fees, royalties and partner commissions are calculated from Settings and the sales.",
                    ...calc.notes
                ]
                : [
                    "Equipment is an asset, depreciated evenly over " + DEPRECIATION_MONTHS / 12 +
                        " years. A deposit is an asset and never a cost. Other one-time costs count when they are paid."
                ]),
            "Annual and quarterly costs count a month at a time in the profit and loss. What is paid ahead is a prepaid expense.",
            "Operating expenses are analysed by nature, from where each cost was recorded.",
            "A grant is other income, whenever it arrives. Capital put in is the owners' equity.",
            ...(drawingsTaken
                ? ["As a " + legalEntity.organisation.legalForm + ", founders' pay is the owner's drawings: taken from profit, after costs. " +
                    "It is not a line of the profit and loss: it is set against the profit below it, is a financing payment in the cash flow, and reduces equity on the balance sheet."]
                : []),
            ...(drawingsTaken
                ? [taxRate !== null
                    ? "Profit kept in the business is the profit after tax less the drawings. It matches Sustainability's revenue less costs, month by month, except where the profit and loss also counts one-time costs, depreciation, grants, loan interest or income tax as they fall."
                    : "Profit kept in the business matches Sustainability's revenue less costs, month by month, except where the profit and loss also counts one-time costs, depreciation, grants or loan interest as they fall."]
                : []),
            ...(ownTable && own
                ? ["Owners' own contributions (" + own.label + ") are worked out on each owner's share of each plan year's profit before tax, by the Ownership on the Legal Entity, else in equal shares, at the rates of " + own.source.publisher + ". " +
                    "They are paid by the owners personally, so they are in no statement of the business."]
                : []),
            "The cash flow is grouped into operating, investing and financing activities (direct method). Interest paid is an operating payment.",
            "Cash below zero is shown as a current liability, Cash shortfall (unfunded): money the plan still has to find.",
            "The part of a loan repaid within the next 12 months is a current liability. The rest is non-current.",
            ...(taxRate !== null
                ? [taxName + " is estimated at a flat " + ratePercent + " of each plan year's profit before tax: none on a loss, and a loss is carried forward against the later years' profits" +
                    (lossReliefCap(legalEntity.organisation.country) < 1 ? ", up to 80% of a year's profit (IRS)" : "") + ". " +
                    "It is accrued month by month on the profit so far that year, so a month or quarter still at a loss for the year shows none and a later loss month reverses some. It is a current liability (" + taxName + " payable) until paid, and is paid in the first month of the following plan year. The final plan year's tax is still owed at the plan's end.",
                "Break even, runway and the funding gap on Financials are before " + taxName.toLowerCase() + ".",
                "VAT or sales tax is not estimated. " +
                    "There are no trade payables: every cost is taken as paid when due, as no supplier payment terms are recorded."]
                : passThrough
                    ? ["There is no income tax at business level: as a pass-through business, its profit is taxed as the owners' personal income, which is not estimated here. " +
                        "VAT or sales tax is not estimated. " +
                        "There are no trade payables: every cost is taken as paid when due, as no supplier payment terms are recorded."]
                    : ["Income tax is not included: " + (foundation.incomeTax === "rate"
                        ? "no income tax rate has been given in Settings. "
                        : "no income tax basis has been chosen in Settings. ") +
                        "VAT or sales tax is not estimated. " +
                        "There are no trade payables: every cost is taken as paid when due, as no supplier payment terms are recorded."])
        ]
    };

}

/** One row of a view: a heading has no figures; a text row has words instead. */
interface ForecastViewRow {
    label: string;
    total?: boolean;
    heading?: boolean;
    /** Words in place of figures ("Not chosen yet"). */
    text?: string;
    values: number[];
}

/** One table of a view, with its own columns: the balance sheet opens with its Opening one. */
export interface ForecastViewTable {
    title: string;
    /** A line under the title, saying what the table is. */
    note?: string;
    columns: string[];
    /** Which columns are a plan year's subtotal (the monthly or quarterly view's "Year 1"). */
    subtotalColumns: number[];
    rows: ForecastViewRow[];
}

/** A table cut to a period and a last plan year. */
interface ForecastView {
    /** The period columns every table shares. */
    columns: string[];
    tables: ForecastViewTable[];
}

/** "Opening (Jan 2027)": the balance sheet before the plan's first month. */
function openingColumn(forecast: Forecast): string {
    return "Opening" + (forecast.months[0] ? " (" + forecast.months[0] + ")" : "");
}

/** One column: plan months [from, to), and whether it is a year's subtotal. */
interface Span {
    label: string;
    from: number;
    to: number;
    subtotal: boolean;
}

/** "Jan – Mar 2027", or "Nov 2026 – Jan 2027" across a year's end. */
function monthRange(forecast: Forecast, from: number, to: number): string {
    const first = forecast.months[from] ?? "";
    const last = forecast.months[to - 1] ?? "";
    const [firstMonth, firstYear] = first.split(" ");
    return firstYear && last.endsWith(" " + firstYear) ? firstMonth + " – " + last : first + " – " + last;
}

/**
 * The forecast as columns, up to and including plan year `untilYear`
 * (1 = the plan's first twelve months):
 * - "monthly": every month, each plan year followed by its subtotal;
 * - "quarterly": every quarter of the plan, each plan year followed by
 *   its subtotal -- or, with `quarterlyYears`, only the first that many
 *   years by quarter and the rest by year (the plan's Year 1 detail);
 * - "annual": every plan year.
 * The statements come in the order they are read (forecastTables),
 * unless `tables` names others.
 */
export function forecastView(
    forecast: Forecast,
    period: ForecastPeriod,
    untilYear: number,
    options: { quarterlyYears?: number; tables?: ForecastTable[] } = {}
): ForecastView {

    const months = Math.min(forecast.months.length, Math.max(1, untilYear) * 12);
    const tables = options.tables ?? forecastTables(forecast);
    const years = Math.ceil(months / 12);

    const yearSpan = (year: number): Span => ({
        label: "Year " + (year + 1) + " (" + forecast.months[year * 12] + " – " + forecast.months[Math.min(months, year * 12 + 12) - 1] + ")",
        from: year * 12,
        to: Math.min(months, year * 12 + 12),
        subtotal: false
    });
    const subtotalSpan = (year: number): Span => ({ ...yearSpan(year), label: "Year " + (year + 1), subtotal: true });
    const stepped = (year: number, step: number, name: (index: number, from: number, to: number) => string): Span[] => {
        const spans: Span[] = [];
        for (let from = year * 12, index = 0; from < Math.min(months, year * 12 + 12); from += step, index++) {
            const to = Math.min(months, from + step, year * 12 + 12);
            spans.push({ label: name(index, from, to), from, to, subtotal: false });
        }
        return spans;
    };

    const spans: Span[] = Array.from({ length: years }, (_, year) => {
        if (period === "monthly") {
            return [...stepped(year, 1, (_index, from) => forecast.months[from]), subtotalSpan(year)];
        }
        if (period === "quarterly" && year < (options.quarterlyYears ?? years)) {
            return [
                ...stepped(year, 3, (index, from, to) => "Q" + (index + 1) + " (" + monthRange(forecast, from, to) + ")"),
                subtotalSpan(year)
            ];
        }
        return [yearSpan(year)];
    }).flat();

    /* A row's figure over a span: a flow adds up; an opening takes the
       first month, a closing the last. A figure under half a cent is
       nothing, never "-$0". */
    const cell = (row: ForecastRow, span: Span): number => {
        const slice = row.values.slice(span.from, span.to);
        const amount = row.kind === "opening" ? slice[0]
            : row.kind === "closing" ? slice[slice.length - 1]
                : slice.reduce((total, value) => total + value, 0);
        return Math.abs(amount ?? 0) < 0.005 ? 0 : amount;
    };

    const columns = spans.map(span => span.label);
    const subtotals = spans.map((span, index) => span.subtotal ? index : -1).filter(index => index >= 0);

    // A line with nothing in it, in any column shown, says nothing:
    // left out, in every table alike. Totals, headings and words stay.
    const says = (row: ForecastViewRow) => row.heading || row.total || row.text !== undefined ||
        row.values.some(amount => Math.abs(amount) > 0.005);

    return {
        columns,
        tables: tables.map(table => ({
            title: table.title,
            ...(table.note ? { note: table.note } : {}),
            columns: table.opening ? [openingColumn(forecast), ...columns] : columns,
            subtotalColumns: subtotals.map(index => index + (table.opening ? 1 : 0)),
            rows: table.rows.map(row => ({
                label: row.label,
                total: row.total,
                heading: row.heading,
                ...(row.text !== undefined ? { text: row.text } : {}),
                values: row.heading || row.text !== undefined
                    ? []
                    : [...(table.opening ? [Math.abs(row.opening ?? 0) < 0.005 ? 0 : row.opening ?? 0] : []),
                        ...spans.map(span => cell(row, span))]
            })).filter(says)
        }))
    };

}

/**
 * A monthly or quarterly forecast table split into one table per plan year, each
 * with its own year subtotal -- so a document never has to lay twelve
 * months of every plan year side by side on one page. A table already
 * covering one plan year (or none) comes back unchanged.
 *
 * Uses the table's own subtotalColumns to find each year's boundary,
 * so the Opening column of a table like the Balance Sheet (present
 * once, before the first year) stays with Year 1 and is not repeated.
 */
export function splitMonthlyTableByYear(table: ForecastViewTable): ForecastViewTable[] {

    if (table.subtotalColumns.length <= 1) {
        return [table];
    }

    let start = 0;

    return table.subtotalColumns.map((end, index) => {
        const slice: ForecastViewTable = {
            title: table.title + ": Year " + (index + 1),
            ...(table.note ? { note: table.note } : {}),
            columns: table.columns.slice(start, end + 1),
            subtotalColumns: [end - start],
            rows: table.rows.map(row => ({
                ...row,
                values: row.heading ? [] : row.values.slice(start, end + 1)
            }))
        };
        start = end + 1;
        return slice;
    });

}

function csvCell(value: string | number): string {
    const text = typeof value === "number" ? (Math.round(value * 100) / 100).toFixed(2) : value;
    return /[",\n]/.test(text) ? "\"" + text.replace(/"/g, "\"\"") + "\"" : text;
}

/**
 * The forecast as a spreadsheet: one block per table, plain numbers
 * (two decimals, no currency symbol) so a spreadsheet can sum them.
 */
export function forecastCsv(
    view: ForecastView,
    heading: { organization: string; currency: string; notes: string[] }
): string {

    const lines: string[] = [];
    const row = (cells: (string | number)[]) => lines.push(cells.map(csvCell).join(","));

    row([heading.organization + ": Financial Forecast"]);
    row(["Amounts in " + (heading.currency || "the organisation's currency")]);
    lines.push("");

    view.tables.forEach(table => {
        row([table.title, ...table.columns]);
        table.rows.forEach(entry => row([entry.label, ...(entry.text !== undefined ? [entry.text] : entry.values)]));
        lines.push("");
    });

    row(["Notes"]);
    heading.notes.forEach(note => row([note]));

    // A byte-order mark, so a spreadsheet opens "£" and "–" correctly.
    return "﻿" + lines.join("\r\n") + "\r\n";

}
