import { SOURCES, type Source } from "../Sources.ts";

/*
    THE COUNTRY LAW BEHIND AN "i" (Interface 9 s8 item 5; owner, 2026-12-15: "References that are related to countries' laws should have those references").
    For a statement of law that holds no figure (figures live in LegalFigures' register, each with its own source), the official page that says it, by the
    Organisation's country. A country with no row gets no reference: the "i" then names no law of its own.
      - income-tax: who pays tax on the business's profit (the owner on their own return, or the company).
      - employer-costs: what an employer pays on top of gross pay (National Insurance, PRSI, payroll taxes, CPP and EI, super, KiwiSaver).
*/
const LAW_SOURCES: Record<"income-tax" | "employer-costs", Record<string, Source>> = {
    "income-tax": {
        GB: SOURCES.ukBusinessStructures,
        IE: SOURCES.ieWhatIsABusiness,
        US: SOURCES.usSingleMemberLlc,
        CA: SOURCES.caSoleProprietorship,
        AU: SOURCES.auBusinessStructuresTax,
        NZ: SOURCES.nzBusinessTaxRates
    },
    "employer-costs": {
        GB: SOURCES.ukEmployerRates,
        IE: SOURCES.iePrsiClassA,
        US: SOURCES.usEmployersTaxGuide,
        CA: SOURCES.caPayrollGuide,
        AU: SOURCES.auSuperGuarantee,
        NZ: SOURCES.nzKiwiSaverEmployer
    }
};

/** The "i"'s reference point for a law in the Organisation's country; none where the app holds no official page for it. */
/** Where the place the business works taxes a sole trader's or partner's profit by its own bands: Scotland's Income Tax (the law by place proposal P4, G7). */
export function incomeTaxOfPlace(country: string, place: string): (string | { title: string; source: Source })[] {
    return country === "GB" && place === "SCT"
        ? ["In Scotland, a sole trader's or partner's Income Tax follows Scotland's own bands and rates.", { title: "Income Tax in Scotland", source: SOURCES.scottishIncomeTax }]
        : [];
}

export function lawReference(law: keyof typeof LAW_SOURCES, country: string): { title: string; source: Source }[] {
    const source = LAW_SOURCES[law][country];
    return source ? [{ title: "Source", source }] : [];
}

/** One official page offered as help: its own title, and the Source it rests on. */
export interface OfficialPage {
    title: string;
    source: Source;
}

/**
 * THE OFFICIAL FORMS & GUIDES FOR THE BOOKS (the bookkeeping proposal B7, s3.5; owner, 2027-01-01 22:23 UTC+2: "each document is for the proper country",
 * "links are just for helping the users, not to obligated them"). Each tax office's own page for each document the books make, by country:
 *   - invoice: what an invoice shows (IE, CA, AU and NZ only for a business registered for the tax; the US has no federal rule);
 *   - records: the records to keep, a company's and a sole trader's where the pages differ;
 *   - tax: the VAT or GST return, for a registered business (a US state sets its own sales tax pages);
 *   - company, self, partners: the year-end return of a company, a sole trader, and (US) a partnership or an LLC with several members;
 *   - agent: the form that lets an accountant or tax agent act for the business (AU: a company only, as the ATO's page leaves out sole traders).
 */
