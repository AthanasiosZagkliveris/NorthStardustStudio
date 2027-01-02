import { PREMISES_GROUP_ID, WORKSPACE_GROUP_ID } from "../answers/AnswerBusinessCapability.ts";
import { legalFeesChecked, paidStaffOf } from "./LegalStarts.ts";
import { effectiveOfferingAnswers } from "../answers/EffectiveAnswers.ts";
import { segmentIdentityOf, segmentIsBusiness } from "../SegmentContext.ts";
import { usStateOf } from "./UsStates.ts";
import { workPlaceOf } from "./PlaceOfWork.ts";
import { COMPANY_FORM, musicFromCode, personalDataFromCode, professionFromCode } from "./LegalFacts.ts";
import { SAFETY_KINDS, SAFETY_KIND_NAMES, SAFETY_LINES, SAFETY_SAID, SAFETY_SOURCES, safetyLineSource, safetyLineText, safetyRoleText, safetyRule } from "./ProductSafety.ts";
import { organisationSafety } from "./OfferingSafety.ts";
import { organisationOfferingFacts } from "./OfferingLines.ts";
import { holidayPlaceOfOrganisation } from "./PublicHolidays.ts";
import { streamRevenue } from "../financial/revenue.ts";
import type { RevenueStreamValue } from "../financial/revenueStored.ts";
import { monthOrdinal, planMonthLabel } from "../financial/period.ts";
import type { Foundation } from "../businessDocuments/reading.ts";
import { figureNote, figureOn, legalFigure } from "./LegalFigures.ts";
import { SOURCES } from "../Sources.ts";

/*
    (Stage 3, decisions 3 and 4: an insurance premium is costed once, on its Insurance card in Infrastructure & Capability, and business rates with the premises;
    the suggestions say where. The Legal Entity keeps only the requirement.)

    THE LEGAL SUGGESTIONS, STAGE 2 (Questions 10, section 6, decisions 1 (b) and (c), 5 and 6; the owner's delegation of 2026-11-19 19:48 UTC+2): what the law asks only
    past a threshold, or where an exemption may apply, is said on the Review, never made unseen -- each with its reason, the month it is required from where a
    forecast says it, and the official page that settles it. A suggestion the Legal Entity already answers (the tax registered, a requirement of that name) is not
    said. Also said: a fee whose official check is over 12 months old, and a United States state the app holds no rules for yet.
*/

interface LegalSuggestion {
    /** The rule (Questions 10): "GB8", "GB13", ... */
    rule: string;
    text: string;
    source: string;
    /** Go there opens the Bookkeeping card, where the work is done, not the Legal Entity (the bookkeeping proposal, change 6). */
    opensBookkeeping?: boolean;
}

/** Each country's consumption tax, by name, and its currency's symbol (Questions 10, section 2); its threshold is the figures register's (LegalFigures.ts). */
const CONSUMPTION_TAXES: Readonly<Record<string, { name: string; symbol: string }>> = {
    GB: { name: "VAT", symbol: "£" },
    IE: { name: "VAT", symbol: "€" },
    CA: { name: "GST/HST", symbol: "$" },
    AU: { name: "GST", symbol: "$" },
    NZ: { name: "GST", symbol: "$" }
};

const money = (symbol: string, amount: number) => symbol + Math.round(amount).toLocaleString("en-GB");
/** Whether an Insurances card already names the cover, by its name or what it says. */
// (The Insurances cards: the organisation's, and those of the Offerings' Capability.)
const insured = (f: Foundation, pattern: RegExp) => [
    ...(f.capability.resources["documents"] ?? []).filter(subsection => subsection.id === "insurances").flatMap(subsection => subsection.slots),
    ...f.capability.offering.resources.filter(slot => slot.category === "documents" && slot.group === "insurances")
].some(slot => pattern.test(slot.name) || pattern.test(slot.description ?? ""));

const said = (f: Foundation, pattern: RegExp) => f.legalEntity.requirements.some(requirement => pattern.test(requirement.name))
    || f.legalEntity.tax.additionalRegistrations.some(row => pattern.test(row.label))
    || f.legalEntity.expenses.some(expense => pattern.test(expense.name));

/**
 * The month the forecast's turnover passes a threshold (decision 1 (b)): the last 12 months' (the backward test) or one month's alone (the forward test, the
 * next 30 days), whichever comes first; the index of that month, or null within the plan.
 */
export function thresholdMonth(earned: readonly number[], threshold: number): number | null {
    let rolling = 0;
    for (let index = 0; index < earned.length; index++) {
        rolling += earned[index] - (index >= 12 ? earned[index - 12] : 0);
        if (rolling > threshold || earned[index] > threshold) {
            return index;
        }
    }
    return null;
}

/** Days after which each country asks for the registration, counted from the day the threshold is passed (Research 25 F34). */
const REGISTER_WITHIN: Readonly<Record<string, number>> = { IE: 30, CA: 29, AU: 21, NZ: 21 };

