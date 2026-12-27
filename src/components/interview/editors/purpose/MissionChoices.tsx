import CardBody from "../../cards/CardBody.tsx";
import { SingleColumn } from "../foundation/shared.tsx";
import InterviewInput from "../../fields/InterviewInput.tsx";
import { useEffect, useState } from "react";
import { MISSION_QUESTIONS, STATEMENT_INFO, STATEMENT_LABELS, missionContext, missionDraft, visionDraft, visionQuestions, visionYear } from "../../../../framework/engine/choices/MissionChoices.ts";
import type { StageDurations } from "../../../../framework/engine/BusinessStage.ts";
import type { asLegalEntityValue } from "../../../../framework/engine/answers/AnswerLegal.ts";
import { COUNTRIES } from "../../../../framework/engine/legal/LegalEntityJurisdictions.ts";
import { loadClassification, loadedClassification, pathOf, schemeKeyOf, shownTitle } from "../../../../framework/engine/ActivityClassification.ts";
import { legalFormBeside } from "../legal/shared.tsx";
import { asText } from "../../../../framework/engine/answers/Readers.ts";
import { useAutoDraft } from "../../fields/useAutoDraft.ts";

type Organisation = ReturnType<typeof asLegalEntityValue>["organisation"];

const MISSION_CONTEXT_INFO = ["Written by the app from your Organisation and Positioning, to answer the questions below with it in view. Change it there."];

/**
 * THE MISSION'S AND THE VISION'S QUESTIONS ABOVE THEIR TEXTS (Questions 9, section 9; owner, 2026-12-23: "Better create 2-3 free text questions, that would describe
 * and help to define better the mission and vision", go the same day): the Mission's three, PB14 to PB16 (who, what, why), the Vision's two, PB17 and PB18 (the
 * customers' future, the business by then), each a short text box in a band of its own (the shared field row with its label and "i"), the bands alternating,
 * the first one tinted in both columns, then the text itself, labelled "Mission statement" or "Vision statement" (owner, 2026-12-26). Each text's draft is written in
 * by itself while the text is empty or still the app's own (`useAutoDraft`).
 */
/** The Mission's paragraph from the Organisation's and the Positioning's answers (missionContext), the activities named once their classification has loaded. */
function useMissionContext(organisation: Organisation | undefined): string {
    const key = schemeKeyOf(organisation?.country ?? "");
    const [scheme, setScheme] = useState(() => loadedClassification(key));
    useEffect(() => {
        if (!organisation || scheme?.country === organisation.country) {
            return;
        }
        let live = true;
        loadClassification(key).then(loaded => { if (live) setScheme(loaded); }).catch(() => undefined);
        return () => { live = false; };
    }, [key, organisation, scheme]);
    if (!organisation) {
        return "";
    }
    const titles = organisation.activities.map(activity => {
        const item = scheme ? pathOf(scheme, activity.code).slice(-1)[0] : undefined;
        return item ? shownTitle(item.title) : "";
    }).filter(Boolean);
    const form = organisation.legalForm.trim();
    return missionContext({
        name: organisation.name,
        form: legalFormBeside(form) || form,
        country: COUNTRIES.find(country => country.code === organisation.country)?.name ?? "",
        work: titles.length > 0 ? titles : organisation.mainActivity.trim() ? [organisation.mainActivity.trim().replace(/\.$/, "")] : [],
        customers: organisation.customerType,
        audience: organisation.audience,
        buying: organisation.buyerCategory.map(id => id.split(":")[1] ?? ""),
        purposes: organisation.purpose
    });
}

export default function MissionChoices({ text, value, onChange, organisation, openingDate = "", durations, keyLabel, disabled = false }: {
    /** Which text the questions stand above. */
    text: "mission" | "vision";
    /** The Identity System's Definition answer, which holds both texts and their questions. */
    value: Record<string, unknown>;
    onChange: (next: Record<string, unknown>) => void;
    /** The Organisation's answers (the Legal Entity's), which with the Positioning's write the Mission's paragraph at the top of its column. */
    organisation?: Organisation;
    /** The Opening Date and the stages' lengths (Settings), which give the Vision its year (visionYear). */
    openingDate?: string;
    durations?: StageDurations;
    /** The text's own key, which its statement box keeps under its new label, so notes, search and links still find it (FieldKeys.ts). */
    keyLabel?: string;
    disabled?: boolean;
}) {
    const context = useMissionContext(text === "mission" ? organisation : undefined);
    const shift = context ? 1 : 0;
    const year = text === "vision" ? visionYear(openingDate, durations) : null;
    const questions = text === "mission" ? MISSION_QUESTIONS : visionQuestions(year);
    const current = asText(value[text]);
    useAutoDraft(current, text === "mission" ? missionDraft(value) : visionDraft(value, year), (next) => onChange({ ...value, [text]: next }), disabled);
    return (
        <SingleColumn>
            {/* (THE MISSION'S PARAGRAPH, read-only, written from the Organisation and the Positioning: owner, 2026-12-24; Questions 9, section 9.1.) */}
            {context && (
                <CardBody parts={[{ tint: true, band: [{ shared: <>
                    <CardBody parts={[{ pair: true, field: "Your Business Today", info: MISSION_CONTEXT_INFO, control: <p className="purpose-context">{context}</p> }]} />
                </> }], key: "band" }]} />
            )}
            {questions.map((question, at) => (
                <CardBody key={question.key} parts={[{ tint: (at + shift) % 2 === 0, band: [{ shared: <>
                    <CardBody parts={[{ pair: true, fullList: true, field: question.label, info: question.info, control: (
                        <InterviewInput
                            ariaLabel={question.label}
                            disabled={disabled}
                            value={asText(value[question.key])}
                            onChange={(next) => onChange({ ...value, [question.key]: next })}
                        />
                    ) }]} />
                </> }], key: "band" }]} />
            ))}
            {/* (THE STATEMENT, the text the Business Plan prints: a labelled box, always shown, its draft written in from the answers above; owner, 2026-12-26, M1.) */}
            <CardBody parts={[{ tint: (questions.length + shift) % 2 === 0, band: [{ shared: <>
                <CardBody parts={[{ pair: true, fullList: true, field: STATEMENT_LABELS[text], keyLabel, info: STATEMENT_INFO, control: (
                    <InterviewInput
                        ariaLabel={STATEMENT_LABELS[text]}
                        disabled={disabled}
                        value={current}
                        onChange={(next) => onChange({ ...value, [text]: next })}
                    />
                ) }]} />
            </> }], key: "statement" }]} />
        </SingleColumn>
    );
}
