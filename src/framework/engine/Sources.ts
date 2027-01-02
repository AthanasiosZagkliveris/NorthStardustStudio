/**
 * Every reference the app shows -- the "Source:" and "Based on:"
 * links in an "i" note today; help text, document notes, the
 * glossary and checklists later -- is a `Source` from this module,
 * and every one of them must come from an ACCEPTED SOURCE.
 *
 * THE RULE (user rule, 2026-09-29):
 *
 *   Accept -- official government and regulator sites (sba.gov,
 *   irs.gov, sec.gov, investor.gov, consumerfinance.gov, bls.gov,
 *   census.gov, gov.uk including HMRC and Companies House,
 *   europa.eu, national statistics offices, central banks); official
 *   standard setters (IFRS Foundation, FASB, W3C); universities and
 *   their business schools, libraries, law institutes, extension
 *   and small-business-development centres (.edu, .ac.uk and their
 *   equivalents, e.g. Cornell LII); official professional bodies
 *   (AICPA, ACCA, ICAEW, CIMA). SCORE only as an SBA resource
 *   partner page with an identifiable organisation. University-hosted
 *   open textbooks (OpenStax at Rice University) only where the page
 *   names its academic author(s).
 *
 *   Reject -- open-edit or anonymous sources (Wikipedia, forums,
 *   Q&A), content farms, marketing blogs, vendor sites, and
 *   commercial explainer or training sites (Corporate Finance
 *   Institute, Wall Street Prep, WallStreetMojo, Investopedia,
 *   Klipfolio, Umbrex, ...).
 *
 * A domain on the list is necessary, not sufficient: the page itself
 * must be the organisation's own (an .edu subdomain can host a
 * student blog or a spam page) and must support the exact wording
 * it is cited for. Check both before adding a `Source`, and record
 * the date in `checked`.
 *
 * Sources.test.ts scans every source file and content Markdown for
 * external URLs and fails on any whose domain is not accepted here;
 * the few URLs that are not references (XML namespaces, the local
 * dev server) are listed there, each with its reason.
 */

/**
 * One reference, as the reader sees it and as it was verified.
 *
 * Every reference is written in the HARVARD style (Cite Them Right, the
 * style most UK universities teach): in the text, the author and year
 * ("(Gupta et al., 2006)", `harvardCitation`); in the reference list and
 * in an "i" note, the full reference (`harvardReference`):
 *
 *   Author (Year) Title. Available at: URL (Accessed: 1 October 2026).
 *   Author (Year) 'Part', in Book. Place: Publisher. Available at: ...
 *   Author (Year) 'Article', Journal, 9(2), pp. 139-155. Available at: ...
 *
 * The title of the work that stands on its own is marked as the work's
 * title (the page or book itself, or the book or journal a part is in)
 * and drawn upright: no italics in the app (Design 2 s16, "Reading for
 * everyone"); its place in the reference names it.
 */
export interface Source {

    /**
     * Who wrote it, as Harvard lists them: people as "Surname, I." in the
     * order the work gives ("Franklin, M.", "Graybeal, P."), or one
     * organisation that is the author ("Companies House").
     */
    authors: readonly string[];

    /** The authors edited the work rather than wrote it: "(eds)". */
    editors?: boolean;

    /** The year it was published or last updated, as the page shows it; "n.d." when it shows none. */
    year: string;

    /** The page's own title, as the publisher gives it (a part, when `in` names the work it is part of). */
    title: string;

    /** The work the title is part of: a book (with `inBook`), a journal, a series or a website. */
    in?: string;

    /** `in` is a book: "in Book" (a chapter of it), not "Journal" (an article in it). */
    inBook?: boolean;

    /** What follows the title: place and publisher of a book, or volume, issue and pages of an article. */
    details?: string;

    /** Who publishes it, spelled out ("U.S. Small Business Administration"). */
    publisher: string;

    url: string;

    /** The date the page was last opened and found to support the note (YYYY-MM-DD): the reference's "Accessed" date. */
    checked: string;

}

/**
 * Host endings accepted as a class: a government, a university or
 * an academic network, in the United States and its equivalents
 * elsewhere (gov.uk, ac.uk, edu.au, gov.au, ...: a `gov`, `edu` or
 * `ac` label directly before a two-letter country code).
 */
const ACCEPTED_TOP_LABELS = ["gov", "edu"];
const ACCEPTED_COUNTRY_SECOND_LABELS = ["gov", "edu", "ac", "govt"];

/**
 * Named domains accepted one by one: official bodies whose domains
 * the classes above do not cover. Each entry names who it is.
 */
const ACCEPTED_DOMAINS = [
    "europa.eu",          // European Union institutions, incl. Eurostat
    "w3.org",             // W3C, the standard setter for WCAG
    "ifrs.org",           // IFRS Foundation
    "fasb.org",           // Financial Accounting Standards Board
    "aicpa-cima.com",     // AICPA and CIMA
    "aicpa.org",          // American Institute of CPAs
    "accaglobal.com",     // ACCA
    "icaew.com",          // ICAEW
    "openstax.org",       // OpenStax, Rice University: author-named open textbooks only
    "oecd.org",           // OECD, intergovernmental statistics
    "ecb.europa.eu",      // European Central Bank (also covered by europa.eu)
    "bankofengland.co.uk", // Bank of England
    "ontario.ca",         // Government of Ontario (its e-Laws)
    "un.org",             // United Nations, incl. its Statistics Division
    "canada.ca",          // Government of Canada (incl. Corporations Canada, ised-isde.canada.ca; Questions 10)
    "ccpc.ie",            // Competition and Consumer Protection Commission, Ireland's product safety authority (Questions 10, section 8)
    "cro.ie",             // Companies Registration Office, Ireland (Questions 10)
    "revenue.ie",         // Revenue, Ireland's tax authority (Questions 10)
    "revenuquebec.ca",    // Revenu Québec, Quebec's tax authority (the QST; the law by place proposal P2)
    "gov.wales",          // the Welsh Government (Business Wales; the law by place proposal P4)
    "labourcourt.ie",     // the Labour Court, Ireland's body that sets the Employment Regulation Orders (sector pay; the law by place proposal P6)
    "gov.scot",           // the Scottish Government (the Agricultural Wages (Scotland) Order; the law by place proposal P4)
    "mygov.scot",         // the Scottish Government's public services site (non-domestic rates relief; the law by place proposal P4)
    "irishstatutebook.ie", // Irish Statute Book, the Office of the Attorney General's official text of Irish Acts (the Hallmarking Act 1981; Questions 10, section 9)
    "dataprotection.ie",  // Ireland's Data Protection Commission (children online, Questions 10 s10)
    "ico.org.uk",         // Information Commissioner's Office, the UK data protection regulator (Questions 10)
    "floridarevenue.com", // Florida Department of Revenue, the state's tax authority (UsStates.ts; Questions 10)
    // The Canadian provinces' and territories' own governments (their minimum wages, LegalFigures.ts; Research 25):
    "alberta.ca",         // Government of Alberta
    "gov.bc.ca",          // Province of British Columbia (incl. news.gov.bc.ca)
    "gov.mb.ca",          // Government of Manitoba
    "gnb.ca",             // Government of New Brunswick
    "gov.nl.ca",          // Government of Newfoundland and Labrador (incl. its statistics agency, stats.gov.nl.ca)
    "assembly.nl.ca",     // House of Assembly of Newfoundland and Labrador, its consolidated statutes (the Labour Standards Act's breaks; legal/BreakRules.ts, Research 27 s5.3)
    "worksafenb.ca",      // WorkSafeNB, New Brunswick's statutory workplace health, safety and employment standards body (breaks; legal/BreakRules.ts, Research 27 s5.3)
    "novascotia.ca",      // Province of Nova Scotia (incl. news.novascotia.ca)
    "gov.nt.ca",          // Government of the Northwest Territories
    "gov.nu.ca",          // Government of Nunavut
    "princeedwardisland.ca", // Government of Prince Edward Island
    "cnesst.gouv.qc.ca",  // CNESST, Québec's labour standards body
    "saskatchewan.ca",    // Government of Saskatchewan
    "yukon.ca",           // Government of Yukon
    "justice.gc.ca",      // Department of Justice Canada, its consolidated Acts (laws-lois.justice.gc.ca; Research 25)
    "bankofcanada.ca",    // Bank of Canada, the central bank (its inflation forecast; LegalFigures.ts, Research 25)
    "cso.ie",             // Central Statistics Office, Ireland's national statistics office (NACE; LegalFigures.ts, Research 25)
    "statcan.gc.ca",      // Statistics Canada, the national statistics office (NAICS Canada; LegalFigures.ts, Research 25)
    "startuploans.co.uk", // Start Up Loans, the British Business Bank's programme, owned by the UK government (what funders check; Questions 20 s21)
    "acc.co.nz",          // ACC, the Accident Compensation Corporation, New Zealand's Crown entity for injury cover (its levy rates; legal/LegalFigures.ts, Research 25 F25)
    "workplacerelations.ie", // Workplace Relations Commission, Ireland's statutory employment rights body (annual leave; LegalFigures.ts, Questions 19 s4.8)
    "hsa.ie",             // Health and Safety Authority, Ireland's state workplace safety regulator (machine installing and first use; legal/MachineInstallation.ts)
    "cru.ie",             // Commission for Regulation of Utilities, Ireland's energy and water regulator (water connections; legal/MachineInstallation.ts)
    "water.ie",           // Uisce Éireann, Ireland's national water utility, a state body that licenses trade effluent (legal/MachineInstallation.ts)
    "lawreform.ie",       // Law Reform Commission, Ireland's state body that publishes the revised Acts and regulations (legal/MachineInstallation.ts)
    "tssa.org",           // Technical Standards and Safety Authority, Ontario's delegated safety regulator for pressure vessels (legal/MachineInstallation.ts)
    "toronto.ca",         // City of Toronto, the city government (its backflow by-law; legal/MachineInstallation.ts)
    "sydneywater.com.au", // Sydney Water, the NSW Government's statutory water corporation that sets its network's backflow and trade waste rules (legal/MachineInstallation.ts)
    "watercare.co.nz",    // Watercare, Auckland Council's water organisation that runs its backflow and trade waste rules (legal/MachineInstallation.ts)
    "nmonesource.com",           // NMOneSource, the New Mexico Compilation Commission's official New Mexico Statutes: a state fee set in the statute (UsStates.ts)
    "futurpreneur.ca",           // Futurpreneur Canada, the Government of Canada-funded lender: its eligibility and Startup Program pages (funding you can apply for, Questions 20 s27; a loan card's conditions)
    "epub.uni-regensburg.de",    // the University of Regensburg's own repository: a country whose universities have no label of their own (Fink and Graf, 2018)
    "digitalcollection.zhaw.ch", // the Zurich University of Applied Sciences' own repository (Zumstein, Oswald and Brauer, 2022)
    "torontomu.ca", "utoronto.ca"               // Toronto Metropolitan University, its calendar of religious observances: the festival dates set each year (legal/YearPeriods.ts)
];

/** The host of a URL, lower-cased and without "www."; empty when it is not a URL. */
export function hostOf(url: string): string {
    try {
        return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
        return "";
    }
}

/** Whether a host is an accepted source's (see the rule above). */
export function isAcceptedHost(host: string): boolean {

    if (!host) {
        return false;
    }

    const labels = host.split(".");
    const last = labels[labels.length - 1];
    const secondLast = labels[labels.length - 2];

    if (ACCEPTED_TOP_LABELS.includes(last)) {
        return true;
    }

    // (A US state government's own namespace, state.<state>.us: the Colorado, Massachusetts and Texas Secretaries of State; UsStates.ts, Questions 10.)
    if (last === "us" && secondLast && secondLast.length === 2 && labels[labels.length - 3] === "state") {
        return true;
    }

    if (last.length === 2 && secondLast && ACCEPTED_COUNTRY_SECOND_LABELS.includes(secondLast)) {
        return true;
    }

    return ACCEPTED_DOMAINS.some(domain => host === domain || host.endsWith("." + domain));

}

/**
 * Journal articles accepted one by one under the journal rule (Research 1 s2.1, owner 2026-12-28 14:36 UTC+2): peer reviewed, run by a university or a
 * professional body, its authors, funding and data years stated, its figure read in the study itself, its purpose named, and another study agreeing.
 */
const ACCEPTED_ARTICLES = [
    "https://journals.sagepub.com/doi/10.1177/00222429261488054", // Yuen, Townsend and Tsiros (2026), Journal of Marketing (American Marketing Association)
    "https://pubsonline.informs.org/doi/10.1287/mksc.1030.0052" // Bawa and Shoemaker (2004), Marketing Science (INFORMS), the ways that fit (B11)
];

