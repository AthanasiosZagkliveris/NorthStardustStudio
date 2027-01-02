/**
 * THE REGISTRATIONS & COMPLIANCE CARDS (owner, 2026-12-28: one category of tiles, each fee on its card, the same rows on every card). One part of LegalEntityEditor:
 * the card the tile's boxes open, its box, and the tile's dialog. The rows, on every card, in the order of a cost card of Infrastructure & Capability (Business
 * System 4 s52): the name band; the Start date; the End date, only with a repeating fee; the Type; the Number (required on a Registration or Tax registration card,
 * else "Reference or Number" behind a tick; on the VAT card the "Registered for" tick above it); Fees, one cost row; Responsible; Notes. A Type ticks the parts it
 * usually needs (RegistrationCards.ts). Built from the design system's parts alone: CardBody, OptionalField, the cost row, DateCellInput and OptionPicker.
 */
import { BOOKKEEPING_FORMS } from "../../../../framework/engine/legal/LawSources.ts";
import { COMPANY_FORM } from "../../../../framework/engine/legal/LegalFacts.ts";
import type { ReactNode } from "react";
import NumberCell from "../../../controls/NumberCell.tsx";
import RemoveButton from "../../../controls/RemoveButton.tsx";
import { BusinessCard, OptionalField, ResponsibleField } from "../../cards/BusinessCardFields.tsx";
import CardBody from "../../cards/CardBody.tsx";
import CardNameInput from "../../cards/CardNameInput.tsx";
import type { CardBox, CardBoxAdd } from "../../cards/CardBoxes.tsx";
import DateCellInput from "../../fields/DateCellInput.tsx";
import type { InfoPoint } from "../../fields/InfoNote.tsx";
import OptionPicker from "../../fields/OptionPicker.tsx";
import { NUMBER_LIMITS, limitedNumberText } from "../../fields/numberInput.ts";
import { LegalEntityValue, asLegalEntityValue, createLegalEntityExpense, createLegalEntityRequirement } from "../../../../framework/engine/answers/AnswerUtils.ts";
import { LEGAL_ENTITY_EXPENSE_FREQUENCIES, LEGAL_REQUIREMENT_TYPES, limitedRegistrationNumber, registrationNumberRule } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { feeDayLine, registrationCardMissing, registrationCards, registrationNamesOf, repeatingFrequency, type RegistrationCard } from "../../../../framework/engine/legal/RegistrationCards.ts";
import { legalFeesChecked, legalStartOf, officialSourceOf } from "../../../../framework/engine/legal/LegalStarts.ts";
import { todayIsoDate } from "../../../../framework/engine/answers/AnswerProcess.ts";
import { moneyText } from "../../../../framework/engine/export/ExportRenderers.ts";
import { INFO, shownDay, yearsAhead } from "./shared.tsx";
import { nextReturnDue, returnKindOfRule, type ReturnDue, type ReturnFacts, type ReturnKind } from "../../../../framework/engine/legal/returnDays.ts";
import { yearEndApplies, yearEndOf } from "../../../../framework/engine/legal/yearEnd.ts";
import { figureChecked, legalFigure } from "../../../../framework/engine/legal/LegalFigures.ts";
import { BOOKKEEPING } from "../../../../framework/engine/channels/channelActivities.ts";
import { channelActivityPlace } from "../../../../services/TaskbookService.ts";
import { OrganizationService } from "../../../../services/OrganizationService.ts";

import type { useLegalState } from "./useLegalState.tsx";

type Earlier = ReturnType<typeof useLegalState>;
type Expense = LegalEntityValue["expenses"][number];

/** The parts a Type ticks when it is chosen (owner, 2026-12-28): what such a card usually needs. */
const TICKS: Record<string, readonly ("fees" | "reference" | "notes")[]> = {
    registration: ["fees"],
    filing: ["fees"],
    register: ["reference"],
    // (Officer / Agent ticks the Responsible: RegistrationCards.ts.)
    duty: ["notes"]
};

