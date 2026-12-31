/*
    THE REGISTRATIONS & COMPLIANCE CARDS (owner, 2026-12-28: "make only tiles, and merge the expenses to the cards"; one category, "Registrations & Compliance"; one
    fee per card; every card the same rows). One run of cards, worked out from the saved Legal Entity: the registry's card, the further registration numbers, the
    tax number's card, the VAT (or GST, or sales tax) card, the further tax registrations, then the requirements. The fees stay saved as the expenses they were,
    each tied to its card by its link, so Costs, the cash flow and the Calendar keep their ids.

    The registry, tax number and VAT cards are made by the app from the legal form and the country, empty until filled; so is each card a legal rule makes
    (LegalStarts.ts). Their titles are fixed, named for the official duty (owner, 2026-12-28 22:48 UTC+2). The founder's own cards keep a typed title.
*/
import type { LegalEntityExpenseValue, LegalEntityValue } from "../answers/AnswerLegal.ts";
import { NO_REGISTRY_FORM } from "../answers/AnswerLegal.ts";
import { NUMBERED_REQUIREMENT_TYPES, jurisdictionIsProfiled, jurisdictionProfile, registrationAuthorityFor, subdivisionOption } from "./LegalEntityJurisdictions.ts";

/** The ids of the three cards the app always makes (the ids their numbers and fees were saved under before). */
const REGISTRY_CARD = "formation-registration-number";
const TAX_NUMBER_CARD = "tax-identification-number";
const VAT_CARD = "tax-consumption-number";

/** What a filing is called: a statement, accounts, a return, a renewal, a yearly review or report, a tax filed once a year, a publication. */
const FILING = /filing|statement|accounts|return|renewal|annual|review|report|business tax|franchise tax|publication/i;

/**
 * A REQUIREMENT'S TYPE, read into the six (LEGAL_REQUIREMENT_TYPES): the six as they are; an answer saved with the earlier Types moved (owner, 2026-12-28) --
 * Additional Registration to Filing / Return where its name or rule says it is a filing, else Registration (the US EIN, rule US1, to Tax registration); Company
 * Officer / Legal Role to Officer / Agent; Beneficial Ownership / Control to Register; Other Legal Requirement to Duty; a Licence / Permit or Professional
 * Registration to Registration (it keeps its number and its fee on its card).
 */
export function requirementTypeOf(type: string, name: string, rule = ""): string {
    switch (type) {
        case "registration": case "tax-registration": case "filing": case "register": case "officer": case "duty":
            return type;
        case "beneficial-owner":
            return "register";
        case "other":
            return "duty";
        case "licence": case "professional":
            return "registration";
        case "additional":
            return rule === "US1" ? "tax-registration" : FILING.test(name) ? "filing" : "registration";
        default:
            return "";
    }
}

/** A frequency that comes round again (not "One time"). */
export function repeatingFrequency(frequency: string): boolean {
    return frequency.trim() !== "" && frequency !== "One time";
}

type RegistrationCardKind = "registry" | "number" | "tax-number" | "vat" | "tax-row" | "requirement";

/** One card of the run, as every reader draws or counts it. */
export interface RegistrationCard {
    id: string;
    kind: RegistrationCardKind;
    name: string;
    /** The title is the app's (a card the app makes, or a rule's). */
    nameFixed: boolean;
    /** The app made it: it counts as holding something from the start, so what it lacks shows at once (owner, 2026-12-28 22:51 UTC+2). */
    made: boolean;
    /** An id of LEGAL_REQUIREMENT_TYPES. */
    type: string;
    /** The Type is the card's own kind (a number's card), shown as a plain record. */
    typeFixed: boolean;
    /** The Start date (an ISO date, or ""). */
    start: string;
    /** The Start date is the app's (the registry's: the Organisation's Registration Date), shown as a plain record. */
    startFixed: boolean;
    /** The number, or a requirement's reference. */
    number: string;
    /** The Number is asked with no tick, and required (a Registration or Tax registration card; the VAT card once ticked). */
    numberRequired: boolean;
    /** The VAT card's tick. */
    vat?: { registered: boolean };
    /** Its one fee. */
    fee?: LegalEntityExpenseValue;
    responsibility: string;
    /** The Responsible tick: ticked where a founder is chosen or it was ticked, and on an Officer / Agent card unless it was unticked. */
    responsibleOn: boolean;
    notes: string;
    rule?: string;
}

