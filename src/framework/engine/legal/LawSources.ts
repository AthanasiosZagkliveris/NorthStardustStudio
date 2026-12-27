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