const isoOf = (ordinal: number, day = 1) => Math.floor(ordinal / 12) + "-" + String(ordinal % 12 + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
const plusDays = (iso: string, days: number) => new Date(Date.parse(iso + "T00:00:00Z") + days * 86400000).toISOString().slice(0, 10);
const lastDay = (ordinal: number) => plusDays(isoOf(ordinal + 1), -1);
const shortDay = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);

/**
 * The day a consumption-tax registration is due by (Research 25 F34), from the plan's first month (`first`, a month ordinal), the turnover each month, the
 * index of the month it passes `amount`, and the country's rule.
 */
export function registrationDueDay(country: string, first: number, earned: readonly number[], index: number, amount: number): string {
    const ordinal = first + index;
    if (country === "GB") {
        return plusDays(lastDay(ordinal), 30);
    }
    if (country === "CA") {
        const quarterStart = ordinal - (ordinal % 3);
        const quarter = earned.slice(Math.max(0, quarterStart - first), quarterStart - first + 3).reduce((sum, value) => sum + value, 0);
        return quarter > amount ? plusDays(isoOf(ordinal), 29) : plusDays(lastDay(quarterStart + 3), 29);
    }
    return plusDays(isoOf(ordinal), REGISTER_WITHIN[country] ?? 30);
}

/**
 * THE CONSUMPTION TAX'S DAY FROM THE FORECAST (plan P6, owner 2026-12-28 22:2x UTC+2): where the country has a threshold and the tax is not registered, the month
 * the forecast's turnover passes it and the day the registration is due by, each country's own rule (Research 25 F34): GB within 30 days of the end of that month;
 * IE 30, AU 21 and NZ 21 days from passing it, counted from the month's first day since the forecast is by month; CA, past $30,000 in one quarter 29 days from
 * that month, else 29 days from the end of the month after the quarter. "under" where the forecast stays under it; null where nothing applies.
 */
export function consumptionTaxDay(f: Foundation, today: Date = new Date()): ConsumptionTaxDay | "under" | null {
    return consumptionTaxDayOf({
        country: f.legalEntity.organisation.country,
        registered: f.legalEntity.tax.consumptionTaxStatus === "yes",
        goods: f.segments.some(segment => segment.offerings.some(offering => offering.category === "Physical product")),
        planStart: f.financial.planStart,
        streams: f.outlook.streams.map(entry => entry.stream)
    }, today);
}

/** The month the forecast's sales pass the threshold and the day to register by (consumptionTaxDay). */
interface ConsumptionTaxDay { tax: string; threshold: string; month: string; registerBy: string; note: string; source: string }

/**
 * THE CONSUMPTION-TAX DAY FROM THE FACTS IT READS (the Review's line, and the Bookkeeping card's threshold line, the bookkeeping proposal B2): the country, whether
 * the business is registered, whether it sells goods, the plan's first month and the revenue streams of the forecast.
 */
export function consumptionTaxDayOf(facts: { country: string; registered: boolean; goods: boolean; planStart: Foundation["financial"]["planStart"]; streams: readonly RevenueStreamValue[] }, today: Date = new Date()): ConsumptionTaxDay | "under" | null {
    const { country, goods } = facts;
    const tax = CONSUMPTION_TAXES[country];
    const threshold = tax ? figureOn<Record<string, number>>("consumption-tax-threshold", country, today) : null;
    const first = monthOrdinal(facts.planStart);
    if (!tax || !threshold || first === null || facts.registered) {
        return null;
    }
    const amount = (goods ? threshold.value.goods : undefined) ?? threshold.value.services ?? threshold.value["0"];
    const earned = new Array<number>(120).fill(0);
    facts.streams.forEach(stream => streamRevenue(stream, facts.planStart).earned.forEach((value, index) => { earned[index] += value; }));
    const index = thresholdMonth(earned, amount);
    if (index === null) {
        return "under";
    }
    const registerBy = registrationDueDay(country, first, earned, index, amount);
    return {
        tax: tax.name,
        threshold: money(tax.symbol, amount),
        month: planMonthLabel(facts.planStart, index + 1),
        registerBy,
        // (R3, Research 25 s6: when the threshold started and when the app last read it, before the Source link.)
        note: figureNote<Record<string, number>>("consumption-tax-threshold", country, today, bands => money(tax.symbol, (goods ? bands.goods : undefined) ?? bands.services ?? bands["0"])),
        source: legalFigure("consumption-tax-threshold", country)!.source.url
    };
}

/**
 * MAKING TAX DIGITAL FOR INCOME TAX FROM THE FORECAST (the bookkeeping proposal, change 6; Research 25 F37): a UK sole trader whose forecast turnover in a tax
 * year (6 April to 5 April, counted by the month it starts in) passes the line the register holds for that year uses it from the 6 April a year after that
 * year ends. The first such tax year and the day; null where the forecast stays under every line, or the business is not a UK sole trader.
 */