export function useRegistrationCards(earlier: Earlier) {

    const { amountLabel, changeRegistrationNumber, commonRequirementsNote, consumptionTaxLine, consumptionTaxNote, currency, disabled, entity, latest, namedFounders, profile, update, updateFormation, updateTax } = earlier;

    const country = entity.organisation.country;
    const cards = registrationCards(entity, registrationNamesOf(entity));
    const today = todayIsoDate();

    /* ---------- The days the returns are due (the bookkeeping proposal, change 4; returnDays.ts) ---------- */

    const vatCard = cards.find(card => card.kind === "vat");
    const returnFacts: ReturnFacts = {
        country,
        legalForm: entity.organisation.legalForm,
        founders: entity.founders.length,
        registered: entity.formation.date,
        yearEnd: yearEndOf(entity),
        vat: { registered: vatCard?.vat?.registered ?? false, start: vatCard?.start ?? "" }
    };
    /** The return a card stands for: the VAT card's, or the yearly return its rule made; "" for any other card. */
    const returnKindOf = (card: RegistrationCard): ReturnKind | "" => card.kind === "vat" ? "vat" : returnKindOfRule(card.rule ?? "");
    const dueOf = (card: RegistrationCard): ReturnDue | null => {
        const kind = returnKindOf(card);
        return kind ? nextReturnDue(kind, returnFacts, today) : null;
    };

    /* ---------- Writing a card back where its parts are saved ---------- */

    const isRequirement = (card: RegistrationCard) => card.kind === "requirement";
    /** A card's own fields: a requirement's on it, a number's in `cards`. */
    function setDetails(card: RegistrationCard, patch: { startDate?: string; responsibility?: string; responsibleOff?: boolean; notes?: string }, expensePatch: Partial<Expense> = {}) {
        const expenses = card.fee && Object.keys(expensePatch).length > 0
            ? entity.expenses.map(expense => expense.id === card.fee!.id ? { ...expense, ...expensePatch } : expense)
            : entity.expenses;
        if (isRequirement(card)) {
            update({ requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, ...patch } : requirement), expenses });
        } else {
            update({ cards: { ...entity.cards, [card.id]: { ...(entity.cards[card.id] ?? {}), ...patch } }, expenses });
        }
    }
    function setName(card: RegistrationCard, name: string) {
        if (card.kind === "requirement") {
            update({ requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, name } : requirement) });
        } else if (card.kind === "number") {
            updateFormation({ additionalNumbers: entity.formation.additionalNumbers.map(number => number.id === card.id ? { ...number, label: name } : number) });
        } else if (card.kind === "tax-row") {
            updateTax({ additionalRegistrations: entity.tax.additionalRegistrations.map(row => row.id === card.id ? { ...row, label: name } : row) });
        } else if (card.kind === "registry") {
            updateFormation({ authority: name });
        }
    }
    function setNumber(card: RegistrationCard, typed: string) {
        switch (card.kind) {
            case "registry": changeRegistrationNumber(typed); break;
            // (Where the country's tax number has a certain shape -- the UTR's ten digits -- only that can be typed.)
            case "tax-number": updateTax({ identificationNumber: profile.taxIdNumberHint ? limitedRegistrationNumber(typed, registrationNumberRule(profile.taxIdNumberHint)) : typed }); break;
            case "vat": updateTax({ consumptionTaxNumber: typed }); break;
            case "number": updateFormation({ additionalNumbers: entity.formation.additionalNumbers.map(number => number.id === card.id ? { ...number, number: typed } : number) }); break;
            case "tax-row": updateTax({ additionalRegistrations: entity.tax.additionalRegistrations.map(row => row.id === card.id ? { ...row, number: typed } : row) }); break;
            default: update({ requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, reference: typed } : requirement) });
        }
    }
    /**
     * The Type of a card of the founder's own. A further number they added is a Registration until they choose another Type: it then becomes a requirement
     * card under the same id, keeping its name, number, Start date, fee, Responsible and Notes (one layout for every card; owner, 2026-12-31).
     */
    function setType(card: RegistrationCard, type: string) {
        if (card.kind !== "number") {
            update({ requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, type } : requirement) });
            return;
        }
        if (type === card.type) {
            return;
        }
        const own = entity.cards[card.id] ?? {};
        update({
            formation: { ...entity.formation, additionalNumbers: entity.formation.additionalNumbers.filter(number => number.id !== card.id) },
            requirements: [...entity.requirements, {
                ...createLegalEntityRequirement(), id: card.id, type, name: card.name, reference: card.number, notes: own.notes ?? "", offerInExpenses: !!card.fee,
                ...(own.startDate ? { startDate: own.startDate } : {}), ...(own.responsibility ? { responsibility: own.responsibility } : {}),
                ...(own.responsibleOff !== undefined ? { responsibleOff: own.responsibleOff } : {})
            }],
            expenses: entity.expenses.map(expense => expense.links[0] === card.id ? { ...expense, fromRequirement: card.id } : expense),
            cards: Object.fromEntries(Object.entries(entity.cards).filter(([id]) => id !== card.id))
        });
    }
    /** The Start date, and the fee's day with it: the fee is paid on the Start date. */
    function setStart(card: RegistrationCard, date: string) {
        setDetails(card, { startDate: date }, { date, ...(card.fee?.endDate && date !== "" && card.fee.endDate < date ? { endDate: date } : {}) });
    }
    /** The fee's Price or Frequency: typed with no fee yet, it makes the card's fee, named as the card is and paid on its Start date. */
    function setFee(card: RegistrationCard, patch: Partial<Expense>) {
        if (card.fee) {
            update({ expenses: entity.expenses.map(expense => expense.id === card.fee!.id ? { ...expense, ...patch } : expense) });
            return;
        }
        const fee: Expense = {
            ...createLegalEntityExpense(), name: card.name, date: card.start, links: [card.id], fromRequirement: isRequirement(card) ? card.id : "",
            responsibility: card.responsibility, ...patch
        };
        update(isRequirement(card)
            ? { requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, offerInExpenses: true } : requirement), expenses: [...entity.expenses, fee] }
            : { expenses: [...entity.expenses, fee] });
    }
    function removeFee(card: RegistrationCard) {
        update({
            requirements: isRequirement(card) ? entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, offerInExpenses: false } : requirement) : entity.requirements,
            expenses: entity.expenses.filter(expense => expense.links[0] !== card.id)
        });
    }
    /** Removes cards (a requirement, a further number, a further tax registration) with their fees and own fields. */
    function removeCards(ids: readonly string[]) {
        const now = asLegalEntityValue(latest.current.value);
        update({
            requirements: now.requirements.filter(requirement => !ids.includes(requirement.id)),
            formation: { ...now.formation, additionalNumbers: now.formation.additionalNumbers.filter(number => !ids.includes(number.id)) },
            tax: { ...now.tax, additionalRegistrations: now.tax.additionalRegistrations.filter(row => !ids.includes(row.id)) },
            expenses: now.expenses.filter(expense => !ids.includes(expense.links[0] ?? "")),
            cards: Object.fromEntries(Object.entries(now.cards).filter(([id]) => !ids.includes(id)))
        });
    }
    const removable = (card: RegistrationCard) => card.kind === "requirement" || card.kind === "number" || card.kind === "tax-row";

    /* ---------- The "i"s ---------- */

    /** The Type's "i": what the rule that made the card asks, with its official page; the registry's and the tax number's own; else what this country usually asks. */
    function typeInfo(card: RegistrationCard): InfoPoint[] | undefined {
        const own = returnKindOf(card) ? returnInfo(card) : typeRuleInfo(card);
        const forms = dutyForms(card);
        return own || forms.length > 0 ? [...(own ?? []), ...forms] : undefined;
    }
    /** How the period a return covers is named: the VAT period, the tax year of an individual, else the company's year. */
    function periodWords(due: ReturnDue): string {
        return due.kind === "vat" ? "the period to " : due.kind === "individual-return" || due.kind === "partnership-return" ? "the tax year to " : "the year to ";
    }
    /**
     * A RETURN CARD'S TYPE "i" (the bookkeeping proposal s5.1, change 4 and change 5): the rule behind the due day laid out as a law's figure (its name, the rule,
     * the next day and the period it covers, the day it was checked; Interface 9 s8.9), a UK company's tax paid beside its return, the card the return is made
     * from as a link ("Done in"), then the source. Where the day cannot be worked out yet, the rule in words and what the day waits for.
     */
    function returnInfo(card: RegistrationCard): InfoPoint[] | undefined {
        const due = dueOf(card);
        const start = card.rule ? legalStartOf(entity, card.rule) : undefined;
        const books = channelActivityPlace(OrganizationService.getSelected() ?? "", BOOKKEEPING);
        const doneIn: InfoPoint[] = books ? [{ title: "Done in", text: books.name, place: books.place }] : [];
        if (!due) {
            const waits = card.kind === "vat"
                ? (card.vat?.registered ? "Its next due day shows once the Start date is given." : "")
                : yearEndApplies(entity.organisation.legalForm) && !returnFacts.yearEnd ? "Its next due day shows once the Organisation card has its Year End." : "";
            const rule = typeRuleInfo(card) ?? [];
            return rule.length > 0 || waits ? [...rule.filter(point => typeof point === "string"), ...(waits ? [waits] : []), ...doneIn, ...rule.filter(point => typeof point !== "string")] : undefined;
        }
        const paid = card.rule === "GB6" ? nextReturnDue("company-tax-paid", returnFacts, today) : null;
        const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
        const rows = [
            { label: "Due", value: capital(due.rule) },
            { label: "Next", value: shownDay(due.date) + ", for " + periodWords(due) + shownDay(due.periodEnd) },
            ...(paid ? [{ label: "Tax paid", value: capital(paid.rule) + ", next " + shownDay(paid.date) }] : [])
        ];
        return [
            { title: legalFigure(due.figure.id, due.figure.country)?.label ?? start?.name ?? card.name, figure: { periods: [{ heading: "", rows }], checked: figureChecked(due.figure.id, due.figure.country) } },
            ...doneIn,
            { title: "Source", source: due.source }
        ];
    }
    /**
     * A DUTY CARD'S FORMS & GUIDES (the bookkeeping proposal B7, s5.3; Interface 9 s8, item 10): the official page of the card's own return (the VAT or GST return,
     * a company's accounts and tax return) and the form that lets an accountant act, of the Organisation's country (LawSources.ts), as help.
     */
    function dutyForms(card: RegistrationCard): InfoPoint[] {
        const pages = BOOKKEEPING_FORMS[country];
        const kind = returnKindOf(card);
        const page = kind === "vat" ? pages?.tax
            : kind === "accounts" || kind === "company-tax-return" || kind === "company-return" ? pages?.company
            : kind === "partnership-return" ? pages?.partners
            : kind === "individual-return" ? pages?.self
            : undefined;
        if (!pages || !page) {
            return [];
        }
        const agent = pages.agent.companiesOnly && !COMPANY_FORM.test(entity.organisation.legalForm) ? [] : [pages.agent.page];
        return [{ title: "Forms & guides, use any that help", links: [page, ...agent] }];
    }
    function typeRuleInfo(card: RegistrationCard): InfoPoint[] | undefined {
        const start = card.rule ? legalStartOf(entity, card.rule) : undefined;
        if (start) {
            return [...(start.says ? [start.says] : []), ...(start.source ? [{ title: "Source", source: officialSourceOf(start.source, start.name, legalFeesChecked(country)) }] : [])];
        }
        if (card.kind === "registry") {
            return INFO.registrationAuthority;
        }
        if (card.kind === "tax-number") {
            return INFO.taxNumber;
        }
        return card.kind === "requirement" ? commonRequirementsNote : undefined;
    }
    /** THE PRICE'S "i" (Questions 10, decision 5): an official fee the app filled in, the day it was checked and its page; once the founder changes the Price, none. */
    function priceInfo(card: RegistrationCard): InfoPoint[] | undefined {
        const start = card.fee?.rule ? legalStartOf(entity, card.fee.rule) : undefined;
        return start?.fee && start.fee.amount === card.fee!.cost.trim() && start.source
            ? ["Official fee, checked " + shownDay(legalFeesChecked(country)) + ".", { title: "Source", source: officialSourceOf(start.source, start.name, legalFeesChecked(country)) }]
            : undefined;
    }

    /* ---------- The card ---------- */

    function registrationCard(card: RegistrationCard, index: number): ReactNode {
        const what = card.name.trim() || "Card " + (index + 1);
        // (A rule's card with no official fee does not open its Fees (owner, 2026-12-29: "generated registration cards with fees, but they do not carry any
        // information"): its Type's tick is for a card the founder adds. The Fees tick stays there to tick by hand.)
        const ticks = (TICKS[card.type] ?? []).filter(part => !(part === "fees" && card.rule && !card.fee));
        const fee = card.fee;
        return (
            <BusinessCard
                key={card.id}
                anchor={"legal-requirement-" + card.id}
                kind="Card"
                number={index + 1}
                name={card.name}
                placeholder="What it is"
                emptyName="Unnamed card"
                disabled={disabled}
                open
                onName={card.nameFixed ? undefined : (next) => setName(card, next)}
                actions={removable(card) && (
                    <RemoveButton className="card-remove" aria-label={"Remove " + what} disabled={disabled} onClick={() => removeCards([card.id])} />
                )}
            >
                {/* (EVERY CARD IN BANDS, a cost card's sections in its order (Business System 4 s52; Design 2 s11): its dates, its type, its number, its fee, who is
                    responsible, its notes -- each a band drawn by the shared parts, the tints alternating.) */}
                <CardBody key={card.type} parts={[{ bands: [
                    { section: "dates", parts: [
                        // (The Start date: the registry's is the Organisation's Registration Date, a plain record.)
                        // (A value the app places is the cell it stands in: a picker of one option, read as a record; Design 2 s4, "One option is a record".)
                        // (A card the app made keeps an empty Start date empty: today is the day a card the founder adds is made (Design 2 s15), not the day
                        // an app-made card was opened, which said a date nobody gave; owner, 2026-12-31, "Start date of 31/12/2026".)
                        { field: "Start date", side: true, by: "business", control: card.startFixed
                            ? <OptionPicker label={what + " start date"} options={card.start ? [shownDay(card.start)] : []} placeholder="" disabled={disabled} value={card.start ? shownDay(card.start) : ""} onChange={() => undefined} />
                            : <DateCellInput ariaLabel={what + " start date"} max={yearsAhead(10)} disabled={disabled} keepEmpty={card.made} value={card.start} onChange={(next) => setStart(card, next)} /> },
                        // (The End date, only where a fee comes round again: it stops the fee from that day.)
                        !!fee && repeatingFrequency(fee.frequency) && { field: "End date", side: true, by: "business", info: ["Tick when this stops. Its fee stops from that day."], tick: {
                            on: (fee.endDate ?? "") !== "",
                            onChange: (on: boolean) => setFee(card, { endDate: on ? (card.start > today ? card.start : today) : undefined }),
                            disabled,
                            ariaLabel: what + " has an end date"
                        }, control: (fee.endDate ?? "") !== "" ? (
                            <DateCellInput ariaLabel={what + " end date"} min={card.start || undefined} disabled={disabled} value={fee.endDate ?? ""} onChange={(next) => setFee(card, { endDate: next || undefined })} />
                        ) : <></> }
                    ] },
                    { section: "type", parts: [{ field: "Type", side: true, by: "business", info: typeInfo(card), control: card.typeFixed
                        ? <OptionPicker label={what + " type"} options={[LEGAL_REQUIREMENT_TYPES.find(type => type.id === card.type)?.label ?? ""]} placeholder="" disabled={disabled} value={LEGAL_REQUIREMENT_TYPES.find(type => type.id === card.type)?.label ?? ""} onChange={() => undefined} />
                        : (
                            <OptionPicker
                                label={what + " type"}
                                placeholder="Select"
                                options={LEGAL_REQUIREMENT_TYPES.map(type => type.label)}
                                disabled={disabled}
                                value={LEGAL_REQUIREMENT_TYPES.find(type => type.id === card.type)?.label ?? ""}
                                onChange={(next) => setType(card, LEGAL_REQUIREMENT_TYPES.find(type => type.label === next)?.id ?? "")}
                            />
                        ) }] },
                    { section: "status", parts: [
                        // (The VAT card's tick, above its Number: unticked, it asks for no number.)
                        !!card.vat && { field: "Registered for " + card.name, side: true, by: "business", info: vatNote, fullList: true, tick: {
                            on: card.vat.registered,
                            onChange: (on: boolean) => updateTax({ consumptionTaxStatus: on ? "yes" : "no" }),
                            disabled,
                            ariaLabel: "Registered for " + card.name
                        }, control: <></> },
                        // (The Number, asked with no tick where the card is proved by it: a Registration or Tax registration card.)
                        card.numberRequired && { field: "Number", side: true, by: "business", control: (
                            <CardNameInput oneLine ariaLabel={what + " number"} placeholder={card.kind === "registry" ? profile.registrationNumberHint ?? "" : ""} disabled={disabled} value={card.number} onChange={(next) => setNumber(card, next)} />
                        ) },
                        !card.numberRequired && !card.vat && { shared: (
                            <OptionalField label="Reference or Number" filled={card.number.trim() !== ""} ticked={ticks.includes("reference")} disabled={disabled} onClear={() => setNumber(card, "")}>
                                <CardNameInput ariaLabel={what + " reference or number"} placeholder="" disabled={disabled} value={card.number} onChange={(next) => setNumber(card, next)} />
                            </OptionalField>
                        ) }
                    ] },
                    // (Fees: one cost row, Price | Frequency, as a cost card's (Design 2 s11); paid on the Start date, and again by its Frequency.)
                    { section: "costs", parts: [{ shared: (
                        <OptionalField label="Fees" filled={fee !== undefined} ticked={ticks.includes("fees")} disabled={disabled} onClear={() => removeFee(card)}>
                            <div className="business-capability-costs">
                                <div className="business-capability-cost-grid">
                                    <div className="business-capability-cost-row">
                                        <CardBody parts={[{ field: amountLabel("Price"), by: "business", info: priceInfo(card), control: (
                                            <NumberCell limits={NUMBER_LIMITS.money} aria-label={what + " price"} disabled={disabled} value={fee?.cost ?? ""}
                                                onChange={(event) => setFee(card, { cost: limitedNumberText(event.target.value, fee?.cost ?? "", NUMBER_LIMITS.money) })} />
                                        ) }]} />
                                        <CardBody parts={[{ field: "Frequency", className: "business-capability-cost-frequency", by: "business", control: (
                                            <OptionPicker label={what + " fee frequency"} placeholder="Select" options={[...LEGAL_ENTITY_EXPENSE_FREQUENCIES]} disabled={disabled} value={fee?.frequency ?? ""}
                                                onChange={(next) => setFee(card, { frequency: next, ...(repeatingFrequency(next) ? {} : { endDate: undefined }) })} />
                                        ) }]} />
                                    </div>
                                </div>
                            </div>
                        </OptionalField>
                    ) }] },
                    // (The founders named in Founders & Ownership, by id; asked only where there is a choice: one founder answers it by being the only one.)
                    namedFounders.length > 1 && { section: "team", parts: [{ shared: (
                        <ResponsibleField
                            what={what}
                            layout="inline"
                            founders={namedFounders.map(founder => ({ id: founder.id, label: founder.name }))}
                            value={card.responsibility}
                            off={!card.responsibleOn}
                            disabled={disabled}
                            onChange={(id) => setDetails(card, { responsibility: id, responsibleOff: false }, { responsibility: id, responsibleOff: undefined })}
                            onOff={(off) => setDetails(card, off ? { responsibility: "", responsibleOff: true } : { responsibleOff: false }, off ? { responsibility: "", responsibleOff: true } : { responsibleOff: undefined })}
                        />
                    ) }] },
                    { section: "notes", parts: [{
                        note: "Notes",
                        ariaLabel: what + " notes",
                        value: card.notes,
                        disabled,
                        ticked: ticks.includes("notes"),
                        fieldId: "Relevant Information",
                        bare: true,
                        onChange: (next: string) => isRequirement(card)
                            ? update({ requirements: entity.requirements.map(requirement => requirement.id === card.id ? { ...requirement, notes: next } : requirement) })
                            : setDetails(card, { notes: next })
                    }] }
                ] }]} />
            </BusinessCard>
        );
    }

    /* ---------- The boxes and the dialog's tile ---------- */

    // WHAT A CARD STILL LACKS: its box and its tile flash red (SystemCardCompleteness.ts's rule; a card the app made from the start).
    const missingById = new Map<string, readonly string[]>();
    cards.forEach(card => {
        const lacks = registrationCardMissing(card);
        if (lacks.length > 0) {
            missingById.set(card.id, lacks);
        }
    });
    // (The VAT card unticked, from the forecast (plan P6): the day to register by once it passes the threshold, else under it; "Not registered" where the
    // country gives no threshold or there is no forecast yet.)
    const unregisteredLine = consumptionTaxLine === "under" ? "Under the threshold"
        : consumptionTaxLine ? "Register by " + shownDay(consumptionTaxLine.registerBy) : "Not registered";
    const vatNote = consumptionTaxLine && consumptionTaxLine !== "under"
        ? ["Your forecast passes the threshold in " + consumptionTaxLine.month + ": register by " + shownDay(consumptionTaxLine.registerBy) + ".", ...consumptionTaxNote]
        : consumptionTaxNote;
    /** A box's third line: a return's next due day (its fee is paid with the filing), else its fee's day. */
    const dueLine = (card: RegistrationCard): string => {
        const due = dueOf(card);
        return due ? "Due " + shownDay(due.date) : card.fee ? feeDayLine(card.start, card.fee.frequency, card.fee.endDate ?? "", today, shownDay) : "";
    };
    /** A box's lines, at most three: the number or reference (the VAT card unticked: "Not registered"), the fee in bold with its frequency, then its day. */
    const linesOf = (card: RegistrationCard): string[] => [
        card.vat && !card.vat.registered ? unregisteredLine : card.number.trim(),
        card.fee && card.fee.cost.trim() ? ["**" + moneyText(card.fee.cost, currency) + "**", card.fee.frequency].filter(Boolean).join(" ") : "",
        dueLine(card)
    ].filter(line => line.length > 0).slice(0, 3);
    const boxes: CardBox[] = cards.map((card, index) => ({
        id: card.id,
        missing: missingById.get(card.id),
        number: index + 1,
        name: card.name,
        unnamed: "Unnamed card",
        centred: true,
        lines: linesOf(card),
        own: true,
        links: [],
        content: () => null
    }));
    const add: CardBoxAdd = {
        label: "card",
        disabled,
        onAdd: () => {
            const made = createLegalEntityRequirement();
            update({ requirements: [...asLegalEntityValue(latest.current.value).requirements, made] });
            return made.id;
        },
        isBlank: (id: string) => {
            const card = asLegalEntityValue(latest.current.value).requirements.find(candidate => candidate.id === id);
            // (Its Start date is today from the moment it shows, as every date field's is: it says nothing the founder wrote.)
            const { startDate: _start, ...rest } = card ?? { startDate: "" };
            void _start;
            return !card || JSON.stringify({ ...rest, id: "" }) === JSON.stringify({ ...createLegalEntityRequirement(), id: "" });
        },
        onRemove: (ids: string[]) => removeCards(ids)
    };
    /** The card a box or a link opens: a card by its id, or by its fee's (a Costs line, a Calendar day). */
    function cardFor(id: string): ReactNode {
        const owner = entity.expenses.find(expense => expense.id === id)?.links[0] ?? id;
        const index = cards.findIndex(card => card.id === owner);
        return index >= 0 ? registrationCard(cards[index], index) : null;
    }
    // (Its cards alone, the run the floating card's rail steps through (Design 2 s10); a fee asked for by its id still opens its card: cardFor.)
    const holds = cards.map(card => card.id);

    return { registrationCardList: cards, registrationBoxes: boxes, registrationAdd: add, registrationMissing: missingById, registrationCardFor: cardFor, registrationHolds: holds };

}
