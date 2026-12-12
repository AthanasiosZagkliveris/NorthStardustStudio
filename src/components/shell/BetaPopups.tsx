import { useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AddButton from "../controls/AddButton.tsx";
import AmountSlider from "../controls/AmountSlider.tsx";
import FieldLabel from "../controls/FieldLabel.tsx";
import RadioChoice from "../controls/RadioChoice.tsx";
import RatingScale, { type Rating } from "../controls/RatingScale.tsx";
import RatingScaleGroup from "../controls/RatingScaleGroup.tsx";
import { ratingScaleMeaning } from "../controls/RatingScaleEnds.tsx";
import TextField from "../controls/TextField.tsx";
import TickField from "../controls/TickField.tsx";
import FieldRow from "../interview/fields/FieldRow.tsx";
import InfoNote, { InfoText } from "../interview/fields/InfoNote.tsx";
import { BusinessTicks, OptionalNote } from "../interview/cards/BusinessCardFields.tsx";
import { SingleColumn } from "../interview/editors/foundation/shared.tsx";
import FittingRadioChoice from "../interview/editors/foundation/FittingRadioChoice.tsx";
import { FirstVisitTitle } from "./FirstVisitCard.tsx";

import {
    SYSTEM_PARTS, groupRows, sliderRange,
    type AppsUsedAnswer, type BetaAnswer, type BetaPart, type BetaQuestion, type SliderAnswer, type SystemPart
} from "../../data/betaQuestionnaire.ts";
import { BETA_QUESTIONNAIRE_ON } from "../../data/edition.ts";
import { COUNTRIES } from "../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { AnswerType } from "../../framework/enums/AnswerType.ts";
import { asLegalEntityValue } from "../../framework/engine/answers/AnswerUtils.ts";
import { frameworkRegistry } from "../../framework/engine/FrameworkRegistry.ts";
import { systems } from "../../data/systems.ts";
import {
    BETA_CHANGED_EVENT, BETA_OPEN_EVENT, BetaQuestionnaireService, askedQuestions, missingAnswers, type BetaRecord
} from "../../services/BetaQuestionnaireService.ts";
import { OrganizationService } from "../../services/OrganizationService.ts";
import { foundationCompleted } from "../../services/ProgressService.ts";
import { isExampleOrganization } from "../../services/ExampleOrganizations.ts";
import { ThemeService } from "../../services/ThemeService.ts";
import FieldBand from "../interview/tiles/FieldBand.tsx";

/*
    THE BETA QUESTIONNAIRE'S POP-UPS (Research 8, section 2; version 2). Each part is one long card under the app's header, which it never covers: the beginning
    ("Before you start", Interface 12, section 3), each System as it is completed ("Identity is complete"), and the end ("About your time with TILES"), then
    "Foundation is complete!" between the last System and the end. Each question stands in its own band with the app's own controls and its "i"; the Notes (not at the beginning) end
    every pop-up, and Save stands at the end of the card, working once every required answer is given. Closed without Save (Escape, or a press on the shade),
    a part waits under "Questions waiting".
*/

const SYSTEM_TITLES: Record<SystemPart, string> = { identity: "Identity", brand: "Brand", business: "Business", strategy: "Strategy" };

/** The record on this device, read again whenever it changes. */
function useBetaRecord(): BetaRecord {
    const [record, setRecord] = useState(BetaQuestionnaireService.read);
    useEffect(() => {
        const update = () => setRecord(BetaQuestionnaireService.read());
        window.addEventListener(BETA_CHANGED_EVENT, update);
        return () => window.removeEventListener(BETA_CHANGED_EVENT, update);
    }, []);
    return record;
}

/** The Organisation's country and currency, from the Identity System's Legal Entity page ("" when not chosen yet). */
function countryOf(organizationId: string | null): { country: string; currency: string } {
    if (!organizationId) {
        return { country: "", currency: "" };
    }
    try {
        const identity = systems.find(system => system.id === "identity");
        const section = identity ? frameworkRegistry.getFramework(identity.id).sections.find(candidate => candidate.answer?.type === AnswerType.LegalEntity) : undefined;
        const state = identity ? OrganizationService.loadSystemState(organizationId, identity.number) as { responses?: Array<{ sectionNumber: number; value?: unknown }> } | null : null;
        const value = asLegalEntityValue(state?.responses?.find(response => response.sectionNumber === section?.number)?.value);
        const found = COUNTRIES.find(country => country.code === value.organisation.country);
        return { country: found?.name ?? "", currency: found?.currency ?? "" };
    } catch {
        return { country: "", currency: "" };
    }
}

/** The facts from the plan sent with a part, and shown above its Save (Research 8, sections 1 and 2). */
function factsFor(part: BetaPart, record: BetaRecord): Record<string, unknown> {
    if (part === "beginning") {
        return {};
    }
    const organizationId = part === "end" ? record.foundationComplete ?? OrganizationService.getSelected() : OrganizationService.getSelected();
    const { country, currency } = countryOf(organizationId ?? null);
    const facts: Record<string, unknown> = { country, currency };
    if (part === "end") {
        facts.documentsOpened = record.context.documentsOpened;
        facts.toolsUsed = record.context.toolsUsed;
        facts.readingMode = ThemeService.getChoice();
        facts.systemsComplete = [...SYSTEM_PARTS];
    }
    return facts;
}

const factWords = (facts: Record<string, unknown>): string => {
    const words: string[] = [];
    if (facts.country) words.push("the country (" + facts.country + ")");
    if (facts.currency) words.push("the currency (" + facts.currency + ")");
    if (Array.isArray(facts.documentsOpened) && facts.documentsOpened.length) words.push("the documents you opened");
    if (Array.isArray(facts.toolsUsed) && facts.toolsUsed.length) words.push("the tools you opened");
    if (facts.readingMode) words.push("your reading mode (" + facts.readingMode + ")");
    return words.length ? "Sent with your answers: " + words.join(", ") + "." : "";
};

/** One question in its band: its words with its "i", and its control. */
function Question({ question, record, currency }: { question: BetaQuestion; record: BetaRecord; currency: string }) {
    const value = record.answers[question.code];
    const give = (next: BetaAnswer | undefined) => BetaQuestionnaireService.answer(question.code, next);
    const name = "beta-" + question.code.replace(".", "-");
    const ends = { low: question.lowWords ?? "", high: question.highWords ?? "" };
    const info = question.kind === "scale" ? [...question.info.slice(0, 1), ratingScaleMeaning(ends), ...question.info.slice(1)] : question.info;
    let control: ReactNode;
    switch (question.kind) {
        case "consent":
            // (A consent is its own tick, its words the tick's, the "i" outside the label.)
            return (
                <div className="beta-popup-consent">
                    <span className="business-foundation-label-info">
                        <TickField className="business-foundation-tick" checked={value === true} onChange={event => give(event.currentTarget.checked ? true : undefined)}>
                            <FieldLabel className="business-foundation-tick-label"><InfoText text={question.words}><InfoNote label={question.words} points={info} fullList /></InfoText></FieldLabel>
                        </TickField>
                    </span>
                    {question.withEmail && value === true && (
                        <TextField value={record.email ?? ""} onChange={BetaQuestionnaireService.email} className="interview-input" ariaLabel="Your email" placeholder="Your email" list={false} />
                    )}
                </div>
            );
        case "single":
            control = <RadioChoice label={question.words} group={name} className="legal-entity-radio-stack" value={typeof value === "string" ? value : ""}
                options={(question.options ?? []).map(option => ({ id: option, label: option }))} onChange={give} />;
            break;
        case "multi": {
            const ticked = Array.isArray(value) ? value as string[] : [];
            control = (
                <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={question.words}>
                    <BusinessTicks name={question.words} options={(question.options ?? []).map(option => ({ id: option, label: option }))} chosen={ticked} max={question.max}
                        onChange={next => give(next.length > 0 ? next : undefined)} />
                </div>
            );
            break;
        }
        case "appsUsed": {
            const apps = (value as AppsUsedAnswer | undefined) ?? { apps: [] };
            const set = (next: AppsUsedAnswer) => give(next.apps.length === 0 && !next.other ? undefined : next);
            const other = apps.other;
            control = (
                <div className="radio-choice legal-entity-radio-stack" role="group" aria-label={question.words}>
                    <BusinessTicks name={question.words} options={[...(question.options ?? []), "Other"].map(option => ({ id: option, label: option }))}
                        chosen={[...apps.apps, ...(other ? ["Other"] : [])]}
                        onChange={next => set({ apps: next.filter(option => option !== "Other"), ...(next.includes("Other") ? { other: other ?? { name: "" } } : {}) })} />
                    {other && (
                        <div className="beta-popup-other">
                            <TextField className="interview-input" value={other.name} onChange={text => set({ ...apps, other: { ...other, name: text } })} ariaLabel="The app's name" placeholder="The app's name" list={false} />
                            <TextField className="interview-input" value={other.monthly === undefined ? "" : String(other.monthly)} ariaLabel="What it cost a month" placeholder="Cost a month" list={false}
                                onChange={text => { const amount = Number(text.replace(/[^0-9.]/g, "")); set({ ...apps, other: { ...other, monthly: text.trim() === "" || Number.isNaN(amount) ? undefined : amount } }); }} />
                            <FittingRadioChoice label="Your experience of it, 1 to 10" group={name + "-experience"} value={other.experience === undefined ? "" : String(other.experience)}
                                options={Array.from({ length: 10 }, (_, at) => String(at + 1)).map(point => ({ id: point, label: point }))}
                                onChange={next => set({ ...apps, other: { ...other, experience: Number(next) } })} />
                        </div>
                    )}
                </div>
            );
            break;
        }
        case "scale":
            control = <RatingScale label={question.words} name={name} value={typeof value === "number" ? value as Rating : undefined} lowLabel={ends.low} highLabel={ends.high} onChange={next => give(next)} />;
            break;
        case "group": {
            const rows = groupRows(question, record.context);
            const values = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, number>;
            control = (
                <RatingScaleGroup label={question.words} name={name} lowLabel="" highLabel=""
                    rows={rows.map(row => ({ id: row, name: row, label: <InfoText text={row}><InfoNote label={row} points={[rowMeaning(question, row)]} fullList /></InfoText> }))}
                    values={values as Partial<Record<string, Rating>>}
                    onChange={(row, next) => {
                        const all = { ...values };
                        if (next === undefined) delete all[row]; else all[row] = next;
                        give(Object.keys(all).length ? all : undefined);
                    }} />
            );
            break;
        }
        case "slider": {
            const range = sliderRange(currency);
            const price = value as SliderAnswer | undefined;
            control = <AmountSlider label={question.words} value={price?.amount} low={range.low} high={range.high} symbol={range.symbol} currencyName={range.name + " a month"}
                onChange={amount => give({ amount, currency: range.currency })} />;
            break;
        }
    }
    return (
        <FieldRow pair fullList label={question.words} info={info} labelNote={question.max !== undefined ? <span className="business-foundation-tick-note">{question.max + " max"}</span> : undefined}>
            {control}
        </FieldRow>
    );
}

/** What 1 and 5 mean on one row: its own ends ("Confused to Confident"), or the question's. */
function rowMeaning(question: BetaQuestion, row: string): string {
    const own = /^(?:.*: )?(.+) to (.+)$/.exec(row);
    if ((question.code === "E5" || question.code === "E6") && own) {
        return ratingScaleMeaning({ low: own[1], high: own[2] });
    }
    return ratingScaleMeaning({ low: question.lowWords ?? "", high: question.highWords ?? "" });
}

/** One part's pop-up. */
function BetaPopup({ part, onClose }: { part: BetaPart; onClose: () => void }) {
    const record = useBetaRecord();
    const [offline, setOffline] = useState(false);
    const questions = askedQuestions(part, record);
    const missing = missingAnswers(part, record);
    const facts = factsFor(part, record);
    const currency = String(facts.currency ?? "");

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !event.defaultPrevented) {
                event.preventDefault();
                onClose();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const save = () => {
        if (!BetaQuestionnaireService.save(part, facts)) {
            return;
        }
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
            setOffline(true);
            return;
        }
        onClose();
    };

    const head = part === "beginning"
        ? <FirstVisitTitle id="beta-popup-title">Before you start</FirstVisitTitle>
        : (
            <div className="beta-popup-greeting">
                <h2 id="beta-popup-title" className="beta-popup-hello">{part === "end" ? "About your time with TILES" : SYSTEM_TITLES[part as SystemPart] + " is complete"}</h2>
                <p className="beta-popup-line">{part === "end" ? "Your answers shape what comes next." : "Well done. A few quick questions about this part."}</p>
            </div>
        );

    // (The bands: every other one tinted; at the end each group starts under its heading band, the tints starting again.)
    const bands: ReactNode[] = [];
    let at = 0;
    for (const question of questions) {
        if (question.heading) {
            bands.push(<div key={"head-" + question.code} className="legal-entity-org-section business-section-band"><span className="business-foundation-subhead">{question.heading}</span></div>);
            at = 0;
        }
        bands.push(
            <FieldBand key={question.code} tint={at % 2 === 1} data-beta-code={question.code}>
                <Question question={question} record={record} currency={currency} />
            </FieldBand>
        );
        at += 1;
    }
    // (No Notes at the beginning, Research 8, section 1.)
    if (part !== "beginning") {
        bands.push(
            <FieldBand key="notes" tint={at % 2 === 1}>
                <OptionalNote label="Notes" value={record.notes[part] ?? ""} onChange={text => BetaQuestionnaireService.notes(part, text)} />
            </FieldBand>
        );
    }

    return (
        <div className="confirmation-overlay beta-overlay" onClick={onClose}>
            <div className={"confirmation-dialog first-visit-card beta-popup beta-popup-" + (part === "beginning" ? "beginning" : "part")} role="dialog" aria-modal="true" aria-labelledby="beta-popup-title"
                onClick={event => event.stopPropagation()}>
                {head}
                {offline
                    ? <p className="beta-popup-line beta-popup-saved" role="status">Saved. It will be sent when you are back online.</p>
                    : <div className="beta-popup-list"><SingleColumn>{bands}</SingleColumn></div>}
                {!offline && factWords(facts) && <p className="beta-popup-facts">{factWords(facts)}</p>}
                <div className="confirmation-actions beta-popup-actions">
                    {offline
                        ? <AddButton look="confirmation-button primary" onClick={onClose}>OK</AddButton>
                        : <AddButton look="confirmation-button primary" disabled={missing.length > 0} onClick={save}>Save</AddButton>}
                </div>
            </div>
        </div>
    );
}