/** The Responsible tick (`off`: true unticked, false ticked, absent never touched). */
const responsibleOn = (responsibility: string | undefined, off: boolean | undefined, type: string): boolean =>
    off === true ? false : (responsibility ?? "") !== "" || off === false || type === "officer";

/** The names the country gives the three cards the app makes; null where it has no VAT card (no profile, or a US state with no sales tax). */
interface RegistrationNames {
    registry: string;
    taxNumber: string;
    consumptionTax: string | null;
}

/** The names the entity's country gives the three cards the app makes (the registry's authority, the tax number's name, the VAT card's tax). */
export function registrationNamesOf(entity: LegalEntityValue): RegistrationNames {
    const { country, subdivision } = entity.organisation;
    const profile = jurisdictionProfile(country);
    const taxed = country.trim() !== "" && jurisdictionIsProfiled(country) && !subdivisionOption(country, subdivision)?.noConsumptionTax;
    return {
        registry: registrationAuthorityFor(country, subdivision),
        taxNumber: profile.taxIdName || "Tax Identification Number",
        consumptionTax: taxed ? profile.consumptionTax : null
    };
}

/** Each fee's card name, by the fee's id: Costs, the Calendar and the documents name a fee by the card it sits on (P8). */
export function feeCardNames(entity: LegalEntityValue): Map<string, { card: string; name: string }> {
    const names = new Map<string, { card: string; name: string }>();
    registrationCards(entity, registrationNamesOf(entity)).forEach(card => {
        if (card.fee) {
            names.set(card.fee.id, { card: card.id, name: card.name || card.fee.name });
        }
    });
    return names;
}