export const BOOKKEEPING_FORMS: Record<string, {
    invoice?: { page: OfficialPage; registeredOnly: boolean };
    records: { company: OfficialPage; self: OfficialPage };
    tax?: OfficialPage;
    company: OfficialPage;
    self: OfficialPage;
    partners?: OfficialPage;
    agent: { page: OfficialPage; companiesOnly: boolean };
}> = {
    GB: {
        invoice: { page: { title: "Invoices: what they must include", source: SOURCES.ukInvoicesMustInclude }, registeredOnly: false },
        records: { company: { title: "Company and accounting records", source: SOURCES.ukCompanyRecords }, self: { title: "Business records if you're self-employed", source: SOURCES.ukSelfEmployedRecords } },
        tax: { title: "VAT Returns", source: SOURCES.ukVatReturns },
        company: { title: "File your accounts and Company Tax Return", source: SOURCES.ukFileAccountsAndTaxReturn },
        self: { title: "Self Assessment tax returns", source: SOURCES.ukSelfAssessmentReturns },
        agent: { page: { title: "Appoint someone to deal with HMRC (form 64-8)", source: SOURCES.ukAppointTaxAgent }, companiesOnly: false }
    },
    IE: {
        invoice: { page: { title: "Information required on a VAT invoice", source: SOURCES.ieVatInvoice }, registeredOnly: true },
        records: { company: { title: "Keeping records", source: SOURCES.ieKeepingRecords }, self: { title: "Keeping records", source: SOURCES.ieKeepingRecords } },
        tax: { title: "VAT returns", source: SOURCES.ieVatReturns },
        company: { title: "Corporation Tax payment and filing (CT1)", source: SOURCES.ieCorporationTaxFiling },
        self: { title: "Filing your tax return (Form 11)", source: SOURCES.ieFilingTaxReturn },
        agent: { page: { title: "Using a tax agent or tax service", source: SOURCES.ieTaxAgent }, companiesOnly: false }
    },
    US: {
        records: { company: { title: "Publication 583, Starting a business and keeping records", source: SOURCES.usPublication583 }, self: { title: "Publication 583, Starting a business and keeping records", source: SOURCES.usPublication583 } },
        company: { title: "Form 1120, the corporation's return", source: SOURCES.usForm1120 },
        self: { title: "Schedule C (Form 1040), also for an LLC with one member", source: SOURCES.usScheduleC },
        partners: { title: "Form 1065, the return of a partnership or an LLC with several members", source: SOURCES.usForm1065 },
        agent: { page: { title: "Form 8821, Tax Information Authorization", source: SOURCES.usForm8821 }, companiesOnly: false }
    },
    CA: {
        invoice: { page: { title: "Documentary requirements for input tax credits", source: SOURCES.caItcDocuments }, registeredOnly: true },
        records: { company: { title: "Where to keep your records, for how long", source: SOURCES.caRecordsLength }, self: { title: "Where to keep your records, for how long", source: SOURCES.caRecordsLength } },
        tax: { title: "How to file a GST/HST return", source: SOURCES.caFileGstHst },
        company: { title: "T2 Corporation Income Tax Return", source: SOURCES.caT2 },
        self: { title: "T2125 Statement of Business or Professional Activities", source: SOURCES.caT2125 },
        agent: { page: { title: "Authorize a representative (online, or Form AUT-01)", source: SOURCES.caAuthorizeRepresentative }, companiesOnly: false }
    },
    AU: {
        invoice: { page: { title: "What your invoice needs to include", source: SOURCES.auTaxInvoice }, registeredOnly: true },
        records: { company: { title: "Record-keeping rules for business", source: SOURCES.auRecordKeeping }, self: { title: "Record-keeping rules for business", source: SOURCES.auRecordKeeping } },
        tax: { title: "How to lodge your BAS", source: SOURCES.auLodgeBas },
        company: { title: "Lodging a tax return for your business", source: SOURCES.auIncomeTaxReturn },
        self: { title: "Lodging a tax return for your business", source: SOURCES.auIncomeTaxReturn },
        agent: { page: { title: "How to nominate your registered agent", source: SOURCES.auNominateAgent }, companiesOnly: true }
    },
    NZ: {
        invoice: { page: { title: "How taxable supply information for GST works", source: SOURCES.nzTaxableSupplyInformation }, registeredOnly: true },
        records: { company: { title: "Record keeping", source: SOURCES.nzRecordKeeping }, self: { title: "Record keeping", source: SOURCES.nzRecordKeeping } },
        tax: { title: "File your GST return", source: SOURCES.nzFileGstReturn },
        company: { title: "Companies income tax return (IR4)", source: SOURCES.nzCompanyReturn },
        self: { title: "Individual income tax return (IR3)", source: SOURCES.nzIndividualReturn },
        agent: { page: { title: "Getting someone to act on my behalf", source: SOURCES.nzActOnBehalf }, companiesOnly: false }
    }
};
