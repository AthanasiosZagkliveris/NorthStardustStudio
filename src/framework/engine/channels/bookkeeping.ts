/**
 * THE BOOKKEEPING CARD'S "i", TAILORED TO THE ORGANISATION (the bookkeeping proposal B2, B6 and B7; owner, 2027-01-01 22:34 UTC+2: "Make sure that even the i are
 * tailored to the organisation"; Specifications, the channels, "The Bookkeeping card").
 *
 * Every line reads the Organisation's own answers (country, legal form, business code, channels, registration, forecast and cards), and a line with nothing to
 * read for this business is left out (Questions 2 s3.1). The names come from the app's own lists: the tax by country, the tax office, the return by country and
 * legal form, the threshold and the records rule from the figures register (LegalFigures.ts), the official pages from LawSources.ts.
 */
import type { Source } from "../Sources.ts";
import { figureOn, legalFigure } from "../legal/LegalFigures.ts";
import { COMPANY_FORM } from "../legal/LegalFacts.ts";
import { BOOKKEEPING_FORMS, type OfficialPage } from "../legal/LawSources.ts";
import { businessChannelCategoryLabel } from "../businessFoundation/channelCategories.ts";
import { SOURCES } from "../Sources.ts";
import { subchannelList } from "./channelActivities.ts";

/** What the Bookkeeping card's "i" reads. */
export interface BookkeepingFacts {
    country: string;
    legalForm: string;
    /** How many founders the Legal Entity names (a US LLC with several members files as a partnership). */
    founders: number;
    /** Registered for the country's VAT, GST or sales tax (the Legal Entity's tax answer). */
    registered: boolean;
    /** The forecast month the sales pass the threshold, while not registered (consumptionTaxDayOf); null where none is passed or the country holds none. */
    threshold: { tax: string; threshold: string; month: string; registerBy: string } | null;
    /** The subchannels the card stands for: their category and name (channelActivitySources, "A8"). */
    subchannels: readonly { category: string; name: string }[];
    /** A payroll runs: paid staff, or a company paying its founders (runsPayroll). */
    payroll: boolean;
    /** Stock is held (a Physical product is sold). */
    stock: boolean;
    /** An equipment card stands (depreciated each year). */
    equipment: boolean;
    /** The Organisation's business codes. */
    codes: readonly string[];
}

/** The lines of the three "i". */
interface BookkeepingHelp {
    /** What the books are: the offices their returns go to. */
    what: string;
    /** The work, one sentence a part. */
    work: string[];
    /** The forecast month the sales pass the threshold, while not registered. */
    threshold?: string;
    watch: { lead: string; text: string };
    /** How long the records are kept, and the page that says it. */
    records?: { text: string; source: Source };
    /** The official pages offered as help. */
    forms: OfficialPage[];
    /** The Resources "i": what its channels need, then the other common ones. */
    resources: { channels: string[]; common: string[] };
    /** The Team "i": the other common ones, and the page behind a country's own rule. */
    team: { common: string[]; source?: Source };
}

/** The tax office a sole trader's return goes to, and a company's where it files elsewhere too. */
const OFFICES: Record<string, { self: string; company: string }> = {
    GB: { self: "HMRC", company: "HMRC and Companies House" },
    IE: { self: "Revenue", company: "Revenue and the CRO" },
    US: { self: "the IRS", company: "the IRS" },
    CA: { self: "the CRA", company: "the CRA" },
    AU: { self: "the ATO", company: "the ATO" },
    NZ: { self: "Inland Revenue", company: "Inland Revenue" }
};

/** The return a registered business prepares, with the office and its period (the proposal s3.3). */
const TAX_RETURN: Record<string, string> = {
    GB: "Prepare the VAT Return for HMRC each quarter.",
    IE: "Prepare the VAT return for Revenue every two months.",
    US: "Prepare each sales tax return for the state in its filing period.",
    CA: "Prepare the GST/HST return for the CRA in its reporting period.",
    AU: "Prepare the BAS for the ATO each quarter.",
    NZ: "Prepare the GST return for Inland Revenue in its filing period."
};

/** The payments a payroll sends, by the office they go to. */
const PAYROLL_OFFICE: Record<string, string> = { GB: "HMRC", IE: "Revenue", US: "the IRS and the state", CA: "the CRA", AU: "the ATO", NZ: "Inland Revenue" };

/** A business code of bookkeeping or accounting (SIC 6920, NACE 69.20, NAICS 5412, ANZSIC 6932): the business keeps books itself, so no bookkeeper is named. */
const BOOKKEEPING_CODE = /^(?:M?6920|5412|M?6932)/;

/** A company: its money is the company's, whatever the country (Watch out, bank account). */
const isCompany = (form: string) => COMPANY_FORM.test(form);
/** A company that files a company's year-end return: an LLP, an LLC or an LTC files through its members. */
const filesAsCompany = (form: string) => isCompany(form) && !/\((?:LLP|LLC|LTC)\)/.test(form);

/** The subchannels of one Direct Payment option (or a named method), by name. */
const named = (subchannels: BookkeepingFacts["subchannels"], names: readonly string[]) => subchannels.some(entry => names.includes(entry.name));

