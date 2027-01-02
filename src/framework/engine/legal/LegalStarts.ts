import { NO_REGISTRY_FORM, formationStatusOf, type LegalEntityValue } from "../answers/AnswerLegal.ts";
import { asBusinessCapabilityValue, isCostingStatus } from "../answers/AnswerBusinessCapability.ts";
import { parseAmount } from "../financial/Amounts.ts";
import { founderMonthlySalary } from "../DemandCapacity.ts";
import { US_STATES_CHECKED, usStateOf } from "./UsStates.ts";
import { LEGAL_FIGURES, figureOn, legalFigure } from "./LegalFigures.ts";
import { workPlaceOf } from "./PlaceOfWork.ts";
import { jurisdictionProfile, subdivisionOption } from "./LegalEntityJurisdictions.ts";
import { SOURCES, type Source } from "../Sources.ts";

/*
    THE LEGAL STARTS, STAGE 1 (Questions 10, section 6, decisions 1 (a), 5 and 8; the owner's delegation of 2026-11-19 19:48 UTC+2): what a fact the app holds makes
    mandatory, with no exemption, the Legal Entity makes on its own -- the legal form's filings and their official fees, and the United Kingdom's PAYE employer
    registration once anyone on the payroll is paid. Each item carries its rule's id: an item the founder removes is remembered (`dismissedStarts`) and never made
    again unseen; an item already there, by its rule or by its name, is not made twice. A fee is the official one, checked on the date given, with its source;
    what is not an official fixed fee (a premium, a quote) is left empty (Questions 2, rule 6). Ireland's figures wait for their official pages (Questions 10, section 5).
*/

/** The day a country's official registry fees were last checked: the figures register's (LegalFigures.ts), the US states' table's for the US; "" where neither holds any. */
export function legalFeesChecked(country: string): string {
    return country === "US" ? US_STATES_CHECKED : legalFigure("company-fees", country)?.checked ?? "";
}

/** A registry fee of the country, as the cost cards hold amounts ("136.55", "57.20", "100"), and its official page; the figures register's, in force today. */
function registryFee(country: string, band: "formation" | "annual", today: Date): { amount: string; source: string } {
    const amount = figureOn<Record<string, number>>("company-fees", country, today)?.value[band] ?? 0;
    return { amount: Number.isInteger(amount) ? String(amount) : amount.toFixed(2), source: legalFigure("company-fees", country)?.source.url ?? "" };
}

/** What a rule makes: a requirement card (with an expense paying for it, where there is a fixed fee), an expense on the registration number, or a tax registration row. */
interface LegalStart {
    /** The rule's id (Questions 10: GB2, US3, ...): the item made carries it. */
    rule: string;
    kind: "requirement" | "expense" | "tax-row";
    name: string;
    /** A requirement's type (LEGAL_REQUIREMENT_TYPES). */
    type?: string;
    /** What it asks, in a line, for the requirement's notes. */
    says?: string;
    /** The official fee, and how often (LEGAL_ENTITY_EXPENSE_FREQUENCIES); none where there is no fixed fee. */
    fee?: { amount: string; frequency: "One time" | "Annually" | "Every two years" | "Every 10 years"; expenseName: string };
    /** The official page behind it. */
    source: string;
}

/** The facts the rules read: the Legal Entity, and whether anyone on the payroll is paid (Infrastructure & Capability). */
export interface LegalFacts {
    entity: LegalEntityValue;
    /** A founder with a salary, or a member of staff. */
    paid: boolean;
    /** A member of staff is paid (every legal form registers as an employer then: Questions 19 s4.28). */
    staff?: boolean;
}

/**
 * REGISTERING AS AN EMPLOYER, EVERY COUNTRY AND LEGAL FORM (Questions 19 s4.28; plan "Staff cards", PR 2): a tax row once a member of staff is paid, or a
 * company pays its directors. The day-one paperwork is in the row's words. The United States has its EIN (US1).
 */
/** The legal forms whose directors' pay runs through a payroll (employerStarts). */
const EMPLOYING_COMPANY = /Limited by Shares|Limited by Guarantee|Community Interest Company|\(LLP\)|\((LTD|DAC|CLG)\)|Corporation|Pty Ltd|Limited Company|\(LTC\)/;