export function makingTaxDigitalOf(facts: { country: string; legalForm: string; planStart: Foundation["financial"]["planStart"]; streams: readonly RevenueStreamValue[] }): { taxYear: string; line: number; from: string } | null {
    const first = monthOrdinal(facts.planStart);
    if (facts.country !== "GB" || !/Sole Trader/i.test(facts.legalForm) || first === null) {
        return null;
    }
    const earned = new Array<number>(120).fill(0);
    facts.streams.forEach(stream => streamRevenue(stream, facts.planStart).earned.forEach((value, index) => { earned[index] += value; }));
    const byYear = new Map<number, number>();
    earned.forEach((value, index) => {
        const total = first + index;
        const month = (total % 12) + 1;
        const year = Math.floor(total / 12);
        const starts = month >= 4 ? year : year - 1;
        byYear.set(starts, (byYear.get(starts) ?? 0) + value);
    });
    for (const [starts, income] of [...byYear.entries()].sort((one, other) => one[0] - other[0])) {
        const from = (starts + 2) + "-04-06";
        const line = figureOn<number>("mtd-income-tax", "GB", from)?.value;
        if (line !== undefined && income > line) {
            return { taxYear: starts + " to " + (starts + 1), line, from };
        }
    }
    return null;
}

/** The legal suggestions for the Review (Questions 10, stage 2). `today` dates the fees' check. */
export function legalSuggestions(f: Foundation, today: Date = new Date()): LegalSuggestion[] {
    const { country, subdivision, legalForm } = f.legalEntity.organisation;
    const out: LegalSuggestion[] = [];
    /** A figure of the register in force today, and the page it rests on (LegalFigures.ts; Research 25 F4, F17 to F20). */
    const held = <T>(id: string, where = country): T => figureOn<T>(id, where, today)!.value;
    const page = (id: string, where = country) => legalFigure(id, where)!.source.url;

    // (b) THE CONSUMPTION TAX at its threshold, from the forecast's monthly turnover; once registered, nothing is said.
    const taxDay = consumptionTaxDay(f, today);
    if (taxDay && taxDay !== "under") {
        out.push({
            rule: country + "-tax",
            text: taxDay.tax + ": register once your turnover passes " + taxDay.threshold + " in 12 months (or is expected to within the next 30 days). Your forecast passes it in "
                + taxDay.month + ": register by " + shortDay(taxDay.registerBy) + ". Registering earlier, by choice, is possible too. " + taxDay.note,
            source: taxDay.source
        });
    }

    // MAKING TAX DIGITAL FOR INCOME TAX (the bookkeeping proposal, change 6): a UK sole trader's forecast past the line; Go there opens the Bookkeeping card.
    const digital = makingTaxDigitalOf({ country, legalForm, planStart: f.financial.planStart, streams: f.outlook.streams.map(entry => entry.stream) });
    if (digital) {
        out.push({
            rule: "GB-mtd",
            text: "Making Tax Digital for Income Tax: your forecast income passes " + money("£", digital.line) + " in the " + digital.taxYear + " tax year, so from "
                + shortDay(digital.from) + " you keep your records in software that works with it and send HMRC an update each quarter.",
            source: legalFigure("mtd-income-tax", "GB")!.source.url,
            opensBookkeeping: true
        });
    }

    // A REGULATED PROFESSION (Questions 10, stage 4): by the activity code, else the founder's answer in Definition (LF2); its body's registration, in every country.
    const code = f.legalEntity.organisation.activities[0]?.code ?? "";
    if ((professionFromCode(country, code) ?? f.legalEntity.organisation.regulatedProfession === "yes") && !said(f, /professional (body|registration)/i)) {
        out.push({ rule: "professional", text: "Professional registration: a regulated profession works under its body's registration: an accountant's, a solicitor's, an architect's, a financial adviser's, a health professional's. Add it under Registrations & Compliance as a Registration card with its number.", source: "" });
    }

    // PRODUCT SAFETY, from the activity codes, in each of the six countries (the Offering cards plan, section 10; it replaces GB16, which named only four kinds,
    // only in Great Britain, and gave cosmetics a UKCA mark they don't carry): one line a kind a code names, else one line for a code that leaves it open, and one
    // line of the duties the kind of code gives (the maker's, or the seller's with the importer's). A kind the founder has already added is not said again.
    // (From 2026-12-22 12:25 UTC, the Offerings lead once each Physical product names its kind: Questions 10, section 9.)
    const safety = organisationSafety(f);
    if (safety.kinds.length > 0 || safety.open || safety.lines.length > 0) {
        const source = SAFETY_SOURCES[country as keyof typeof SAFETY_SOURCES];
        safety.kinds.filter(kind => !said(f, SAFETY_SAID[kind])).forEach(kind => {
            out.push({ rule: country + "-safety-" + kind, text: SAFETY_KIND_NAMES[kind] + ": " + safetyRule(country, kind), source });
        });
        // (The lines of a group the Offering's What is it? names: the proposal "What is it? after Which?", 2026-12-22.)
        safety.lines.filter(line => !said(f, SAFETY_LINES[line].said)).forEach(line => {
            out.push({ rule: country + "-safety-" + line, text: SAFETY_LINES[line].title + ": " + safetyLineText(country, line), source: safetyLineSource(country, line) || source });
        });
        if (safety.kinds.length === 0 && safety.open) {
            const names = SAFETY_KINDS.map(kind => SAFETY_KIND_NAMES[kind].toLowerCase());
            out.push({ rule: country + "-safety-open", text: "Product safety: some products have safety rules of their own (" + names.slice(0, -1).join(", ") + " and " + names[names.length - 1] + "). Before you sell one, check its rules: the “i” beside your activity code lists them.", source });
        }
        out.push({ rule: country + "-safety-duties", text: "Product safety duties: " + (safety.making ? safetyRoleText(country, false) : "") + (safety.making && safety.trade ? " " : "") + (safety.trade ? safetyRoleText(country, true) : ""), source });
        // (Northern Ireland, under the Windsor Framework, keeps the EU's rules for manufactured goods: the law by place proposal P4, G6.)
        if (country === "GB" && workPlaceOf(f.legalEntity.organisation) === "NIR") {
            out.push({ rule: "GB-NI-goods", text: "Goods sold in Northern Ireland: the EU's rules for manufactured goods apply there under the Windsor Framework. A product that needs a conformity mark carries the CE mark, with UKNI beside it where a UK body in Northern Ireland assessed it.", source: SOURCES.niManufacturedGoods.url });
        }
    }

    // HALLMARKS, THE ZERO RATE AND PRODUCT LIABILITY, from each Physical product's kind (Questions 10, section 9).
    if (safety.precious && (country === "GB" || country === "IE") && !said(f, /hallmark/i)) {
        const grams = held<Record<"gold" | "silver" | "platinum" | "palladium", number>>("hallmark-weights");
        out.push(country === "GB"
            ? { rule: "GB-hallmark", text: "Hallmarks: an item sold as gold over " + grams.gold + " g, silver over " + grams.silver + " g, platinum over " + grams.platinum + " g or palladium over " + grams.palladium + " g is hallmarked by an assay office before it is sold, and the dealer's notice is shown where it is sold.", source: page("hallmark-weights") }
            : { rule: "IE-hallmark", text: "Hallmarks: every item sold as gold, silver, platinum or palladium is hallmarked by the Assay Office before it is sold, whatever it weighs.", source: page("hallmark-weights") });
    }
    if (country === "GB" && (safety.childrensClothing || safety.books)) {
        const what = [safety.childrensClothing ? "young children's clothing and shoes (VAT Notice 714)" : "", safety.books ? "printed books (VAT Notice 701/10)" : ""].filter(Boolean).join(" and ");
        out.push({ rule: "GB-zero-rate", text: "The zero rate: " + what + " carry 0% VAT once you are registered, so their prices have no VAT to add.", source: safety.childrensClothing ? "https://www.gov.uk/government/publications/vat-notice-714-zero-rating-young-childrens-clothing-and-footwear/vat-notice-714-zero-rating-young-childrens-clothing-and-footwear" : "https://www.gov.uk/guidance/zero-rating-books-and-printed-matter-for-vat-notice-70110" });
    }
    if (country === "IE" && safety.childrensClothing) {
        out.push({ rule: "IE-zero-rate", text: "The zero rate: certain clothing and shoes for children under 11 carry 0% VAT once you are registered, so their prices have no VAT to add.", source: "https://www.revenue.ie/en/vat/vat-on-goods/clothing-footwear/clothing.aspx" });
    }
    if (safety.liability && !insured(f, /products?( and [a-z]+)? liabilit/i)) {
        out.push(productLiability(country));
    }

    // DIGITAL PRODUCTS AND SERVICES: CHILDREN, E-PUBLICATIONS AND INSURANCE (Questions 10, section 10; the plan "Physical product: Function questions", its review R3, R5, R6).
    const offered = organisationOfferingFacts(f);
    const childrenOnline = offered.childrenOnline;
    if (childrenOnline && !said(f, /children'?s code|age appropriate design|coppa|children'?s online privacy/i)) {
        const line = country === "GB"
            ? { text: "Children online: an app, game, learning site or online shop likely to be used by under-18s follows the ICO's Children's code: privacy set high by default, no nudging to share more, location off.", source: "https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/services-covered-by-this-code/" }
            : country === "IE"
                ? { text: "Children online: an online service used by under-18s follows the Data Protection Commission's Fundamentals for a Child-Oriented Approach to Data Processing: privacy set high by default, no profiling for marketing.", source: "https://www.dataprotection.ie/en/dpc-guidance/fundamentals-child-oriented-approach-data-processing" }
                : country === "US" && childrenOnline === "child"
                    ? { text: "Children online (COPPA): an online service aimed at children under 13 gets a parent's verifiable consent before it collects a child's details, and says how it uses them.", source: "https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule" }
                    : country === "AU"
                        ? { text: "Children online: from 10 December 2027 the Children's Online Privacy Code covers online services likely to be used by under-18s, such as games and learning apps.", source: "https://www.oaic.gov.au/privacy/privacy-registers/privacy-codes/childrens-online-privacy-code" }
                        : null;
        if (line) {
            out.push({ rule: country + "-children-online", ...line });
        }
    }
    if (offered.childrenChecks && !said(f, /\bDBS\b|\bPVG\b|accessni|garda vetting|working with children/i)) {
        const nation = country === "GB" ? holidayPlaceOfOrganisation(f.legalEntity.organisation)?.lists[0] ?? "GB-ENG" : "";
        const line = nation === "GB-SCT"
            ? { text: "Working with children: teaching, coaching or caring for children is a regulated role in Scotland, and doing one without PVG scheme membership is an offence since 1 April 2025. Join the PVG scheme through Disclosure Scotland.", source: "https://www.legislation.gov.uk/asp/2020/13/section/73/2025-04-01" }
            : nation === "GB-NIR"
                ? { text: "Working with children: teaching or coaching under-18s often is regulated activity in Northern Ireland. A self-employed person can get an enhanced AccessNI check.", source: "https://www.nidirect.gov.uk/articles/checks-self-employed-or-personal-employees" }
                : country === "GB"
                    ? { text: "Working with children: teaching, coaching or instructing under-18s on more than 3 days in 30, or overnight, is regulated activity. It calls for an enhanced DBS check with the children's barred list, which a self-employed person can apply for.", source: "https://www.gov.uk/government/publications/dbs-guidance-leaflets/regulated-activity-with-children" }
                    : country === "IE"
                        ? { text: "Working with children: relevant work with children calls for Garda vetting first, made through a registered organisation.", source: "https://www.irishstatutebook.ie/2012/en/act/pub/0047/print.html" }
                        : country === "AU"
                            ? { text: "Working with children: work with children calls for the Working with Children Check of the state or territory where you work. Its screening unit says who needs one.", source: "https://www.acic.gov.au/working-children-checks" }
                            : null;
        if (line) {
            out.push({ rule: country + "-children-checks", ...line });
        }
    }
    if (country === "GB" && offered.ePublications) {
        out.push({ rule: "GB-e-publications", text: "The zero rate: e-books, e-newspapers and e-magazines carry 0% VAT since 1 May 2020 once you are registered, so their prices have no VAT to add.", source: "https://www.gov.uk/guidance/zero-rate-of-vat-for-electronic-publications" });
    }
    if (offered.professional && !insured(f, /professional (indemnity|liabilit)|errors (and|&) omissions|\bE&O\b/i)) {
        out.push({ rule: "professional-indemnity", text: country === "US"
            ? "Errors and omissions: a client can claim for a mistake in the work or advice you give them. Add an Insurances card for errors and omissions cover."
            : "Professional indemnity: a client can claim for a mistake in the work or advice you give them. Add an Insurances card for professional indemnity cover.", source: "" });
    }
    if (offered.publicLiability && !insured(f, /(public|general) liabilit/i)) {
        out.push({ rule: "public-liability", text: (country === "US" || country === "CA" ? "General liability" : "Public liability")
            + ": a customer or member of the public can claim for an injury or damage during a class, a treatment or work at their place. Add an Insurances card for "
            + (country === "US" || country === "CA" ? "general" : "public") + " liability cover.", source: "" });
    }

    if (country === "GB") {
        // (c) THE DATA PROTECTION FEE, where customers' details are kept: a people Segment, or an Offering sold or delivered online; exempt only where the data serves
        // the business's own staff, marketing and accounts -- the ICO's self-assessment settles it.
        const online = f.segments.some(segment => !segmentIsBusiness(segment) || segment.offerings.some(offering => (effectiveOfferingAnswers(offering, segment, identityOf(f)).o29 ?? []).some(way => ["delivered", "download", "online", "byyou"].includes(way))));
        // (Wherever customers' details may be kept -- a people Segment, an Offering sold online -- or the activity keeps people's details (the code), the fee is suggested with
        // its exemption named; the question that asked it is withdrawn: owner, 2026-11-19 21:44 UTC+2, "What is the point of the: What do you keep people's details for?".)
        if ((online || personalDataFromCode(country, code) === "other") && !said(f, /\bICO\b|data protection/i)) {
            out.push({ rule: "GB13", text: "Data protection fee (ICO): a business that keeps its customers' details on a computer usually pays it each year (£" + held<{ fee: number }>("data-protection-fee").fee + " at the smallest tier, £" + held<{ directDebitOff: number }>("data-protection-fee").directDebitOff + " less by Direct Debit). One that keeps them only for its own staff, marketing and accounts is exempt. The ICO's self-assessment, on ico.org.uk, says which.", source: page("data-protection-fee") });
        }
        // (c) EMPLOYERS' LIABILITY INSURANCE, once someone is employed: a paid Staff card, never a Partner or Supplier (a contractor is not employed). HSE40 (the HSE's
        // guide to the Act): close relatives are exempt, but not in a business incorporated as a limited company; a company employing only its owner, who holds 50% or more
        // of its shares, is exempt.
        const company = COMPANY_FORM.test(f.legalEntity.organisation.legalForm);
        // (Where every paid member of staff is a close relative and the business is not a company, it is exempt: LF3, on the Staff card.)
        const employees = paidStaffOf(f.capability);
        const allFamily = !company && employees.length > 0 && employees.every(person => person.family === "yes");
        // (Northern Ireland: HSENI's page, the same least cover; it names no exemption, so none is said there. The law by place proposal P4, G5.)
        const ulster = workPlaceOf(f.legalEntity.organisation) === "NIR";
        if (employees.length > 0 && (ulster || !allFamily) && !said(f, /employers.? liability/i)) {
            out.push({
                rule: "GB11",
                text: "Employers' liability insurance: required once you employ someone, at least £" + held<number>("employers-liability-cover") / 1_000_000 + " million of cover, its certificate on show. "
                    + (ulster ? "" : company ? "A limited company needs it for family members too. One that employs only its owner, holding 50% or more of its shares, is exempt. " : "A business whose employees are all close relatives is exempt. ")
                    + "Its premium is costed once, as an Insurance card on Infrastructure & Capability (Documents & Rights).",
                source: ulster ? SOURCES.hseniEmployersLiability.url : page("employers-liability-cover")
            });
        }
        // (c) BUSINESS RATES on premises of the business's own; small business rate relief takes them to nothing up to a rateable value (the register, `rate-relief`).
        // (A home is no business premises: the Workspace's kind says it, with no question; Questions 10, stage 4.)
        const premises = (f.capability.resources[WORKSPACE_GROUP_ID] ?? []).some(subsection => subsection.id === PREMISES_GROUP_ID && subsection.slots.some(slot => slot.workspaceKind !== "home"));
        if (premises && !said(f, /business rates/i)) {
            out.push({ rule: "GB17", text: ratesText(workPlaceOf(f.legalEntity.organisation), where => held("rate-relief", where)), source: page("rate-relief", ratesRow(workPlaceOf(f.legalEntity.organisation))) });
        }
    }

    // SELLING DIGITAL PRODUCTS AND SERVICES TO PEOPLE (the plan "Offering cards", section 13, 2026-12-22; GB and Ireland, other countries checked at build): the right to
    // cancel, and VAT on digital sales to people abroad. Said where a Segment of people buys them.
    if (country === "GB" || country === "IE") {
        const toPeople = (category: string) => f.segments.some(segment => !segmentIsBusiness(segment) && segment.offerings.some(offering => offering.category === category));
        const where = country === "GB" ? "the UK" : "Ireland and the EU";
        const law = country === "GB" ? "Consumer Contracts Regulations 2013" : "Consumer Rights Directive 2011/83/EU";
        if (toPeople("Digital product") && !said(f, /right to cancel|cooling.off/i)) {
            out.push({ rule: country + "-cancel-digital", text: "Right to cancel digital products: people in " + where + " who buy online have " + held<number>("cancel-days") + " days to cancel, unless they agree at checkout to lose it once the download or access starts. Ask for that agreement before they get it (" + law + ").", source: country === "GB" ? "https://www.legislation.gov.uk/uksi/2013/3134/regulation/37" : page("cancel-days") });
        }
        if (toPeople("Service") && !said(f, /right to cancel|cooling.off/i)) {
            out.push({ rule: country + "-cancel-service", text: "Right to cancel services: people in " + where + " who book online, by phone or away from your place have " + held<number>("cancel-days") + " days to cancel. Where they ask you to start sooner and then cancel, they pay for the work done. A leisure activity booked for a set date, such as a class, a course or an event, has no right to cancel (" + law + ").", source: country === "GB" ? "https://www.legislation.gov.uk/uksi/2013/3134/regulation/28" : page("cancel-days") });
        }
        if (toPeople("Digital product") && !said(f, /\bOSS\b|one stop shop/i)) {
            out.push({ rule: country + "-digital-vat", text: country === "GB"
                ? "VAT on digital sales abroad: VAT on digital products sold to people in the EU is due where they live, with no threshold. Register for the non-Union One Stop Shop, or in each EU country you sell to."
                : "VAT on digital sales abroad: past €10,000 a year of sales to people in other EU countries, VAT is due where they live. The Union One Stop Shop pays it from Ireland.", source: country === "GB" ? "https://www.gov.uk/guidance/the-vat-rules-if-you-supply-digital-services-to-private-consumers" : "https://www.revenue.ie/en/vat/vat-one-stop-shop/index.aspx" });
        }
    }

    // MUSIC (GB18; owner, 2026-11-19 21:05 UTC+2: "Use it only wherever is required"): no question; the licence is suggested where it is required in practice --
    // an activity code of the licensing bodies' sectors (musicFromCode), or an In Person channel of public gatherings, Event / Talk or Market / Pop-up. Ireland,
    // Australia and New Zealand each by their own licence and official page (the law by place proposal P7, G20); the US and Canada wait for an official page
    // that names the licence plainly.
    const gatherings = f.engagement.segments.some(entry => entry.channels.some(channel => channel.name === "Event / Talk" || channel.name === "Market / Pop-up"));
    const licence = MUSIC_LICENCES[country];
    if (licence && (musicFromCode(country, code) || gatherings) && !said(f, /music licen/i)) {
        out.push({ rule: licence.rule, text: licence.text + " It is costed with the premises or the activity.", source: licence.source });
    }

    // EVERY US STATE FROM ITS ROW (owner, 2026-11-19 21:44 UTC+2: "the whole USA, not only NY"; UsStates.ts): the state's sales tax registration where the business
    // sells goods and the state has a sales tax; where the row holds no confirmed filing for the legal form, the founder checks the state's own page.
    if (country === "US" && legalForm.trim()) {
        const goods = f.segments.some(segment => segment.offerings.some(offering => offering.category === "Physical product"));
        out.push(...usStateSuggestions(subdivision, legalForm, goods, f.legalEntity.tax.consumptionTaxStatus === "yes" || said(f, /sales tax|seller'?s permit/i), workPlaceOf(f.legalEntity.organisation) || subdivision));
        // (California's Proposition 65, for physical products from a business working there: the law by place proposal P3, G18; OEHHA.)
        if (goods && workPlaceOf(f.legalEntity.organisation) === "CA" && !said(f, /proposition 65|prop\.? ?65/i)) {
            out.push({ rule: "US-CA-prop65", text: "Proposition 65 (California): a business with 10 or more employees gives a clear and reasonable warning before it exposes anyone to a chemical on the state's list, on the product or its label.", source: SOURCES.prop65Businesses.url });
        }
    }

    // AUSTRALIA'S PRIVACY ACT (the law by place proposal P5, G19; OAIC "Small business"): it covers a business over the turnover line, and some whatever their
    // size. The register's `privacy-turnover` holds the line.
    if (country === "AU" && !said(f, /privacy act|privacy principles/i)) {
        out.push({ rule: "AU-privacy", text: "Privacy Act 1988: it covers a business with an annual turnover over " + money("$", held<number>("privacy-turnover")) + ", and, whatever its turnover, a health service provider, a business that trades in personal information and a contractor under a Commonwealth contract, among others. A business it covers follows the Australian Privacy Principles.", source: page("privacy-turnover") });
    }

    // THE PROVINCE'S OWN SALES TAX (the law by place proposal P2, G2; the CRA's table of rates): beside the 5% GST, British Columbia and Saskatchewan keep a PST,
    // Manitoba its RST and Quebec its QST, each registered for with the province where the business works (PlaceOfWork.ts). The province's page says which sales
    // it taxes and who registers. The HST provinces' tax is one, with the GST.
    if (country === "CA") {
        const province = workPlaceOf(f.legalEntity.organisation);
        const rate = province ? figureOn<number>("provincial-sales-tax", "CA-" + province, today)?.value : undefined;
        const tax = PROVINCIAL_TAX[province];
        if (rate !== undefined && tax && f.segments.length > 0 && !said(f, tax.mention)) {
            out.push({ rule: "CA-PST", text: tax.name + " at " + rate + "%, beside the 5% GST: " + tax.where + " collects it on the goods and services it taxes. Register with " + tax.with + " before your first taxed sale. Its page says which sales it covers and who must register.", source: tax.source });
        }
    }

    // A FEE WHOSE OFFICIAL CHECK IS OVER 12 MONTHS OLD (decision 5).
    // (The day comes from the figures register's row for the country's registry fees, LegalFigures.ts.)
    const checkedDay = legalFeesChecked(country);
    const checked = new Date(checkedDay + "T00:00:00");
    if (checkedDay && f.legalEntity.expenses.some(expense => expense.rule) && today.getTime() - checked.getTime() > 365 * 24 * 3600 * 1000) {
        out.push({ rule: "fees", text: "The official fees were last checked on " + checked.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + ": check them again on their official pages.", source: "" });
    }

    return out;
}

/** Identity as the Segments read it, for the Offerings' effective answers. */
function identityOf(f: Foundation) {
    return segmentIdentityOf(f.legalEntity.organisation, f.stage);
}

/** The product liability line. New Zealand: ACC covers a person's injury and the law bars suing for it (Accident Compensation Act 2001 s.317), so the cover there
    is for damage to property (the law by place proposal P7, G17). */
export function productLiability(country: string): LegalSuggestion {
    return country === "NZ"
        ? { rule: "product-liability", text: "Product liability: the maker or importer answers for damage a faulty toy, baby item, cosmetic, electrical item or piece of safety gear causes. ACC covers a person hurt by it, and the law bars suing for the injury, so the cover is for damage to property. Add an Insurances card for product liability cover.", source: SOURCES.nzAccBar.url }
        : { rule: "product-liability", text: "Product liability: the maker or importer answers for harm a faulty toy, baby item, cosmetic, electrical item or piece of safety gear causes. Add an Insurances card for product liability cover.", source: "" };
}

/** Each country's music licence, by its own official page (GB18; the law by place proposal P7, G20). */
const MUSIC_LICENCES: Readonly<Record<string, { rule: string; text: string; source: string }>> = {
    GB: { rule: "GB18", text: "TheMusicLicence (PPL PRS): music, radio or TV played at work (to customers, guests or staff) or on a phone's hold line needs it. A one-off event can use a temporary permit, and royalty-free music needs none.", source: "https://www.gov.uk/licence-to-play-live-or-recorded-music" },
    IE: { rule: "IE-music", text: "Music licences (IMRO and PPI): music, radio or TV played at work, to customers or staff, needs both, each by its tariff for the kind of premises.", source: SOURCES.imroPublicPerformance.url },
    AU: { rule: "AU-music", text: "Music licence (OneMusic): copyrighted music played in a commercial setting, from streaming, CDs, radio or live, needs a licence, and OneMusic's single licence covers almost any song. A recording made public over 70 years ago generally needs none.", source: SOURCES.auPlayingMusic.url },
    NZ: { rule: "NZ-music", text: "Music licence (OneMusic): music or radio played at business premises is a public performance under the Copyright Act 1994 and needs the copyright owners' permission. A OneMusic licence covers APRA's and Recorded Music NZ's.", source: SOURCES.nzPublicUse.url }
};

/** The register's row of small business rate relief for the nation where the business works (England's is "GB"). */
const ratesRow = (nation: string) => ["WLS", "SCT", "NIR"].includes(nation) ? "GB-" + nation : "GB";

/** Business rates and the small business rate relief of the nation where the business works (the law by place proposal P4, G4; the register's `rate-relief`). */
function ratesText(nation: string, held: (where: string) => unknown): string {
    const relief = held(ratesRow(nation)) as Record<string, number>;
    const pound = (amount: number) => money("£", amount);
    if (nation === "NIR") {
        return "Business rates: premises of the business's own pay them to Land & Property Services. Small Business Rate Relief takes 50% off at a net annual value up to " + pound(relief.half) + ", 25% up to " + pound(relief.quarter) + " and 20% up to " + pound(relief.fifth) + ". The rate bill says which. They are costed with the premises, on Infrastructure & Capability.";
    }
    const scheme = nation === "SCT" ? "the Small Business Bonus Scheme takes them to nothing at a rateable value up to " + pound(relief.none) + ", tapering to 25% off at " + pound(relief.quarter) + " and to nothing at " + pound(relief.taper)
        : "small business rate relief takes them to nothing at a rateable value up to " + pound(relief.none) + ", tapering to " + pound(relief.taper);
    return "Business rates: premises of the business's own pay them to the council, " + scheme + ". Your council's bill says which. They are costed with the premises, on Infrastructure & Capability.";
}

/** The four provinces' own sales taxes: what each is called, who collects it and where it is registered for (the CA-PST suggestion). */
const PROVINCIAL_TAX: Readonly<Record<string, { name: string; where: string; with: string; mention: RegExp; source: string }>> = {
    BC: { name: "British Columbia's PST", where: "a business in British Columbia", with: "the province", mention: /\bPST\b|provincial sales tax/i, source: SOURCES.bcPstRegister.url },
    SK: { name: "Saskatchewan's PST", where: "a business in Saskatchewan", with: "the province", mention: /\bPST\b|provincial sales tax/i, source: SOURCES.skPstNumber.url },
    MB: { name: "Manitoba's RST", where: "a business in Manitoba", with: "the province", mention: /\bRST\b|retail sales tax/i, source: SOURCES.mbRstRegister.url },
    QC: { name: "Quebec's QST", where: "a business in Quebec", with: "Revenu Québec", mention: /\bQST\b|\bTVQ\b/i, source: SOURCES.qcQstRegister.url }
};

/** A US state's own notes (UsStates.ts): the sales tax registration of the state where the business works (PlaceOfWork.ts: the ZIP code, else the state of
    formation) where it sells goods, that state has a sales tax and nothing says it is done; where the state of formation's row holds no confirmed filing for an
    LLC or a corporation, the founder checks that state's own page. Nothing for a state the row confirms. */
export function usStateSuggestions(subdivision: string, legalForm: string, sellsGoods: boolean, salesTaxDone: boolean, workState: string = subdivision): LegalSuggestion[] {
    const state = usStateOf(subdivision);
    const works = usStateOf(workState);
    const out: LegalSuggestion[] = [];
    if (works && sellsGoods && works.salesTax && works.salesTaxRegistration && !salesTaxDone) {
        out.push({ rule: "US-sales-tax", text: "Register for sales tax before your first sale: " + works.salesTaxRegistration + ".", source: works.sources[0] });
    }
    if (!state) {
        return out;
    }
    const filings = /(LLC)/.test(legalForm) ? state.llc : /Corporation/.test(legalForm) ? state.corporation : undefined;
    if (/(LLC)|Corporation/.test(legalForm) && !filings?.formation && !filings?.report) {
        out.push({ rule: "US-state", text: "Check " + state.name + "'s own filings and fees for your legal form on its official page: the app holds the federal ones, and " + state.name + "'s are still being confirmed.", source: state.sources[0] ?? "https://www.sba.gov/business-guide/launch-your-business/register-your-business" });
    }
    return out;
}
