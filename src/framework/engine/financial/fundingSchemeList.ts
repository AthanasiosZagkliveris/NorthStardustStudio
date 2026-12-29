/* Part of FinancialModel.ts: the funding schemes themselves, with no other part of the engine, so the nightly sources check (tools/scripts/figures/sources.mjs)
   reads them as they are. */

import { type SourceId } from "../Sources.ts";

export interface SchemeFacts {
    country: string;
    legalForm: string;
    /** Whole months the business has traded at the plan's first month; 0 when it has not opened yet. */
    tradingMonths: number;
    /** The most people paid in any month: founders and staff. */
    people: number;
    /** The first twelve months' revenue. */
    firstYearRevenue: number;
}

interface SchemeRule {
    /** Whether the answers meet it; null when the app cannot tell, which makes it a check. */
    met: (facts: SchemeFacts) => boolean | null;
    /** What it asks, as the scheme says it. */
    rule: string;
    /** What to change when it is not met; for a check, what to make sure of. */
    change: string;
}

interface FundingScheme {
    id: string;
    country: string;
    name: string;
    /** What it gives, one line: "Loan up to £25,000 a person". */
    gives: string;
    rules: SchemeRule[];
    source: SourceId;
    /** The scheme's own page that gives its amount, where the eligibility page gives the rules alone. */
    amountSource?: SourceId;
}

/** A company that issues shares: what SEIS and EIS invest in. */
const SHARES_FORM = /Limited by Shares/;
/** A business that can sell shares or other securities: not a sole proprietor or a general partnership. */
const NO_SECURITIES_FORM = /^(Sole Proprietorship|Sole Trader|Sole Proprietor|General Partnership|Partnership)$/;

const check = (rule: string, change: string): SchemeRule => ({ met: () => null, rule, change });

export const FUNDING_SCHEMES: readonly FundingScheme[] = [
    {
        id: "gb-start-up-loan", country: "GB", name: "Start Up Loan", gives: "Loan of £500 to £25,000 a person, 7.5% a year",
        source: "startUpLoanEligibility",
        rules: [
            { met: facts => facts.tradingMonths < 60, rule: "The business has traded fully for less than 5 years, or is about to start.", change: "Only for a business trading less than 5 years" },
            check("Each person who borrows is 18 or over and lives in the UK.", "Each borrower 18 or over, living in the UK"),
            check("The lender checks each borrower's credit.", "Each borrower passes a credit check")
        ]
    },
    {
        id: "gb-seis", country: "GB", name: "Seed Enterprise Investment Scheme", gives: "Investors' tax relief on up to £250,000 of shares",
        source: "seisEligibility",
        rules: [
            { met: facts => SHARES_FORM.test(facts.legalForm), rule: "A company that issues shares, established in the UK.", change: "Form a company limited by shares" },
            { met: facts => facts.tradingMonths <= 36, rule: "Its trade has run for 3 years or less.", change: "Only for a trade under 3 years old" },
            { met: facts => facts.people < 25, rule: "Fewer than 25 full time employees.", change: "Fewer than 25 people" },
            check("Gross assets of £350,000 or less when the shares are issued.", "Gross assets £350,000 or less"),
            check("Not controlled by another company.", "Not controlled by another company")
        ]
    },
    {
        id: "gb-eis", country: "GB", name: "Enterprise Investment Scheme", gives: "Investors' tax relief on up to £10 million a year",
        source: "eisEligibility",
        rules: [
            { met: facts => SHARES_FORM.test(facts.legalForm), rule: "A company that issues shares, established in the UK.", change: "Form a company limited by shares" },
            { met: facts => facts.tradingMonths <= 84, rule: "Within 7 years of its first sale.", change: "Only within 7 years of the first sale" },
            { met: facts => facts.people < 250, rule: "Fewer than 250 full time employees.", change: "Fewer than 250 people" },
            check("Gross assets of £30 million or less before the shares are issued.", "Gross assets £30 million or less")
        ]
    },
    {
        id: "ie-microfinance", country: "IE", name: "Microfinance Ireland", gives: "Loan up to €50,000, no security asked",
        source: "microfinanceIreland",
        rules: [
            { met: facts => facts.people < 10, rule: "Fewer than 10 full time employees.", change: "Fewer than 10 people" },
            { met: facts => facts.firstYearRevenue < 2000000, rule: "Turnover of less than €2 million a year.", change: "Turnover under €2 million a year" },
            check("The business finds it hard to borrow from a bank.", "Hard to borrow from a bank")
        ]
    },
    {
        id: "us-sba-microloan", country: "US", name: "SBA Microloan", gives: "Loan up to $50,000, repaid within 7 years",
        source: "sbaMicroloans",
        rules: [
            check("A small business run for profit, through an SBA approved lender near it.", "An SBA approved lender near you")
        ]
    },
    {
        id: "us-reg-cf", country: "US", name: "Regulation Crowdfunding", gives: "Up to $5 million a year from the public",
        source: "secRegulationCrowdfunding",
        rules: [
            { met: facts => !NO_SECURITIES_FORM.test(facts.legalForm), rule: "A business that sells shares or other securities.", change: "Form an LLC or a corporation" },
            check("Through an SEC registered funding portal or broker dealer.", "An SEC registered funding portal")
        ]
    },
    {
        id: "ca-futurpreneur", country: "CA", name: "Futurpreneur", gives: "Loan up to $75,000 with a mentor",
        source: "futurpreneurEligibility",
        amountSource: "futurpreneurStartup",
        rules: [
            { met: facts => facts.tradingMonths <= 24, rule: "Not open yet, or open full time for 24 months or less.", change: "Only for a business open 24 months or less" },
            check("Each founder is 18 to 39, a Canadian citizen or permanent resident living in Canada.", "Each founder 18 to 39, living in Canada"),
            check("The founders own more than half of the business.", "Founders own more than half")
        ]
    }
];