/**
 * WHETHER THE BUSINESS RUNS A PAYROLL, the one rule the employer registration follows (employerStarts): a member of staff is paid, or a company pays anyone
 * (its directors). Read by the Bookkeeping card's work line too (the bookkeeping proposal B2; the payroll proposal's one rule).
 */
export function runsPayroll(legalForm: string, paid: boolean, staff: boolean): boolean {
    return staff || (paid && EMPLOYING_COMPANY.test(legalForm.trim()));
}

function employerStarts(country: string, form: string, paid: boolean, staff: boolean, today: Date): LegalStart[] {
    if (!runsPayroll(form, paid, staff)) {
        return [];
    }
    switch (country) {
        // (GOV.UK: register before the first payday; "You must register even if you're only employing yourself".)
        case "GB": return [{ rule: "GB10", kind: "tax-row", name: "PAYE Employer Reference", says: "Registered with HMRC before the first payday, at most " + law<number>("paye-earliest", "GB", today) + " months before.", source: legalFigure("paye-earliest", "GB")!.source.url }];
        // (Revenue: register "before paying an employee"; a company registers for its directors' pay too.)
        case "IE": return [{ rule: "IE5", kind: "tax-row", name: "PAYE employer registration", says: "Registered with Revenue before paying an employee.", source: "https://www.revenue.ie/en/employing-people/becoming-an-employer-and-ongoing-obligations/registration-of-employers-for-paye-purposes/index.aspx" }];
        // (CRA: a payroll program account before the first remittance, due the 15th of the month after the first pay.)
        case "CA": return [{ rule: "CA4", kind: "tax-row", name: "Payroll program account (RP)", says: "Opened with the CRA before the first remittance, due on the 15th of the month after the first pay.", source: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/open-manage-payroll-account/determine-need-register.html" }];
        // (ATO: register "before your first payment that is a payment you need to withhold from"; a default super fund is chosen then too.)
        case "AU": return [{ rule: "AU4", kind: "tax-row", name: "PAYG withholding", says: "Registered with the ATO before the first payment to withhold from. A default super fund is chosen too.", source: "https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/engaging-a-worker/before-you-hire-your-first-worker" }];
        // (Inland Revenue: "as soon as you start employing staff".)
        case "NZ": return [{ rule: "NZ4", kind: "tax-row", name: "Employer registration (IRD)", says: "Registered with Inland Revenue as soon as you start employing staff.", source: "https://www.ird.govt.nz/employing-staff/register-as-an-employer" }];
        default: return [];
    }
}


/**
 * THE YEARLY RETURN CARDS (the bookkeeping proposal, change 4, building the registration proposal's R3; Questions 10 s2): the year-end return each country's
 * tax office asks of the legal form, as a Filing / Return card whose box shows its next due day (returnDays.ts). A UK company's are GB3 and GB6. A company
 * files its own return; a sole trader, a partner, an LLP's or LTC's member files an individual one; a US partnership, or an LLC with several members, files
 * Form 1065. A trust is left out (its own return, not held here).
 */
function returnStarts(country: string, form: string, founders: number): LegalStart[] {
    const company = /Limited by Shares|Limited by Guarantee|Community Interest Company|\((LTD|DAC|CLG)\)|Corporation|Pty Ltd|^Limited Company$/.test(form);
    if (/Trust/.test(form)) {
        return [];
    }
    const card = (rule: string, name: string, says: string, source: Source): LegalStart => ({ rule, kind: "requirement", type: "filing", name, says, source: source.url });
    switch (country) {
        case "GB":
            return company ? [] : [card("GB21", "Self Assessment tax return", "Sent to HMRC online by 31 January after the tax year, which ends on 5 April.", SOURCES.ukSelfAssessmentDeadlines)];
        case "IE":
            return company
                ? [card("IE6", "Corporation Tax return (CT1)", "Filed with Revenue by the 23rd day of the ninth month after the year end.", SOURCES.ieCorporationTaxFiling)]
                : [card("IE7", "Income tax return (Form 11)", "Filed with Revenue by 31 October after the tax year, a calendar year.", SOURCES.ieFilingTaxReturn)];
        case "US":
            if (/S Corporation/.test(form)) {
                return [card("US11", "S corporation income tax return (Form 1120-S)", "Filed with the IRS by the 15th day of the 3rd month after the year end.", SOURCES.usInstructions1120S)];
            }
            if (company) {
                return [card("US11", "Corporation income tax return (Form 1120)", "Filed with the IRS by the 15th day of the 4th month after the year end.", SOURCES.usInstructions1120)];
            }
            return /Partnership/.test(form) || (/\(LLC\)/.test(form) && founders > 1)
                ? [card("US12", "Partnership return (Form 1065)", "Filed with the IRS by the 15th day of the 3rd month after the tax year.", SOURCES.usInstructions1065)]
                : [card("US13", "Individual income tax return (Form 1040)", "Filed with the IRS by 15 April for a calendar year, with Schedule C for the business.", SOURCES.usWhenToFile)];
        case "CA":
            return company
                ? [card("CA5", "T2 corporation income tax return", "Filed with the CRA within 6 months of the end of the tax year.", SOURCES.caT2Deadline)]
                : [card("CA6", "Income tax and benefit return (T1)", "Filed with the CRA by 15 June for a self-employed person, with the balance owing paid by 30 April.", SOURCES.caSelfEmployedDeadlines)];
        case "AU":
            return company
                ? [card("AU5", "Company tax return", "Lodged with the ATO by 28 February after a 30 June year end, when the company lodges it itself.", SOURCES.auIncomeTaxReturn)]
                : [card("AU6", "Individual tax return", "Lodged with the ATO by 31 October after the income year, when you lodge it yourself.", SOURCES.auIncomeTaxReturn)];
        case "NZ":
            return company
                ? [card("NZ5", "Companies income tax return (IR4)", "Filed with Inland Revenue by 7 July for a 31 March balance date, without a tax agent.", SOURCES.nzReturnsDue7July)]
                : [card("NZ6", "Individual income tax return (IR3)", "Filed with Inland Revenue by 7 July after the tax year, which ends on 31 March, without a tax agent.", SOURCES.nzReturnsDue7July)];
        default:
            return [];
    }
}

/** The rules of level (a), by country, from the legal form (Questions 10, section 2). */
/** A figure of the register in force today (LegalFigures.ts, Research 25 F5): the sentences below read their deadlines from it. */
function law<T>(id: string, country: string, today: Date): T {
    return figureOn<T>(id, country, today)!.value;
}

export function legalStartsFor({ entity, paid, staff = false }: LegalFacts, today: Date = new Date()): LegalStart[] {
    const { country, subdivision, legalForm } = entity.organisation;
    const form = legalForm.trim();
    const confirmation = country === "GB" ? law<{ months: number }>("confirmation-statement", "GB", today) : null;
    const companyTax = country === "GB" ? law<{ returnMonths: number; payMonths: number; payDays: number }>("company-tax-deadlines", "GB", today) : null;
    const rbo = country === "IE" ? law<{ fileMonths: number; changeDays: number }>("beneficial-owner-deadlines", "IE", today) : null;
    // (Registered or not is worked out, never chosen: a registration number is the proof; formationStatusOf.)
    const planned = formationStatusOf(legalForm, entity.formation.registrationNumber, entity.formation.date) === "planned";
    // (An employer registers whatever its legal form, a sole trader with staff too.)
    const employer = form ? employerStarts(country, form, paid, staff, today) : [];
    const returns = form ? returnStarts(country, form, entity.founders.length) : [];
    if (!form || NO_REGISTRY_FORM.test(form)) {
        return [...employer, ...returns];
    }
    const starts: LegalStart[] = [...employer];
    if (country === "GB") {
        const company = /Limited by Shares|Limited by Guarantee|Community Interest Company/.test(form);
        const llp = /\(LLP\)/.test(form);
        if (company || llp) {
            if (planned) {
                starts.push({ rule: "GB1", kind: "expense", name: "Company incorporation", fee: { amount: registryFee(country, "formation", today).amount, frequency: "One time", expenseName: "Company incorporation" }, source: registryFee(country, "formation", today).source });
            }
            starts.push({ rule: "GB2", kind: "requirement", type: "filing", name: "Confirmation statement", says: "Sent to Companies House at least once every " + confirmation!.months + " months, confirming the company's details.", fee: { amount: registryFee(country, "annual", today).amount, frequency: "Annually", expenseName: "Confirmation statement fee" }, source: registryFee(country, "annual", today).source });
            starts.push({ rule: "GB3", kind: "requirement", type: "filing", name: "Annual accounts to Companies House", says: "Sent every year. A small or micro-entity company may send simpler accounts.", source: "https://www.gov.uk/annual-accounts" });
            starts.push({ rule: "GB4", kind: "requirement", type: "register", name: "People with significant control (PSC) register", says: "Everyone holding more than 25% of the shares or votes, or able to appoint most directors. Changes reported within " + law<number>("psc-change-days", "GB", today) + " days.", source: legalFigure("psc-change-days", "GB")!.source.url });
        }
        if (company) {
            starts.push({ rule: "GB6", kind: "requirement", type: "filing", name: "Company Tax Return", says: "Filed within " + companyTax!.returnMonths + " months of the end of the accounting period. The Corporation Tax paid " + companyTax!.payMonths + " months and " + companyTax!.payDays + " day after it.", source: legalFigure("company-tax-deadlines", "GB")!.source.url });
            starts.push({ rule: "GB7", kind: "requirement", type: "duty", name: "Company details on the website, order forms and letters", says: "The registered number, the registered office, the place of registration and \"Limited\".", source: "https://www.gov.uk/running-a-limited-company/signs-stationery-and-promotional-material" });
        }
    }
    if (country === "US") {
        const formed = /LLC|Corporation|\(LP\)/.test(form);
        if (formed || paid) {
            starts.push({ rule: "US1", kind: "requirement", type: "tax-registration", name: "EIN from the IRS", says: "Applied for once the state has formed the business. There is no fee.", source: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" });
        }
        // EVERY STATE FROM ITS ROW (owner, 2026-11-19 21:44 UTC+2: "I need the registrations, tax and legal docs to cover the whole USA, not only NY"; Questions 10): the state's
        // formation filing and fee while the business is planned, its publication where the state asks for one, its periodic report (yearly or every two years) and
        // a fixed yearly tax or licence fee owed whatever the profit -- each only where the state's official page confirms it (UsStates.ts, checked 2026-11-19).
        const state = usStateOf(subdivision);
        const kind = /\(LLC\)/.test(form) ? "llc" : /Corporation/.test(form) ? "corporation" : null;
        const filings = state && kind ? state[kind] : undefined;
        const source = state?.sources[0] ?? "";
        if (state && kind && filings) {
            const what = kind === "llc" ? "the LLC's" : "the corporation's";
            if (planned && filings.formation) {
                starts.push({ rule: "US2", kind: "expense", name: filings.formation.name, fee: { amount: filings.formation.amount, frequency: filings.formation.frequency, expenseName: filings.formation.name }, source });
            }
            if (filings.publication) {
                const fee = filings.publication.fee;
                starts.push({ rule: "US3", kind: "requirement", type: "filing", name: "Publication of " + what + " formation", says: filings.publication.says, ...(fee ? { fee: { amount: fee.amount, frequency: fee.frequency, expenseName: fee.name } } : {}), source });
            }
            if (filings.report) {
                const report = filings.report;
                const when = report.frequency === "Every two years" ? "every two years" : "every year";
                starts.push({ rule: "US4", kind: "requirement", type: "filing", name: report.name, says: "Filed with the state " + when + ".", ...(parseFloat(report.amount) > 0 ? { fee: { amount: report.amount, frequency: report.frequency, expenseName: report.name } } : {}), source });
            }
        }
        const fixed = state && kind ? state.fixedTax?.[kind] : undefined;
        if (fixed) {
            starts.push({ rule: "US10", kind: "requirement", type: "filing", name: fixed.name, says: "Owed to the state every year, whatever the profit.", fee: { amount: fixed.amount, frequency: fixed.frequency, expenseName: fixed.name }, source });
        }
    }
    if (country === "CA" && form === "Corporation (federal)") {
        const fees = registryFee(country, "formation", today).source;
        if (planned) {
            starts.push({ rule: "CA1", kind: "expense", name: "Incorporation", fee: { amount: registryFee(country, "formation", today).amount, frequency: "One time", expenseName: "Incorporation" }, source: fees });
        }
        starts.push({ rule: "CA2", kind: "requirement", type: "filing", name: "Annual return", says: "Filed with Corporations Canada every year.", fee: { amount: registryFee(country, "annual", today).amount, frequency: "Annually", expenseName: "Annual return fee" }, source: fees });
    }
    // REGISTERED IN THE PROVINCE IT WORKS IN (the law by place proposal P2, G13; Corporations Canada: "Corporations are required to register in the provinces in
    // which they will conduct business"): a federal corporation in the province where it works (PlaceOfWork.ts), a provincial one in a province other than its
    // own. The province's registry and fee are its own; the source is Corporations Canada's page, which links each.
    const works = country === "CA" && /Corporation/.test(form) ? workPlaceOf(entity.organisation) : "";
    const formedIn = subdivisionOption(country, subdivision)?.code ?? "";
    const province = works && works !== formedIn ? jurisdictionProfile("CA").subdivision?.options.find(option => option.code === works) : undefined;
    if (province) {
        const together = form === "Corporation (federal)" && ["ON", "NS", "NL"].includes(works) ? " It can be filed with the federal incorporation, in one application." : "";
        starts.push({ rule: "CA3", kind: "requirement", type: "registration", name: "Registration in " + province.name, says: "Filed with " + province.authority + " before the corporation carries on business there." + together, source: SOURCES.caExtraProvincial.url });
    }
    if (country === "AU" && /Pty Ltd/.test(form)) {
        const fees = registryFee(country, "formation", today).source;
        if (planned) {
            starts.push({ rule: "AU1", kind: "expense", name: "Company registration", fee: { amount: registryFee(country, "formation", today).amount, frequency: "One time", expenseName: "Company registration" }, source: fees });
        }
        starts.push({ rule: "AU2", kind: "requirement", type: "filing", name: "Annual review", says: "ASIC's annual review of the company's details, with its fee.", fee: { amount: registryFee(country, "annual", today).amount, frequency: "Annually", expenseName: "Annual review fee" }, source: fees });
    }
    if (country === "NZ" && /Limited Company|\(LTC\)/.test(form)) {
        const fees = registryFee(country, "formation", today).source;
        if (planned) {
            starts.push({ rule: "NZ1", kind: "expense", name: "Incorporation", fee: { amount: registryFee(country, "formation", today).amount, frequency: "One time", expenseName: "Incorporation" }, source: fees });
        }
        starts.push({ rule: "NZ2", kind: "requirement", type: "filing", name: "Annual return", says: "Filed with the Companies Office every year from the calendar year after incorporation.", fee: { amount: registryFee(country, "annual", today).amount, frequency: "Annually", expenseName: "Annual return fee" }, source: fees });
    }
    if (country === "IE" && /\((LTD|DAC|CLG)\)/.test(form)) {
        // (Ireland's fees from the Companies Act 2014 (Fees) Regulations 2025, filed online: Questions 10, section 5; owner, 2026-12-29.)
        const fees = registryFee(country, "formation", today).source;
        if (planned) {
            starts.push({ rule: "IE1", kind: "expense", name: "Company incorporation (Form A1)", fee: { amount: registryFee(country, "formation", today).amount, frequency: "One time", expenseName: "Company incorporation (Form A1)" }, source: fees });
        }
        starts.push({ rule: "IE2", kind: "requirement", type: "filing", name: "Annual return (Form B1)", says: "Filed with the Companies Registration Office every year.", fee: { amount: registryFee(country, "annual", today).amount, frequency: "Annually", expenseName: "Annual return fee" }, source: fees });
        starts.push({ rule: "IE3", kind: "requirement", type: "register", name: "Register of Beneficial Ownership (RBO)", says: "Filed within " + rbo!.fileMonths + " months of incorporation. Changes within " + rbo!.changeDays + " days.", source: legalFigure("beneficial-owner-deadlines", "IE")!.source.url });
    }
    return [...starts, ...returns];
}

/** Whether a rule's item is already there: by its rule, or by its name (an item the founder wrote before the rules). */
function present(entity: LegalEntityValue, start: LegalStart): boolean {
    const same = (name: string) => name.trim().toLowerCase() === start.name.toLowerCase();
    if (start.kind === "requirement") {
        // (A register of who controls the company is one, whatever the founder called it: "PSC register".)
        return entity.requirements.some(requirement => requirement.rule === start.rule || same(requirement.name) || (start.type === "register" && requirement.type === "register"));
    }
    if (start.kind === "tax-row") {
        return entity.tax.additionalRegistrations.some(row => row.rule === start.rule || same(row.label));
    }
    return entity.expenses.some(expense => expense.rule === start.rule || same(expense.name));
}

/** The rules whose items are still to make: not there yet, and not removed by the founder. */
export function pendingLegalStarts(facts: LegalFacts): LegalStart[] {
    const dismissed = new Set(facts.entity.dismissedStarts);
    return legalStartsFor(facts).filter(start => !dismissed.has(start.rule) && !present(facts.entity, start));
}

/** The Legal Entity with the pending items made: a requirement (its notes saying what it asks and its source; its fee an expense linked to it), an expense on the
    registration number, a tax row. `id` makes each new id; `date` is the expense's date (the registration's, else the Opening Date). */
export function withLegalStarts(entity: LegalEntityValue, starts: readonly LegalStart[], id: (prefix: string) => string, date: string): LegalEntityValue {
    let next = entity;
    const expense = (start: LegalStart, link: string) => ({
        id: id("expense"), name: start.fee!.expenseName, date, responsibility: "", cost: start.fee!.amount, frequency: start.fee!.frequency,
        links: link ? [link] : [], description: "", fromRequirement: start.kind === "requirement" ? link : "", rule: start.rule
    });
    for (const start of starts) {
        if (start.kind === "requirement") {
            // (What the rule asks and its source are said in the card's Type "i", not in its Notes: the Notes are the founder's. The card's Start date is the
            // registration's, else the Opening Date, with a fee or without: its fee is paid on it.)
            const requirement = { id: id("requirement"), type: start.type ?? "registration", name: start.name, reference: "", notes: "", offerInExpenses: !!start.fee, rule: start.rule, ...(date ? { startDate: date } : {}) };
            next = { ...next, requirements: [...next.requirements, requirement], expenses: start.fee ? [...next.expenses, expense(start, requirement.id)] : next.expenses };
        } else if (start.kind === "tax-row") {
            next = { ...next, tax: { ...next.tax, additionalRegistrations: [...next.tax.additionalRegistrations, { id: id("number"), label: start.name, number: "", rule: start.rule }] } };
        } else if (start.fee) {
            next = { ...next, expenses: [...next.expenses, expense(start, "formation-registration-number")] };
        }
    }
    return next;
}

/**
 * A RULE'S OFFICIAL PAGE AS A REFERENCE, for the "i" beside a card's Type or Price (Cite Them Right, Harvard): the app's own reference where it holds one for the
 * page (SOURCES, the figures register); else the page itself, by its site, with the day the country's fees were checked.
 */
export function officialSourceOf(url: string, title: string, checked: string): Source {
    const known = [...(Object.values(SOURCES) as Source[]), ...LEGAL_FIGURES.map(figure => figure.source)].find(source => source.url === url);
    if (known) {
        return known;
    }
    const site = new URL(url).hostname.replace(/^www\./, "");
    return { authors: [site], year: "n.d.", title, publisher: site, url, checked };
}

/** The rule behind an item, for its source line ("Official fee, checked 19 Nov 2026"). */
export function legalStartOf(entity: LegalEntityValue, rule: string): LegalStart | undefined {
    return legalStartsFor({ entity, paid: true, staff: true }).find(start => start.rule === rule);
}

/** Whether anyone on the payroll is paid (Questions 10, GB10): a founder with a salary, or a member of staff, on Infrastructure & Capability. */
export function paysAnyone(capabilityValue: unknown): boolean {
    if (capabilityValue === undefined || capabilityValue === null) {
        return false;
    }
    const capability = asBusinessCapabilityValue(capabilityValue);
    return capability.founders.some(founder => (founderMonthlySalary(founder) ?? 0) > 0) || paidStaffOf(capabilityValue).length > 0;
}

/**
 * THE PAID PEOPLE CARDS (Questions 10, GB10 and GB11; owner, 2026-11-19): a Staff card (Human Resources, Infrastructure's or the Offering's) whose Status costs and whose
 * price is above 0 -- an employee. A Partner's or Supplier's card is never one: a contractor is not employed.
 */
export function paidStaffOf(capabilityValue: unknown): { id: string; name: string; family?: "" | "yes" | "no" }[] {
    if (capabilityValue === undefined || capabilityValue === null) {
        return [];
    }
    const capability = asBusinessCapabilityValue(capabilityValue);
    const paid = (slot: { status: string; cost: { price: string } }) => isCostingStatus(slot.status) && (parseAmount(slot.cost.price) ?? 0) > 0;
    return [...capability.offering.resources.filter(slot => slot.category === "hr"), ...(capability.resources["hr"] ?? []).flatMap(subsection => subsection.slots)]
        .filter(paid).map(slot => ({ id: slot.id, name: slot.name, family: slot.family }));
}
