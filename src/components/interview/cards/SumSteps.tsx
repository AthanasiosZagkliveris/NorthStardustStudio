import type { ReactNode } from "react";
import InfoNote, { type InfoPoint, InfoText } from "../fields/InfoNote.tsx";

/** One line of a sum: what it does, in words ("Take away the direct cost"), and its figure, never signed. */
interface SumStep {
    words: string;
    value: string;
    /** What the line means, in its "i" beside the words. */
    info?: InfoPoint[];
}

/**
 * A SUM IN WORDS (Interface 9 s5, a sum reads in words; Design 2 s16, "Reading for everyone"; owner, 2026-12-14: "Is this the best way to present it for people
 * with dyslexia?"): wherever the app works a figure out in front of the founder, it starts from a figure, then one step a line saying what it does ("Take away
 * the direct cost"), never a bare + or −; a step with nothing in it is left out by its caller. There is one result, the last line, in bold over a rule; anything
 * more is one plain sentence under it, not a second figure. Source: GOV.UK Design System team, Designing for people with dyscalculia and low numeracy (2022).
 *
 * Drawn as a table (a caption naming the sum, a row a step), so a screen reader reads each step with its figure.
 */
export default function SumSteps({ caption, start, steps, result, note, short = false, className }: {
    caption?: ReactNode;
    start: SumStep;
    steps: SumStep[];
    result: SumStep;
    /** One plain sentence under the result. */
    note?: string;
    /** The result is a shortfall: drawn in the risk ink. */
    short?: boolean;
    className?: string;
}) {
    const words = (step: SumStep) => step.info
        ? <InfoText text={step.words}><InfoNote label={step.words} points={step.info} /></InfoText>
        : step.words;
    return (
        <div className={"sum-steps" + (className ? " " + className : "")}>
            <table className="sum-steps-table">
                {caption && <caption>{caption}</caption>}
                <tbody>
                    {[start, ...steps].map(step => (
                        <tr key={step.words}>
                            <th scope="row">{words(step)}</th>
                            <td>{step.value}</td>
                        </tr>
                    ))}
                    <tr className={"sum-steps-result" + (short ? " sum-steps-short" : "")}>
                        <th scope="row">{words(result)}</th>
                        <td>{result.value}</td>
                    </tr>
                </tbody>
            </table>
            {note && <p className="sum-steps-note">{note}</p>}
        </div>
    );
}