/** The records rule of the country and legal form, from the figures register (Research 25 F35). */
function recordsOf(country: string, form: string, today: Date): { text: string; source: Source } | undefined {
    const company = isCompany(form);
    if (country === "GB" && !company) {
        const years = figureOn<number>("records-years-self", "GB", today)?.value;
        const row = legalFigure("records-years-self", "GB");
        return years && row ? { text: "Keep the records for at least " + years + " years after the 31 January deadline of their tax year.", source: row.source } : undefined;
    }
    const row = legalFigure("records-years", country);
    const value = figureOn<number | { business: number; company: number }>("records-years", country, today)?.value;
    if (!row || value === undefined) {
        return undefined;
    }
    if (typeof value === "object") {
        return {
            text: company ? "Keep the records for " + value.company + " years: the ATO asks for " + value.business + ", ASIC for " + value.company + "." : "Keep the records for " + value.business + " years.",
            source: row.source
        };
    }
    const text: Record<string, string> = {
        GB: "Keep the records for " + value + " years from the end of the financial year.",
        IE: "Keep the records for " + value + " years.",
        US: "Keep the records for " + value + " years from the day you file, longer in the cases the IRS names.",
        CA: "Keep the records for " + value + " years from the end of the tax year they relate to.",
        NZ: "Keep the records for at least " + value + " tax years."
    };
    return text[country] ? { text: text[country], source: row.source } : undefined;
}

/** The official pages the Organisation's answers call for (the proposal s5.3): its own country, its legal form's rows, the tax row once registered. */
function formsOf(facts: BookkeepingFacts): OfficialPage[] {
    const pages = BOOKKEEPING_FORMS[facts.country];
    if (!pages) {
        return [];
    }
    const form = facts.legalForm;
    const company = isCompany(form);
    const yearEnd = filesAsCompany(form)
        ? pages.company
        : pages.partners && (/Partnership/.test(form) || (/\(LLC\)/.test(form) && facts.founders > 1))
            ? pages.partners
            : pages.self;
    return [
        ...(pages.invoice && (facts.registered || !pages.invoice.registeredOnly) ? [pages.invoice.page] : []),
        company ? pages.records.company : pages.records.self,
        ...(pages.tax && facts.registered ? [pages.tax] : []),
        yearEnd,
        ...(pages.agent.companiesOnly && !company ? [] : [pages.agent.page])
    ].filter((page, at, all) => all.findIndex(other => other.source === page.source) === at);
}

/** Every line of the Bookkeeping card's three "i", for this Organisation. `today` dates the register's figures. */
export function bookkeepingHelp(facts: BookkeepingFacts, today: Date = new Date()): BookkeepingHelp {
    const { country, legalForm: form, subchannels } = facts;
    const company = isCompany(form);
    const office = OFFICES[country];
    const what = office
        ? filesAsCompany(form) ? "The books every return to " + office.company + " is made from." : "The books your tax return to " + office.self + " is made from."
        : "The books every tax return is made from.";
    const payments = subchannels.filter(entry => businessChannelCategoryLabel(entry.category.trim()) === "Direct Payment");
    const marketplaces = subchannels.filter(entry => businessChannelCategoryLabel(entry.category.trim()) === "Marketplace").map(entry => entry.name);
    const card = named(payments, ["Card"]);
    const cash = named(payments, ["Cash"]);
    const billed = payments.some(entry => !["Card", "Cash"].includes(entry.name));
    const work = [
        "Record every sale and cost, keep the receipts, pay the bills, and match the bank statement to the books.",
        ...(billed ? ["Send invoices and payment links, and chase late payers."] : []),
        ...(card ? ["Match the card payouts to the sales."] : []),
        ...(cash ? ["Bank the cash takings."] : []),
        ...(marketplaces.length > 0 ? ["Match each " + subchannelList(marketplaces) + " payout to its sales and fees."] : []),
        ...(facts.payroll ? ["Record each payroll: the pay, the tax and contributions withheld, and the payments to " + (PAYROLL_OFFICE[country] ?? "the tax office") + "."] : []),
        ...(facts.registered && TAX_RETURN[country]
            ? [TAX_RETURN[country]]
            : ["GB", "IE", "CA", "AU", "NZ"].includes(country) ? ["Check the last 12 months' sales against the threshold."] : []),
        ...yearly(facts.stock, facts.equipment, company)
    ];
    const payouts = [...marketplaces, ...(card ? ["the card reader"] : [])];
    const software = country === "GB" && facts.registered ? "Accounting software that works with Making Tax Digital for VAT" : "Accounting software";
    const bookkeeper = facts.codes.some(code => BOOKKEEPING_CODE.test(code.replace(/[.\s]/g, "")));
    return {
        what,
        work,
        ...(facts.threshold && !facts.registered
            ? { threshold: "The sales pass the " + facts.threshold.tax + " threshold of " + facts.threshold.threshold + " in " + facts.threshold.month + ": register by " + facts.threshold.registerBy + "." }
            : {}),
        watch: company
            ? { lead: "The company's own money", text: "keep it in the company's own bank account, and record each payment to you as pay, a dividend or a loan." }
            : { lead: "The business's own money", text: "keep it in its own bank account, apart from your own." },
        ...(recordsOf(country, form, today) ? { records: recordsOf(country, form, today)! } : {}),
        forms: formsOf(facts),
        resources: {
            channels: payouts.length > 0 ? ["The payout reports from " + subchannelList(payouts)] : [],
            common: [software, company ? "A business bank account in the company's name" : "A business bank account"]
        },
        team: bookkeeper
            ? { common: [] }
            : country === "AU"
                ? { common: ["A registered BAS or tax agent"], source: SOURCES.auTpbRegistration }
                : { common: ["A bookkeeper or accountant"] }
    };
}

/** The once-a-year part: the stock count, the equipment list, a company's payments to its owners. */
function yearly(stock: boolean, equipment: boolean, company: boolean): string[] {
    const parts = [
        ...(stock ? ["count the stock"] : []),
        ...(equipment ? ["update the list of equipment for depreciation"] : []),
        ...(company ? ["record the owners' pay, dividends and loans"] : [])
    ];
    return parts.length === 0 ? [] : ["Once a year: " + subchannelList(parts) + "."];
}