/** Whether a URL points at an accepted source. */
export function isAcceptedUrl(url: string): boolean {
    return url.startsWith("https://") && (isAcceptedHost(hostOf(url)) || ACCEPTED_ARTICLES.includes(url));
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-10-01" as Harvard writes an accessed date: "1 October 2026". */
export function harvardDate(iso: string): string {
    const [year, month, day] = iso.split("-").map(Number);
    return day + " " + MONTHS[month - 1] + " " + year;
}

/** A person ("Franklin, M.") rather than an organisation: a surname, a comma and initials. */
const isPerson = (author: string) => /^[^,]+, (?:[A-Z]\.\s?)+$/.test(author);

/** The authors as the reference list writes them: "Franklin, M., Graybeal, P. and Cooper, D.", four or more as "Gupta, S. et al.". */
function authorList(source: Source): string {
    const names = source.authors;
    const listed = names.length >= 4
        ? names[0] + " et al."
        : names.length <= 1
            ? names[0] ?? ""
            : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    return listed + (source.editors ? (names.length > 1 ? " (eds)" : " (ed.)") : "");
}

/** The in-text citation: "(Franklin, Graybeal and Cooper, 2019)", "(Gupta et al., 2006)", "(Companies House, 2025)". */
export function harvardCitation(source: Source): string {
    const surnames = source.authors.map(author => isPerson(author) ? author.split(",")[0] : author);
    const who = surnames.length >= 4
        ? surnames[0] + " et al."
        : surnames.length <= 1
            ? surnames[0] ?? ""
            : surnames.slice(0, -1).join(", ") + " and " + surnames[surnames.length - 1];
    return "(" + who + ", " + source.year + ")";
}

/** One piece of a reference as it is drawn: plain, the title of a work (upright, Design 2 s16), or the address (a link). */
interface ReferencePart {
    text: string;
    work?: boolean;
    link?: boolean;
}

/** The full Harvard reference in its pieces, for the reference list and the "i" notes (HarvardReference.tsx draws them). */
export function harvardParts(source: Source): ReferencePart[] {
    const parts: ReferencePart[] = [{ text: authorList(source) + " (" + source.year + ") " }];
    if (source.in) {
        parts.push({ text: "‘" + source.title + "’, " + (source.inBook ? "in " : "") });
        parts.push({ text: source.in, work: true });
        parts.push({ text: source.details ? (source.inBook ? ". " : ", ") + source.details + ". " : ". " });
    } else {
        // A title that ends in its own mark ("What's changed?") takes no full stop after it.
        const stop = /[?!]$/.test(source.title) ? " " : ". ";
        parts.push({ text: source.title, work: true });
        parts.push({ text: source.details ? stop + source.details + ". " : stop });
    }
    parts.push({ text: "Available at: " });
    parts.push({ text: source.url, link: true });
    parts.push({ text: " (Accessed: " + harvardDate(source.checked) + ")." });
    return parts;
}

/** A "Based on:" line's words with each `{sourceId}` it names written as its in-text citation, for a text that cannot hold the link (a generated document). */
export function citedWords(text: string): string {
    return text.replace(/\{([A-Za-z0-9]+)\}/g, (whole, id: string) => id in SOURCES ? harvardCitation(SOURCES[id as SourceId]) : whole);
}

/** The full Harvard reference as one line of text. */
export function harvardReference(source: Source): string {
    return harvardParts(source).map(part => part.text).join("");
}

/** Every source once, in the order of a Harvard reference list: by the first author, then the year, then the title. */
export function referenceList(): { id: SourceId; source: Source }[] {
    return (Object.entries(SOURCES) as [SourceId, Source][])
        .map(([id, source]) => ({ id, source }))
        .sort((one, other) =>
            harvardReference(one.source).localeCompare(harvardReference(other.source), "en-GB", { sensitivity: "base" }));
}

/**
 * Every reference the app cites, in one place, so each is checked
 * once and reused wherever the same statement is made.
 */
export const SOURCES = {

    ukVatRegistration: {
        authors: ["GOV.UK"],
        year: "2024",
        title: "Register for VAT: When to register for VAT",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/vat-registration/when-to-register",
        checked: "2026-12-26"
    },

    ukMinimumWage: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "National Minimum Wage and National Living Wage rates",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/national-minimum-wage-rates",
        checked: "2026-12-14"
    },

    // The least paid leave a year an employee has (the time budget, T2; owner, 2026-12-15 13:10 UTC+2): one page per country, read 2026-12-15.
    // EMPLOYEE OR IN BUSINESS (owner, 2026-12-16 08:27 UTC+2, F2 of "Freelancers: Partner or Supplier"): each country's official status test, linked from the
    // "i" of the supplier groups that do part of the job (partnerGroupInfo).
    ukEmploymentStatus: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "Employment status: self-employed and contractor",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/employment-status/selfemployed-contractor",
        checked: "2026-12-16"
    },
    ieEmploymentStatus: {
        authors: ["Revenue"],
        year: "2026",
        title: "Determining the employment status of an individual",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/employing-people/becoming-an-employer-and-ongoing-obligations/guide-to-paye/determining-the-employment-status-of-an-individual.aspx",
        checked: "2026-12-16"
    },
    usContractorStatus: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Independent contractor (self-employed) or employee?",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/independent-contractor-self-employed-or-employee",
        checked: "2026-12-16"
    },
    caEmploymentStatus: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Employee or self-employed: contract formed outside of Quebec",
        publisher: "Canada Revenue Agency",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/canada-pension-plan-cpp-employment-insurance-ei-rulings/employee-self-employed/contract-outside-quebec.html",
        checked: "2026-12-16"
    },
    auContractorStatus: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Difference between employees and independent contractors",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/employee-or-independent-contractor/difference-between-employees-and-independent-contractors",
        checked: "2026-12-16"
    },
    nzContractorStatus: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Difference between a self-employed contractor and an employee",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/starting-employment/who-is-an-employee/difference-between-a-self-employed-contractor-and-an-employee",
        checked: "2026-12-16"
    },
    ukHolidayEntitlement: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "Holiday entitlement",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/holiday-entitlement-rights",
        checked: "2026-12-15"
    },
    ieAnnualLeave: {
        authors: ["Workplace Relations Commission"],
        year: "2026",
        title: "Annual leave",
        publisher: "Workplace Relations Commission",
        url: "https://www.workplacerelations.ie/en/what_you_should_know/leave/annual-leave/",
        checked: "2026-12-15"
    },
    usVacationLeave: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "Vacation leave",
        publisher: "U.S. Department of Labor",
        url: "https://www.dol.gov/general/topic/workhours/vacation_leave",
        checked: "2026-12-15"
    },
    usOvertime: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "Overtime pay",
        publisher: "U.S. Department of Labor, Wage and Hour Division",
        url: "https://www.dol.gov/agencies/whd/overtime",
        checked: "2026-12-16"
    },
    onOvertime: {
        authors: ["Government of Ontario"],
        year: "2026",
        title: "Your guide to the Employment Standards Act: overtime pay",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/overtime-pay",
        checked: "2026-12-16"
    },
    onVacation: {
        authors: ["Government of Ontario"],
        year: "2026",
        title: "Your guide to the Employment Standards Act: vacation",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/vacation",
        checked: "2026-12-15"
    },
    auAnnualLeave: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "Annual leave",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/leave/annual-leave",
        checked: "2026-12-15"
    },
    nzAnnualHolidays: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Annual holidays",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/leave-and-holidays/annual-holidays",
        checked: "2026-12-15"
    },
    ukApprenticeOffTheJob: {
        authors: ["Department for Education"],
        year: "2025",
        title: "Apprenticeship off-the-job training guidance",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/apprenticeships-off-the-job-training/apprenticeship-off-the-job-training-guidance--2",
        checked: "2026-12-15"
    },

    ieLowPayCommission2026: {
        authors: ["Low Pay Commission"],
        year: "2026",
        title: "Recommendations for the National Minimum Wage, July 2026 (LPC No. 22)",
        publisher: "Government of Ireland",
        url: "https://assets.gov.ie/static/documents/14a24e70/Low_Pay_Commission_Annual_Report_2026.pdf",
        checked: "2026-12-14"
    },

    nzMinimumWage: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Minimum wage is increasing on 1 April 2026",
        publisher: "Ministry of Business, Innovation and Employment",
        url: "https://www.employment.govt.nz/news-and-updates/minimum-wage-is-increasing-on-1-april-2026",
        checked: "2026-12-14"
    },

    auAnnualWageReview2026: {
        authors: ["Fair Work Commission"],
        year: "2026",
        title: "Annual Wage Review 2025-26: decision announcement",
        publisher: "Fair Work Commission",
        url: "https://www.fwc.gov.au/documents/resources/annual-wage-review-2026-decision-announcement.pdf",
        checked: "2026-12-14"
    },

    // Where each of the six countries counts its businesses by activity code and area: the direct competitor's "i" (Questions 14, the Type; the competitor cards proposal, C4).
    gbOnsBusinessCounts: {
        authors: ["Office for National Statistics"],
        year: "2026",
        title: "UK business: activity, size and location",
        publisher: "Office for National Statistics",
        url: "https://www.ons.gov.uk/businessindustryandtrade/business/activitysizeandlocation/bulletins/ukbusinessactivitysizeandlocation/latest",
        checked: "2026-12-31"
    },

    ieCsoBusinessDemography: {
        authors: ["Central Statistics Office"],
        year: "n.d.",
        title: "Business Demography: background notes",
        publisher: "Central Statistics Office",
        url: "https://www.cso.ie/en/methods/enterprisestatistics/businessdemography",
        checked: "2026-12-31"
    },

    usCensusCbp: {
        authors: ["U.S. Census Bureau"],
        year: "n.d.",
        title: "County Business Patterns: about this program",
        publisher: "U.S. Census Bureau",
        url: "https://www.census.gov/programs-surveys/cbp/about.html",
        checked: "2026-12-31"
    },

    caStatcanBusinessCounts: {
        authors: ["Statistics Canada"],
        year: "2024",
        title: "Canadian Business Counts, with employees, census metropolitan areas and census subdivisions, June 2024",
        publisher: "Government of Canada",
        url: "https://open.canada.ca/data/en/dataset/6ff30f27-7827-491f-9f3e-e385d54a22ab",
        checked: "2026-12-31"
    },

    auAbsBusinessCounts: {
        authors: ["Australian Bureau of Statistics"],
        year: "2025",
        title: "Counts of Australian Businesses, including Entries and Exits, Jul 2020 – Jun 2024",
        publisher: "Australian Bureau of Statistics",
        url: "https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits/jul2020-jun2024",
        checked: "2026-12-31"
    },

    nzStatsBusinessDemography: {
        authors: ["Stats NZ"],
        year: "2026",
        title: "New Zealand business demography statistics: At February 2026",
        publisher: "Stats NZ",
        url: "https://www.stats.govt.nz/information-releases/new-zealand-business-demography-statistics-at-february-2026/",
        checked: "2026-12-31"
    },

    // The activity-code editions the app's lists are built from (src/data/classifications; LegalFigures.ts "activity-codes", Research 25 L1 to L5).
    ieCsoNace: {
        authors: ["Central Statistics Office"],
        year: "2026",
        title: "NACE: classification of economic activities",
        publisher: "Central Statistics Office",
        url: "https://www.cso.ie/en/methods/classifications/csodatastandardsandclassifications/csostatisticalclassifications/nace-classificationofeconomicactivities/",
        checked: "2026-10-23"
    },

    usNaics2022: {
        authors: ["U.S. Census Bureau"],
        year: "2022",
        title: "2022 NAICS structure",
        publisher: "U.S. Census Bureau",
        url: "https://www.census.gov/naics/2022NAICS/2022_NAICS_Structure.xlsx",
        checked: "2026-10-23"
    },

    caNaics2022: {
        authors: ["Statistics Canada"],
        year: "2022",
        title: "North American Industry Classification System (NAICS) Canada 2022 Version 1.0",
        publisher: "Statistics Canada",
        url: "https://www.statcan.gc.ca/en/subjects/standard/naics/2022/v1/introduction",
        checked: "2026-10-23"
    },

    auAnzsic2006: {
        authors: ["Australian Bureau of Statistics"],
        year: "2013",
        title: "ANZSIC 2006 (Revision 2.0): division, subdivision, group and class codes and titles",
        publisher: "Australian Bureau of Statistics",
        url: "https://www.abs.gov.au/statistics/classifications/australian-and-new-zealand-standard-industrial-classification-anzsic/2006-revision-2-0/numbering-system-and-titles/division-subdivision-group-and-class-codes-and-titles",
        checked: "2026-10-23"
    },

    nzBic2022: {
        authors: ["Ministry of Business, Innovation and Employment"],
        year: "2022",
        title: "NZBN API: Business Industry Classification (BIC) codes",
        publisher: "Ministry of Business, Innovation and Employment",
        url: "https://portal.api.business.govt.nz/api/nzbn",
        checked: "2026-10-23"
    },

    isicRev4: {
        authors: ["United Nations Statistics Division"],
        year: "2008",
        title: "International Standard Industrial Classification of All Economic Activities, Revision 4: structure",
        publisher: "United Nations",
        url: "https://unstats.un.org/unsd/classifications/Econ/Download/In%20Text/ISIC_Rev_4_english_structure.Txt",
        checked: "2026-10-23"
    },

    caLabourCodeMinimumWage: {
        authors: ["Parliament of Canada"],
        year: "1985",
        title: "Canada Labour Code (R.S.C., 1985, c. L-2), section 178.1: annual adjustment of the minimum wage",
        publisher: "Department of Justice Canada",
        url: "https://laws-lois.justice.gc.ca/eng/acts/L-2/page-25.html",
        checked: "2026-12-14"
    },

    bankOfCanadaMprOctober2026: {
        authors: ["Bank of Canada"],
        year: "2026",
        title: "Monetary Policy Report, October 2026: projections",
        publisher: "Bank of Canada",
        url: "https://www.bankofcanada.ca/publications/mpr/mpr-2026-10-28/projections/",
        checked: "2026-12-14"
    },

    caFederalMinimumWage: {
        authors: ["Employment and Social Development Canada"],
        year: "2026",
        title: "Government of Canada raises the federal minimum wage",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/employment-social-development/news/2026/03/government-of-canada-raises-the-federal-minimum-wage.html",
        checked: "2026-12-14"
    },

    usYouthMinimumWage: {
        authors: ["U.S. Department of Labor"],
        year: "2008",
        title: "Fact Sheet #32: Youth Minimum Wage - Fair Labor Standards Act",
        publisher: "U.S. Department of Labor, Wage and Hour Division",
        url: "https://www.dol.gov/agencies/whd/fact-sheets/32-minimum-wage-youth",
        checked: "2026-12-27"
    },
    gbEmployerRates2026: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Rates and thresholds for employers 2026 to 2027",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027",
        checked: "2026-12-27"
    },
    iePrsiGuide2026: {
        authors: ["Department of Social Protection"],
        year: "2026",
        title: "Pay Related Social Insurance (PRSI) 2026 Contribution Rates and User Guide (SW 14); Advance Notice, rates from 1 October 2026",
        publisher: "gov.ie",
        url: "https://assets.gov.ie/static/documents/64de05a7/20260623_20250620_Mid_Year_Advance_Notice_-_June_2026_final.pdf_FINAL_3.pdf",
        checked: "2026-12-27"
    },
    usSocialSecurityBase: {
        authors: ["Social Security Administration"],
        year: "2026",
        title: "Contribution and benefit base",
        publisher: "Social Security Administration",
        url: "https://www.ssa.gov/oact/cola/cbb.html",
        checked: "2026-12-27"
    },
    usFuta: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Topic no. 759, Form 940, Employer's Annual Federal Unemployment (FUTA) Tax Return",
        publisher: "IRS",
        url: "https://www.irs.gov/taxtopics/tc759",
        checked: "2026-12-27"
    },
    caCppRates: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "CPP contribution rates, maximums and exemptions; Second additional CPP (CPP2) contribution rates and maximums",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html",
        checked: "2026-12-27"
    },
    caEiRates: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "EI premium rates and maximums",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html",
        checked: "2026-12-27"
    },
    ieMaternityBenefit: {
        authors: ["Department of Social Protection"],
        year: "2026",
        title: "Maternity Benefit",
        publisher: "gov.ie",
        url: "https://www.gov.ie/en/department-of-social-protection/services/maternity-benefit/",
        checked: "2026-12-27"
    },
    caEiMaternityParental: {
        authors: ["Employment and Social Development Canada"],
        year: "2026",
        title: "EI maternity and parental benefits",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/services/benefits/ei/ei-maternity-parental.html",
        checked: "2026-12-27"
    },
    auPaymentDuringParentalLeave: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "Payment during parental leave",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/leave/parental-leave/during-parental-leave/payment-during-parental-leave",
        checked: "2026-12-27"
    },
    nzPaidParentalLeave: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Paid parental leave",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/paid-parental-leave",
        checked: "2026-12-27"
    },
    gbMaximumWeeklyHours: {
        authors: ["Department for Business and Trade"],
        year: "2026",
        title: "Maximum weekly working hours",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/maximum-weekly-working-hours/weekly-working-hours-and-rest",
        checked: "2026-12-27"
    },
    ieHoursAndWages: {
        authors: ["Workplace Relations Commission"],
        year: "2026",
        title: "Hours and wages",
        publisher: "Workplace Relations Commission",
        url: "https://www.workplacerelations.ie/en/what_you_should_know/hours-and-wages",
        checked: "2026-12-27"
    },
    ntEmploymentStandards: {
        authors: ["Government of the Northwest Territories"],
        year: "2026",
        title: "Employment standards fact sheet",
        publisher: "Government of the Northwest Territories",
        url: "https://www.ece.gov.nt.ca/en/content/employment-standards-fact-sheet",
        checked: "2026-12-27"
    },
    auMaximumWeeklyHours: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "Maximum weekly hours fact sheet",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/tools-and-resources/fact-sheets/minimum-workplace-entitlements/maximum-weekly-hours",
        checked: "2026-12-27"
    },
    nzHoursOfWork: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Hours of work",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/pay-and-hours/hours-and-breaks/hours-of-work",
        checked: "2026-12-27"
    },
    gbStatutorySickPay: {
        authors: ["Department for Work and Pensions"],
        year: "2026",
        title: "Statutory Sick Pay (SSP)",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/statutory-sick-pay",
        checked: "2026-12-27"
    },
    ieSickLeave: {
        authors: ["Workplace Relations Commission"],
        year: "2026",
        title: "Sick leave",
        publisher: "Workplace Relations Commission",
        url: "https://workplacerelations.ie/en/what_you_should_know/leave/sick-leave/",
        checked: "2026-12-27"
    },
    auSickCarersLeave: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "Sick and carer's leave",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/leave/sick-and-carers-leave",
        checked: "2026-12-27"
    },
    nzSickLeave: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Sick leave entitlements",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/leave-and-holidays/sick-leave/sick-leave-entitlements/",
        checked: "2026-12-27"
    },
    gbSelfEmployedNi: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Self-employed National Insurance rates",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/self-employed-national-insurance-rates",
        checked: "2026-12-27"
    },
    usSelfEmploymentTax: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Topic no. 554, Self-employment tax",
        publisher: "IRS",
        url: "https://www.irs.gov/taxtopics/tc554",
        checked: "2026-12-27"
    },
    gbHolidayPayReforms2024: {
        authors: ["Department for Business and Trade"],
        year: "2024",
        title: "Holiday pay and entitlement reforms from 1 January 2024",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/simplifying-holiday-entitlement-and-holiday-pay-calculations/holiday-pay-and-entitlement-reforms-from-1-january-2024",
        checked: "2026-12-27"
    },
    nzPayAsYouGoHolidayPay: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Pay-as-you-go annual holiday payments",
        publisher: "Ministry of Business, Innovation and Employment",
        url: "https://www.employment.govt.nz/pay-and-hours/pay-and-wages/leave-and-holiday-pay/pay-as-you-go-annual-holiday-payments",
        checked: "2026-12-27"
    },
    gbMaternityPayEmployers: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Statutory Maternity Pay and Leave: employer guide, Pay",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/employers-maternity-pay-leave/pay",
        checked: "2026-12-27"
    },
    gbRecoverStatutoryPayments: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Recover statutory payments",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/recover-statutory-payments",
        checked: "2026-12-27"
    },
    gbWorkplacePensionPay: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "Workplace pensions: what you, your employer and the government pay; Joining a workplace pension",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay",
        checked: "2026-12-27"
    },
    ieMyFutureFund: {
        authors: ["Department of Social Protection"],
        year: "2026",
        title: "Auto-enrolment retirement savings system for employers; MyFutureFund Contributions",
        publisher: "gov.ie",
        url: "https://www.gov.ie/en/department-of-social-protection/publications/auto-enrolment-retirement-savings-system-for-employers/",
        checked: "2026-12-27"
    },
    nzAccLevyGuidebook: {
        authors: ["ACC"],
        year: "2026",
        title: "Levy Guidebook 2026/27: your guide to 2026/27 levy rates and classification units",
        publisher: "Accident Compensation Corporation",
        url: "https://www.acc.co.nz/assets/business/Levy-Guidebook-2026-2027.pdf",
        checked: "2026-12-27"
    },
    nzKiwiSaverRate: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Changes to the KiwiSaver contribution rate",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/updates/news-folder/2026/changes-to-the-kiwisaver-contribution-rate",
        checked: "2026-12-27"
    },
    usSalaryLevel: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "Earnings thresholds for the Executive, Administrative, and Professional exemption from minimum wage and overtime protections under the FLSA",
        publisher: "U.S. Department of Labor, Wage and Hour Division",
        url: "https://www.dol.gov/agencies/whd/overtime/salary-levels",
        checked: "2026-12-27"
    },
    usStateMinimumWage: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "State minimum wage laws",
        publisher: "U.S. Department of Labor, Wage and Hour Division",
        url: "https://www.dol.gov/agencies/whd/minimum-wage/state",
        checked: "2026-12-14"
    },

    ukVatRates: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "VAT rates",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/vat-rates",
        checked: "2026-12-14"
    },

    ieCurrentVatRates: {
        authors: ["Revenue"],
        year: "2026",
        title: "Current VAT rates",
        publisher: "Revenue, Ireland's tax authority",
        url: "https://www.revenue.ie/en/vat/vat-rates/search-vat-rates/current-vat-rates.aspx",
        checked: "2026-12-14"
    },

    caGstHstWhichRate: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Charge and collect the GST/HST: which rate to charge",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate.html",
        checked: "2026-12-14"
    },

    auNzGstCompared: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Goods and services tax (comparing the New Zealand and Australian tax systems)",
        publisher: "Australian Government",
        url: "https://www.ato.gov.au/businesses-and-organisations/international-tax-for-business/in-detail/trans-tasman-rules/comparing-the-new-zealand-and-australian-tax-system/goods-and-services-tax",
        checked: "2026-12-14"
    },

    ukRegisterForVat: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "Register for VAT",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/register-for-vat",
        checked: "2026-12-14"
    },

    ieBudget2025Summary: {
        authors: ["Revenue"],
        year: "2024",
        title: "Budget 2025 summary",
        publisher: "Revenue, Ireland's tax authority",
        url: "https://www.revenue.ie/en/corporate/press-office/budget-information/previous-years/2025/budget-summary.pdf",
        checked: "2026-12-14"
    },

    caGstHstRegistrants: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "General Information for GST/HST Registrants (RC4022)",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4022/general-information-gst-hst-registrants.html",
        checked: "2026-12-14"
    },

    auGstRegistration: {
        authors: ["business.gov.au"],
        year: "2026",
        title: "Register for goods and services tax (GST)",
        publisher: "Australian Government",
        url: "https://business.gov.au/registrations/register-for-taxes/register-for-goods-and-services-tax-gst",
        checked: "2026-12-14"
    },

    nzGstRegistration: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Registering for GST",
        publisher: "Inland Revenue, New Zealand",
        url: "https://www.ird.govt.nz/gst/registering-for-gst",
        checked: "2026-12-14"
    },

    albertaMinimumWage: {
        authors: ["Alberta"],
        year: "2026",
        title: "Minimum wage",
        publisher: "Government of Alberta",
        url: "https://www.alberta.ca/minimum-wage",
        checked: "2026-12-14"
    },

    bcMinimumWage: {
        authors: ["BC Gov News"],
        year: "2026",
        title: "B.C.'s minimum wage increases to $18.25, June 1",
        publisher: "Province of British Columbia",
        url: "https://news.gov.bc.ca/releases/2026LBR0021-000581",
        checked: "2026-12-14"
    },

    mbMinimumWage: {
        authors: ["Manitoba Employment Standards"],
        year: "2026",
        title: "Minimum wage",
        publisher: "Government of Manitoba",
        url: "https://www.gov.mb.ca/labour/standards/doc,minimum-wage,factsheet.html",
        checked: "2026-12-14"
    },

    nbMinimumWage: {
        authors: ["Government of New Brunswick"],
        year: "2026",
        title: "Minimum wage to increase to $15.90 per hour",
        publisher: "Government of New Brunswick",
        url: "https://www.gnb.ca/en/news/n-b.2026.02.minimum-wage-to-increase-to-1590-per-hour.html",
        checked: "2026-12-14"
    },

    nlMinimumWage: {
        authors: ["Newfoundland & Labrador Statistics Agency"],
        year: "2026",
        title: "Minimum wage rates for employees, Newfoundland and Labrador",
        publisher: "Government of Newfoundland and Labrador",
        url: "https://www.stats.gov.nl.ca/Statistics/Topics/minimumwage/PDF/Minimum_Wage_Rate.pdf",
        checked: "2026-12-14"
    },

    nsMinimumWage: {
        authors: ["Government of Nova Scotia"],
        year: "2026",
        title: "Minimum wage rises to $17",
        publisher: "Province of Nova Scotia",
        url: "https://news.novascotia.ca/en/2026/10/01/minimum-wage-rises-17",
        checked: "2026-12-14"
    },

    ntMinimumWage: {
        authors: ["Government of the Northwest Territories"],
        year: "2026",
        title: "NWT minimum wage set to increase Sept 1, 2026",
        publisher: "Government of the Northwest Territories",
        url: "https://www.gov.nt.ca/en/newsroom/nwt-minimum-wage-set-increase-sept-1-2026",
        checked: "2026-12-14"
    },

    nuMinimumWage: {
        authors: ["Government of Nunavut"],
        year: "2026",
        title: "Nunavut's minimum wage increases September 1 to $20.17 per hour",
        publisher: "Government of Nunavut",
        url: "https://www.gov.nu.ca/en/newsroom/nunavuts-minimum-wage-increases-september-1-2017-hour-2026-06-30",
        checked: "2026-12-14"
    },

    onMinimumWage: {
        authors: ["Government of Ontario"],
        year: "2026",
        title: "Minimum wage",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/minimumwage",
        checked: "2026-12-14"
    },

    peMinimumWage: {
        authors: ["Government of Prince Edward Island"],
        year: "2026",
        title: "Minimum wage set to increase",
        publisher: "Government of Prince Edward Island",
        url: "https://www.princeedwardisland.ca/en/news/minimum-wage-set-to-increase",
        checked: "2026-12-14"
    },

    qcMinimumWage: {
        authors: ["CNESST"],
        year: "2026",
        title: "Minimum wage in Québec",
        publisher: "Government of Québec (CNESST)",
        url: "https://www.cnesst.gouv.qc.ca/en/working-conditions/wage-and-pay/wages/minimum-wage",
        checked: "2026-12-14"
    },

    skMinimumWage: {
        authors: ["Government of Saskatchewan"],
        year: "2026",
        title: "Protecting jobs and increasing workers' wages",
        publisher: "Government of Saskatchewan",
        url: "https://www.saskatchewan.ca/government/news-and-media/2026/june/29/protecting-jobs-and-increasing-workers-wages",
        checked: "2026-12-14"
    },

    ytMinimumWage: {
        authors: ["Government of Yukon"],
        year: "2026",
        title: "Find the minimum wage in the Yukon",
        publisher: "Government of Yukon",
        url: "https://yukon.ca/en/find-minimum-wage-yukon",
        checked: "2026-12-14"
    },

    ukCompaniesHouseFees: {
        authors: ["Companies House"],
        year: "2026",
        title: "Companies House fees",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/companies-house-fees/companies-house-fees",
        checked: "2026-11-19"
    },

    caCorporationsCanadaFees: {
        authors: ["Corporations Canada"],
        year: "2026",
        title: "Services, fees and processing times",
        publisher: "Innovation, Science and Economic Development Canada",
        url: "https://ised-isde.canada.ca/site/corporations-canada/en/services-fees-and-processing-times",
        checked: "2026-11-19"
    },

    auBusinessChangesJuly2026: {
        authors: ["business.gov.au"],
        year: "2026",
        title: "Changes for businesses from 1 July 2026",
        publisher: "Australian Government",
        url: "https://business.gov.au/news/changes-for-businesses-from-1-july-2026",
        checked: "2026-11-19"
    },

    ieCompaniesFees2025: {
        authors: ["Ireland"],
        year: "2025",
        title: "Companies Act 2014 (Fees) Regulations 2025 (S.I. No. 329 of 2025)",
        publisher: "Irish Statute Book, Office of the Attorney General",
        url: "https://www.irishstatutebook.ie/eli/2025/si/329/made/en/print",
        checked: "2026-12-29"
    },

    nzCompaniesOfficeFees: {
        authors: ["New Zealand Companies Office"],
        year: "2026",
        title: "Schedule of fees",
        publisher: "Ministry of Business, Innovation and Employment",
        url: "https://companies-register.companiesoffice.govt.nz/help-centre/managing-your-online-account/schedule-of-fees/",
        checked: "2026-11-19"
    },

    ieBudget2026SocialWelfare: {
        authors: ["Department of Social Protection"],
        year: "2025",
        title: "Budget 2026: social welfare rates from January 2026",
        publisher: "gov.ie",
        url: "https://www.gov.ie/en/department-of-social-protection/publications/budget-2026",
        checked: "2026-12-14"
    },

    auDssRatesSeptember2026: {
        authors: ["Department of Social Services"],
        year: "2026",
        title: "Rates list, 20 September 2026",
        publisher: "Australian Government",
        url: "https://www.dss.gov.au/system/files/documents/2026-08/rates-list-20-september-2026.pdf",
        checked: "2026-12-14"
    },

    auFamilyTaxBenefitA: {
        authors: ["Services Australia"],
        year: "2026",
        title: "Family Tax Benefit Part A payment rates",
        publisher: "Services Australia",
        url: "https://www.servicesaustralia.gov.au/family-tax-benefit-part-payment-rates",
        checked: "2026-12-14"
    },

    nzBenefitRatesApril2026: {
        authors: ["Work and Income"],
        year: "2026",
        title: "Benefit rates at 1 April 2026",
        publisher: "Ministry of Social Development",
        url: "https://www.workandincome.govt.nz/products/benefit-rates/benefit-rates-april-2026",
        checked: "2026-12-14"
    },

    usIrsNationalStandards: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "National Standards: food, clothing and other items",
        publisher: "IRS",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/national-standards-food-clothing-and-other-items",
        checked: "2026-12-14"
    },

    hmrcSa103fNotes: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Self-employment (full) notes, SA103F Notes 2026: boxes 17 to 30, allowable business expenses",
        publisher: "HMRC",
        url: "https://assets.publishing.service.gov.uk/media/69c26565cfa346b9d4704b35/SA103F_Notes_2026.pdf",
        checked: "2026-12-15"
    },

    ukUniversalCreditAmounts: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "Universal Credit: what you'll get",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/universal-credit/what-youll-get",
        checked: "2026-12-14"
    },

    ukSicCodes: {
        authors: ["Companies House"],
        year: "2025",
        title: "Standard industrial classification of economic activities (SIC)",
        publisher: "Companies House",
        url: "https://www.gov.uk/government/publications/standard-industrial-classification-of-economic-activities-sic",
        checked: "2026-12-26"
    },

    breakEvenPoint: {
        authors: ["U.S. Small Business Administration"],
        year: "n.d.",
        title: "Calculate your startup costs: break-even point",
        publisher: "U.S. Small Business Administration",
        url: "https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point",
        checked: "2026-12-26"
    },

    breakEvenInDollars: {
        authors: ["Franklin, M.", "Graybeal, P.", "Cooper, D."],
        year: "2019",
        title: "3.2 Calculate a Break-Even Point in Units and Dollars",
        in: "Principles of Accounting, Volume 2: Managerial Accounting",
        inBook: true,
        details: "Houston, TX: OpenStax, Rice University",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars",
        checked: "2026-12-26"
    },

    contributionMargin: {
        authors: ["Franklin, M.", "Graybeal, P.", "Cooper, D."],
        year: "2019",
        title: "3.1 Explain Contribution Margin and Calculate Contribution Margin per Unit, Contribution Margin Ratio, and Total Contribution Margin",
        in: "Principles of Accounting, Volume 2: Managerial Accounting",
        inBook: true,
        details: "Houston, TX: OpenStax, Rice University",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/principles-managerial-accounting/pages/3-1-explain-contribution-margin-and-calculate-contribution-margin-per-unit-contribution-margin-ratio-and-total-contribution-margin",
        checked: "2026-12-26"
    },

    capacityUtilisation: {
        authors: ["Board of Governors of the Federal Reserve System"],
        year: "2026",
        title: "Industrial Production and Capacity Utilization (G.17): About",
        publisher: "Board of Governors of the Federal Reserve System",
        url: "https://www.federalreserve.gov/releases/g17/About.htm",
        checked: "2026-12-26"
    },

    loanRepayment: {
        authors: ["Gutierrez, P.H.", "Dalsted, N.L."],
        year: "2012",
        title: "Long Term Loan Repayment Methods",
        details: "Fort Collins, CO: Colorado State University Extension",
        publisher: "Colorado State University Extension",
        url: "https://extension.colostate.edu/resource/long-term-loan-repayment-methods/",
        checked: "2026-12-26"
    },

    simpleInterest: {
        authors: ["Kirk, D."],
        year: "2023",
        title: "6.3 Simple Interest",
        in: "Contemporary Mathematics",
        inBook: true,
        details: "Houston, TX: OpenStax, Rice University",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/contemporary-mathematics/pages/6-3-simple-interest",
        checked: "2026-12-26"
    },

    cashRunway: {
        authors: ["Damodaran, A."],
        year: "2016",
        title: "The Bonfire of VC: Cash Burn, the Good, the Bad & the Ugly",
        details: "New York: NYU Stern School of Business",
        publisher: "NYU Stern School of Business",
        url: "https://pages.stern.nyu.edu/~adamodar/pdfiles/blog/CashBurn.pdf",
        checked: "2026-12-26"
    },

    weeksToMonths: {
        authors: ["Legal Information Institute"],
        year: "2011",
        title: "29 CFR § 778.113: Salaried employees, general",
        details: "Ithaca, NY: Cornell Law School",
        publisher: "Cornell Law School, Legal Information Institute",
        url: "https://www.law.cornell.edu/cfr/text/29/778.113",
        checked: "2026-09-29"
    },

    contrastRatio: {
        authors: ["Kirkpatrick, A.", "O Connor, J.", "Campbell, A.", "Cooper, M."],
        editors: true,
        year: "2025",
        title: "Web Content Accessibility Guidelines (WCAG) 2.1: contrast ratio",
        details: "W3C Recommendation",
        publisher: "W3C",
        url: "https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio",
        checked: "2026-12-26"
    },

    referrals: {
        authors: ["Van den Bulte, C.", "Bayer, E.", "Skiera, B.", "Schmitt, P."],
        year: "2019",
        title: "Maximizing the Benefits of Customer Referrals",
        in: "Keller Center Research Report",
        details: "Baylor University, 1 December",
        publisher: "Baylor University, Keller Center for Research",
        url: "https://kellercenter.hankamer.baylor.edu/news/story/2019/maximizing-benefits-customer-referrals",
        checked: "2026-12-26"
    },

    websiteConversion: {
        authors: ["International Trade Administration"],
        year: "2024",
        title: "eCommerce Key Performance Indicators",
        publisher: "U.S. International Trade Administration",
        url: "https://www.trade.gov/ecommerce-key-performance-indicators",
        checked: "2026-12-26"
    },

    repeatCustomers: {
        authors: ["Berntsen, M.", "Manzo, H."],
        year: "2025",
        title: "Customer Acquisition: What You Need To Know",
        details: "University Park, PA: Penn State Extension",
        publisher: "Penn State Extension",
        url: "https://extension.psu.edu/customer-acquisition-what-you-need-to-know",
        checked: "2026-12-26"
    },

    customerLifetime: {
        authors: ["Gupta, S.", "Hanssens, D.", "Hardie, B.", "Kahn, W.", "Kumar, V.", "Lin, N.", "Ravishanker, N.", "Sriram, S."],
        year: "2006",
        title: "Modeling Customer Lifetime Value",
        in: "Journal of Service Research",
        details: "9(2), pp. 139–155",
        publisher: "UCLA Anderson School of Management",
        url: "https://www.anderson.ucla.edu/sites/default/files/documents/areas/fac/marketing/JSR2006(0).pdf",
        checked: "2026-12-26"
    },

    geometricSeries: {
        authors: ["Strang, G.", "Herman, E."],
        year: "2016",
        title: "5.2 Infinite Series",
        in: "Calculus Volume 2",
        inBook: true,
        details: "Houston, TX: OpenStax, Rice University",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series",
        checked: "2026-12-26"
    },

    irsClassLives: {
        authors: ["Internal Revenue Service"],
        year: "2025",
        title: "Publication 946, How to depreciate property",
        details: "Appendix B, Table B-1, Table of class lives and recovery periods",
        publisher: "IRS",
        url: "https://www.irs.gov/publications/p946",
        checked: "2026-12-28"
    },

    atoEffectiveLives: {
        authors: ["Australian Taxation Office"],
        year: "2025",
        title: "Income Tax (Effective Life of Depreciating Assets) Determination 2025",
        details: "Schedule 2, Effective life Tables A and B",
        publisher: "Federal Register of Legislation",
        url: "https://www.legislation.gov.au/F2025L01097/asmade/text",
        checked: "2026-12-28"
    },

    texasAssetClasses: {
        authors: ["Texas Department of Family and Protective Services"],
        year: "2011",
        title: "Appendix B: State Property Class Codes",
        in: "Asset Management Handbook",
        inBook: true,
        details: "Austin, TX: Texas DFPS",
        publisher: "Texas DFPS",
        url: "https://dfps.texas.gov/handbooks/Asset_Management/Files/ASM_px_2.asp",
        checked: "2026-12-26"
    },

    throughputConstraints: {
        authors: ["ACCA"],
        year: "2018",
        title: "Throughput accounting and the theory of constraints, part 2",
        publisher: "ACCA",
        url: "https://www.accaglobal.com/gb/en/student/exam-support-resources/fundamentals-exams-study-resources/f5/technical-articles/throughput-constraints2.html",
        checked: "2026-12-14"
    },

    frs102Intangibles: {
        authors: ["ACCA"],
        year: "2018",
        title: "FRS 102 intangible assets: what's changed?",
        publisher: "ACCA",
        url: "https://www.accaglobal.com/gb/en/technical-activities/technical-resources-search/2018/april/FRS102-intangible-assets-whats-changed.html",
        checked: "2026-10-12"
    },

    ifrs15Revenue: {
        authors: ["IFRS Foundation"],
        year: "2014",
        title: "IFRS 15 Revenue from Contracts with Customers",
        details: "London: IFRS Foundation",
        publisher: "IFRS Foundation",
        url: "https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/",
        checked: "2026-12-19"
    },

    ias38Examples: {
        authors: ["IFRS Foundation"],
        year: "2024",
        title: "IAS 38 Intangible Assets: Illustrative Examples",
        details: "London: IFRS Foundation",
        publisher: "IFRS Foundation",
        url: "https://www.ifrs.org/content/dam/ifrs/publications/html-standards/english/2024/issued/ias38-ie.html",
        checked: "2026-10-12"
    },

    section197Amortisation: {
        authors: ["Internal Revenue Service"],
        year: "2000",
        title: "T.D. 8865: Amortization of Intangible Property",
        details: "Washington, DC: Department of the Treasury",
        publisher: "IRS",
        url: "https://www.eitc.irs.gov/pub/irs-regs/td8865.pdf",
        checked: "2026-10-12"
    },

    strategicPositioning: {
        authors: ["Institute for Strategy and Competitiveness"],
        year: "n.d.",
        title: "Strategic Positioning",
        details: "Boston, MA: Harvard Business School",
        publisher: "Harvard Business School, Institute for Strategy & Competitiveness",
        url: "https://www.isc.hbs.edu/strategy/business-strategy/Pages/strategic-positioning.aspx",
        checked: "2026-10-25"
    },

    positioningStatement: {
        authors: ["Stayman, D."],
        year: "2015",
        title: "How to Write Market Positioning Statements",
        in: "eCornell #IMPACT",
        details: "Cornell University, 20 March",
        publisher: "eCornell, Cornell University",
        url: "https://ecornell-impact.cornell.edu/how-to-write-market-positioning-statements/",
        checked: "2026-10-25"
    },

    positioningTemplate: {
        authors: ["Loy, T."],
        year: "2007",
        title: "E145 Technology Entrepreneurship, Session 6: Entrepreneurial Marketing",
        details: "Stanford, CA: Stanford University",
        publisher: "Stanford University",
        url: "https://web.stanford.edu/class/e145/2007_fall/startup_mktg_details.shtml",
        checked: "2026-10-25"
    },

    buyingRoles: {
        authors: ["The Open University"],
        year: "n.d.",
        title: "3.4 Business decision makers",
        in: "Understanding your customers",
        inBook: true,
        details: "Milton Keynes: The Open University (OpenLearn)",
        publisher: "The Open University",
        url: "https://www.open.edu/openlearn/money-business/understanding-your-customers/content-section-3.4",
        checked: "2026-10-26"
    },

    marketResearch: {
        authors: ["U.S. Small Business Administration"],
        year: "n.d.",
        title: "Market research and competitive analysis",
        publisher: "U.S. Small Business Administration",
        url: "https://www.sba.gov/business-guide/plan-your-business/market-research-competitive-analysis",
        checked: "2026-10-25"
    },

    brandPositioningStatement: {
        authors: ["Allen, S."],
        year: "2024",
        title: "Crafting the Perfect Brand Positioning Statement",
        in: "Business Insights",
        details: "Harvard Business School Online, 29 October",
        publisher: "Harvard Business School Online",
        url: "https://online.hbs.edu/blog/post/brand-positioning-statement",
        checked: "2026-10-25"
    },

    smallCompanyIntangibleLives: {
        authors: ["U.S. Securities and Exchange Commission"],
        year: "2025",
        title: "Intangible Assets: note to the financial statements for the year ended 30 June 2025 (CIK 1520118)",
        details: "Company filing, EDGAR",
        publisher: "SEC (company filing)",
        url: "https://www.sec.gov/Archives/edgar/data/1520118/000147793225007253/R15.htm",
        checked: "2026-10-12"
    },

    /* THE WORKS THE "Based on:" LINES OF THE "i" NAME (owner, 2026-11-10: "Should I add Osterwalder, and the other works named this way, to the References so
       every 'Based on' line links? - Yes"). Each checked on its page on 2026-11-10; a book or an article by its university library or business-school record. */

    elementsOfValue: {
        authors: ["Almquist, E.", "Senior, J.", "Bloch, N."],
        year: "2016",
        title: "The Elements of Value",
        in: "Harvard Business Review",
        details: "September 2016",
        publisher: "Harvard Business School Publishing",
        url: "https://hbsp.harvard.edu/product/R1609C-PDF-ENG",
        checked: "2026-11-10"
    },

    b2bElementsOfValue: {
        authors: ["Almquist, E.", "Cleghorn, J.", "Sherer, L."],
        year: "2018",
        title: "The B2B Elements of Value",
        in: "Harvard Business Review",
        details: "March-April 2018",
        publisher: "Harvard Business School Publishing",
        url: "https://hbsp.harvard.edu/product/R1802D-PDF-ENG",
        checked: "2026-11-10"
    },

    valuePropositionDesign: {
        authors: ["Osterwalder, A.", "Pigneur, Y.", "Bernarda, G.", "Smith, A."],
        year: "2014",
        title: "Value Proposition Design: How to Create Products and Services Customers Want",
        details: "Hoboken, NJ: Wiley (Ulster University Library record)",
        publisher: "Wiley",
        url: "https://catalogue.library.ulster.ac.uk/items/1418575",
        checked: "2026-11-10"
    },

    marketingManagement: {
        authors: ["Kotler, P.", "Keller, K.L.", "Chernev, A."],
        year: "2022",
        title: "Marketing Management",
        details: "16th global edn. Harlow: Pearson (Ulster University Library record)",
        publisher: "Pearson",
        url: "https://catalogue.library.ulster.ac.uk/items/1508547",
        checked: "2026-11-10"
    },

    householdComposition: {
        authors: ["Office for National Statistics"],
        year: "2023",
        title: "Household composition classifications: Census 2021",
        publisher: "Office for National Statistics",
        url: "https://www.ons.gov.uk/census/census2021dictionary/variablesbytopic/demographyvariablescensus2021/householdcomposition/classifications",
        checked: "2026-11-10"
    },

    isco08: {
        authors: ["International Labour Office"],
        year: "2012",
        title: "International Standard Classification of Occupations: ISCO-08",
        details: "Geneva: ILO (United Nations Statistics Division classification record)",
        publisher: "International Labour Office",
        url: "https://unstats.un.org/unsd/classifications/Family/Detail/1067",
        checked: "2026-11-10"
    },







    sbaLendingCriteria: {
        authors: ["U.S. Small Business Administration"],
        year: "n.d.",
        title: "13 CFR 120.150: What are SBA's lending criteria?",
        in: "Electronic Code of Federal Regulations",
        publisher: "National Archives and Records Administration",
        url: "https://www.ecfr.gov/current/title-13/chapter-I/part-120/subpart-A/subject-group-ECFR4ae5195e7a3a8d1/section-120.150",
        checked: "2026-12-14"
    },

    hmrcCrowdfunding: {
        authors: ["HM Revenue & Customs"],
        year: "n.d.",
        title: "VATFIN5550: crowdfunding",
        in: "VAT Finance Manual",
        publisher: "HM Revenue & Customs",
        url: "https://www.gov.uk/hmrc-internal-manuals/vat-finance-manual/vatfin5550",
        checked: "2026-12-14"
    },

    grantsGlossary: {
        authors: ["Ministry of Housing, Communities and Local Government"],
        year: "2024",
        title: "Grants glossary - A - Z",
        publisher: "Ministry of Housing, Communities and Local Government",
        url: "https://www.gov.uk/guidance/funding-glossary/a-z",
        checked: "2026-12-14"
    },

    startUpLoansApplication: {
        authors: ["Start Up Loans"],
        year: "n.d.",
        title: "The application process",
        publisher: "British Business Bank",
        url: "https://www.startuploans.co.uk/faqs/the-application-process",
        checked: "2026-12-14"
    },

    startUpLoanEligibility: {
        authors: ["British Business Bank"],
        year: "n.d.",
        title: "Apply for a Start Up Loan for your business",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/apply-start-up-loan",
        checked: "2026-12-15"
    },

    startUpLoansRateChange: {
        authors: ["Start Up Loans"],
        year: "2026",
        title: "Interest rate & eligibility changes from 6th April 26",
        publisher: "British Business Bank",
        url: "https://www.startuploans.co.uk/support-and-guidance/frequently-asked-questions/changes-to-interest-rate-and-eligibility",
        checked: "2026-12-28"
    },

    seisEligibility: {
        authors: ["HM Revenue & Customs"],
        year: "n.d.",
        title: "Apply to use the Seed Enterprise Investment Scheme to raise money for your company",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/venture-capital-schemes-apply-to-use-the-seed-enterprise-investment-scheme",
        checked: "2026-12-15"
    },

    eisEligibility: {
        authors: ["HM Revenue & Customs"],
        year: "n.d.",
        title: "Apply to use the Enterprise Investment Scheme to raise money for your company",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/venture-capital-schemes-apply-for-the-enterprise-investment-scheme",
        checked: "2026-12-15"
    },

    microfinanceIreland: {
        authors: ["Department of Enterprise, Tourism and Employment"],
        year: "n.d.",
        title: "Microenterprise Loan Fund Scheme",
        publisher: "Government of Ireland",
        url: "https://enterprise.gov.ie/en/what-we-do/supports-for-smes/access-to-finance/microenterprise-loan-fund-scheme",
        checked: "2026-12-15"
    },

    sbaMicroloans: {
        authors: ["U.S. Small Business Administration"],
        year: "n.d.",
        title: "Microloans",
        publisher: "U.S. Small Business Administration",
        url: "https://www.sba.gov/funding-programs/loans/microloans",
        checked: "2026-12-28"
    },

    secRegulationCrowdfunding: {
        authors: ["U.S. Securities and Exchange Commission"],
        year: "n.d.",
        title: "Regulation Crowdfunding",
        publisher: "U.S. Securities and Exchange Commission",
        url: "https://www.sec.gov/resources-small-businesses/exempt-offerings/regulation-crowdfunding",
        checked: "2026-12-15"
    },

    futurpreneurEligibility: {
        authors: ["Futurpreneur Canada"],
        year: "n.d.",
        title: "Eligibility",
        publisher: "Futurpreneur Canada",
        url: "https://futurpreneur.ca/eligibility/",
        checked: "2026-12-29"
    },

    futurpreneurStartup: {
        authors: ["Futurpreneur Canada"],
        year: "n.d.",
        title: "Startup Program",
        publisher: "Futurpreneur Canada",
        url: "https://futurpreneur.ca/offering/core-startup/",
        checked: "2026-12-29"
    },

    /* THE WORKS THE "Based on:" LINES OF THE "i" CITE, each as its Harvard in-text citation (owner, 2026-12-15: "References always follow Harvard's style. In the
       i, they should look like the in-text citations, with an internal link to the related reference on the specific page in the Handbook"; Interface 9 s8). */
    aakerBrandPersonality: {
        authors: ["Aaker, J.L."],
        year: "1997",
        title: "Dimensions of brand personality",
        in: "Journal of Marketing Research",
        details: "34(3), pp. 347-356",
        publisher: "Stanford Graduate School of Business",
        url: "https://gsb.stanford.edu/faculty-research/publications/dimensions-brand-personality",
        checked: "2026-12-15"
    },

    aguilarScanning: {
        authors: ["Aguilar, F.J."],
        year: "1967",
        title: "Scanning the business environment",
        details: "New York: Macmillan",
        publisher: "Texas A&M University Libraries",
        url: "https://libcat.library.tamu.edu/Record/in00000219301",
        checked: "2026-12-15"
    },

    cameronQuinnCulture: {
        authors: ["Cameron, K.S.", "Quinn, R.E."],
        year: "2011",
        title: "Diagnosing and changing organizational culture: based on the competing values framework",
        details: "3rd edn. San Francisco: Jossey-Bass",
        publisher: "University of Michigan, Center for Positive Organizations",
        url: "https://positiveorgs.bus.umich.edu/books/diagnosing-and-changing-organizational-culture-based-on-the-competing-values-framework/",
        checked: "2026-12-15"
    },

    gilbertTimeDrivenAbc: {
        authors: ["Gilbert, S."],
        year: "2007",
        title: "Adding time to activity-based costing",
        in: "Working Knowledge",
        publisher: "Harvard Business School",
        url: "https://www.library.hbs.edu/working-knowledge/adding-time-to-activity-based-costing",
        checked: "2026-12-15"
    },

    commonSizeStatements: {
        authors: ["Dahlquist, J.", "Knight, R."],
        year: "2022",
        title: "5.7 Common-size statements",
        in: "Principles of Finance",
        inBook: true,
        details: "Houston: OpenStax",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/principles-finance/pages/5-7-common-size-statements",
        checked: "2026-12-15"
    },

    icaewValuePricing: {
        authors: ["ICAEW"],
        year: "2023",
        title: "The importance of value pricing",
        in: "ICAEW Insights",
        publisher: "ICAEW",
        url: "https://icaew.com/insights/viewpoints-on-the-news/2023/nov-2023/the-importance-of-value-pricing",
        checked: "2026-12-15"
    },

    startUpLoansPricing: {
        authors: ["Start Up Loans"],
        year: "n.d.",
        title: "How to price your products and services",
        publisher: "British Business Bank",
        url: "https://www.startuploans.co.uk/business-advice/how-to-price-your-products-and-services",
        checked: "2026-12-15"
    },

    breakevenPricing: {
        authors: ["Hood, K.", "Morgan, K."],
        year: "2021",
        title: "Product pricing and breakeven concept",
        details: "Publication 3671",
        publisher: "Mississippi State University Extension",
        url: "https://extension.msstate.edu/publications/product-pricing-and-breakeven-concept",
        checked: "2026-12-15"
    },

    mitPricing: {
        authors: ["Tucker, C."],
        year: "2010",
        title: "15.818 Pricing, Spring 2010",
        publisher: "MIT OpenCourseWare, Massachusetts Institute of Technology",
        url: "https://ocw.mit.edu/courses/15-818-pricing-spring-2010",
        checked: "2026-12-15"
    },

    costAccounting: {
        authors: ["The Open University"],
        year: "n.d.",
        title: "Fundamentals of cost accounting and environmental management accounting",
        details: "Milton Keynes: The Open University (OpenLearn)",
        publisher: "The Open University",
        url: "https://www.open.edu/openlearn/money-business/fundamentals-cost-accounting-and-environmental-management-accounting",
        checked: "2026-12-15"
    },

    employersLiability: {
        authors: ["Health and Safety Executive"],
        year: "2012",
        title: "Employers' Liability (Compulsory Insurance) Act 1969: a brief guide for employers",
        details: "HSE40(rev4)",
        publisher: "Health and Safety Executive",
        url: "https://www.hse.gov.uk/pubns/hse40.pdf",
        checked: "2026-12-15"
    },

    towsMatrix: {
        authors: ["Benzaghta, M.A.", "Elwalda, A.", "Mousa, M.M.", "Erkan, I.", "Rahman, M."],
        year: "2021",
        title: "SWOT analysis applications: an integrative literature review",
        in: "Journal of Global Business Insights",
        details: "6(1), pp. 55-73",
        publisher: "University of South Florida",
        url: "https://digitalcommons.usf.edu/globe/vol6/iss1/5/",
        checked: "2026-12-15"
    },

    ansoffMatrix: {
        authors: ["eCornell"],
        year: "2013",
        title: "Ansoff's growth strategy matrix",
        publisher: "eCornell, Cornell University",
        url: "https://ecornell.cornell.edu/wp-content/uploads/sites/8/2013/07/Ansoffs-Growth-Strategy-Matrix1.pdf",
        checked: "2026-12-15"
    },



    storeAsBillboard: {
        authors: ["Wang, K.", "Goldfarb, A."],
        year: "2017",
        title: "Can offline stores drive online sales?",
        in: "Journal of Marketing Research",
        details: "54(5), pp. 706-719. Reported by the University of Toronto, 16 December 2016",
        publisher: "University of Toronto, Rotman School of Management",
        url: "https://utoronto.ca/news/want-attract-shoppers-your-online-brand-go-offline-says-u-t-marketing-expert",
        checked: "2027-01-02"
    },

    freeSampleEffects: {
        authors: ["Bawa, K.", "Shoemaker, R.W."],
        year: "2004",
        title: "The effects of free sample promotions on incremental brand sales",
        in: "Marketing Science",
        details: "23(3), pp. 345-363",
        publisher: "INFORMS",
        url: "https://pubsonline.informs.org/doi/10.1287/mksc.1030.0052",
        checked: "2027-01-02"
    },

    promotionStockpiling: {
        authors: ["Chan, T.", "Narasimhan, C.", "Zhang, Q."],
        year: "2008",
        title: "Decomposing promotional effects with a dynamic structural model of flexible consumption",
        in: "Journal of Marketing Research",
        details: "45(4), pp. 487-498",
        publisher: "Washington University in St. Louis",
        url: "https://profiles.wustl.edu/en/publications/decomposing-promotional-effects-with-a-dynamic-structural-model-o/",
        checked: "2027-01-02"
    },

    equalMarketShare: {
        authors: ["Mundy, K.", "Bullen, S.G."],
        year: "2008",
        title: "Estimating market potential (is there a market?)",
        in: "Direct Answers for Direct Marketing, Business Tools 5",
        publisher: "North Carolina State University and North Carolina A&T State University",
        url: "https://cals.ncsu.edu/agricultural-and-resource-economics/wp-content/uploads/sites/46/2024/06/Estimating-Market-Potential.pdf",
        checked: "2027-01-02"
    },

    prospectsToCustomers: {
        authors: ["Laverty, M.", "Littel, C."],
        year: "2020",
        title: "8.6 Sales and customer service",
        in: "Entrepreneurship",
        inBook: true,
        details: "Houston: OpenStax",
        publisher: "OpenStax, Rice University",
        url: "https://openstax.org/books/entrepreneurship/pages/8-6-sales-and-customer-service",
        checked: "2027-01-02"
    },

    tenderWinRate: {
        authors: ["Flynn, A.", "Davis, P."],
        year: "2016",
        title: "Firms' experience of SME-friendly policy and their participation and success in public procurement",
        in: "Journal of Small Business and Enterprise Development",
        details: "23(3), pp. 616-635",
        publisher: "Cardiff University",
        url: "https://orca.cardiff.ac.uk/id/eprint/94446/",
        checked: "2026-12-15"
    },

    inStoreMarketingConversion: {
        authors: ["Fink, H.", "Graf, Y."],
        year: "2018",
        title: "Forecasting the effects of in-store marketing on conversion rates for online shops",
        in: "Forecasting",
        details: "1(1), pp. 70-89",
        publisher: "University of Regensburg",
        url: "https://epub.uni-regensburg.de/41647/",
        checked: "2026-12-28"
    },

    onlineRetailerSurvey2022: {
        authors: ["Zumstein, D.", "Oswald, C.", "Brauer, C."],
        year: "2022",
        title: "Online Retailer Survey 2022: Success factors and omnichannel services in digital commerce",
        details: "Section 3.4, Conversion rate, Figure 18 and Table 12",
        publisher: "ZHAW School of Management and Law",
        url: "https://digitalcollection.zhaw.ch/handle/11475/25919",
        checked: "2026-12-28"
    },

    mobileConversionGap: {
        authors: ["Yuen, V.", "Townsend, C.", "Tsiros, M."],
        year: "2026",
        title: "When and why consumers avoid purchase on smartphones",
        in: "Journal of Marketing",
        details: "OnlineFirst",
        publisher: "American Marketing Association",
        url: "https://journals.sagepub.com/doi/10.1177/00222429261488054",
        checked: "2026-12-28"
    },

    shopperIntentPrediction: {
        authors: ["Requena, B.", "Cassani, G.", "Tagliabue, J.", "Greco, C.", "Lacasa, L."],
        year: "2020",
        title: "Shopper intent prediction from clickstream e-commerce data with minimal browsing information",
        in: "Scientific Reports",
        details: "10, 16983",
        publisher: "National Library of Medicine, PubMed Central",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7550603/",
        checked: "2026-12-28"
    },

    jobsToBeDone: {
        authors: ["Christensen, C.M.", "Cook, S.", "Hall, T."],
        year: "2006",
        title: "What customers want from your products",
        in: "Working Knowledge",
        publisher: "Harvard Business School",
        url: "https://www.library.hbs.edu/working-knowledge/what-customers-want-from-your-products",
        checked: "2026-12-15"
    },



    // (THE COUNTRY LAW OF AN "i" (Interface 9 s8 item 5; owner, 2026-12-15): who pays tax on a business's profit, and what an employer adds to pay, by country.)
    ukBusinessStructures: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Set up a business",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/business-legal-structures",
        checked: "2026-12-15"
    },

    ieWhatIsABusiness: {
        authors: ["Revenue"],
        year: "2026",
        title: "What is a business?",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/starting-a-business/what-is-a-business/index.aspx",
        checked: "2026-12-15"
    },

    usSingleMemberLlc: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Single member limited liability companies",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/single-member-limited-liability-companies",
        checked: "2026-12-15"
    },

    caSoleProprietorship: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Sole proprietorship",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/small-businesses-self-employed-income/setting-your-business/sole-proprietorship.html",
        checked: "2026-12-15"
    },

    auBusinessStructuresTax: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Business structures: key tax obligations",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/starting-registering-or-closing-a-business/starting-your-own-business/business-structures-key-tax-obligations",
        checked: "2026-12-15"
    },

    nzBusinessTaxRates: {
        authors: ["Inland Revenue"],
        year: "2024",
        title: "Tax rates for businesses",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/income-tax/income-tax-for-businesses-and-organisations/tax-rates-for-businesses",
        checked: "2026-12-15"
    },

    ukEmployerRates: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Rates and thresholds for employers 2026 to 2027",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027",
        checked: "2026-12-15"
    },

    iePrsiClassA: {
        authors: ["Department of Social Protection"],
        year: "2026",
        title: "PRSI Class A rates",
        publisher: "Government of Ireland",
        url: "https://www.gov.ie/en/publication/ffa563-prsi-class-a-rates",
        checked: "2026-12-15"
    },

    usEmployersTaxGuide: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Publication 15 (2026), (Circular E), Employer's Tax Guide",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/publications/p15",
        checked: "2026-12-15"
    },

    usStateUiContacts: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "Contacts for State UI Tax Information and Assistance",
        publisher: "Employment and Training Administration",
        url: "https://oui.doleta.gov/unemploy/agencies.asp",
        checked: "2026-12-15"
    },

    caPayrollGuide: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Employers' guide: payroll deductions and remittances (T4001)",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4001/employers-guide-payroll-deductions-remittances.html",
        checked: "2026-12-15"
    },

    auSuperGuarantee: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Super guarantee",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee",
        checked: "2026-12-15"
    },

    nzKiwiSaverEmployer: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Employer contributions to KiwiSaver schemes and complying funds",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/kiwisaver/kiwisaver-for-employers/contributions-and-deductions/employer-contributions-to-kiwisaver-and-complying-funds",
        checked: "2026-12-15"
    },

    // The public holidays register (PublicHolidays.ts; the merged time plan, holidays 1; Questions 19 s4.14): one official page per list, read 2026-12-16.
    ukBankHolidays: {
        authors: ["GOV.UK"],
        year: "2026",
        title: "UK bank holidays",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/bank-holidays",
        checked: "2026-12-16"
    },

    iePublicHolidays: {
        authors: ["Workplace Relations Commission"],
        year: "2026",
        title: "Public holidays",
        publisher: "Workplace Relations Commission",
        url: "https://www.workplacerelations.ie/en/what_you_should_know/public-holidays",
        checked: "2026-12-16"
    },

    usFederalHolidays: {
        authors: ["U.S. Office of Personnel Management"],
        year: "2026",
        title: "Federal holidays",
        publisher: "U.S. Office of Personnel Management",
        url: "https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/",
        checked: "2026-12-16"
    },

    caFederalHolidays: {
        authors: ["Employment and Social Development Canada"],
        year: "2025",
        title: "General holidays",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/employment-social-development/services/labour-standards/reports/holidays.html",
        checked: "2026-12-16"
    },

    onPublicHolidays: {
        authors: ["Government of Ontario"],
        year: "2026",
        title: "Your guide to the Employment Standards Act: Public holidays",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/public-holidays",
        checked: "2026-12-16"
    },

    bcStatHolidays: {
        authors: ["Province of British Columbia"],
        year: "2026",
        title: "Statutory holidays",
        publisher: "Province of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/statutory-holidays",
        checked: "2026-12-16"
    },

    abGeneralHolidays: {
        authors: ["Government of Alberta"],
        year: "2026",
        title: "Alberta general holidays",
        publisher: "Government of Alberta",
        url: "https://www.alberta.ca/alberta-general-holidays",
        checked: "2026-12-16"
    },

    skPublicHolidays: {
        authors: ["Government of Saskatchewan"],
        year: "2026",
        title: "List of Saskatchewan public holidays",
        publisher: "Government of Saskatchewan",
        url: "https://www.saskatchewan.ca/business/employment-standards/public-statutory-holidays/list-of-saskatchewan-public-holidays",
        checked: "2026-12-16"
    },

    mbGeneralHolidays: {
        authors: ["Manitoba Employment Standards"],
        year: "2026",
        title: "General holidays",
        publisher: "Government of Manitoba",
        url: "https://www.gov.mb.ca/labour/standards/doc,gen-holidays-after-april-30-07,factsheet.html",
        checked: "2026-12-16"
    },

    qcStatHolidays: {
        authors: ["CNESST"],
        year: "2026",
        title: "List of paid statutory holidays",
        publisher: "Commission des normes, de l'équité, de la santé et de la sécurité du travail",
        url: "https://www.cnesst.gouv.qc.ca/en/working-conditions/leave/statutory-holidays/list-paid-statutory-holidays",
        checked: "2026-12-16"
    },

    nbPublicHolidays: {
        authors: ["Government of New Brunswick"],
        year: "2026",
        title: "Paid public holidays, vacation time and pay",
        publisher: "Government of New Brunswick",
        url: "https://www.gnb.ca/en/topic/jobs-workplaces/labour-market-workforce/employment-standards/holiday-vacation.html",
        checked: "2026-12-16"
    },

    nsHolidayPay: {
        authors: ["Province of Nova Scotia"],
        year: "2026",
        title: "Holiday pay",
        publisher: "Province of Nova Scotia",
        url: "https://novascotia.ca/lae/employmentrights/holidaypay.asp",
        checked: "2026-12-16"
    },

    pePaidHolidays: {
        authors: ["Government of Prince Edward Island"],
        year: "2026",
        title: "Paid holidays",
        publisher: "Government of Prince Edward Island",
        url: "https://www.princeedwardisland.ca/en/information/workforce-and-advanced-learning/paid-holidays",
        checked: "2026-12-16"
    },

    nlPublicHolidays: {
        authors: ["Government of Newfoundland and Labrador"],
        year: "2002",
        title: "Remembrance Day: Province's sixth paid public holiday",
        publisher: "Government of Newfoundland and Labrador",
        url: "https://www.releases.gov.nl.ca/releases/2002/labour/1106n06.htm",
        checked: "2026-12-16"
    },

    ytGeneralHolidays: {
        authors: ["Government of Yukon"],
        year: "2025",
        title: "Employment Standards Act: General holiday pay",
        publisher: "Government of Yukon",
        url: "https://yukon.ca/sites/default/files/2025-12/cs-general-holiday-pay-fact-sheet-dec-2025.pdf",
        checked: "2026-12-16"
    },

    ntStatHolidays: {
        authors: ["Government of the Northwest Territories"],
        year: "2026",
        title: "Employment standards: Frequently asked questions",
        publisher: "Government of the Northwest Territories",
        url: "https://www.ece.gov.nt.ca/en/services/employment-standards/frequently-asked-questions",
        checked: "2026-12-16"
    },

    nuGeneralHolidays: {
        authors: ["Government of Nunavut"],
        year: "2025",
        title: "Labour Standards Act, consolidation",
        publisher: "Government of Nunavut",
        url: "https://www.gov.nu.ca/sites/default/files/policies-legislations/2025-11/Labour_Standards_Act__2022_.pdf",
        checked: "2026-12-16"
    },

    auPublicHolidays: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "2027 public holidays",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/employment-conditions/public-holidays/2027-public-holidays",
        checked: "2026-12-16"
    },

    qldPublicHolidays: {
        authors: ["Queensland Government"],
        year: "2026",
        title: "Public holidays",
        publisher: "Queensland Government",
        url: "https://www.qld.gov.au/recreation/travel/holidays/public",
        checked: "2026-12-16"
    },

    qldShowHolidays: {
        authors: ["Queensland Government"],
        year: "2026",
        title: "Show holiday dates",
        publisher: "Queensland Government",
        url: "https://www.qld.gov.au/recreation/travel/holidays/show",
        checked: "2026-12-16"
    },

    nzPublicHolidays: {
        authors: ["Employment New Zealand"],
        year: "2026",
        title: "Public holidays and anniversary dates",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/leave-and-holidays/public-holidays/public-holidays-and-anniversary-dates",
        checked: "2026-12-16"
    },

    dataProtectionFee: {
        authors: ["Department for Science, Innovation and Technology"],
        year: "2025",
        title: "Data protection fee regime: government response",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/consultations/data-protection-fee-regime-proposed-changes/outcome/data-protection-fee-regime-government-response",
        checked: "2026-12-27"
    },

    smallBusinessRateRelief: {
        authors: ["GOV.UK"],
        year: "n.d.",
        title: "Small business rate relief",
        in: "Apply for business rate relief",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/apply-for-business-rate-relief/small-business-rate-relief",
        checked: "2026-12-27"
    },

    hallmarkingSummary: {
        authors: ["British Hallmarking Council"],
        year: "2022",
        title: "Hallmarking: practical guidance - summary",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/hallmarking-guidance-notes/hallmarking-is-the-law-guidance-summary",
        checked: "2026-12-27"
    },

    ieHallmarkingAct: {
        authors: ["Ireland"],
        year: "1981",
        title: "Hallmarking Act 1981",
        publisher: "Irish Statute Book",
        url: "https://www.irishstatutebook.ie/eli/1981/act/18/enacted/en/print",
        checked: "2026-12-27"
    },

    ukCancellationPeriod: {
        authors: ["United Kingdom"],
        year: "2013",
        title: "The Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013, regulation 30: normal cancellation period",
        publisher: "legislation.gov.uk",
        url: "https://www.legislation.gov.uk/uksi/2013/3134/regulation/30",
        checked: "2026-12-27"
    },

    euCancellationPeriod: {
        authors: ["European Parliament and Council of the European Union"],
        year: "2011",
        title: "Directive 2011/83/EU on consumer rights, Article 9: right of withdrawal",
        publisher: "EUR-Lex",
        url: "https://eur-lex.europa.eu/eli/dir/2011/83/oj",
        checked: "2026-12-27"
    },

    ontarioPublicHolidays: {
        authors: ["Government of Ontario"],
        year: "2024",
        title: "Public holidays",
        in: "Your guide to the Employment Standards Act",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/your-guide-employment-standards-act-0/public-holidays",
        checked: "2026-12-27"
    },

    nzPublicHolidayPay: {
        authors: ["Employment New Zealand"],
        year: "n.d.",
        title: "Public holidays rights for employees",
        publisher: "Employment New Zealand",
        url: "https://www.employment.govt.nz/leave-and-holidays/public-holidays/public-holidays-rights-for-employees",
        checked: "2026-12-27"
    },

    confirmationStatement: {
        authors: ["Companies House"],
        year: "2022",
        title: "Confirmation statement guidance",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/confirmation-statement-guidance",
        checked: "2026-12-27"
    },

    companyTaxReturns: {
        authors: ["HM Revenue & Customs"],
        year: "n.d.",
        title: "Company Tax Returns",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/company-tax-returns",
        checked: "2026-12-27"
    },

    pscGuidance: {
        authors: ["Companies House"],
        year: "2022",
        title: "People with significant control (PSCs)",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/people-with-significant-control-pscs",
        checked: "2026-12-27"
    },

    registerEmployer: {
        authors: ["HM Revenue & Customs"],
        year: "n.d.",
        title: "Register as an employer",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/register-employer",
        checked: "2026-12-27"
    },

    rboFaqs: {
        authors: ["Register of Beneficial Ownership"],
        year: "n.d.",
        title: "Register of Beneficial Ownership",
        publisher: "Register of Beneficial Ownership",
        url: "https://rbo.gov.ie/",
        checked: "2026-12-26"
    },

    gbToysImporterDetails: {
        authors: ["Office for Product Safety and Standards"],
        year: "2025",
        title: "Toys (Safety) Regulations 2011: Great Britain",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/toys-safety-regulations-2011/toys-safety-regulations-2011-great-britain",
        checked: "2026-12-27"
    },

    caGstHstRates: {
        authors: ["Canada Revenue Agency"],
        year: "2025",
        title: "GST/HST calculator (and rates)",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html",
        checked: "2026-12-27"
    },

    abOvertime: {
        authors: ["Government of Alberta"],
        year: "2026",
        title: "Overtime hours and overtime pay",
        publisher: "Government of Alberta",
        url: "https://www.alberta.ca/overtime-hours-overtime-pay",
        checked: "2026-12-27"
    },

    bcOvertime: {
        authors: ["Government of British Columbia"],
        year: "2026",
        title: "Overtime pay",
        publisher: "Government of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/hours/overtime-pay",
        checked: "2026-12-27"
    },

    mbOvertime: {
        authors: ["Government of Manitoba"],
        year: "2026",
        title: "Overtime: fact sheet",
        publisher: "Manitoba Employment Standards",
        url: "https://gov.mb.ca/labour/standards/doc,overtime,factsheet.html",
        checked: "2026-12-27"
    },

    nbOvertime: {
        authors: ["Government of New Brunswick"],
        year: "2026",
        title: "Salaire minimum, heures supplémentaires et salaire de présence minimale",
        publisher: "Government of New Brunswick",
        url: "https://www.gnb.ca/fr/sujet/emplois-lieux-travail/marche-du-travail/normes-emploi/salaire-payee.html",
        checked: "2026-12-27"
    },

    nlOvertime: {
        authors: ["House of Assembly of Newfoundland and Labrador"],
        year: "2026",
        title: "Labour Standards Regulations, ss.5 and 9",
        publisher: "House of Assembly of Newfoundland and Labrador",
        url: "https://www.assembly.nl.ca/Legislation/sr/Regulations/rc960781.htm",
        checked: "2026-12-27"
    },

    nsOvertime: {
        authors: ["Government of Nova Scotia"],
        year: "2026",
        title: "Overtime",
        publisher: "Nova Scotia Labour Standards",
        url: "https://novascotia.ca/lae/employmentrights/overtime.asp",
        checked: "2026-12-27"
    },

    peOvertime: {
        authors: ["Government of Prince Edward Island"],
        year: "2026",
        title: "Overtime",
        publisher: "Government of Prince Edward Island",
        url: "https://princeedwardisland.ca/en/information/workforce-advanced-learning-and-population/overtime",
        checked: "2026-12-27"
    },

    qcOvertime: {
        authors: ["CNESST"],
        year: "2026",
        title: "Overtime",
        publisher: "Commission des normes, de l'équité, de la santé et de la sécurité du travail",
        url: "https://www.cnesst.gouv.qc.ca/en/working-conditions/salaire-paye/salaire/overtime",
        checked: "2026-12-27"
    },

    skOvertime: {
        authors: ["Government of Saskatchewan"],
        year: "2026",
        title: "Overtime in a day versus overtime in a week",
        publisher: "Government of Saskatchewan",
        url: "https://www.saskatchewan.ca/en/business/employment-standards/overtime/general-overtime-information/overtime-in-a-day-versus-overtime-in-a-week",
        checked: "2026-12-27"
    },

    ntOvertime: {
        authors: ["Government of the Northwest Territories"],
        year: "2026",
        title: "Employment standards fact sheet",
        publisher: "Education, Culture and Employment",
        url: "https://www.ece.gov.nt.ca/en/content/employment-standards-fact-sheet",
        checked: "2026-12-27"
    },

    nuOvertime: {
        authors: ["Government of Nunavut"],
        year: "2026",
        title: "Labour Standards Act, ss.4 and 11",
        publisher: "Government of Nunavut",
        url: "https://gov.nu.ca/sites/default/files/labour_standards_act.pdf",
        checked: "2026-12-27"
    },

    ytOvertime: {
        authors: ["Government of Yukon"],
        year: "2026",
        title: "Employment standards: general fact sheet",
        publisher: "Government of Yukon",
        url: "https://yukon.ca/sites/yukon.ca/files/cs/cs-employment-standards-general-fact-sheet.pdf",
        checked: "2026-12-27"
    },

    usCaOvertime: {
        authors: ["California Department of Industrial Relations"],
        year: "2026",
        title: "Overtime: frequently asked questions",
        publisher: "Division of Labor Standards Enforcement",
        url: "https://dir.ca.gov/dlse/FAQ_Overtime.htm",
        checked: "2026-12-27"
    },

    usAkOvertime: {
        authors: ["Alaska Department of Labor and Workforce Development"],
        year: "2026",
        title: "Alaska Wage and Hour Act",
        publisher: "Labor Standards and Safety",
        url: "https://dol.alaska.gov/lss/whact.htm",
        checked: "2026-12-27"
    },

    usCoOvertime: {
        authors: ["Colorado Department of Labor and Employment"],
        year: "2026",
        title: "COMPS Order #40 poster, 2026",
        publisher: "Division of Labor Standards and Statistics",
        url: "https://cdle.colorado.gov/sites/cdle/files/2026_comps_order_poster_english_%5Baccessible%5D.pdf",
        checked: "2026-12-27"
    },

    usNvOvertime: {
        authors: ["Nevada Labor Commissioner"],
        year: "2026",
        title: "Annual bulletin: daily overtime, 1 July 2026",
        publisher: "Office of the Labor Commissioner",
        url: "https://labor.nv.gov/uploadedFiles/labornvgov/content/Employer/26.06.29%20Annual%20Bulletin%20-%20Daily%20Overtime.pdf",
        checked: "2026-12-27"
    },

    qcEmployerRates2026: {
        authors: ["Revenu Québec"],
        year: "2026",
        title: "Principal changes for 2026",
        publisher: "Revenu Québec",
        url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/",
        checked: "2026-12-27"
    },

    qcEmployerRates2027: {
        authors: ["Revenu Québec"],
        year: "2026",
        title: "Principal changes for 2027",
        publisher: "Revenu Québec",
        url: "https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2026/",
        checked: "2026-12-27"
    },

    onEht: {
        authors: ["Ontario Ministry of Finance"],
        year: "2026",
        title: "Employer Health Tax (EHT): tax exemption",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/employer-health-tax-eht/tax-exemption",
        checked: "2026-12-27"
    },

    bcEht: {
        authors: ["Government of British Columbia"],
        year: "2026",
        title: "Employer health tax overview",
        publisher: "Government of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/taxes/employer-health-tax/employer-health-tax-overview",
        checked: "2026-12-27"
    },

    mbHeLevy: {
        authors: ["Government of Manitoba"],
        year: "2026",
        title: "Health and Post Secondary Education Tax Levy",
        publisher: "Manitoba Finance",
        url: "https://www.gov.mb.ca/finance/taxation/taxes/payroll.html",
        checked: "2026-12-27"
    },

    nlHapset: {
        authors: ["Government of Newfoundland and Labrador"],
        year: "2026",
        title: "Health and Post-Secondary Education Tax",
        publisher: "Department of Finance",
        url: "https://www.gov.nl.ca/fin/tax-programs-incentives/business/education/",
        checked: "2026-12-27"
    },

    auPayrollTax: {
        authors: ["Australian Government"],
        year: "2026",
        title: "Payroll tax",
        publisher: "business.gov.au",
        url: "https://business.gov.au/finance/taxation/payroll-tax",
        checked: "2026-12-27"
    },

    auWorkersComp: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "Workers compensation",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/leave/workers-compensation",
        checked: "2026-12-27"
    },

    auWhsRegulators: {
        authors: ["Safe Work Australia"],
        year: "2026",
        title: "WHS regulators and workers' compensation authorities contact information",
        publisher: "Safe Work Australia",
        url: "https://www.safeworkaustralia.gov.au/law-and-regulation/whs-regulators-and-workers-compensation-authorities-contact-information",
        checked: "2026-12-27"
    },

    waWhichSystem: {
        authors: ["Government of Western Australia"],
        year: "2026",
        title: "Which system of employment laws applies",
        publisher: "Private Sector Labour Relations",
        url: "https://www.wa.gov.au/organisation/private-sector-labour-relations/which-system-of-employment-laws-applies",
        checked: "2026-12-27"
    },

    auAboutAwards: {
        authors: ["Fair Work Ombudsman"],
        year: "2026",
        title: "About awards",
        publisher: "Fair Work Ombudsman",
        url: "https://www.fairwork.gov.au/employment-conditions/awards/about-awards",
        checked: "2026-12-27"
    },

    ieEros: {
        authors: ["Labour Court"],
        year: "2026",
        title: "Employment Regulation Orders",
        publisher: "Labour Court",
        url: "https://labourcourt.ie/en/industrial-relations/employment-regulation-orders/",
        checked: "2026-12-27"
    },

    scotAgriWages: {
        authors: ["Scottish Government"],
        year: "2026",
        title: "The Agricultural Wages (Scotland) Order (No. 73) 2026",
        publisher: "Scottish Government",
        url: "https://www.gov.scot/publications/agricultural-wages-scotland-order-no-73-2026/pages/1/",
        checked: "2026-12-27"
    },

    niAgriWages: {
        authors: ["DAERA"],
        year: "2026",
        title: "Agricultural Wages Board: rates of pay, orders and reports",
        publisher: "Department of Agriculture, Environment and Rural Affairs",
        url: "https://www.daera-ni.gov.uk/articles/awb-agricultural-rates-pay-orders-and-reports",
        checked: "2026-12-27"
    },

    usCaAbcTest: {
        authors: ["California Department of Industrial Relations"],
        year: "2026",
        title: "Independent contractor versus employee",
        publisher: "Division of Labor Standards Enforcement",
        url: "https://www.dir.ca.gov/dlse/faq_independentcontractor.htm",
        checked: "2026-12-27"
    },

    walesAgriWages: {
        authors: ["Welsh Government"],
        year: "2026",
        title: "Agricultural minimum wage changes from 1 April 2026",
        publisher: "Welsh Government",
        url: "https://www.gov.wales/agricultural-wages-minimum-rates-pay",
        checked: "2026-12-27"
    },

    usStateUiLaws: {
        authors: ["U.S. Department of Labor"],
        year: "2026",
        title: "Significant provisions of state unemployment insurance laws, January 2026",
        publisher: "U.S. Department of Labor, Employment and Training Administration",
        url: "https://oui.doleta.gov/unemploy/content/sigpros/2020-2029/January2026.pdf",
        checked: "2026-12-27"
    },

    caExtraProvincial: {
        authors: ["Corporations Canada"],
        year: "2026",
        title: "Provincial registration of federal business corporations",
        publisher: "Innovation, Science and Economic Development Canada",
        url: "https://ised-isde.canada.ca/site/corporations-canada/en/node/168",
        checked: "2026-12-27"
    },

    bcPstRegister: {
        authors: ["Government of British Columbia"],
        year: "2026",
        title: "Register to collect PST",
        publisher: "Government of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/taxes/sales-taxes/pst/register",
        checked: "2026-12-27"
    },

    skPstNumber: {
        authors: ["Government of Saskatchewan"],
        year: "2026",
        title: "Apply for a PST number",
        publisher: "Government of Saskatchewan",
        url: "https://www.saskatchewan.ca/business/taxes-licensing-and-reporting/provincial-taxes-policies-and-bulletins/provincial-sales-tax/apply-for-a-pst-number",
        checked: "2026-12-27"
    },

    mbRstRegister: {
        authors: ["Manitoba Finance"],
        year: "2026",
        title: "Bulletin No. 004: Registration requirements",
        publisher: "Government of Manitoba",
        url: "https://www.gov.mb.ca/finance/taxation/pubs/bulletins/004.pdf",
        checked: "2026-12-27"
    },

    qcQstRegister: {
        authors: ["Revenu Québec"],
        year: "2026",
        title: "Registering for the GST and QST",
        publisher: "Revenu Québec",
        url: "https://www.revenuquebec.ca/en/businesses/consumption-taxes/gsthst-and-qst/registering-for-the-gst-and-qst/",
        checked: "2026-12-27"
    },

    walesRateRelief: {
        authors: ["Business Wales"],
        year: "2026",
        title: "Non-domestic rates: small business rates relief",
        publisher: "Welsh Government",
        url: "https://businesswales.gov.wales/non-domestic-rates-small-business-rates-relief",
        checked: "2026-12-27"
    },

    scotlandRateRelief: {
        authors: ["mygov.scot"],
        year: "2026",
        title: "Reliefs you may be able to get",
        in: "Non-domestic rates relief",
        publisher: "Scottish Government",
        url: "https://www.mygov.scot/non-domestic-rates-relief/reliefs-available",
        checked: "2026-12-27"
    },

    niRateRelief: {
        authors: ["Department of Finance (Northern Ireland)"],
        year: "2010",
        title: "The Rates (Small Business Hereditament Relief) Regulations (Northern Ireland) 2010, regulation 3",
        publisher: "legislation.gov.uk",
        url: "https://www.legislation.gov.uk/nisr/2010/4/regulation/3",
        checked: "2026-12-27"
    },

    niManufacturedGoods: {
        authors: ["Office for Product Safety and Standards"],
        year: "2026",
        title: "Placing manufactured goods on the market in Northern Ireland",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/placing-manufactured-goods-on-the-market-in-northern-ireland",
        checked: "2026-12-27"
    },

    hseniEmployersLiability: {
        authors: ["Health and Safety Executive for Northern Ireland"],
        year: "n.d.",
        title: "Employers' Liability Compulsory Insurance",
        publisher: "HSENI",
        url: "https://www.hseni.gov.uk/node/625",
        checked: "2026-12-27"
    },

    scottishIncomeTax: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Income Tax in Scotland",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/scottish-income-tax",
        checked: "2026-12-27"
    },

    oaicSmallBusiness: {
        authors: ["Office of the Australian Information Commissioner"],
        year: "2024",
        title: "Small business",
        publisher: "OAIC",
        url: "https://www.oaic.gov.au/privacy/privacy-for-organisations/small-business",
        checked: "2026-12-27"
    },

    imroPublicPerformance: {
        authors: ["Irish Music Rights Organisation"],
        year: "2026",
        title: "IMRO public performance licences 2026",
        in: "Register of Copyright Licensing Bodies",
        publisher: "Intellectual Property Office of Ireland",
        url: "https://www.ipoi.gov.ie/media/ulcoq3gf/imro-public-performance-licences-2026.pdf",
        checked: "2026-12-27"
    },

    auPlayingMusic: {
        authors: ["business.gov.au"],
        year: "2024",
        title: "Playing music in your business",
        publisher: "Australian Government",
        url: "https://business.gov.au/legal/playing-music-in-your-business",
        checked: "2026-12-27"
    },

    nzPublicUse: {
        authors: ["Intellectual Property Office of New Zealand"],
        year: "2026",
        title: "Public use of copyright works",
        publisher: "IPONZ",
        url: "https://www.iponz.govt.nz/get-ip/copyright/use-of-copyright-works/",
        checked: "2026-12-27"
    },

    prop65Businesses: {
        authors: ["Office of Environmental Health Hazard Assessment"],
        year: "2016",
        title: "Businesses and Proposition 65",
        publisher: "State of California",
        url: "https://oehha.ca.gov/proposition-65/businesses-and-proposition-65",
        checked: "2026-12-27"
    },

    nzAccBar: {
        authors: ["New Zealand Parliament"],
        year: "2001",
        title: "Accident Compensation Act 2001, section 317: Proceedings for personal injury",
        publisher: "New Zealand Legislation",
        url: "https://www.legislation.govt.nz/act/public/2001/49/en/latest",
        checked: "2026-12-27"
    },

    hseLevFaqs: {
        authors: ["Health and Safety Executive"],
        year: "n.d.",
        title: "LEV: frequently asked questions",
        publisher: "Health and Safety Executive",
        url: "https://www.hse.gov.uk/lev/faqs.htm",
        checked: "2026-12-27"
    },

    hsaLevGuidance: {
        authors: ["Health and Safety Authority"],
        year: "2021",
        title: "Local exhaust ventilation (LEV) guidance",
        publisher: "Health and Safety Authority",
        url: "https://www.hsa.ie/eng/Publications_and_Forms/Publications/Occupational_Health/Local_Exhaust_Ventilation_LEV_Guidance.pdf",
        checked: "2026-12-27"
    },

    oshaWoodDust: {
        authors: ["Occupational Safety and Health Administration"],
        year: "n.d.",
        title: "Woodworking eTool: wood dust",
        publisher: "U.S. Department of Labor",
        url: "https://www.osha.gov/etools/woodworking/production/wood-dust",
        checked: "2026-12-27"
    },

    ontarioDesignatedSubstances: {
        authors: ["Government of Ontario"],
        year: "n.d.",
        title: "Guide to designated substances in the workplace: controlling exposure",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/guide-designated-substances-workplace/controlling-exposure",
        checked: "2026-12-27"
    },

    qldLev: {
        authors: ["WorkSafe Queensland"],
        year: "n.d.",
        title: "Local exhaust ventilation (LEV)",
        publisher: "Queensland Government",
        url: "https://www.worksafe.qld.gov.au/safety-and-prevention/creating-safe-work/managing-risks/local-exhaust-ventilation-lev",
        checked: "2026-12-27"
    },

    nzLevQuickGuide: {
        authors: ["WorkSafe New Zealand"],
        year: "n.d.",
        title: "Local exhaust ventilation quick guide",
        publisher: "WorkSafe New Zealand",
        url: "https://worksafe.govt.nz/topic-and-industry/fumes/local-exhaust-ventilation-quick-guide/",
        checked: "2026-12-27"
    },

    hsePssr: {
        authors: ["Health and Safety Executive"],
        year: "n.d.",
        title: "Pressure Systems Safety Regulations 2000 (PSSR)",
        publisher: "Health and Safety Executive",
        url: "https://www.hse.gov.uk/pressure-systems/pssr.htm",
        checked: "2026-12-27"
    },

    hsaPressureSystems: {
        authors: ["Health and Safety Authority"],
        year: "n.d.",
        title: "General Application (Amendment) Regulations: pressure systems",
        publisher: "Health and Safety Authority",
        url: "https://hsa.ie/eng/Publications_and_Forms/Publications/General_Application_Regulations/General_Application_Amendment_Regulations_Pressure_Systems.pdf",
        checked: "2026-12-27"
    },

    calOshaPressure: {
        authors: ["California Division of Occupational Safety and Health"],
        year: "n.d.",
        title: "Pressure vessels",
        publisher: "State of California Department of Industrial Relations",
        url: "https://www.dir.ca.gov/dosh/pressure.html",
        checked: "2026-12-27"
    },

    tssaPressureVessels: {
        authors: ["Technical Standards and Safety Authority"],
        year: "n.d.",
        title: "Boilers and pressure vessels FAQs",
        publisher: "Technical Standards and Safety Authority",
        url: "https://www.tssa.org/boilers-and-pressure-vessels-faqs",
        checked: "2026-12-27"
    },

    qldPlantRegistration: {
        authors: ["Business Queensland"],
        year: "2019",
        title: "Plant equipment requiring registration in Queensland",
        publisher: "Queensland Government",
        url: "https://www.business.qld.gov.au/running-business/whs/plant-registration/required",
        checked: "2026-12-27"
    },

    nzPecpr: {
        authors: ["New Zealand Government"],
        year: "1999",
        title: "Health and Safety in Employment (Pressure Equipment, Cranes, and Passenger Ropeways) Regulations 1999",
        publisher: "New Zealand Legislation",
        url: "https://www.legislation.govt.nz/secondary-legislation/pco-drafted/1999/128/en/latest/",
        checked: "2026-12-27"
    },

    ukWaterFittings: {
        authors: ["UK Government"],
        year: "1999",
        title: "Water Supply (Water Fittings) Regulations 1999, regulation 5",
        publisher: "legislation.gov.uk",
        url: "https://www.legislation.gov.uk/uksi/1999/1148/regulation/5",
        checked: "2026-12-27"
    },

    cruWaterConnections: {
        authors: ["Commission for Regulation of Utilities"],
        year: "n.d.",
        title: "Water and wastewater connections",
        publisher: "Commission for Regulation of Utilities",
        url: "https://cru.ie/consumer-information/connections-and-disconnections/water-and-waste-water-connections",
        checked: "2026-12-27"
    },

    nycCrossConnection: {
        authors: ["New York City Department of Environmental Protection"],
        year: "n.d.",
        title: "Cross connection controls",
        publisher: "City of New York",
        url: "https://www.nyc.gov/site/dep/about/cross-connection-controls.page",
        checked: "2026-12-27"
    },

    torontoBackflow: {
        authors: ["City of Toronto"],
        year: "n.d.",
        title: "Backflow prevention program",
        publisher: "City of Toronto",
        url: "https://www.toronto.ca/services-payments/water-environment/water-sewer-related-permits-and-bylaws/water-supply-by-law/backflow-prevention-program/",
        checked: "2026-12-27"
    },

    sydneyWaterBackflow: {
        authors: ["Sydney Water"],
        year: "n.d.",
        title: "Backflow prevention",
        publisher: "Sydney Water",
        url: "https://sydneywater.com.au/your-business/meeting-your-responsibilities/backflow-prevention.html",
        checked: "2026-12-27"
    },

    watercareBackflow: {
        authors: ["Watercare"],
        year: "n.d.",
        title: "Backflow",
        publisher: "Watercare",
        url: "https://www.watercare.co.nz/Water-and-wastewater/Backflow",
        checked: "2026-12-27"
    },

    ukWaterIndustryAct118: {
        authors: ["UK Parliament"],
        year: "1991",
        title: "Water Industry Act 1991, section 118",
        publisher: "legislation.gov.uk",
        url: "https://legislation.gov.uk/ukpga/1991/56/section/118",
        checked: "2026-12-27"
    },

    uisceTradeEffluent: {
        authors: ["Uisce Éireann"],
        year: "n.d.",
        title: "About trade effluent",
        publisher: "Uisce Éireann",
        url: "https://www.water.ie/business/trade-effluent/about",
        checked: "2026-12-27"
    },

    pierceHairPet: {
        authors: ["Pierce County"],
        year: "n.d.",
        title: "Sewer: hair salons and pet grooming",
        publisher: "Pierce County, Washington",
        url: "https://www.piercecountywa.gov/DocumentCenter/View/41803/Sewer-Hair-Salons-and-Pet-Grooming",
        checked: "2026-12-27"
    },

    sydneyWaterTrade: {
        authors: ["Sydney Water"],
        year: "n.d.",
        title: "Commercial trade wastewater",
        publisher: "Sydney Water",
        url: "https://www.sydneywater.com.au/your-business/managing-trade-wastewater/commercial-trade-wastewater.html",
        checked: "2026-12-27"
    },

    aucklandTradeWaste: {
        authors: ["Auckland Council"],
        year: "n.d.",
        title: "Trade waste bylaw",
        publisher: "Auckland Council",
        url: "https://aucklandcouncil.govt.nz/en/plans-policies-bylaws-reports-projects/bylaws/trade-waste-bylaw.html",
        checked: "2026-12-27"
    },

    hseLiftingExaminations: {
        authors: ["Health and Safety Executive"],
        year: "n.d.",
        title: "Thorough examinations and inspections of lifting equipment",
        publisher: "Health and Safety Executive",
        url: "https://hse.gov.uk/work-equipment-machinery/thorough-examinations-lifting-equipment.htm",
        checked: "2026-12-27"
    },

    ieGeneralApplicationSch1: {
        authors: ["Government of Ireland"],
        year: "2007",
        title: "Safety, Health and Welfare at Work (General Application) Regulations 2007, Schedule 1",
        publisher: "Law Reform Commission",
        url: "https://revisedacts.lawreform.ie/eli/2007/si/299/schedule/1/revised/en/html",
        checked: "2026-12-27"
    },

    oshaCranes: {
        authors: ["Occupational Safety and Health Administration"],
        year: "n.d.",
        title: "1910.179: overhead and gantry cranes",
        publisher: "U.S. Department of Labor",
        url: "https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.179",
        checked: "2026-12-27"
    },

    ontarioPreStart: {
        authors: ["Government of Ontario"],
        year: "n.d.",
        title: "Guideline for pre-start health and safety reviews",
        publisher: "Government of Ontario",
        url: "https://www.ontario.ca/document/guideline-pre-start-health-and-safety-reviews/pre-start-reviews-psrs",
        checked: "2026-12-27"
    },

    hseInspectionWorkEquipment: {
        authors: ["Health and Safety Executive"],
        year: "n.d.",
        title: "Inspection of work equipment",
        publisher: "Health and Safety Executive",
        url: "https://hse.gov.uk/work-equipment-machinery/inspection.htm",
        checked: "2026-12-27"
    },

    ieGeneralApplicationReg30: {
        authors: ["Government of Ireland"],
        year: "2007",
        title: "Safety, Health and Welfare at Work (General Application) Regulations 2007, regulation 30",
        publisher: "Law Reform Commission",
        url: "https://revisedacts.lawreform.ie/eli/2007/si/299/section/30/revised/en/html",
        checked: "2026-12-27"
    },

    oshaLockout: {
        authors: ["Occupational Safety and Health Administration"],
        year: "n.d.",
        title: "1910.147: the control of hazardous energy (lockout/tagout)",
        publisher: "U.S. Department of Labor",
        url: "https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147",
        checked: "2026-12-27"
    },

    swaPlantCode: {
        authors: ["Safe Work Australia"],
        year: "2016",
        title: "Model code of practice: managing the risks of plant in the workplace",
        publisher: "Safe Work Australia",
        url: "https://www.safeworkaustralia.gov.au/system/files/documents/1705/mcop-managing-risks-of-plant-in-the-workplace-v3.pdf",
        checked: "2026-12-27"
    },

    nzSafeUseMachinery: {
        authors: ["WorkSafe New Zealand"],
        year: "n.d.",
        title: "Safe use of machinery",
        publisher: "WorkSafe New Zealand",
        url: "https://www.worksafe.govt.nz/topic-and-industry/machinery/safe-use-of-machinery/",
        checked: "2026-12-27"
    },

    bcVacation: {
        authors: ["Province of British Columbia"],
        year: "2026",
        title: "Annual vacation",
        publisher: "Province of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/employment-standards/time-off/vacation",
        checked: "2026-12-27"
    },

    abVacation: {
        authors: ["Government of Alberta"],
        year: "2026",
        title: "Vacation and vacation pay",
        publisher: "Government of Alberta",
        url: "https://www.alberta.ca/vacation-pay",
        checked: "2026-12-27"
    },

    skVacation: {
        authors: ["Government of Saskatchewan"],
        year: "2026",
        title: "Calculating and paying vacation pay",
        publisher: "Government of Saskatchewan",
        url: "https://www.saskatchewan.ca/business/employment-standards/vacations-and-vacation-pay/annual-vacation-and-vacation-pay/calculating-and-paying-vacation-pay",
        checked: "2026-12-27"
    },

    mbVacation: {
        authors: ["Government of Manitoba"],
        year: "2026",
        title: "Vacations",
        publisher: "Government of Manitoba",
        url: "https://www.gov.mb.ca/labour/standards/doc,vacations,factsheet.html",
        checked: "2026-12-27"
    },

    qcVacation: {
        authors: ["CNESST"],
        year: "2026",
        title: "Annual vacation",
        publisher: "CNESST",
        url: "https://www.cnesst.gouv.qc.ca/en/working-conditions/leave/annual-vacation",
        checked: "2026-12-27"
    },

    nsVacation: {
        authors: ["Province of Nova Scotia"],
        year: "2026",
        title: "Vacation time and vacation pay",
        publisher: "Province of Nova Scotia",
        url: "https://novascotia.ca/lae/employmentrights/vacationleavepay.asp",
        checked: "2026-12-27"
    },

    peVacation: {
        authors: ["Government of Prince Edward Island"],
        year: "2026",
        title: "Vacation and vacation pay",
        publisher: "Government of Prince Edward Island",
        url: "https://www.princeedwardisland.ca/en/information/workforce-and-advanced-learning/vacation-and-vacation-pay",
        checked: "2026-12-27"
    },

    nlVacation: {
        authors: ["Government of Newfoundland and Labrador"],
        year: "2026",
        title: "Your rights at work: get the facts, labour standards",
        publisher: "Government of Newfoundland and Labrador",
        url: "https://www.gov.nl.ca/eccc/files/Your-Rights-At-Work.pdf",
        checked: "2026-12-27"
    },

    ytVacation: {
        authors: ["Government of Yukon"],
        year: "2026",
        title: "Employment Standards Act: annual vacation pay and vacation time",
        publisher: "Government of Yukon",
        url: "https://yukon.ca/sites/default/files/cs/cs-forms/cs-annual-vacation-and-vacation-time-fact-sheet.pdf",
        checked: "2026-12-27"
    },

    bcSickLeave: {
        authors: ["Province of British Columbia"],
        year: "2026",
        title: "Paid sick leave",
        publisher: "Province of British Columbia",
        url: "https://www2.gov.bc.ca/gov/content/employment-business/employment-standards-advice/paid-sick-leave",
        checked: "2026-12-27"
    },

    qcSickLeave: {
        authors: ["CNESST"],
        year: "2026",
        title: "Non-work-related accident or illness",
        publisher: "CNESST",
        url: "https://www.cnesst.gouv.qc.ca/en/working-conditions/leave/accidents-and-illnesses/non-work-related-accident-or-illness",
        checked: "2026-12-27"
    },

    usAkSickLeave: {
        authors: ["Alaska Department of Labor and Workforce Development"],
        year: "2026",
        title: "Sick leave FAQ",
        publisher: "Alaska Department of Labor and Workforce Development",
        url: "https://www.labor.alaska.gov/lss/sick-leave-faq.html",
        checked: "2026-12-27"
    },

    usAzSickLeave: {
        authors: ["Industrial Commission of Arizona"],
        year: "2026",
        title: "Arizona earned paid sick time poster",
        publisher: "Industrial Commission of Arizona",
        url: "https://www.azica.gov/sites/default/files/AZ%20Earned%20Paid%20Sick%20Time%20Poster%202017.pdf",
        checked: "2026-12-27"
    },

    usCaSickLeave: {
        authors: ["California Department of Industrial Relations"],
        year: "2026",
        title: "California paid sick leave: frequently asked questions",
        publisher: "California Department of Industrial Relations",
        url: "https://www.dir.ca.gov/dlse/paid_sick_leave.htm",
        checked: "2026-12-27"
    },

    usCoSickLeave: {
        authors: ["Colorado Department of Labor and Employment"],
        year: "2026",
        title: "INFO #6B: rights and obligations under the Healthy Families and Workplaces Act",
        publisher: "Colorado Department of Labor and Employment",
        url: "https://cdle.colorado.gov/sites/cdle/files/info_%236b_rights_and_obligations_under_hfwa_2.27.2026.pdf",
        checked: "2026-12-27"
    },

    usCtSickLeave: {
        authors: ["Connecticut Department of Labor"],
        year: "2026",
        title: "Paid sick leave FAQs",
        publisher: "Connecticut Department of Labor",
        url: "https://portal.ct.gov/dol/divisions/legal/connecticut-leave-programs/paid-sick-leave-faqs",
        checked: "2026-12-27"
    },

    usIlSickLeave: {
        authors: ["Illinois Department of Labor"],
        year: "2026",
        title: "Paid Leave for All Workers Act",
        publisher: "Illinois Department of Labor",
        url: "https://labor.illinois.gov/laws-rules/paidleave.html",
        checked: "2026-12-27"
    },

    usMaSickLeave: {
        authors: ["Commonwealth of Massachusetts"],
        year: "2026",
        title: "Massachusetts law about sick leave",
        publisher: "Commonwealth of Massachusetts",
        url: "https://www.mass.gov/info-details/massachusetts-law-about-sick-leave",
        checked: "2026-12-27"
    },

    usMdSickLeave: {
        authors: ["Maryland Department of Labor"],
        year: "2026",
        title: "Maryland Healthy Working Families Act: frequently asked questions",
        publisher: "Maryland Department of Labor",
        url: "https://labor.maryland.gov/paidleave/paidleavefaqs.shtml",
        checked: "2026-12-27"
    },

    usMeSickLeave: {
        authors: ["Maine Legislature"],
        year: "2026",
        title: "Title 26, section 637: earned paid leave",
        publisher: "Maine Legislature",
        url: "https://legislature.maine.gov/legis/statutes/26/title26sec637-2.pdf",
        checked: "2026-12-27"
    },

    usMiSickLeave: {
        authors: ["Michigan Department of Labor and Economic Opportunity"],
        year: "2026",
        title: "Earned Sick Time Act FAQ",
        publisher: "Michigan Department of Labor and Economic Opportunity",
        url: "https://www.michigan.gov/leo/bureaus-agencies/ber/wage-and-hour/frequently-asked-questions/wage-and-hour/earned-sick-time-faqs",
        checked: "2026-12-27"
    },

    usMnSickLeave: {
        authors: ["Minnesota Department of Labor and Industry"],
        year: "2026",
        title: "FAQs: earned sick and safe time",
        publisher: "Minnesota Department of Labor and Industry",
        url: "https://www.dli.mn.gov/sick-leave-FAQs",
        checked: "2026-12-27"
    },

    usNeSickLeave: {
        authors: ["Nebraska Department of Labor"],
        year: "2026",
        title: "Paid sick time FAQs",
        publisher: "Nebraska Department of Labor",
        url: "https://dol.nebraska.gov/LaborStandards/PaidSickTime/PSTFAQs",
        checked: "2026-12-27"
    },

    usNjSickLeave: {
        authors: ["New Jersey Department of Labor and Workforce Development"],
        year: "2026",
        title: "Earned sick leave",
        publisher: "New Jersey Department of Labor and Workforce Development",
        url: "https://www.nj.gov/labor/myworkrights/leave-benefits/sick-leave/",
        checked: "2026-12-27"
    },

    usNmSickLeave: {
        authors: ["New Mexico State Records Center and Archives"],
        year: "2026",
        title: "11.1.6 NMAC: Healthy Workplaces Act",
        publisher: "New Mexico State Records Center and Archives",
        url: "https://www.srca.nm.gov/parts/title11/11.001.0006.html",
        checked: "2026-12-27"
    },

    usNvSickLeave: {
        authors: ["Nevada Office of the Labor Commissioner"],
        year: "2026",
        title: "SB 312 paid leave",
        publisher: "Nevada Office of the Labor Commissioner",
        url: "https://labor.nv.gov/uploadedfiles/labornvgov/content/employer/sb%20312%20paid%20leave%20english.pdf",
        checked: "2026-12-27"
    },

    usNySickLeave: {
        authors: ["State of New York"],
        year: "2026",
        title: "Paid sick leave eligibility and information",
        publisher: "State of New York",
        url: "https://www.ny.gov/new-york-paid-sick-leave/new-york-paid-sick-leave",
        checked: "2026-12-27"
    },

    usOrSickLeave: {
        authors: ["Oregon Bureau of Labor and Industries"],
        year: "2026",
        title: "Sick time",
        publisher: "Oregon Bureau of Labor and Industries",
        url: "https://www.oregon.gov/boli/workers/pages/sick-time.aspx",
        checked: "2026-12-27"
    },

    usRiSickLeave: {
        authors: ["Rhode Island Department of Labor and Training"],
        year: "2026",
        title: "Rhode Island's sick and safe leave",
        publisher: "Rhode Island Department of Labor and Training",
        url: "https://dlt.ri.gov/sites/g/files/xkgbur571/files/documents/pdf/ls/HSFWfactsheet.pdf",
        checked: "2026-12-27"
    },

    usVtSickLeave: {
        authors: ["Vermont Department of Labor"],
        year: "2026",
        title: "Vermont earned sick time law: frequently asked questions",
        publisher: "Vermont Department of Labor",
        url: "https://labor.vermont.gov/sites/labor/files/doc_library/Earned%20Sick%20Time%20FAQ%20modified.pdf",
        checked: "2026-12-27"
    },

    usWaSickLeave: {
        authors: ["Washington State Department of Labor & Industries"],
        year: "2026",
        title: "Paid sick leave minimum requirements",
        publisher: "Washington State Department of Labor & Industries",
        url: "https://lni.wa.gov/workers-rights/leave/paid-sick-leave/paid-sick-leave-minimum-requirements",
        checked: "2026-12-27"
    },
    // THE BOOKKEEPING CARD'S PAGES (the bookkeeping proposal B6, B7; owner, 2027-01-01 22:23 UTC+2: "if there is a link that provides a form ... the user
    // could find it by the provided link. Just ensure that each document is for the proper country"): each tax office's own page for a document, opened on
    // the day written (channels/bookkeeping.ts).
    ukInvoicesMustInclude: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Invoicing and taking payment from customers: invoices, what they must include",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/invoicing-and-taking-payment-from-customers/invoices-what-they-must-include",
        checked: "2027-01-01"
    },
    ukCompanyRecords: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Running a limited company: company and accounting records",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/running-a-limited-company/company-and-accounting-records",
        checked: "2027-01-01"
    },
    ukSelfEmployedRecords: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Business records if you're self-employed",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/self-employed-records",
        checked: "2027-01-01"
    },
    ukSelfEmployedRecordsLength: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Business records if you're self-employed: how long to keep your records",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/self-employed-records/how-long-to-keep-your-records",
        checked: "2027-01-01"
    },
    ukVatReturns: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "VAT Returns",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/vat-returns",
        checked: "2027-01-01"
    },
    ukFileAccountsAndTaxReturn: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "File your accounts and Company Tax Return",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/file-your-company-accounts-and-tax-return",
        checked: "2027-01-01"
    },
    ukSelfAssessmentReturns: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Self Assessment tax returns",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/self-assessment-tax-returns",
        checked: "2027-01-01"
    },
    ukAppointTaxAgent: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Appoint someone to deal with HMRC on your behalf",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/appoint-tax-agent",
        checked: "2027-01-01"
    },
    ukMtdVatSoftware: {
        authors: ["HM Revenue & Customs"],
        year: "2026",
        title: "Find software that's compatible with Making Tax Digital for VAT",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/find-software-thats-compatible-with-making-tax-digital-for-vat",
        checked: "2027-01-02"
    },
    ieVatInvoice: {
        authors: ["Revenue"],
        year: "2026",
        title: "Information required on a VAT invoice",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/vat/vat-records-invoices-credit-notes/invoices/information-required-vat-invoice.aspx",
        checked: "2027-01-01"
    },
    ieKeepingRecords: {
        authors: ["Revenue"],
        year: "2026",
        title: "Keeping records",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/starting-a-business/starting-a-business/keeping-records.aspx",
        checked: "2027-01-01"
    },
    ieRecordsLength: {
        authors: ["Revenue"],
        year: "2026",
        title: "How long do you keep records for?",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/vat/vat-records-invoices-credit-notes/vat-records-to-be-kept/how-long-keep-records.aspx",
        checked: "2026-12-31"
    },
    ieVatReturns: {
        authors: ["Revenue"],
        year: "2026",
        title: "VAT returns",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/vat/vat-returns/index.aspx",
        checked: "2027-01-01"
    },
    ieCorporationTaxFiling: {
        authors: ["Revenue"],
        year: "2026",
        title: "Corporation Tax (CT) payment and filing",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/companies-and-charities/corporation-tax-for-companies/corporation-tax-payment-and-filing/payment-and-filing.aspx",
        checked: "2027-01-01"
    },
    ieFilingTaxReturn: {
        authors: ["Revenue"],
        year: "2026",
        title: "Filing your tax return",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/self-assessment-and-self-employment/filing-your-tax-return/index.aspx",
        checked: "2027-01-01"
    },
    ieTaxAgent: {
        authors: ["Revenue"],
        year: "2026",
        title: "Using a tax agent or tax service",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/jobs-and-pensions/tax-agent-tax-service/inform-revenue-agent.aspx",
        checked: "2027-01-01"
    },
    usPublication583: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "Publication 583, Starting a business and keeping records",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/publications/p583",
        checked: "2027-01-01"
    },
    usRecordsLength: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "How long should I keep records?",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/businesses/small-businesses-self-employed/how-long-should-i-keep-records",
        checked: "2026-12-31"
    },
    usScheduleC: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "About Schedule C (Form 1040), Profit or loss from business (sole proprietorship)",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/forms-pubs/about-schedule-c-form-1040",
        checked: "2027-01-01"
    },
    usForm1120: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "About Form 1120, U.S. Corporation income tax return",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/forms-pubs/about-form-1120",
        checked: "2027-01-01"
    },
    usForm1065: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "About Form 1065, U.S. Return of partnership income",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/forms-pubs/about-form-1065",
        checked: "2027-01-01"
    },
    usForm8821: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "About Form 8821, Tax information authorization",
        publisher: "Internal Revenue Service",
        url: "https://www.irs.gov/forms-pubs/about-form-8821",
        checked: "2027-01-01"
    },
    caItcDocuments: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Documentary requirements for claiming input tax credits",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/8-4/documentary-requirements-claiming-input-tax-credits.html",
        checked: "2027-01-01"
    },
    caRecordsLength: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Where to keep your records, for how long and how to request permission to destroy them early",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/keeping-records/where-keep-your-records-long-request-permission-destroy-them-early.html",
        checked: "2026-12-31"
    },
    caFileGstHst: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "How to file a GST/HST return",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/file-gst-hst-return/how-file.html",
        checked: "2027-01-01"
    },
    caT2: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "T2 Corporation income tax return",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/t2.html",
        checked: "2027-01-01"
    },
    caT2125: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "T2125 Statement of business or professional activities",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/t2125.html",
        checked: "2027-01-01"
    },
    caAuthorizeRepresentative: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Authorize a representative: how to give authorization",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/representative-authorization/how.html",
        checked: "2027-01-01"
    },
    auTaxInvoice: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "What your tax invoice needs to include",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/tax-invoices/what-your-invoice-needs-to-include",
        checked: "2027-01-02"
    },
    auRecordKeeping: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Overview of record-keeping rules for business",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/record-keeping-for-business/overview-of-record-keeping-rules-for-business",
        checked: "2027-01-02"
    },
    auLodgeBas: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "How to lodge your BAS",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/how-to-lodge-your-bas",
        checked: "2027-01-02"
    },
    auIncomeTaxReturn: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Income tax return",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/reports-and-returns/income-tax-return",
        checked: "2027-01-02"
    },
    auNominateAgent: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "How to nominate your registered agent",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/agent-nomination/how-to-nominate-your-registered-agent",
        checked: "2027-01-02"
    },
    auTpbRegistration: {
        authors: ["Tax Practitioners Board"],
        year: "2026",
        title: "Who needs to register?",
        publisher: "Tax Practitioners Board",
        url: "https://www.tpb.gov.au/registration",
        checked: "2027-01-02"
    },
    nzTaxableSupplyInformation: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "How taxable supply information for GST works",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/gst/taxable-supply-information-for-gst/how-taxable-supply-information-for-gst-works",
        checked: "2027-01-01"
    },
    nzRecordKeeping: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Record keeping",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/managing-my-tax/record-keeping",
        checked: "2026-12-31"
    },
    nzFileGstReturn: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "File your GST return",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/gst/filing-and-paying-gst-and-refunds/filing-gst/file-your-gst-return",
        checked: "2027-01-01"
    },
    nzCompanyReturn: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "File a companies income tax return - IR4",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/income-tax/income-tax-for-businesses-and-organisations/income-tax-for-companies/file-a-companies-income-tax-return-ir4",
        checked: "2027-01-01"
    },
    nzIndividualReturn: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Individual income tax return - IR3",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/income-tax/income-tax-for-individuals/what-happens-at-the-end-of-the-tax-year/individual-income-tax-return---ir3",
        checked: "2027-01-01"
    },
    nzActOnBehalf: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Getting someone to act on my behalf",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/managing-my-tax/getting-someone-to-act-on-my-behalf",
        checked: "2027-01-01"
    },
    // THE YEAR END THE LAW SETS (the bookkeeping proposal, change 3; owner, 2026-12-31 21:27 UTC+2: the Year End on the Organisation card, filled with the law's
    // default): a new UK company's first accounting reference date, New Zealand's balance date, Australia's standard income year.
    ukFirstAccountingReferenceDate: {
        authors: ["Companies House"],
        year: "n.d.",
        title: "Life of a company: annual requirements, part 1 accounts",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/government/publications/life-of-a-company-annual-requirements/life-of-a-company-part-1-accounts",
        checked: "2027-01-02"
    },
    nzBalanceDates: {
        authors: ["Inland Revenue"],
        year: "n.d.",
        title: "Balance dates",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/income-tax/income-tax-for-businesses-and-organisations/balance-dates",
        checked: "2027-01-02"
    },
    auSubstitutedAccountingPeriod: {
        authors: ["Australian Taxation Office"],
        year: "n.d.",
        title: "Applying for a substituted accounting period (SAP)",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/forms-and-instructions/substituted-accounting-period-application",
        checked: "2027-01-02"
    },
    // THE DAYS THE RETURNS ARE DUE (the bookkeeping proposal, change 4; Research 25 F36): each tax office's own page for its VAT or GST return and its year-end
    // returns, read by the due days of the duty cards and Key dates (legal/returnDays.ts).
    ukMtdIncomeTaxEligibility: {
        authors: ["HM Revenue & Customs"],
        year: "2025",
        title: "Find out if and when you need to use Making Tax Digital for Income Tax",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/guidance/check-if-youre-eligible-for-making-tax-digital-for-income-tax",
        checked: "2027-01-02"
    },
    ukVatReturnDeadlines: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Sending a VAT Return: when to do a VAT Return",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/vat-returns/deadlines",
        checked: "2027-01-02"
    },
    ukSelfAssessmentDeadlines: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Self Assessment tax returns: deadlines",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/self-assessment-tax-returns/deadlines",
        checked: "2027-01-02"
    },
    ukAccountsDeadlines: {
        authors: ["Government Digital Service"],
        year: "2026",
        title: "Accounts and tax returns for private limited companies",
        publisher: "GOV.UK",
        url: "https://www.gov.uk/prepare-file-annual-accounts-for-limited-company",
        checked: "2027-01-02"
    },
    ieVatPayable: {
        authors: ["Revenue"],
        year: "2026",
        title: "When VAT becomes payable",
        publisher: "Revenue",
        url: "https://www.revenue.ie/en/vat/accounting-for-vat/how-to-account-for-value-added-tax/when-vat-becomes-payable.aspx",
        checked: "2027-01-02"
    },
    usInstructions1120: {
        authors: ["Internal Revenue Service"],
        year: "2025",
        title: "Instructions for Form 1120",
        publisher: "IRS",
        url: "https://www.irs.gov/instructions/i1120",
        checked: "2027-01-02"
    },
    usInstructions1120S: {
        authors: ["Internal Revenue Service"],
        year: "2025",
        title: "Instructions for Form 1120-S",
        publisher: "IRS",
        url: "https://www.irs.gov/instructions/i1120s",
        checked: "2027-01-02"
    },
    usInstructions1065: {
        authors: ["Internal Revenue Service"],
        year: "2025",
        title: "Instructions for Form 1065",
        publisher: "IRS",
        url: "https://www.irs.gov/instructions/i1065",
        checked: "2027-01-02"
    },
    usWhenToFile: {
        authors: ["Internal Revenue Service"],
        year: "2026",
        title: "When to file",
        publisher: "IRS",
        url: "https://www.irs.gov/filing/individuals/when-to-file",
        checked: "2027-01-02"
    },
    caGstHstDeadlines: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Reporting requirements and deadlines: file your GST/HST return",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/file-gst-hst-return/reporting-requirements-deadlines.html",
        checked: "2027-01-02"
    },
    caT2Deadline: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "When to file your corporation income tax return",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/corporation-income-tax-return/when-file-your-corporation-income-tax-return.html",
        checked: "2027-01-02"
    },
    caSelfEmployedDeadlines: {
        authors: ["Canada Revenue Agency"],
        year: "2026",
        title: "Tax deadlines for Canadian businesses and self-employed individuals",
        publisher: "Government of Canada",
        url: "https://www.canada.ca/en/services/taxes/resources-for-small-and-medium-businesses/2026-tax-deadlines-canadian-businesses-self-employed-individuals.html",
        checked: "2027-01-02"
    },
    auBasDueDates: {
        authors: ["Australian Taxation Office"],
        year: "2026",
        title: "Due dates for lodging and paying your BAS",
        publisher: "Australian Taxation Office",
        url: "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas/due-dates-for-lodging-and-paying-your-bas",
        checked: "2027-01-02"
    },
    nzFilingGst: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Filing GST",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/gst/filing-and-paying-gst-and-refunds/filing-gst",
        checked: "2027-01-02"
    },
    nzReturnsDue7July: {
        authors: ["Inland Revenue"],
        year: "2026",
        title: "Income tax returns are due 7 July",
        publisher: "Inland Revenue",
        url: "https://www.ird.govt.nz/7-july",
        checked: "2027-01-02"
    }
} satisfies Record<string, Source>;

/** The name of one registered source. */
export type SourceId = keyof typeof SOURCES;