/** "Foundation is complete!": no questions, one button (Research 8, "The end"). */
function FoundationComplete({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);
    return (
        <div className="confirmation-overlay" onClick={onClose}>
            <div className="confirmation-dialog first-visit-card beta-popup-message" role="dialog" aria-modal="true" aria-labelledby="foundation-complete-title" onClick={event => event.stopPropagation()}>
                <div className="beta-popup-greeting">
                    <h2 id="foundation-complete-title" className="beta-popup-hello">Congratulations!</h2>
                    <p className="beta-popup-line">Foundation is complete!</p>
                    <p className="beta-popup-line">Your Business and Financial Documents are ready.</p>
                </div>
                <div className="confirmation-actions beta-popup-actions">
                    <AddButton look="confirmation-button primary" autoFocus onClick={onOpen}>Open my documents</AddButton>
                </div>
            </div>
        </div>
    );
}

/**
 * THE POP-UPS' HOST, on every screen during the Beta: a part opens at its moment (BETA_OPEN_EVENT) or from "Questions waiting"; each time a screen opens, the
 * selected Organisation's completed Systems are checked, so a System just completed asks its questions and all four give "Foundation is complete!". The
 * documents' tabs and the Workbook flash until the first document is opened.
 */
export default function BetaPopups() {
    const navigate = useNavigate();
    const location = useLocation();
    const [queue, setQueue] = useState<BetaPart[]>(() => BETA_QUESTIONNAIRE_ON ? BetaQuestionnaireService.toOpen() : []);
    const [complete, setComplete] = useState(false);

    useEffect(() => {
        if (!BETA_QUESTIONNAIRE_ON) {
            return;
        }
        const open = (event: Event) => {
            const part = (event as CustomEvent<BetaPart>).detail;
            BetaQuestionnaireService.toOpen();
            setQueue(previous => previous.includes(part) ? previous : [...previous, part]);
        };
        window.addEventListener(BETA_OPEN_EVENT, open);
        return () => window.removeEventListener(BETA_OPEN_EVENT, open);
    }, []);

    // (A System completed: checked each time a screen opens, for the selected Organisation, examples aside.)
    useEffect(() => {
        if (!BETA_QUESTIONNAIRE_ON) {
            return;
        }
        const id = OrganizationService.getSelected();
        const summary = id ? OrganizationService.list().find(entry => entry.id === id) : undefined;
        if (!id || !summary || isExampleOrganization(id, summary.name)) {
            return;
        }
        if (BetaQuestionnaireService.noteCompleted(id, foundationCompleted(id) as SystemPart[]) === "foundation") {
            setComplete(true);
        }
    }, [location.pathname]);

    // (The documents flash until the first is opened.)
    const record = useBetaRecord();
    useEffect(() => {
        document.documentElement.classList.toggle("beta-documents-ready", BETA_QUESTIONNAIRE_ON && BetaQuestionnaireService.documentsFlash());
    }, [record]);

    if (!BETA_QUESTIONNAIRE_ON) {
        return null;
    }

    const part = queue.find(candidate => !record.parts[candidate]);
    if (part) {
        return <BetaPopup key={part} part={part} onClose={() => setQueue(previous => previous.filter(entry => entry !== part))} />;
    }
    if (complete) {
        return <FoundationComplete onClose={() => setComplete(false)} onOpen={() => { setComplete(false); navigate("/workbook", { state: { tab: "documents" } }); }} />;
    }
    return null;
}
