/* Part of FinancialFoundationEditor.tsx (moved out as it was, 2026-11-11: the owner, "can you do them all?"; FinancialFoundationEditor.tsx imports it). */

import { type FundingCategory } from "../../../framework/engine/financial/FinancialModel.ts";
import { type InfoPoint } from "../fields/InfoNote.tsx";
import { SOURCES } from "../../../framework/engine/Sources.ts";

/* ==========================================================
   What the page says
========================================================== */

export const explain = (list: readonly { label: string; explanation: string }[]): InfoPoint[] =>
    list.map(entry => ({ title: entry.label, text: entry.explanation }));

/** The distinctions the specification asks the "i" controls to make. */
const DEFINITIONS = {
    cost: { title: "Cost", text: "Money the organisation needs to spend." },
    need: { title: "Funding Need", text: "Money the organisation needs to obtain to support its financial requirements." },
    capital: { title: "Capital", text: "Money contributed to the organisation, particularly by founders or investors." },
    funding: { title: "Funding", text: "Financial resources provided by another source to support the organisation." },
    loan: { title: "Loan", text: "Borrowed money that creates a repayment obligation." },
    revenue: { title: "Revenue", text: "Money generated through the organisation's Offerings. Capital and funding are not revenue." },
    gap: { title: "Funding Gap", text: "The amount of identified financial requirement not covered by available or confirmed financing." },
    runway: { title: "Financial Runway", text: "The estimated period for which available financial resources can support the organisation under current assumptions." }
};

/** The loan payment formula, the "i" beside the repayment figure. */
/** The funding card's Status, a line after the statuses (moved from the Funding tile's "i", owner, 2026-12-16; Interface 9 s3.7). */
export const FUNDING_STATUS_NOTE = "Expected, confirmed and available money are different: only money that has arrived counts as money the organisation has.";

export const LOAN_PAYMENT_HELP: InfoPoint[] = [
    {
        title: "Formula",
        text: "Payment = P × r ÷ (1 − (1 + r)^−n) (annuity); equal-principal: P ÷ n plus interest"
    },
    "A fixed payment that covers interest and repays the loan over n periods; r is the interest rate for one period (for monthly payments, the monthly rate).",
    { title: "Source", source: SOURCES.loanRepayment }
];

/** The interest-only months before the first repayment, its "i". */
export const LOAN_PRE_INTEREST_HELP: InfoPoint[] = [
    { title: "Formula", text: "Interest = Principal × Rate × Time" },
    "Interest on the amount borrowed only, without compounding.",
    { title: "Source", source: SOURCES.simpleInterest }
];

export const SECTIONS = {
    // (THE COST OF EACH OFFERING (Questions 20, 15.2; owner, 2026-11-21 00:56 UTC+2): the totals, then each Offering's sale against its costs; every cost in full is the
    // Inventory's and the Financial Plan's.)
    costs: {
        title: "Costs",
        instructions: [
            // (It names every part of the dialog (owner, 2026-12-16: "be careful with the help text"): the launch budget, the running costs, the largest, how they are shared, each Offering's cost.)
            "Read the Launch budget, the Running costs a month and both by group, the Largest expenses, how the running costs are shared, and the Cost of each Offering.",
            "The costs come from the Legal Entity and Infrastructure & Capability; to change one, change it where it was recorded. Every cost in full is in the Inventory and the Workbook's Financial Plan."
        ],
        info: [
            DEFINITIONS.cost,
            "The running costs that serve one Offering alone are its own; the rest are shared by the founders' and staff's delivery hours each sale takes."
        ] as InfoPoint[]
    },
    need: {
        title: "Funding Need",
        instructions: [
            "Check what has to be financed, calculated from the costs: how much, for what purpose, and when."
        ],
        info: [
            DEFINITIONS.need,
            "A need can be one amount by one date, or several amounts over time."
        ] as InfoPoint[]
    },
    // (THE SURVIVAL BUDGET (Questions 20 s18; owner, 2026-12-14): what each owner needs from the business a month, as Start Up Loans' Personal Survival Budget asks.)
    survival: {
        title: "Survival Budget",
        instructions: [
            "Work out the least each owner needs from the business a month to live on."
        ],
        info: [
            "A lender in the UK asks for it with a loan: Start Up Loans calls it a Personal Survival Budget.",
            "Living expenses start at the least the government counts to live on in the Organisation's country (in the UK, the Universal Credit standard allowance); Living Costs' \"i\" names the figure."
        ] as InfoPoint[]
    },
    funding: {
        title: "Capital & Funding",
        instructions: [
            // (How certain, when it arrives and what it obliges are the card's Status, When It Arrives and Loan Terms or Equity, each with its own "i": owner, 2026-12-16; Interface 9 s3.7.)
            "Read the Total Funding Need, and record the money that covers it under Founders' Capital, External and Other.",
            "Where they apply, What Funders Check and Funding You Can Apply For follow."
        ],
        info: [
            DEFINITIONS.capital,
            DEFINITIONS.funding,
            DEFINITIONS.loan,
            DEFINITIONS.revenue
        ] as InfoPoint[]
    },
    position: {
        title: "Financial Position",
        instructions: [
            "Read the financial picture calculated from Costs, Funding Need and Capital & Funding: is your organisation covered, and for how long?"
        ],
        info: [
            DEFINITIONS.gap,
            DEFINITIONS.runway,
            "Every figure here is an estimate based on the information entered, not financial advice."
        ] as InfoPoint[]
    }
};

export const CATEGORY_INFO: Record<FundingCategory, InfoPoint[]> = {
    external: [
        { title: "Non-repayable", text: "Grants, subsidies and awards: nothing to repay, though often with conditions." },
        { title: "Equity", text: "Investment in exchange for a share of ownership." },
        { title: "Debt", text: "Loans and credit that must be repaid, with interest." }
    ],
    other: ["Reward crowdfunding, friends & family, in-kind contributions, funds your organisation already holds and other arrangements."]
};