/** Every card in one run: the registry's, the further numbers, the tax number's, the VAT card, the further tax registrations, then the requirements. */
export function registrationCards(entity: LegalEntityValue, names: RegistrationNames): RegistrationCard[] {
    const feeOf = (id: string) => entity.expenses.find(expense => expense.links[0] === id);
    const details = (id: string) => entity.cards[id] ?? {};
    const numberCard = (id: string, kind: RegistrationCardKind, name: string, nameFixed: boolean, number: string, type: string, rule?: string): RegistrationCard => {
        const own = details(id);
        const fee = feeOf(id);
        return {
            // (The Type is the card's own kind, a record, except on a further number the founder added: its Type is theirs to choose, as on every card of
            // their own (one layout for every card; owner, 2026-12-31). A legal rule's card is dated by the rule, else by the formation (Questions 10 s11).)
            id, kind, name, nameFixed, made: nameFixed, type, typeFixed: kind !== "number" || !!rule,
            start: own.startDate || (rule ? entity.formation.date : ""), startFixed: false,
            number, numberRequired: true, fee,
            responsibility: own.responsibility ?? "", responsibleOn: responsibleOn(own.responsibility, own.responsibleOff, type), notes: own.notes ?? "",
            ...(rule ? { rule } : {})
        };
    };
    const out: RegistrationCard[] = [];
    // (A legal form with no company registry -- a sole trader -- has no registry card, unless a number or a fee was saved on it.)
    if (!NO_REGISTRY_FORM.test(entity.organisation.legalForm) || entity.formation.registrationNumber.trim() !== "" || feeOf(REGISTRY_CARD)) {
        const registry = numberCard(REGISTRY_CARD, "registry", names.registry || entity.formation.authority, names.registry !== "", entity.formation.registrationNumber, "registration");
        out.push({ ...registry, made: true, start: entity.formation.date, startFixed: true });
    }
    entity.formation.additionalNumbers.forEach(number => out.push(numberCard(number.id, "number", number.label, !!number.rule, number.number, "registration", number.rule)));
    out.push({ ...numberCard(TAX_NUMBER_CARD, "tax-number", names.taxNumber, true, entity.tax.identificationNumber, "tax-registration"), made: true });
    if (names.consumptionTax !== null) {
        const registered = entity.tax.consumptionTaxStatus === "yes";
        out.push({ ...numberCard(VAT_CARD, "vat", names.consumptionTax, true, entity.tax.consumptionTaxNumber, "tax-registration"), made: true, numberRequired: registered, vat: { registered } });
    }
    entity.tax.additionalRegistrations.forEach(row => out.push(numberCard(row.id, "tax-row", row.label, !!row.rule, row.number, "tax-registration", row.rule)));
    entity.requirements.forEach(requirement => out.push({
        id: requirement.id, kind: "requirement", name: requirement.name, nameFixed: !!requirement.rule, made: !!requirement.rule,
        // (A legal rule's card: its Type is the rule's, a record as every value the app places (Design 2 s4, "One option is a record"; owner, 2026-12-31: "autogenerated
        // cards, with the type free to be selected"), and its Start date the rule's, else the formation's (Questions 10 s11), never the day it was opened.)
        type: requirement.type, typeFixed: !!requirement.rule,
        start: requirement.startDate || (requirement.rule ? entity.formation.date : ""), startFixed: false,
        number: requirement.reference, numberRequired: NUMBERED_REQUIREMENT_TYPES.includes(requirement.type),
        fee: feeOf(requirement.id),
        responsibility: requirement.responsibility ?? "", responsibleOn: responsibleOn(requirement.responsibility, requirement.responsibleOff, requirement.type), notes: requirement.notes,
        ...(requirement.rule ? { rule: requirement.rule } : {})
    }));
    return out;
}

/**
 * ONE FEE PER CARD, read from a saved answer (owner, 2026-12-28 20:56 UTC+2): a card's first fee stays on it; a second or later fee, and a fee whose card is gone,
 * becomes a card of its own -- named by the fee, its Type by its name, its id made from the fee's so it is the same on every read -- and the fee is tied to it.
 * Each card then holds what its fee held: the Start date (the fee's date), the Responsible, the fee's Notes (added to the card's), and a requirement's Fees tick.
 * Runs on every read (asLegalEntityValue), so an answer saved before is shown in the new shape and saved in it at the next change.
 */
