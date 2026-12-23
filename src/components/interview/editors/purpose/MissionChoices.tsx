import CardBody from "../../cards/CardBody.tsx";
import { SingleColumn } from "../foundation/shared.tsx";
import InterviewInput from "../../fields/InterviewInput.tsx";
import { MISSION_QUESTIONS, VISION_QUESTIONS, missionDraft, visionDraft } from "../../../../framework/engine/choices/MissionChoices.ts";
import { asText } from "../../../../framework/engine/answers/Readers.ts";
import { useAutoDraft } from "../../fields/useAutoDraft.ts";

/**
 * THE MISSION'S AND THE VISION'S QUESTIONS ABOVE THEIR TEXTS (Questions 9, section 9; owner, 2026-12-23: "Better create 2-3 free text questions, that would describe
 * and help to define better the mission and vision", go the same day): the Mission's three, PB14 to PB16 (who, what, why), the Vision's two, PB17 and PB18 (the
 * customers' future, the business by then), each a short text box in a band of its own (the shared field row with its label and "i"), the bands alternating,
 * the first one tinted in both columns. Each text's draft is written in by itself while the text is empty or still the app's own (`useAutoDraft`).
 */
export default function MissionChoices({ text, value, onChange, disabled = false }: {
    /** Which text the questions stand above. */
    text: "mission" | "vision";
    /** The Identity System's Definition answer, which holds both texts and their questions. */
    value: Record<string, unknown>;
    onChange: (next: Record<string, unknown>) => void;
    disabled?: boolean;
}) {
    const questions = text === "mission" ? MISSION_QUESTIONS : VISION_QUESTIONS;
    const current = asText(value[text]);
    useAutoDraft(current, text === "mission" ? missionDraft(value) : visionDraft(value), (next) => onChange({ ...value, [text]: next }), disabled);
    return (
        <SingleColumn>
            {questions.map((question, at) => (
                <CardBody key={question.key} parts={[{ tint: at % 2 === 0, band: [{ shared: <>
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
        </SingleColumn>
    );
}