export function withOneFeePerCard(entity: LegalEntityValue): LegalEntityValue {
    const numberIds = new Set([REGISTRY_CARD, ...entity.formation.additionalNumbers.map(number => number.id), TAX_NUMBER_CARD, VAT_CARD, ...entity.tax.additionalRegistrations.map(row => row.id)]);
    const requirements = [...entity.requirements];
    const cards = { ...entity.cards };
    const owned = new Set<string>();
    const joined = (...texts: string[]) => texts.map(text => text.trim()).filter(Boolean).join("\n");
    // (A rule's card saved with the rule's sentence and its source as its Notes: those are said in the Type's "i" now, so the Notes are left to the founder.)
    requirements.forEach((requirement, at) => {
        const lines = requirement.notes.split("\n");
        if (requirement.rule && lines.length <= 2 && lines[lines.length - 1].startsWith("Official source: ")) {
            requirements[at] = { ...requirement, notes: "" };
        }
    });
    const expenses = entity.expenses.map(expense => {
        let owner = expense.links[0] ?? "";
        if (owner === "" || owned.has(owner) || (!numberIds.has(owner) && !requirements.some(requirement => requirement.id === owner))) {
            owner = "requirement-from-" + expense.id;
            if (!requirements.some(requirement => requirement.id === owner)) {
                requirements.push({ id: owner, type: requirementTypeOf("additional", expense.name, expense.rule), name: expense.name, reference: "", notes: "", offerInExpenses: true, ...(expense.rule ? { rule: expense.rule } : {}) });
            }
        }
        owned.add(owner);
        const at = requirements.findIndex(requirement => requirement.id === owner);
        if (at >= 0) {
            const requirement = requirements[at];
            requirements[at] = {
                ...requirement,
                offerInExpenses: true,
                startDate: requirement.startDate ?? expense.date,
                ...(requirement.responsibility === undefined && requirement.responsibleOff === undefined
                    ? (expense.responsibleOff ? { responsibleOff: true } : expense.responsibility ? { responsibility: expense.responsibility } : {})
                    : {}),
                notes: joined(requirement.notes, expense.description)
            };
        } else {
            const own = cards[owner] ?? {};
            const notes = joined(own.notes ?? "", expense.description);
            cards[owner] = {
                ...own,
                ...(own.startDate === undefined && owner !== REGISTRY_CARD ? { startDate: expense.date } : {}),
                ...(own.responsibility === undefined && own.responsibleOff === undefined
                    ? (expense.responsibleOff ? { responsibleOff: true } : expense.responsibility ? { responsibility: expense.responsibility } : {})
                    : {}),
                ...(notes ? { notes } : {})
            };
        }
        // (The registry card's fee is paid on its Start date, the Registration Date.)
        const date = owner === REGISTRY_CARD && entity.formation.date !== "" ? entity.formation.date : expense.date;
        return { ...expense, links: [owner], date, description: "", fromRequirement: at >= 0 ? owner : "" };
    });
    // (A requirement whose Fees tick was saved with no fee keeps it: the fee is made at the next change, as before.)
    return { ...entity, requirements, expenses, cards };
}

/**
 * WHAT A CARD STILL LACKS (SystemCardCompleteness.ts's rule): a card that holds something -- and a card the app made, from the start -- needs its name and Type
 * (where they are the founder's), its Number on a Registration or Tax registration card, and with a fee the fee's Price, its Frequency and the card's Start date.
 */
export function registrationCardMissing(card: RegistrationCard): string[] {
    const filled = (text: string) => text.trim().length > 0;
    const holds = card.made || [card.name, card.number, card.notes, card.type].some(filled) || card.fee !== undefined;
    if (!holds) {
        return [];
    }
    return [
        ...(!card.nameFixed && !filled(card.name) ? ["Name"] : []),
        ...(!card.typeFixed && !filled(card.type) ? ["Type"] : []),
        ...(card.numberRequired && !filled(card.number) ? ["Number"] : []),
        ...(card.fee && !filled(card.start) ? ["Start date"] : []),
        ...(card.fee && !filled(card.fee.cost) ? ["Price"] : []),
        ...(card.fee && !filled(card.fee.frequency) ? ["Frequency"] : [])
    ];
}

/** The months a frequency comes round in; 0 for one time. */
const MONTHS: Record<string, number> = { Monthly: 1, Annually: 12, "Every two years": 24, "Every 10 years": 120 };

/**
 * THE FEE'S DAY ON ITS TILE: "Due <day>", the next time it is paid from today, by its Frequency from the Start date (none after the End date); "Paid <day>" for a
 * one-time fee whose day has passed, or a repeating one that has ended.
 */
export function feeDayLine(start: string, frequency: string, end: string, today: string, shown: (iso: string) => string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) {
        return "";
    }
    const step = MONTHS[frequency] ?? 0;
    if (step === 0 || start >= today) {
        return (start >= today ? "Due " : "Paid ") + shown(start);
    }
    let year = Number(start.slice(0, 4));
    let month = Number(start.slice(5, 7));
    let day = start;
    let last = start;
    while (day < today) {
        last = day;
        month += step;
        year += Math.floor((month - 1) / 12);
        month = ((month - 1) % 12) + 1;
        day = year + "-" + String(month).padStart(2, "0") + start.slice(7);
    }
    return end !== "" && day > end ? "Paid " + shown(last) : "Due " + shown(day);
}
